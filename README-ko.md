# dsh-table-ingest

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

`.docx`, `.xlsx`, `.xlsm`, `.csv`, `.tsv`의 복잡한 표를 규칙 검사기가 바로 사용할 수 있는 구조화 JSON으로 변환합니다(후보 표 점수화, 헤더 인식, 페이지 간 병합, 신뢰도 평가 포함).

![dsh-table-ingest 도구 카드](docs/assets/dsh-table-ingest-tool-card-2026-12-13.png)

### 설치 후 첫 질문 예시

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

## 개요

`dsh-table-ingest`는 DeepSeek Harness(DSH)용 제로 의존성 표 추출 플러그인 및 라이브러리(`dsh-table-ingest/api`)입니다. Word, Excel, 구분자 텍스트 표를 로컬에서 파싱하며 병합 셀(`w:gridSpan`/`w:vMerge`), 페이지 간 연속 표, 비 UTF-8 인코딩의 GB18030 폴백을 지원합니다. 후보 표가 모호하면 조용히 추측하지 않고 경고를 반환합니다.

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-table-ingest
```

### 2. 내장 샘플로 실행

DeepSeek Harness 대화창에 입력:

> 用自带样例抽一次表，告诉我抽到第几张表、几行几列、置信度多少。

내장 `samples/quickstart/input/B-tender-multi-table.docx`를 파싱해 선택된 표 인덱스, 행/열 수, 헤더 신뢰도, Markdown 미리보기를 반환합니다.

![dsh-table-ingest 빠른 시작 예시](docs/assets/quickstart.png)

## 핵심 기능

- **다중 형식 제로 의존성 파싱**: `.docx`, `.xlsx`, `.xlsm`, `.csv`, `.tsv` 지원 및 비 UTF-8 CSV/TSV용 GB18030 자동 폴백.
- **후보 표 점수화 및 모호성 보호**: `expectedColumns`와 `captionKeywords`로 후보 표를 평가하며 모호할 때 경고를 표시합니다.
- **헤더 및 병합 셀 복원**: `high`/`medium`/`low` 신뢰도를 부여하고 `w:gridSpan`/`w:vMerge` 확장 및 페이지 간 연속 표 병합을 수행합니다.
- **플러그인 + 라이브러리 API**: `table_ingest` 도구 또는 `dsh-table-ingest/api` 라이브러리로 재사용할 수 있습니다.

## 작동 방식

로컬 문서를 읽어 ZIP 컨테이너(`.docx`/`.xlsx`/`.xlsm`) 보안 한도 검사와 압축 해제를 수행하고 후보 표 추출, 병합 셀·연속 표 복원, 헤더 감지를 거쳐 `tableJson`, Markdown 미리보기, `warnings`를 출력합니다.

![dsh-table-ingest 워크플로](docs/assets/dsh-table-ingest-flow-v5-light.svg)

## 명령어, 도구 및 UI

| 도구명 | 위험 수준 | 역할 |
|---|---|---|
| `table_ingest` | R0(읽기 전용) | `.docx`/`.xlsx`/`.xlsm`/`.csv`/`.tsv` 파싱 및 `tableJson`, 헤더 신뢰도, Markdown 미리보기, 경고 출력 |

상세 매개변수(`file`, `tableIndex`, `headerRow`, `expectedColumns`, `captionKeywords`, `previewRows`) 및 `Config` 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

`cordis.patch.yml`에서 `timeoutMs`(기본 `60000`), `headerScanRows`(기본 `6`), `previewRows`(기본 `10`)를 설정할 수 있습니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **로컬 읽기 전용**: 지정된 로컬 파일만 읽으며 쓰기나 네트워크 요청을 하지 않습니다.
- **ZIP 폭탄 방지**: 최대 **256**개 항목, 경로명 **4 KiB**, 단일 항목 압축 **8 MiB**, 단일 항목 해제 **8 MiB**, 총 해제 **32 MiB**.
- **모호 시 추측 금지**: 유사한 후보 표가 여러 개면 후보 목록과 경고를 반환합니다.
- **OCR 미지원**: 이미지나 스캔 PDF에서 OCR 추출은 지원하지 않습니다.

## 호환성

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · 런타임 의존성 없음
<!-- /automd:compat -->

## 확장 및 고급 사용법

- **기반 라이브러리로 통합**: `import ... from 'dsh-table-ingest/api'`로 하위 플러그인(`dsh-tender-requirements` 등)에서 직접 호출할 수 있습니다.
- **정밀 표 지정**: `expectedColumns`와 `captionKeywords`를 함께 쓰거나 `tableIndex`와 `headerRow`를 고정하세요.

## FAQ

**Q: 구형 바이너리 `.xls`, `.doc` 파일을 지원하나요?**
A: 아니요. 먼저 `.xlsx` 또는 `.docx`로 변환한 뒤 사용하세요.

**Q: `rules/table-ingest.yaml`의 `rules`가 비어 있는 이유는?**
A: 의도된 설계입니다. 본 플러그인은 범용 표 추출에 집중하며 업무 규칙은 하위 플러그인이 담당합니다.

**Q: Windows에서 내보낸 GBK CSV가 깨지나요?**
A: 아니요. 유효한 UTF-8이 아니면 자동으로 GB18030으로 디코딩합니다.

## 생태계 및 상호 운용성

- **주요 하위 플러그인**: `dsh-tender-requirements`가 본 플러그인을 의존성으로 사용합니다.
- 전체 플러그인 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

`pnpm run check`는 `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`을 실행합니다.

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
