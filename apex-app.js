/* Apex practice page: free-run editor plus graded exercises. Progress and drafts stay in this browser (fn-apex-v1). */
(function () {
  var root = document.getElementById('apexApp'), E = window.FN_APEX, CH = window.FN_APEX_CHALLENGES;
  if (!root || !E || !CH) return;
  var KEY = 'fn-apex-v1', store = load(), active = null;
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.solved) return s; } catch (e) { /* ignore */ } return { solved: {}, drafts: {}, free: '' }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function btn(text, cls, fn) { var b = el('button', 'btn ' + (cls || 'btn-ghost'), text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
  function fmt(v) { return JSON.stringify(v); }

  var FREE = "// Free run: anything you System.debug appears in the output.\nList<Integer> numbers = new List<Integer>{4, 8, 15, 16, 23, 42};\nInteger total = 0;\nInteger evens = 0;\nfor (Integer n : numbers) {\n    total += n;\n    if (Math.mod(n, 2) == 0) {\n        evens++;\n    }\n}\nSystem.debug('Total: ' + total);\nSystem.debug('Even numbers: ' + evens);";

  var title = el('h3', 'apex-title', 'Free run'), prompt = el('p', 'apex-prompt', 'Write any Apex you like and press Run code. Pick an exercise below to work on a graded task.');
  var label = el('label', 'soql-label', 'Your Apex'); label.setAttribute('for', 'apexInput');
  var input = el('textarea', 'soql-input apex-input'); input.id = 'apexInput'; input.rows = 14; input.spellcheck = false; input.setAttribute('autocapitalize', 'off'); input.setAttribute('autocomplete', 'off'); input.setAttribute('wrap', 'off');
  var bar = el('div', 'soql-bar');
  var runBtn = btn('Run code', 'btn-primary', runCode), testBtn = btn('Run tests', 'btn-primary', runTests), hintBtn = btn('Hint', 'btn-ghost', showHint), solBtn = btn('Show a solution', 'btn-ghost', showSolution), resetBtn = btn('Reset', 'btn-ghost', reset), freeBtn = btn('Back to free run', 'btn-ghost', function () { select(null); });
  [runBtn, testBtn, hintBtn, solBtn, resetBtn, freeBtn].forEach(function (b) { bar.appendChild(b); });
  var note = el('p', 'soql-kbd', 'Tab indents. Ctrl + Enter runs.');
  var out = el('div', 'soql-out apex-out'); out.setAttribute('aria-live', 'polite');
  var main = el('div', 'apex-main');
  [title, prompt, label, input, bar, note, out].forEach(function (n) { main.appendChild(n); });
  root.appendChild(main);

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); var s = input.selectionStart, en = input.selectionEnd; input.value = input.value.slice(0, s) + '    ' + input.value.slice(en); input.selectionStart = input.selectionEnd = s + 4; }
    else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); if (active) runTests(); else runCode(); }
  });
  input.addEventListener('input', function () { if (active) store.drafts[active.id] = input.value; else store.free = input.value; save(); });

  function pre(text, cls) { var p = el('pre', 'apex-pre ' + (cls || '')); p.textContent = text; return p; }
  function errBox(err) {
    var b = el('div', 'soql-error');
    b.appendChild(el('strong', '', err.type + (err.line ? ' on line ' + err.line : '')));
    b.appendChild(el('p', '', err.message || '(no message)'));
    return b;
  }
  function debugBox(lines) {
    var b = el('div', 'apex-debug'); b.appendChild(el('h4', '', 'Debug output'));
    b.appendChild(lines.length ? pre(lines.join('\n')) : el('p', 'soql-empty', 'Nothing printed. Use System.debug(...) to see values.'));
    return b;
  }
  function activity() { if (window.fnActivity) window.fnActivity(); }
  /* Limits meter: how much of the simulated budget a run used. Real Salesforce also counts SOQL queries (100) and DML statements (150). */
  function meterRow(label, used, max, note) {
    var row = el('div', 'meter-row'), top = el('div', 'meter-top');
    top.appendChild(el('span', '', label)); top.appendChild(el('strong', '', used.toLocaleString('en-US') + ' of ' + max.toLocaleString('en-US')));
    var track = el('div', 'meter-track'), fill = el('div', 'meter-fill'), p = Math.min(100, used / max * 100);
    fill.style.width = Math.max(p, used ? 2 : 0) + '%'; if (p >= 90) fill.className = 'meter-fill hot'; else if (p >= 60) fill.className = 'meter-fill warm';
    track.appendChild(fill); row.appendChild(top); row.appendChild(track); if (note) row.appendChild(el('p', 'meter-note', note)); return row;
  }
  function meterBox(r) {
    if (!r || !r.stats) return null;
    var b = el('div', 'apex-debug apex-meter'); b.appendChild(el('h4', '', 'Limits meter'));
    b.appendChild(meterRow('Statements run (stands in for CPU time)', r.steps || 0, r.max || 200000, 'A runaway loop hits this ceiling. Real Apex has a CPU time limit instead of a step count.'));
    b.appendChild(meterRow('Loop iterations', r.stats.loops, 20000, 'Not a Salesforce limit by itself, but every iteration costs CPU time.'));
    b.appendChild(meterRow('Method calls', r.stats.calls, 5000));
    b.appendChild(meterRow('Deepest call stack', r.stats.maxDepth, 300, 'Deep recursion fails with a stack depth error.'));
    b.appendChild(el('p', 'meter-note', 'This runner has no database, so it cannot count SOQL queries (limit 100) or DML statements (limit 150). Try the limits lab below to see how a loop uses them up.'));
    return b;
  }

  function runCode() {
    clear(out); activity();
    var r = E.run(input.value);
    if (!r.ok) out.appendChild(errBox(r.error));
    else out.appendChild(el('p', 'soql-meta', 'Ran without errors.'));
    out.appendChild(debugBox(r.debug));
    var mb = meterBox(r); if (mb) out.appendChild(mb);
  }
  function runTests() {
    if (!active) { out.appendChild(el('p', 'soql-empty', 'Pick an exercise to run its tests.')); return; }
    clear(out); activity();
    var r = E.runTests(input.value, active.fn, active.tests);
    if (r.compileError) { out.appendChild(errBox(r.compileError)); return; }
    var wrap = el('div', 'soql-table-wrap'), t = el('table', 'soql-table apex-tests'), hr = el('tr');
    ['Call', 'Expected', 'Your result', ''].forEach(function (h) { hr.appendChild(el('th', '', h)); }); t.appendChild(hr);
    r.results.forEach(function (x) {
      var tr = el('tr', x.pass ? 'ok' : 'bad');
      tr.appendChild(el('td', '', active.fn + '(' + x.args.map(fmt).join(', ') + ')'));
      tr.appendChild(el('td', '', fmt(x.expect)));
      tr.appendChild(el('td', '', x.error ? x.error.type + ': ' + x.error.message : fmt(x.got === undefined ? null : x.got)));
      tr.appendChild(el('td', '', x.pass ? '✓ pass' : '✗ fail'));
      t.appendChild(tr);
    });
    wrap.appendChild(t);
    var passed = r.results.filter(function (x) { return x.pass; }).length;
    var head = el('p', r.ok ? 'apex-result good' : 'apex-result bad', r.ok ? 'All ' + r.results.length + ' tests passed.' : passed + ' of ' + r.results.length + ' tests passed. Check the failing rows.');
    out.appendChild(head); out.appendChild(wrap);
    if (r.debug.length) out.appendChild(debugBox(r.debug));
    if (r.ok) { if (!store.solved[active.id]) { store.solved[active.id] = Date.now(); save(); } updateList(); }
  }
  function showHint() { if (!active) return; clear(out); out.appendChild(el('p', 'apex-hint', 'Hint: ' + active.hint)); }
  function showSolution() {
    if (!active) return; clear(out);
    var d = el('div', 'apex-debug'); d.appendChild(el('h4', '', 'One solution. Try to write your own first.')); d.appendChild(pre(active.solution)); out.appendChild(d);
  }
  function reset() {
    if (active) { input.value = active.starter; store.drafts[active.id] = active.starter; } else { input.value = FREE; store.free = FREE; }
    save(); clear(out);
  }

  /* exercise list */
  var side = el('div', 'apex-list'); root.appendChild(side);
  var listHead = el('div', 'soql-ch-top'); listHead.appendChild(el('h2', '', 'Exercises')); var prog = el('span', 'soql-progress'); listHead.appendChild(prog); side.appendChild(listHead);
  var cards = el('div', 'apex-cards'); side.appendChild(cards);
  var items = {};
  CH.forEach(function (c, i) {
    var card = el('button', 'apex-card'); card.type = 'button'; card.id = c.id;
    card.appendChild(el('span', 'soql-ch-num', String(i + 1)));
    var body = el('span', 'apex-card-body'); body.appendChild(el('strong', '', c.title)); body.appendChild(el('span', 'soql-ch-level ' + c.level.toLowerCase(), c.level)); card.appendChild(body);
    card.appendChild(el('span', 'soql-ch-done', 'Solved'));
    card.addEventListener('click', function () { select(c); main.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    cards.appendChild(card); items[c.id] = card;
  });
  function updateList() {
    var n = 0; CH.forEach(function (c) { var s = !!store.solved[c.id]; if (s) n++; items[c.id].classList.toggle('solved', s); items[c.id].classList.toggle('current', !!active && active.id === c.id); });
    prog.textContent = n + ' of ' + CH.length + ' solved';
  }
  function select(c) {
    active = c; clear(out);
    if (c) { title.textContent = c.title; prompt.textContent = c.ask; input.value = store.drafts[c.id] || c.starter; }
    else { title.textContent = 'Free run'; prompt.textContent = 'Write any Apex you like and press Run code. Pick an exercise below to work on a graded task.'; input.value = store.free || FREE; }
    testBtn.hidden = hintBtn.hidden = solBtn.hidden = freeBtn.hidden = !c;
    updateList();
    if (c) history.replaceState(null, '', '#' + c.id); else history.replaceState(null, '', location.pathname);
  }
  /* Limits lab: the same job written two ways, against the real per-transaction limits. */
  (function () {
    var det = el('details', 'lab-details'); det.id = 'limits-lab'; det.appendChild(el('summary', '', 'Limits lab: why bulkify?'));
    var box = el('div', 'lab-panel');
    box.appendChild(el('p', 'lab-note', 'A trigger gets up to 200 records at a time. Slide the number of records and compare two ways of writing the same job. The limits shown are the synchronous per-transaction limits in Salesforce.'));
    var row = el('div', 'lab-field'); var lab = el('label', '', 'Records in the transaction: '); var val = el('strong', '', '50'); lab.appendChild(val);
    var sl = el('input'); sl.type = 'range'; sl.min = 1; sl.max = 200; sl.value = 50; sl.setAttribute('aria-label', 'Records in the transaction'); row.appendChild(lab); row.appendChild(sl); box.appendChild(row);
    var grid = el('div', 'lab-split'); var a = el('div', 'lab-panel'), b = el('div', 'lab-panel'); grid.appendChild(a); grid.appendChild(b); box.appendChild(grid);
    var codeA = ['for (Opportunity o : Trigger.new) {', '    Account a = [SELECT Id FROM Account WHERE Id = :o.AccountId];', '    update a;', '}'].join('\n');
    var codeB = ['Set<Id> ids = new Set<Id>();', 'for (Opportunity o : Trigger.new) { ids.add(o.AccountId); }', 'List<Account> accts = [SELECT Id FROM Account WHERE Id IN :ids];', 'update accts;'].join('\n');
    function draw(n) {
      val.textContent = n; U2.clear(a); U2.clear(b);
      a.appendChild(el('h4', '', 'Query and update inside the loop')); var pa = el('pre', 'apex-pre'); pa.textContent = codeA; a.appendChild(pa);
      a.appendChild(meterRow('SOQL queries', n, 100)); a.appendChild(meterRow('DML statements', n, 150));
      a.appendChild(el('p', n > 100 ? 'apex-result bad' : 'apex-result good', n > 100 ? 'Fails: too many SOQL queries (101).' : n > 150 ? 'Fails.' : 'Passes, for now. Add records and it breaks.'));
      b.appendChild(el('h4', '', 'Bulkified: one query, one update')); var pb = el('pre', 'apex-pre'); pb.textContent = codeB; b.appendChild(pb);
      b.appendChild(meterRow('SOQL queries', 1, 100)); b.appendChild(meterRow('DML statements', 1, 150));
      b.appendChild(el('p', 'apex-result good', 'Passes at any size, up to 200 records per batch.'));
    }
    var U2 = { clear: clear }; sl.addEventListener('input', function () { draw(+sl.value); }); draw(50);
    det.appendChild(box); side.appendChild(det);
  })();

  var h = location.hash.slice(1), start = CH.filter(function (c) { return c.id === h; })[0] || null;
  select(start);
})();
