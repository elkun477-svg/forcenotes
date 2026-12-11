/* Data model builder page: pick the relationship type and watch the diagram change. Progress stays in this browser (fn-dm-v1). */
(function () {
  var root = document.getElementById('dmApp'), D = window.FN_DM, U = window.FNUI;
  if (!root || !D || !U) return;
  var el = U.el, KEY = 'fn-dm-v1', store = U.get(KEY, { solved: {} }); if (!store.solved) store.solved = {};
  var NS = 'http://www.w3.org/2000/svg', active = null, chosen = null, done = false;

  var stage = el('div', 'dm-stage'); stage.setAttribute('aria-live', 'polite');
  var listHead = el('div', 'soql-ch-top'); listHead.appendChild(el('h2', '', 'Requirements')); var prog = el('span', 'soql-progress'); listHead.appendChild(prog);
  var cards = el('div', 'apex-cards bh-cards'); var items = {};
  [stage, listHead, cards].forEach(function (n) { root.appendChild(n); });
  D.CHALLENGES.forEach(function (c, i) {
    var card = el('button', 'apex-card'); card.type = 'button';
    card.appendChild(el('span', 'soql-ch-num', String(i + 1)));
    var body = el('span', 'apex-card-body'); body.appendChild(el('strong', '', c.title)); body.appendChild(el('span', 'soql-ch-level ' + c.level.toLowerCase(), c.level)); card.appendChild(body);
    card.appendChild(el('span', 'soql-ch-done', 'Right'));
    card.addEventListener('click', function () { select(c); stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    cards.appendChild(card); items[c.id] = card;
  });
  function updateList() {
    var n = 0; D.CHALLENGES.forEach(function (c) { var s = !!store.solved[c.id]; if (s) n++; items[c.id].classList.toggle('solved', s); items[c.id].classList.toggle('current', !!active && active.id === c.id); });
    prog.textContent = n + ' of ' + D.CHALLENGES.length + ' right';
  }

  function s(tag, attrs, text) { var n = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); if (text !== undefined) n.textContent = text; return n; }
  function box(x, y, w, label, cls) { var g = s('g'); g.appendChild(s('rect', { x: x, y: y, width: w, height: 44, rx: 6, class: 'dm-box ' + (cls || '') })); g.appendChild(s('text', { x: x + w / 2, y: y + 27, 'text-anchor': 'middle', class: 'dm-text' }, label)); return g; }
  function diagram(c, type) {
    var svg = s('svg', { viewBox: '0 0 560 150', class: 'dm-svg', role: 'img', 'aria-label': 'Diagram of the ' + (type ? type : 'chosen') + ' relationship between ' + c.a + ' and ' + c.b });
    svg.appendChild(s('defs', {})); var defs = svg.firstChild;
    var mk = s('marker', { id: 'dmArrow', viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }); mk.appendChild(s('path', { d: 'M0 0L10 5L0 10z', class: 'dm-arrowhead' })); defs.appendChild(mk);
    var lab = function (x, y, t) { svg.appendChild(s('text', { x: x, y: y, 'text-anchor': 'middle', class: 'dm-note' }, t)); };
    if (type === 'm2m') {
      svg.appendChild(box(10, 53, 150, c.a)); svg.appendChild(box(205, 53, 150, 'Junction object', 'junction')); svg.appendChild(box(400, 53, 150, c.b));
      svg.appendChild(s('line', { x1: 205, y1: 75, x2: 160, y2: 75, class: 'dm-line solid', 'marker-end': 'url(#dmArrow)' })); svg.appendChild(s('line', { x1: 355, y1: 75, x2: 400, y2: 75, class: 'dm-line solid', 'marker-start': 'url(#dmArrow)' }));
      lab(182, 66, 'M-D'); lab(378, 66, 'M-D'); lab(280, 125, 'Two master-detail links; the junction holds the extra fields');
    } else if (type === 'self') {
      svg.appendChild(box(205, 70, 150, c.a)); svg.appendChild(s('path', { d: 'M230 70C230 20 330 20 330 66', class: 'dm-line dashed', fill: 'none', 'marker-end': 'url(#dmArrow)' }));
      lab(280, 22, 'Parent (optional)'); lab(280, 135, 'Each record can point at another record of the same object');
    } else {
      svg.appendChild(box(10, 53, 190, c.a)); svg.appendChild(box(360, 53, 190, c.b));
      if (type) { var md = type === 'md'; svg.appendChild(s('line', { x1: 360, y1: 75, x2: 200, y2: 75, class: 'dm-line ' + (md ? 'solid' : 'dashed'), 'marker-end': 'url(#dmArrow)' })); lab(280, 66, md ? 'Master-detail' : 'Lookup'); lab(280, 125, md ? 'The detail ' + c.b + ' belongs to its ' + c.a : 'Each ' + c.b + ' may point at a ' + c.a); }
      else lab(280, 125, 'Choose a relationship type below');
    }
    return svg;
  }

  function select(c) {
    active = c; chosen = null; done = false; U.clear(stage);
    stage.appendChild(el('span', 'soql-ch-level ' + c.level.toLowerCase(), c.level));
    stage.appendChild(el('h3', 'apex-title', c.title));
    stage.appendChild(el('p', 'apex-prompt', c.story));
    var dwrap = el('div', 'dm-diagram'); dwrap.appendChild(diagram(c, null)); stage.appendChild(dwrap);
    var opts = el('div', 'dm-types'); stage.appendChild(opts);
    var facts = el('div', 'dm-facts'); stage.appendChild(facts);
    var fb = el('div', 'bh-fb'); var acts = el('div', 'soql-bar');
    var buttons = {};
    D.TYPES.forEach(function (t) {
      var b = el('button', 'dm-type'); b.type = 'button'; b.appendChild(el('strong', '', t.label)); b.appendChild(el('span', '', t.short));
      b.addEventListener('click', function () {
        if (done) return; chosen = t.id; U.clear(dwrap); dwrap.appendChild(diagram(c, t.id));
        Object.keys(buttons).forEach(function (k) { buttons[k].classList.toggle('on', k === t.id); });
        U.clear(facts); var tbl = el('table', 'dm-table');
        t.facts.forEach(function (f) { var tr = el('tr'); tr.appendChild(el('th', '', f[0])); tr.appendChild(el('td', '', f[1])); tbl.appendChild(tr); }); facts.appendChild(tbl);
        useBtn.disabled = false;
      });
      buttons[t.id] = b; opts.appendChild(b);
    });
    var useBtn = U.btn('Use this relationship', 'btn-primary', function () {
      if (!chosen || done) return; done = true; U.activity(); useBtn.disabled = true; U.clear(fb);
      var ok = chosen === c.answer;
      Object.keys(buttons).forEach(function (k) { buttons[k].disabled = true; if (k === c.answer) buttons[k].classList.add('right'); else if (k === chosen) buttons[k].classList.add('wrong'); });
      var box2 = el('div', 'scen-fb show ' + (ok ? 'good' : 'bad')); box2.appendChild(el('strong', '', ok ? 'That works.' : 'Not the best fit.'));
      box2.appendChild(el('p', '', (!ok && c.why[chosen] ? c.why[chosen] + ' ' : '') + c.explain)); fb.appendChild(box2);
      if (ok && !store.solved[c.id]) { store.solved[c.id] = Date.now(); U.set(KEY, store); }
      var next = null; for (var i = 1; i <= D.CHALLENGES.length; i++) { var x = D.CHALLENGES[(D.CHALLENGES.indexOf(c) + i) % D.CHALLENGES.length]; if (!store.solved[x.id]) { next = x; break; } }
      if (next) acts.appendChild(U.btn('Next requirement', 'btn-primary', function () { select(next); }));
      updateList();
    });
    useBtn.disabled = true; acts.appendChild(useBtn); stage.appendChild(acts); stage.appendChild(fb);
    updateList(); history.replaceState(null, '', '#' + c.id);
  }
  var h = location.hash.slice(1), startAt = D.CHALLENGES.filter(function (c) { return c.id === h; })[0] || D.CHALLENGES.filter(function (c) { return !store.solved[c.id]; })[0] || D.CHALLENGES[0];
  select(startAt);
})();
