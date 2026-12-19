import { describe, it, expect } from 'vitest';
import { ingestTableRowsV2 } from '../src/v2-domain-ops.js';

describe('dsh-table-ingest v2 domain ops', () => {
  it('normalizes parentheses negative amounts and quarantines malformed rows', () => {
    const res = ingestTableRowsV2(
      [
        { id: '1', amount: '(1,234.50)' },
        { id: '2', amount: 'not-a-number' },
      ],
      {
        snapshotId: 'tbl-2026',
        effectiveFrom: '2026-01-01',
        effectiveTo: '2026-12-31',
        requiredColumns: ['id', 'amount'],
        moneyColumns: ['amount'],
      },
      '2026-06-01',
    );
    expect(res.schemaVersion).toBe('DomainResult/v1');
    expect(res.data.acceptedRows).toHaveLength(1);
    expect(res.data.acceptedRows[0]?.amount).toBe('-1234.50');
    expect(res.data.quarantinedRows).toHaveLength(1);
    expect(res.data.quarantinedRows[0]?.rowIndex).toBe(1);
  });
});
