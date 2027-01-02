# dsh-table-ingest

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Преобразует таблицы `.docx`, `.xlsx`, `.xlsm`, `.csv` и `.tsv` в структурированный JSON для проверяющих правил — с оценкой кандидатов, распознаванием заголовков, склейкой между страницами и уровнем уверенности.

![Карточка dsh-table-ingest](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)

### Попробуйте после установки

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

## Обзор

`dsh-table-ingest` — плагин и библиотека без зависимостей (`dsh-table-ingest/api`) для DeepSeek Harness (DSH). Локально разбирает таблицы Word, Excel и текстовые файлы с разделителями, разворачивает объединённые ячейки (`w:gridSpan`/`w:vMerge`), склеивает таблицы-продолжения между страницами, переключается на GB18030 для не-UTF-8 CSV/TSV и не угадывает молча при неоднозначности.

## Быстрый старт

### 1. Установите плагин

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### 2. Запустите на встроенном примере

В чате DeepSeek Harness:

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

Плагин читает `samples/quickstart/input/B-tender-multi-table.docx` и возвращает индекс выбранной таблицы, размеры, уверенность заголовка и предпросмотр Markdown.

![Пример быстрого старта dsh-table-ingest](docs/assets/quickstart.png)

## Основные возможности

- **Разбор разных форматов без зависимостей**: Поддерживает `.docx`, `.xlsx`, `.xlsm`, `.csv` и `.tsv` с автопереключением на GB18030.
- **Оценка кандидатов без слепого выбора**: Оценивает таблицы по `expectedColumns` и `captionKeywords`, выводя предупреждения при неоднозначности.
- **Точность заголовков и объединённых ячеек**: Уровни уверенности `high`/`medium`/`low`, раскрытие `w:gridSpan`/`w:vMerge` и склейка продолжений между страницами.
- **Плагин + библиотечный API**: Вызывается через инструмент `table_ingest` или импортируется через `dsh-table-ingest/api`.

## Как это работает

Плагин проверяет лимиты безопасности ZIP для `.docx`/`.xlsx`/`.xlsm`, извлекает кандидаты, разворачивает объединённые ячейки и продолжения, определяет заголовки и возвращает `tableJson`, Markdown-предпросмотр и `warnings`.

![Схема работы dsh-table-ingest](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## Команды, инструменты и интерфейс

| Инструмент | Уровень риска | Назначение |
|---|---|---|
| `table_ingest` | R0 (Только чтение) | Извлекает `tableJson`, уверенность заголовка, Markdown-предпросмотр и предупреждения из `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv` |

Параметры (`file`, `tableIndex`, `headerRow`, `expectedColumns`, `captionKeywords`, `previewRows`) и `Config` описаны в [docs/configuration.md](docs/configuration.md).

## Конфигурация

Настройте `timeoutMs` (по умолчанию `60000`), `headerScanRows` (по умолчанию `6`) и `previewRows` (по умолчанию `10`) в `cordis.patch.yml`. Подробнее в [docs/configuration.md](docs/configuration.md).

## Границы безопасности, права и известные ограничения

- **Локальное чтение**: Читает только указанные локальные файлы; ничего не записывает и не делает сетевых запросов.
- **Защита от ZIP-бомб**: Макс. **256** записей, длина имени **4 KiB**, сжатый размер записи **8 MiB**, распаковка записи **8 MiB**, общая распаковка **32 MiB**.
- **Без скрытого выбора**: При нескольких похожих таблицах возвращает список кандидатов и предупреждения.
- **Только нативные таблицы**: OCR для сканов PDF и изображений не поддерживается.

## Совместимость

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Нулевые зависимости
<!-- /automd:compat -->

## Расширения и продвинутое использование

- **Повторное использование как библиотеки**: Импортируйте `dsh-table-ingest/api` из других плагинов (например, `dsh-tender-requirements`).
- **Точный выбор таблицы**: Комбинируйте `expectedColumns` и `captionKeywords`, либо задавайте `tableIndex` и `headerRow` явно.

## FAQ

**В: Поддерживаются ли старые бинарные форматы `.doc` и `.xls`?**
О: Нет. Предварительно пересохраните их в `.docx` или `.xlsx`.

**В: Почему в `rules/table-ingest.yaml` указано `rules: []`?**
О: Это намеренно: плагин отвечает за универсальное извлечение таблиц, а предметные правила находятся в зависимых плагинах.

**В: Корректно ли читаются CSV в кодировке GBK/GB18030 из Windows Excel?**
О: Да, при невалидном UTF-8 выполняется автоматический откат на GB18030.

## Экосистема и совместимость

- **Основной потребитель**: `dsh-tender-requirements` использует `dsh-table-ingest`.
- Полный каталог плагинов доступен в [docs/family.md](docs/family.md).

## Разработка и лицензия

```bash
pnpm install
pnpm run check
```

`pnpm run check` выполняет `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Лицензия [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
