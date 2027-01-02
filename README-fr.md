# dsh-table-ingest

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Convertit les tableaux `.docx`, `.xlsx`, `.xlsm`, `.csv` et `.tsv` en JSON structuré prêt pour les vérificateurs de règles — avec score des candidats, détection d'en-têtes, fusion inter-pages et niveau de confiance.

![Carte dsh-table-ingest](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)

### Premier prompt à essayer

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

## Vue d'ensemble

`dsh-table-ingest` est un plugin et une bibliothèque sans dépendance (`dsh-table-ingest/api`) pour DeepSeek Harness (DSH). Il analyse localement les tableaux Word, Excel et texte délimité, déplie les cellules fusionnées (`w:gridSpan`/`w:vMerge`), fusionne les tableaux de continuation inter-pages, bascule vers GB18030 pour les CSV/TSV non UTF-8 et refuse de deviner silencieusement en cas d'ambiguïté.

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### 2. Tester avec l'exemple inclus

Dans DeepSeek Harness :

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

Le plugin lit `samples/quickstart/input/B-tender-multi-table.docx` et renvoie l'index du tableau retenu, ses dimensions, la confiance d'en-tête et un aperçu Markdown.

![Exemple rapide dsh-table-ingest](docs/assets/quickstart.png)

## Capacités principales

- **Ingestion multiformat sans dépendance** : `.docx`, `.xlsx`, `.xlsm`, `.csv` et `.tsv`, avec repli automatique GB18030 pour les CSV/TSV non UTF-8.
- **Score des candidats sans devinette** : Évalue les tableaux via `expectedColumns` et `captionKeywords` et signale toute ambiguïté.
- **Fidélité des en-têtes et fusions** : Niveaux de confiance `high`/`medium`/`low`, expansion `w:gridSpan`/`w:vMerge` et fusion inter-pages.
- **Plugin + API bibliothèque** : Utilisable via l'outil `table_ingest` ou en important `dsh-table-ingest/api`.

## Fonctionnement

Le plugin vérifie les limites de sécurité ZIP pour `.docx`/`.xlsx`/`.xlsm`, extrait les tableaux candidats, restaure les cellules fusionnées et les suites inter-pages, puis renvoie `tableJson`, un aperçu Markdown et `warnings`.

![Flux dsh-table-ingest](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## Commandes, outils et interface

| Outil | Niveau de risque | Rôle |
|---|---|---|
| `table_ingest` | R0 (Lecture seule) | Extrait `tableJson`, confiance d'en-tête, aperçu Markdown et alertes depuis `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv` |

Détails des paramètres (`file`, `tableIndex`, `headerRow`, `expectedColumns`, `captionKeywords`, `previewRows`) et `Config` dans [docs/configuration.md](docs/configuration.md).

## Configuration

Configurez `timeoutMs` (défaut `60000`), `headerScanRows` (défaut `6`) et `previewRows` (défaut `10`) dans `cordis.patch.yml`. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule hors ligne** : Lit uniquement les fichiers locaux indiqués ; aucune écriture ni requête réseau.
- **Protection anti-bombe ZIP** : Max **256** entrées, nom **4 KiB**, entrée compressée **8 MiB**, décompression par entrée **8 MiB**, décompression totale **32 MiB**.
- **Aucune désambiguïsation silencieuse** : Renvoie la liste des candidats et des alertes si plusieurs tableaux sont proches.
- **Tableaux natifs uniquement** : Pas d'OCR sur les PDF scannés ou les images.

## Compatibilité

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Zéro dépendance d'exécution
<!-- /automd:compat -->

## Extensions et usage avancé

- **Réutilisation programmatique** : Importez `dsh-table-ingest/api` depuis d'autres plugins (ex. `dsh-tender-requirements`).
- **Ciblage précis** : Combinez `expectedColumns` et `captionKeywords`, ou figez `tableIndex` et `headerRow`.

## FAQ

**Q : Les anciens fichiers binaires `.doc` ou `.xls` sont-ils pris en charge ?**
R : Non, convertissez-les d'abord en `.docx` ou `.xlsx`.

**Q : Pourquoi `rules/table-ingest.yaml` contient-il `rules: []` ?**
R : Par choix d'architecture : l'extraction reste générique et les règles métier résident dans les plugins en aval.

**Q : Gère-t-il les CSV GBK/GB18030 exportés depuis Windows Excel ?**
R : Oui, avec repli automatique vers GB18030 si le fichier n'est pas UTF-8 valide.

## Écosystème et interopérabilité

- **Consommateur principal** : `dsh-tender-requirements` s'appuie sur `dsh-table-ingest`.
- Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run check
```

`pnpm run check` exécute `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Sous licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
