export interface IngestSchemaSnapshot {
  readonly snapshotId: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly requiredColumns: readonly string[];
  readonly moneyColumns: readonly string[];
}

export interface IngestReport {
  readonly acceptedRows: readonly Readonly<Record<string, string>>[];
  readonly quarantinedRows: readonly { rowIndex: number; reason: string }[];
}

export interface DomainResultV1<T> {
  readonly schemaVersion: 'DomainResult/v1';
  readonly domain: 'table-ingest';
  readonly pinnedSnapshotId: string;
  readonly data: T;
  readonly warnings: readonly string[];
}

export function normalizeFixedMoneyCell(raw: string): string {
  const s = raw.trim();
  const paren = s.startsWith('(') && s.endsWith(')');
  const clean = (paren ? s.slice(1, -1) : s).replace(/[,_\s¥$€£]/g, '');
  const neg = paren || clean.startsWith('-');
  const body = clean.replace(/^[+-]/, '');
  if (!/^\d+(\.\d+)?$/.test(body)) {
    throw new Error(`Invalid money cell: ${raw}`);
  }
  const [w, f = ''] = body.split('.');
  const units = BigInt(w ?? '0') * 100n + BigInt(f.padEnd(2, '0').slice(0, 2));
  const signed = neg ? -units : units;
  const abs = signed < 0n ? -signed : signed;
  return `${signed < 0n ? '-' : ''}${(abs / 100n).toString()}.${(abs % 100n).toString().padStart(2, '0')}`;
}

export function ingestTableRowsV2(
  rows: readonly Readonly<Record<string, string>>[],
  snapshot: IngestSchemaSnapshot,
  asOfDate: string,
): DomainResultV1<IngestReport> {
  const warnings: string[] = [];
  if (asOfDate < snapshot.effectiveFrom || asOfDate > snapshot.effectiveTo) {
    warnings.push(`Schema snapshot ${snapshot.snapshotId} is outside effective period.`);
  }
  const acceptedRows: Record<string, string>[] = [];
  const quarantinedRows: { rowIndex: number; reason: string }[] = [];

  rows.forEach((row, idx) => {
    for (const col of snapshot.requiredColumns) {
      if (!row[col] || row[col].trim() === '') {
        quarantinedRows.push({ rowIndex: idx, reason: `Missing required column: ${col}` });
        return;
      }
    }
    const normalized: Record<string, string> = { ...row };
    for (const col of snapshot.moneyColumns) {
      if (normalized[col] !== undefined && normalized[col].trim() !== '') {
        try {
          normalized[col] = normalizeFixedMoneyCell(normalized[col]);
        } catch {
          quarantinedRows.push({ rowIndex: idx, reason: `Invalid money format in column ${col}` });
          return;
        }
      }
    }
    acceptedRows.push(normalized);
  });

  return {
    schemaVersion: 'DomainResult/v1',
    domain: 'table-ingest',
    pinnedSnapshotId: snapshot.snapshotId,
    data: { acceptedRows, quarantinedRows },
    warnings,
  };
}
