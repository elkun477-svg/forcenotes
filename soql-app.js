/* SOQL practice page: editor, results table, schema browser and challenges. Progress is saved in this browser only. */
(function () {
  var root = document.getElementById('soqlApp');
  var E = window.FN_SOQL, CH = window.FN_SOQL_CHALLENGES;
  if (!root || !E || !CH) return;
  var KEY = 'fn-soql-v1';
  var store = load();
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.solved) return s; } catch (e) { /* ignore */ } return { solved: {}, runs: 0 }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function rows(n) { return n + (n === 1 ? ' row' : ' rows'); }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }

  var EXAMPLES = [
    ['Pick fields', 'SELECT Name, Industry, AnnualRevenue FROM Account'],
    ['Filter and sort', "SELECT Name, Amount, StageName FROM Opportunity\nWHERE Amount > 50000 AND StageName != 'Closed Lost'\nORDER BY Amount DESC"],
    ['Parent fields', 'SELECT LastName, Title, Account.Name, Account.Industry\nFROM Contact\nORDER BY Account.Name'],
    ['Child subquery', 'SELECT Name, (SELECT LastName, Title FROM Contacts)\nFROM Account\nWHERE Industry = \'Technology\''],
    ['Aggregate', 'SELECT StageName, COUNT(Id) deals, SUM(Amount) total\nFROM Opportunity\nGROUP BY StageName\nORDER BY SUM(Amount) DESC'],
    ['Semi-join', "SELECT Name FROM Account\nWHERE Id IN (SELECT AccountId FROM Opportunity WHERE IsWon = true)"],
    ['Null check', 'SELECT Name, Rating FROM Account WHERE Rating = null']
  ];

  /* layout */
  var grid = el('div', 'soql-grid');
  var main = el('div', 'soql-main'), side = el('aside', 'soql-side');
  grid.appendChild(main); grid.appendChild(side); root.appendChild(grid);

  var label = el('label', 'soql-label', 'Your query'); label.setAttribute('for', 'soqlInput');
  var input = el('textarea', 'soql-input'); input.id = 'soqlInput'; input.rows = 6; input.spellcheck = false; input.setAttribute('autocapitalize', 'off'); input.setAttribute('autocomplete', 'off');
  input.value = EXAMPLES[0][1];
  var bar = el('div', 'soql-bar');
  var run = el('button', 'btn btn-primary', 'Run query'); run.type = 'button';
  var sel = el('select', 'soql-select'); sel.setAttribute('aria-label', 'Load an example query');
  var o0 = el('option', '', 'Load an example…'); o0.value = ''; sel.appendChild(o0);
  EXAMPLES.forEach(function (x, i) { var o = el('option', '', x[0]); o.value = i; sel.appendChild(o); });
  var clr = el('button', 'btn btn-ghost', 'Clear'); clr.type = 'button';
  var hint = el('span', 'soql-kbd', 'Ctrl + Enter runs it');
  bar.appendChild(run); bar.appendChild(sel); bar.appendChild(clr); bar.appendChild(hint);
  var out = el('div', 'soql-out'); out.setAttribute('aria-live', 'polite');
  main.appendChild(label); main.appendChild(input); main.appendChild(bar); main.appendChild(out);

  /* results */
  function cell(v) {
    var td = el('td');
    if (Array.isArray(v)) {
      if (!v.length) { td.appendChild(el('span', 'soql-null', '(none)')); return td; }
      var d = el('details', 'soql-sub'); d.appendChild(el('summary', '', v.length + ' record' + (v.length === 1 ? '' : 's')));
      var t = el('table', 'soql-subtable'), keys = Object.keys(v[0]);
      var tr = el('tr'); keys.forEach(function (k) { tr.appendChild(el('th', '', k)); }); t.appendChild(tr);
      v.forEach(function (r) { var row = el('tr'); keys.forEach(function (k) { row.appendChild(el('td', '', r[k] === null ? 'null' : String(r[k]))); }); t.appendChild(row); });
      d.appendChild(t); td.appendChild(d); return td;
    }
    if (v === null || v === undefined) td.appendChild(el('span', 'soql-null', 'null'));
    else { td.textContent = typeof v === 'number' ? (Math.round(v * 100) / 100).toLocaleString('en-US') : String(v); if (typeof v === 'number') td.className = 'num'; }
    return td;
  }
  function render(res) {
    clear(out);
    if (!res.ok) { var e = el('div', 'soql-error'); e.appendChild(el('strong', '', 'Query error')); e.appendChild(el('p', '', res.error)); out.appendChild(e); return; }
    var r = res.result;
    if (r.countOnly) { var c = el('div', 'soql-count'); c.appendChild(el('span', 'soql-count-n', String(r.total))); c.appendChild(el('span', '', 'record' + (r.total === 1 ? '' : 's') + ' match (COUNT() returns only the number)')); out.appendChild(c); return; }
    out.appendChild(el('p', 'soql-meta', r.rows.length + ' record' + (r.rows.length === 1 ? '' : 's') + ' returned from ' + r.object + (r.total > r.rows.length ? ' (' + r.total + ' matched before LIMIT or OFFSET)' : '')));
    if (!r.rows.length) { out.appendChild(el('p', 'soql-empty', 'No rows matched. Check your WHERE conditions.')); return; }
    var wrap = el('div', 'soql-table-wrap'), t = el('table', 'soql-table'), head = el('tr');
    r.columns.forEach(function (c2) { head.appendChild(el('th', '', c2.label)); }); t.appendChild(head);
    r.rows.forEach(function (row) { var tr = el('tr'); r.columns.forEach(function (c3) { tr.appendChild(cell(row[c3.key])); }); t.appendChild(tr); });
    wrap.appendChild(t); out.appendChild(wrap);
  }
  function exec() { store.runs = (store.runs || 0) + 1; save(); if (window.fnActivity && store.runs > 1) window.fnActivity(); var res = E.run(input.value); render(res); return res; }
  run.addEventListener('click', exec);
  input.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); exec(); } });
  sel.addEventListener('change', function () { if (sel.value !== '') { input.value = EXAMPLES[+sel.value][1]; sel.value = ''; exec(); } });
  clr.addEventListener('click', function () { input.value = ''; clear(out); input.focus(); });

  /* schema browser */
  function insert(text) {
    var s = input.selectionStart, e2 = input.selectionEnd, v = input.value;
    input.value = v.slice(0, s) + text + v.slice(e2); input.focus(); input.selectionStart = input.selectionEnd = s + text.length;
  }
  side.appendChild(el('h3', '', 'Sample org'));
  side.appendChild(el('p', 'soql-note', 'Fictional data: ' + Object.keys(E.schema).map(function (o) { var n = E.data[o].length; return n + ' ' + (n === 1 ? o : (o === 'Opportunity' ? 'Opportunities' : o + 's')); }).join(', ') + '. Click an object to see its fields, and click a field to add it to your query.'));
  var tabs = el('div', 'soql-objs'), detail = el('div', 'soql-detail');
  side.appendChild(tabs); side.appendChild(detail);
  function showObject(name) {
    [].forEach.call(tabs.children, function (b) { b.classList.toggle('active', b.textContent === name); });
    clear(detail);
    var o = E.schema[name], f = el('div', 'soql-chips');
    Object.keys(o.fields).forEach(function (k) { var b = el('button', 'soql-chip'); b.type = 'button'; b.title = o.fields[k]; b.appendChild(document.createTextNode(k)); b.appendChild(el('span', '', o.fields[k])); b.addEventListener('click', function () { insert(k); }); f.appendChild(b); });
    detail.appendChild(el('h4', '', 'Fields'));
    detail.appendChild(f);
    var pk = Object.keys(o.parents);
    if (pk.length) { detail.appendChild(el('h4', '', 'Parents (use a dot)')); var p = el('div', 'soql-chips'); pk.forEach(function (k) { var b = el('button', 'soql-chip rel'); b.type = 'button'; b.appendChild(document.createTextNode(k + '.')); b.appendChild(el('span', '', o.parents[k].object)); b.addEventListener('click', function () { insert(k + '.'); }); p.appendChild(b); }); detail.appendChild(p); }
    var ck = Object.keys(o.children);
    if (ck.length) { detail.appendChild(el('h4', '', 'Children (use a subquery)')); var c4 = el('div', 'soql-chips'); ck.forEach(function (k) { var b = el('button', 'soql-chip rel'); b.type = 'button'; b.appendChild(document.createTextNode(k)); b.appendChild(el('span', '', 'child')); b.addEventListener('click', function () { insert('(SELECT Id FROM ' + k + ')'); }); c4.appendChild(b); }); detail.appendChild(c4); }
  }
  Object.keys(E.schema).forEach(function (n) { var b = el('button', 'soql-obj', n); b.type = 'button'; b.addEventListener('click', function () { showObject(n); }); tabs.appendChild(b); });
  showObject('Account');

  /* challenges */
  var chWrap = document.getElementById('soqlChallenges');
  function solvedCount() { return CH.filter(function (c) { return store.solved[c.id]; }).length; }
  var summary = document.getElementById('soqlProgress');
  function updateSummary() { if (summary) summary.textContent = solvedCount() + ' of ' + CH.length + ' solved'; }
  CH.forEach(function (c, i) {
    var card = el('article', 'soql-ch'); card.id = c.id;
    var head = el('header', 'soql-ch-head');
    var num = el('span', 'soql-ch-num', String(i + 1));
    var t = el('h3', '', c.title);
    var lv = el('span', 'soql-ch-level ' + c.level.toLowerCase(), c.level);
    var done = el('span', 'soql-ch-done', 'Solved');
    head.appendChild(num); head.appendChild(t); head.appendChild(lv); head.appendChild(done);
    var ask = el('p', 'soql-ch-ask', c.ask);
    var acts = el('div', 'soql-ch-acts');
    var load2 = el('button', 'btn btn-ghost', 'Open in editor'); load2.type = 'button';
    var chk = el('button', 'btn btn-primary', 'Check my query'); chk.type = 'button';
    var hb = el('button', 'btn btn-ghost', 'Hint'); hb.type = 'button';
    var sb = el('button', 'btn btn-ghost', 'Show answer'); sb.type = 'button';
    acts.appendChild(load2); acts.appendChild(chk); acts.appendChild(hb); acts.appendChild(sb);
    var fb = el('p', 'soql-ch-fb'); fb.setAttribute('aria-live', 'polite');
    card.appendChild(head); card.appendChild(ask); card.appendChild(acts); card.appendChild(fb);
    chWrap.appendChild(card);
    function mark() { card.classList.toggle('solved', !!store.solved[c.id]); }
    mark();
    load2.addEventListener('click', function () { input.value = ''; input.focus(); input.scrollIntoView({ block: 'center', behavior: 'smooth' }); fb.textContent = 'Write your query in the editor above, then press Check my query.'; fb.className = 'soql-ch-fb'; });
    hb.addEventListener('click', function () { fb.textContent = 'Hint: ' + c.hint; fb.className = 'soql-ch-fb'; });
    sb.addEventListener('click', function () { fb.className = 'soql-ch-fb'; fb.textContent = ''; fb.appendChild(document.createTextNode('One answer: ')); fb.appendChild(el('code', '', c.solution)); });
    chk.addEventListener('click', function () {
      var mine = E.run(input.value), ref = E.run(c.solution);
      render(mine);
      if (!mine.ok) { fb.className = 'soql-ch-fb bad'; fb.textContent = 'Your query has an error, so it cannot be checked yet. Fix it and try again.'; return; }
      var a = E.fingerprint(mine.result, !!c.ordered), b = E.fingerprint(ref.result, !!c.ordered);
      var same = a.length === b.length && a.every(function (x, k) { return x === b[k]; });
      if (same && c.must && !c.must.test(input.value)) { fb.className = 'soql-ch-fb bad'; fb.textContent = 'The rows are right, but this challenge is about a specific feature. ' + c.hint; return; }
      if (same) { store.solved[c.id] = Date.now(); save(); mark(); updateSummary(); fb.className = 'soql-ch-fb good'; fb.textContent = 'Correct. Your query returns exactly the rows we expected.'; }
      else { fb.className = 'soql-ch-fb bad'; fb.textContent = a.length !== b.length ? 'Not quite: your query returned ' + (mine.result.countOnly ? 'a count of ' + mine.result.total : rows(mine.result.rows.length)) + ', and we expected ' + (ref.result.countOnly ? 'a count of ' + ref.result.total : rows(ref.result.rows.length)) + '. Check your WHERE conditions.' : 'The number of rows is right, but the values or their order differ. Check the fields you selected' + (c.ordered ? ' and your ORDER BY.' : '.'); }
    });
  });
  updateSummary();
  exec();
})();
