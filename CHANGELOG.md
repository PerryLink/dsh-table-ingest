# Changelog

## [Unreleased]

## [0.2.21] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.20] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.19] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.18] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.17] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.16] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.2.15] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.14] - 2026-12-15

### Fixed

- Docs: the Spanish, Portuguese and Hindi READMEs now carry the "current version" line (`0.2.14`), matching the Chinese and English editions and `package.json`. No code/API change.
- Audit follow-ups and release metadata refresh; DSH 0.3.x compatibility documentation alignment.

## [0.2.13] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-table-ingest-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `table_ingest` output. The session runs the tool for real on the repo's own `samples/quickstart/input/B-tender-multi-table.docx` (one candidate table found, table 0 selected, medium confidence, 4 rows × 3 columns, with the cross-page continuation warnings), the same construction path as `samples/quickstart/run.mjs`. `capture.json` / `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256. README version line synced to 0.2.13. Generated banner/flow/demo images stay in `docs/assets/` as illustrative mockups. No code/API change.

## [0.2.12] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.2.11] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.10] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.9] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.8] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.7] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.6] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.5] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## 0.2.1

- **ZIP output budgets.** DOCX/XLSX input is untrusted. A package is now rejected
  before decompression when it declares more than 256 entries, an entry name over
  4 KiB, or a compressed entry over 8 MiB. Deflate output is bounded per entry
  (8 MiB) and cumulatively (32 MiB) via `inflateRawSync({ maxOutputLength })`, so a
  valid but hostile deflate stream cannot expand without limit.
- **Central-directory bounds.** Name, extra, comment and local-header lengths are
  checked against the buffer before reading; a truncated directory or a local
  offset outside the package raises `ZipError` instead of returning partial data.
- No change to the conversion output for documents within these limits. The limits
  are security ceilings, not tunables; callers may pass lower `ZipLimits` values
  (used by the tests).

## 0.2.0

- **Library entry `dsh-table-ingest/api`.** The plugin entry registers a tool;
  this entry exposes the same conversion as plain functions (`ingestToTable`,
  `readWorkbook`, `readDelimited`, …) so another package can read a document
  without depending on tool registration or copying the OOXML readers.
- No behaviour change to the tool itself.

## 0.1.0

First release.

- Convert `.docx`, `.xlsx`, `.xlsm`, `.csv` and `.tsv` into the table JSON this
  family's rule checkers consume.
- docx: `w:tbl` / `w:tr` / `w:tc` with `w:gridSpan` expansion and `w:vMerge`
  continuation fill-down, nested tables surfaced separately, ragged tables
  flagged rather than repaired.
- Table selection across several candidates, with a refusal to guess when the
  scores tie; `tableIndex` and `headerRow` override the heuristic.
- `expectedColumns` as a first-class signal: it turns an ambiguous multi-table
  document into a deterministic choice.
- Header detection scored over the first six rows with a confidence level;
  two-level headers are deliberately not merged.
- A confirmation preview whose wording asks "is this the table you meant?"
  rather than announcing success.
- Correction carried over from the family engine: the locator writes `column`
  rather than the previously dropped `field`, so row-level findings name the
  field they concern.

## 0.1.1

0.1.0 advertised `.xlsx`, `.xlsm`, `.csv` and `.tsv` but only `.docx` was wired:
the other four threw `unsupported-format`. That is a correctness bug in the
release, not a missing feature, so it is fixed here rather than left in the
description.

- **xlsx / xlsm reader.** Shared strings (the `<v>` is an index, not the value),
  inline strings (the value is in `<is>`, so reading `<v>` yields `''`), formula
  cells read through their cached `<v>` without recalculation, sheet order taken
  from `workbook.xml` plus `_rels` rather than assuming `sheet1.xml`, and dates
  resolved through `c@style` → `cellXfs` → `numFmtId` with quoted literals
  stripped so a unit suffix such as `0"月"` is not mistaken for a date token.
  A `0` in a date-formatted cell is treated as empty rather than as 1899-12-30.
- **csv / tsv reader.** RFC 4180 quoting, delimiter sniffing, and a GB18030
  fallback when the bytes are not valid UTF-8 — Chinese CSV exported from Excel
  on Windows is frequently GB18030, and decoding it as UTF-8 turns every column
  name into replacement characters.
- Both formats go through the same table-ranking, header-detection and preview
  pipeline as docx, so behaviour is identical across the three.
- 10 further tests (25 total): shared-string indirection, inline strings,
  formula caching, custom date formats, `tableIndex` on a later sheet, GB18030
  decoding, and leading-zero preservation.
