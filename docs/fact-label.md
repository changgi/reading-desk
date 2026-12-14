# AI 신뢰성 사실 라벨 — reading-desk v1.2.0

- 종합 등급 **B** (최저 E) · claim 6 × TCM 7
- L1 1 · L2 5 · L3 0 · 실측 4 · 측정불가 2
- 전송 **remote** · 승인 게이트 읽기 자유 / 카드 조립·권리 기록은 방문자 클릭 / 봉인은 실행 전 확인 대화상자(되돌릴 수 없음) · 강등 MCP 미연결 → 빈칸 후보 없음 표기(판독은 그대로) → 모델 미설정 → 키 없는 반쪽(문서·카드·봉인·조건)만으로 동작

| claim | 값 | 등급 | 근거 |
|---|---|---|---|
| 표본 문서 7건을 페이지에 싣고, 나머지는 MCP로 조회 (L2/measured) | 7 건 | B | https://github.com/changgi/reading-desk/blob/main/data/documents.json |
| 데이터셋 규모 726건 · 소장처 131곳 · 원문 인용 763곳 (L2/measured) | 726 건 | B | https://github.com/changgi/reading-desk/blob/main/data/documents.json |
| 사이트 액션 7종 · 에이전트 3개 · MCP 도구 5종 (L2/code) | 7 액션 | B | https://github.com/changgi/reading-desk/blob/main/site-actions.js |
| 회귀 테스트 12건 통과 · 실패 0건 (L2/measured) | 12 테스트 | B | https://github.com/changgi/reading-desk/blob/main/tests/desk.test.mjs |
| 카드 본문·검사·해시 봉인은 페이지 코드가 정하고, 모델은 설명만 한다 (L2/code) | — | C | https://github.com/changgi/reading-desk/blob/main/script.js |
| 빈칸(□) 후보는 근거·신뢰도를 붙인 가설이며 확정 판독이 아니다 (L1/ai) | — | E | — |

## 측정불가 (감점 없음)
- 표본 7건 판독·번역의 정확도(%) — 사람 대조 전 — 대조 표본이 아직 없다
- 동시 방문자 처리량 — 정적 페이지 — 측정 대상이 아니다
