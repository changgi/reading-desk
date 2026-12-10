// Boots the browser runtime inside the 판독 데스크 page and gives the one irreversible
// action its own confirmation dialog, written for the visitor.
import { App } from "./script.js";

/** i18n.js sets <html lang> before this module runs. */
function isEN() {
  return String(document.documentElement.lang || "ko").toLowerCase().startsWith("en");
}

function L(ko, en) {
  return isEN() ? en : ko;
}

export class AssistantMount {
  static GREETING =
    "이 데스크의 판독 에이전트입니다. 문서를 골라 주고, 판독·번역의 어려운 구절을 풀어 주고, 빈칸(□) 후보의 근거를 비교하고, 인용을 카드로 묶어 드립니다. 인용 조건은 소장처 권리 안내소에 확인한 뒤 카드에 적고, 확정은 한 번 더 묻고 해시로 봉인합니다. AI 키는 ⚙ AI 모델 설정에서 넣으시면 됩니다.";

  static DIALOGS = {
    seal_card: {
      title: "이 카드를 확정하고 봉인할까요?",
      sentence: "카드 본문을 SHA-256으로 해시해 앞 봉인에 이어 붙입니다. 봉인한 카드는 고칠 수 없고, 새 카드를 만들어 다시 확정해야 합니다.",
      confirm: "봉인하기",
      decline: "아직 두기",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;
      const needsKey = !booted.engine.mockLLM && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      status.textContent = needsKey
        ? L(
            "에이전트는 방문자의 AI 키가 필요합니다. 아래 ⚙ AI 모델 설정에서 넣어 주세요. 키 없이도 문서 읽기와 빈칸 후보 조회는 됩니다.",
            "The agent needs the visitor's AI key. Add it under ⚙ AI model settings below. Reading a document and asking for blank candidates works without one.",
          )
        : L("에이전트가 이 페이지에 연결되었습니다.", "The agent is connected to this page.");
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      status.textContent = L("에이전트를 불러오지 못했습니다. 페이지는 그대로 쓸 수 있습니다.", "The agent could not be loaded. The page still works.");
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = isEN()
        ? "I am the reading agent for this desk. I can choose a document, untangle a hard passage in its reading or translation, compare the evidence behind the blank (□) candidates, and gather quotes into a card. I confirm the reuse terms with the Holding Rights Desk before writing them on the card, and a seal is asked for once more and fixed with a hash. Add an AI key under ⚙ AI model settings."
        : AssistantMount.GREETING;
    }
  }

  static async review(items) {
    let confirmed = false;
    const pageOrigin = new URL(document.URL).origin;
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(
            `Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" needs its own confirmation, so ask the assistant to do that on its own.`,
          );
        }
      }
    }
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const content = AssistantMount.dialogContent(items[0]);
      if (content.refusal) {
        throw new Error(content.refusal);
      }
      confirmed = await new Promise(AssistantMount.openDialog.bind(null, content));
    } else {
      confirmed = await AssistantMount.defaultReview(items);
    }
    AssistantMount.keepFocusInChat();
    return confirmed;
  }

  static async consent(info) {
    const answer = AssistantMount.defaultConsent(info);
    AssistantMount.focusConsentCard();
    const decision = await answer;
    AssistantMount.keepFocusInChat();
    return decision;
  }

  static focusConsentCard() {
    const cards = document.querySelectorAll("#ns-msgs .ns-consent");
    const card = cards[cards.length - 1];
    const title = card ? card.querySelector(".ns-consent-title") : null;
    if (!title) {
      return;
    }
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title.textContent);
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("#agent-app")) {
      return;
    }
    title.tabIndex = -1;
    title.focus();
  }

  static dialogContent(item) {
    let details = {};
    try {
      details = AssistantMount.reviewDetails(item.action, item.arguments) || {};
    } catch (error) {
      console.error("Could not add details to the confirmation dialog", error);
    }
    return {
      ...AssistantMount.DIALOGS[item.action],
      title: isEN() ? "Seal this card?" : AssistantMount.DIALOGS[item.action].title,
      sentence: isEN()
        ? "The card's text is hashed with SHA-256 and chained to the previous seal. A sealed card cannot be changed; build a new card and confirm that instead."
        : AssistantMount.DIALOGS[item.action].sentence,
      confirm: isEN() ? "Seal it" : AssistantMount.DIALOGS[item.action].confirm,
      decline: isEN() ? "Not yet" : AssistantMount.DIALOGS[item.action].decline,
      details: details,
      refusal: details.refusal,
      exact: `${item.action} on ${item.origin} (${item.effect})\n${JSON.stringify(item.arguments, null, 2)}`,
    };
  }

  /**
   * The readable details of the seal: the card title, its quotes, the holders, and the
   * version the call was made against. A refusal comes from the page's own state, not
   * from a rule copied here.
   */
  static reviewDetails(action, args) {
    if (action === "seal_card") {
      const state = App.page.getState();
      if (!state.card) {
        return { refusal: L("확정할 카드가 없습니다. 먼저 카드를 만들어 주세요.", "There is no card to confirm. Build the card first.") };
      }
      if (state.card.sealed) {
        return { refusal: L("이미 확정한 카드입니다.", "This card is already confirmed.") };
      }
      if (Number(args.expectedVersion) !== state.version) {
        return {
          refusal: L(
            `페이지 상태가 바뀌었습니다(지금 version ${state.version}). 다시 읽고 확정해 주세요.`,
            `The page has changed since it was read (now version ${state.version}). Read it again and confirm.`,
          ),
        };
      }
      return isEN()
        ? {
            "Card title": state.card.title,
            Quotes: state.quotes.map((quote) => `${quote.en || quote.ko} — ${quote.docTitleEn || quote.docTitle}`).join(" / "),
            Holders: [...new Set(state.quotes.map((quote) => quote.holderEn || quote.holder))].join(" · "),
            "Rights confirmed": state.rights ? state.rights.verdict : "not confirmed",
            "Dataset fingerprint": (state.corpus.fingerprint || "").slice(0, 24) + "…",
          }
        : {
            "카드 제목": state.card.title,
            "인용": state.quotes.map((quote) => `${quote.ko} — ${quote.docTitle}`).join(" / "),
            "소장처": [...new Set(state.quotes.map((quote) => quote.holder))].join(" · "),
            "권리 확인": state.rights ? state.rights.verdict : "미확인",
            "데이터 지문": (state.corpus.fingerprint || "").slice(0, 24) + "…",
          };
    }
    return {};
  }

  static openDialog(content, resolve) {
    const dialog = document.createElement("dialog");
    dialog.className = "assistant-review";
    dialog.setAttribute("aria-labelledby", "assistant-review-title");
    const heading = document.createElement("h2");
    heading.id = "assistant-review-title";
    heading.textContent = content.title;
    heading.tabIndex = -1;
    heading.autofocus = true;
    const sentence = document.createElement("p");
    sentence.textContent = content.sentence;
    dialog.append(heading, sentence);
    const exact = document.createElement("details");
    const exactLabel = document.createElement("summary");
    exactLabel.textContent = "Technical details";
    const exactText = document.createElement("pre");
    exactText.textContent = content.exact;
    exact.append(exactLabel, exactText);
    const entries = Object.entries(content.details);
    if (entries.length) {
      const list = document.createElement("dl");
      for (const [label, value] of entries) {
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = String(value);
        list.append(term, description);
      }
      dialog.append(list);
    } else {
      exact.open = true;
    }
    const confirmButton = document.createElement("button");
    confirmButton.textContent = content.confirm;
    confirmButton.addEventListener("click", dialog.close.bind(dialog, "confirm"));
    const declineButton = document.createElement("button");
    declineButton.className = "assistant-decline";
    declineButton.textContent = content.decline;
    declineButton.addEventListener("click", dialog.close.bind(dialog, "decline"));
    dialog.addEventListener("close", AssistantMount.finishDialog.bind(null, dialog, resolve));
    dialog.append(exact, confirmButton, declineButton);
    document.body.append(dialog);
    dialog.showModal();
  }

  static finishDialog(dialog, resolve) {
    dialog.remove();
    resolve(dialog.returnValue === "confirm");
  }

  static keepFocusInChat() {
    if (document.activeElement === document.body || document.activeElement === null) {
      document.querySelector("#ns-input")?.focus();
    }
  }
}

if (typeof window !== "undefined") {
  await AssistantMount.start();
}
