/* The notebook page: lists what you saved (see notebook.js), lets you add a note to each item, keep a free-form pad, export and print. */
(function () {
  var root = document.getElementById('nbApp'), nb = window.fnNotebook;
  if (!root || !nb) return;
  var KINDS = [['all', 'All'], ['page', 'Pages'], ['section', 'Sections'], ['term', 'Terms'], ['question', 'Questions']];
  var KIND_LABEL = { page: 'Page', section: 'Section', term: 'Term', question: 'Question' };
  var filter = 'all', query = '';
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function nice(ts) { return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }

  var bar = el('div', 'nb-bar'), tabs = el('div', 'filter-tabs'), search = el('input', 'gl-filter'); search.type = 'search'; search.placeholder = 'Search your notebook'; search.setAttribute('aria-label', 'Search your notebook');
  var count = el('p', 'lab-note nb-count'); count.setAttribute('role', 'status');
  var list = el('div', 'nb-list');
  var acts = el('p', 'hub-links nb-actions');
  var exp = el('button', 'btn btn-ghost', 'Export as Markdown'); exp.type = 'button';
  var prt = el('button', 'btn btn-ghost', 'Print or save as PDF'); prt.type = 'button';
  var clr = el('button', 'btn btn-ghost', 'Remove all saved items'); clr.type = 'button';
  acts.appendChild(exp); acts.appendChild(prt); acts.appendChild(clr);

  var padBox = el('div', 'lab-panel nb-pad'); padBox.appendChild(el('h2', 'hub-h2', 'My notes'));
  padBox.appendChild(el('p', 'lab-note', 'A free-form pad for anything: questions to ask, gaps to fill, ideas. It saves as you type.'));
  var pad = el('textarea', 'nb-note nb-padarea'); pad.rows = 8; pad.value = nb.getPad(); pad.setAttribute('aria-label', 'My notes'); pad.placeholder = 'Type here\u2026';
  var padT = 0; pad.addEventListener('input', function () { clearTimeout(padT); padT = setTimeout(function () { nb.setPad(pad.value); }, 300); });
  padBox.appendChild(pad);

  KINDS.forEach(function (k) {
    var b = el('button', 'filter-tab' + (k[0] === 'all' ? ' active' : ''), k[1]); b.type = 'button'; b.dataset.k = k[0];
    b.addEventListener('click', function () { filter = k[0]; [].forEach.call(tabs.children, function (x) { x.classList.toggle('active', x === b); }); render(); });
    tabs.appendChild(b);
  });
  search.addEventListener('input', function () { query = search.value.trim().toLowerCase(); render(); });
  bar.appendChild(tabs); bar.appendChild(search);

  function render() {
    var all = nb.list(), shown = all.filter(function (i) { return (filter === 'all' || i.kind === filter) && (!query || (i.title + ' ' + (i.note || '')).toLowerCase().indexOf(query) > -1); });
    list.textContent = '';
    count.textContent = all.length ? shown.length + ' of ' + all.length + ' saved items' : '';
    bar.hidden = acts.hidden = !all.length;
    if (!all.length) {
      var e = el('div', 'lab-panel nb-empty'); e.appendChild(el('h3', '', 'Start your first page'));
      e.appendChild(el('p', 'lab-note', 'Open any page and press Save next to the breadcrumb, or bookmark a section, a glossary term or an interview question. Everything you save shows up here.'));
      var a = el('a', 'btn btn-primary', 'Browse the core pillars'); a.href = 'pillars.html'; e.appendChild(a); list.appendChild(e); return;
    }
    if (!shown.length) list.appendChild(el('p', 'lab-note', 'Nothing matches that search.'));
    shown.forEach(function (it) {
      var card = el('article', 'lab-panel nb-item'), head = el('div', 'nb-head');
      head.appendChild(el('span', 'lab-pill', KIND_LABEL[it.kind] || 'Item'));
      var a = el('a', 'nb-title', it.title); a.href = it.url; head.appendChild(a);
      head.appendChild(el('span', 'nb-date', nice(it.ts)));
      var rm = el('button', 'btn btn-ghost nb-rm', 'Remove'); rm.type = 'button'; rm.setAttribute('aria-label', 'Remove ' + it.title); rm.addEventListener('click', function () { nb.remove(it.id); });
      head.appendChild(rm); card.appendChild(head);
      var ta = el('textarea', 'nb-note'); ta.rows = 2; ta.value = it.note || ''; ta.placeholder = 'Add a note\u2026'; ta.setAttribute('aria-label', 'Note for ' + it.title);
      var t = 0; ta.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { nb.setNote(it.id, ta.value); }, 300); });
      card.appendChild(ta); list.appendChild(card);
    });
  }
  document.addEventListener('fn-notebook', render);

  function abs(u) { try { return new URL(u, location.href).href; } catch (e) { return u; } }
  exp.addEventListener('click', function () {
    var lines = ['# My ForceNotes notebook', '', 'Exported ' + new Date().toLocaleDateString('en-US'), ''];
    nb.list().forEach(function (i) { lines.push('- [' + i.title.replace(/[\[\]]/g, '') + '](' + abs(i.url) + ') (' + (KIND_LABEL[i.kind] || 'Item') + ', saved ' + nice(i.ts) + ')'); if (i.note) lines.push('  - ' + i.note.replace(/\n+/g, ' ')); });
    var p = nb.getPad(); if (p) { lines.push('', '## My notes', '', p); }
    var blob = new Blob([lines.join('\n') + '\n'], { type: 'text/markdown' }), a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'forcenotes-notebook.md'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  prt.addEventListener('click', function () { window.print(); });
  clr.addEventListener('click', function () { if (confirm('Remove all saved items? Your free-form notes stay.')) nb.clear(); });

  root.textContent = '';
  root.appendChild(bar); root.appendChild(count); root.appendChild(list); root.appendChild(acts); root.appendChild(padBox);
  render();
})();
