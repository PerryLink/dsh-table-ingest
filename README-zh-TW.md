# dsh-table-ingest

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

將 `.docx`、`.xlsx`、`.xlsm`、`.csv`、`.tsv` 中的複雜表格轉換為規則檢查器可直接消費的結構化表格 JSON，附帶候選表打分、表頭識別、跨頁合併與置信度評估。

![dsh-table-ingest 工具卡片](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)

### 裝完後第一句試試

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

## 簡介

`dsh-table-ingest` 是 DeepSeek Harness（DSH）生態的通用表格抽取基礎外掛與函式庫（同時匯出 `dsh-table-ingest/api`）。它無需外部執行期相依，可直接解析 Word、Excel 與分隔符文字表格，自動處理合併儲存格（`w:gridSpan`/`w:vMerge`）、跨頁續表與非 UTF-8 編碼回退（GB18030），並在多表存在歧義時拒絕靜默猜測。

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### 2. 使用內建範例試跑

在 DeepSeek Harness 對話中直接輸入：

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

外掛將解析內建多表範例 `samples/quickstart/input/B-tender-multi-table.docx`，傳回選中表格索引、行列規模、表頭置信度與 Markdown 預覽。

![dsh-table-ingest 快速上手範例](docs/assets/quickstart.png)

## 核心能力

- **多格式零相依解析**：原生支援 `.docx`、`.xlsx`、`.xlsm`、`.csv`、`.tsv`；非 UTF-8 編碼的 CSV/TSV 自動回退至 GB18030 解碼。
- **候選表打分與歧義保護**：結合 `expectedColumns` 與 `captionKeywords` 對多張候選表評分；歧義時顯式報告而不盲選。
- **智慧表頭與合併儲存格還原**：自動識別表頭列並給出 `high` / `medium` / `low` 置信度，展開 `w:gridSpan` / `w:vMerge` 並拼接跨頁續表。
- **雙模式重用**：既可透過 `table_ingest` 工具呼叫，也可經由 `dsh-table-ingest/api` 供其他外掛整合。

## 工作原理

工具讀取本地文件後，對 ZIP 容器（`.docx`/`.xlsx`/`.xlsm`）執行安全限額校驗與解壓，提取全部候選表並還原合併儲存格與跨頁續表，再輸出標準 `tableJson`、Markdown 預覽及 `warnings` 清單。

![dsh-table-ingest 工作流程圖](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## 命令、工具與介面

| 工具名 | 風險等級 | 作用 |
|---|---|---|
| `table_ingest` | R0（唯讀） | 解析 `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv`，輸出結構化 `tableJson`、表頭置信度、Markdown 預覽與告警 |

完整參數說明（`file`、`tableIndex`、`headerRow`、`expectedColumns`、`captionKeywords`、`previewRows`）及 `Config` 設定項見 [docs/configuration.md](docs/configuration.md)。

## 設定

支援在 `cordis.patch.yml` 中設定 `timeoutMs`（預設 `60000`）、`headerScanRows`（預設 `6`）與 `previewRows`（預設 `10`）。完整設定說明請參閱 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純本地唯讀**：僅讀取使用者指定的本地文件，不寫入檔案、不發起網路請求。
- **ZIP 防炸彈保護**：最多 **256** 個條目、路徑名上限 **4 KiB**、單條目壓縮上限 **8 MiB**、單條目解壓上限 **8 MiB**、總解壓上限 **32 MiB**。
- **歧義不盲猜**：有多張相似候選表且未提供 `tableIndex` 或區分關鍵字時，傳回候選清單與告警。
- **純文字/掃描檔限制**：不支援對圖片或掃描版 PDF 執行 OCR 抽表。

## 相容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · 零執行期相依
<!-- /automd:compat -->

## 擴充與進階

- **作為基礎庫整合**：其他 DSH 外掛可透過 `import ... from 'dsh-table-ingest/api'` 重用表格抽取管線（例如 `dsh-tender-requirements`）。
- **精準定位目標表**：同時傳入 `expectedColumns` 與 `captionKeywords`，或直接鎖定 `tableIndex` 與 `headerRow`。

## FAQ

**Q：舊版 `.xls` 或 `.doc` 二進位格式支援嗎？**
A：不支援，請先另存為 `.xlsx` 或 `.docx` 後再抽取。

**Q：為何 `rules/table-ingest.yaml` 裡 `rules` 是空的？**
A：刻意設計。本外掛專注於通用抽表，業務規則由下游外掛承載。

**Q：Windows 匯出的 GBK 編碼 CSV 會亂碼嗎？**
A：不會，非合法 UTF-8 時自動回退至 GB18030 解碼。

## 生態與互通

- **核心下游外掛**：`dsh-tender-requirements` 直接相依本外掛抽取招標文件表格。
- 完整 PerryLink DSH 外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

`pnpm run check` 會依序執行 `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`。

採用 [Apache-2.0](LICENSE) 授權條款開源。

<!-- automd:footer -->
<!-- /automd:footer -->
