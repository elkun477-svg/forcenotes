/* Bug hunt page: click the faulty line. Progress stays in this browser (fn-bug-v1). */
(function () {
  var root = document.getElementById('bugApp'), D = window.FN_BUGHUNT, U = window.FNUI;
  if (!root || !D || !U) return;
  var el = U.el, KEY = 'fn-bug-v1', store = U.get(KEY, { solved: {} }); if (!store.solved) store.solved = {};
  var active = null, finished = false, wrong = 0;

  var listHead = el('div', 'soql-ch-top'); listHead.appendChild(el('h2', '', 'Snippets')); var prog = el('span', 'soql-progress'); listHead.appendChild(prog);
  var cards = el('div', 'apex-cards bh-cards'); var items = {};
  var stage = el('div', 'bh-stage'); stage.setAttribute('aria-live', 'polite');
  root.appendChild(stage); root.appendChild(listHead); root.appendChild(cards);

  D.forEach(function (c, i) {
    var card = el('button', 'apex-card'); card.type = 'button';
    card.appendChild(el('span', 'soql-ch-num', String(i + 1)));
    var body = el('span', 'apex-card-body'); body.appendChild(el('strong', '', c.title)); body.appendChild(el('span', 'soql-ch-level ' + c.level.toLowerCase(), c.level + ' · ' + c.tag)); card.appendChild(body);
    card.appendChild(el('span', 'soql-ch-done', 'Found'));
    card.addEventListener('click', function () { select(c); stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    cards.appendChild(card); items[c.id] = card;
  });
  function updateList() {
    var n = 0; D.forEach(function (c) { var s = !!store.solved[c.id]; if (s) n++; items[c.id].classList.toggle('solved', s); items[c.id].classList.toggle('current', !!active && active.id === c.id); });
    prog.textContent = n + ' of ' + D.length + ' found';
  }

  function mascot(src, alt) { var i = el('img', 'mascot mascot-sm'); i.src = src; i.alt = alt || ''; i.width = 56; i.height = 56; return i; }
  function pre(lines) { var p = el('pre', 'apex-pre'); p.textContent = lines.join('\n'); return p; }

  function select(c) {
    active = c; finished = false; wrong = 0; U.clear(stage);
    var head = el('div', 'bh-head');
    head.appendChild(el('span', 'soql-ch-level ' + c.level.toLowerCase(), c.level));
    head.appendChild(el('h3', 'apex-title', c.title));
    stage.appendChild(head);
    stage.appendChild(el('p', 'apex-prompt', 'Click the line that has the problem. If you think the code is fine, say so.'));
    var code = el('ol', 'bh-code');
    var lineBtns = c.code.map(function (text, i) {
      var li = el('li'); var b = el('button', 'bh-line'); b.type = 'button'; b.setAttribute('aria-label', 'Line ' + (i + 1) + ': ' + text);
      var t = el('code'); t.textContent = text || ' '; b.appendChild(t);
      b.addEventListener('click', function () { guess(i + 1, b); });
      li.appendChild(b); code.appendChild(li); return b;
    });
    stage.appendChild(code);
    var bar = el('div', 'soql-bar');
    var clean = U.btn('No bug here', 'btn-ghost', function () { guess(0, clean); });
    var give = U.btn('Show me', 'btn-ghost', function () { finish(false); });
    bar.appendChild(clean); bar.appendChild(give); stage.appendChild(bar);
    var fb = el('div', 'bh-fb'); stage.appendChild(fb);
    stage._lineBtns = lineBtns; stage._fb = fb; stage._bar = bar;
    updateList(); history.replaceState(null, '', '#' + c.id);
  }

  function guess(n, node) {
    if (finished) return;
    U.activity();
    var fb = stage._fb; U.clear(fb);
    if (n === active.bug) { finish(true, n); return; }
    wrong++; node.classList.add('miss');
    var box = el('div', 'bh-note bad');
    box.appendChild(mascot('null-bug-confused.svg', ''));
    var t = el('div'); t.appendChild(el('strong', '', n === 0 ? 'There is a bug in this one.' : 'Not that line.'));
    t.appendChild(el('p', '', wrong >= 2 ? 'Tough one. Want me to show you?' : 'Look again. Think about what happens with many records, empty values, or other orgs.')); box.appendChild(t);
    fb.appendChild(box);
  }

  function finish(found, n) {
    finished = true; var fb = stage._fb; U.clear(fb);
    stage._lineBtns.forEach(function (b, i) { b.disabled = true; if (i + 1 === active.bug) b.classList.add('hit'); });
    [].forEach.call(stage._bar.querySelectorAll('button'), function (b) { b.disabled = true; });
    var box = el('div', 'bh-note ' + (found ? 'good' : 'info'));
    box.appendChild(mascot(found ? 'null-bug.svg' : 'null-bug-confused.svg', ''));
    var t = el('div');
    t.appendChild(el('strong', '', found ? (active.bug === 0 ? 'Correct: this code is fine.' : 'Found it: line ' + active.bug + '.') : (active.bug === 0 ? 'This one is clean.' : 'The problem is on line ' + active.bug + '.')));
    t.appendChild(el('p', 'bh-quip', '“' + active.quip + '” Null'));
    t.appendChild(el('p', '', active.why)); box.appendChild(t); fb.appendChild(box);
    if (active.fix.length) { var f = el('div', 'apex-debug'); f.appendChild(el('h4', '', 'A safer version')); f.appendChild(pre(active.fix)); fb.appendChild(f); }
    if (found && !store.solved[active.id]) { store.solved[active.id] = Date.now(); U.set(KEY, store); }
    var next = null; for (var i = 1; i <= D.length; i++) { var c = D[(D.indexOf(active) + i) % D.length]; if (!store.solved[c.id]) { next = c; break; } }
    var acts = el('div', 'soql-bar');
    if (next) acts.appendChild(U.btn('Next snippet', 'btn-primary', function () { select(next); }));
    else acts.appendChild(el('p', 'apex-result good', 'You have found every bug. Null is very impressed.'));
    fb.appendChild(acts); updateList();
  }

  var h = location.hash.slice(1), startAt = D.filter(function (c) { return c.id === h; })[0] || D.filter(function (c) { return !store.solved[c.id]; })[0] || D[0];
  select(startAt);
})();
