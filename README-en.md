# dsh-table-ingest

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Convert `.docx`, `.xlsx`, `.xlsm`, `.csv`, and `.tsv` tables into structured JSON ready for rule checkers—with candidate scoring, header detection, cross-page merging, and confidence ratings.

![dsh-table-ingest tool card](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)

## Overview

`dsh-table-ingest` is a zero-dependency table-extraction plugin and library (`dsh-table-ingest/api`) for DeepSeek Harness (DSH). It parses Word, Excel, and delimited text tables locally, fills horizontal and vertical merged cells (`w:gridSpan`/`w:vMerge`), stitches cross-page continuation tables, falls back to GB18030 for non-UTF-8 CSV/TSV files, and refuses to guess silently when multiple candidate tables are ambiguous.

## Quick Start

### 1. Install the plugin

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### Try this first after install

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

*(Bundled sample: `samples/quickstart/input/B-tender-multi-table.docx`)*


### 2. Run with the bundled sample

Ask DeepSeek Harness in chat:

> Extract a table from the bundled sample and tell me which table index was selected, its dimensions, and header confidence.

The plugin reads `samples/quickstart/input/B-tender-multi-table.docx` and outputs the selected table index, row/column counts, header confidence (`high`/`medium`/`low`), and a Markdown preview.

![dsh-table-ingest quickstart example](docs/assets/quickstart.png)

## Core Capabilities

- **Zero-dependency multi-format ingestion**: Supports `.docx`, `.xlsx`, `.xlsm`, `.csv`, and `.tsv`, with automatic GB18030 fallback for legacy Chinese CSV/TSV encodings.
- **Candidate scoring without silent guessing**: Scores candidate tables using `expectedColumns` and `captionKeywords` and surfaces warnings rather than guessing on ambiguous matches.
- **Header & merged-cell fidelity**: Detects header rows with explicit confidence levels (`high`/`medium`/`low`), expands `w:gridSpan`/`w:vMerge` cells, and merges cross-page continuation tables.
- **Plugin + Library API**: Invoke via the `table_ingest` DSH tool or import `dsh-table-ingest/api` from downstream checker plugins.

## How It Works

The plugin validates ZIP container limits for `.docx`/`.xlsx`/`.xlsm`, extracts candidate tables, expands merged cells and continuation rows, detects headers, and returns structured `tableJson`, a Markdown preview, and `warnings`.

![dsh-table-ingest workflow](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## Commands, Tools & UI

| Tool | Risk Level | Purpose |
|---|---|---|
| `table_ingest` | R0 (Read-only) | Extracts structured `tableJson`, header confidence, Markdown preview, and warnings from `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv` |

Full parameter details (`file`, `tableIndex`, `headerRow`, `expectedColumns`, `captionKeywords`, `previewRows`) and `Config` options are documented in [docs/configuration.md](docs/configuration.md).

## Configuration

Configure `timeoutMs` (default `60000`), `headerScanRows` (default `6`), and `previewRows` (default `10`) in `cordis.patch.yml`. See [docs/configuration.md](docs/configuration.md) for the complete schema.

## Security Boundaries, Permissions & Known Limitations

- **Read-only & offline**: Reads user-specified local files only; writes nothing and makes zero network requests.
- **ZIP bomb protection**: Enforces strict container caps—max **256** entries, **4 KiB** entry name length, **8 MiB** compressed entry size, **8 MiB** per-entry inflate output, and **32 MiB** total inflate output.
- **No silent disambiguation**: When multiple tables match closely without `tableIndex` or discriminating hints, candidates and warnings are returned for explicit selection.
- **Native tables only**: Does not perform OCR on scanned PDFs or images.

## Compatibility

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **9,620** (2026-10-23 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-table-ingest); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Extensions & Advanced Usage

- **Programmatic reuse**: Downstream plugins can import `dsh-table-ingest/api` directly (as used by `dsh-tender-requirements`).
- **Precision targeting**: Combine `expectedColumns` and `captionKeywords`, or pin `tableIndex` and `headerRow` for deterministic extraction in multi-table documents.

## FAQ

**Q: Are legacy binary `.doc` or `.xls` files supported?**
A: No. Convert them to `.docx` or `.xlsx` first.

**Q: Why is `rules/table-ingest.yaml` empty (`rules: []`)?**
A: Intentionally—`dsh-table-ingest` provides deterministic table ingestion while domain-specific rules live in downstream checker plugins.

**Q: Does it handle GBK/GB18030 CSV exports from Windows Excel?**
A: Yes. Non-UTF-8 CSV and TSV files automatically fall back to GB18030 decoding.

## Ecosystem & Interoperability

- **Downstream consumer**: [dsh-tender-requirements](https://github.com/PerryLink/dsh-tender-requirements) relies on `dsh-table-ingest` for Word table extraction.
- Browse all 99 PerryLink DSH plugins in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

`pnpm run check` executes `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
