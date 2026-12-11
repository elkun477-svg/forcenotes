/* Study plans page. Tick-offs are saved in this browser only (fn-plans-v1). */
(function () {
  var root = document.getElementById('plansApp'), PLANS = window.FN_PLANS;
  if (!root || !PLANS) return;
  var KEY = 'fn-plans-v1', store = load();
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') return s; } catch (e) { /* ignore */ } return {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function doneCount(p) { var d = store[p.id] || {}; return p.steps.filter(function (s) { return d[s.id]; }).length; }
  function btn(text, cls, fn) { var b = el('button', 'btn ' + (cls || 'btn-ghost'), text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }

  function home() {
    clear(root); history.replaceState(null, '', location.pathname);
    var grid = el('div', 'plan-grid');
    PLANS.forEach(function (p) {
      var n = doneCount(p), card = el('article', 'plan-card');
      card.appendChild(el('span', 'cert-tag', p.length + ' · ' + p.level));
      card.appendChild(el('h3', '', p.title));
      card.appendChild(el('p', '', p.blurb));
      var bar = el('div', 'cert-bar'), fill = el('span'); fill.style.width = Math.round(n / p.steps.length * 100) + '%'; bar.appendChild(fill); card.appendChild(bar);
      card.appendChild(el('p', 'plan-meta', n ? n + ' of ' + p.steps.length + ' done' : p.steps.length + ' steps, nothing started'));
      card.appendChild(btn(n ? 'Continue plan' : 'Start this plan', 'btn-primary', function () { open(p.id); }));
      grid.appendChild(card);
    });
    root.appendChild(grid);
  }

  function open(id) {
    var p = PLANS.filter(function (x) { return x.id === id; })[0]; if (!p) return home();
    history.replaceState(null, '', '#' + id);
    clear(root);
    var back = btn('← All plans', 'btn-ghost cert-back', home); root.appendChild(back);
    root.appendChild(el('h2', '', p.title));
    root.appendChild(el('p', 'cert-note', p.blurb));
    var sum = el('div', 'plan-summary'), bar = el('div', 'cert-bar'), fill = el('span'); bar.appendChild(fill);
    var txt = el('p', 'plan-meta'); sum.appendChild(bar); sum.appendChild(txt); root.appendChild(sum);
    var next = el('div', 'plan-next'); root.appendChild(next);
    var list = el('ol', 'plan-list'); root.appendChild(list);

    function refresh() {
      var d = store[p.id] || {}, n = doneCount(p);
      fill.style.width = Math.round(n / p.steps.length * 100) + '%';
      txt.textContent = n + ' of ' + p.steps.length + ' done';
      var nx = p.steps.filter(function (s) { return !d[s.id]; })[0];
      clear(next);
      if (!nx) { next.appendChild(el('strong', '', 'Plan complete. ')); next.appendChild(document.createTextNode('Well done. Take a timed mock exam or interview round to confirm it.')); next.className = 'plan-next done'; }
      else { next.className = 'plan-next'; next.appendChild(el('strong', '', 'Next up: ')); next.appendChild(document.createTextNode(p.unit + ' ' + nx.id.slice(1) + '. ' + nx.text)); }
      [].forEach.call(list.children, function (li, i) { li.classList.toggle('done', !!d[p.steps[i].id]); li.classList.toggle('current', nx && p.steps[i].id === nx.id); });
    }
    p.steps.forEach(function (s) {
      var li = el('li', 'plan-step'), lab = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!(store[p.id] && store[p.id][s.id]);
      cb.addEventListener('change', function () { if (!store[p.id]) store[p.id] = {}; if (cb.checked) { store[p.id][s.id] = Date.now(); if (window.fnActivity) window.fnActivity(); } else delete store[p.id][s.id]; save(); refresh(); });
      lab.appendChild(cb);
      var body = el('span', 'plan-body');
      body.appendChild(el('span', 'plan-day', p.unit + ' ' + s.id.slice(1)));
      body.appendChild(el('span', 'plan-text', s.text));
      lab.appendChild(body); li.appendChild(lab);
      var a = el('a', 'plan-link', s.label + ' →'); a.href = s.href; li.appendChild(a);
      list.appendChild(li);
    });
    var foot = el('div', 'plan-foot');
    foot.appendChild(btn('Reset this plan', 'btn-ghost', function () { if (confirm('Clear your ticks for this plan on this device?')) { delete store[p.id]; save(); open(id); } }));
    root.appendChild(foot);
    refresh();
    window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY - 90);
  }

  var h = location.hash.slice(1);
  if (h && PLANS.some(function (p) { return p.id === h; })) open(h); else home();
  window.addEventListener('hashchange', function () { var x = location.hash.slice(1); if (x && PLANS.some(function (p) { return p.id === x; })) open(x); });
})();
