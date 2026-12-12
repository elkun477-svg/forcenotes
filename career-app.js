/* Career hub: remembers which checklist items you ticked (fn-career-v1, this browser only). */
(function () {
  var KEY = 'fn-career-v1', s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
  var boxes = [].slice.call(document.querySelectorAll('input[data-k]'));
  function prog() {
    var g = {};
    boxes.forEach(function (b) { var k = b.getAttribute('data-k').split(':')[0]; g[k] = g[k] || { n: 0, d: 0 }; g[k].n++; if (b.checked) g[k].d++; });
    [].forEach.call(document.querySelectorAll('[data-prog]'), function (p) {
      var x = g[p.getAttribute('data-prog')]; if (!x) return;
      p.textContent = x.d + ' of ' + x.n + ' done' + (x.d === x.n ? '. Nicely done.' : '');
    });
  }
  boxes.forEach(function (b) {
    b.checked = !!s[b.getAttribute('data-k')];
    b.addEventListener('change', function () {
      if (b.checked) s[b.getAttribute('data-k')] = Date.now(); else delete s[b.getAttribute('data-k')];
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
      prog();
      if (window.fnBadgeCheck) window.fnBadgeCheck();
    });
  });
  prog();
})();
