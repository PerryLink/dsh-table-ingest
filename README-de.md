# dsh-table-ingest

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Konvertiert Tabellen aus `.docx`, `.xlsx`, `.xlsm`, `.csv` und `.tsv` in strukturiertes JSON für Regelprüfer — mit Kandidatenbewertung, Kopfzeilenerkennung, seitenübergreifendem Zusammenführen und Konfidenzbewertung.

![dsh-table-ingest Tool-Karte](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)

### Erster Prompt nach der Installation

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

## Überblick

`dsh-table-ingest` ist ein abhängigkeitsfreies Tabellenextraktions-Plugin und eine Bibliothek (`dsh-table-ingest/api`) für DeepSeek Harness (DSH). Es analysiert Word-, Excel- und Texttabellen lokal, löst verbundene Zellen (`w:gridSpan`/`w:vMerge`) auf, führt Fortsetzungstabellen über Seiten hinweg zusammen, nutzt GB18030 als Fallback für Nicht-UTF-8-Dateien und rät bei mehrdeutigen Kandidaten nicht stillschweigend.

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### 2. Mit dem mitgelieferten Beispiel testen

Im DeepSeek-Harness-Chat eingeben:

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

Liest `samples/quickstart/input/B-tender-multi-table.docx` und gibt Tabellenindex, Dimensionen, Kopfzeilen-Konfidenz und eine Markdown-Vorschau zurück.

![dsh-table-ingest Schnellstart-Beispiel](docs/assets/quickstart.png)

## Kernfunktionen

- **Abhängigkeitsfreies Multiformat-Parsing**: Unterstützt `.docx`, `.xlsx`, `.xlsm`, `.csv` und `.tsv` mit automatischem GB18030-Fallback.
- **Kandidatenbewertung ohne stilles Raten**: Bewertet Tabellen anhand von `expectedColumns` und `captionKeywords` und meldet Mehrdeutigkeiten explizit.
- **Kopfzeilen- und Zellverband-Treue**: Vergibt `high`/`medium`/`low`-Konfidenz, löst `w:gridSpan`/`w:vMerge` auf und verbindet Folgetabellen.
- **Plugin + Bibliotheks-API**: Direkt als Tool `table_ingest` nutzbar oder über `dsh-table-ingest/api` einbindbar.

## Funktionsweise

Prüft ZIP-Sicherheitsgrenzen für `.docx`/`.xlsx`/`.xlsm`, extrahiert Kandidatentabellen, stellt verbundene Zellen und Folgetabellen wieder her und liefert `tableJson`, Markdown-Vorschau sowie `warnings`.

![dsh-table-ingest Ablaufdiagramm](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## Befehle, Tools und UI

| Tool | Risikostufe | Zweck |
|---|---|---|
| `table_ingest` | R0 (Schreibgeschützt) | Extrahiert `tableJson`, Kopfzeilen-Konfidenz, Markdown-Vorschau und Warnungen aus `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv` |

Parameter (`file`, `tableIndex`, `headerRow`, `expectedColumns`, `captionKeywords`, `previewRows`) und `Config`-Optionen stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Konfigurieren Sie `timeoutMs` (Standard `60000`), `headerScanRows` (Standard `6`) und `previewRows` (Standard `10`) in `cordis.patch.yml`. Details in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Schreibgeschützt & offline**: Liest nur angegebene lokale Dateien; keine Schreibzugriffe oder Netzwerkaufrufe.
- **ZIP-Bomben-Schutz**: Max. **256** Einträge, Namenslänge **4 KiB**, komprimiert **8 MiB** pro Eintrag, entpackt **8 MiB** pro Eintrag, gesamt **32 MiB**.
- **Kein stilles Disambiguieren**: Gibt bei ähnlichen Kandidaten die Liste samt Warnungen zurück.
- **Nur native Tabellen**: Kein OCR auf gescannten PDFs oder Bildern.

## Kompatibilität

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Keine Laufzeitabhängigkeiten
<!-- /automd:compat -->

## Erweiterungen und fortgeschrittene Nutzung

- **Programmatische Wiederverwendung**: Importieren Sie `dsh-table-ingest/api` direkt aus nachgelagerten Plugins (z. B. `dsh-tender-requirements`).
- **Präzise Tabellenauswahl**: Kombinieren Sie `expectedColumns` und `captionKeywords` oder fixieren Sie `tableIndex` und `headerRow`.

## FAQ

**F: Werden alte Binärformate `.doc` oder `.xls` unterstützt?**
A: Nein. Bitte zuerst in `.docx` oder `.xlsx` konvertieren.

**F: Warum ist `rules/table-ingest.yaml` leer (`rules: []`)?**
A: Absichtlich — dieses Plugin übernimmt die generische Extraktion, Geschäftsregeln liegen in nachgelagerten Plugins.

**F: Funktionieren GBK/GB18030-CSV-Exporte aus Windows Excel?**
A: Ja, Nicht-UTF-8-Dateien fallen automatisch auf GB18030 zurück.

## Ökosystem und Interoperabilität

- **Nachgelagerter Nutzer**: `dsh-tender-requirements` baut auf `dsh-table-ingest` auf.
- Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```bash
pnpm install
pnpm run check
```

`pnpm run check` führt `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile` aus.

Lizenziert unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
