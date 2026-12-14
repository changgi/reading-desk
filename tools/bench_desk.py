#!/usr/bin/env python3
"""제작 배선도에 쓰는 수치를 실제로 잰다 — 기억으로 쓴 숫자를 쓰지 않는다.

쟤는 것
  1) data/documents.json 크기·JSON 파싱 시간
  2) 카드 본문 SHA-256 봉인 계산 시간 (브라우저와 같은 입력)
  3) 공개 MCP 서버·짝 사이트의 응답 시간 (닿지 않으면 측정불가로 남긴다)

    python3 tools/bench_desk.py             # 표로 출력
    python3 tools/bench_desk.py --json docs/bench.json

각 값은 3회 측정의 중앙값이다. 측정 조건(로컬 PC·시각)을 함께 남긴다.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import pathlib
import statistics
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
MCP = "https://archive-tools.archives.ai.kr/api/mcp"
PEER = "https://holding-rights.vercel.app/holding_rights"
MCP_BODY = json.dumps({
    "jsonrpc": "2.0", "id": 1, "method": "initialize",
    "params": {"protocolVersion": "2025-06-18", "capabilities": {},
               "clientInfo": {"name": "reading-desk-bench", "version": "1.0"}},
}).encode()
N = 3


def median(fn) -> float:
    vals = []
    for _ in range(N):
        t = time.perf_counter()
        fn()
        vals.append((time.perf_counter() - t) * 1000)
    return round(statistics.median(vals), 2)


def http_ms(url: str, body: bytes | None = None) -> float | None:
    """GET, 또는 body 가 있으면 POST — MCP 는 GET 에 405 를 돌려주므로 POST 로 잰다."""
    def one() -> None:
        headers = {"User-Agent": "reading-desk-bench/1.0",
                   "Accept": "application/json, text/event-stream"}
        if body is not None:
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(url, data=body, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=15) as r:
                r.read(2048)
        except urllib.error.HTTPError as e:  # 405·400 도 «서버가 응답한 시간»이다
            e.read(512)

    try:
        return median(one)
    except Exception:  # noqa: BLE001 — 닿지 않으면 측정불가
        return None


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--json", default="")
    a = ap.parse_args()

    path = ROOT / "data" / "documents.json"
    raw = path.read_bytes()
    doc = json.loads(raw)

    # 카드 본문: 표본 1건의 인용 1줄 + 제목 (seal_card 가 해시하는 대상과 같은 모양)
    d0 = doc["documents"][0]
    body = json.dumps(
        {"title": "1403년 정전 조사첩", "doc": d0["id"], "quotes": [d0["reading"][:80]]},
        ensure_ascii=False, sort_keys=True,
    ).encode()

    out = {
        "measured_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "host": "local PC · python3 tools/bench_desk.py · 3회 중앙값",
        "documents_json_bytes": len(raw),
        "documents_parse_ms": median(lambda: json.loads(raw)),
        "seal_sha256_ms": median(lambda: hashlib.sha256(body).hexdigest()),
        "seal_sample_digest": hashlib.sha256(body).hexdigest()[:16],
        "mcp_roundtrip_ms": http_ms(MCP, MCP_BODY),
        "mcp_status_note": "JSON-RPC initialize 를 POST (405·400 도 응답 시간으로 기록)",
        "peer_roundtrip_ms": http_ms(PEER),
        "documents": len(doc["documents"]),
        "dataset_documents": doc["scale"]["documents"],
    }
    print(json.dumps(out, ensure_ascii=False, indent=2))
    if a.json:
        p = ROOT / a.json
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"→ {a.json}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
