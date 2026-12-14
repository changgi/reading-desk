#!/usr/bin/env python3
"""docs/claims.json 을 저장소에서 다시 세어 만든다 (기억으로 쓴 숫자 금지).

AI-TFL 사실 라벨(fact_label.py)의 입력이다. 값은 전부 이 저장소의 파일에서 세거나
실행 결과에서 읽는다. 숫자를 손으로 고치지 말고 이 스크립트를 고친 뒤 다시 돌린다.

    python3 tools/claims_measure.py            # docs/claims.json 갱신
    python3 tools/claims_measure.py --print    # 표준출력으로만
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
TODAY = dt.date.today().isoformat()
REPO = "https://github.com/changgi/reading-desk/blob/main"


def data() -> dict:
    return json.loads((ROOT / "data" / "documents.json").read_text(encoding="utf-8"))


def count_actions() -> int:
    text = (ROOT / "site-actions.js").read_text(encoding="utf-8")
    return len(re.findall(r'name:\s*"[a-z_]+"', text))


def count_agents() -> int:
    """hocon 의 서브에이전트 선언("name" + system_prompt 짝)을 센다."""
    text = (ROOT / "reading_desk.hocon").read_text(encoding="utf-8")
    return len(re.findall(r'"name":\s*"[a-z_]+_?(guide|analyst|finder)"', text))


def count_mcp_tools() -> list[str]:
    text = (ROOT / "reading_desk.hocon").read_text(encoding="utf-8")
    names = sorted(set(re.findall(r"\bcuration_[a-z_]+|\bdoc_type\b", text)))
    return names


def run_tests() -> tuple[int, int]:
    """node --test 로 실제 회귀 테스트를 돌려 (통과, 실패) 를 센다."""
    node = pathlib.Path("/workspace/.node/node-v22.23.5-linux-x64/bin/node")
    exe = str(node) if node.is_file() else "node"
    try:
        out = subprocess.run(
            [exe, "--test", "tests/*.test.mjs"],
            cwd=ROOT, capture_output=True, text=True, timeout=180,
        ).stdout
    except (OSError, subprocess.TimeoutExpired):
        return (0, 0)
    passed = re.search(r"^# pass (\d+)$", out, re.M)
    failed = re.search(r"^# fail (\d+)$", out, re.M)
    return (int(passed.group(1)) if passed else 0, int(failed.group(1)) if failed else 0)


def fingerprint() -> str:
    """데이터 파일 자체의 SHA-256 — 데이터셋 지문(출처 공표값)과 다른, 우리 파일의 지문."""
    raw = (ROOT / "data" / "documents.json").read_bytes()
    return "sha256:" + hashlib.sha256(raw).hexdigest()


def build() -> dict:
    d = data()
    scale = d["scale"]
    docs = len(d["documents"])
    passed, failed = run_tests()
    tools = count_mcp_tools()
    return {
        "product": "reading-desk",
        "version": "v1.2.0",
        "audience": "공공기록·고문서 담당자, 기록관리 교육 담당",
        "transmission": {
            "mode": "remote",
            "evidence": f"{REPO}/index.html",
            "note": "빈칸 후보는 공개 MCP 서버에 문서 ID로 묻고, 대화는 방문자가 고른 LLM 제공자로 간다. "
                    "카드 조립·인용 검사·봉인·조건 검사는 브라우저 안에서만 계산한다(요청 0).",
        },
        "zero_byte_claim": False,
        "approval_gate": "읽기 자유 / 카드 조립·권리 기록은 방문자 클릭 / 봉인은 실행 전 확인 대화상자(되돌릴 수 없음)",
        "fallback": "MCP 미연결 → 빈칸 후보 없음 표기(판독은 그대로) → 모델 미설정 → 키 없는 반쪽(문서·카드·봉인·조건)만으로 동작",
        "claims": [
            {
                "id": "C01",
                "group": "데이터",
                "claim": f"표본 문서 {docs}건을 페이지에 싣고, 나머지는 MCP로 조회",
                "level": "L2",
                "origin": "measured",
                "effect": "read",
                "evidence": f"{REPO}/data/documents.json",
                "measured": {
                    "value": docs,
                    "unit": "건",
                    "method": "data/documents.json documents 배열 길이",
                    "date": TODAY,
                },
                "tcm": ["T1", "T7"],
            },
            {
                "id": "C02",
                "group": "데이터",
                "claim": f"데이터셋 규모 {scale['documents']}건 · 소장처 {scale['holders']}곳 · 원문 인용 {scale['quotes']}곳",
                "level": "L2",
                "origin": "measured",
                "effect": "read",
                "evidence": f"{REPO}/data/documents.json",
                "measured": {
                    "value": scale["documents"],
                    "unit": "건",
                    "method": "data/documents.json scale 블록(공개 데이터셋 공표값)",
                    "date": TODAY,
                },
                "tcm": ["T1"],
            },
            {
                "id": "C03",
                "group": "에이전트",
                "claim": f"사이트 액션 {count_actions()}종 · 에이전트 {count_agents()}개 · MCP 도구 {len(tools)}종",
                "level": "L2",
                "origin": "code",
                "effect": "write",
                "evidence": f"{REPO}/site-actions.js",
                "measured": {
                    "value": count_actions(),
                    "unit": "액션",
                    "method": "site-actions.js 의 name: 등록 수",
                    "date": TODAY,
                },
                "approval_gate": "seal_card 는 브라우저 확인 대화상자 후에만 실행",
                "tcm": ["T4", "T6"],
            },
            {
                "id": "C04",
                "group": "검증",
                "claim": f"회귀 테스트 {passed}건 통과 · 실패 {failed}건",
                "level": "L2",
                "origin": "measured",
                "effect": "read",
                "evidence": f"{REPO}/tests/desk.test.mjs",
                "measured": {
                    "value": passed,
                    "unit": "테스트",
                    "method": "node --test tests/*.test.mjs 실행 결과 # pass 줄",
                    "date": TODAY,
                },
                "tcm": ["T3"],
            },
            {
                "id": "C05",
                "group": "판정 경계",
                "approval_gate": "봉인(seal_card)은 브라우저 확인 대화상자 뒤에만 실행하고, 카드 조립은 방문자 클릭으로만",
                
                "claim": "카드 본문·검사·해시 봉인은 페이지 코드가 정하고, 모델은 설명만 한다",
                "level": "L2",
                "origin": "code",
                "effect": "write",
                "evidence": f"{REPO}/script.js",
                "tcm": ["T4", "T5"],
                "fallback": "모델 미설정 → 코드 경로 그대로 동작",
            },
            {
                "id": "C06",
                "group": "AI 추정",
                "claim": "빈칸(□) 후보는 근거·신뢰도를 붙인 가설이며 확정 판독이 아니다",
                "level": "L1",
                "origin": "ai",
                "effect": "write",
                "evidence": "",
                "approval_gate": "후보는 표시만 — 카드에 넣으려면 방문자가 인용으로 직접 담는다",
                "fallback": "MCP 미연결 → 후보 없음 표기, 판독 원문은 그대로",
                "tcm": ["T2", "T3"],
            },
        ],
        "unmeasured": [
            {"id": "U01", "claim": "표본 7건 판독·번역의 정확도(%)", "reason": "사람 대조 전 — 대조 표본이 아직 없다"},
            {"id": "U02", "claim": "동시 방문자 처리량", "reason": "정적 페이지 — 측정 대상이 아니다"},
        ],
        "generated": {"by": "tools/claims_measure.py", "at": TODAY, "data_file": fingerprint()},
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="docs/claims.json 재생성")
    ap.add_argument("--print", action="store_true", help="파일을 쓰지 않고 출력만")
    ap.add_argument("--out", default="docs/claims.json")
    a = ap.parse_args()
    doc = build()
    text = json.dumps(doc, ensure_ascii=False, indent=2) + "\n"
    if a.print:
        sys.stdout.write(text)
        return 0
    out = ROOT / a.out
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding="utf-8")
    print(f"{a.out} — claim {len(doc['claims'])} · 측정불가 {len(doc['unmeasured'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
