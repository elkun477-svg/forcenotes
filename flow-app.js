/* Flow practice page: step through small flows and pick the right automation tool. Progress stays in this browser (fn-flow-v1). */
(function () {
  var root = document.getElementById('flowApp'), F = window.FN_FLOW, U = window.FNUI;
  if (!root || !F || !U) return;
  var el = U.el, KEY = 'fn-flow-v1', store = U.get(KEY, { solved: {} }); if (!store.solved) store.solved = {};
  var mode = 'step', active = null;

  var tabs = el('div', 'lab-chips'); var stage = el('div', 'flow-stage'); stage.setAttribute('aria-live', 'polite');
  var listHead = el('div', 'soql-ch-top'); var listTitle = el('h2'); var prog = el('span', 'soql-progress'); listHead.appendChild(listTitle); listHead.appendChild(prog);
  var cards = el('div', 'apex-cards bh-cards');
  [tabs, stage, listHead, cards].forEach(function (n) { root.appendChild(n); });

  function pool() { return mode === 'step' ? F.STEP : F.PICK; }
  function drawTabs() {
    U.clear(tabs);
    tabs.appendChild(U.btn('Step through a flow', mode === 'step' ? 'btn-primary' : 'btn-ghost', function () { mode = 'step'; start(); }));
    tabs.appendChild(U.btn('Which tool?', mode === 'pick' ? 'btn-primary' : 'btn-ghost', function () { mode = 'pick'; start(); }));
    var n = Object.keys(store.solved).length; tabs.appendChild(el('span', 'soql-progress', n + ' of ' + (F.STEP.length + F.PICK.length) + ' answered right'));
  }
  function drawList() {
    U.clear(cards); listTitle.textContent = mode === 'step' ? 'Flows to read' : 'Pick the right tool';
    pool().forEach(function (c, i) {
      var card = el('button', 'apex-card'); card.type = 'button';
      if (store.solved[c.id]) card.classList.add('solved'); if (active && active.id === c.id) card.classList.add('current');
      card.appendChild(el('span', 'soql-ch-num', String(i + 1)));
      var body = el('span', 'apex-card-body'); body.appendChild(el('strong', '', c.title || c.q.slice(0, 54) + '…')); body.appendChild(el('span', 'soql-ch-level ' + c.level.toLowerCase(), c.level)); card.appendChild(body);
      card.appendChild(el('span', 'soql-ch-done', 'Right'));
      card.addEventListener('click', function () { select(c); stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      cards.appendChild(card);
    });
    var n = pool().filter(function (c) { return store.solved[c.id]; }).length; prog.textContent = n + ' of ' + pool().length + ' right';
  }
  function start() {
    var first = pool().filter(function (c) { return !store.solved[c.id]; })[0] || pool()[0];
    select(first);
  }

  var ICON = { start: '▶', decision: '◆', assign: '=', create: '+', update: '↻', get: '⌕', loop: '⟳', email: '✉', end: '■' };
  function drawFlow(q, walked) {
    var wrap = el('div', 'flow-diagram'); wrap.appendChild(el('p', 'flow-timing', q.timing));
    var rec = el('p', 'flow-record'); var keys = Object.keys(q.record).filter(function (k) { return k !== 'was' && k !== 'InvoiceValidationFails'; });
    if (keys.length) rec.textContent = 'The record: ' + keys.map(function (k) { return k + ' = ' + (q.record[k] === '' ? '(blank)' : q.record[k]); }).join(', ');
    else if (q.record.InvoiceValidationFails) rec.textContent = 'The record: the Invoice fails a validation rule';
    if (q.record.was) rec.textContent += (rec.textContent ? '. ' : '') + 'It was already ' + q.record.was + ' before this save.';
    if (rec.textContent) wrap.appendChild(rec);
    var col = el('ol', 'flow-nodes');
    q.nodes.forEach(function (n) {
      var li = el('li', 'flow-node ' + n.type); li.setAttribute('data-id', n.id);
      li.appendChild(el('span', 'flow-icon', ICON[n.type] || '•')); li.appendChild(el('span', 'flow-label', n.label));
      if (n.type === 'decision') li.appendChild(el('span', 'flow-branch', 'Yes: ' + (q.nodes.filter(function (x) { return x.id === n.yes; })[0] || { label: '' }).label + '  |  No: ' + (q.nodes.filter(function (x) { return x.id === n.no; })[0] || { label: '' }).label));
      if (n.fault) li.appendChild(el('span', 'flow-branch', 'If this fails: ' + (q.nodes.filter(function (x) { return x.id === n.fault; })[0] || { label: '' }).label));
      if (walked && walked.path.indexOf(n.id) !== -1) li.classList.add('visited');
      col.appendChild(li);
    });
    wrap.appendChild(col);
    return wrap;
  }

  function select(c) {
    active = c; U.clear(stage); drawTabs(); drawList();
    stage.appendChild(el('span', 'soql-ch-level ' + c.level.toLowerCase(), c.level));
    if (mode === 'step') {
      stage.appendChild(el('h3', 'apex-title', c.title));
      var diagram = drawFlow(c, null); stage.appendChild(diagram);
      var q = U.mcq({ q: c.ask, options: c.options, answer: c.answer, explain: c.explain }, function (ok) { U.activity(); finish(c, ok, diagram); });
      stage.appendChild(q.node);
    } else {
      var q2 = U.mcq({ q: c.q, options: c.options, answer: c.answer, explain: c.explain }, function (ok) { U.activity(); finish(c, ok, null); });
      stage.appendChild(q2.node);
    }
    history.replaceState(null, '', '#' + c.id);
  }
  function finish(c, ok, diagram) {
    if (ok && !store.solved[c.id]) { store.solved[c.id] = Date.now(); U.set(KEY, store); }
    if (diagram) { var walked = F.walk(c); [].forEach.call(diagram.querySelectorAll('.flow-node'), function (n) { if (walked.path.indexOf(n.getAttribute('data-id')) !== -1) n.classList.add('visited'); }); diagram.appendChild(el('p', 'flow-legend', 'Highlighted: the path this record takes.')); }
    drawTabs(); drawList();
    var next = null, p = pool(); for (var i = 1; i <= p.length; i++) { var x = p[(p.indexOf(c) + i) % p.length]; if (!store.solved[x.id]) { next = x; break; } }
    var acts = el('div', 'soql-bar');
    if (next) acts.appendChild(U.btn('Next question', 'btn-primary', function () { select(next); }));
    stage.appendChild(acts);
  }

  var h = location.hash.slice(1), all = F.STEP.concat(F.PICK), hit = all.filter(function (c) { return c.id === h; })[0];
  if (hit) { mode = F.STEP.indexOf(hit) !== -1 ? 'step' : 'pick'; select(hit); } else start();
})();
