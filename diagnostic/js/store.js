/* Local storage helpers. Everything stays on the device unless the student shares a result code. */
const Store = (function () {
  "use strict";
  const K = { results: "diag3_results", session: "diag3_session" };
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  return {
    results: () => read(K.results, []),
    saveResults: (list) => write(K.results, list),
    addResult(r) { const list = read(K.results, []); const i = list.findIndex((x) => x.id === r.id); if (i >= 0) list[i] = r; else list.push(r); return write(K.results, list); },
    removeResult(id) { write(K.results, read(K.results, []).filter((x) => x.id !== id)); },
    session: () => read(K.session, null),
    saveSession: (s) => write(K.session, s),
    clearSession() { try { localStorage.removeItem(K.session); } catch (e) { /* ignore */ } },
    get: (k, d) => read("diag3_" + k, d),
    set: (k, v) => write("diag3_" + k, v)
  };
})();
