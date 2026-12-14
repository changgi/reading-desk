# W-01 — 다른 사이트가 부르는 네트워크 주소가 404였다

| 칸 | 내용 |
|---|---|
| 증상·오차 | README·매니페스트가 공개 주소로 적은 `https://changgi.github.io/reading-desk/reading_desk` 가 **HTTP 404**. Open Agentic Web 의 요점이 «다른 출처의 사이트가 이 네트워크를 받아 자기 방문자 브라우저에서 실행»인데, 그 첫 요청이 실패한다. |
| 원인 | 빌드 산출물은 `reading_desk.network.json` 인데 매니페스트의 `url` 은 확장자 없는 `reading_desk`. GitHub Pages 는 확장자 없는 경로를 파일로 찾지 못해 404 를 돌려준다. 짝 사이트(Vercel)의 `holding_rights` 도 같은 이유로 404 였다. |
| 수정 | 네트워크 정의와 **같은 내용의 확장자 없는 사본**(`reading_desk`)을 함께 배포했다. 빌드 뒤 `cp reading_desk.network.json reading_desk` 한 줄이면 된다. |
| 측정 | 수정 전 **404** → 수정 후 **200** (curl, 응답 0.12s). 짝 사이트는 `vercel.json` rewrite 로 같은 주소를 살렸다. |
| 남은 한계 | Pages 는 Content-Type 을 `application/octet-stream` 으로 준다. `fetch().json()` 은 본문을 그대로 파싱하므로 동작하지만, 엄격한 클라이언트는 헤더를 본다 — 미러가 아니라 Vercel 배포를 1순위 주소로 안내한다. |
