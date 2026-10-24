/* Boot: home screen, resume, theme and text size, top bar, service worker. */
const Main = (function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function home() {
    $("bar").hidden = true; $("progress").hidden = true; $("clock").hidden = true; $("media").hidden = true; $("exit").hidden = true;
    const saved = Store.session();
    $("view").innerHTML = '<div class="screen welcome"><div class="welcome-hero"><div class="bigicon">🗣️</div><h1>Find your English level</h1><p class="lead">About 40 minutes. One short exercise at a time.</p></div>' +
      (saved ? '<div class="card resume"><h2>Welcome back, ' + esc(saved.name) + '</h2><p>You stopped at question ' + (saved.seq ? Math.min(saved.seq.length, Math.max(1, (saved.pos || 0))) : 1) + '. Do you want to continue?</p><div class="actions"><button class="btn primary" id="resumeBtn">Continue</button><button class="btn" id="dropBtn">Start again</button></div></div>' : "") +
      '<div class="card"><ul class="ticks"><li>Read, tap, listen and write: short exercises.</li><li>There is <b>no mark</b>. You get your level and 3 things to work on.</li><li>If you do not know an answer, press <b>I don’t know</b>. Please do not guess.</li><li>Work alone. For the listening part, headphones help.</li></ul>' +
      '<form id="startForm" autocomplete="off"><label>Your full name<input id="fName" required maxlength="60" placeholder="First name and family name" autocomplete="name"></label><label>Your class<input id="fClass" required maxlength="20" placeholder="Example: 2BAC SVT 3"></label><button class="cta wide" type="submit">Start</button></form></div>' +
      '<p class="schoolline">' + esc(CONFIG.school) + " · " + esc(CONFIG.teacher) + "</p></div>";
    $("startForm").addEventListener("submit", (e) => {
      e.preventDefault(); Store.clearSession();
      enterTest(); Test.start({ name: $("fName").value.trim(), cls: $("fClass").value.trim(), school: CONFIG.school });
    });
    if (saved) {
      $("resumeBtn").addEventListener("click", () => { enterTest(); Test.resume(saved); });
      $("dropBtn").addEventListener("click", () => { Store.clearSession(); home(); });
    }
    window.scrollTo(0, 0);
  }
  function enterTest() { $("exit").hidden = false; }

  function theme(t) { document.documentElement.dataset.theme = t; $("theme").value = t; Store.set("theme", t); }
  function size(px) { px = clamp(px, 15, 23); document.documentElement.style.fontSize = px + "px"; Store.set("size", px); return px; }

  function boot() {
    $("brand").textContent = CONFIG.school;
    document.documentElement.style.setProperty("--school", JSON.stringify(CONFIG.school));
    let px = size(Store.get("size", 17));
    theme(Store.get("theme", window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "soft"));
    $("theme").addEventListener("change", (e) => theme(e.target.value));
    $("fUp").addEventListener("click", () => { px = size(px + 2); });
    $("fDown").addEventListener("click", () => { px = size(px - 2); });
    $("tBtn").addEventListener("click", () => { if (!$("exit").hidden && !Test.leave()) return; $("exit").hidden = true; Auth.require(() => Teacher.show()); });
    $("exit").addEventListener("click", () => { if (Test.leave()) home(); });
    window.addEventListener("beforeunload", (e) => { if (Test.current() && !$("bar").hidden) { e.preventDefault(); e.returnValue = ""; } });
    home();
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  document.addEventListener("DOMContentLoaded", boot);
  return { home };
})();
