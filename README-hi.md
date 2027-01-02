# dsh-table-ingest

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

`.docx`, `.xlsx`, `.xlsm`, `.csv` और `.tsv` तालिकाओं को नियम परीक्षकों के लिए तैयार संरचित JSON में बदलता है—उम्मीदवार स्कोरिंग, हेडर पहचान, क्रॉस-पेज मर्जिंग और विश्वसनीयता रेटिंग के साथ।

![dsh-table-ingest tool card](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)

## अवलोकन

`dsh-table-ingest` DeepSeek Harness (DSH) के लिए एक शून्य-निर्भरता तालिका-निष्कर्षण प्लगइन और लाइब्रेरी (`dsh-table-ingest/api`) है। यह स्थानीय रूप से Word, Excel और सीमांकित टेक्स्ट तालिकाओं को पार्स करता है, `w:gridSpan`/`w:vMerge` मर्ज सेल भरता है, क्रॉस-पेज तालिकाओं को जोड़ता है, गैर-UTF-8 CSV/TSV के लिए GB18030 फ़ॉलबैक देता है और अस्पष्ट स्थिति में चुपचाप अनुमान नहीं लगाता।

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### Try this first after install

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

*(Bundled sample: `samples/quickstart/input/B-tender-multi-table.docx`)*


### 2. बंडल नमूने के साथ चलाएं

चैट में DeepSeek Harness से पूछें:

> बंडल नमूने से एक तालिका निकालें और बताएं कि कौन सा तालिका इंडेक्स चुना गया, इसके आयाम और हेडर विश्वसनीयता क्या है।

प्लगइन `samples/quickstart/input/B-tender-multi-table.docx` पढ़कर चयनित इंडेक्स, पंक्ति/स्तंभ संख्या, हेडर विश्वसनीयता (`high`/`medium`/`low`) और Markdown पूर्वावलोकन देता है।

![dsh-table-ingest quickstart example](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **शून्य-निर्भरता बहु-प्रारूप अंतर्ग्रहण**: `.docx`, `.xlsx`, `.xlsm`, `.csv` और `.tsv` का समर्थन, गैर-UTF-8 एन्कोडिंग हेतु GB18030 फ़ॉलबैक के साथ।
- **मौन अनुमान के बिना उम्मीदवार स्कोरिंग**: `expectedColumns` और `captionKeywords` से स्कोरिंग और अस्पष्टता होने पर चेतावनियां।
- **हेडर और मर्ज-सेल सटीकता**: स्पष्ट विश्वसनीयता स्तर (`high`/`medium`/`low`), `w:gridSpan`/`w:vMerge` विस्तार और क्रॉस-पेज मर्जिंग।
- **प्लगइन + लाइब्रेरी API**: `table_ingest` टूल द्वारा उपयोग करें या `dsh-table-ingest/api` आयात करें।

## यह कैसे काम करता है

प्लगइन `.docx`/`.xlsx`/`.xlsm` के लिए ZIP कंटेनर सीमाएं सत्यापित करता है, उम्मीदवार तालिकाएं निकालता है, मर्ज सेल और निरंतरता पंक्तियां जोड़ता है, हेडर पहचानता है और `tableJson`, Markdown पूर्वावलोकन व `warnings` लौटाता है।

![dsh-table-ingest workflow](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## कमांड, टूल और UI

| टूल | जोखिम स्तर | उद्देश्य |
|---|---|---|
| `table_ingest` | R0 (केवल-पठन) | `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv` से संरचित `tableJson`, हेडर विश्वसनीयता, Markdown पूर्वावलोकन और चेतावनियां निकालता है |

सभी पैरामीटर (`file`, `tableIndex`, `headerRow`, `expectedColumns`, `captionKeywords`, `previewRows`) और `Config` विकल्प [docs/configuration.md](docs/configuration.md) में हैं।

## कॉन्फ़िगरेशन

`cordis.patch.yml` में `timeoutMs` (डिफ़ॉल्ट `60000`), `headerScanRows` (डिफ़ॉल्ट `6`) और `previewRows` (डिफ़ॉल्ट `10`) कॉन्फ़िगर करें। पूर्ण स्कीमा के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **केवल-पठन और ऑफ़लाइन**: केवल उपयोगकर्ता द्वारा निर्दिष्ट स्थानीय फ़ाइलें पढ़ता है; कोई लेखन या नेटवर्क अनुरोध नहीं।
- **ZIP बम सुरक्षा**: सख्त सीमाएं—अधिकतम **256** प्रविष्टियां, **4 KiB** नाम लंबाई, **8 MiB** संपीड़ित, **8 MiB** प्रति-प्रविष्टि फुलाव और **32 MiB** कुल फुलाव।
- **कोई मौन विभेदीकरण नहीं**: अस्पष्ट मिलान होने पर उम्मीदवार और चेतावनियां लौटता है।
- **केवल मूल तालिकाएं**: स्कैन किए गए PDF या छवियों पर OCR नहीं करता।

## संगतता

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `>=24.9.0 <25 || >=26.13.1` · शून्य रनटाइम निर्भरता
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **9,620** (2026-10-23 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-table-ingest); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## एक्सटेंशन और उन्नत उपयोग

- **प्रोग्रामेटिक पुन: उपयोग**: डाउनस्ट्रीम प्लगइन सीधे `dsh-table-ingest/api` आयात कर सकते हैं (जैसे `dsh-tender-requirements`)।
- **सटीक लक्ष्यीकरण**: `expectedColumns` और `captionKeywords` संयोजित करें, या `tableIndex` और `headerRow` निश्चित करें।

## अक्सर पूछे जाने वाले प्रश्न

**क्या पुराने बाइनरी `.doc` या `.xls` समर्थित हैं?**  
नहीं। पहले उन्हें `.docx` या `.xlsx` में बदलें।

**`rules/table-ingest.yaml` खाली (`rules: []`) क्यों है?**  
जानबूझकर—`dsh-table-ingest` तालिका अंतर्ग्रहण करता है जबकि डोमेन नियम डाउनस्ट्रीम प्लगइनों में रहते हैं।

**क्या यह Windows Excel से निर्यातित GBK/GB18030 CSV संभालता है?**  
हाँ। गैर-UTF-8 CSV और TSV फ़ाइलें स्वतः GB18030 डिकोडिंग पर फ़ॉलबैक करती हैं।

## पारिस्थितिकी तंत्र और अंतर-संचालन

- **डाउनस्ट्रीम उपभोक्ता**: [dsh-tender-requirements](https://github.com/PerryLink/dsh-tender-requirements) Word तालिका निष्कर्षण के लिए `dsh-table-ingest` पर निर्भर है।
- [docs/family.md](docs/family.md) में सभी 99 प्लगइन देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run check
```

`pnpm run check` `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile` चलाता है।

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
