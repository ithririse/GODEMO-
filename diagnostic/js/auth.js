/* ==========================================================================
   AUTH · password for the teacher area.
   The password is stored as a salted SHA-256 hash (never as text). This keeps students out of the
   teacher screens on a shared device. It is a screen lock, not strong security: anyone with
   technical skills and access to the same browser could read its storage. Keep the teacher's device private.
   ========================================================================== */
const Auth = (function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* small SHA-256 (works on file:// and http:// where crypto.subtle may be unavailable) */
  function sha256(str) {
    const msg = Array.from(new TextEncoder().encode(str));
    const K = [], H = []; let n = 2, c = 0;
    while (c < 64) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) { K.push(Math.floor((Math.cbrt(n) % 1) * 4294967296)); if (c < 8) H.push(Math.floor((Math.sqrt(n) % 1) * 4294967296)); c++; } n++; }
    const bits = msg.length * 8; msg.push(0x80); while (msg.length % 64 !== 56) msg.push(0);
    for (let i = 7; i >= 0; i--) msg.push(i > 3 ? 0 : (bits >>> (i * 8)) & 255);
    const rotr = (x, k) => (x >>> k) | (x << (32 - k));
    for (let o = 0; o < msg.length; o += 64) {
      const w = new Array(64);
      for (let i = 0; i < 16; i++) w[i] = (msg[o + 4 * i] << 24) | (msg[o + 4 * i + 1] << 16) | (msg[o + 4 * i + 2] << 8) | msg[o + 4 * i + 3];
      for (let i = 16; i < 64; i++) { const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      let [a, b, cc, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), mj = (a & b) ^ (a & cc) ^ (b & cc), t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + cc) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }
  const hash = (pw) => sha256("diag3|" + CONFIG.school + "|" + pw);
  const current = () => Store.get("pwhash", null) || CONFIG.teacherHash;
  const usingDefault = () => !Store.get("pwhash", null);

  const KEY = "diag3_unlocked";
  const isUnlocked = () => { try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  const setUnlocked = (v) => { try { if (v) sessionStorage.setItem(KEY, "1"); else sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ } };
  let fails = 0, lockedUntil = 0;

  function require(onOk) {
    if (isUnlocked()) return onOk();
    $("bar").hidden = true; $("progress").hidden = true; $("clock").hidden = true; $("media").hidden = true;
    $("view").innerHTML = '<div class="screen"><div class="card narrow lockcard center"><div class="bigicon">🔒</div><h1>Teacher area</h1><p class="muted">Enter the teacher password.</p>' +
      '<form id="pwForm"><label class="sr" for="pw">Password</label><input id="pw" type="password" class="typed" autocomplete="current-password" placeholder="Password" autofocus>' +
      '<label class="showpw"><input type="checkbox" id="showpw"> Show password</label><p id="pwMsg" class="pwmsg" role="alert"></p><button class="cta wide" type="submit">Unlock</button></form>' +
      '<button class="ghost" id="pwBack">← Back to students</button></div></div>';
    const msg = $("pwMsg");
    $("showpw").addEventListener("change", (e) => { $("pw").type = e.target.checked ? "text" : "password"; });
    $("pwBack").addEventListener("click", () => Main.home());
    $("pwForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const now = Date.now();
      if (now < lockedUntil) { msg.textContent = "Too many tries. Wait " + Math.ceil((lockedUntil - now) / 1000) + " seconds."; return; }
      if (hash($("pw").value) === current()) { fails = 0; setUnlocked(true); onOk(); return; }
      fails++; $("pw").value = "";
      if (fails >= 5) { lockedUntil = now + 60000; fails = 0; msg.textContent = "Too many tries. Wait 60 seconds."; } else msg.textContent = "Wrong password. Try again.";
    });
    $("pw").focus();
  }
  function lock() { setUnlocked(false); }
  function change(oldPw, newPw) {
    if (hash(oldPw) !== current()) return "The current password is wrong.";
    if (newPw.length < 6) return "Use at least 6 characters.";
    Store.set("pwhash", hash(newPw)); return "";
  }
  function resetToDefault() { try { localStorage.removeItem("diag3_pwhash"); } catch (e) { /* ignore */ } }
  return { sha256, hash, require, lock, isUnlocked, change, resetToDefault, usingDefault };
})();
