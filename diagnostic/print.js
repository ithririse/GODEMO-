/* Printable test sheet and teacher answer key (A4).
   Option order on paper is fixed, so the key letters never change between printouts. */
const Paper = (function () {
  "use strict";

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LETTERS = "abcd";

  /* ---------- deterministic randomness ---------- */
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffled(arr, rand) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------- paper order of the sections ---------- */
  const by = (pred) => ITEMS.filter(pred);
  const SECTIONS = {
    reading: by((i) => i.skill === "reading"),
    grammar: by((i) => i.skill === "language" && i.id[0] === "G"),
    functions: by((i) => i.skill === "language" && i.id[0] === "F"),
    vocab: by((i) => i.skill === "vocab"),
    sentences: by((i) => i.skill === "sentences")
  };
  const ORDERED = [].concat(SECTIONS.reading, SECTIONS.grammar, SECTIONS.functions, SECTIONS.vocab, SECTIONS.sentences);
  const NUMBER = {}; ORDERED.forEach((it, i) => { NUMBER[it.id] = i + 1; });

  /* correct answers are spread evenly over a, b, c, d */
  const mcqs = ORDERED.filter((i) => i.type !== "build");
  const pool = (function () { const r = rng(20261024); let p = []; mcqs.forEach((_, i) => p.push(i % 4)); p = shuffled(p, r); return p; })();
  const ORDER = {};
  mcqs.forEach((it, k) => {
    const r = rng(hash(it.id));
    const wrong = shuffled([1, 2, 3], r);
    const perm = []; let w = 0;
    for (let pos = 0; pos < 4; pos++) perm.push(pos === pool[k] ? 0 : wrong[w++]);
    ORDER[it.id] = perm;
  });
  const TILES = {};
  SECTIONS.sentences.forEach((it) => {
    const r = rng(hash("tiles" + it.id)); let p;
    do { p = shuffled(it.tokens.map((_, i) => i), r); } while (p.every((v, i) => v === i));
    TILES[it.id] = p;
  });

  const order = (it) => ORDER[it.id];
  const number = (it) => NUMBER[it.id];
  const keyLetter = (it) => LETTERS[ORDER[it.id].indexOf(0)];

  /* ---------- small renderers ---------- */
  const gap = (s) => esc(s).replace(/___/g, '<span class="gap"></span>');
  function underline(sentence, word) {
    const i = sentence.toLowerCase().indexOf(word.toLowerCase());
    if (i < 0) return esc(sentence);
    return esc(sentence.slice(0, i)) + "<u>" + esc(sentence.slice(i, i + word.length)) + "</u>" + esc(sentence.slice(i + word.length));
  }
  function mcq(it, stemHtml) {
    const opts = ORDER[it.id].map((oi) => it.o[oi][0]);
    const longest = Math.max.apply(null, opts.map((o) => o.length));
    const cols = longest <= 13 ? "c4" : longest <= 34 ? "c2" : "c1";
    return '<div class="sq"><div class="n">' + number(it) + '</div><div class="qb"><div class="qt">' + stemHtml + '</div><div class="opts ' + cols + '">' +
      opts.map((o, k) => '<span class="o"><i class="L">' + LETTERS[k] + "</i>" + esc(o) + "</span>").join("") + "</div></div></div>";
  }
  function build(it) {
    return '<div class="sq"><div class="n">' + number(it) + '</div><div class="qb"><div class="qt">Put the words in order to make a correct sentence.</div>' +
      '<div class="tiles">' + TILES[it.id].map((i) => "<span>" + esc(it.tokens[i]) + "</span>").join("") + '</div><div class="wline"><em>' + esc(it.final) + "</em></div></div></div>";
  }
  const band = (title, pts, sub) => '<div class="band"><span class="bt">' + title + '</span><span class="bp">' + pts + "</span></div>" + (sub ? '<p class="bsub">' + sub + "</p>" : "");
  const sub = (t, s) => '<h3 class="sub">' + t + (s ? ' <span>' + s + "</span>" : "") + "</h3>";

  function header(meta, title, subtitle) {
    return '<header class="sh-head"><div class="sh-top"><div class="sh-school"><b>' + esc(meta.school) + "</b><span>Teacher: " + esc(meta.teacher) + "</span></div>" +
      '<div class="sh-year">English · 2nd Year Baccalaureate<br>' + esc(meta.year) + "</div></div>" +
      '<h1 class="sh-title">' + title + "</h1><p class=\"sh-sub\">" + subtitle + "</p>" +
      (meta.compact ? "" : '<div class="fields"><div class="f f-name"><label>Student name</label><span class="fill">' + (meta.name ? esc(meta.name) : "") + '</span></div><div class="f"><label>Class</label><span class="fill">' + (meta.cls ? esc(meta.cls) : "") + '</span></div><div class="f"><label>Date</label><span class="fill">' + (meta.date ? esc(meta.date) : "") + '</span></div>' +
      '<div class="score"><label>Score</label><span><i></i>/ 40</span></div></div>') + "</header>";
  }

  /* ---------- the student worksheet ---------- */
  function sheetHtml(meta) {
    let h = '<div class="sheet">' + header(meta, "Diagnostic Test", "Reading · Language · Vocabulary · Writing");
    h += '<div class="how"><div><b>Time</b>About 50 minutes</div><div><b>How to answer</b>Choose ONE answer and circle its letter.</div><div><b>If you do not know</b>Leave it blank. Please do not guess.</div></div>';

    // PART ONE
    h += '<section class="part p1">' + band("PART ONE · READING COMPREHENSION", "15 pts", "Read each short text. Then answer the questions.");
    const texts = {};
    SECTIONS.reading.forEach((it) => { (texts[it.text] = texts[it.text] || []).push(it); });
    Object.keys(texts).forEach((tid, ti) => {
      h += '<div class="block"><div class="txt"><div class="txt-h">Text ' + (ti + 1) + " · " + esc(TEXTS[tid].title) + "</div><p>" + esc(TEXTS[tid].body) + "</p></div>" + texts[tid].map((it) => mcq(it, esc(it.q))).join("") + "</div>";
    });
    h += "</section>";

    // PART TWO
    h += '<section class="part p2">' + band("PART TWO · LANGUAGE", "15 pts", "Circle the letter of the best answer.");
    h += sub("A. Grammar") + '<div class="list">' + SECTIONS.grammar.map((it) => mcq(it, gap(it.q))).join("") + "</div>";
    h += sub("B. Language functions") + '<div class="list">' + SECTIONS.functions.map((it) => mcq(it, gap(it.q))).join("") + "</div>";
    h += '</section><section class="part p3">';
    h += sub("C. Vocabulary", "Choose the meaning of the underlined word.") + '<div class="list">' + SECTIONS.vocab.map((it) => mcq(it, underline(it.ctx, it.word))).join("") + "</div>";
    h += "</section>";
    h += '<section class="part p4">' + sub("D. Sentence building", "Write the correct sentence on the line.") + '<div class="list">' + SECTIONS.sentences.map(build).join("") + "</div></section>";

    // PART THREE
    h += '<section class="part p5">' + band("PART THREE · WRITING", "10 pts", "Write one paragraph. Use your plan.");
    h += '<div class="task"><b>Task.</b> ' + esc(WRITING_PROMPT) + "</div>";
    h += '<div class="plan"><b>Plan <small>(not marked)</small></b><span class="chk"><i></i> I agree</span><span class="chk"><i></i> I disagree</span><div class="pl"><label>Reason 1</label><span></span></div><div class="pl"><label>Reason 2</label><span></span></div></div>';
    let lines = ""; for (let i = 1; i <= 13; i++) lines += '<div class="rl">' + (i === 6 ? "<em>about 60 words</em>" : i === 10 ? "<em>about 90 words</em>" : "") + "</div>";
    h += '<div class="ruled">' + lines + "</div>";
    h += '<div class="check"><b>Before you finish:</b><span class="chk"><i></i> my opinion is clear</span><span class="chk"><i></i> two reasons</span><span class="chk"><i></i> linking words</span><span class="chk"><i></i> capitals and full stops</span></div>';
    h += "</section></div>";
    return h;
  }

  /* ---------- the teacher answer key ---------- */
  const SKILL_LABEL = { reading: "Reading", language: "Grammar", vocab: "Vocabulary", sentences: "Sentences" };
  const LEVEL = { 1: "Basic", 2: "Core", 3: "Challenge" };
  const RUBRIC = [
    ["Task and ideas", "Clear opinion, two or more reasons with an example, 60+ words", "Opinion and two reasons, little support, or 45–59 words", "Opinion or reasons unclear, or under 45 words", "Off topic or very short", "Nothing"],
    ["Organisation", "Opinion first, logical order, 3+ linking words, conclusion", "Clear order, 2 linking words", "Some order, 1 linking word", "A list of ideas", "None"],
    ["Capitals and punctuation", "Correct throughout", "1–2 slips", "Frequent slips", "Most missing", "None"],
    ["Grammar accuracy", "Almost no errors", "Few errors, meaning always clear", "Frequent errors, meaning sometimes unclear", "Errors in most sentences", "Cannot be understood"],
    ["Vocabulary range", "Varied and precise words", "Adequate, some precise words", "Basic and repetitive", "Very limited", "None"]
  ];

  function keyHtml(meta) {
    let h = '<div class="sheet key">' + header(Object.assign({}, meta, { compact: true }), "Answer Key and Marking Guide", "For the teacher · keep this page separate from the students");
    h += '<section class="part">' + band("A. MULTIPLE-CHOICE KEY", "");
    const rows = mcqs.map((it) => '<tr><td>' + number(it) + "</td><td><b>" + keyLetter(it) + "</b></td><td>" + SKILL_LABEL[it.skill] + "</td><td>" + LEVEL[it.level] + "</td></tr>");
    const third = Math.ceil(rows.length / 3);
    h += '<div class="keycols">';
    for (let c = 0; c < 3; c++) h += '<table class="kt"><thead><tr><th>No.</th><th>Key</th><th>Skill</th><th>Level</th></tr></thead><tbody>' + rows.slice(c * third, (c + 1) * third).join("") + "</tbody></table>";
    h += "</div>";
    h += band("B. SENTENCE BUILDING", "Accept any correct word order shown");
    h += '<table class="kt wide"><tbody>' + SECTIONS.sentences.map((it) => "<tr><td>" + number(it) + "</td><td>" + esc(it.ok.join("  /  ")) + "</td><td>" + LEVEL[it.level] + "</td></tr>").join("") + "</tbody></table>";
    h += band("C. WRITING RUBRIC", "Each criterion 0–4 · total 20 = 10 pts");
    h += '<table class="kt rub"><thead><tr><th>Criterion</th><th>4</th><th>3</th><th>2</th><th>1</th><th>0</th></tr></thead><tbody>' + RUBRIC.map((r) => "<tr><td><b>" + r[0] + "</b></td>" + r.slice(1).map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
    h += '<p class="note"><b>Scoring the paper test.</b> Open the app and choose <em>Teacher / Administration → Enter paper answers</em>. Tick each student’s letters, add the writing scores, and the app prints the level, the three focus areas and the answer record. Basic, Core and Challenge questions show where a student’s level stops.</p>';
    h += "</section></div>";
    return h;
  }

  return { sheetHtml, keyHtml, order, number, keyLetter, ORDERED, SECTIONS, LETTERS };
})();
