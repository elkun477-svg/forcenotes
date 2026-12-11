/* Formula and validation-rule practice page. Drafts and progress stay in this browser (fn-formula-v1). */
(function () {
  var root = document.getElementById('formulaApp'), E = window.FN_FORMULA, CH = window.FN_FORMULA_CHALLENGES, U = window.FNUI;
  if (!root || !E || !CH || !U) return;
  var el = U.el, KEY = 'fn-formula-v1', store = U.get(KEY, { solved: {}, drafts: {} }); if (!store.solved) store.solved = {}; if (!store.drafts) store.drafts = {};
  var active = null;

  var main = el('div', 'apex-main');
  var badge = el('span', 'soql-ch-level');
  var title = el('h3', 'apex-title'), prompt = el('p', 'apex-prompt');
  var fields = el('p', 'formula-fields');
  var label = el('label', 'soql-label', 'Your formula'); label.setAttribute('for', 'formulaInput');
  var input = el('textarea', 'soql-input apex-input formula-input'); input.id = 'formulaInput'; input.rows = 6; input.spellcheck = false; input.setAttribute('autocapitalize', 'off'); input.setAttribute('autocomplete', 'off');
  var bar = el('div', 'soql-bar');
  var checkBtn = U.btn('Check my formula', 'btn-primary', check), hintBtn = U.btn('Hint', 'btn-ghost', function () { U.clear(out); out.appendChild(el('p', 'apex-hint', 'Hint: ' + active.hint)); });
  var solBtn = U.btn('Show a solution', 'btn-ghost', function () { U.clear(out); var d = el('div', 'apex-debug'); d.appendChild(el('h4', '', 'One solution. Try your own first.')); var p = el('pre', 'apex-pre'); p.textContent = active.solution; d.appendChild(p); out.appendChild(d); });
  var resetBtn = U.btn('Reset', 'btn-ghost', function () { input.value = active.starter; store.drafts[active.id] = active.starter; U.set(KEY, store); U.clear(out); });
  [checkBtn, hintBtn, solBtn, resetBtn].forEach(function (b) { bar.appendChild(b); });
  var note = el('p', 'soql-kbd', 'Tab indents. Ctrl + Enter checks. Text is not case sensitive, but field names must match exactly.');
  var out = el('div', 'soql-out apex-out'); out.setAttribute('aria-live', 'polite');
  [badge, title, prompt, fields, label, input, bar, note, out].forEach(function (n) { main.appendChild(n); });
  root.appendChild(main);

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); var s = input.selectionStart, en = input.selectionEnd; input.value = input.value.slice(0, s) + '  ' + input.value.slice(en); input.selectionStart = input.selectionEnd = s + 2; }
    else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); check(); }
  });
  input.addEventListener('input', function () { store.drafts[active.id] = input.value; U.set(KEY, store); });

  function showRec(rec) { return Object.keys(rec).map(function (k) { var v = rec[k]; return k + ' = ' + (v === null ? 'blank' : v === '' ? '""' : typeof v === 'string' ? '"' + v + '"' : String(v)); }).join(', '); }
  function expectText(ch, v) { return ch.kind === 'validation' ? (v ? 'Error: blocked' : 'Allowed') : typeof v === 'string' ? '"' + v + '"' : String(v); }
  function gotText(ch, x) { if (x.error) return 'Error: ' + x.error.message; if (x.typeError) return x.typeError; if (ch.kind === 'validation') return x.got === true ? 'Error: blocked' : x.got === false ? 'Allowed' : x.gotShown; return x.gotShown; }

  function check() {
    U.clear(out); U.activity();
    var r = E.runChallenge(active, input.value);
    if (r.compileError && r.results.every(function (x) { return x.error; })) {
      var b = el('div', 'soql-error'); b.appendChild(el('strong', '', 'Error in your formula')); b.appendChild(el('p', '', r.compileError.message));
      if (typeof r.compileError.pos === 'number') b.appendChild(el('p', 'soql-kbd', 'Near character ' + (r.compileError.pos + 1) + '.'));
      out.appendChild(b); return;
    }
    var wrap = el('div', 'soql-table-wrap'), t = el('table', 'soql-table apex-tests'), hr = el('tr');
    ['Test record', 'Expected', 'Your result', ''].forEach(function (h) { hr.appendChild(el('th', '', h)); }); t.appendChild(hr);
    var hidden = 0;
    r.results.forEach(function (x) {
      var tr = el('tr', x.pass ? 'ok' : 'bad');
      if (x.shown) { tr.appendChild(el('td', '', showRec(x.rec))); tr.appendChild(el('td', '', expectText(active, x.expect))); }
      else { hidden++; tr.appendChild(el('td', '', 'Hidden test ' + hidden)); tr.appendChild(el('td', '', x.pass ? '' : '(hidden)')); }
      tr.appendChild(el('td', '', x.shown || !x.pass ? gotText(active, x) : ''));
      tr.appendChild(el('td', '', x.pass ? '✓ pass' : '✗ fail'));
      t.appendChild(tr);
    });
    wrap.appendChild(t);
    var passed = r.results.filter(function (x) { return x.pass; }).length;
    out.appendChild(el('p', r.ok ? 'apex-result good' : 'apex-result bad', r.ok ? 'All ' + r.results.length + ' tests passed.' : passed + ' of ' + r.results.length + ' tests passed. Check the failing rows.'));
    out.appendChild(wrap);
    if (r.ok) { if (!store.solved[active.id]) { store.solved[active.id] = Date.now(); U.set(KEY, store); } updateList(); }
  }

  var side = el('div', 'apex-list'); root.appendChild(side);
  var lh = el('div', 'soql-ch-top'); lh.appendChild(el('h2', '', 'Challenges')); var prog = el('span', 'soql-progress'); lh.appendChild(prog); side.appendChild(lh);
  var cards = el('div', 'apex-cards'); side.appendChild(cards); var items = {};
  CH.forEach(function (c, i) {
    var card = el('button', 'apex-card'); card.type = 'button'; card.id = c.id;
    card.appendChild(el('span', 'soql-ch-num', String(i + 1)));
    var body = el('span', 'apex-card-body'); body.appendChild(el('strong', '', c.title));
    body.appendChild(el('span', 'soql-ch-level ' + c.level.toLowerCase(), c.level + ' · ' + (c.kind === 'validation' ? 'validation rule' : 'formula'))); card.appendChild(body);
    card.appendChild(el('span', 'soql-ch-done', 'Solved'));
    card.addEventListener('click', function () { select(c); main.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    cards.appendChild(card); items[c.id] = card;
  });
  function updateList() {
    var n = 0; CH.forEach(function (c) { var s = !!store.solved[c.id]; if (s) n++; items[c.id].classList.toggle('solved', s); items[c.id].classList.toggle('current', !!active && active.id === c.id); });
    prog.textContent = n + ' of ' + CH.length + ' solved';
  }
  function select(c) {
    active = c; U.clear(out);
    badge.textContent = c.kind === 'validation' ? 'Validation rule' : 'Formula field, returns ' + ({ text: 'Text', number: 'Number', date: 'Date', checkbox: 'Checkbox' })[c.returnType]; badge.className = 'soql-ch-level ' + c.level.toLowerCase();
    title.textContent = c.title; prompt.textContent = c.ask;
    fields.textContent = 'Fields you can use: ' + Object.keys(c.schema).map(function (k) { return k + ' (' + ({ text: 'text', number: 'number', date: 'date', picklist: 'picklist', checkbox: 'checkbox' })[c.schema[k]] + ')'; }).join(', ') + '.';
    input.value = store.drafts[c.id] || c.starter;
    updateList(); history.replaceState(null, '', '#' + c.id);
  }
  var h = location.hash.slice(1), start = CH.filter(function (c) { return c.id === h; })[0] || CH[0];
  select(start);
})();
