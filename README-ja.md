# dsh-table-ingest

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

`.docx`、`.xlsx`、`.xlsm`、`.csv`、`.tsv` 内の複雑な表を、ルールチェッカーがそのまま扱える構造化 JSON に変換します（候補表スコアリング・ヘッダー検出・ページ跨ぎ結合・信頼度評価付き）。

![dsh-table-ingest ツールカード](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)

### インストール後の最初のプロンプト

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

## 概要

`dsh-table-ingest` は DeepSeek Harness（DSH）向けのゼロ依存テーブル抽出プラグイン兼ライブラリ（`dsh-table-ingest/api`）です。Word・Excel・区切りテキストの表をローカル解析し、結合セル（`w:gridSpan`/`w:vMerge`）、ページ跨ぎの継続表、非 UTF-8 時の GB18030 フォールバックに対応します。複数の候補表が曖昧な場合は黙って推測せず警告を返します。

## クイックスタート

### 1. プラグインをインストール

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### 2. 同梱サンプルで試す

DeepSeek Harness のチャットで次を実行します：

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

同梱の `samples/quickstart/input/B-tender-multi-table.docx` を解析し、選択された表インデックス、行列数、ヘッダー信頼度、Markdown プレビューを返します。

![dsh-table-ingest クイックスタート例](docs/assets/quickstart.png)

## 主な機能

- **複数形式のゼロ依存解析**：`.docx`、`.xlsx`、`.xlsm`、`.csv`、`.tsv` に対応し、非 UTF-8 の CSV/TSV は自動で GB18030 にフォールバックします。
- **候補表スコアリングと曖昧さ保護**：`expectedColumns` と `captionKeywords` で複数表を評価し、曖昧な場合は警告を返します。
- **ヘッダー検出と結合セル復元**：`high` / `medium` / `low` の信頼度を付与し、`w:gridSpan` / `w:vMerge` の展開とページ跨ぎ結合を行います。
- **プラグイン＆ライブラリ両対応**：`table_ingest` ツールとしての利用に加え、`dsh-table-ingest/api` から他プラグインへ組み込めます。

## 動作の仕組み

ローカルファイルを読み込み、ZIP コンテナ（`.docx`/`.xlsx`/`.xlsm`）の安全上限チェックと展開を行ったうえで候補表を抽出し、結合セルや継続表を復元して `tableJson`・Markdown プレビュー・`warnings` を出力します。

![dsh-table-ingest ワークフロー図](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## コマンド・ツール・UI

| ツール名 | リスクレベル | 用途 |
|---|---|---|
| `table_ingest` | R0（読み取り専用） | `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv` を解析し、`tableJson`・ヘッダー信頼度・Markdown プレビュー・警告を返す |

引数（`file`、`tableIndex`、`headerRow`、`expectedColumns`、`captionKeywords`、`previewRows`）と `Config` の詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

`cordis.patch.yml` で `timeoutMs`（既定 `60000`）、`headerScanRows`（既定 `6`）、`previewRows`（既定 `10`）を設定できます。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全ローカル・読み取り専用**：指定されたローカルファイルのみを読み込み、書き込みやネットワーク通信は行いません。
- **ZIP ボム対策**：最大 **256** エントリ、パス名最大 **4 KiB**、単一エントリ圧縮最大 **8 MiB**、単一エントリ展開最大 **8 MiB**、総展開量最大 **32 MiB**。
- **曖昧時に推測しない**：類似候補表が複数ある場合は候補一覧と警告を返します。
- **OCR 非対応**：画像やスキャン PDF からの OCR 抽出には対応していません。

## 互換性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · ランタイム依存ゼロ
<!-- /automd:compat -->

## 拡張と応用

- **ライブラリとして再利用**：`import ... from 'dsh-table-ingest/api'` により他プラグイン（例：`dsh-tender-requirements`）から直接呼び出せます。
- **高精度な表指定**：`expectedColumns` と `captionKeywords` の併用、または `tableIndex` と `headerRow` の明示指定が有効です。

## FAQ

**Q：旧形式の `.xls` や `.doc` には対応していますか？**
A：非対応です。`.xlsx` または `.docx` へ変換してから利用してください。

**Q：`rules/table-ingest.yaml` の `rules` が空なのはなぜですか？**
A：意図的な設計です。本プラグインは汎用抽出に専念し、業務ルールは下流プラグインで管理します。

**Q：Windows 出力の GBK CSV は文字化けしますか？**
A：いいえ。UTF-8 でない場合は自動で GB18030 にフォールバックします。

## エコシステムと相互運用

- **主な下流プラグイン**：`dsh-tender-requirements` が本プラグインの表抽出機能に依存しています。
- 全カタログは [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

`pnpm run check` は `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile` を実行します。

[Apache-2.0](LICENSE) ライセンスで公開されています。

<!-- automd:footer -->
<!-- /automd:footer -->
