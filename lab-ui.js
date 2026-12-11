/* Small shared helpers for the ForceNotes hands-on labs (sharing simulator, flow practice, bug hunt, formula practice,
 * data model builder, daily challenge). Everything stays in this browser. */
(function (root) {
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function btn(text, cls, fn) { var b = el('button', 'btn ' + (cls || 'btn-ghost'), text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
  function get(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v === null || v === undefined ? fallback : v; } catch (e) { return fallback; } }
  function set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ } }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function activity() { if (root.fnActivity) root.fnActivity(); }
  function link(text, href) { var a = el('a', '', text); a.href = href; return a; }

  /* Multiple choice. q = { q, options: [text], answer: index, explain, why: [per-option note] (optional) }.
   * Options are shuffled for display. done(correct) fires once. Returns { node, reveal() }. */
  function mcq(q, done, opts) {
    opts = opts || {};
    var wrap = el('div', 'lab-mcq');
    if (q.q) wrap.appendChild(el('p', 'scen-q', q.q));
    var order = shuffle(q.options.map(function (t, i) { return i; }));
    var list = el('div', 'scen-opts'), buttons = [], finished = false;
    var fb = el('div', 'scen-fb'); fb.setAttribute('aria-live', 'polite');
    order.forEach(function (idx) {
      var b = el('button', 'scen-opt', q.options[idx]); b.type = 'button';
      b.addEventListener('click', function () {
        if (finished) return; finished = true;
        var ok = idx === q.answer;
        buttons.forEach(function (x) { x.b.disabled = true; if (x.idx === q.answer) x.b.classList.add('best'); });
        if (!ok) b.classList.add('miss');
        fb.className = 'scen-fb show ' + (ok ? 'good' : 'bad');
        fb.appendChild(el('strong', '', ok ? 'Correct.' : 'Not quite.'));
        fb.appendChild(el('p', '', (q.why && q.why[idx] && !ok ? q.why[idx] + ' ' : '') + (q.explain || '')));
        if (opts.after) opts.after(fb, ok);
        if (done) done(ok);
      });
      buttons.push({ b: b, idx: idx }); list.appendChild(b);
    });
    wrap.appendChild(list); wrap.appendChild(fb);
    return { node: wrap };
  }

  var api = { el: el, clear: clear, btn: btn, get: get, set: set, shuffle: shuffle, activity: activity, link: link, mcq: mcq };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FNUI = api;
})(typeof window !== 'undefined' ? window : globalThis);
