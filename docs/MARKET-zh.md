# 表格摄取（dsh-table-ingest）

将 `.docx`、`.xlsx`、`.xlsm`、`.csv`、`.tsv` 中的复杂表格转换为规则检查器可直接消费的结构化表格 JSON，附带候选表打分、表头识别、跨页合并与置信度评估（同时导出 `dsh-table-ingest/api`）。

## 解决什么问题

- **多格式零依赖解析**：原生解析 Word、Excel 与分隔符文本表格；非 UTF-8 CSV/TSV 自动回退 GB18030 解码。
- **候选表打分与歧义保护**：结合 `expectedColumns` 与 `captionKeywords` 对多表评分，歧义时显式报告而非静默盲选。
- **合并单元格与跨页续表**：自动展开 `w:gridSpan` / `w:vMerge` 并拼接跨页续表，给出 `high` / `medium` / `low` 表头置信度。
- **ZIP 防炸弹安全上限**：最多 256 个条目、路径名 4 KiB、单条目压缩 8 MiB、单条目解压 8 MiB、总解压 32 MiB。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

装完后第一句试试：

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

（自带样例：`samples/quickstart/input/B-tender-multi-table.docx`）

## 核心工具与配置

- 工具：`table_ingest`（R0 只读，输出 `tableJson`、表头置信度、Markdown 预览与 `warnings`）。
- 配置项：`timeoutMs`（默认 `60000`）、`headerScanRows`（默认 `6`）、`previewRows`（默认 `10`）。

## 隐私与边界

- 纯本地只读，零运行时依赖，无外部网络请求。
- 仅解析原生结构化表格，不对图片或扫描版 PDF 执行 OCR；不支持旧版二进制 `.doc`/`.xls`。
