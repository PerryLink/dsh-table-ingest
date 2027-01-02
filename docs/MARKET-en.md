# Table ingest (dsh-table-ingest)

Convert `.docx`, `.xlsx`, `.xlsm`, `.csv`, and `.tsv` tables into structured JSON ready for rule checkers—with candidate scoring, header detection, cross-page merging, and confidence ratings (also exported as `dsh-table-ingest/api`).

## What It Solves

- **Zero-dependency multi-format parsing**: Reads Word, Excel, and delimited text tables natively, with GB18030 fallback for non-UTF-8 CSV/TSV files.
- **Candidate scoring without silent guessing**: Scores tables with `expectedColumns` and `captionKeywords`, surfacing warnings on ambiguity.
- **Merged cells & cross-page tables**: Expands `w:gridSpan`/`w:vMerge`, merges continuation tables, and reports `high`/`medium`/`low` header confidence.
- **ZIP bomb limits**: Max 256 entries, 4 KiB entry name length, 8 MiB compressed entry size, 8 MiB per-entry inflate, and 32 MiB total inflate.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

First prompt to try:

> Extract a table from the bundled sample and tell me which table index was selected, its dimensions, and header confidence.

(Bundled sample: `samples/quickstart/input/B-tender-multi-table.docx`)

## Core Tool & Configuration

- Tool: `table_ingest` (R0 read-only, outputs `tableJson`, header confidence, Markdown preview, and `warnings`).
- Config options: `timeoutMs` (default `60000`), `headerScanRows` (default `6`), `previewRows` (default `10`).

## Privacy & Boundaries

- Local read-only execution with zero runtime dependencies and zero network calls.
- Native structured tables only; no OCR on scanned PDFs/images and no legacy binary `.doc`/`.xls`.
