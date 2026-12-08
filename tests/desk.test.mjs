// Checks the desk's network, manifest and actions together, with the real runtime and the
// real page code. No LLM is called: a scripted model stands in for it.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ActionRegistry } from "../runtime/actions.js";
import { AgentNetwork } from "../runtime/kernel.js";
import { buildToolTable, runAgent } from "../runtime/runner.js";
import { TraceBus } from "../runtime/trace.js";
import { StubDocument } from "./stub_document.mjs";
import { ScriptedModel } from "./scripted_model.mjs";

const NETWORK = "reading_desk";
const BASE = "https://changgi.github.io/reading-desk";

globalThis.document = StubDocument.fromHtml(
  await readFile(new URL("../index.html", import.meta.url), "utf8"),
  `${BASE}/`,
);

const { registerActions } = await import("../site-actions.js");
const { App } = await import("../script.js");
const bridge = await import("../bridge/bridge-actions.js");

const corpus = JSON.parse(await readFile(new URL("../data/documents.json", import.meta.url), "utf8"));
const config = JSON.parse(await readFile(new URL(`../${NETWORK}.network.json`, import.meta.url), "utf8"));
const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));

App.page.corpus = corpus;
App.page.render();

function reset() {
  App.page.corpus = corpus;
  App.page.currentId = null;
  App.page.quotes = [];
  App.page.card = null;
  App.page.rights = null;
  App.page.sealed = [];
  App.page.lacuna = {};
  App.page.version = 0;
  App.page.note = "";
  App.page.render();
}

async function registry() {
  const reg = new ActionRegistry();
  await registerActions({ register: reg.register.bind(reg, { base: BASE, network: NETWORK }) });
  return reg;
}

function ref(reg, name) {
  for (const entry of reg.catalog({ base: BASE, network: NETWORK })) {
    if (entry.name === name) return entry.ref;
  }
  throw new Error(`${name} is not registered`);
}

async function call(reg, name, args, decision = true) {
  let plan;
  try {
    plan = reg.prepare({ kind: "action", action: ref(reg, name), arguments: args || {} });
  } catch (error) {
    // A schema refusal: nothing ran, exactly as the runtime reports it to the model.
    return { status: "failed", reason: String(error.message) };
  }
  const receipts = await reg.execute(plan, async () => decision, "test");
  if (!receipts || !receipts.length) return { status: "cancelled" };
  return receipts[0];
}

function context(model, confirm) {
  const network = new AgentNetwork(config, NETWORK);
  return {
    network,
    manifest,
    actions: new ActionRegistry(),
    baseOrigin: BASE,
    displayOrigin: new URL(BASE).host,
    trace: new TraceBus(),
    isTop: true,
    frontMan: network.findFrontMan(),
    history: [],
    llm: model,
    confirmWebsiteActions: confirm,
  };
}

test("network validates and the manifest matches it", () => {
  const network = new AgentNetwork(config, NETWORK);
  assert.equal(network.findFrontMan(), "reading_desk_guide");
  assert.equal(config.tools.length, 3);
  assert.equal(manifest.networks[0].name, NETWORK);
  assert.equal(manifest.networks[0].front_man, "reading_desk_guide");
  for (const name of ["get_desk_state", "open_document", "add_quote", "remove_quote", "compose_card", "record_rights_check", "seal_card"]) {
    assert.ok(manifest.actions.agentTools.includes(name), `${name} is in agentTools`);
  }
});

test("every agentTools name is registered and local-only", async () => {
  const reg = await registry();
  const entries = reg.catalog({ base: BASE, network: NETWORK });
  for (const name of manifest.actions.agentTools) {
    const found = entries.find((entry) => entry.name === name);
    assert.ok(found, `${name} registered`);
    assert.notEqual(found.availability, "bridge", `${name} stays on this page`);
  }
});

test("read state lists the corpus and leaves nothing personal behind", async () => {
  reset();
  const reg = await registry();
  const receipt = await call(reg, "get_desk_state");
  assert.equal(receipt.status, "succeeded");
  assert.equal(receipt.result.documents.length, 7);
  assert.match(receipt.result.corpus.fingerprint, /^sha256:5fe988/);
  assert.equal(receipt.result.current, null);
  assert.equal(receipt.result.pageFacts.peer.name, "소장처 권리 안내소");
});

test("open_document puts a document on the desk and refuses a stranger", async () => {
  reset();
  const reg = await registry();
  const ok = await call(reg, "open_document", { id: "EP.70#1" });
  assert.equal(ok.status, "succeeded");
  assert.equal(ok.result.current.id, "EP.70#1");
  assert.equal(ok.result.current.quotes.length, 2);
  const before = App.page.version;
  const bad = await call(reg, "open_document", { id: "EP.99#9" });
  // The schema enum rejects an id outside the corpus before anything runs.
  assert.equal(bad.status, "failed");
  assert.match(bad.reason, /Invalid arguments\.id/);
  assert.equal(App.page.version, before);
});

test("a quote goes on the card once, and only from its own document", async () => {
  reset();
  const reg = await registry();
  await call(reg, "open_document", { id: "EP.79#1" });
  const first = await call(reg, "add_quote", { quoteId: "q-79-1" });
  assert.equal(first.status, "succeeded");
  assert.equal(first.result.quotes.length, 1);
  const again = await call(reg, "add_quote", { quoteId: "q-79-1" });
  assert.equal(again.status, "succeeded");
  assert.equal(again.result.ok, false);
  assert.match(again.result.reason, /이미 카드에 담긴/);
  const wrong = await call(reg, "add_quote", { quoteId: "q-09-1" });
  assert.equal(wrong.result.ok, false);
  assert.match(wrong.result.reason, /그런 인용 줄이 없습니다/);
  const viaOther = await call(reg, "add_quote", { quoteId: "q-09-1", documentId: "EP.09#1" });
  assert.equal(viaOther.result.ok, true);
  assert.equal(App.page.currentId, "EP.09#1");
  assert.equal(App.page.quotes.length, 2);
});

test("remove_quote refuses a line that is not on the card", async () => {
  reset();
  const reg = await registry();
  await call(reg, "open_document", { id: "EP.62#1" });
  await call(reg, "add_quote", { quoteId: "q-62-1" });
  const removed = await call(reg, "remove_quote", { quoteId: "q-62-1" });
  assert.equal(removed.result.ok, true);
  assert.equal(App.page.quotes.length, 0);
  const missing = await call(reg, "remove_quote", { quoteId: "q-62-1" });
  assert.equal(missing.result.ok, false);
});

test("compose_card needs a title and a quote, and reports the missing rights check", async () => {
  reset();
  const reg = await registry();
  await call(reg, "open_document", { id: "EP.42#1" });
  const empty = await call(reg, "compose_card", { title: "1461년 하원 소지" });
  assert.equal(empty.result.ok, false);
  assert.match(empty.result.reason, /인용이 없습니다/);
  await call(reg, "add_quote", { quoteId: "q-42-1" });
  const noTitle = await call(reg, "compose_card", { title: "  " });
  assert.equal(noTitle.result.ok, false);
  assert.match(noTitle.result.reason, /제목/);
  const card = await call(reg, "compose_card", { title: "1461년 하원 소지 — 연좌" });
  assert.equal(card.result.ok, true);
  assert.match(card.result.card.text, /## 인용/);
  assert.match(card.result.card.text, /5fe988d2/);
  const checks = App.page.card.checks;
  assert.ok(checks.some((check) => !check.ok && /권리 미확인/.test(check.text)));
  assert.ok(checks.every((check) => !/권리 미확인/.test(check.text) || !check.ok));
});

test("record_rights_check takes only the card's holder and a real verdict", async () => {
  reset();
  const reg = await registry();
  await call(reg, "open_document", { id: "EP.17#4" });
  await call(reg, "add_quote", { quoteId: "q-17-1" });
  await call(reg, "compose_card", { title: "1556년 박씨 소지" });
  const wrongHolder = await call(reg, "record_rights_check", {
    holder: "부안 우반 부안김씨",
    verdict: "text-only",
    citation: "부안 우반 부안김씨 소장 · 한국학중앙연구원 한국고문서자료관",
  });
  assert.equal(wrongHolder.result.ok, false);
  assert.match(wrongHolder.result.reason, /이 카드의 소장처가 아닙니다/);
  const badVerdict = await call(reg, "record_rights_check", {
    holder: "경주 옥산 여주이씨 독락당",
    verdict: "granted",
    citation: "경주 옥산 여주이씨 독락당 소장 · 한국학중앙연구원 한국고문서자료관",
  });
  assert.equal(badVerdict.status, "failed");
  assert.match(badVerdict.reason, /Invalid arguments\.verdict/);
  const ok = await call(reg, "record_rights_check", {
    holder: "경주 옥산 여주이씨 독락당",
    verdict: "consent-needed",
    citation: "경주 옥산 여주이씨 독락당 소장 · 한국학중앙연구원 한국고문서자료관",
    imageUse: true,
    source: "소장처 권리 안내소",
  });
  assert.equal(ok.result.ok, true);
  assert.equal(App.page.rights.verdict, "consent-needed");
  assert.equal(App.page.card, null, "the card must be rebuilt with the answer on it");
});

test("seal_card is hidden without a confirmation callback and a decline changes nothing", async () => {
  reset();
  await call(await registry(), "open_document", { id: "EP.09#1" });
  await call(await registry(), "add_quote", { quoteId: "q-09-1" });
  await call(await registry(), "compose_card", { title: "1403년 조사첩" });
  const ctx = context(new ScriptedModel([{ text: "ok" }]));
  const spec = ctx.network.getAgentSpec(ctx.network.findFrontMan());
  const table = await buildToolTable(ctx, spec, [], null);
  assert.equal(table.toolByName.has("website_seal_card"), false, "no dialog, no seal tool");

  const version = App.page.version;
  const receipts = await call(await registry(), "seal_card", { expectedVersion: version }, false);
  assert.equal(receipts.status, "cancelled");
  assert.equal(App.page.sealed.length, 0);
});

test("seal_card refuses a stale version and chains a real seal", async () => {
  reset();
  const reg = await registry();
  await call(reg, "open_document", { id: "EP.54#1" });
  await call(reg, "add_quote", { quoteId: "q-54-1" });
  await call(reg, "compose_card", { title: "1606년 세이 소지" });
  const stale = await call(reg, "seal_card", { expectedVersion: App.page.version + 3 });
  assert.equal(stale.status, "succeeded");
  assert.equal(stale.result.ok, false);
  assert.match(stale.result.reason, /version/);
  assert.equal(App.page.sealed.length, 0);

  const sealed = await call(reg, "seal_card", { expectedVersion: App.page.version });
  assert.equal(sealed.result.ok, true);
  assert.match(sealed.result.seal.digest, /^[0-9a-f]{64}$/);
  assert.equal(sealed.result.seal.prev, "genesis");
  assert.equal(sealed.result.seal.seq, 1);

  const twice = await call(reg, "seal_card", { expectedVersion: App.page.version });
  assert.equal(twice.result.ok, false);
  assert.match(twice.result.reason, /이미 확정/);
});

test("the front agent reaches the read tool through the runtime", async () => {
  reset();
  const reg = await registry();
  const model = new ScriptedModel([{ tool: "website_get_desk_state", arguments: {} }, { text: "7건이 있습니다." }]);
  const ctx = { ...context(model), actions: reg, confirmWebsiteActions: async () => true };
  const result = await runAgent(ctx, ctx.frontMan, "데스크 상태를 보여 줘");
  assert.equal(result.text, "7건이 있습니다.");
  assert.ok(model.toolNames(0).includes("website_get_desk_state"));
  const receipts = model.toolResults(1);
  assert.equal(receipts[0].status, "succeeded");
  assert.equal(receipts[0].result.documents.length, 7);
});

test("the bridge shares two reads with every caller and no visitor data", async () => {
  bridge.BridgeActions.corpus = corpus;
  const reg = new ActionRegistry();
  await bridge.registerActions({ register: reg.register.bind(reg, { base: BASE, network: NETWORK }) });
  const shared = reg.catalog({ base: BASE, network: NETWORK });
  assert.deepEqual(shared.map((entry) => entry.name).sort(), ["get_desk_state", "lookup_document"]);
  for (const entry of shared) assert.equal(entry.effect, "read");

  const state = await call(reg, "get_desk_state");
  assert.equal(state.status, "succeeded");
  assert.equal(state.result.documents.length, 7);
  assert.equal(state.result.quotes, undefined, "a caller never sees the visitor's card");
  assert.equal(state.result.sealed, undefined);

  const doc = await call(reg, "lookup_document", { id: "EP.70#1" });
  assert.equal(doc.result.ok, true);
  assert.match(doc.result.document.translation, /계후자/);
  const missing = await call(reg, "lookup_document", { id: "EP.99#9" });
  assert.equal(missing.result.ok, false);
});
