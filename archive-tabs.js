/* Trending archive: Latest / Editor's picks / Evergreen tabs. The full list stays in the HTML, so without JavaScript every article shows. */
(function () {
  var list = document.getElementById('archiveList'), P = window.FN_PICKS;
  if (!list || !P) return;
  var items = [].slice.call(list.querySelectorAll('.archive-item'));
  var count = document.getElementById('archiveCount');
  function num(a) { var m = /trending-(\d+)\.html/.exec(a.getAttribute('href') || ''); return m ? +m[1] : 0; }
  var TABS = [['latest', 'Latest', null], ['picks', 'Editor\u2019s picks', P.picks], ['evergreen', 'Evergreen', P.evergreen]];
  var bar = document.createElement('div'); bar.className = 'filter-tabs'; bar.setAttribute('role', 'tablist');
  var hint = document.createElement('p'); hint.className = 'lab-note'; hint.setAttribute('aria-live', 'polite');
  var HINT = { latest: '', picks: 'Articles worth reading even if you missed the week they came out.', evergreen: 'Explanations that should still be useful in a year.' };
  function show(key) {
    var tab = TABS.filter(function (t) { return t[0] === key; })[0] || TABS[0], ids = tab[2], n = 0;
    items.forEach(function (a) { var on = !ids || ids.indexOf(num(a)) > -1; a.hidden = !on; if (on) n++; });
    [].forEach.call(bar.children, function (b) { var on = b.dataset.k === tab[0]; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    if (count) count.textContent = n;
    hint.textContent = HINT[tab[0]];
    if (history.replaceState) history.replaceState(null, '', tab[0] === 'latest' ? location.pathname : '#' + tab[0]);
  }
  TABS.forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.className = 'filter-tab'; b.textContent = t[1]; b.dataset.k = t[0]; b.setAttribute('role', 'tab'); b.addEventListener('click', function () { show(t[0]); }); bar.appendChild(b); });
  list.parentNode.insertBefore(bar, list); list.parentNode.insertBefore(hint, list);
  var h = (location.hash || '').replace('#', ''); show(/^(picks|evergreen)$/.test(h) ? h : 'latest');
})();
