/* ==========================================================================
   REPORT · student result screen, printable documents, teacher area.
   ========================================================================== */
const Report = (function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const BY_ID = Engine.BY_ID;
  const BAND_NAMES = BANDS.map((b) => b.name);
  const SKILL_ORDER = ["reading", "language", "vocab", "writing", "paragraph", "listening"];
  const confLabel = { solid: "high", fair: "medium", rough: "low" };

  /* ---------- helpers: show answers and keys ---------- */
  function ansText(it, a) {
    if (Engine.isSkip(a)) return "No answer";
    switch (it.type) {
      case "mc": return it.o[a];
      case "cloze": case "typed": case "wordbank": return String(a);
      case "tap": return a.map((i) => it.tokens[i]).join(", ");
      case "order": return a.map((i) => it.lines[i]).join(" → ");
      case "pairs": return it.pairs.map((p, i) => p[0] + " = " + (a[i] != null ? it.pairs[a[i]][1] : "?")).join("; ");
      default: return "";
    }
  }
  function keyText(it) {
    switch (it.type) {
      case "mc": return it.o[0];
      case "cloze": case "wordbank": return it.ok[0];
      case "tap": return it.targets.map((i) => it.tokens[i]).join(", ");
      case "order": return it.lines.join(" → ");
      case "pairs": return it.pairs.map((p) => p[0] + " = " + p[1]).join("; ");
      case "typed": return "A complete sentence with: " + it.cues.join(", ");
      default: return "";
    }
  }
  const qText = (it) => (it.ctx ? it.ctx + " — " : "") + String(it.q || "").replace(/___/g, "____");

  /* ---------- the level ladder (5 steps with a marker) ---------- */
  function ladder(theta, idx) {
    const pos = Math.max(2, Math.min(98, ((theta + 2) / 4.4) * 100));
    return '<div class="ladder" role="img" aria-label="Estimated level ' + esc(BAND_NAMES[idx]) + '">' +
      '<div class="steps">' + BAND_NAMES.map((n, i) => '<span class="st' + (i === idx ? " here" : "") + (i < idx ? " done" : "") + '">' + esc(n) + "</span>").join("") + '</div><div class="track"><i style="width:' + pos.toFixed(1) + '%"></i><b style="left:' + pos.toFixed(1) + '%"></b></div></div>';
  }
  const bar = (v, max) => '<div class="bar"><i style="width:' + Math.round(Math.max(0, Math.min(1, v / max)) * 100) + '%"></i></div>';
  const skillRow = (k, s) => '<div class="skill b' + s.bandIdx + '"><div class="sname"><span class="sicon">' + SKILLS[k].icon + "</span>" + esc(SKILLS[k].name) + "</div>" + bar(s.bandIdx + 0.5, 5) + '<div class="sband">' + esc(s.band) + "</div></div>";

  function focusCards(A, forPrint) {
    const f = A.focus.slice();
    let h = "";
    f.forEach((x, i) => {
      const F = FOCUS[x.tag];
      const why = x.para ? "Your paragraph needs work here." : "You missed " + Math.round(x.miss * 10) / 10 + " of " + x.n + " task" + (x.n > 1 ? "s" : "") + " you could do.";
      h += '<div class="fcard"><div class="fnum">' + (i + 1) + "</div><div><h3>" + esc(F.title) + '</h3><p class="why">' + esc(why) + "</p><p>" + esc(F.tip) + "</p>" + (forPrint ? "" : '<p class="try"><b>Try this:</b> ' + esc(F.try) + "</p>") + "</div></div>";
    });
    for (let i = f.length; i < 3; i++) h += '<div class="fcard good"><div class="fnum">' + (i + 1) + "</div><div><h3>Keep growing</h3><p>" + esc(FALLBACK[i]) + "</p></div></div>";
    return h;
  }
  const FALLBACK = [
    "Read one short English article every day and write its main idea in one sentence.",
    "Write one paragraph a week on a social topic, then check it with the writing checklist.",
    "Learn five new words each week with their word families (noun, verb, adjective, adverb)."
  ];

  /* ---------- the paragraph feedback block ---------- */
  function paragraphBlock(A, opts) {
    const P = A.paragraph, a = P.analysis;
    if (a.tooShort) return '<p class="warn">Not enough text to judge (' + a.words + " words). The paragraph was scored 0.</p>";
    let h = '<div class="crit">' + RUBRIC.map(([k, label]) => {
      const v = P.scores[k];
      const edit = opts && opts.teacher ? '<select class="wo" data-k="' + k + '">' + [0, 1, 2, 3, 4].map((n) => "<option" + (n === v ? " selected" : "") + ">" + n + "</option>").join("") + "</select>" : "<b>" + v + " / 4</b>";
      return '<div class="crow"><span>' + label + "</span>" + bar(v, 4) + edit + "</div>";
    }).join("") + "</div>";
    h += '<p class="muted">' + a.words + " words · linking words used: " + (a.connectors.length ? esc(a.connectors.join(", ")) : "none") + "</p>";
    const tips = [];
    if (a.words < 60) tips.push("Your paragraph has " + a.words + " words. Write at least 60 words and give two reasons with examples.");
    if (!a.hasOpinion) tips.push("State your opinion clearly: “In my opinion, …” or “I believe that …”.");
    if (a.connectors.length < 3) tips.push("Use more linking words: First, Second, For example, However, Moreover.");
    if (!a.hasConclusion) tips.push("Finish with a conclusion: “In conclusion, …”.");
    a.issues.forEach((x) => tips.push(x.msg + (x.ex ? " (you wrote: “" + x.ex + "”)" : "")));
    if (a.longWords != null && a.longWords < 3) tips.push("Try more precise words (harmful, distract, improve, important, concentrate).");
    h += tips.length ? '<ul class="tips">' + tips.map((t, i) => '<li class="' + (i >= 3 ? "tip-x" : "") + '">' + esc(t) + "</li>").join("") + "</ul>" : "<p>Well done! No common errors were found by the automatic check.</p>";
    return h;
  }

  /* ---------- STUDENT SCREEN ---------- */
  function studentHtml(res, opts) {
    opts = opts || {};
    const A = Engine.analyse(res);
    const msg = A.band.desc;
    let h = '<div class="screen result"><div class="hero b' + A.bandIdx + '"><div class="kicker">' + esc(res.name) + " · " + esc(res.cls) + '</div><div class="label">Estimated English level</div><div class="big">' + esc(A.band.name) + "</div>" +
      '<p class="lead">' + esc(msg) + "</p>" + ladder(A.theta, A.bandIdx) +
      '<p class="muted small-p">Confidence: <b>' + confLabel[A.sureness] + "</b> · likely range " + (A.range[0] === A.range[1] ? esc(A.range[0]) : esc(A.range[0]) + " to " + esc(A.range[1])) + '. This is an estimate, not a mark.</p></div>';

    h += '<section class="card"><h2>Your skills</h2>' + SKILL_ORDER.filter((k) => A.skills[k]).map((k) => skillRow(k, A.skills[k])).join("") + "</section>";
    h += '<section class="card"><h2>3 things to focus on</h2>' + focusCards(A) + "</section>";
    if (A.strengths.length) h += '<section class="card"><h2>Your strengths</h2><p>' + A.strengths.slice(0, 8).map((t) => '<span class="tag good">' + esc(FOCUS[t].title) + "</span>").join(" ") + "</p></section>";
    if (A.bridge.n) h += '<section class="card"><h2>A look ahead to 2nd Bac grammar</h2><p>You answered <b>' + A.bridge.ok + " of " + A.bridge.n + "</b> preview questions correctly (present perfect, passive, conditionals, reported speech). These are new topics in 2nd Bac, so it is normal to find them difficult.</p></section>";
    if (A.self.length) h += '<section class="card"><h2>What you said, and what the test shows</h2>' + A.self.map((x) => '<p class="selfrow"><b>' + esc(SKILLS[x.skill] ? SKILLS[x.skill].name : x.skill) + ":</b> you said “" + esc(x.said) + "” — " + esc(x.note) + ".</p>").join("") + "</section>";
    h += '<section class="card"><h2>Your paragraph</h2>' + paragraphBlock(A, opts) + '<blockquote class="mytext">' + esc((res.para && res.para.text) || "").replace(/\n/g, "<br>") + "</blockquote>" +
      (opts.teacher ? '<button class="btn" id="saveRubric">Save paragraph scores</button>' : '<p class="muted small-p">The paragraph score comes from an automatic check. Your teacher can confirm or change it.</p>') + "</section>";

    h += '<section class="card"><h2>Your answers</h2><details><summary>Show the questions I missed (' + A.wrong.length + ')</summary>' +
      (A.wrong.length ? A.wrong.map((w) => '<div class="miss"><div class="mq">' + esc(qText(w.item)) + '</div><div class="ma"><span class="bad">' + (w.skipped ? "No answer" : "Your answer: " + esc(ansText(w.item, w.answer))) + '</span><span class="good">Correct: ' + esc(keyText(w.item)) + '</span></div><div class="mw">' + esc(w.item.ex) + ' <span class="tag">' + esc(FOCUS[w.item.tag].title) + "</span></div></div>").join("") : "<p>No mistakes. Excellent!</p>") +
      "</details></section>";

    h += '<section class="card sharebox" id="sharebox"><h2>' + (opts.teacher ? "Share and print" : "Send your result to your teacher") + '</h2>' + (opts.teacher ? "" : '<p>Press <b>Send</b>. Your teacher receives your answers and gets this report on their phone or computer.</p>') +
      '<div class="actions"><button class="btn primary" id="shareBtn" disabled>Send to teacher</button><button class="btn" id="copyBtn" disabled>Copy my code</button><a class="btn" id="waBtn" target="_blank" rel="noopener" hidden>WhatsApp</a><button class="btn" id="fileBtn" disabled>Save as file</button></div>' +
      '<textarea id="codeBox" class="codebox" readonly rows="2" placeholder="Preparing your code…"></textarea>' +
      '<div class="actions"><button class="btn" id="printBtn">Print or save as PDF</button>' + (opts.teacher ? '<button class="btn" id="backBtn">← Back to class</button><button class="btn danger" id="delBtn">Delete this result</button>' : '<button class="btn" id="newBtn">New student</button>') + "</div></section></div>";
    return { html: h, A };
  }

  function showStudent(res, opts) {
    opts = opts || {};
    const { html } = studentHtml(res, opts);
    $("view").innerHTML = html; $("bar").hidden = true; $("progress").hidden = true; window.scrollTo(0, 0);
    Engine.encode(res).then((code) => {
      $("codeBox").value = code;
      ["shareBtn", "copyBtn", "fileBtn"].forEach((id) => { $(id).disabled = false; });
      const text = "English diagnostic · " + res.name + " (" + res.cls + ")\n" + code;
      const wa = $("waBtn"); wa.hidden = false; wa.href = "https://wa.me/?text=" + encodeURIComponent(text);
      $("shareBtn").onclick = async () => {
        if (navigator.share) { try { await navigator.share({ title: "English diagnostic", text }); return; } catch (e) { return; } }
        await copy(code); alert("Your code is copied. Paste it in a message to your teacher.");
      };
      $("copyBtn").onclick = async () => { await copy(code); $("copyBtn").textContent = "Copied ✓"; setTimeout(() => { $("copyBtn").textContent = "Copy my code"; }, 1800); };
      $("fileBtn").onclick = () => download("result-" + res.name.replace(/\W+/g, "_") + ".txt", text, "text/plain");
    });
    $("printBtn").onclick = () => printStudent(res);
    if (opts.teacher) {
      $("backBtn").onclick = () => Teacher.show();
      $("delBtn").onclick = () => { if (confirm("Delete this result?")) { Store.removeResult(res.id); Teacher.show(); } };
      $("saveRubric").onclick = () => {
        const o = {}; document.querySelectorAll(".wo").forEach((s) => { o[s.dataset.k] = +s.value; });
        res.wOverride = o; Store.addResult(res); showStudent(res, opts);
      };
    } else $("newBtn").onclick = () => Main.home();
  }
  async function copy(t) { try { await navigator.clipboard.writeText(t); } catch (e) { const ta = $("codeBox"); ta.select(); document.execCommand("copy"); } }
  function download(name, content, type) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([content], { type: type + ";charset=utf-8" })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- PRINTED DOCUMENTS ---------- */
  function docHead(title, res) {
    return '<div class="dhead"><div class="dleft"><div class="dschool">' + esc(CONFIG.school) + '</div><div class="dkick">' + esc(CONFIG.title) + " · " + esc(CONFIG.stream) + "</div><h1>" + esc(title) + "</h1></div>" +
      (res ? '<table class="dmeta"><tr><th>Student name</th><td>' + esc(res.name) + "</td></tr><tr><th>Class</th><td>" + esc(res.cls) + "</td></tr><tr><th>Teacher</th><td>" + esc(CONFIG.teacher) + "</td></tr><tr><th>Academic year</th><td>" + esc(CONFIG.year) + "</td></tr></table>"
        : '<table class="dmeta"><tr><th>Teacher</th><td>' + esc(CONFIG.teacher) + "</td></tr><tr><th>Academic year</th><td>" + esc(CONFIG.year) + "</td></tr></table>") + "</div>";
  }

  function printStudent(res) {
    const A = Engine.analyse(res), P = A.paragraph;
    let rep = '<section class="doc doc-report">' + docHead("Diagnostic Report", res);
    rep += '<div class="dlevel b' + A.bandIdx + '"><div class="dl-big"><span>Estimated level</span><b>' + esc(A.band.name) + '</b></div><div><p>' + esc(A.band.desc) + "</p>" + ladder(A.theta, A.bandIdx) +
      '<p class="muted">Confidence: ' + confLabel[A.sureness] + " · likely range " + (A.range[0] === A.range[1] ? esc(A.range[0]) : esc(A.range[0]) + " to " + esc(A.range[1])) + ". An estimate for planning, not a school mark.</p></div></div>";
    rep += "<h2>Skills</h2>" + SKILL_ORDER.filter((k) => A.skills[k]).map((k) => skillRow(k, A.skills[k])).join("");
    rep += "<h2>3 things to focus on</h2>" + focusCards(A, true);
    if (A.strengths.length) rep += "<h2>Strengths</h2><p>" + A.strengths.slice(0, 6).map((t) => '<span class="tag good">' + esc(FOCUS[t].title) + "</span>").join(" ") + "</p>";
    rep += "<h2>Paragraph</h2>" + (P.analysis.tooShort ? "<p>Not enough text to judge.</p>" : '<div class="crit">' + RUBRIC.map(([k, label]) => '<div class="crow"><span>' + label + "</span>" + bar(P.scores[k], 4) + "<b>" + P.scores[k] + "/4</b></div>").join("") + "</div>");
    rep += '<h2>For the administration</h2><div class="sign"><div>Teacher comment<div class="line"></div></div><div>Signature<div class="line"></div></div></div>';
    rep += '<p class="foot">Levels are estimates on a CEFR-style scale (A2 to B1+), built from author-assigned item difficulties. Grammar items test 1st Bac content. Use with classroom observation.</p></section>';

    let rows = "", last = "", k = 0;
    const skillRank = ["reading", "language", "vocab", "writing", "listening"];
    A.responses.filter((r) => r.item.type !== "yesno").sort((a, b) => skillRank.indexOf(a.item.skill) - skillRank.indexOf(b.item.skill)).forEach((r) => {
      if (r.item.skill !== last) { last = r.item.skill; rows += '<div class="rr rh"><span>' + esc(SKILLS[last] ? SKILLS[last].name : last) + "</span></div>"; }
      const ok = r.score >= 0.99, a = res.answers[r.item.id];
      const stu = Engine.isSkip(a) ? "–" : ansText(r.item, a);
      rows += '<div class="rr ' + (ok ? "ok" : "no") + '"><span class="n">' + (++k) + '</span><span class="lv">L' + r.item.level + '</span><span class="q">' + esc(qText(r.item)) + '</span><span class="st">' + esc(stu) + '</span><span class="ky">' + (ok ? "" : esc(keyText(r.item))) + '</span><span class="mk">' + (ok ? "✓" : r.score > 0 ? "~" : "✗") + "</span></div>";
    });
    const yn = A.responses.filter((r) => r.item.type === "yesno");
    const rec = '<section class="doc doc-record">' + docHead("Answer Record", res) + '<div class="rr rhead"><span class="n">No.</span><span class="lv">Lvl</span><span class="q">Question</span><span class="st">Student</span><span class="ky">Key</span><span class="mk"></span></div><div class="rcols">' + rows + "</div>" +
      (yn.length ? '<p class="foot">Word check: ' + yn.filter((r) => r.known).length + " of " + yn.length + " real words claimed as known.</p>" : "") +
      '<h2>Paragraph · ' + P.total + " / 20</h2><div class=\"pbox\">" + (res.para && res.para.text ? esc(res.para.text).replace(/\n/g, "<br>") : "<em>No paragraph written.</em>") + '</div><p class="foot">✓ correct · ~ partly correct · ✗ incorrect or no answer. L1–L4 = item level (A2 to B1+).</p></section>';
    $("print").innerHTML = rep + rec; printMode("student");
  }

  function printClass(list) {
    const rows = list.map((r) => ({ r, A: Engine.analyse(r) })).sort((a, b) => a.r.cls.localeCompare(b.r.cls) || a.r.name.localeCompare(b.r.name));
    const dist = BAND_NAMES.map((n, i) => rows.filter((x) => x.A.bandIdx === i).length);
    const tagCount = {}; rows.forEach((x) => x.A.focus.forEach((f) => { tagCount[f.tag] = (tagCount[f.tag] || 0) + 1; }));
    const common = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a]).slice(0, 6);
    const stats = Engine.itemStats(list).filter((s) => s.flag);
    let h = '<section class="doc doc-class">' + docHead("Class Diagnostic Report", null);
    h += '<div class="stats">' + BAND_NAMES.map((n, i) => '<div class="b' + i + '"><b>' + dist[i] + "</b><span>" + esc(n) + "</span></div>").join("") + "<div><b>" + rows.length + "</b><span>Students</span></div></div>";
    h += "<h2>Results by student</h2>" + heatTable(rows, true);
    h += "<h2>Most common areas to work on</h2><ol>" + common.map((t) => "<li><b>" + esc(FOCUS[t].title) + "</b> · " + tagCount[t] + " of " + rows.length + " students</li>").join("") + "</ol>";
    if (stats.length) h += "<h2>Items to review</h2><ul>" + stats.slice(0, 8).map((s) => "<li>" + esc(s.id) + " (L" + s.level + ", " + s.n + " students, " + Math.round(s.p * 100) + "% correct): " + esc(s.flag) + "</li>").join("") + "</ul>";
    h += '<h2>For the administration</h2><div class="sign"><div>Remediation plan / comments<div class="line"></div><div class="line"></div></div><div>Signature<div class="line"></div></div></div></section>';
    $("print").innerHTML = h; printMode("class");
  }
  function printMode(mode) {
    document.body.classList.add("print-" + mode);
    const done = () => { document.body.classList.remove("print-" + mode); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done); window.print();
  }

  /* ---------- heat table (teacher + class print) ---------- */
  function heatTable(rows, forPrint) {
    const cell = (s) => s ? '<td class="h b' + s.bandIdx + '">' + esc(s.band) + "</td>" : '<td class="h none">–</td>';
    return '<table class="heat"><thead><tr><th>Name</th><th>Class</th><th>Level</th><th>Read.</th><th>Lang.</th><th>Vocab.</th><th>Writing</th><th>Para.</th><th>List.</th>' + (forPrint ? "" : "<th></th>") + "</tr></thead><tbody>" +
      rows.map(({ r, A }) => "<tr><td>" + esc(r.name) + "</td><td>" + esc(r.cls) + '</td><td class="h b' + A.bandIdx + '"><b>' + esc(A.band.name) + "</b></td>" + cell(A.skills.reading) + cell(A.skills.language) + cell(A.skills.vocab) + cell(A.skills.writing) + cell(A.skills.paragraph) + cell(A.skills.listening) +
        (forPrint ? "" : '<td><button class="btn small" data-open="' + esc(r.id) + '">Open</button></td>') + "</tr>").join("") + "</tbody></table>";
  }

  return { showStudent, studentHtml, printStudent, printClass, heatTable, download, ansText, keyText, qText, esc, BAND_NAMES };
})();

/* ==========================================================================
   TEACHER · class table, import from phones, item analysis, content status, backup
   ========================================================================== */
const Teacher = (function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = Report.esc;
  let tab = "class", filter = "";

  function show(which) {
    if (which) tab = which;
    $("bar").hidden = true; $("progress").hidden = true; $("clock").hidden = true;
    const tabs = [["class", "Class"], ["items", "Items"], ["content", "Content"], ["backup", "Backup"]];
    $("view").innerHTML = '<div class="screen teacher"><div class="ttop"><h1>Teacher</h1><button class="btn small" id="tHome">🔒 Lock and go to students</button></div><div class="tabs">' +
      tabs.map(([k, l]) => '<button class="tab' + (k === tab ? " on" : "") + '" data-t="' + k + '">' + l + "</button>").join("") + '</div><div id="tbody"></div></div>';
    document.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => show(b.dataset.t)));
    $("tHome").addEventListener("click", () => { Auth.lock(); Main.home(); });
    ({ class: classTab, items: itemsTab, content: contentTab, backup: backupTab })[tab]();
    window.scrollTo(0, 0);
  }

  /* ---- class tab ---- */
  function classTab() {
    const all = Store.results(), classes = Array.from(new Set(all.map((r) => r.cls))).sort();
    const list = all.filter((r) => !filter || r.cls === filter);
    const rows = list.map((r) => ({ r, A: Engine.analyse(r) })).sort((a, b) => a.r.cls.localeCompare(b.r.cls) || a.r.name.localeCompare(b.r.name));
    let h = '<div class="card"><h2>Add results from students’ phones</h2><p class="muted">Students press “Send to teacher”. Paste all the messages here (one or many), or choose the files they sent.</p>' +
      '<textarea id="paste" class="codebox" rows="3" placeholder="Paste result codes here (they start with D3z. or D3u.)"></textarea><div class="actions"><button class="btn primary" id="importBtn">Add results</button><label class="btn filebtn">Choose files<input type="file" id="importFile" accept=".txt,.json" multiple hidden></label></div><p id="importMsg" class="muted"></p></div>';
    h += '<div class="card"><div class="rowbar"><h2>Results · ' + list.length + " student" + (list.length === 1 ? "" : "s") + '</h2><select id="clsSel"><option value="">All classes</option>' + classes.map((c) => "<option" + (c === filter ? " selected" : "") + ">" + esc(c) + "</option>").join("") + "</select></div>";
    if (!rows.length) h += "<p>No results saved on this device yet.</p>";
    else {
      const dist = Report.BAND_NAMES.map((n, i) => rows.filter((x) => x.A.bandIdx === i).length);
      h += '<div class="stats">' + Report.BAND_NAMES.map((n, i) => '<div class="b' + i + '"><b>' + dist[i] + "</b><span>" + esc(n) + "</span></div>").join("") + "</div>";
      h += '<div class="scroll">' + Report.heatTable(rows, false) + "</div>";
      const tagCount = {}; rows.forEach((x) => x.A.focus.forEach((f) => { tagCount[f.tag] = (tagCount[f.tag] || 0) + 1; }));
      const common = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a]).slice(0, 5);
      h += "<h3>Most common areas to work on</h3><ol>" + common.map((t) => "<li><b>" + esc(FOCUS[t].title) + "</b> · " + tagCount[t] + " of " + rows.length + "</li>").join("") + "</ol>";
      h += '<div class="actions"><button class="btn primary" id="prClass">Print class report</button><button class="btn" id="csvBtn">Export CSV</button></div>';
    }
    h += "</div>";
    $("tbody").innerHTML = h;
    $("clsSel").addEventListener("change", (e) => { filter = e.target.value; show("class"); });
    $("importBtn").addEventListener("click", async () => importText($("paste").value));
    $("importFile").addEventListener("change", async (e) => { let t = ""; for (const f of e.target.files) t += "\n" + await f.text(); importText(t); });
    document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => Report.showStudent(Store.results().find((x) => x.id === b.dataset.open), { teacher: true })));
    if (rows.length) { $("prClass").addEventListener("click", () => Report.printClass(list)); $("csvBtn").addEventListener("click", () => exportCsv(list)); }
  }
  async function importText(text) {
    const { ok, bad } = await Engine.decodeAll(text);
    ok.forEach((r) => Store.addResult(r));
    $("importMsg").textContent = ok.length ? "Added " + ok.length + " result" + (ok.length > 1 ? "s" : "") + (bad.length ? ", " + bad.length + " code(s) could not be read" : "") + "." : bad.length ? "No code could be read. Copy the whole message." : "No codes found.";
    if (ok.length) setTimeout(() => show("class"), 700);
  }
  function exportCsv(list) {
    const head = ["Name", "Class", "Academic year", "Route", "Level", "Confidence", "Reading", "Grammar", "Vocabulary", "Writing skills", "Paragraph", "Listening", "Paragraph /20", "Focus 1", "Focus 2", "Focus 3"];
    const rows = list.map((r) => { const A = Engine.analyse(r), s = (k) => (A.skills[k] ? A.skills[k].band : "");
      return [r.name, r.cls, CONFIG.year, r.route || "", A.band.name, A.sureness, s("reading"), s("language"), s("vocab"), s("writing"), s("paragraph"), s("listening"), A.paragraph.total].concat([0, 1, 2].map((i) => (A.focus[i] ? FOCUS[A.focus[i].tag].title : ""))); });
    const csv = "﻿" + [head].concat(rows).map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
    Report.download("diagnostic-results.csv", csv, "text/csv");
  }

  /* ---- items tab ---- */
  function itemsTab() {
    const list = Store.results(), st = Engine.itemStats(list);
    let h = '<div class="card"><h2>Item analysis</h2><p class="muted">For each question: how many students saw it, the share who got it right, and whether strong students did better than weak ones. Flags appear once 8 or more students have answered. Use them to improve the test.</p>';
    if (!st.length) h += "<p>No results yet.</p>";
    else h += '<div class="scroll"><table class="heat items"><thead><tr><th>Item</th><th>Level</th><th>Skill area</th><th>Seen by</th><th>% correct</th><th>Discrimination</th><th>Flag</th></tr></thead><tbody>' +
      st.map((s) => "<tr" + (s.flag ? ' class="flag"' : "") + "><td>" + esc(s.id) + "</td><td>L" + s.level + "</td><td>" + esc(FOCUS[s.tag] ? FOCUS[s.tag].title : s.tag) + "</td><td>" + s.n + "</td><td>" + Math.round(s.p * 100) + "%</td><td>" + (s.rpb == null ? "–" : s.rpb.toFixed(2)) + "</td><td>" + esc(s.flag) + "</td></tr>").join("") + "</tbody></table></div>";
    $("tbody").innerHTML = h + "</div>";
  }

  /* ---- content tab ---- */
  function contentTab() {
    const rd = Object.keys(TEXTS).map((k) => "<tr><td>" + k + "</td><td>" + esc(TEXTS[k].title) + "</td><td>" + (TEXTS[k].authentic ? "Authentic" : '<span class="pill warn">Original placeholder</span>') + "</td><td>" + esc(TEXTS[k].source) + "</td></tr>").join("");
    $("tbody").innerHTML = '<div class="card"><h2>Reading passages</h2><p class="muted">The passages below were written for this test. Replace them with authentic pre-2020 material (national exam texts, VOA Learning English, etc.) by editing <code>js/bank.js</code>, or send the files to the developer.</p><div class="scroll"><table class="heat"><thead><tr><th>ID</th><th>Title</th><th>Status</th><th>Source</th></tr></thead><tbody>' + rd + "</tbody></table></div></div>" +
      '<div class="card"><h2>Listening</h2><p><b>' + esc(LISTEN_MEDIA.title) + "</b> · " + esc(LISTEN_MEDIA.length) + " · " + esc(LISTEN_MEDIA.credit) + '</p><ol><li><b>Your own audio (best):</b> save the recording as <code>audio/' + esc(LISTEN_MEDIA.audio) + '.mp3</code> (or .m4a, .ogg, .wav) next to the app. It plays offline.</li><li><b>Otherwise</b> the app shows TED’s official player (needs internet).</li><li>Please watch the talk once and confirm the 4 questions. <a href="' + esc(LISTEN_MEDIA.page) + '" target="_blank" rel="noopener">Open the talk on TED</a>.</li></ol></div>' +
      '<div class="card"><h2>How levels are estimated</h2><p>Every question has an author-assigned CEFR-style difficulty (level 1 to 4 = A2 to B1+). After Stage 1 (12 questions) the test sends the student to a Foundation, Core or Extension set. The level comes from the pattern of right and wrong answers on one scale, with a confidence range. The difficulties are <b>not yet calibrated on student data</b>. The Items tab shows which questions need review as results arrive.</p></div>';
  }

  /* ---- backup tab ---- */
  function backupTab() {
    $("tbody").innerHTML = '<div class="card"><h2>Backup</h2><p class="muted">Results live in this browser only. Save a backup file regularly, and restore it on another device.</p><div class="actions"><button class="btn primary" id="bkSave">Save backup file</button><label class="btn filebtn">Restore from file<input type="file" id="bkFile" accept=".json" hidden></label></div><p id="bkMsg" class="muted"></p></div>' +
      '<div class="card"><h2>Password</h2><p class="muted">' + (Auth.usingDefault() ? "This device uses the <b>default password</b>. Please change it." : "This device uses your own password.") + '</p><label>Current password<input id="pwOld" type="password" autocomplete="current-password"></label><label>New password (at least 6 characters)<input id="pwNew" type="password" autocomplete="new-password"></label><label>New password again<input id="pwNew2" type="password" autocomplete="new-password"></label><div class="actions"><button class="btn primary" id="pwSave">Change password</button>' + (Auth.usingDefault() ? "" : '<button class="btn" id="pwReset">Use the default password again</button>') + '</div><p id="pwMsg2" class="muted"></p><p class="muted small-p">This locks the teacher screens on this device. It is a screen lock, not strong security: keep the teacher device private. To change the default for every device, replace <code>teacherHash</code> in <code>js/bank.js</code>.</p></div>' +
      '<div class="card"><h2>Delete</h2><p class="muted">This removes every saved result on this device.</p><button class="btn danger" id="bkDel">Delete all results</button></div>';
    $("bkSave").addEventListener("click", () => Report.download("diagnostic-backup.json", JSON.stringify({ app: "diag3", results: Store.results() }), "application/json"));
    $("bkFile").addEventListener("change", async (e) => {
      try { const d = JSON.parse(await e.target.files[0].text()); (d.results || []).forEach((r) => Store.addResult(r)); $("bkMsg").textContent = "Restored " + (d.results || []).length + " results."; } catch (err) { $("bkMsg").textContent = "That file could not be read."; }
    });
    $("pwSave").addEventListener("click", () => {
      if ($("pwNew").value !== $("pwNew2").value) { $("pwMsg2").textContent = "The two new passwords are different."; return; }
      const err = Auth.change($("pwOld").value, $("pwNew").value);
      $("pwMsg2").textContent = err || "Password changed on this device.";
      if (!err) setTimeout(() => show("backup"), 900);
    });
    if ($("pwReset")) $("pwReset").addEventListener("click", () => { if (confirm("Go back to the default password on this device?")) { Auth.resetToDefault(); show("backup"); } });
    $("bkDel").addEventListener("click", () => { if (confirm("Delete ALL results on this device?")) { Store.saveResults([]); show("backup"); } });
  }
  return { show };
})();
