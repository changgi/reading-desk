// Registers the desk's operations with the agent runtime.
// The page and the agents call the same functions, so one set of rules decides what
// happens. Nothing here decides an outcome: the card, its checks and the seal digest
// are computed by script.js.
import { App } from "./script.js";

const DOC_IDS = ["EP.09#1", "EP.42#1", "EP.70#1", "EP.62#1", "EP.17#4", "EP.54#1", "EP.79#1"];

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.stateAction());
    actions.register(SiteActions.openAction());
    actions.register(SiteActions.addQuoteAction());
    actions.register(SiteActions.removeQuoteAction());
    actions.register(SiteActions.composeAction());
    actions.register(SiteActions.rightsAction());
    actions.register(SiteActions.sealAction());
  }

  static stateAction() {
    return {
      name: "get_desk_state",
      description:
        "Read the desk: the 7 sample documents and their facts, the open document's reading, original text, translation and abstract, the quotes already on the card, the composed card and its checks, the recorded holder-rights answer, the seals made in this browser, and this page's own rules. Call it before answering anything about a document or the card, and again in each turn that needs current state: the visitor also changes the page by hand.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.state,
    };
  }

  static state() {
    return App.page.getState();
  }

  static openAction() {
    return {
      name: "open_document",
      description:
        "Put one sample document on the desk so its reading, original text and translation are visible, and the visitor can quote it. Call it only when the visitor names a document to work on, or accepts your suggestion. It returns the new state. It does not change quotes already on the card.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: {
            type: "string",
            enum: DOC_IDS,
            description: "Document id shown by website_get_desk_state, such as EP.70#1.",
          },
        },
      },
      execute: (args) => App.page.openDocument(args.id),
    };
  }

  static addQuoteAction() {
    return {
      name: "add_quote",
      description:
        "Add one of the open document's quote lines to the reading card. Call it only when the visitor asks to keep, collect or quote that line. The quote ids come from website_get_desk_state (current.quotes). Returns the new state, or ok false when the line is already on the card or is not in that document.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["quoteId"],
        properties: {
          quoteId: {
            type: "string",
            minLength: 2,
            maxLength: 20,
            description: "Quote id from current.quotes in website_get_desk_state, such as q-70-1.",
          },
          documentId: {
            type: "string",
            enum: DOC_IDS,
            description: "Only when the quote belongs to another sample document than the open one.",
          },
        },
      },
      execute: (args) => App.page.addQuote(args.quoteId, args.documentId),
    };
  }

  static removeQuoteAction() {
    return {
      name: "remove_quote",
      description:
        "Take one quote line off the card. Call it only when the visitor asks to drop it. Returns the new state, or ok false when that line is not on the card.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["quoteId"],
        properties: {
          quoteId: { type: "string", minLength: 2, maxLength: 20, description: "Quote id from the card in website_get_desk_state." },
        },
      },
      execute: (args) => App.page.removeQuote(args.quoteId),
    };
  }

  static composeAction() {
    return {
      name: "compose_card",
      description:
        "Build the reading card from the quotes on it: title, each quote with its document, holder and year, the data fingerprint, the licence and the review caveat. Call it after the visitor accepts a title, and again if the quotes changed. The card text and its checks are written by the page's code, not by you: report them, do not retype them from memory. Returns the new state.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["title"],
        properties: {
          title: {
            type: "string",
            minLength: 1,
            maxLength: 80,
            description: "Card title the visitor agreed to, such as 1480년 오천 광산김씨 분급 문서.",
          },
        },
      },
      execute: (args) => App.page.composeCard(args.title),
    };
  }

  static rightsAction() {
    return {
      name: "record_rights_check",
      description:
        "Record what the holder-rights site answered about this card's holder, so the card can print it. Call it only with an answer you just received from that site's agent, never with your own guess. Returns the new state.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["holder", "verdict", "citation"],
        properties: {
          holder: { type: "string", minLength: 2, maxLength: 120, description: "Holder name exactly as the card shows it." },
          verdict: {
            type: "string",
            enum: ["allowed", "text-only", "consent-needed", "unknown"],
            description: "The answer the rights site gave: what the visitor may reuse.",
          },
          citation: {
            type: "string",
            minLength: 5,
            maxLength: 300,
            description: "The credit line the rights site gave, printed on the card as is.",
          },
          imageUse: {
            type: "boolean",
            description: "True when the visitor wants the card to carry the document image.",
          },
          source: { type: "string", maxLength: 120, description: "Name of the site that answered." },
        },
      },
      execute: (args) => App.page.recordRightsCheck(args),
    };
  }

  static sealAction() {
    return {
      name: "seal_card",
      description:
        "Seal the composed card: the page hashes its text with SHA-256 and chains that hash to the previous seal. This cannot be undone, so call it only when the visitor asks to finalise the card. In the turn you call it, first call website_get_desk_state and wait for its result: it needs the current version. The browser asks the visitor to confirm. Returns the seal record.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["expectedVersion"],
        properties: {
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "The latest version from website_get_desk_state in this turn, or from a card change made after that read.",
          },
        },
      },
      execute: (args) => App.page.sealCard(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
