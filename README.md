# dsh-table-ingest

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

将 `.docx`、`.xlsx`、`.xlsm`、`.csv`、`.tsv` 中的复杂表格转换为规则检查器可直接消费的结构化表格 JSON，附带候选表打分、表头识别、跨页合并与置信度评估。

![dsh-table-ingest 工具卡片](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)


### 装完后第一句试试

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

## 简介

`dsh-table-ingest` 是 DeepSeek Harness（DSH）生态的通用表格抽取基础插件与库包（同时导出 `dsh-table-ingest/api`）。它无需外部运行时依赖，可直接解析 Word、Excel 与分隔符文本表格，自动处理合并单元格（`w:gridSpan`/`w:vMerge`）、跨页续表与非 UTF-8 编码回退（GB18030），并在多表存在歧义时拒绝静默猜测，确保下游规则检查与审核链路的数据可信度。

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### 2. 使用自带样例试跑

在 DeepSeek Harness 对话中直接输入：

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

插件将解析自带多表样例 `samples/quickstart/input/B-tender-multi-table.docx`，返回选中表格索引、行列规模、表头置信度以及 Markdown 预览。

![dsh-table-ingest 快速上手示例](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **多格式零依赖解析**：原生支持 `.docx`、`.xlsx`、`.xlsm`、`.csv`、`.tsv`；遇到非 UTF-8 编码的 CSV/TSV 自动回退至 GB18030 解码。
- **候选表打分与歧义保护**：结合 `expectedColumns` 与 `captionKeywords` 对文档内多张候选表评分；若存在歧义则显式报告而不静默盲选。
- **智能表头与合并单元格还原**：自动识别表头行并给出 `high` / `medium` / `low` 置信度，自动展开 Word 水平/垂直合并单元格（`w:gridSpan` / `w:vMerge`）并拼接跨页续表。
- **双模式复用**：既可通过 `table_ingest` 工具在 DSH 对话中直接调用，也可通过 `dsh-table-ingest/api` 作为底层解析库供其他插件集成。

## 工作原理

工具读取本地文档后，对 ZIP 容器（`.docx`/`.xlsx`/`.xlsm`）执行安全限额校验与解压，提取全部候选表并还原合并单元格与跨页续表，再依据表头扫描与候选打分模型输出标准 `tableJson`、Markdown 预览及 `warnings` 列表。

![dsh-table-ingest 工作流程图](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## 命令、工具与界面

| 工具名 | 风险等级 | 作用 |
|---|---|---|
| `table_ingest` | R0（只读） | 解析 `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv`，输出结构化 `tableJson`、表头置信度、Markdown 预览与告警 |

完整参数说明（`file`、`tableIndex`、`headerRow`、`expectedColumns`、`captionKeywords`、`previewRows`）及 `Config` 配置项见 [docs/configuration.md](docs/configuration.md)。

## 配置

支持在 `cordis.patch.yml` 中配置 `timeoutMs`（默认 `60000`）、`headerScanRows`（默认 `6`）与 `previewRows`（默认 `10`）。完整配置表与规则文件说明请参阅 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地只读**：仅读取用户指定的本地文档，不写入文件、不发起网络请求。
- **ZIP 防炸弹保护**：内置容器安全上限——最多 **256** 个条目、路径名上限 **4 KiB**、单条目压缩上限 **8 MiB**、单条目解压上限 **8 MiB**、总解压上限 **32 MiB**。
- **歧义不盲猜**：当文档内有多张相似候选表且未提供 `tableIndex` 或区分关键词时，将返回候选列表与告警，需显式指定目标表。
- **纯文本/扫描件限制**：仅解析原生结构化表格，不支持从图片或扫描版 PDF 中通过 OCR 抽表。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node.js `^24.22.3 || >=26.13.1` · 零运行时依赖
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**9,620**（2026-10-23 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-table-ingest)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 扩展与进阶

- **作为基础库集成**：其他 DSH 插件可通过 `import ... from 'dsh-table-ingest/api'` 复用确定性表格抽取管线（例如 `dsh-tender-requirements`）。
- **精准定位复杂文档中的目标表**：在调用 `table_ingest` 时同时传入 `expectedColumns` 与 `captionKeywords`，或直接锁定 `tableIndex` 与 `headerRow`。

## FAQ

**Q：旧版 `.xls` 或 `.doc` 二进制格式支持吗？**
A：不支持，请先在 Office 或 LibreOffice 中另存为 `.xlsx` 或 `.docx` 后再抽取。

**Q：为什么 `rules/table-ingest.yaml` 里 `rules` 是空的？**
A：这是刻意设计。`dsh-table-ingest` 聚焦于通用结构化抽表本身，具体业务核查规则由下游领域插件承载。

**Q：中文 CSV 在 Windows 导出的 GBK 编码会乱码吗？**
A：不会，当文件非合法 UTF-8 时，插件会自动回退至 GB18030 解码。

## 生态与互操作

- **核心下游插件**：[dsh-tender-requirements](https://github.com/PerryLink/dsh-tender-requirements) 直接依赖本插件抽取招标文件表格。
- **常见协同**：为各类财务、招投标、质检与供应链核查插件提供前置表格标准化能力。
- 浏览全部 99 个 PerryLink 插件请见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

`pnpm run check` 将依次执行 `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`。

本仓库采用 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
