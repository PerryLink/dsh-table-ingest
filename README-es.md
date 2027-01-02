# dsh-table-ingest

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Convierte tablas `.docx`, `.xlsx`, `.xlsm`, `.csv` y `.tsv` en JSON estructurado listo para comprobadores de reglas, con puntuación de candidatos, detección de encabezados, fusión entre páginas y niveles de confianza.

![dsh-table-ingest tool card](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)

## Descripción general

`dsh-table-ingest` es un plugin y biblioteca sin dependencias (`dsh-table-ingest/api`) para DeepSeek Harness (DSH). Analiza tablas de Word, Excel y texto delimitado localmente, rellena celdas combinadas horizontales y verticales (`w:gridSpan`/`w:vMerge`), une tablas de continuación entre páginas, usa GB18030 como respaldo para CSV/TSV no UTF-8 y se niega a adivinar en silencio cuando existen varias tablas ambiguas.

## Inicio rápido

### 1. Instala el plugin

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### Try this first after install

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

*(Bundled sample: `samples/quickstart/input/B-tender-multi-table.docx`)*


### 2. Ejecuta con la muestra integrada

Pregunta a DeepSeek Harness en el chat:

> Extrae una tabla de la muestra integrada e indícame qué índice se seleccionó, sus dimensiones y la confianza del encabezado.

El plugin lee `samples/quickstart/input/B-tender-multi-table.docx` y muestra el índice seleccionado, el recuento de filas/columnas, la confianza del encabezado (`high`/`medium`/`low`) y una vista previa en Markdown.

![dsh-table-ingest quickstart example](docs/assets/quickstart.png)

## Capacidades principales

- **Ingesta multiformato sin dependencias**: Soporta `.docx`, `.xlsx`, `.xlsm`, `.csv` y `.tsv`, con respaldo automático a GB18030 para codificaciones heredadas.
- **Puntuación de candidatos sin adivinanzas silenciosas**: Puntúa las tablas candidatas mediante `expectedColumns` y `captionKeywords` y emite advertencias en caso de ambigüedad.
- **Fidelidad de encabezados y celdas combinadas**: Detecta filas de encabezado con confianza explícita (`high`/`medium`/`low`), expande `w:gridSpan`/`w:vMerge` y fusiona tablas continuadas entre páginas.
- **API de plugin y biblioteca**: Se invoca mediante la herramienta `table_ingest` o importando `dsh-table-ingest/api`.

## Cómo funciona

El plugin valida los límites del contenedor ZIP para `.docx`/`.xlsx`/`.xlsm`, extrae tablas candidatas, expande celdas combinadas y filas de continuación, detecta encabezados y devuelve `tableJson`, vista previa en Markdown y `warnings`.

![dsh-table-ingest workflow](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## Comandos, herramientas e interfaz

| Herramienta | Nivel de riesgo | Propósito |
|---|---|---|
| `table_ingest` | R0 (Solo lectura) | Extrae `tableJson` estructurado, confianza de encabezado, vista previa en Markdown y advertencias desde `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv` |

Los detalles de parámetros (`file`, `tableIndex`, `headerRow`, `expectedColumns`, `captionKeywords`, `previewRows`) y opciones de `Config` se documentan en [docs/configuration.md](docs/configuration.md).

## Configuración

Configura `timeoutMs` (predeterminado `60000`), `headerScanRows` (predeterminado `6`) y `previewRows` (predeterminado `10`) en `cordis.patch.yml`. Consulta [docs/configuration.md](docs/configuration.md) para ver el esquema completo.

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Lee únicamente archivos locales especificados por el usuario; no escribe nada ni realiza peticiones de red.
- **Protección contra bombas ZIP**: Impone límites estrictos: máximo **256** entradas, **4 KiB** de longitud de nombre, **8 MiB** comprimido por entrada, **8 MiB** descomprimido por entrada y **32 MiB** descomprimido total.
- **Sin desambiguación silenciosa**: Cuando varias tablas coinciden de forma similar sin `tableIndex` ni pistas distintivas, devuelve candidatos y advertencias.
- **Solo tablas nativas**: No realiza OCR en PDF escaneados ni imágenes.

## Compatibilidad

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `>=24.9.0 <25 || >=26.13.1` · Cero dependencias en tiempo de ejecución
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **9,620** (2026-10-23 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-table-ingest); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Extensiones y uso avanzado

- **Reutilización programática**: Plugins posteriores pueden importar `dsh-table-ingest/api` directamente (como hace `dsh-tender-requirements`).
- **Selección precisa**: Combina `expectedColumns` y `captionKeywords`, o fija `tableIndex` y `headerRow` para extracción determinista.

## Preguntas frecuentes

**¿Se admiten archivos binarios antiguos `.doc` o `.xls`?**  
No. Conviértelos primero a `.docx` o `.xlsx`.

**¿Por qué `rules/table-ingest.yaml` está vacío (`rules: []`)?**  
Intencionalmente: `dsh-table-ingest` ofrece ingesta determinista de tablas mientras que las reglas de dominio viven en los plugins consumidores.

**¿Maneja CSV en GBK/GB18030 exportados desde Excel en Windows?**  
Sí. Los archivos CSV y TSV no UTF-8 recurren automáticamente a decodificación GB18030.

## Ecosistema e interoperabilidad

- **Consumidor posterior**: [dsh-tender-requirements](https://github.com/PerryLink/dsh-tender-requirements) depende de `dsh-table-ingest` para la extracción de tablas Word.
- Explora los 99 plugins de la familia en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

`pnpm run check` ejecuta `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
