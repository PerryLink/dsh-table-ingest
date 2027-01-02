# dsh-table-ingest

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Converte tabelas `.docx`, `.xlsx`, `.xlsm`, `.csv` e `.tsv` em JSON estruturado pronto para verificadores de regras, com pontuação de candidatos, detecção de cabeçalho, mesclagem entre páginas e níveis de confiança.

![dsh-table-ingest tool card](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)

## Visão geral

`dsh-table-ingest` é um plugin e biblioteca sem dependências (`dsh-table-ingest/api`) para DeepSeek Harness (DSH). Ele analisa tabelas do Word, Excel e texto delimitado localmente, preenche células mescladas horizontais e verticais (`w:gridSpan`/`w:vMerge`), une tabelas de continuação entre páginas, recorre a GB18030 para CSV/TSV não UTF-8 e se recusa a adivinhar silenciosamente quando há tabelas ambíguas.

## Início rápido

### 1. Instale o plugin

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### Try this first after install

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

*(Bundled sample: `samples/quickstart/input/B-tender-multi-table.docx`)*


### 2. Execute com a amostra incluída

Pergunte ao DeepSeek Harness no chat:

> Extraia uma tabela da amostra incluída e diga qual índice foi selecionado, suas dimensões e a confiança do cabeçalho.

O plugin lê `samples/quickstart/input/B-tender-multi-table.docx` e retorna o índice selecionado, número de linhas/colunas, confiança do cabeçalho (`high`/`medium`/`low`) e prévia em Markdown.

![dsh-table-ingest quickstart example](docs/assets/quickstart.png)

## Recursos principais

- **Ingestão multiformato sem dependências**: Suporta `.docx`, `.xlsx`, `.xlsm`, `.csv` e `.tsv`, com fallback automático para GB18030 em codificações legadas.
- **Pontuação de candidatos sem suposição silenciosa**: Pontua tabelas candidatas com `expectedColumns` e `captionKeywords` e emite avisos em caso de ambiguidade.
- **Fidelidade de cabeçalhos e células mescladas**: Detecta linhas de cabeçalho com confiança explícita (`high`/`medium`/`low`), expande `w:gridSpan`/`w:vMerge` e une tabelas entre páginas.
- **API de plugin e biblioteca**: Invoque pela ferramenta `table_ingest` ou importe `dsh-table-ingest/api`.

## Como funciona

O plugin valida os limites do contêiner ZIP para `.docx`/`.xlsx`/`.xlsm`, extrai tabelas candidatas, expande células mescladas e linhas de continuação, detecta cabeçalhos e retorna `tableJson`, prévia em Markdown e `warnings`.

![dsh-table-ingest workflow](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## Comandos, ferramentas e interface

| Ferramenta | Nível de risco | Finalidade |
|---|---|---|
| `table_ingest` | R0 (Somente leitura) | Extrai `tableJson` estruturado, confiança do cabeçalho, prévia em Markdown e avisos de `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv` |

Detalhes completos dos parâmetros (`file`, `tableIndex`, `headerRow`, `expectedColumns`, `captionKeywords`, `previewRows`) e opções `Config` estão em [docs/configuration.md](docs/configuration.md).

## Configuração

Configure `timeoutMs` (padrão `60000`), `headerScanRows` (padrão `6`) e `previewRows` (padrão `10`) em `cordis.patch.yml`. Consulte [docs/configuration.md](docs/configuration.md) para o esquema completo.

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas arquivos locais indicados pelo usuário; não grava arquivos nem faz requisições de rede.
- **Proteção contra bombas ZIP**: Impõe limites estritos: máx. **256** entradas, **4 KiB** de nome, **8 MiB** comprimido por entrada, **8 MiB** descomprimido por entrada e **32 MiB** no total.
- **Sem desambiguação silenciosa**: Quando várias tabelas coincidem sem `tableIndex` ou pistas claras, retorna candidatos e avisos.
- **Apenas tabelas nativas**: Não executa OCR em PDFs digitalizados ou imagens.

## Compatibilidade

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `>=24.9.0 <25 || >=26.13.1` · Zero dependências em tempo de execução
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **9,620** (2026-10-23 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-table-ingest); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Extensões e uso avançado

- **Reuso programático**: Plugins downstream podem importar `dsh-table-ingest/api` diretamente (como `dsh-tender-requirements`).
- **Seleção precisa**: Combine `expectedColumns` e `captionKeywords`, ou fixe `tableIndex` e `headerRow` para extração determinística.

## Perguntas frequentes

**Arquivos binários legados `.doc` ou `.xls` são suportados?**  
Não. Converta-os para `.docx` ou `.xlsx` primeiro.

**Por que `rules/table-ingest.yaml` está vazio (`rules: []`)?**  
Intencionalmente: `dsh-table-ingest` faz ingestão determinista enquanto as regras de domínio ficam nos plugins consumidores.

**Suporta CSV em GBK/GB18030 exportado do Excel no Windows?**  
Sim. Arquivos CSV e TSV não UTF-8 usam automaticamente decodificação GB18030.

## Ecossistema e interoperabilidade

- **Consumidor downstream**: [dsh-tender-requirements](https://github.com/PerryLink/dsh-tender-requirements) utiliza `dsh-table-ingest` para extração de tabelas Word.
- Navegue pelos 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

`pnpm run check` executa `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
