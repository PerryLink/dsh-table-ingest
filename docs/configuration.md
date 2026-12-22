# dsh-table-ingest 配置与工具参考

## 插件配置项（Schemastery `Config`）

在 `cordis.patch.yml` 或宿主插件配置中可调整以下参数（定义于 `src/config.ts`）：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `timeoutMs` | `number` | `60000` | 单次表格解析与抽取的超时上限（毫秒） |
| `headerScanRows` | `number` | `6` | 自动识别表头时扫描的最大前导行数 |
| `previewRows` | `number` | `10` | 返回 Markdown 预览表格时默认展示的数据行数 |

## 工具与参数清单

| 工具 | 风险等级 | 参数 | 说明 |
|---|---|---|---|
| `table_ingest` | R0（只读） | `file`（必填）、`tableIndex`、`headerRow`、`expectedColumns`、`captionKeywords`、`previewRows` | 从 `.docx`、`.xlsx`、`.xlsm`、`.csv`、`.tsv` 中抽取结构化表格 JSON、候选表打分、表头置信度（`high`/`medium`/`low`）、Markdown 预览与告警列表 |

### 参数说明

| 参数 | 必填 | 说明 |
|---|---|---|
| `file` | 是 | 本地文件路径，支持 `.docx`、`.xlsx`、`.xlsm`、`.csv`、`.tsv`（非 UTF-8 的 CSV/TSV 自动回退 GB18030 解码） |
| `tableIndex` | 否 | 显式指定目标表格索引；在多表歧义场景下用于锁定目标表 |
| `headerRow` | 否 | 显式指定表头所在行号，覆盖自动表头检测 |
| `expectedColumns` | 否 | 期望列名数组，用于候选表打分与列对齐校验 |
| `captionKeywords` | 否 | 表题/上下文关键词数组，用于辅助定位多表文档中的目标表 |
| `previewRows` | 否 | 覆盖本次调用返回的 Markdown 预览行数 |

## 库导出接口

除 DSH 工具外，本包同时导出 `dsh-table-ingest/api`，供下游规则插件（如 `dsh-tender-requirements`）直接调用表格解析与抽取能力。

## 规则文件与安全限额

- `rules/table-ingest.yaml` 默认为空规则集（`rules: []`），解析逻辑为纯确定性结构化抽取。
- 针对 `.docx` / `.xlsx` / `.xlsm` ZIP 容器内置防炸弹限额：最多 **256** 个条目、单条目路径上限 **4 KiB**、单条目压缩体积上限 **8 MiB**、单条目解压上限 **8 MiB**、总解压上限 **32 MiB**。
