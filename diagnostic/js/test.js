/* ==========================================================================
   TEST · the student flow: one exercise per screen, Duolingo-style cards,
   no right/wrong feedback while testing, routing after Stage 1.
   ========================================================================== */
const Test = (function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const BY_ID = Engine.BY_ID;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const blank = (s) => esc(s).replace(/___/g, '<span class="blank"></span>');

  let S = null, steps = [], pos = 0, timer = null;
  let mediaState = { mounted: false, shown: false };

  /* ---------- starting and resuming ---------- */
  function newSession(info) {
    return { id: "r" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), v: 3, name: info.name, cls: info.cls, school: info.school,
      start: Date.now(), end: null, minutes: 0, self: {}, route: null, seq: [], answers: {}, order: {}, para: { plan: { side: "", r1: "", r2: "" }, text: "" }, wOverride: null, listen: null, pos: 0 };
  }

  function probeAudio() {
    return new Promise((resolve) => {
      let done = false; const a = new Audio(); a.preload = "metadata";
      const exts = ["mp3", "m4a", "ogg", "wav"]; let i = 0;
      const finish = (ok, src) => { if (!done) { done = true; resolve(ok ? src : null); } };
      const tryNext = () => { if (i >= exts.length) return finish(false); a.src = "audio/" + LISTEN_MEDIA.audio + "." + exts[i++]; a.load(); };
      a.addEventListener("loadedmetadata", () => finish(true, a.src));
      a.addEventListener("error", tryNext);
      setTimeout(() => finish(false), 3000);
      tryNext();
    });
  }
  async function pickListening() {
    const src = await probeAudio();
    if (src) return { mode: "audio", src };
    if (navigator.onLine) return { mode: "embed" };
    return null;
  }

  let listenReady = Promise.resolve();
  function probeInBackground() { listenReady = pickListening().then((m) => { S.listen = m; }).catch(() => { S.listen = null; }); }
  function start(info) {
    S = newSession(info); probeInBackground();            // checks for audio while the student answers the first questions
    pos = 0; buildSteps(); Store.saveSession(S);
    $("clock").hidden = false; runClock(); go(0);
  }
  function resume(saved) {
    S = saved; pos = S.pos || 0; if (S.listen === null && !S.route) probeInBackground();
    buildSteps(); $("clock").hidden = false; runClock(); go(pos);
  }
  function runClock() {
    clearInterval(timer);
    const t = () => { const s = Math.floor((Date.now() - S.start) / 1000); $("clock").textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
    t(); timer = setInterval(t, 1000);
  }

  function buildSteps() {
    steps = [];
    SELF.forEach((s, i) => steps.push({ k: "self", i }));
    steps.push({ k: "brk", id: "s1" });
    STAGE1.forEach((id) => steps.push({ k: "item", id }));
    if (S.route) {
      steps.push({ k: "brk", id: "route" });
      ROUTES[S.route].items.forEach((id) => steps.push({ k: "item", id }));
      if (S.listen) { steps.push({ k: "brk", id: "listen" }); LISTENING.forEach((id) => steps.push({ k: "item", id })); }
      steps.push({ k: "brk", id: "write" }, { k: "plan" }, { k: "para" });
    } else steps.push({ k: "route" });
    S.seq = steps.filter((s) => s.k === "item").map((s) => s.id);
  }

  /* ---------- screen helpers ---------- */
  function totalItems() { const n = steps.filter((s) => s.k !== "brk" && s.k !== "route").length; return S.route ? n : n + 26; }
  function doneItems() { return steps.slice(0, pos).filter((s) => s.k !== "brk" && s.k !== "route").length; }
  function setBar() { $("pbar").style.width = Math.round((doneItems() / totalItems()) * 100) + "%"; }

  function frame(inner, opts) {
    opts = opts || {};
    $("view").innerHTML = '<div class="screen test">' + inner + "</div>";
    const next = $("next"); next.hidden = false; next.disabled = !!opts.disabled; next.textContent = opts.label || "Continue";
    $("skipbar").hidden = !opts.skip;
    $("bar").hidden = false; $("progress").hidden = false; setBar();
    window.scrollTo(0, 0);
  }
  function save() { S.pos = pos; Store.saveSession(S); }

  function go(i) {
    pos = clamp(i, 0, steps.length - 1);
    const st = steps[pos];
    showMedia(st.k === "item" && BY_ID[st.id].listen);
    if (st.k === "self") return renderSelf(st.i);
    if (st.k === "brk") return renderBreak(st.id);
    if (st.k === "item") return renderItem(BY_ID[st.id]);
    if (st.k === "plan") return renderPlan();
    if (st.k === "para") return renderPara();
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  async function next() {
    const st = steps[pos];
    if (st.k === "para") return finish();
    if (!S.route && steps[pos + 1] && steps[pos + 1].k === "route") {   // Stage 1 finished: choose the route
      await listenReady;
      const r = Engine.route(S); S.route = r.route; S.routeTheta = r.theta; buildSteps();
    }
    pos++; save(); go(pos);
  }
  function setAnswer(it, val) { S.answers[it.id] = val; $("next").disabled = false; save(); }
  function clearAnswer(it) { delete S.answers[it.id]; $("next").disabled = true; }

  /* ---------- self-assessment ---------- */
  function renderSelf(i) {
    const s = SELF[i];
    frame('<div class="kicker">About you · ' + (i + 1) + " of " + SELF.length + '</div><div class="bigicon">' + s.icon + '</div><h2 class="prompt">' + esc(s.q) + '</h2><p class="muted">There is no right answer. This is not marked.</p>' +
      '<div class="opts">' + SELF_LEVELS.map((l, k) => '<button class="opt' + (S.self[s.skill] === k + 1 ? " sel" : "") + '" data-v="' + (k + 1) + '"><span class="letter">' + (k + 1) + "</span>" + l + "</button>").join("") + "</div>",
      { disabled: !S.self[s.skill] });
    document.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => {
      S.self[s.skill] = +b.dataset.v; document.querySelectorAll(".opt").forEach((x) => x.classList.toggle("sel", x === b)); $("next").disabled = false; save();
    }));
  }

  /* ---------- breaks ---------- */
  const BREAKS = {
    s1: { icon: "🚀", t: "Let’s start", p: "First, a few short questions. The test then chooses the next questions for you. If you do not know an answer, press “I don’t know”. Please do not guess." },
    route: { icon: "🧭", t: "Good! Next part", p: () => "The questions now match your level (" + ROUTES[S.route].name + "). Take your time." },
    listen: { icon: "🎧", t: "Listening", p: "You will watch or listen to one short talk (about 3 minutes). You can pause and replay it. Then answer 4 questions." },
    write: { icon: "✍️", t: "Last part: writing", p: "First you make a very short plan. Then you write one paragraph. There is no right or wrong opinion." }
  };
  function renderBreak(id) {
    const b = BREAKS[id]; const p = typeof b.p === "function" ? b.p() : b.p;
    frame('<div class="center"><div class="bigicon">' + b.icon + "</div><h2 class=\"prompt\">" + esc(b.t) + '</h2><p class="lead">' + esc(p) + "</p>" + (id === "route" ? '<div class="breathe" aria-hidden="true"></div>' : "") + "</div>", { label: "I’m ready" });
  }

  /* ---------- exercises ---------- */
  function renderItem(it) {
    const draw = ({ mc, cloze, wordbank, tap, order, pairs, typed, yesno })[it.type];
    draw(it);
  }
  const skipBtn = (it, after) => {
    $("skipbar").hidden = false;
    $("skip").onclick = () => { setAnswer(it, -1); if (after) after(); setTimeout(next, 120); };
  };
  const prompt = (it) => '<div class="kicker">' + (SKILLS[it.skill] ? SKILLS[it.skill].icon + " " + SKILLS[it.skill].name : "") + "</div>";

  function passage(it) {
    let h = "";
    if (it.text) h += '<div class="passage"><div class="ptitle">' + esc(TEXTS[it.text].title) + "</div><p>" + esc(TEXTS[it.text].body) + "</p></div>";
    if (it.ctx) {
      const w = it.word, i = w ? it.ctx.toLowerCase().indexOf(w.toLowerCase()) : -1;
      h += '<div class="passage">' + (i >= 0 ? "<p>" + esc(it.ctx.slice(0, i)) + "<mark>" + esc(it.ctx.slice(i, i + w.length)) + "</mark>" + esc(it.ctx.slice(i + w.length)) + "</p>" : '<p class="small-p">' + esc(it.ctx) + "</p>") + "</div>";
    }
    return h;
  }

  function mc(it) {
    if (!S.order[it.id]) S.order[it.id] = shuffle(it.o.map((_, i) => i));
    const ord = S.order[it.id], cur = S.answers[it.id];
    frame(prompt(it) + passage(it) + '<h2 class="prompt">' + blank(it.q) + '</h2><div class="opts">' +
      ord.map((oi, k) => '<button class="opt' + (cur === oi ? " sel" : "") + '" data-i="' + oi + '"><span class="letter">' + "ABCD"[k] + "</span>" + esc(it.o[oi]) + "</button>").join("") + "</div>",
      { disabled: cur === undefined, skip: true });
    document.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll(".opt").forEach((x) => x.classList.toggle("sel", x === b)); setAnswer(it, +b.dataset.i);
    }));
    skipBtn(it);
    if (cur === -1) markSkipped();
  }
  const markSkipped = () => { $("skip").classList.add("on"); };

  function cloze(it) {
    const cur = S.answers[it.id];
    frame(prompt(it) + '<h2 class="prompt">' + blank(it.q) + '</h2><input id="typed" class="typed" type="text" inputmode="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Type the missing word(s)" maxlength="40" value="' + (typeof cur === "string" ? esc(cur) : "") + '">',
      { disabled: !(typeof cur === "string" && cur.trim()), skip: true });
    const inp = $("typed"); inp.addEventListener("input", () => { const v = inp.value.trim(); if (v) setAnswer(it, v); else clearAnswer(it); });
    skipBtn(it);
  }

  function wordbank(it) {
    if (!S.order[it.id]) { let p; do { p = shuffle(it.tokens.map((_, i) => i)); } while (p.every((v, i) => v === i)); S.order[it.id] = p; }
    const bankOrd = S.order[it.id]; let placed = Array.isArray(S._wb && S._wb[it.id]) ? S._wb[it.id] : [];
    S._wb = S._wb || {}; S._wb[it.id] = placed;
    const sync = () => { if (placed.length === it.tokens.length) setAnswer(it, placed.map((i) => it.tokens[i]).join(" ") + it.final); else clearAnswer(it); };
    const draw = () => {
      const left = bankOrd.filter((i) => placed.indexOf(i) < 0);
      $("view").querySelector(".screen").innerHTML = prompt(it) + '<h2 class="prompt">' + esc(it.q) + '</h2><p class="muted small-p">Tap the words in order. Tap a word in your sentence to take it back.</p>' +
        '<div class="wline" aria-live="polite">' + (placed.length ? placed.map((i) => '<button class="tile on" data-un="' + i + '">' + esc(it.tokens[i]) + "</button>").join("") + (placed.length === it.tokens.length ? '<span class="final">' + esc(it.final) + "</span>" : "") : '<span class="ph">Your sentence</span>') +
        '</div><div class="bank">' + left.map((i) => '<button class="tile" data-w="' + i + '">' + esc(it.tokens[i]) + "</button>").join("") + '</div><button class="ghost" id="again">Start again</button>';
      document.querySelectorAll("[data-w]").forEach((b) => b.addEventListener("click", () => { placed.push(+b.dataset.w); sync(); draw(); }));
      document.querySelectorAll("[data-un]").forEach((b) => b.addEventListener("click", () => { placed.splice(placed.indexOf(+b.dataset.un), 1); sync(); draw(); }));
      $("again").addEventListener("click", () => { placed.length = 0; sync(); draw(); });
    };
    frame("", { disabled: S.answers[it.id] === undefined || S.answers[it.id] === -1, skip: true });
    draw(); skipBtn(it, () => { placed.length = 0; });
  }

  function tap(it) {
    const sel = new Set(Array.isArray(S.answers[it.id]) ? S.answers[it.id] : []);
    frame(prompt(it) + '<h2 class="prompt">' + esc(it.q) + '</h2><div class="tokens">' + it.tokens.map((t, i) => '<button class="tok' + (sel.has(i) ? " on" : "") + '" data-i="' + i + '">' + esc(t) + "</button>").join("") + "</div>",
      { disabled: !sel.size, skip: true });
    document.querySelectorAll(".tok").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.i; if (sel.has(i)) sel.delete(i); else sel.add(i); b.classList.toggle("on", sel.has(i));
      if (sel.size) setAnswer(it, Array.from(sel).sort((a, b) => a - b)); else clearAnswer(it);
    }));
    skipBtn(it);
  }

  function order(it) {
    if (!S.order[it.id]) { let p; do { p = shuffle(it.lines.map((_, i) => i)); } while (p.every((v, i) => v === i)); S.order[it.id] = p; }
    const disp = S.order[it.id]; S._ord = S._ord || {}; const chosen = (S._ord[it.id] = Array.isArray(S._ord[it.id]) ? S._ord[it.id] : []);
    const draw = () => {
      $("view").querySelector(".screen").innerHTML = prompt(it) + '<h2 class="prompt">' + esc(it.q) + '</h2><p class="muted small-p">Tap the sentences in the order you want. Tap again to remove.</p><div class="lines">' +
        disp.map((li) => { const n = chosen.indexOf(li); return '<button class="line' + (n >= 0 ? " on" : "") + '" data-i="' + li + '"><span class="num">' + (n >= 0 ? n + 1 : "") + "</span>" + esc(it.lines[li]) + "</button>"; }).join("") + '</div><button class="ghost" id="again">Start again</button>';
      document.querySelectorAll(".line").forEach((b) => b.addEventListener("click", () => {
        const i = +b.dataset.i, n = chosen.indexOf(i); if (n >= 0) chosen.splice(n, 1); else chosen.push(i);
        if (chosen.length === it.lines.length) setAnswer(it, chosen.slice()); else clearAnswer(it); draw();
      }));
      $("again").addEventListener("click", () => { chosen.length = 0; clearAnswer(it); draw(); });
    };
    frame("", { disabled: !(Array.isArray(S.answers[it.id])), skip: true }); draw(); skipBtn(it, () => { chosen.length = 0; });
  }

  function pairs(it) {
    if (!S.order[it.id]) S.order[it.id] = shuffle(it.pairs.map((_, i) => i));
    const right = S.order[it.id]; const m = Array.isArray(S.answers[it.id]) ? S.answers[it.id].slice() : it.pairs.map(() => null); let pick = null;
    const draw = () => {
      $("view").querySelector(".screen").innerHTML = prompt(it) + '<h2 class="prompt">' + esc(it.q) + '</h2><p class="muted small-p">Tap a word, then tap its meaning.</p><div class="pairs"><div class="pcol">' +
        it.pairs.map((p, i) => '<button class="pw' + (pick === i ? " pick" : "") + (m[i] !== null ? " m" + i : "") + '" data-l="' + i + '">' + esc(p[0]) + "</button>").join("") + '</div><div class="pcol">' +
        right.map((ri) => { const li = m.indexOf(ri); return '<button class="pm' + (li >= 0 ? " m" + li : "") + '" data-r="' + ri + '">' + esc(it.pairs[ri][1]) + "</button>"; }).join("") + '</div></div><button class="ghost" id="again">Start again</button>';
      document.querySelectorAll(".pw").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.l; if (m[i] !== null) { m[i] = null; pick = null; } else pick = i; update(); }));
      document.querySelectorAll(".pm").forEach((b) => b.addEventListener("click", () => {
        const ri = +b.dataset.r; const li = m.indexOf(ri);
        if (li >= 0) { m[li] = null; } else if (pick !== null) { m[pick] = ri; pick = null; }
        update();
      }));
      $("again").addEventListener("click", () => { m.fill(null); pick = null; update(); });
    };
    const update = () => { if (m.every((v) => v !== null)) setAnswer(it, m.slice()); else clearAnswer(it); draw(); };
    frame("", { disabled: !Array.isArray(S.answers[it.id]), skip: true }); draw(); skipBtn(it);
  }

  function typed(it) {
    const cur = S.answers[it.id];
    frame(prompt(it) + (it.emoji ? '<div class="bigicon">' + it.emoji + "</div>" : "") + '<h2 class="prompt">' + esc(it.q) + '</h2><div class="cues">' + it.cues.map((c) => "<span>" + esc(c) + "</span>").join("") + '</div>' +
      '<textarea id="typed" class="typed area" rows="3" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="200" placeholder="Write your sentence here">' + (typeof cur === "string" ? esc(cur) : "") + "</textarea>",
      { disabled: !(typeof cur === "string" && cur.trim().length > 2), skip: true });
    const inp = $("typed"); inp.addEventListener("input", () => { const v = inp.value.trim(); if (v.length > 2) setAnswer(it, inp.value); else clearAnswer(it); });
    skipBtn(it);
  }

  function yesno(it) {
    const cur = Array.isArray(S.answers[it.id]) ? S.answers[it.id] : it.words.map(() => false);
    S.answers[it.id] = cur;
    frame(prompt(it) + '<h2 class="prompt">Which words do you know?</h2><p class="muted small-p">' + esc(it.q) + '</p><div class="words">' + it.words.map((w, i) => '<button class="word' + (cur[i] ? " on" : "") + '" data-i="' + i + '"><span class="tick">✓</span>' + esc(w.w) + "</button>").join("") + "</div>",
      { disabled: false, skip: false });
    document.querySelectorAll(".word").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.i; cur[i] = !cur[i]; b.classList.toggle("on", cur[i]); S.answers[it.id] = cur; save(); }));
  }

  /* ---------- listening media (stays mounted while questions change) ---------- */
  function showMedia(on) {
    const box = $("media");
    if (!on) {
      if (mediaState.shown) { const a = box.querySelector("audio"); if (a) a.pause(); const f = box.querySelector("iframe"); if (f) f.src = "about:blank"; }
      box.hidden = true; mediaState.shown = false; return;
    }
    box.hidden = false;
    if (S.listen && S.listen.mode === "audio") {
      if (!box.querySelector("audio")) box.innerHTML = '<div class="mtitle">🎧 Listen to the talk, then answer. You can play it again.</div><audio controls preload="auto" src="' + esc(S.listen.src) + '"></audio><div class="mcredit">' + esc(LISTEN_MEDIA.credit) + "</div>";
    } else if (!box.querySelector("iframe") || box.querySelector("iframe").src === "about:blank" || box.querySelector("iframe").src === "") {
      box.innerHTML = '<div class="mtitle">▶ Watch the talk (' + esc(LISTEN_MEDIA.length) + "), then answer. You can pause and replay it.</div>" +
        '<div class="video"><iframe src="' + esc(LISTEN_MEDIA.embed) + '" title="' + esc(LISTEN_MEDIA.title) + '" allow="autoplay; fullscreen; encrypted-media" allowfullscreen loading="lazy"></iframe></div>' +
        '<div class="mcredit">' + esc(LISTEN_MEDIA.title) + " · " + esc(LISTEN_MEDIA.credit) + ' · <a href="' + esc(LISTEN_MEDIA.page) + '" target="_blank" rel="noopener">open on TED</a></div>';
    }
    mediaState.shown = true;
  }

  /* ---------- writing ---------- */
  function renderPlan() {
    const p = S.para.plan;
    frame('<div class="kicker">✍️ Writing</div><h2 class="prompt">Make a quick plan</h2><p class="task">' + esc(WRITING_PROMPT.split(" Write")[0]) + '</p><p><strong>1.</strong> What is your opinion?</p><div class="opts two">' +
      '<button class="opt' + (p.side === "agree" ? " sel" : "") + '" data-s="agree">I agree</button><button class="opt' + (p.side === "disagree" ? " sel" : "") + '" data-s="disagree">I disagree</button></div>' +
      '<p><strong>2.</strong> Two reasons, in a few words. <span class="muted">(Not marked.)</span></p><input id="r1" class="typed" placeholder="Reason 1" maxlength="80" value="' + esc(p.r1) + '"><input id="r2" class="typed" placeholder="Reason 2" maxlength="80" value="' + esc(p.r2) + '">', { disabled: !p.side });
    document.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { p.side = b.dataset.s; document.querySelectorAll("[data-s]").forEach((x) => x.classList.toggle("sel", x === b)); $("next").disabled = false; save(); }));
    $("r1").addEventListener("input", (e) => { p.r1 = e.target.value; save(); }); $("r2").addEventListener("input", (e) => { p.r2 = e.target.value; save(); });
  }
  function renderPara() {
    const p = S.para.plan, [lo, hi] = CONFIG.paragraphWords;
    const opener = p.side === "disagree" ? "In my opinion, students should not use their phones in class because …" : "In my opinion, students should be allowed to use their phones in class because …";
    frame('<div class="kicker">✍️ Writing</div><h2 class="prompt">Write your paragraph</h2><p class="task">' + esc(WRITING_PROMPT) + '</p><div class="chips"><span>' + esc(opener) + "</span><span>First, …</span><span>Second, …</span><span>For example, …</span><span>In conclusion, …</span></div>" +
      '<textarea id="para" class="typed area big" rows="9" maxlength="900" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Write here…">' + esc(S.para.text) + '</textarea><div class="counter"><span id="wc">0 words</span><span class="muted">Target: ' + lo + "–" + hi + " words</span></div>", { label: "Finish" });
    const ta = $("para"), wc = $("wc");
    const upd = () => { S.para.text = ta.value; const n = Engine.countWords(ta.value); wc.textContent = n + " word" + (n === 1 ? "" : "s"); wc.className = n >= lo && n <= hi ? "ok" : ""; save(); };
    ta.addEventListener("input", upd); upd();
  }

  /* ---------- finishing ---------- */
  function finish() {
    if (Engine.countWords(S.para.text) < 15 && !confirm("Your paragraph is very short. Finish anyway?")) return;
    clearInterval(timer); showMedia(false); $("clock").hidden = true;
    S.end = Date.now(); S.minutes = Math.max(1, Math.round((S.end - S.start) / 60000));
    const result = JSON.parse(JSON.stringify(S)); delete result._wb; delete result._ord; delete result.pos;
    Store.addResult(result); Store.clearSession();
    $("bar").hidden = true; $("progress").hidden = true;
    Report.showStudent(result, { fresh: true });
  }

  function leave() {
    if (!confirm("Leave the test? Your answers are saved, and you can continue later on this device.")) return false;
    clearInterval(timer); showMedia(false); $("clock").hidden = true; $("bar").hidden = true; $("progress").hidden = true; return true;
  }

  document.addEventListener("DOMContentLoaded", () => { $("next").addEventListener("click", next); });
  return { start, resume, leave, current: () => S, peek: () => steps[pos] };
})();
