/* ==========================================================================
   ENGINE · scoring, routing, level estimate, focus areas, item analysis, share codes.
   Level estimate = maximum-likelihood ability (θ) on one scale, from item difficulties that the
   authors assigned from CEFR targets (levels 1–4). These are NOT calibrated on student data:
   the report always says "estimated" and shows how sure the estimate is.
   ========================================================================== */
const Engine = (function () {
  "use strict";

  const B = { 1: -1.1, 2: -0.3, 3: 0.5, 4: 1.4 };        // item difficulty by level
  const CUTS = [-1.0, -0.15, 0.65, 1.55];              // θ needed for A2, A2+, B1, B1+
  const SLOPE = 1.2;
  const BY_ID = {}; ITEMS.forEach((it) => { BY_ID[it.id] = it; });
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  const norm = (s) => String(s == null ? "" : s).toLowerCase().replace(/[.,?!;:“”"’']/g, "").replace(/\s+/g, " ").trim();
  const isSkip = (a) => a === undefined || a === null || a === -1;

  /* ---------- scoring one answer: returns a fraction 0..1 ---------- */
  function typedScore(it, text) {
    const t = String(text || "").trim();
    if (!t) return 0;
    const words = (t.match(/[A-Za-z’']+/g) || []).length;
    let s = 0;
    if (/^[A-Z“"]/.test(t)) s += 0.2;
    if (/[.!?]["”]?$/.test(t)) s += 0.2;
    if (words >= (it.min || 5)) s += 0.2;
    const lower = t.toLowerCase();
    const used = it.cues.filter((c) => new RegExp("\\b" + c.slice(0, Math.max(3, c.length - 1)) + "\\w*", "i").test(lower)).length;
    s += 0.3 * (used / it.cues.length);
    let bonus = 0.1;
    if (it.comma) { if (/^although[^,]{3,},/i.test(t) || /,\s*although/i.test(t) || /\w\s+although\s/i.test(t)) bonus = 0.1; else bonus = 0; }
    GRAMMAR_PATTERNS.forEach(([re]) => { re.lastIndex = 0; if (re.test(t)) bonus = 0; });
    return clamp(s + bonus, 0, 1);
  }

  function scoreAnswer(it, a) {
    if (isSkip(a)) return 0;
    switch (it.type) {
      case "mc": return a === 0 ? 1 : 0;
      case "cloze": return it.ok.some((o) => norm(o) === norm(a)) ? 1 : 0;
      case "wordbank": return typeof a === "string" && it.ok.some((o) => norm(o) === norm(a)) ? 1 : 0;
      case "tap": {
        const S = new Set(a), T = new Set(it.targets);
        let hits = 0, fa = 0; S.forEach((x) => { if (T.has(x)) hits++; else fa++; });
        return clamp((hits - 0.5 * fa) / T.size, 0, 1);
      }
      case "order": {
        if (!Array.isArray(a) || a.length !== it.lines.length) return 0;
        let ok = 0; for (let i = 0; i < a.length - 1; i++) if (a[i + 1] === a[i] + 1) ok++;
        return a.every((v, i) => v === i) ? 1 : ok / (a.length - 1) * 0.6;
      }
      case "pairs": return Array.isArray(a) ? a.filter((v, i) => v === i).length / it.pairs.length : 0;
      case "typed": return typedScore(it, a);
      default: return 0;
    }
  }
  const guessOf = (it) => ({ mc: 1 / (it.o ? it.o.length : 3), wordbank: 0.03, cloze: 0.02, tap: 0.04, order: 0.05, pairs: 0.1, typed: 0 })[it.type] || 0;

  /* ---------- flatten answers into responses (yes/no pages give one response per word) ---------- */
  function responses(session, only) {
    const out = [];
    let fake = 0, fakeYes = 0;
    (only || session.seq).forEach((id) => {
      const it = BY_ID[id]; if (!it || it.type !== "yesno") return;
      const a = session.answers[id]; if (!Array.isArray(a)) return;
      it.words.forEach((w, i) => { if (w.fake) { fake++; if (a[i]) fakeYes++; } });
    });
    const f = fake ? fakeYes / fake : 0;
    const credit = clamp(1 - 1.3 * f, 0, 1);
    (only || session.seq).forEach((id) => {
      const it = BY_ID[id]; if (!it) return;
      const a = session.answers[id];
      if (it.type === "yesno") {
        if (!Array.isArray(a)) return;
        it.words.forEach((w, i) => { if (!w.fake) out.push({ id: id + ":" + w.w, item: it, tag: "v-word", skill: "vocab", level: w.level, score: a[i] ? credit : 0, c: 0, skipped: false, word: w.w, known: !!a[i] }); });
        return;
      }
      const skipped = isSkip(a);
      if (a === undefined) return;                    // never reached
      out.push({ id, item: it, tag: it.tag, skill: it.skill, level: it.level, score: scoreAnswer(it, a), c: skipped ? 0 : guessOf(it), skipped, bridge: !!it.bridge });
    });
    return out;
  }

  /* ---------- ability estimate ---------- */
  function estimate(rs) {
    if (!rs.length) return { theta: 0, se: 9, n: 0 };
    let best = -9, bt = 0;
    for (let t = -3.5; t <= 3.5001; t += 0.05) {
      let ll = -0.5 * (t / 1.5) * (t / 1.5);           // weak prior N(0, 1.5)
      rs.forEach((r) => {
        const p = r.c + (1 - r.c) / (1 + Math.exp(-SLOPE * (t - B[r.level])));
        const pp = clamp(p, 1e-4, 1 - 1e-4);
        ll += r.score * Math.log(pp) + (1 - r.score) * Math.log(1 - pp);
      });
      if (ll > best) { best = ll; bt = t; }
    }
    let info = 1 / (1.5 * 1.5);
    rs.forEach((r) => {
      const l = 1 / (1 + Math.exp(-SLOPE * (bt - B[r.level])));
      const p = r.c + (1 - r.c) * l, dp = (1 - r.c) * SLOPE * l * (1 - l);
      info += dp * dp / Math.max(1e-4, p * (1 - p));
    });
    return { theta: bt, se: 1 / Math.sqrt(info), n: rs.length };
  }
  const bandIndex = (theta) => CUTS.filter((c) => theta >= c).length;       // 0 = Below A2 … 4 = B1+
  const bandName = (theta) => BANDS[bandIndex(theta)].name;
  const sureness = (se) => (se < 0.42 ? "solid" : se < 0.62 ? "fair" : "rough");

  /* ---------- routing after Stage 1 ---------- */
  function route(session) {
    const e = estimate(responses(session, STAGE1));
    const r = e.theta < -0.45 ? "F" : e.theta > 0.55 ? "X" : "C";
    return { route: r, theta: e.theta };
  }

  /* ---------- paragraph (writing) ---------- */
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
  const countWords = (t) => { const m = (t || "").trim().match(/[A-Za-z’']+/g); return m ? m.length : 0; };

  function analyseParagraph(text) {
    const words = countWords(text), lower = (text || "").toLowerCase(), issues = [];
    const res = { words, scores: { task: 0, org: 0, mech: 0, gram: 0, vocab: 0 }, issues, connectors: [], hasConclusion: false, hasOpinion: false };
    if (words < 10) { res.tooShort = true; return res; }
    const lenPts = words >= 60 ? 2 : words >= 35 ? 1 : 0;
    res.hasOpinion = OPINION.test(text);
    const reasons = new Set((lower.match(REASON) || []).map((s) => s.trim())).size;
    let task = lenPts + (res.hasOpinion ? 1 : 0) + (reasons >= 2 ? 1 : 0);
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
    GRAMMAR_PATTERNS.forEach(([re, msg]) => { const m = text.match(re); if (m) { errs += m.length; issues.push({ cat: "gram", msg, ex: m[0] }); } });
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
  const paragraphTheta = (total) => -2.2 + (total / 20) * 3.9;

  /* ---------- the full analysis of one finished session ---------- */
  function analyse(session) {
    const rs = responses(session);
    const out = { responses: rs, skills: {}, route: session.route };
    ["reading", "language", "vocab", "writing", "listening"].forEach((sk) => {
      const part = rs.filter((r) => r.skill === sk);
      if (!part.length || (sk === "listening" && part.every((r) => r.skipped && false))) return;
      const e = estimate(part);
      out.skills[sk] = { theta: e.theta, se: e.se, n: e.n, band: bandName(e.theta), bandIdx: bandIndex(e.theta),
        correct: part.reduce((s, r) => s + r.score, 0), total: part.length };
    });
    const para = analyseParagraph((session.para && session.para.text) || "");
    const sc = Object.assign({}, para.scores, session.wOverride || {});
    const total = RUBRIC.reduce((s, c) => s + (sc[c[0]] || 0), 0);
    const pt = paragraphTheta(total);
    out.paragraph = { analysis: para, scores: sc, total, theta: pt, se: 0.6, band: bandName(pt), bandIdx: bandIndex(pt), overridden: !!session.wOverride };
    out.skills.paragraph = { theta: pt, se: 0.6, n: 1, band: out.paragraph.band, bandIdx: out.paragraph.bandIdx, correct: total, total: 20 };

    let num = 0, den = 0, v = 0;
    Object.keys(out.skills).forEach((k) => { const w = SKILLS[k].weight; num += w * out.skills[k].theta; den += w; v += w * w * out.skills[k].se * out.skills[k].se; });
    out.theta = num / den; out.se = Math.sqrt(v) / den;
    out.bandIdx = bandIndex(out.theta); out.band = BANDS[out.bandIdx]; out.sureness = sureness(out.se);
    out.range = [BANDS[bandIndex(out.theta - out.se)].name, BANDS[bandIndex(out.theta + out.se)].name];

    /* focus areas: items you could reasonably do, that you missed (easier misses count more) */
    const theta = out.theta, tagLoss = {}, tagN = {}, tagMiss = {};
    rs.forEach((r) => {
      if (r.tag === "v-word") return;
      tagN[r.tag] = (tagN[r.tag] || 0) + 1;
      const miss = 1 - r.score;
      if (miss <= 0.05) return;
      if (B[r.level] > theta + 0.9) return;                              // too hard to count
      tagLoss[r.tag] = (tagLoss[r.tag] || 0) + miss * (1 + Math.max(0, theta - B[r.level]));
      tagMiss[r.tag] = (tagMiss[r.tag] || 0) + miss;
    });
    RUBRIC.forEach(([k, , tag]) => { if (sc[k] <= 2 && !para.tooShort) { tagLoss[tag] = (4 - sc[k]) * 0.9; tagMiss[tag] = 4 - sc[k]; tagN[tag] = 4; } });
    if (para.tooShort) { tagLoss["p-task"] = 3; tagMiss["p-task"] = 3; tagN["p-task"] = 4; }
    const ranked = Object.keys(tagLoss).filter((t) => tagMiss[t] >= 0.5).sort((a, b) => tagLoss[b] - tagLoss[a]);
    out.focus = ranked.slice(0, 3).map((t) => ({ tag: t, miss: tagMiss[t], n: tagN[t], para: /^p-/.test(t) }));
    out.strengths = Object.keys(tagN).filter((t) => tagN[t] >= 2 && !tagMiss[t] && !/^p-/.test(t));

    const bridge = rs.filter((r) => r.bridge);
    out.bridge = { n: bridge.length, ok: bridge.filter((r) => r.score >= 0.9).length };

    out.wrong = rs.filter((r) => r.item.type !== "yesno" && r.score < 0.99 && r.tag !== "v-word").map((r) => ({ item: r.item, answer: session.answers[r.item.id], skipped: r.skipped, score: r.score }));
    out.minutes = session.minutes;
    out.self = SELF.map((s) => {
      const val = session.self && session.self[s.skill]; if (!val) return null;
      const selfTheta = [-1.2, -0.3, 0.6, 1.5][val - 1];
      const real = s.skill === "writing" ? (out.skills.writing.theta + out.skills.paragraph.theta) / 2 : out.skills[s.skill] ? out.skills[s.skill].theta : null;
      if (real == null) return null;
      const diff = selfTheta - real;
      return { skill: s.skill, said: SELF_LEVELS[val - 1], diff, note: diff > 1.0 ? "higher than the test shows" : diff < -1.0 ? "lower than the test shows" : "close to the test" };
    }).filter(Boolean);
    return out;
  }

  /* ---------- class item analysis ---------- */
  function itemStats(sessions) {
    const rows = {};
    const per = sessions.map((s) => { const rs = responses(s).filter((r) => r.tag !== "v-word"); const tot = rs.reduce((a, r) => a + r.score, 0); return { s, rs, tot, n: rs.length }; });
    per.forEach(({ s, rs, tot, n }) => rs.forEach((r) => {
      const row = rows[r.id] || (rows[r.id] = { id: r.id, item: r.item, xs: [], ys: [], choice: {} });
      row.xs.push(r.score); row.ys.push(n > 1 ? (tot - r.score) / (n - 1) : 0);
      if (r.item.type === "mc") { const a = s.answers[r.id]; const k = isSkip(a) ? "skip" : String(a); row.choice[k] = (row.choice[k] || 0) + 1; }
    }));
    return Object.values(rows).map((r) => {
      const n = r.xs.length, p = r.xs.reduce((a, b) => a + b, 0) / n;
      let rpb = null;
      if (n >= 8) {
        const my = r.ys.reduce((a, b) => a + b, 0) / n;
        let sxy = 0, sxx = 0, syy = 0;
        r.xs.forEach((x, i) => { sxy += (x - p) * (r.ys[i] - my); sxx += (x - p) * (x - p); syy += (r.ys[i] - my) * (r.ys[i] - my); });
        rpb = sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null;
      }
      let flag = "";
      if (n >= 8) { if (p < 0.2) flag = "very hard"; else if (p > 0.95) flag = "very easy"; else if (rpb !== null && rpb < 0.1) flag = "review: weak students do as well as strong ones"; }
      return { id: r.id, level: r.item.level, tag: r.item.tag, n, p, rpb, flag, choice: r.choice, q: r.item.q };
    }).sort((a, b) => (b.flag ? 1 : 0) - (a.flag ? 1 : 0) || a.id.localeCompare(b.id));
  }

  /* ---------- share codes (copy / WhatsApp / file) ---------- */
  const b64u = (bytes) => { let s = ""; bytes.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64u = (t) => { t = t.replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; const s = atob(t); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  async function pipe(bytes, stream) {
    const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
    return new Uint8Array(await out.arrayBuffer());
  }
  async function encode(result) {
    const keep = { id: result.id, v: 3, n: result.name, c: result.cls, s: result.school, t: result.start, e: result.end, m: result.minutes, f: result.self, r: result.route, q: result.seq, a: result.answers, o: result.order, p: result.para, w: result.wOverride };
    const bytes = new TextEncoder().encode(JSON.stringify(keep));
    if (typeof CompressionStream !== "undefined") { try { return "D3z." + b64u(await pipe(bytes, new CompressionStream("gzip"))); } catch (e) { /* fall through */ } }
    return "D3u." + b64u(bytes);
  }
  async function decode(code) {
    const tag = code.slice(0, 4); const body = code.slice(4);
    let bytes = unb64u(body);
    if (tag === "D3z.") bytes = await pipe(bytes, new DecompressionStream("gzip"));
    const k = JSON.parse(new TextDecoder().decode(bytes));
    return { id: k.id, v: 3, name: k.n, cls: k.c, school: k.s, start: k.t, end: k.e, minutes: k.m, self: k.f, route: k.r, seq: k.q, answers: k.a, order: k.o, para: k.p, wOverride: k.w || null, imported: true };
  }
  async function decodeAll(text) {
    const found = (text.match(/D3[zu]\.[A-Za-z0-9_-]+/g) || []);
    const out = [], bad = [];
    for (const c of found) { try { out.push(await decode(c)); } catch (e) { bad.push(c.slice(0, 12)); } }
    return { ok: out, bad };
  }

  return { BY_ID, B, CUTS, norm, isSkip, scoreAnswer, responses, estimate, bandIndex, bandName, sureness, route, analyse, analyseParagraph, countWords, itemStats, encode, decodeAll, GRAMMAR_PATTERNS };
})();
