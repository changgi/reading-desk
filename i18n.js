/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"1403년 정전(鄭悛) 조사첩(朝謝牒)": "1403 · Certificate of appointment (josa-cheop) for Jeong Jeon",
"1441년 하원(河源) 소지(所志)": "1461 · Petition (soji) by Ha Won",
"MVP 0.3 스펙": "MVP 0.3 spec",
"OpenRouter · Otari · Google AI Studio · OpenAI 호환 엔드포인트를 쓸 수 있습니다. 설정은 이 브라우저에만 저장되고 ⚙ AI 모델 설정에서 지울 수 있습니다.": "It can use OpenRouter, Otari, Google AI Studio or an OpenAI-compatible endpoint. Settings stay in this browser and can be cleared in <strong>⚙ AI model settings</strong>.",
"© 2026 송창기. Open Agentic Web Challenge 2026 출품작. 판 v1.1.0 · 최종 갱신 2026-12-10.": "© 2026 Song Chang-gi. Entry for the Open Agentic Web Challenge 2026. v1.1.0 · last updated 10 December 2026.",
"① 브라우저가 계산합니다": "① The browser computes",
"② 도구는 공개 MCP에서": "② Tools come from a public MCP",
"③ 소장처 조건은 다른 사이트에": "③ Reuse terms live on another site",
"④ 모델은 방문자의 키로": "④ The model runs on the visitor's key",
"□ 는 사진에서 읽히지 않는 글자입니다.": "□ marks a character the photograph does not show.",
"고문서 한 장, 인용 한 줄": "One old document, one line to quote",
"김석필(金錫弼) 문과 홍패(文科紅牌)": "Examination pass for Kim Seok-pil",
"김효로(金孝盧) 입안(立案)－1": "Land deed for Kim Hyo-ro",
"네트워크 reading_desk · 에이전트 3 · 사이트 액션 7 · MCP 4도구": "Network <code>reading_desk</code> · 3 agents · 7 site actions · 4 MCP tools",
"노(奴) 세이(世伊) 소지(所志)": "Petition by Sei, an enslaved person",
"데스크": "Desk",
"데스크로 바로 가기": "Skip to the desk",
"데이터": "Data",
"데이터 지문 sha256:5fe988d21f83fdc0c5d66c947c8a8843c45a8e0285653c587add8396d06dc3ce": "Data fingerprint <code id=\"colophon-fingerprint\">—</code>",
"데이터셋 문서": "Documents",
"데이터셋에서 표본 7건을 실었습니다. 나머지 719건은 에이전트가 MCP로 조회합니다.": "Seven sample documents sit on this desk; the agent reaches the other 719 through MCP.",
"독 데스크 · Reading Desk": "Reading Desk",
"만든 사람": "Made by",
"모든 파일 정적 · 외부 스크립트 0 · 빌드 없음": "All files static · no external scripts · no build",
"문서 고르기": "Choose a document",
"문서 보기": "Document view",
"문서를 골라 줄 수 있고, 판독·번역의 어려운 구절을 풀어 주고, 빈칸 후보의 근거를 비교하고, 인용을 카드로 묶고, 소장처 권리를 확인한 뒤 확정합니다.": "It can choose a document, untangle a hard passage in the reading or translation, compare the evidence behind blank candidates, gather quotes into a card, check the holder's rights and then confirm.",
"바로 판독하기": "Start reading",
"바로가기": "Shortcuts",
"번역": "Translation",
"보내는 메시지와 이 페이지의 문서 데이터는 아래에서 고른 LLM 제공자에게 전송됩니다. 되돌릴 수 없는 확정은 실행 전에 브라우저가 한 번 묻습니다.": "Messages you send and this page's document data go to the LLM provider you pick below. Before an irreversible confirmation the browser asks once more.",
"빈칸 후보 보기": "Show blank candidates",
"빈칸 후보·원문 검색·유형 사전은 archive-tools MCP 서버가 근거(출처·신뢰도)와 함께 돌려줍니다. 페이지가 서버에 직접 묻습니다.": "Blank candidates, text search and the type glossary come back from the <code>archive-tools</code> MCP server with their evidence (source and confidence). The page asks the server itself.",
"소스 코드 (GitHub)": "Source code (GitHub)",
"소장처": "Holders",
"소장처 권리 안내소": "Holding Rights Desk",
"소지 · 경주 옥산 여주이씨 독락당": "petition · Dongnakdang Yeoju Yi clan of Oksan, Gyeongju",
"소지 · 안동 송파 진주하씨 하위지 후손가": "petition · Songsan Jinju Ha clan, descendants of Ha Wi-ji, Andong",
"소지 · 안산 부곡 진주류씨 경성당": "petition · Gyeongseongdang Jinju Ryu clan of Bugok, Ansan",
"송창기 · 국가기록원 기록관리 연구·교육. 기록물 처리 판단을 코드와 근거로 남기는 도구를 만듭니다.": "Song Chang-gi · research and training in records management, National Archives of Korea. Builds tools that keep records decisions in code, with their evidence.",
"에이전트": "Agent",
"에이전트 네트워크는 reading_desk.network.json에 JSON으로 게시되어 있습니다. 다른 사이트는 이 주소를 불러 이 네트워크를 자기 방문자의 브라우저에서 실행할 수 있습니다. — Open Agentic Web MVP Profile 0.3": "The agent network is published as JSON in <code>reading_desk.network.json</code>. Other sites can fetch that address and run this network in their own visitor's browser. <span class=\"muted\">— Open Agentic Web MVP Profile 0.3</span>",
"에이전트는 방문자의 AI 키가 필요합니다. 아래 ⚙ AI 모델 설정에서 넣어 주세요. 키 없이도 문서 읽기와 빈칸 후보 조회는 됩니다.": "The agent needs the visitor's AI key. Add it under ⚙ AI model settings below. Reading a document and asking for blank candidates works without one.",
"예: 1480년 오천 광산김씨 분급 문서": "e.g. 1480 Ocheon land division",
"왼쪽에서 문서를 고르면 판독·원문·번역이 여기에 펼쳐집니다. Pick a document on the left.": "Choose a document on the left and its reading, original text and translation open here.",
"원문": "Original",
"원문 인용": "Quotes",
"이 데스크의 표본": "On this desk",
"이 문서에서 인용할 줄": "Lines to quote from this document",
"이 사이트": "This site",
"이 사이트는 모델 호출 비용을 대지 않습니다. 방문자가 자기 제공자와 키를 정하고, 대화는 그 키로만 나갑니다. 서버에 남는 것은 없습니다.": "This site does not pay for model calls. The visitor chooses a provider and a key, and the conversation travels only on that key. Nothing is kept on a server.",
"이미지도 함께 싣는다": "Include the image",
"이야기": "Story",
"이언적(李彦迪) 처(妻) 박씨(朴氏) 소지(所志)": "Petition by Lady Park, wife of Yi Eon-jeok",
"인용 표기와 이미지 사용 조건은 이 데스크가 정하지 않습니다. 소장처 권리를 게시한 Holding Rights Desk에게 방문자가 허락한 뒤에만 묻습니다.": "This desk does not set the credit line or the image terms. It asks <a id=\"peer-link\" href=\"https://holding-rights.vercel.app/\" rel=\"noreferrer\">the Holding Rights Desk</a> — another origin that publishes the holders' terms — only after the visitor allows it.",
"인용 표기와 이미지 사용 조건은 이 데스크가 정하지 않습니다. 소장처 권리를 게시한 소장처 권리 안내소에게 방문자가 허락한 뒤에만 묻습니다.": "This desk does not set the credit line or the image terms. It asks <a id=\"peer-link\" href=\"https://holding-rights.vercel.app/\" rel=\"noreferrer\">the Holding Rights Desk</a> — another origin that publishes the holders' terms — only after the visitor allows it.",
"인용을 담으면 카드가 만들어집니다. 확정한 카드는 해시로 봉인되어 이 브라우저에 남습니다.": "Add a line and the card takes shape. A confirmed card is sealed with a hash and stays in this browser.",
"읽고, 빈칸을 추정하고,근거를 남겨 확정합니다.": "Read it, infer the blanks,<br>and seal it with the evidence.",
"입안 · 안동 오천 광산김씨 후조당 김부필": "land deed · Hujodang Kim Bu-pil, Gwangsan Kim clan of Ocheon, Andong",
"작동 방식": "How it works",
"작동 방식 보기": "See how it works",
"정전(鄭悛) 조사첩(朝謝牒)": "Certificate of appointment for Jeong Jeon",
"조사첩 · 거창 동계 정온 종가": "certificate of appointment · Donggye Jeong On head house, Geochang",
"지패 · 서귀포 사계 진주강씨": "identity tag · Sagye Jinju Kang clan, Seogwipo",
"지패(紙牌)－1": "Paper identity tag (jipae)",
"출처와 라이선스": "Sources and licence",
"카드 만들기": "Build the card",
"카드 제목": "Card title",
"카드 조립, 인용 검사, 해시 봉인은 이 페이지의 코드가 합니다. 모델은 문장을 돕고, 확정은 코드가 합니다. 키가 없어도 문서 읽기와 빈칸 후보 조회는 됩니다.": "This page's code assembles the card, checks the quotes and seals the hash. The model helps with sentences; the code makes the decision. Reading a document and asking for blank candidates works without a key.",
"판독": "Reading",
"판독 데스크": "Reading Desk",
"판독 데스크 · Reading Desk": "Reading Desk",
"판독 데스크 에이전트": "Reading Desk agent",
"판독 데스크Reading Desk": "Reading Desk<small>판독 데스크</small>",
"판독 데스크는 한국학중앙연구원 한국고문서자료관의 공개 고문서 726건 가운데 한 장을 책상 위에 올려 판독·번역·해제를 나란히 읽고, 인용을 골라 판독 카드로 묶고, 확정할 때마다 해시로 봉인합니다. 빈칸(□) 후보는 공개 MCP 서버가 근거와 신뢰도까지 돌려주고, 소장처의 인용 조건은 다른 사이트의 에이전트에게 확인합니다.": "The desk lays one of the <strong>726</strong> documents published by the Korean Old Document Archive (Academy of Korean Studies) on the table, sets its reading, its original text and its translation side by side, gathers chosen lines into a <strong>reading card</strong>, and seals every confirmation with a hash. A public MCP server returns the blank (□) candidates with their sources and confidence, and the reuse terms of the holding institution are confirmed with an agent on another site.",
"판독 카드": "Reading card",
"하원(河源) 소지(所志)": "Petition by Ha Won",
"한국학중앙연구원 한국고문서자료관 「고문서 한 장」 726건. 판독·번역·해제·이야기 텍스트 CC BY 4.0, 코드 MIT. 고문서 이미지는 소장처 동의가 필요합니다. 표본 7건의 판독·번역은 사람 대조 전 초안입니다.": "726 documents from the Korean Old Document Archive, Academy of Korean Studies. Reading, translation, abstract and story text CC BY 4.0; code MIT. Document images need the holder's consent. The seven sample readings and translations are drafts awaiting human collation.",
"해제": "Abstract",
"홍패 · 부안 우반 부안김씨": "examination pass · Uban Buan Kim clan, Buan",
"확정하고 봉인": "Confirm and seal"
};
  var RULES = [["desk v(\\d+) · 변경 없음", "g", "desk v$1 · no changes"], ["^\\s*빈칸\\s*$", "", "Blanks: "], ["^\\s*곳\\s*$", "", " "], ["□ (\\d+)곳", "g", "□ $1"], ["인용 (\\d+)줄", "g", "$1 quotes"], ["빈칸 □ (\\d+)", "g", "Blanks □ $1"], ["판독 데스크", "g", "Reading Desk"], ["^고문서 한 장을 판독·번역과 나란히 읽고[\\s\\S]*?데스크\\.\\s*", "", "Read one old document beside its reading and translation, compare the blank (□) candidates from a public MCP server, gather quotes into a reading card and seal it with a hash. "]];
  var TITLE_EN = "Reading Desk — read an old Korean document, infer its blanks, seal the evidence";
  var META_EN = {"description": "A browser desk for one old Korean document: read it with its original text and translation, infer the characters missing from the photograph, check a quote, and seal the finished card with a hash. The computing happens in this browser; the model runs on the visitor's key.", "og:site_name": "Reading Desk", "og:title": "Reading Desk — read an old Korean document, infer its blanks, seal the evidence", "og:description": "Read one of 726 old Korean documents with its original text and translation, infer its blanks with cited evidence, gather quotes into a card and seal it with a hash.", "og:image:alt": "Reading Desk — one old document, one line to quote", "og:locale": "en_US"};
  var SITE_CSS = "[data-lang=\"en\"] .lede-en,[data-lang=\"en\"] .empty-en,[data-lang=\"en\"] .brand-name small{display:none}.ls[data-placed=\"float\"],#ls-fixed{left:auto;right:12px;top:8px;bottom:auto}[data-lang=\"en\"] .masthead-in .ls{margin-left:4px}[data-lang=\"en\"] .hero{max-width:960px}[data-lang=\"en\"] h1{font-size:clamp(30px,3.4vw,46px);line-height:1.18;letter-spacing:0}[data-lang=\"en\"] .lede,[data-lang=\"en\"] .how-grid p,[data-lang=\"en\"] .assistant p{word-break:normal;overflow-wrap:break-word}[data-lang=\"en\"] .doc-meta,[data-lang=\"en\"] .dl-holder{letter-spacing:0}[data-lang=\"en\"] .tabs{flex-wrap:wrap;row-gap:0}[data-lang=\"en\"] .tabs button{padding:8px 10px}[data-lang=\"en\"] .lacuna-head p .muted{margin-left:4px}";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 번역 사전(DICT) 정적 문자열만 대입 — lookup() 상수 값
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc(hrefFor())와 정적 태그만 조합한 언어 전환 버튼
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
