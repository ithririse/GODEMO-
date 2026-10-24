/* 2BAC English Diagnostic Test – one question at a time, easy to hard.
   Needs items.js (content) and print.js (printable sheet and key). Everything runs in the browser. */
(function () {
  "use strict";

  const STORE_KEY = "diag2bac_results_v2";
  const LEVEL_WEIGHT = { 1: 1.5, 2: 1.2, 3: 1 };          // missing a basic item points to a basic gap
  const SKILLS = ["reading", "language", "sentences", "vocab"];
  const SCALE = { reading: 1, language: 0.78, sentences: 0.78, vocab: 1 }; // 1st Bac grammar tops out at about B1
  const CRITERIA = [
    ["task", "Task and ideas", "w-task"],
    ["org", "Organisation and linking words", "w-org"],
    ["mech", "Capitals and punctuation", "w-mech"],
    ["gram", "Grammar accuracy", "w-gram"],
    ["vocab", "Vocabulary range", "w-vocab"]
  ];
  const PARTS = ["Reading", "Language", "Vocabulary", "Writing"];

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const isRight = (it, a) => it.type === "build" ? (typeof a === "string" && it.ok.some((o) => normSentence(o) === normSentence(a))) : a === 0;
  const orderFor = (r, it) => (r.order && r.order[it.id]) || Paper.order(it);
  const academicYear = (iso) => { const d = new Date(iso), y = d.getFullYear(); return d.getMonth() >= 7 ? y + "/" + (y + 1) : (y - 1) + "/" + y; };
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- storage ---------- */
  function loadResults() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { return []; } }
  function saveResults(list) { try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }

  /* ---------- state ---------- */
  let student = null, answers = {}, plan = { side: "", r1: "", r2: "" }, writing = "";
  let seq = [], pos = 0, startedAt = 0, timerId = null, shuffled = {};
  let currentResult = null, fromTeacher = false, prevScreen = "welcome";

  const SCREENS = ["welcome", "test", "report", "teacher", "sheet", "entry"];
  function show(name) {
    SCREENS.forEach((n) => { $("screen-" + n).hidden = n !== name; });
    window.scrollTo(0, 0);
  }

  /* ---------- the question sequence ---------- */
  function buildSequence() {
    const reading = ITEMS.filter((i) => i.skill === "reading");
    const language = ITEMS.filter((i) => i.skill === "language").map((it, idx) => ({ it, idx }))
      .sort((a, b) => a.it.level - b.it.level || a.idx - b.idx).map((x) => x.it);
    const s = [];
    s.push({ type: "break", part: 1, title: "Part 1 · Reading", text: "You will read 5 very short texts. For each text there are 2 or 3 questions. Take your time and read carefully." });
    reading.forEach((it) => s.push({ type: "item", part: 1, item: it }));
    s.push({ type: "break", part: 2, title: "Part 2 · Language", text: "Now choose the best word or sentence. The first questions are easy and they become harder. If you really do not know, press “I don't know”." });
    const half = Math.ceil(language.length / 2);
    language.forEach((it, i) => {
      if (i === half) s.push({ type: "break", part: 2, title: "Short break", text: "Good work! Breathe for a moment. The next questions are a little harder. Stay calm and do your best." });
      s.push({ type: "item", part: 2, item: it });
    });
    s.push({ type: "break", part: 2, title: "Build the sentences", text: "Now put the words in order to make one correct sentence. Tap the words one by one. Tap a word in your sentence to take it back." });
    ITEMS.filter((i) => i.skill === "sentences").forEach((it) => s.push({ type: "item", part: 2, item: it }));
    s.push({ type: "break", part: 3, title: "Part 3 · Vocabulary", text: "Read each sentence and choose the meaning of the word. Some words are easy and some are difficult. Choose “I don't know” when you are not sure." });
    ITEMS.filter((i) => i.skill === "vocab").forEach((it) => s.push({ type: "item", part: 3, item: it }));
    s.push({ type: "break", part: 4, title: "Part 4 · Writing", text: "Last part. First you will make a very short plan. Then you will write one paragraph. There is no right or wrong opinion." });
    s.push({ type: "plan", part: 4 });
    s.push({ type: "write", part: 4 });
    return s;
  }

  /* ---------- test flow ---------- */
  function startTest(info) {
    student = info; answers = {}; plan = { side: "", r1: "", r2: "" }; writing = ""; shuffled = {}; Object.keys(placedOf).forEach((k) => delete placedOf[k]);
    seq = buildSequence(); pos = 0; startedAt = Date.now();
    $("brand").textContent = info.school + " · " + info.name;
    $("timer").hidden = false; tickTimer(); clearInterval(timerId); timerId = setInterval(tickTimer, 1000);
    show("test"); renderStep();
  }
  function tickTimer() {
    const s = Math.floor((Date.now() - startedAt) / 1000);
    $("timer").textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }
  const itemCount = () => seq.filter((s) => s.type === "item").length;
  const itemNumber = (i) => seq.slice(0, i + 1).filter((s) => s.type === "item").length;

  function renderStep() {
    const step = seq[pos], body = $("testBody"), total = itemCount();
    const done = seq.slice(0, pos).filter((s) => s.type === "item").length;
    $("progressBar").style.width = Math.round((done / total) * 100) + "%";
    $("steps").innerHTML = PARTS.map((name, i) => '<span class="step' + (step.part === i + 1 ? " on" : step.part > i + 1 ? " done" : "") + '">' + name + "</span>").join("");
    const next = $("nextBtn");
    next.disabled = false; next.textContent = "Next →"; $("answeredInfo").textContent = "";

    if (step.type === "break") {
      body.innerHTML = '<div class="card narrow center"><h2>' + esc(step.title) + "</h2><p class=\"lead\">" + esc(step.text) + "</p>" +
        (step.title === "Short break" ? '<div class="breathe" aria-hidden="true"></div><p class="muted">Breathe in … and out …</p>' : "") + "</div>";
      next.textContent = step.title === "Short break" ? "Continue →" : "I am ready →";
    } else if (step.type === "item") {
      renderItem(step.item, body);
      next.disabled = answers[step.item.id] === undefined;
      $("answeredInfo").textContent = "Question " + itemNumber(pos) + " of " + total;
    } else if (step.type === "plan") {
      renderPlan(body); next.disabled = !plan.side;
    } else if (step.type === "write") {
      renderWrite(body); next.textContent = "Finish and see my report";
    }
  }

  const placedOf = {};
  function renderBuild(it, body) {
    if (!shuffled[it.id]) {
      let p; do { p = shuffle(it.tokens.map((_, i) => i)); } while (p.every((v, i) => v === i));
      shuffled[it.id] = p;
    }
    const bank = shuffled[it.id], placed = placedOf[it.id] || (placedOf[it.id] = []);
    const sync = () => {
      if (placed.length === it.tokens.length) answers[it.id] = placed.map((i) => it.tokens[i]).join(" ") + it.final;
      else delete answers[it.id];
      $("nextBtn").disabled = answers[it.id] === undefined;
    };
    const draw = () => {
      const left = bank.filter((i) => placed.indexOf(i) < 0);
      body.innerHTML = '<div class="card"><p class="q">' + esc(it.q) + '</p><p class="muted small">Tap the words in order. Tap a word in your sentence to take it back.</p>' +
        '<div class="sb-line" aria-live="polite">' +
        (placed.length ? placed.map((i) => '<button type="button" class="chip placed" data-un="' + i + '">' + esc(it.tokens[i]) + "</button>").join("") + (placed.length === it.tokens.length ? '<span class="sb-end">' + esc(it.final) + "</span>" : "") : '<span class="sb-empty">Your sentence appears here</span>') +
        '</div><div class="sb-bank">' + left.map((i) => '<button type="button" class="chip" data-w="' + i + '">' + esc(it.tokens[i]) + "</button>").join("") + "</div>" +
        '<div class="sb-actions"><button type="button" class="btn small" id="sbReset">Start again</button><button type="button" class="opt-btn dk' + (answers[it.id] === -1 ? " sel" : "") + '" id="sbDk">I don\'t know</button></div></div>';
      body.querySelectorAll("[data-w]").forEach((b) => b.addEventListener("click", () => { placed.push(parseInt(b.dataset.w, 10)); sync(); draw(); }));
      body.querySelectorAll("[data-un]").forEach((b) => b.addEventListener("click", () => { placed.splice(placed.indexOf(parseInt(b.dataset.un, 10)), 1); sync(); draw(); }));
      $("sbReset").addEventListener("click", () => { placed.length = 0; delete answers[it.id]; $("nextBtn").disabled = true; draw(); });
      $("sbDk").addEventListener("click", () => { placed.length = 0; answers[it.id] = -1; $("nextBtn").disabled = false; draw(); });
    };
    draw();
  }

  function highlightWord(sentence, word) {
    const i = sentence.toLowerCase().indexOf(word.toLowerCase());
    if (i < 0) return esc(sentence);
    return esc(sentence.slice(0, i)) + "<mark>" + esc(sentence.slice(i, i + word.length)) + "</mark>" + esc(sentence.slice(i + word.length));
  }

  function renderItem(it, body) {
    if (it.type === "build") return renderBuild(it, body);
    if (!shuffled[it.id]) shuffled[it.id] = shuffle(it.o.map((_, i) => i));
    const text = it.text ? TEXTS[it.text] : null;
    let h = '<div class="card">';
    if (text) h += '<div class="passage"><div class="passage-title">' + esc(text.title) + "</div><p>" + esc(text.body) + "</p></div>";
    if (it.ctx) h += '<div class="passage"><div class="passage-title">Vocabulary</div><p>' + highlightWord(it.ctx, it.word) + "</p></div>";
    h += '<p class="q">' + esc(it.q).replace(/___/g, "_____") + "</p><div class=\"options\" role=\"radiogroup\">";
    shuffled[it.id].forEach((oi, k) => {
      h += '<button type="button" class="opt-btn' + (answers[it.id] === oi ? " sel" : "") + '" data-oi="' + oi + '"><span class="letter">' + "ABCD"[k] + "</span>" + esc(it.o[oi][0]) + "</button>";
    });
    h += '<button type="button" class="opt-btn dk' + (answers[it.id] === -1 ? " sel" : "") + '" data-oi="-1">I don\'t know</button></div></div>';
    body.innerHTML = h;
    body.querySelectorAll(".opt-btn").forEach((b) => b.addEventListener("click", () => {
      answers[it.id] = parseInt(b.dataset.oi, 10);
      body.querySelectorAll(".opt-btn").forEach((x) => x.classList.toggle("sel", x === b));
      $("nextBtn").disabled = false;
    }));
  }

  function renderPlan(body) {
    body.innerHTML = '<div class="card narrow"><h2>Make a quick plan</h2>' +
      '<p class="q">' + esc(WRITING_PROMPT.split(" Write")[0]) + "</p>" +
      '<p>1. What is your opinion?</p><div class="options two">' +
      '<button type="button" class="opt-btn' + (plan.side === "agree" ? " sel" : "") + '" data-side="agree">I agree</button>' +
      '<button type="button" class="opt-btn' + (plan.side === "disagree" ? " sel" : "") + '" data-side="disagree">I disagree</button></div>' +
      '<p>2. Write two reasons in a few words. <span class="muted">(This plan is not marked.)</span></p>' +
      '<input id="plan1" placeholder="Reason 1" maxlength="80" value="' + esc(plan.r1) + '">' +
      '<input id="plan2" placeholder="Reason 2" maxlength="80" value="' + esc(plan.r2) + '"></div>';
    body.querySelectorAll("[data-side]").forEach((b) => b.addEventListener("click", () => {
      plan.side = b.dataset.side;
      body.querySelectorAll("[data-side]").forEach((x) => x.classList.toggle("sel", x === b));
      $("nextBtn").disabled = false;
    }));
    $("plan1").addEventListener("input", (e) => { plan.r1 = e.target.value; });
    $("plan2").addEventListener("input", (e) => { plan.r2 = e.target.value; });
  }

  function renderWrite(body) {
    const opener = plan.side === "disagree" ? "In my opinion, students should not use their phones in class because …" : "In my opinion, students should be allowed to use their phones in class because …";
    body.innerHTML = '<div class="card"><h2>Write your paragraph</h2>' +
      '<p class="q">' + esc(WRITING_PROMPT) + "</p>" +
      '<div class="hint"><strong>Your plan:</strong> ' + esc(plan.side === "disagree" ? "I disagree" : "I agree") +
      (plan.r1 ? " · " + esc(plan.r1) : "") + (plan.r2 ? " · " + esc(plan.r2) : "") + "</div>" +
      '<div class="chips"><span>' + esc(opener) + "</span><span>First, …</span><span>Second, …</span><span>For example, …</span><span>In conclusion, …</span></div>" +
      '<textarea id="wText" rows="9" maxlength="900" placeholder="Write here…" spellcheck="false" autocapitalize="off" autocorrect="off">' + esc(writing) + "</textarea>" +
      '<div class="counter"><span id="wCount">0 words</span><span class="muted">Target: 60–90 words</span></div></div>';
    const ta = $("wText");
    const upd = () => { writing = ta.value; const n = countWords(writing); $("wCount").textContent = n + " word" + (n === 1 ? "" : "s"); $("wCount").className = n >= 60 && n <= 90 ? "ok" : ""; };
    ta.addEventListener("input", upd); upd(); ta.focus();
  }

  function next() {
    const step = seq[pos];
    if (step.type === "write") {
      if (countWords(writing) < 15 && !confirm("Your paragraph is very short. Finish anyway?")) return;
      return finish();
    }
    pos++; renderStep();
  }

  function finish() {
    clearInterval(timerId); $("timer").hidden = true;
    const r = {
      id: "r" + Date.now() + Math.floor(Math.random() * 1000),
      name: student.name, cls: student.cls, school: student.school,
      date: new Date().toISOString(), minutes: Math.max(1, Math.round((Date.now() - startedAt) / 60000)),
      answers: answers, order: shuffled, plan: plan, writing: writing, wOverride: null, mode: "app"
    };
    const list = loadResults(); list.push(r); r.saved = saveResults(list);
    currentResult = r; fromTeacher = false;
    renderReport(r); show("report");
  }

  /* ---------- writing analysis ---------- */
  function countWords(t) { const m = (t || "").trim().match(/[A-Za-z’']+/g); return m ? m.length : 0; }

  const GRAMMAR_PATTERNS = [
    [/\b(he|she|it) (don't|dont)\b/gi, "After he/she/it use “doesn't”."],
    [/\b(he|she|it|everyone|everybody|nobody) (have|do|are|go|like|think|use|need|want|make|help|affect|waste)\b/gi, "With he/she/it the verb takes -s (has, does, goes, likes …)."],
    [/\b(peoples|childrens|mens|womens|informations|advices|furnitures|homeworks)\b/gi, "Irregular or uncountable noun: people, children, information, advice … (no extra -s)."],
    [/\bmore (better|easier|faster|cheaper|bigger|worse|happier)\b/gi, "Do not use “more” before a short comparative: better, easier …"],
    [/\b(am|is|are) agree\b/gi, "Say “I agree” (no “am”)."],
    [/\b(can|must|should|will|may|might|could|would) to \w+/gi, "After a modal use the base verb without “to”."],
    [/\bmuch (students|people|phones|friends|books|teachers)\b|\bmany (information|homework|advice|money)\b/gi, "Use “many” with plural nouns and “much” with uncountable nouns."],
    [/\b(people|students|children|teachers|phones|friends) (is|was|has|does)\b/gi, "Plural subject: use are/were/have/do."],
    [/\b(don't|doesn't|didn't) (likes|goes|uses|has|helps|wants)\b/gi, "After don't/doesn't/didn't use the base verb."],
    [/\bin my opinion,? i (think|believe)\b/gi, "Use only one: “In my opinion, …” or “I think …”."]
  ];
  const CONNECTORS = ["first", "firstly", "second", "secondly", "third", "moreover", "in addition", "furthermore", "besides", "also", "however", "on the other hand", "for example", "for instance", "because", "since", "as a result", "therefore", "so", "but", "although", "while", "finally"];
  const CONCLUSION = /\b(in conclusion|to conclude|to sum up|all in all|overall|in short)\b/i;
  const OPINION = /\b(in my opinion|i think|i believe|i agree|i disagree|i don'?t think|i do not think|as far as i am concerned|from my point of view|i feel)\b/i;
  const REASON = /\b(because|first(ly)?|second(ly)?|for example|for instance|one reason|another reason|since|as a result|also|moreover)\b/gi;
  const TOPIC = /\b(phone|phones|mobile|class|classroom|school|student|students|learn|learning|teacher|teachers|lesson|lessons|study|education|homework)\b/i;

  function analyseWriting(text) {
    const words = countWords(text), lower = (text || "").toLowerCase(), issues = [];
    const res = { words: words, scores: { task: 0, org: 0, mech: 0, gram: 0, vocab: 0 }, issues: issues, connectors: [], hasConclusion: false, hasOpinion: false };
    if (words < 10) { res.tooShort = true; return res; }

    const lenPts = words >= 60 ? 2 : words >= 35 ? 1 : 0;
    const op = OPINION.test(text); res.hasOpinion = op;
    const reasons = new Set((lower.match(REASON) || []).map((s) => s.trim())).size;
    let task = lenPts + (op ? 1 : 0) + (reasons >= 2 ? 1 : 0);
    if (!TOPIC.test(text)) task = Math.min(task, 1);
    res.scores.task = clamp(task, 0, 4);

    const found = CONNECTORS.filter((c) => new RegExp("\\b" + c + "\\b", "i").test(text));
    res.connectors = found; res.hasConclusion = CONCLUSION.test(text);
    res.scores.org = clamp(Math.min(found.length, 3) + (res.hasConclusion ? 1 : 0), 0, 4);

    const sentences = text.trim().split(/(?<=[.!?])\s+/).filter(Boolean);
    let mech = 4;
    const noCap = sentences.filter((s) => /^[a-z]/.test(s.trim())).length;
    if (noCap) { mech -= Math.min(2, noCap); issues.push({ cat: "mech", msg: noCap + " sentence" + (noCap > 1 ? "s do" : " does") + " not start with a capital letter." }); }
    if (!/[.!?]["”)]?\s*$/.test(text.trim())) { mech -= 1; issues.push({ cat: "mech", msg: "The paragraph does not end with a full stop." }); }
    if (/(^|[^A-Za-z’'])i([^A-Za-z’']|$)/.test(text)) { mech -= 1; issues.push({ cat: "mech", msg: "Write “I” with a capital letter." }); }
    const apos = text.match(/\b(dont|doesnt|cant|wont|isnt|arent|didnt|im|ive)\b/gi) || [];
    if (apos.length) { mech -= 1; issues.push({ cat: "mech", msg: "Apostrophe missing: " + Array.from(new Set(apos.map((a) => a.toLowerCase()))).join(", ") + "." }); }
    res.scores.mech = clamp(mech, 0, 4);

    let errs = 0;
    GRAMMAR_PATTERNS.forEach(([re, msg]) => { const m = text.match(re); if (m) { errs += m.length; issues.push({ cat: "gram", msg: msg, ex: m[0] }); } });
    let gram = errs === 0 ? 4 : errs === 1 ? 3 : errs === 2 ? 2 : errs <= 4 ? 1 : 0;
    if (words < 25) gram = Math.min(gram, 2); else if (words < 40) gram = Math.min(gram, 3);
    res.scores.gram = gram; res.errs = errs;

    const uniq = new Set(lower.match(/[a-z]+/g) || []);
    const longW = Array.from(uniq).filter((w) => w.length >= 7).length;
    let vocab = longW >= 8 ? 4 : longW >= 5 ? 3 : longW >= 3 ? 2 : longW >= 1 ? 1 : 0;
    if (words < 25) vocab = Math.min(vocab, 2);
    res.scores.vocab = vocab; res.longWords = longW;
    return res;
  }

  /* ---------- evaluation ---------- */
  const bandFor = (p) => BANDS.find((b) => p < b.max);
  const masteryFor = (p) => MASTERY.find((b) => p < b.max);

  function evaluate(r) {
    const out = { skills: {}, byTag: {}, wrong: [], unknown: 0 };
    SKILLS.forEach((sk) => {
      const lv = { 1: { R: 0, W: 0, N: 0 }, 2: { R: 0, W: 0, N: 0 }, 3: { R: 0, W: 0, N: 0 } };
      let correct = 0, total = 0;
      ITEMS.filter((i) => i.skill === sk).forEach((it) => {
        const a = r.answers[it.id], L = lv[it.level]; L.N++; total++;
        const t = out.byTag[it.tag] || (out.byTag[it.tag] = { n: 0, miss: 0, loss: 0 });
        t.n++;
        if (isRight(it, a)) { L.R++; correct++; }
        else {
          t.miss++; t.loss += LEVEL_WEIGHT[it.level];
          if (a === undefined || a === -1) out.unknown++;
          else { L.W++; out.wrong.push({ it: it, a: a }); }
        }
      });
      const pen = sk === "sentences" ? 0 : 1 / 3;     // no guessing penalty for built sentences
      const c = (l) => (lv[l].N ? clamp((lv[l].R - lv[l].W * pen) / lv[l].N, 0, 1) : 0);
      const position = c(1) + c(2) + c(3);
      const label = (sk === "language" || sk === "sentences") ? masteryFor(position).name : bandFor(position).name;
      out.skills[sk] = { lv: lv, correct: correct, total: total, position: position, band: label, c: [c(1), c(2), c(3)] };
    });

    const wa = analyseWriting(r.writing);
    const sc = Object.assign({}, wa.scores, r.wOverride || {});
    const wTotal = CRITERIA.reduce((s, c) => s + (sc[c[0]] || 0), 0);
    const wPos = (wTotal / 20) * 3;
    out.writing = { analysis: wa, scores: sc, total: wTotal, position: wPos, band: bandFor(wPos).name, overridden: !!r.wOverride };
    CRITERIA.forEach(([k, , tag]) => {
      if (sc[k] <= 2) out.byTag[tag] = { n: 4, miss: 4 - sc[k], loss: (4 - sc[k]) * 0.9, writing: true, score: sc[k] };
    });

    const R = out.skills.reading, Lg = out.skills.language, Sb = out.skills.sentences, V = out.skills.vocab;
    const langSkills = [Lg, Sb, V], langSk = ["language", "sentences", "vocab"];
    let num = 0, den = 0;
    langSkills.forEach((s, i) => { num += s.position * SCALE[langSk[i]] * s.total; den += s.total; });
    out.langPosition = num / den;
    out.position = 0.375 * R.position + 0.375 * out.langPosition + 0.25 * wPos;
    out.band = bandFor(out.position);
    const lc = Lg.correct + Sb.correct + V.correct, lt = Lg.total + Sb.total + V.total;
    out.est40 = Math.round(((R.correct / R.total) * 15 + (lc / lt) * 15 + (wTotal / 20) * 10) * 2) / 2;
    out.langCorrect = lc; out.langTotal = lt;
    out.irregular = (R.c[0] + Lg.c[0]) / 2 < 0.5 && (R.c[2] + Lg.c[2]) / 2 > 0.45;

    const ranked = Object.keys(out.byTag).filter((t) => out.byTag[t].loss > 0)
      .sort((a, b) => out.byTag[b].loss - out.byTag[a].loss || out.byTag[b].miss / out.byTag[b].n - out.byTag[a].miss / out.byTag[a].n);
    out.focus = ranked.slice(0, 3);
    out.strengths = Object.keys(out.byTag).filter((t) => out.byTag[t].loss === 0 && out.byTag[t].n >= 2 && !out.byTag[t].writing);
    return out;
  }

  /* ---------- report (1 page) ---------- */
  const bar = (v, max) => '<div class="bar"><i style="width:' + Math.round(clamp(v / max, 0, 1) * 100) + '%"></i></div>';

  function renderReport(r, opts) {
    opts = opts || {};
    const ev = evaluate(r);
    const R = ev.skills.reading, L = ev.skills.language, S = ev.skills.sentences, V = ev.skills.vocab, W = ev.writing;
    let h = '<article class="report">';
    h += '<div class="report-head"><div><div class="school">' + esc(r.school) + '</div><div class="kicker">English Diagnostic Test · 2nd Year Baccalaureate · ' + academicYear(r.date) + '</div><h1>Diagnostic Report</h1></div>' +
      '<table class="meta"><tr><th>Student name</th><td>' + esc(r.name) + "</td></tr><tr><th>Class</th><td>" + esc(r.cls) + "</td></tr><tr><th>Teacher</th><td>" + esc(TEACHER_NAME) + "</td></tr>" +
      "<tr><th>Date</th><td>" + fmtDate(r.date) + (r.mode === "paper" ? " · paper test" : " · " + r.minutes + " min") + "</td></tr></table></div>";

    h += '<section class="overall"><div class="band-big"><div class="band-label">Estimated level</div><div class="band-val">' + esc(ev.band.name) + "</div></div>" +
      "<div><p>" + esc(ev.band.desc) + '</p><p class="muted">Indicative score on the 2BAC exam scale: <strong>' + ev.est40 + " / 40</strong>. This is an estimate for planning, not a mark.</p>" +
      (ev.irregular ? '<p class="warn">Note: some basic questions were missed while harder ones were correct. The result may be less reliable (guessing or tiredness). A short follow-up is advised.</p>' : "") +
      "</div></section>";

    h += '<section><h2>Your skills</h2><div class="skills">' +
      skillRow("Reading", R.band, R.position, R.correct + " / " + R.total) +
      skillRow("Grammar", L.band, L.position, L.correct + " / " + L.total) +
      skillRow("Vocabulary", V.band, V.position, V.correct + " / " + V.total) +
      skillRow("Sentences", S.band, S.position, S.correct + " / " + S.total) +
      skillRow("Writing", W.band, W.position, W.total + " / 20" + (W.overridden ? " (teacher)" : "")) + "</div>";
    h += '<table class="ladder"><thead><tr><th>Correct answers</th><th>Basic</th><th>Core</th><th>Challenge</th></tr></thead><tbody>' +
      ladderRow("Reading", R) + ladderRow("Grammar and functions", L) + ladderRow("Vocabulary range", V) + ladderRow("Sentence building", S) + "</tbody></table></section>";

    h += '<section class="focus"><h2>3 things to focus on</h2>';
    const picks = ev.focus.slice();
    picks.forEach((t, i) => {
      const f = FOCUS[t], d = ev.byTag[t];
      const why = d.writing ? "Your writing score for this was " + d.score + " / 4." : "You missed " + d.miss + " of " + d.n + " question" + (d.n > 1 ? "s" : "") + " on this.";
      h += '<div class="focus-card"><div class="num">' + (i + 1) + '</div><div><h3>' + esc(f.title) + '</h3><p class="why">' + esc(why) + "</p><p>" + esc(f.tip) + "</p></div></div>";
    });
    for (let i = picks.length; i < 3; i++) {
      h += '<div class="focus-card good"><div class="num">' + (i + 1) + '</div><div><h3>Keep growing</h3><p>' + esc(FALLBACK_FOCUS[i]) + "</p></div></div>";
    }
    h += "</section>";

    if (ev.strengths.length) {
      h += '<section class="strengths"><h2>Your strengths</h2><p>' + ev.strengths.slice(0, 6).map((t) => '<span class="tag good">' + esc(FOCUS[t].title) + "</span>").join(" ") + "</p></section>";
    }

    const wa = W.analysis;
    h += '<section class="writing-sec"><h2>Your writing</h2>';
    if (wa.tooShort) {
      h += '<p class="warn">Not enough text to judge (' + wa.words + " words). Writing was scored 0.</p>";
    } else {
      h += '<div class="crit">' + CRITERIA.map(([k, label]) => {
        const v = W.scores[k];
        const edit = opts.teacher ? '<input class="wo" type="number" min="0" max="4" step="1" data-k="' + k + '" value="' + v + '">' : "<b>" + v + " / 4</b>";
        return '<div class="crit-row"><span>' + label + "</span>" + bar(v, 4) + edit + "</div>";
      }).join("") + "</div>";
      h += '<p class="muted">' + wa.words + " words · linking words used: " + (wa.connectors.length ? esc(wa.connectors.join(", ")) : "none") + "</p>";
      const tips = [];
      if (wa.words < 60) tips.push("Your paragraph has " + wa.words + " words. Write at least 60 words and give two reasons with examples.");
      if (!wa.hasOpinion) tips.push("State your opinion clearly: “In my opinion, …” or “I believe that …”.");
      if (wa.connectors.length < 3) tips.push("Use more linking words: First, Second, For example, However, Moreover.");
      if (!wa.hasConclusion) tips.push("Finish with a conclusion: “In conclusion, …”.");
      wa.issues.forEach((x) => tips.push(x.msg + (x.ex ? " (you wrote: “" + x.ex + "”)" : "")));
      if (wa.longWords != null && wa.longWords < 3) tips.push("Try more precise words (harmful, distract, improve, important, concentrate).");
      if (tips.length) h += '<ul class="tips">' + tips.map((t, i) => '<li class="' + (i >= 3 ? "tip-x" : "") + '">' + esc(t) + "</li>").join("") + "</ul>";
      else h += "<p>Well done! No common errors were found by the automatic check.</p>";
      h += '<p class="muted small">The writing score comes from an automatic check of length, organisation, punctuation and common grammar errors. The teacher can confirm or change it.</p>';
    }
    h += '<blockquote class="student-text screen-only">' + esc(r.writing).replace(/\n/g, "<br>") + "</blockquote></section>";

    h += '<section class="screen-only"><h2>Your mistakes explained</h2>';
    if (!ev.wrong.length && !ev.unknown) h += "<p>No mistakes in the questions. Excellent!</p>";
    else {
      if (ev.unknown) h += '<p class="muted">You answered “I don\'t know” (or skipped) ' + ev.unknown + " question" + (ev.unknown > 1 ? "s" : "") + ": revise these topics in the focus list.</p>";
      ev.wrong.forEach((w) => {
        const it = w.it;
        if (it.type === "build") {
          h += '<div class="mistake"><div class="m-q">Put the words in order</div><div class="m-a"><span class="bad">Your sentence: ' + esc(w.a) + '</span><span class="good">Correct: ' + esc(it.ok[0]) + '</span></div>' +
            '<div class="m-why">' + esc(it.rule) + ' <span class="tag">' + esc(FOCUS[it.tag].title) + "</span></div></div>";
          return;
        }
        h += '<div class="mistake"><div class="m-q">' + (it.ctx ? esc(it.ctx) + " — " : "") + esc(it.q).replace(/___/g, "____") + "</div>" +
          '<div class="m-a"><span class="bad">Your answer: ' + esc(it.o[w.a][0]) + '</span><span class="good">Correct: ' + esc(it.o[0][0]) + "</span></div>" +
          '<div class="m-why">' + esc(it.o[w.a][1]) + ' <span class="tag">' + esc(FOCUS[it.tag].title) + "</span></div></div>";
      });
    }
    h += "</section>";

    h += '<section class="admin"><h2>For the administration</h2><div class="admin-grid"><div>Teacher comment:<div class="line"></div><div class="line"></div></div><div>Signature / date:<div class="line"></div></div></div>' +
      '<p class="muted small">Levels are approximate estimates based on the CEFR scale and the 2BAC guidelines. Grammar and sentence building are judged against 1st Bac content. Use the results together with classroom observation.</p></section>';
    h += "</article>";

    $("reportBody").innerHTML = h;
    $("recordBody").innerHTML = recordHtml(r, ev);
    $("reportBack").hidden = !fromTeacher;
    setTab("report");
    if (opts.teacher) {
      const save = document.createElement("button");
      save.className = "btn primary no-print"; save.textContent = "Save writing scores";
      save.addEventListener("click", () => {
        const o = {}; document.querySelectorAll(".wo").forEach((i) => { o[i.dataset.k] = clamp(parseInt(i.value, 10) || 0, 0, 4); });
        const list = loadResults(); const rec = list.find((x) => x.id === r.id);
        if (rec) { rec.wOverride = o; saveResults(list); r.wOverride = o; renderReport(r, { teacher: true }); }
      });
      const c = document.querySelector(".crit"); if (c) c.appendChild(save);
    }
  }

  function skillRow(label, band, p, detail) {
    return '<div class="skill"><div class="skill-name">' + label + '</div>' + bar(p, 3) + '<div class="skill-band">' + esc(band) + '</div><div class="skill-detail">' + esc(detail) + "</div></div>";
  }
  function ladderRow(label, s) {
    return "<tr><th>" + label + "</th>" + [1, 2, 3].map((l) => "<td>" + s.lv[l].R + " / " + s.lv[l].N + "</td>").join("") + "</tr>";
  }

  /* ---------- answer record (1 page): what the student answered, with the key ---------- */
  const SECTION_NAME = { reading: "Reading", grammar: "Grammar", functions: "Language functions", vocab: "Vocabulary" };
  function recordHtml(r, ev) {
    const W = ev.writing;
    let rows = "", lastSec = "";
    const sectionOf = (it) => it.skill === "reading" ? "reading" : it.skill === "vocab" ? "vocab" : it.id[0] === "F" ? "functions" : "grammar";
    Paper.ORDERED.filter((it) => it.type !== "build").forEach((it) => {
      const sec = sectionOf(it);
      if (sec !== lastSec) { rows += '<div class="rr rh"><span class="hn">' + SECTION_NAME[sec] + "</span><span>Student</span><span>Key</span><span></span></div>"; lastSec = sec; }
      const ord = orderFor(r, it), a = r.answers[it.id], ok = a === 0;
      const st = a === undefined || a === -1 ? "–" : Paper.LETTERS[ord.indexOf(a)];
      rows += '<div class="rr ' + (ok ? "ok" : "no") + '"><span class="no">' + Paper.number(it) + '</span><span class="lv">' + ["", "Basic", "Core", "Challenge"][it.level] + '</span><span class="st">' + st + '</span><span class="ky">' + Paper.LETTERS[ord.indexOf(0)] + '</span><span class="mk">' + (ok ? "✓" : "✗") + "</span></div>";
    });
    let sb = '<div class="rr rh"><span class="hn">Sentence building</span><span>Student’s sentence</span><span></span><span></span></div>';
    Paper.SECTIONS.sentences.forEach((it) => {
      const a = r.answers[it.id], ok = isRight(it, a);
      sb += '<div class="srow ' + (ok ? "ok" : "no") + '"><span class="no">' + Paper.number(it) + '</span><span class="sa">' + (typeof a === "string" ? esc(a) : "–") + (ok ? "" : '<small>Key: ' + esc(it.ok[0]) + "</small>") + '</span><span class="mk">' + (ok ? "✓" : "✗") + "</span></div>";
    });
    return '<article class="record"><div class="report-head"><div><div class="school">' + esc(r.school) + '</div><div class="kicker">English Diagnostic Test · 2nd Year Baccalaureate · ' + academicYear(r.date) + '</div><h1>Answer Record</h1></div>' +
      '<table class="meta"><tr><th>Student name</th><td>' + esc(r.name) + "</td></tr><tr><th>Class</th><td>" + esc(r.cls) + "</td></tr><tr><th>Teacher</th><td>" + esc(TEACHER_NAME) + "</td></tr><tr><th>Score</th><td>" + ev.est40 + " / 40 (estimate)</td></tr></table></div>" +
      '<div class="rcols">' + rows + "</div>" + '<div class="scols">' + sb + "</div>" +
      '<h2 class="rh2">Writing · ' + W.total + " / 20</h2>" +
      '<div class="rw">' + (r.writing ? esc(r.writing).replace(/\n/g, "<br>") : "<em>No paragraph written.</em>") + "</div>" +
      '<p class="rcrit">' + CRITERIA.map(([k, label]) => label.split(" ")[0] + ": <b>" + W.scores[k] + "/4</b>").join("  ·  ") + "</p>" +
      '<p class="legend">✓ correct · ✗ incorrect or no answer · – no answer. Columns: question number · level · the student’s letter · the key letter (letters follow the order the question was shown).</p></article>';
  }

  function setTab(t) {
    $("screen-report").dataset.tab = t;
    $("tabReport").classList.toggle("on", t === "report");
    $("tabRecord").classList.toggle("on", t === "record");
  }
  function printMode(mode) {
    document.body.classList.add("print-" + mode);
    const done = () => { document.body.classList.remove("print-" + mode); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    window.print();
  }

  /* ---------- printable test sheet and answer key ---------- */
  function sheetMeta() { return { school: SCHOOL_NAME, teacher: TEACHER_NAME, year: academicYear(new Date().toISOString()) }; }
  function openSheet(tab) {
    prevScreen = ["welcome", "teacher"].find((n) => !$("screen-" + n).hidden) || "welcome";
    $("sheetBody").innerHTML = Paper.sheetHtml(sheetMeta());
    $("keyBody").innerHTML = Paper.keyHtml(sheetMeta());
    setSheetTab(tab || "sheet"); show("sheet"); fitSheets();
  }
  function setSheetTab(t) {
    $("screen-sheet").dataset.tab = t;
    $("tabSheet").classList.toggle("on", t === "sheet");
    $("tabKey").classList.toggle("on", t === "key");
    fitSheets();
  }
  function fitSheets() {          // scale the A4 preview down on narrow screens
    const w = Math.min(window.innerWidth - 32, 794);
    document.querySelectorAll(".sheet").forEach((s) => { s.style.zoom = w < 794 ? (w / 794).toFixed(3) : 1; });
  }

  /* ---------- paper answers entry ---------- */
  function openEntry() {
    prevScreen = "teacher";
    let h = '<div class="card"><h2>Enter paper answers</h2><p class="muted">Tick the letter the student circled. Leave blank if there is no answer.</p>' +
      '<div class="row"><label>Student name<input id="e-name" required maxlength="60"></label><label>Class<input id="e-class" required maxlength="20"></label></div>';
    const group = (title, items) => {
      h += "<h3 class=\"eh\">" + title + "</h3>";
      items.forEach((it) => {
        const stem = it.ctx ? it.ctx : it.text ? TEXTS[it.text].title + " · " + it.q : it.q;
        h += '<div class="er"><span class="en">' + Paper.number(it) + '</span><span class="es">' + esc(stem).replace(/___/g, "____") + '</span><span class="eb">';
        if (it.type === "build") {
          h += ["c|Correct", "w|Wrong"].map((o) => { const [v, l] = o.split("|"); return '<label class="pill"><input type="radio" name="e-' + it.id + '" value="' + v + '"><span>' + l + "</span></label>"; }).join("");
        } else {
          Paper.LETTERS.split("").forEach((L, k) => { h += '<label class="pill"><input type="radio" name="e-' + it.id + '" value="' + Paper.order(it)[k] + '"><span>' + L + "</span></label>"; });
        }
        h += '<label class="pill clr"><input type="radio" name="e-' + it.id + '" value="" checked><span>–</span></label></span></div>';
      });
    };
    group("Part One · Reading", Paper.SECTIONS.reading);
    group("Part Two · A. Grammar", Paper.SECTIONS.grammar);
    group("Part Two · B. Language functions", Paper.SECTIONS.functions);
    group("Part Two · C. Vocabulary", Paper.SECTIONS.vocab);
    group("Part Two · D. Sentence building (mark as correct or wrong)", Paper.SECTIONS.sentences);
    h += '<h3 class="eh">Part Three · Writing</h3><label>Type or paste the paragraph (optional, for the automatic check)<textarea id="e-text" rows="6" maxlength="900"></textarea></label>' +
      '<p class="muted small">Teacher scores, 0–4 (optional; if you fill all five they replace the automatic ones):</p><div class="escores">' +
      CRITERIA.map(([k, label]) => '<label>' + label.split(" ")[0] + '<select data-ek="' + k + '"><option value="">–</option>' + [0, 1, 2, 3, 4].map((n) => "<option>" + n + "</option>").join("") + "</select></label>").join("") +
      '</div><div class="toolbar"><button class="btn primary" id="entrySave" type="button">Save and show report</button><button class="btn" id="entryCancel" type="button">Cancel</button></div></div>';
    $("entryBody").innerHTML = h;
    $("entrySave").addEventListener("click", saveEntry);
    $("entryCancel").addEventListener("click", () => { renderTeacher(); show("teacher"); });
    show("entry");
  }
  function saveEntry() {
    const name = $("e-name").value.trim(), cls = $("e-class").value.trim();
    if (!name || !cls) { alert("Please write the student's name and class."); return; }
    const ans = {};
    ITEMS.forEach((it) => {
      const sel = document.querySelector('input[name="e-' + it.id + '"]:checked');
      if (!sel || sel.value === "") return;
      if (it.type === "build") ans[it.id] = sel.value === "c" ? it.ok[0] : "(incorrect)";
      else ans[it.id] = parseInt(sel.value, 10);
    });
    const sc = {}; let filled = 0;
    document.querySelectorAll("[data-ek]").forEach((s) => { if (s.value !== "") { sc[s.dataset.ek] = parseInt(s.value, 10); filled++; } });
    const r = { id: "r" + Date.now() + Math.floor(Math.random() * 1000), name: name, cls: cls, school: SCHOOL_NAME, date: new Date().toISOString(), minutes: 0,
      answers: ans, order: null, plan: {}, writing: $("e-text").value, wOverride: filled === 5 ? sc : null, mode: "paper" };
    const list = loadResults(); list.push(r); saveResults(list);
    currentResult = r; fromTeacher = true; renderReport(r, { teacher: true }); show("report");
  }

  /* ---------- teacher view ---------- */
  function renderTeacher() {
    const all = loadResults();
    const classes = Array.from(new Set(all.map((r) => r.cls))).sort();
    const sel = renderTeacher.sel || "";
    const list = all.filter((r) => !sel || r.cls === sel);
    const evs = list.map((r) => ({ r: r, ev: evaluate(r) }));
    let h = '<article class="report"><div class="report-head"><div><div class="school">' + esc(SCHOOL_NAME) + '</div><div class="kicker">2nd Year Baccalaureate · English Diagnostic Test</div><h1>Class Summary</h1></div>' +
      '<table class="meta"><tr><th>Class</th><td>' + (sel ? esc(sel) : "All classes") + "</td></tr><tr><th>Teacher</th><td>" + esc(TEACHER_NAME) + "</td></tr><tr><th>Students</th><td>" + list.length + "</td></tr><tr><th>Printed</th><td>" + fmtDate(new Date().toISOString()) + "</td></tr></table></div>";
    h += '<div class="no-print filter">Show class: <select id="classSel"><option value="">All</option>' + classes.map((c) => '<option' + (c === sel ? " selected" : "") + ">" + esc(c) + "</option>").join("") + "</select></div>";
    if (!list.length) { h += "<p>No results saved on this device yet.</p></article>"; $("teacherBody").innerHTML = h; bindFilter(); return; }

    const avg = (f) => Math.round((evs.reduce((s, x) => s + f(x.ev), 0) / evs.length) * 10) / 10;
    const pct = (sk) => Math.round(avg((e) => (e.skills[sk].correct / e.skills[sk].total) * 100)) + "%";
    const dist = {}; BANDS.forEach((b) => { dist[b.name] = 0; }); evs.forEach((x) => { dist[x.ev.band.name]++; });
    h += '<section><h2>Class overview</h2><div class="stats">' + stat("Reading", pct("reading")) + stat("Grammar", pct("language")) + stat("Vocabulary", pct("vocab")) + stat("Sentences", pct("sentences")) +
      stat("Writing", avg((e) => e.writing.total) + " / 20") + stat("Est. /40", avg((e) => e.est40)) + "</div>";
    h += '<div class="dist">' + BANDS.map((b) => '<div><div class="dist-bar"><i style="height:' + Math.round((dist[b.name] / list.length) * 100) + '%"></i></div><b>' + dist[b.name] + "</b><span>" + b.name + "</span></div>").join("") + "</div></section>";

    const tagLoss = {}; evs.forEach((x) => x.ev.focus.forEach((t) => { tagLoss[t] = (tagLoss[t] || 0) + 1; }));
    const common = Object.keys(tagLoss).sort((a, b) => tagLoss[b] - tagLoss[a]).slice(0, 5);
    h += '<section><h2>Most common areas to work on</h2><ol>' + common.map((t) => "<li><strong>" + esc(FOCUS[t].title) + "</strong> · " + tagLoss[t] + " of " + list.length + " students</li>").join("") + "</ol></section>";

    h += '<section><h2>Student results</h2><table class="grid"><thead><tr><th>#</th><th>Name</th><th>Class</th><th>Read.</th><th>Gram.</th><th>Vocab.</th><th>Sent.</th><th>Writ.</th><th>Level</th><th>/40</th><th>Focus areas</th><th class="no-print"></th></tr></thead><tbody>' +
      evs.sort((a, b) => a.r.cls.localeCompare(b.r.cls) || a.r.name.localeCompare(b.r.name)).map((x, i) => {
        const e = x.ev, sk = (k) => e.skills[k].correct + "/" + e.skills[k].total;
        return "<tr><td>" + (i + 1) + "</td><td>" + esc(x.r.name) + "</td><td>" + esc(x.r.cls) + "</td><td>" + sk("reading") + "</td><td>" + sk("language") + "</td><td>" + sk("vocab") + "</td><td>" + sk("sentences") +
          "</td><td>" + e.writing.total + "/20</td><td><b>" + esc(e.band.name) + "</b></td><td>" + e.est40 + '</td><td class="small">' + e.focus.map((t) => esc(FOCUS[t].title)).join("; ") +
          '</td><td class="no-print"><button class="btn small" data-view="' + esc(x.r.id) + '">Report</button> <button class="btn small danger" data-del="' + esc(x.r.id) + '">×</button></td></tr>';
      }).join("") + "</tbody></table></section>";
    h += '<p class="muted small">Results are stored in this browser only. Use “Export CSV” to keep a copy.</p></article>';
    $("teacherBody").innerHTML = h;
    bindFilter();
    document.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => {
      const r = loadResults().find((x) => x.id === b.dataset.view);
      currentResult = r; fromTeacher = true; renderReport(r, { teacher: true }); show("report");
    }));
    document.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
      if (!confirm("Delete this student's result?")) return;
      saveResults(loadResults().filter((x) => x.id !== b.dataset.del)); renderTeacher();
    }));
  }
  const stat = (l, v) => '<div class="stat"><b>' + v + "</b><span>" + l + "</span></div>";
  function bindFilter() { const s = $("classSel"); if (s) s.addEventListener("change", () => { renderTeacher.sel = s.value; renderTeacher(); }); }

  function exportCsv() {
    const rows = [["Name", "Class", "School", "Date", "Mode", "Reading correct", "Reading total", "Grammar correct", "Grammar total", "Vocabulary correct", "Vocabulary total", "Sentences correct", "Sentences total", "Writing /20", "Level", "Estimated /40", "Focus 1", "Focus 2", "Focus 3"]];
    loadResults().forEach((r) => {
      const e = evaluate(r), k = e.skills;
      rows.push([r.name, r.cls, r.school || "", r.date.slice(0, 10), r.mode || "app", k.reading.correct, k.reading.total, k.language.correct, k.language.total, k.vocab.correct, k.vocab.total, k.sentences.correct, k.sentences.total, e.writing.total, e.band.name, e.est40]
        .concat([0, 1, 2].map((i) => (e.focus[i] ? FOCUS[e.focus[i]].title : ""))));
    });
    const csv = "﻿" + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "diagnostic-results.csv"; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- eye comfort: colour theme and text size ---------- */
  function applyTheme(t) { document.documentElement.dataset.theme = t; $("theme").value = t; try { localStorage.setItem("diag2bac_theme", t); } catch (e) {} }
  function applySize(px) { px = clamp(px, 15, 23); document.documentElement.style.fontSize = px + "px"; try { localStorage.setItem("diag2bac_size", px); } catch (e) {} return px; }
  let sizePx = 17;
  try {
    const st = localStorage.getItem("diag2bac_theme");
    applyTheme(st || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "soft"));
    sizePx = applySize(parseInt(localStorage.getItem("diag2bac_size"), 10) || 17);
  } catch (e) { applyTheme("soft"); }

  /* ---------- wiring ---------- */
  document.documentElement.style.setProperty("--school", JSON.stringify(SCHOOL_NAME));
  document.documentElement.style.setProperty("--teacher", JSON.stringify("Teacher: " + TEACHER_NAME));
  $("f-school").value = SCHOOL_NAME;
  $("theme").addEventListener("change", (e) => applyTheme(e.target.value));
  $("fontUp").addEventListener("click", () => { sizePx = applySize(sizePx + 2); });
  $("fontDown").addEventListener("click", () => { sizePx = applySize(sizePx - 2); });
  $("startForm").addEventListener("submit", (e) => {
    e.preventDefault();
    startTest({ name: $("f-name").value.trim(), cls: $("f-class").value.trim(), school: $("f-school").value.trim() });
  });
  $("nextBtn").addEventListener("click", next);
  $("printReport").addEventListener("click", () => printMode("report"));
  $("printRecord").addEventListener("click", () => printMode("record"));
  $("printBoth").addEventListener("click", () => printMode("both"));
  $("tabReport").addEventListener("click", () => setTab("report"));
  $("tabRecord").addEventListener("click", () => setTab("record"));
  $("printClass").addEventListener("click", () => printMode("class"));
  $("newStudent").addEventListener("click", () => { $("startForm").reset(); $("f-school").value = SCHOOL_NAME; $("brand").textContent = "2BAC English · Diagnostic Test"; show("welcome"); });
  $("reportBack").addEventListener("click", () => { renderTeacher(); show("teacher"); });
  $("teacherLink").addEventListener("click", () => { if (!$("screen-test").hidden && !confirm("Leave the test? Answers will be lost.")) return; renderTeacher(); show("teacher"); });
  $("teacherClose").addEventListener("click", () => show("welcome"));
  $("exportCsv").addEventListener("click", exportCsv);
  $("clearAll").addEventListener("click", () => { if (confirm("Delete ALL saved results on this device?")) { saveResults([]); renderTeacher(); } });
  $("openSheet").addEventListener("click", () => openSheet("sheet"));
  $("tSheet").addEventListener("click", () => openSheet("sheet"));
  $("tKey").addEventListener("click", () => openSheet("key"));
  $("tEntry").addEventListener("click", openEntry);
  $("tabSheet").addEventListener("click", () => setSheetTab("sheet"));
  $("tabKey").addEventListener("click", () => setSheetTab("key"));
  $("printSheet").addEventListener("click", () => printMode("sheet"));
  $("printKey").addEventListener("click", () => printMode("key"));
  $("sheetBack").addEventListener("click", () => { if (prevScreen === "teacher") renderTeacher(); show(prevScreen); });
  window.addEventListener("resize", () => { if (!$("screen-sheet").hidden) fitSheets(); });
  window.addEventListener("beforeunload", (e) => { if (!$("screen-test").hidden) { e.preventDefault(); e.returnValue = ""; } });

  window.__diag = { evaluate: evaluate, analyseWriting: analyseWriting };
})();
