// The reads this site shares with the agent sites that call its network.
// The bridge frame has no page and no visitor: only the published corpus and the document
// facts are shared, never the visitor's card, quotes or seals. Everything here is data the
// public page already shows, so every read is shared with every site.
class BridgeActions {
  static EVERY_SITE = ["*"];
  static corpus = null;

  static registerActions(actions) {
    actions.register(BridgeActions.stateAction());
    actions.register(BridgeActions.documentAction());
  }

  static async load() {
    if (!BridgeActions.corpus) {
      const response = await fetch(new URL("../data/documents.json", import.meta.url).href);
      BridgeActions.corpus = await response.json();
    }
    return BridgeActions.corpus;
  }

  static stateAction() {
    return {
      name: "get_desk_state",
      description:
        "Read the 7 sample Korean historical documents this desk publishes and the facts of the corpus they come from: source, licence, fingerprint and scale. Changes nothing. Call it before answering which documents exist here.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => {
        const corpus = await BridgeActions.load();
        return {
          corpus: {
            source: corpus.source,
            dataset: corpus.dataset,
            licence: corpus.license,
            fingerprint: corpus.fingerprint,
            scale: corpus.scale,
            sampleCount: corpus.documents.length,
            note: corpus.sampleNote,
          },
          documents: corpus.documents.map((doc) => ({
            id: doc.id,
            title: doc.docName,
            type: doc.type,
            year: doc.year,
            holder: doc.holder,
            holderClass: doc.holderClass,
            region: doc.region,
            lacunaCount: doc.lacunaCount,
            quoteCount: doc.quotes.length,
          })),
        };
      },
    };
  }

  static documentAction() {
    return {
      name: "lookup_document",
      description:
        "Return one sample document's transcription, original text, translation, abstract and its quote lines, with the holder and the review caveat. Everything it returns is a draft before human collation. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: { type: "string", minLength: 4, maxLength: 20, description: "Document id from get_desk_state, such as EP.70#1." },
        },
      },
      execute: async (args) => {
        const corpus = await BridgeActions.load();
        const doc = corpus.documents.find((item) => item.id === args.id);
        if (!doc) {
          return { ok: false, reason: `이 데스크의 표본 7건에 없는 문서입니다: ${args.id}`, field: "id" };
        }
        return {
          ok: true,
          document: {
            id: doc.id,
            title: doc.docName,
            type: doc.type,
            year: doc.year,
            holder: doc.holder,
            holderClass: doc.holderClass,
            region: doc.region,
            people: doc.people,
            reading: doc.reading,
            original: doc.original,
            translation: doc.translation,
            abstract: doc.abstract,
            lacunaCount: doc.lacunaCount,
            review: doc.review,
            quotes: doc.quotes,
            source: corpus.source,
            dataFingerprint: corpus.fingerprint,
          },
        };
      },
    };
  }
}

export { BridgeActions };
export const registerActions = BridgeActions.registerActions;
