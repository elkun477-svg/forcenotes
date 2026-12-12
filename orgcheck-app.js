/* Org health check: a self-assessment. Answers are kept in this browser (fn-orgcheck-v1). Nothing connects to an org. */
(function () {
  var root = document.getElementById('ocApp'), D = window.FN_ORGCHECK;
  if (!root || !D) return;
  var KEY = 'fn-orgcheck-v1', MAP = { y: 1, p: 0.5, n: 0, u: 0 };
  var CHOICES = [['y', 'Yes'], ['p', 'Partly'], ['n', 'No'], ['u', 'Not sure'], ['x', 'Not applicable']];
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && v.a) return v; } catch (e) { /* ignore */ } return { a: {} }; }
  var st = load();
  function save() { st.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ } }

  function score() {
    var tot = 0, got = 0, by = {}, lost = [];
    D.AREAS.forEach(function (a) { by[a.id] = { name: a.name, tot: 0, got: 0, n: 0, answered: 0 }; });
    D.QUESTIONS.forEach(function (q) {
      var v = st.a[q.id], b = by[q.area]; b.n++;
      if (!v) return; b.answered++;
      if (v === 'x') return;
      var f = MAP[v]; b.tot += q.weight; b.got += q.weight * f; tot += q.weight; got += q.weight * f;
      if (f < 1) lost.push({ q: q, pts: q.weight * (1 - f), v: v });
    });
    lost.sort(function (x, y) { return y.pts - x.pts || y.q.weight - x.q.weight; });
    return { pct: tot ? Math.round(got / tot * 100) : 0, tot: tot, by: by, lost: lost };
  }
  function band(p) { return p >= 85 ? 'Strong' : p >= 65 ? 'Solid, with gaps' : p >= 40 ? 'Needs attention' : 'At risk'; }

  var top = el('div', 'lab-panel'), prog = el('p', 'lab-note'), bar = el('div', 'meter-track'), fill = el('div', 'meter-fill'); bar.appendChild(fill);
  top.appendChild(prog); top.appendChild(bar);
  var actions = el('p', 'hub-links');
  var showBtn = el('button', 'btn btn-primary', 'Show my results'); showBtn.type = 'button';
  var resetBtn = el('button', 'btn btn-ghost', 'Start again'); resetBtn.type = 'button';
  var printBtn = el('button', 'btn btn-ghost', 'Print or save as PDF'); printBtn.type = 'button';
  actions.appendChild(showBtn); actions.appendChild(resetBtn); actions.appendChild(printBtn);
  var results = el('div', 'hub-result'); results.setAttribute('aria-live', 'polite');
  var err = el('p', 'lab-note'); err.style.color = 'var(--coral)'; err.hidden = true;

  root.textContent = '';
  root.appendChild(top);
  var rows = {};
  D.AREAS.forEach(function (a) {
    var sec = el('section', 'oc-area'); sec.appendChild(el('h2', 'hub-h2', a.name));
    D.QUESTIONS.filter(function (q) { return q.area === a.id; }).forEach(function (q) {
      var box = el('div', 'lab-panel oc-q'); box.appendChild(el('p', 'oc-text', q.q));
      var group = el('div', 'oc-choices'); group.setAttribute('role', 'group'); group.setAttribute('aria-label', q.q);
      var btns = {};
      CHOICES.forEach(function (c) {
        var b = el('button', 'oc-choice', c[1]); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () { st.a[q.id] = c[0]; save(); mark(q.id); refresh(); });
        btns[c[0]] = b; group.appendChild(b);
      });
      var det = el('details', 'oc-more'); det.appendChild(el('summary', '', 'Why it matters and how to check'));
      det.appendChild(el('p', '', q.why)); var how = el('p'); how.appendChild(el('strong', '', 'How to check: ')); how.appendChild(document.createTextNode(q.how + ' ')); var l = el('a', '', q.link[1]); l.href = q.link[0]; how.appendChild(l); det.appendChild(how);
      box.appendChild(group); box.appendChild(det); sec.appendChild(box); rows[q.id] = btns;
    });
    root.appendChild(sec);
  });
  root.appendChild(actions); root.appendChild(err); root.appendChild(results);

  function mark(id) { var v = st.a[id]; Object.keys(rows[id]).forEach(function (k) { var on = k === v; rows[id][k].classList.toggle('on', on); rows[id][k].setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  function refresh() {
    var done = Object.keys(st.a).filter(function (k) { return rows[k]; }).length, n = D.QUESTIONS.length;
    prog.textContent = done + ' of ' + n + ' answered' + (done === n ? '. Ready for your results.' : '.');
    fill.style.width = Math.round(done / n * 100) + '%';
  }
  function render(still) {
    var s = score(); results.textContent = '';
    var head = el('div', 'lab-panel oc-score'); head.appendChild(el('h2', 'hub-h2', 'Your result'));
    var big = el('p', 'oc-big'); big.appendChild(el('strong', '', s.pct + '%')); big.appendChild(document.createTextNode(' ' + band(s.pct)));
    head.appendChild(big);
    head.appendChild(el('p', 'lab-note', 'Based on ' + Object.keys(st.a).length + ' answers. "Not sure" counts as "No" because an unknown is a risk.'));
    D.AREAS.forEach(function (a) {
      var b = s.by[a.id]; if (!b.n) return;
      var p = b.tot ? Math.round(b.got / b.tot * 100) : null;
      var line = el('div', 'oc-area-row'), top2 = el('div', 'meter-top'); top2.appendChild(el('span', '', b.name)); top2.appendChild(el('strong', '', p === null ? 'n/a' : p + '%'));
      var tr = el('div', 'meter-track'), f = el('div', 'meter-fill' + (p !== null && p < 40 ? ' hot' : p !== null && p < 65 ? ' warm' : '')); f.style.width = (p || 0) + '%'; tr.appendChild(f);
      line.appendChild(top2); line.appendChild(tr); head.appendChild(line);
    });
    results.appendChild(head);
    var fx = el('div', 'lab-panel'); fx.appendChild(el('h2', 'hub-h2', 'Fix these first'));
    if (!s.lost.length) fx.appendChild(el('p', 'lab-note', 'Nothing to fix from your answers. Re-check the "Not applicable" ones, and keep the habit going.'));
    else {
      var ol = el('ol', 'hub-steps');
      s.lost.slice(0, 8).forEach(function (x) {
        var li = el('li'); li.appendChild(el('strong', '', x.q.q)); li.appendChild(el('span', 'lab-pill', x.v === 'p' ? 'Partly' : x.v === 'u' ? 'Not sure' : 'No'));
        li.appendChild(el('p', 'lab-note', x.q.why)); var p2 = el('p', 'lab-note'); p2.appendChild(el('strong', '', 'Next step: ')); p2.appendChild(document.createTextNode(x.q.how + ' ')); var a = el('a', '', x.q.link[1]); a.href = x.q.link[0]; p2.appendChild(a); li.appendChild(p2); ol.appendChild(li);
      });
      fx.appendChild(ol);
      if (s.lost.length > 8) fx.appendChild(el('p', 'lab-note', (s.lost.length - 8) + ' more items scored below full marks. Work through the first eight, then run the check again.'));
    }
    results.appendChild(fx);
    if (!still) results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  showBtn.addEventListener('click', function () {
    var n = Object.keys(st.a).length;
    if (n < D.QUESTIONS.length) { err.textContent = 'Answer all ' + D.QUESTIONS.length + ' questions first (' + (D.QUESTIONS.length - n) + ' left). "Not applicable" is fine.'; err.hidden = false; return; }
    err.hidden = true; st.done = Date.now(); save(); render();
    if (window.fnActivity) window.fnActivity();
  });
  resetBtn.addEventListener('click', function () { if (Object.keys(st.a).length && !confirm('Clear all answers and start again?')) return; st = { a: {} }; save(); Object.keys(rows).forEach(mark); results.textContent = ''; err.hidden = true; refresh(); });
  printBtn.addEventListener('click', function () { if (!results.children.length) { err.textContent = 'Show your results first, then print.'; err.hidden = false; return; } window.print(); });
  Object.keys(rows).forEach(mark); refresh();
  if (st.done && Object.keys(st.a).length >= D.QUESTIONS.length) render(true);
})();
