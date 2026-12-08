/**
 * 판독 데스크 page object.
 *
 * The page, the buttons and the agent actions all call these methods, so the visitor and
 * the assistant follow one set of rules. Every method checks its whole input before it
 * changes anything and returns {ok:false, reason, field} when it refuses.
 *
 * Everything here is deterministic: the card text, the checks and the seal digest come
 * from this file, not from a model. The model only reads this state and explains it.
 */

const MCP_ENDPOINT = "https://archive-tools.archives.ai.kr/api/mcp";
const PEER = {
  name: "소장처 권리 안내소",
  site: "https://changgi.github.io/holding-rights/",
  networkUrl: "https://changgi.github.io/holding-rights/holding_rights",
};

const SITE = {
  dataSource: "한국학중앙연구원 한국고문서자료관 (archive.aks.ac.kr) · 「고문서 한 장」 200편 · 문서 726건",
  license: "판독·번역·해제·이야기 텍스트 CC BY 4.0 · 코드 MIT · 고문서 이미지는 소장처 동의 필요",
};

/** Elements the page needs. Every id here is in index.html. */
const TABS = ["story", "abstract", "reading", "original", "translation"];

const IDS = [
  "rights-note",
  "stat-docs", "stat-holders", "stat-quotes", "doc-list", "desk-version", "doc-empty",
  "doc-panel", "doc-title", "doc-meta", "doc-chips", "lacuna-count", "lacuna-btn",
  "lacuna-out", "quote-list", "card-empty", "card-quotes", "card-title", "card-image",
  "compose-btn", "seal-btn", "card-checks", "card-preview", "seal-out", "peer-link",
  "colophon-fingerprint",
];

function $(id) {
  return document.getElementById(id);
}

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  for (const child of children || []) {
    if (child == null) continue;
    node.append(typeof child === "string" ? el("span", { text: child }) : child);
  }
  return node;
}

/** Split text at □ so each blank becomes its own mark. */
function withGaps(parent, text) {
  const parts = String(text || "").split("□");
  parts.forEach((part, index) => {
    if (part) parent.append(el("span", { text: part }));
    if (index < parts.length - 1) parent.append(el("span", { class: "gap", text: "□" }));
  });
  return parent;
}

const RIGHTS_LABEL = {
  "text-only": "텍스트 인용만 (이미지 제외)",
  allowed: "텍스트·이미지 모두 허용",
  "consent-needed": "이미지는 소장처 동의 필요",
  unknown: "권리 확인 안 됨",
};

const LEDGER_KEY = "reading-desk:seals:v1";

export class Desk {
  constructor() {
    this.corpus = { scale: {}, documents: [] };
    this.currentId = null;
    this.quotes = [];
    this.card = null;
    this.rights = null;
    this.sealed = [];
    this.lacuna = {};
    this.version = 0;
    this.tab = "reading";
    this.note = "";
  }

  /** Load the bundled sample corpus and paint the page. */
  async init() {
    try {
      const response = await fetch("data/documents.json");
      this.corpus = await response.json();
    } catch (error) {
      this.note = "표본 데이터를 불러오지 못했습니다. 문서 목록은 비어 있습니다.";
    }
    this.loadLedger();
    this.renderStats();
    this.renderDocList();
    this.render();
    this.wire();
  }

  /** Read the seals this browser kept from earlier visits. */
  loadLedger() {
    try {
      const raw = globalThis.localStorage?.getItem(LEDGER_KEY);
      const kept = raw ? JSON.parse(raw) : [];
      this.sealed = Array.isArray(kept)
        ? kept.filter((record) => record && typeof record.digest === "string" && Number.isInteger(record.seq))
        : [];
    } catch (error) {
      this.sealed = [];
    }
  }

  saveLedger() {
    try {
      globalThis.localStorage?.setItem(LEDGER_KEY, JSON.stringify(this.sealed.slice(-50)));
    } catch (error) {
      // A full or blocked storage keeps the seal in this visit only.
    }
  }

  today() {
    const now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const weekday = ["일", "월", "화", "수", "목", "금", "토"][now.getDay()];
    return { iso, label: `${iso} (${weekday})` };
  }

  docById(id) {
    return this.corpus.documents.find((doc) => doc.id === id) || null;
  }

  current() {
    return this.docById(this.currentId);
  }

  documentIds() {
    return this.corpus.documents.map((doc) => doc.id);
  }

  quoteById(id) {
    return this.quotes.find((quote) => quote.id === id) || null;
  }

  /* ----------------------------------------------------------------- state */

  /**
   * Plain JSON for the agent, and the same shape the page shows.
   */
  getState() {
    const doc = this.current();
    return {
      today: this.today().label,
      version: this.version,
      corpus: {
        source: SITE.dataSource,
        license: SITE.license,
        fingerprint: this.corpus.fingerprint || "",
        scale: this.corpus.scale || {},
        sampleCount: this.corpus.documents.length,
        note: this.corpus.sampleNote || "",
      },
      documents: this.corpus.documents.map((item) => ({
        id: item.id,
        title: item.docName,
        type: item.type,
        year: item.year,
        holder: item.holder,
        holderClass: item.holderClass,
        region: item.region,
        lacunaCount: item.lacunaCount,
        quoteCount: item.quotes.length,
      })),
      current: doc
        ? {
            id: doc.id,
            title: doc.docName,
            type: doc.type,
            year: doc.year,
            holder: doc.holder,
            holderClass: doc.holderClass,
            region: doc.region,
            people: doc.people,
            typeNote: doc.typeNote,
            review: doc.review,
            story: doc.story,
            abstract: doc.abstract,
            reading: doc.reading,
            original: doc.original,
            translation: doc.translation,
            lacunaCount: doc.lacunaCount,
            quotes: doc.quotes,
            source: "한국학중앙연구원 한국고문서자료관",
            dataFingerprint: this.corpus.fingerprint || "",
          }
        : null,
      quotes: this.quotes.map((quote) => ({ ...quote })),
      card: this.card
        ? { title: this.card.title, text: this.card.text, checks: this.card.checks, sealed: this.card.sealed }
        : null,
      rights: this.rights ? { ...this.rights } : null,
      sealed: this.sealed.map((record) => ({ ...record })),
      pageFacts: {
        imageRightsQuestion: "고문서 이미지는 소장처 동의가 필요합니다. 텍스트 인용은 CC BY 4.0입니다.",
        peer: PEER,
        mcpEndpoint: MCP_ENDPOINT,
        cannot: [
          "데이터셋 밖 문서의 원문 이미지를 보여 주지 않습니다.",
          "판독 초안을 확정된 감정이나 법적 효력 있는 판정으로 바꾸지 않습니다.",
          "이미지 사용을 이 사이트가 허락하지 않습니다. 소장처의 답이 필요합니다.",
          "확정한 카드를 지우거나 고치지 않습니다. 새 카드를 만들어 다시 확정합니다.",
        ],
      },
    };
  }

  bump() {
    this.version += 1;
  }

  /* ------------------------------------------------------------ operations */

  openDocument(id) {
    const doc = this.docById(id);
    if (!doc) {
      return { ok: false, reason: `이 데스크에 없는 문서입니다: ${id}`, field: "id" };
    }
    this.currentId = id;
    this.rights = null;
    this.card = null;
    this.note = "";
    this.bump();
    this.render();
    return { ok: true, ...this.getState() };
  }

  addQuote(quoteId, documentId) {
    const doc = documentId ? this.docById(documentId) : this.current();
    if (!doc) {
      return { ok: false, reason: "먼저 문서를 골라 주세요.", field: "documentId" };
    }
    const quote = doc.quotes.find((item) => item.id === quoteId);
    if (!quote) {
      return { ok: false, reason: `${doc.id}에 그런 인용 줄이 없습니다: ${quoteId}`, field: "quoteId" };
    }
    if (this.quoteById(quoteId)) {
      return { ok: false, reason: "이미 카드에 담긴 인용입니다.", field: "quoteId" };
    }
    if (documentId && documentId !== this.currentId) {
      this.currentId = documentId;
    }
    this.quotes.push({
      id: quote.id,
      documentId: doc.id,
      docTitle: doc.docName,
      year: doc.year,
      type: doc.type,
      holder: doc.holder,
      hanja: quote.hanja,
      ko: quote.ko,
    });
    this.card = null;
    this.rights = null;
    this.bump();
    this.render();
    return { ok: true, added: quote.id, ...this.getState() };
  }

  removeQuote(quoteId) {
    const index = this.quotes.findIndex((quote) => quote.id === quoteId);
    if (index < 0) {
      return { ok: false, reason: "카드에 없는 인용입니다.", field: "quoteId" };
    }
    this.quotes.splice(index, 1);
    this.card = null;
    this.rights = null;
    this.bump();
    this.render();
    return { ok: true, ...this.getState() };
  }

  composeCard(title) {
    const name = String(title || "").trim();
    if (!name) {
      return { ok: false, reason: "카드 제목을 적어 주세요.", field: "title" };
    }
    if (name.length > 80) {
      return { ok: false, reason: "제목은 80자까지입니다.", field: "title" };
    }
    if (!this.quotes.length) {
      return { ok: false, reason: "카드에 담긴 인용이 없습니다. 인용을 먼저 담아 주세요.", field: "quotes" };
    }
    const holders = [...new Set(this.quotes.map((quote) => quote.holder))];
    const checks = this.cardChecks(holders);
    const lines = [];
    lines.push(`# ${name}`);
    lines.push("");
    lines.push(`- 만든 날: ${this.today().label}`);
    lines.push(`- 데이터셋 지문: ${this.corpus.fingerprint || "—"}`);
    lines.push(`- 소장처: ${holders.join(" · ")}`);
    lines.push(`- 인용 조건: ${this.rights ? RIGHTS_LABEL[this.rights.verdict] || this.rights.verdict : RIGHTS_LABEL.unknown}`);
    lines.push("");
    lines.push("## 인용");
    this.quotes.forEach((quote, index) => {
      lines.push("");
      lines.push(`${index + 1}. 「${quote.ko}」`);
      lines.push(`   ${quote.hanja}`);
      lines.push(`   — ${quote.docTitle} (${quote.year} · ${quote.type}), ${quote.holder}`);
    });
    lines.push("");
    lines.push("## 출처와 한계");
    lines.push(`- 출처: ${SITE.dataSource}`);
    lines.push("- 판독과 번역은 사람 대조 전 초안입니다. 확정 전에 원본 이미지와 대조해야 합니다.");
    lines.push(`- ${SITE.license}`);
    if (!this.rights) {
      lines.push("- 소장처 인용 조건을 아직 확인하지 않았습니다. 이미지를 싣기 전에 소장처 권리 안내소에 확인하세요.");
    } else if (this.rights.imageUse) {
      lines.push(`- 이미지 포함: ${RIGHTS_LABEL[this.rights.verdict]} (${this.rights.source})`);
    }
    lines.push("");
    this.card = { title: name, holders, lines, text: lines.join("\n"), checks, sealed: false };
    this.bump();
    this.render();
    return { ok: true, card: { title: name, checks }, ...this.getState() };
  }

  /**
   * Record the answer the partner site gave about this card's holders.
   */
  recordRightsCheck(args) {
    const verdict = String(args.verdict || "");
    if (!["allowed", "consent-needed", "text-only", "unknown"].includes(verdict)) {
      return {
        ok: false,
        reason: "verdict는 allowed · consent-needed · text-only · unknown 중 하나여야 합니다.",
        field: "verdict",
      };
    }
    const citation = String(args.citation || "").trim();
    if (!citation) {
      return { ok: false, reason: "소장처가 알려 준 출처 표기 문구가 필요합니다.", field: "citation" };
    }
    const holders = [...new Set(this.quotes.map((quote) => quote.holder))];
    const holder = String(args.holder || "").trim();
    if (holders.length && !holders.includes(holder)) {
      return {
        ok: false,
        reason: `이 카드의 소장처가 아닙니다: ${holder || "(비어 있음)"} — ${holders.join(", ")}`,
        field: "holder",
      };
    }
    if (!this.card) {
      return { ok: false, reason: "먼저 카드를 만들어 주세요.", field: "card" };
    }
    this.rights = {
      holder,
      verdict,
      citation,
      imageUse: Boolean(args.imageUse),
      source: String(args.source || PEER.name),
      checkedAt: this.today().iso,
    };
    this.card = null;
    this.bump();
    this.render();
    return { ok: true, ...this.getState() };
  }

  cardChecks(holders) {
    const checks = [];
    checks.push({
      ok: this.quotes.length > 0,
      text: `인용 ${this.quotes.length}줄`,
    });
    checks.push({
      ok: this.quotes.every((quote) => quote.holder),
      text: holders.length > 1 ? `소장처 ${holders.length}곳 표기` : `소장처 표기: ${holders[0] || "없음"}`,
    });
    checks.push({
      ok: Boolean(this.rights),
      text: this.rights
        ? `권리 확인: ${RIGHTS_LABEL[this.rights.verdict] || this.rights.verdict}`
        : "권리 미확인 — 소장처 권리 안내소에 물어보세요",
    });
    checks.push({
      ok: Boolean(this.corpus.fingerprint),
      text: this.corpus.fingerprint ? "데이터 지문 포함" : "데이터 지문 없음",
    });
    checks.push({ ok: true, text: "판독 초안 고지 포함" });
    return checks;
  }

  /**
   * Freeze the card: its text is hashed and chained to the previous seal.
   * This is the only irreversible step on the page.
   */
  async sealCard(args) {
    if (!this.card) {
      return { ok: false, reason: "확정할 카드가 없습니다. 먼저 카드를 만들어 주세요.", field: "card" };
    }
    if (this.card.sealed) {
      return { ok: false, reason: "이미 확정한 카드입니다. 내용을 바꾸려면 새로 만들어 주세요.", field: "card" };
    }
    const expected = Number(args.expectedVersion);
    if (!Number.isInteger(expected) || expected !== this.version) {
      return {
        ok: false,
        reason: `페이지 상태가 바뀌었습니다(지금 version ${this.version}). 다시 읽고 확정해 주세요.`,
        field: "expectedVersion",
      };
    }
    const digest = await this.digest(this.card.text);
    const prev = this.sealed.length ? this.sealed[this.sealed.length - 1].digest : "genesis";
    const record = {
      seq: this.sealed.length + 1,
      title: this.card.title,
      digest,
      prev,
      at: new Date().toISOString(),
      quotes: this.quotes.length,
    };
    this.sealed.push(record);
    this.saveLedger();
    this.card = { ...this.card, sealed: true };
    this.bump();
    this.render();
    return { ok: true, seal: record, ...this.getState() };
  }

  async digest(text) {
    const bytes = new TextEncoder().encode(text);
    const hash = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  /* ------------------------------------------------------------------ MCP */

  /**
   * Ask the public archive-tools MCP server for the blank-character candidates.
   * This runs without any AI key: the page posts JSON-RPC and reads the SSE answer.
   */
  async fetchLacuna(documentId) {
    const doc = this.docById(documentId || this.currentId);
    if (!doc) return null;
    const cached = this.lacuna[doc.id];
    if (cached && !cached.error) return cached;
    try {
      const body = {
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: "curation_lacuna", arguments: { id: doc.id } },
      };
      const response = await fetch(MCP_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          "MCP-Protocol-Version": "2025-06-18",
        },
        body: JSON.stringify(body),
      });
      const raw = await response.text();
      let payload = null;
      for (const line of raw.split("\n")) {
        if (line.startsWith("data: ")) payload = line.slice(6);
      }
      if (!payload) payload = raw;
      const data = JSON.parse(payload);
      const text = data?.result?.content?.[0]?.text;
      if (!text) throw new Error("빈 응답");
      const answer = { text, error: "", at: new Date().toISOString() };
      this.lacuna[doc.id] = answer;
      return answer;
    } catch (error) {
      const answer = { text: "", error: String(error.message || error), at: new Date().toISOString() };
      this.lacuna[doc.id] = answer;
      return answer;
    }
  }

  /* ---------------------------------------------------------------- render */

  renderStats() {
    const scale = this.corpus.scale || {};
    if ($("stat-docs")) $("stat-docs").textContent = String(scale.documents || 726);
    if ($("stat-holders")) $("stat-holders").textContent = String(scale.holders || 131);
    if ($("stat-quotes")) $("stat-quotes").textContent = String(scale.quotes || 763);
    if ($("colophon-fingerprint")) $("colophon-fingerprint").textContent = this.corpus.fingerprint || "—";
    if ($("peer-link")) {
      $("peer-link").textContent = `${PEER.name}`;
      $("peer-link").setAttribute("href", PEER.site);
    }
    if ($("desk-version")) $("desk-version").textContent = `desk v${this.version} · ${this.note || "변경 없음"}`;
  }

  renderDocList() {
    const list = $("doc-list");
    if (!list) return;
    list.textContent = "";
    for (const doc of this.corpus.documents) {
      const button = el("button", { type: "button", "aria-current": String(doc.id === this.currentId) }, [
        el("span", { class: "dl-year", text: doc.year }),
        el("span", { class: "dl-title", text: doc.docName.replace(/^\d+년\s*/, "") }),
        el("span", { class: "dl-holder", text: `${doc.type} · ${doc.holder}` }),
        doc.lacunaCount ? el("span", { class: "dl-gap", text: `□ ${doc.lacunaCount}곳` }) : null,
      ]);
      button.addEventListener("click", () => {
        this.openDocument(doc.id);
      });
      list.append(el("li", {}, [button]));
    }
  }

  render() {
    const doc = this.current();
    if ($("doc-empty")) $("doc-empty").hidden = Boolean(doc);
    if ($("doc-panel")) $("doc-panel").hidden = !doc;
    if (doc) {
      if ($("doc-title")) $("doc-title").textContent = doc.docName;
      if ($("doc-meta")) {
        $("doc-meta").textContent = `${doc.year} · ${doc.type} · ${doc.holder} (${doc.holderClass}, ${doc.region}) · ${doc.people.join(", ")}`;
      }
      if ($("doc-chips")) {
        const chips = $("doc-chips");
        chips.textContent = "";
        chips.append(el("li", { text: doc.typeNote || doc.type }));
        chips.append(el("li", { text: `인용 ${doc.quotes.length}줄` }));
        if (doc.lacunaCount) {
          chips.append(el("li", { class: "warn", text: `빈칸 □ ${doc.lacunaCount}` }));
        }
        chips.append(el("li", { class: "warn", text: "판독 초안 · 사람 대조 전" }));
        if (this.lacuna[doc.id] && !this.lacuna[doc.id].error) {
          chips.append(el("li", { text: "빈칸 후보 조회됨" }));
        }
      }
      this.renderPane("story", doc.story);
      this.renderPane("abstract", doc.abstract + (doc.summary ? `\n\n${doc.summary}` : ""));
      this.renderHanjaPane("reading", doc.reading);
      this.renderHanjaPane("original", doc.original);
      this.renderPane("translation", doc.translation);
      if ($("lacuna-count")) $("lacuna-count").textContent = String(doc.lacunaCount);
      if ($("lacuna-btn")) {
        $("lacuna-btn").hidden = doc.lacunaCount === 0;
        $("lacuna-btn").disabled = doc.lacunaCount === 0;
      }
      this.renderLacuna(doc);
      this.renderQuoteList(doc);
    }
    this.renderTabs();
    this.renderCard();
    this.renderDocList();
    if ($("desk-version")) $("desk-version").textContent = `desk v${this.version} · ${this.note || (this.current() ? this.current().docName : "변경 없음")}`;
  }

  renderPane(name, text) {
    const pane = $(`pane-${name}`);
    if (!pane) return;
    pane.textContent = String(text || "—");
  }

  renderHanjaPane(name, text) {
    const pane = $(`pane-${name}`);
    if (!pane) return;
    pane.textContent = "";
    pane.className = `pane pane-hanja${name === "original" ? " original-vertical" : ""}`;
    withGaps(pane, text || "—");
  }

  renderTabs() {
    for (const name of TABS) {
      const button = $(`tab-${name}`);
      if (!button) continue;
      const active = name === this.tab;
      button.setAttribute("aria-selected", String(active));
      const pane = $(`pane-${name}`);
      if (pane) pane.hidden = !active;
    }
  }

  renderLacuna(doc) {
    const out = $("lacuna-out");
    if (!out) return;
    out.textContent = "";
    const answer = this.lacuna[doc.id];
    if (!answer) {
      out.append(el("p", { class: "note", text: "‘빈칸 후보 보기’를 누르면 공개 MCP 서버가 근거와 신뢰도를 돌려줍니다. AI 키 없이 동작합니다." }));
      return;
    }
    if (answer.error) {
      out.append(el("p", { class: "note", text: `MCP 서버에 닿지 못했습니다 (${answer.error}). 문서의 □ 위치는 위 판독·원문에서 그대로 확인할 수 있습니다.` }));
      return;
    }
    const lines = answer.text.split("\n");
    let slot = null;
    let shown = 0;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      const head = /^(\d+)\)\s*(.*)$/.exec(line);
      if (head) {
        slot = el("div", { class: "lc" }, [el("b", { text: `${head[1]}. ${head[2]}` })]);
        out.append(slot);
        shown += 1;
        continue;
      }
      if (!slot) {
        if (/^\[EP\./.test(line) || /빈칸 \d+자리/.test(line)) {
          out.append(el("p", { class: "lc-doc", text: line }));
        } else if (/^(⑤|※)/.test(line)) {
          out.append(el("p", { class: "note", text: line }));
        }
        continue;
      }
      if (/^문맥[:：]/.test(line)) {
        slot.append(el("span", { class: "lc-context", text: line }));
      } else if (/^후보[:：]/.test(line)) {
        slot.append(el("span", { class: "lc-cand", text: line }));
      } else if (/^(대안|근거|위치)[:：]/.test(line)) {
        slot.append(el("span", { class: "why", text: line }));
      } else if (/^(⑤|※)/.test(line)) {
        out.append(el("p", { class: "note", text: line }));
      } else {
        slot.append(el("span", { class: "why", text: line }));
      }
    }
    out.append(
      el("p", {
        class: "note",
        text: `출처: archive-tools MCP · ${shown}자리 · 조회 ${new Date(answer.at).toLocaleTimeString("ko-KR")} · 후보는 확정이 아니라 가설입니다.`,
      }),
    );
  }

  renderQuoteList(doc) {
    const list = $("quote-list");
    if (!list) return;
    list.textContent = "";
    for (const quote of doc.quotes) {
      const taken = Boolean(this.quoteById(quote.id));
      const button = el("button", {
        class: "mini",
        type: "button",
        text: taken ? "담김" : "담기",
      });
      button.disabled = taken;
      button.addEventListener("click", () => {
        const result = this.addQuote(quote.id);
        if (!result.ok) this.note = result.reason;
        this.render();
      });
      list.append(
        el("li", {}, [
          el("div", {}, [
            el("div", { class: "q-hanja", text: quote.hanja }),
            el("div", { class: "q-ko", text: quote.ko }),
          ]),
          button,
        ]),
      );
    }
  }

  renderCard() {
    const list = $("card-quotes");
    if (list) {
      list.textContent = "";
      for (const quote of this.quotes) {
        const remove = el("button", { class: "mini", type: "button", text: "빼기" });
        remove.addEventListener("click", () => {
          this.removeQuote(quote.id);
          this.render();
        });
        list.append(
          el("li", {}, [el("span", { class: "cq-hanja", text: quote.hanja }), remove]),
        );
      }
    }
    if ($("card-empty")) $("card-empty").hidden = this.quotes.length > 0 || Boolean(this.card);
    const checks = $("card-checks");
    if (checks) {
      checks.textContent = "";
      // Nothing to check yet: leave the panel quiet.
      const idle = !this.card && !this.quotes.length;
      checks.hidden = idle;
      if (!idle) {
        const holders = [...new Set(this.quotes.map((quote) => quote.holder))];
        const rows = this.card ? this.card.checks : this.cardChecks(holders);
        for (const row of rows) {
          checks.append(el("div", { class: row.ok ? "ok" : "no", text: row.text }));
        }
      }
    }
    if ($("card-preview")) {
      const preview = $("card-preview");
      preview.hidden = !this.card;
      preview.textContent = this.card ? this.card.text : "";
    }
    if ($("seal-btn")) {
      const button = $("seal-btn");
      button.disabled = !this.card || this.card.sealed;
    }
    if ($("seal-out")) {
      const out = $("seal-out");
      out.textContent = "";
      const last = this.sealed[this.sealed.length - 1];
      if (last) {
        out.append(el("span", { text: `봉인 #${last.seq} · ${last.title} · ` }));
        out.append(el("code", { text: `${last.digest.slice(0, 16)}…` }));
        out.append(el("span", { text: ` (앞 봉인 ${String(last.prev).slice(0, 12)}${String(last.prev).length > 12 ? "…" : ""})` }));
      }
    }
    const rightsNote = $("rights-note");
    if (rightsNote) {
      rightsNote.textContent = "";
      if (this.card && !this.rights) {
        rightsNote.append(el("span", { text: "권리 안내소에서 확인한 답을 카드에 적을 수 있습니다 — " }));
        const link = el("a", { href: PEER.site, target: "_blank", rel: "noreferrer", text: "안내소에서 조건 보기" });
        rightsNote.append(link);
        rightsNote.append(el("span", { text: " · 에이전트에게 ‘이 소장처 권리를 확인해 줘’라고 하면 확인한 답을 카드에 기록합니다." }));
      }
    }
    if ($("card-image") && this.rights) {
      $("card-image").checked = Boolean(this.rights.imageUse);
    }
  }

  /* ------------------------------------------------------------------ wire */

  wire() {
    if (this.wired) return;
    this.wired = true;
    for (const name of TABS) {
      const button = $(`tab-${name}`);
      if (!button) continue;
      button.addEventListener("click", () => {
        this.tab = name;
        this.renderTabs();
      });
    }
    if ($("lacuna-btn")) {
      $("lacuna-btn").addEventListener("click", async () => {
        const doc = this.current();
        if (!doc) return;
        const out = $("lacuna-out");
        if (out) {
          out.textContent = "";
          out.append(el("p", { class: "note", text: "archive-tools MCP에 묻는 중…" }));
        }
        await this.fetchLacuna(doc.id);
        this.render();
      });
    }
    if ($("compose-btn")) {
      $("compose-btn").addEventListener("click", () => {
        const result = this.composeCard($("card-title") ? $("card-title").value : "");
        this.note = result.ok ? "카드를 만들었습니다." : result.reason;
        this.render();
      });
    }
    if ($("seal-btn")) {
      $("seal-btn").addEventListener("click", async () => {
        if (!this.card) return;
        const ok = globalThis.confirm
          ? globalThis.confirm(`‘${this.card.title}’ 카드를 확정하고 봉인합니다. 봉인한 카드는 고칠 수 없습니다.`)
          : true;
        if (!ok) return;
        const result = await this.sealCard({ expectedVersion: this.version });
        this.note = result.ok ? `봉인 #${result.seal.seq}` : result.reason;
        this.render();
      });
    }
  }
}

export const App = { page: new Desk() };

if (typeof window !== "undefined" && document.getElementById("doc-list")) {
  App.page.init();
}
