# 판독 데스크 · Reading Desk

고문서 한 장을 읽고, 빈칸(□)을 추정하고, 인용 한 줄을 근거가 남는 **판독 카드**로 확정하는 오픈 에이전틱 웹사이트입니다.
[Open Agentic Web MVP Profile 0.3](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md)을 따릅니다.

- 사이트: https://changgi.github.io/reading-desk/
- 영문판: https://changgi.github.io/reading-desk/?lang=en (같은 주소의 `?lang=en` — 문장 사전 `i18n.js`, 외부 요청 0건, 문서 7건의 영문 제목·해제·번역 포함)
- 네트워크 정의: [`reading_desk.network.json`](reading_desk.network.json) · 매니페스트: [`agent-manifest.json`](agent-manifest.json)
- 짝 사이트(다른 출처): **소장처 권리 안내소** — https://holding-rights.vercel.app/

## 왜 이 사이트인가

공공기록·고문서를 다루는 사람이 실제로 매일 하는 일은 **읽고, 의심하고, 근거를 붙여 남기는 일**입니다.
그런데 지금의 도구는 그 셋을 따로 합니다. 판독은 문서 뷰어에서, 빈칸 추정은 사람 머릿속에서, 인용은 워드프로세서에서.
이 데스크는 그 셋을 한 화면에 놓고, **누가 무엇을 근거로 정했는지**를 남깁니다.

핵심 원칙은 하나입니다. **코드가 확정하고, 모델은 설명만 합니다.**

| 단계 | 결정하는 것 | 근거 |
| --- | --- | --- |
| 판독 초안 읽기 | 데이터셋 | 한국학중앙연구원 한국고문서자료관 (CC BY 4.0) |
| 빈칸(□) 후보 | 공개 MCP 서버 | `curation_lacuna` — 근거·신뢰도·출처를 함께 반환, **가설**로만 표시 |
| 카드 조립·검사 | 페이지 코드 | 인용·소장처·지문·초안 고지 체크 |
| 인용 조건 | 짝 사이트의 에이전트 | 공개된 이용 조건에 규칙을 적용 (허락이 아니라 조건) |
| 확정 | 페이지 코드 | SHA-256 해시 + 앞 봉인에 연결한 로컬 원장 |

## 제작 배선도 · 위키 · 검수

결과물만 걸어 두지 않습니다. 단계별 실제 코드·실측값·실패 기록·검수표·AI 생성 경계를 한 페이지에 둡니다 —
**[showcase.html](https://changgi.github.io/reading-desk/showcase.html)** (`astra-showcase` 5원칙 · 100.0 A+ · 위키 3편 · 배선도 6단계 · REVIEW 4단계).

## 신뢰 라벨 (AI-TFL)

이 데스크의 주장을 **영양성분표처럼** 찍어 둡니다. 근거가 없으면 등급을 낮추고, 확인하지 못한 항목은 0점이 아니라
**측정불가**로 따로 남깁니다. 라벨은 손으로 쓰지 않고 `docs/claims.json` 에서 다시 계산합니다.

> 종합 등급 **B** (최저 E) · claim 6 × TCM 7
> L1 1 · L2 5 · L3 0 · 실측 4 · 측정불가 2
> 전송 **remote** · 승인 게이트 읽기 자유 / 카드 조립·권리 기록은 방문자 클릭 / 봉인은 실행 전 확인 대화상자(되돌릴 수 없음) · 강등 MCP 미연결 → 빈칸 후보 없음 표기(판독은 그대로) → 모델 미설정 → 키 없는 반쪽(문서·카드·봉인·조건)만으로 동작

| claim | 값 | 등급 | 근거 |
|---|---|---|---|
| 표본 문서 7건을 페이지에 싣고, 나머지는 MCP로 조회 (L2/measured) | 7 건 | B | https://github.com/changgi/reading-desk/blob/main/data/documents.json |
| 데이터셋 규모 726건 · 소장처 131곳 · 원문 인용 763곳 (L2/measured) | 726 건 | B | https://github.com/changgi/reading-desk/blob/main/data/documents.json |
| 사이트 액션 7종 · 에이전트 3개 · MCP 도구 5종 (L2/code) | 7 액션 | B | https://github.com/changgi/reading-desk/blob/main/site-actions.js |
| 회귀 테스트 12건 통과 · 실패 0건 (L2/measured) | 12 테스트 | B | https://github.com/changgi/reading-desk/blob/main/tests/desk.test.mjs |
| 카드 본문·검사·해시 봉인은 페이지 코드가 정하고, 모델은 설명만 한다 (L2/code) | — | C | https://github.com/changgi/reading-desk/blob/main/script.js |
| 빈칸(□) 후보는 근거·신뢰도를 붙인 가설이며 확정 판독이 아니다 (L1/ai) | — | E | — |


### 측정불가 (감점 없음)
> 표본 7건 판독·번역의 정확도(%) — 사람 대조 전 — 대조 표본이 아직 없다
> 동시 방문자 처리량 — 정적 페이지 — 측정 대상이 아니다

```
python3 tools/claims_measure.py                          # 저장소에서 숫자를 다시 센다
python3 ../ai-dev-toolkit/skills/fact-label/scripts/fact_label.py \
  --claims docs/claims.json --out docs --check           # 위반 있으면 실패
```

| 산출물 | 무엇 |
| --- | --- |
| `docs/claims.json` | claim 6건 + 측정불가 2건 (`tools/claims_measure.py` 가 생성) |
| `docs/fact-label.html` · `.embed.html` | 라벨 카드 (첫 화면 `#trust` 에 그대로 삽입) |
| `docs/fact-label.md` | 위 표의 원문 |
| `docs/bench.json` | 배선도에 쓰는 실측값 (`tools/bench_desk.py`, 3회 중앙값) |

### 철회·보류 기록

다시 읽어 고친 것과 아직 확정하지 않은 것을 함께 공개합니다 — 재검토 **4건**(보류 2 · 수정 2 · 철회 0).
사람이 확인하기 전에는 «철회»로 올리지 않습니다.

| 항목 | 이전 | 현재 | 확인일 |
|---|---|---|---|
| 표본 7건 판독·번역 | 확정(게시) | 보류 | 2026-12-15 |
| 빈칸(□) 후보 | 후보 표시 | 보류 | 2026-12-15 |
| 소장처 이미지 조건 (CC BY 4.0 오해) | 확실 | 수정 | 2026-12-15 |
| 네트워크 공개 주소 404 | 확실 | 수정 | 2026-12-15 |

원문: [`docs/retracted.json`](docs/retracted.json) · [`docs/retracted.md`](docs/retracted.md)

## 파일

```
index.html                 페이지
styles.css                 스타일 (외부 폰트·CDN 0)
script.js                  페이지 객체(App.page) — 상태·연산·렌더·MCP 호출
site-actions.js            사이트 액션 7종 등록 (website_*)
site.js                    런타임 부팅 + 확정(seal_card) 확인 대화상자
reading_desk.hocon         네트워크 원본 (에이전트 3)
reading_desk.network.json  게시용 해석본 (빌드 산출물)
reading_desk               같은 내용의 확장자 없는 사본 — 매니페스트의 url 이 부르는 주소 (404 방지)
agent-manifest.json        네트워크·LLM 라우터·피어 정책·액션 목록
links.json                 피어 링크 지도
agent-mcp.json, .well-known/  발견 메타데이터 (빌드 산출물)
bridge/action-bridge.html  다른 사이트가 이 네트워크를 부를 때 쓰는 다리 (빌드 산출물)
bridge/bridge-actions.js   다른 사이트에 공유하는 읽기 2종 (get_desk_state·lookup_document)
runtime/                   nsdeploy 브라우저 런타임 (Apache-2.0, 수정 없이 복사)
data/documents.json        표본 문서 7건 (공개 데이터셋에서 그대로)
assets/favicon.svg         탭 아이콘 (자체 SVG, 讀)
assets/og.png              공유 카드 1200×630
```

## 에이전트 네트워크

| 에이전트 | 하는 일 | 도구 |
| --- | --- | --- |
| `reading_desk_guide` (front) | 대화의 입구. 문서 읽기, 인용 담기, 카드 조립, 권리 확인, 확정 | `website_*` 7, `lacuna_analyst`, `catalog_finder`, 소장처 권리 안내소 |
| `lacuna_analyst` | 빈칸(□) 후보와 근거·신뢰도 비교 | MCP `curation_lacuna`, `curation_item` |
| `catalog_finder` | 726건 코퍼스에서 문서·인용 줄 찾기 | MCP `curation_search`, `curation_quotes`, `doc_type`, `curation_item` |

## 사이트 액션

| 이름 | 효과 | 하는 일 |
| --- | --- | --- |
| `get_desk_state` | read | 문서 7건·열린 문서 전문·카드·봉인·권리 기록·페이지 규칙 |
| `open_document` | write | 표본 문서를 데스크에 올림 |
| `add_quote` | write | 인용 한 줄을 카드에 담음 (중복·오귀속 거부) |
| `remove_quote` | write | 카드에서 인용을 뺌 |
| `compose_card` | write | 카드 본문·검사 목록 생성 (제목·인용 필요) |
| `record_rights_check` | write | 짝 사이트가 답한 조건을 카드에 기록 (holder 일치 필요) |
| `seal_card` | **irreversible** | 카드 본문 SHA-256 + 앞 봉인 연결. 브라우저가 확인 후 실행 |

## 외부 능력

- **MCP**: `https://archive-tools.archives.ai.kr/api/mcp` (공개, CORS 허용) — 13개 도구 중 4개 사용.
  같은 서버를 페이지가 직접 부르기도 합니다. **AI 키 없이** ‘빈칸 후보 보기’가 동작합니다.
- **짝 사이트**: `https://holding-rights.vercel.app/holding_rights`
  → 다른 출처에서 게시된 네트워크입니다. 방문자가 동의 카드에서 허락한 뒤에만 불러오고,
  그 네트워크는 **이 브라우저·이 방문자의 키**로 실행되며, 키는 짝 사이트로 가지 않습니다.

## 다른 사이트가 부를 때

이 네트워크의 주소는 `https://changgi.github.io/reading-desk/reading_desk`입니다.
부르는 사이트는 방문자가 동의한 뒤 매니페스트·네트워크 정의·`links.json`·브리지를 받아
**자기 방문자의 브라우저에서 이 네트워크를 실행**합니다. 그때 이 사이트가 공유하는 읽기는 둘입니다.

| 공유 읽기 | 돌려주는 것 | 돌려주지 않는 것 |
| --- | --- | --- |
| `get_desk_state` | 코퍼스 사실(지문·규모)과 표본 7건의 요약 | 방문자의 인용·카드·봉인 |
| `lookup_document` | 한 문서의 판독·원문·번역·해제·인용 줄 | 방문자가 쓰던 상태 전부 |

공유하는 값은 모두 공개 페이지에 이미 있는 사실이므로 모든 사이트에 열어 둡니다(`callerOrigins: ["*"]`).

## 실행

정적 사이트입니다. 빌드도 서버도 필요 없습니다.

```shell
python3 -m http.server 8080   # 로컬 확인용 (CORS 헤더는 없음)
```

다른 사이트가 이 네트워크를 부르게 하려면 게시 파일에 CORS 헤더가 있어야 합니다.
GitHub Pages와 Vercel은 `Access-Control-Allow-Origin: *`를 보냅니다.

## 빌드·검사

[agentify-website](https://github.com/cognizant-ai-labs/agentic-web/tree/main/skills/agentify-website) 스킬(저장소 Apache-2.0)로 만들었습니다.

```shell
node SKILL_DIR/scripts/build_network.mjs reading_desk.hocon --manifest agent-manifest.json
node SKILL_DIR/scripts/build_network.mjs reading_desk.hocon --manifest agent-manifest.json --check
node --test "tests/*.test.mjs"
```

`bridge/`, `agent-mcp.json`, `.well-known/`, `reading_desk.network.json`은 빌드 산출물이므로 손으로 고치지 않습니다. `.hocon`과 매니페스트를 고치고 다시 빌드합니다.

## 접근성·발행

- **모션**: `prefers-reduced-motion: reduce`이면 애니메이션·트랜지션을 끕니다. 움직임은 `transform`·`opacity`만 씁니다.
- **터치**: 390px에서 상호작용 요소 전부 `44×44px` 이상(체크박스는 44px 히트 영역 위에 22px 상자를 얹음).
- **대비**: 본문·보조 글자 모두 WCAG AA 4.5:1 이상(회색 `#5f584d`), 런타임 muted 색은 `--ns-muted`로 맞춥니다.
- **본문 크기**: 한국어 본문 15~16.5px, 최소 13px는 라벨·각주에만.
- **푸터**: `<footer class="colophon">` — 데이터 출처, 문서·소스 링크, 저작권·판·최종 갱신.
- **발행 메타**: canonical·OG(1200×630 `assets/og.png`)·twitter card·`theme-color`·파비콘.

## 데이터·라이선스

- 데이터: 한국학중앙연구원 한국고문서자료관 「고문서 한 장」 — 문서 726건 · 소장처 131곳 · 원문 인용 763곳.
  지문 `sha256:5fe988d21f83fdc0c5d66c947c8a8843c45a8e0285653c587add8396d06dc3ce`
- 판독·번역·해제·이야기 텍스트: **CC BY 4.0** (출처 표기) · 코드: **MIT** · 고문서 이미지: **소장처 동의 필요**
- 표본 7건의 판독·번역은 사람 대조 전 **초안**입니다. 이 데스크는 그것을 확정된 텍스트로 바꾸지 않습니다.
- 브라우저 런타임: [nsdeploy](https://github.com/cognizant-ai-lab/nsdeploy) (Apache-2.0), `runtime/`에 수정 없이 포함.

## English

**Reading Desk** is an open agentic website (MVP Profile 0.3) for Korean historical documents. A visitor puts one of seven sample documents from the National Institute of Korean History's public corpus (726 documents, 131 holders) on the desk, reads the transcription, original text, translation and abstract side by side, collects quote lines into a **reading card**, asks a **peer site on another origin** what the holding family allows, and **seals** the card with SHA-256 chained to the previous seal.

The page's own code decides the card, its checks and the digest; the model only reads and explains. Blank characters (□) are estimated by a **public MCP server** with evidence and confidence, labelled as hypotheses, and work **without any AI key**. Model calls run in the visitor's browser on the visitor's own key: this site pays for no inference.
