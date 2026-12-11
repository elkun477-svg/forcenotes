/* Scenario walkthroughs. Progress (best score per scenario) is stored in this browser only (fn-scen-v1). */
(function () {
  var root = document.getElementById('scenApp'), D = window.FN_SCENARIOS;
  if (!root || !D) return;
  var KEY = 'fn-scen-v1', store = load();
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.done) return s; } catch (e) { /* ignore */ } return { done: {} }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function btn(text, cls, fn) { var b = el('button', 'btn ' + (cls || 'btn-ghost'), text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function max(sc) { return sc.steps.length * 2; }

  function home() {
    clear(root);
    var n = Object.keys(store.done).filter(function (k) { return D.some(function (s) { return s.id === k; }); }).length;
    var top = el('div', 'soql-ch-top'); top.appendChild(el('h2', '', 'Choose a scenario')); top.appendChild(el('span', 'soql-progress', n + ' of ' + D.length + ' completed')); root.appendChild(top);
    var grid = el('div', 'scen-grid');
    D.forEach(function (s) {
      var c = el('button', 'scen-card'); c.type = 'button';
      var head = el('span', 'scen-card-head'); head.appendChild(el('span', 'soql-ch-level', s.level)); head.appendChild(el('span', 'scen-time', s.time)); c.appendChild(head);
      c.appendChild(el('strong', '', s.title));
      var best = store.done[s.id];
      c.appendChild(el('span', 'scen-best' + (best ? ' on' : ''), best ? 'Best: ' + best.best + ' of ' + max(s) : 'Not tried yet'));
      c.addEventListener('click', function () { play(s); window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY - 90); });
      grid.appendChild(c);
    });
    root.appendChild(grid);
    if (location.hash) history.replaceState(null, '', location.pathname);
  }

  function play(s) {
    var i = 0, score = 0, log = [], orders = {};
    function shuffled(k, n) { if (!orders[k]) { var a = []; for (var x = 0; x < n; x++) a.push(x); for (var y = n - 1; y > 0; y--) { var r = Math.floor(Math.random() * (y + 1)), t = a[y]; a[y] = a[r]; a[r] = t; } orders[k] = a; } return orders[k]; }
    history.replaceState(null, '', '#' + s.id);
    function render() {
      clear(root);
      var bar = el('div', 'scen-bar'); bar.appendChild(btn('← All scenarios', 'btn-ghost', home)); bar.appendChild(el('span', 'scen-step', i < s.steps.length ? 'Decision ' + (i + 1) + ' of ' + s.steps.length : 'Summary')); root.appendChild(bar);
      var card = el('div', 'scen-play');
      card.appendChild(el('h2', '', s.title));
      card.appendChild(el('p', 'scen-ask', s.ask));
      if (i >= s.steps.length) return summary(card);
      var st = s.steps[i], ord = shuffled(i, s.steps[i].opts.length), opts = ord.map(function (ix) { return st.opts[ix]; });
      card.appendChild(el('h3', 'scen-q', st.q));
      var list = el('div', 'scen-opts'), fb = el('div', 'scen-fb'); fb.setAttribute('aria-live', 'polite');
      var locked = false;
      opts.forEach(function (o) {
        var b = el('button', 'scen-opt', o.t); b.type = 'button';
        b.addEventListener('click', function () {
          if (locked) return; locked = true;
          score += o.s; log.push(o.s); if (window.fnActivity) window.fnActivity();
          b.classList.add(o.s === 2 ? 'best' : o.s === 1 ? 'ok' : 'miss');
          Array.prototype.forEach.call(list.children, function (x, ix) { x.disabled = true; if (opts[ix].s === 2) x.classList.add('best'); });
          fb.className = 'scen-fb show ' + (o.s === 2 ? 'good' : o.s === 1 ? 'mid' : 'bad');
          fb.appendChild(el('strong', '', o.s === 2 ? 'Best choice' : o.s === 1 ? 'Works, with a catch' : 'Better to avoid'));
          fb.appendChild(el('p', '', o.fb));
          if (o.s < 2) { var best = st.opts.filter(function (x) { return x.s === 2; })[0]; if (best) fb.appendChild(el('p', 'scen-better', 'Strongest option: ' + best.t)); }
          fb.appendChild(btn(i + 1 < s.steps.length ? 'Next decision' : 'See the summary', 'btn-primary', function () { i++; render(); }));
        });
        list.appendChild(b);
      });
      card.appendChild(list); card.appendChild(fb); root.appendChild(card);
    }
    function summary(card) {
      var m = max(s), prev = store.done[s.id];
      var rec = { best: Math.max(score, prev ? prev.best : 0), last: score, t: Date.now() };
      store.done[s.id] = rec; save();
      card.appendChild(el('p', 'apex-result ' + (score >= m - 1 ? 'good' : 'bad'), 'You scored ' + score + ' of ' + m + '. Your best is ' + rec.best + '.'));
      card.appendChild(el('p', 'scen-sum', s.sum));
      var ul = el('ul', 'scen-links');
      s.links.forEach(function (l) { var li = el('li'), a = el('a', '', l[1]); a.href = l[0]; li.appendChild(a); ul.appendChild(li); });
      card.appendChild(el('h3', 'scen-q', 'Keep reading')); card.appendChild(ul);
      var acts = el('div', 'soql-bar');
      acts.appendChild(btn('Try again', 'btn-ghost', function () { i = 0; score = 0; log = []; orders = {}; render(); }));
      var idx = D.indexOf(s), next = D[idx + 1];
      if (next) acts.appendChild(btn('Next scenario', 'btn-primary', function () { play(next); }));
      acts.appendChild(btn('All scenarios', 'btn-ghost', home));
      card.appendChild(acts); root.appendChild(card);
    }
    render();
  }

  var h = location.hash.slice(1), start = D.filter(function (s) { return s.id === h; })[0];
  if (start) play(start); else home();
})();
