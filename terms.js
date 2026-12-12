/* Glossary hover cards. On articles and topic pages, the first mention of each glossary term gets a dotted underline and a small card
 * with the definition (hover, focus or tap). Definitions come from term-data.js, which is generated from the glossary page. No tracking. */
(function () {
  var file = location.pathname.split('/').pop() || 'index.html';
  var TOPIC = /^(platform-crm-basics|data-model-relationships|security-sharing|automation|apex-development|architecture-integration|design-patterns|how-records-connect|roadmap)\.html$/;
  var isArticle = /^trending-\d+\.html$/.test(file);
  if (!isArticle && !TOPIC.test(file)) return;
  var MAX = 14;

  function start() {
    var roots = [].slice.call(document.querySelectorAll(isArticle ? '.article-content' : '.prose'));
    if (!roots.length || !window.FN_TERMS) return;
    function esc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    var terms = window.FN_TERMS.map(function (t) {
      var res = t.a.map(function (x) { var acr = /[A-Z]{2,}|[a-z][A-Z]/.test(x); return new RegExp('(^|[^A-Za-z0-9_-])(' + esc(x) + ')(s|es)?(?![A-Za-z0-9_-])', acr ? '' : 'i'); });
      return { t: t, res: res, done: false, len: Math.max.apply(null, t.a.map(function (x) { return x.length; })) };
    }).sort(function (a, b) { return b.len - a.len; });
    function find(x, text) { var best = null; x.res.forEach(function (re) { var m = re.exec(text); if (m && (!best || m.index < best.index)) best = m; }); return best; }
    var SKIPTAG = /^(A|H1|H2|H3|H4|H5|H6|CODE|PRE|BUTTON|SCRIPT|STYLE|TEXTAREA|SVG|SUMMARY|LABEL|INPUT|SELECT|TH)$/;
    var used = 0;
    roots.forEach(function (r) {
      var walker = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          if (!n.nodeValue || n.nodeValue.length < 3) return NodeFilter.FILTER_REJECT;
          for (var p = n.parentNode; p && p !== r; p = p.parentNode) { if (SKIPTAG.test(p.nodeName) || (p.classList && (p.classList.contains('fn-term') || p.classList.contains('nb-mark')))) return NodeFilter.FILTER_REJECT; }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        if (used >= MAX) return;
        var hits = [];
        terms.forEach(function (x) { if (x.done) return; var m = find(x, node.nodeValue); if (m) hits.push({ x: x, i: m.index + m[1].length, s: m[2] + (m[3] || '') }); });
        if (!hits.length) return;
        hits.sort(function (a, b) { return a.i - b.i; });
        var taken = [], keep = [];
        hits.forEach(function (h) { var end = h.i + h.s.length; if (taken.every(function (r2) { return end <= r2[0] || h.i >= r2[1]; }) && used + keep.length < MAX) { taken.push([h.i, end]); keep.push(h); } });
        if (!keep.length) return;
        var text = node.nodeValue, frag = document.createDocumentFragment(), pos = 0;
        keep.forEach(function (h) {
          if (h.i > pos) frag.appendChild(document.createTextNode(text.slice(pos, h.i)));
          var s = document.createElement('span'); s.className = 'fn-term'; s.tabIndex = 0; s.setAttribute('role', 'button');
          s.setAttribute('data-id', h.x.t.id); s.textContent = h.s; frag.appendChild(s); pos = h.i + h.s.length; h.x.done = true; used++;
        });
        if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
        node.parentNode.replaceChild(frag, node);
      });
    });
    if (!used) return;
    var byId = {}; window.FN_TERMS.forEach(function (t) { byId[t.id] = t; });
    var tip = document.createElement('div'); tip.className = 'fn-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.appendChild(tip);
    var cur = null, hideT = 0;
    function show(el) {
      var t = byId[el.getAttribute('data-id')]; if (!t) return;
      clearTimeout(hideT); cur = el; tip.textContent = '';
      var h = document.createElement('strong'); h.textContent = t.t; var p = document.createElement('p'); p.textContent = t.d;
      var a = document.createElement('a'); a.href = 'glossary.html#' + t.id; a.textContent = 'In the glossary \u2192';
      tip.appendChild(h); tip.appendChild(p); tip.appendChild(a); tip.hidden = false;
      var r = el.getBoundingClientRect(), w = tip.offsetWidth, hh = tip.offsetHeight;
      var left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
      var top = r.top - hh - 8 >= 8 ? r.top - hh - 8 : r.bottom + 8;
      tip.style.left = left + window.pageXOffset + 'px'; tip.style.top = top + window.pageYOffset + 'px';
      el.setAttribute('aria-describedby', 'fn-tip'); tip.id = 'fn-tip';
    }
    function hide() { tip.hidden = true; if (cur) cur.removeAttribute('aria-describedby'); cur = null; }
    document.addEventListener('mouseover', function (e) { var t = e.target.closest && e.target.closest('.fn-term'); if (t) show(t); else if (e.target.closest && e.target.closest('.fn-tip')) clearTimeout(hideT); });
    document.addEventListener('mouseout', function (e) { if (e.target.closest && (e.target.closest('.fn-term') || e.target.closest('.fn-tip'))) { clearTimeout(hideT); hideT = setTimeout(hide, 220); } });
    document.addEventListener('focusin', function (e) { var t = e.target.closest && e.target.closest('.fn-term'); if (t) show(t); });
    document.addEventListener('focusout', function (e) { if (e.target.closest && e.target.closest('.fn-term')) hideT = setTimeout(function () { if (!tip.contains(document.activeElement)) hide(); }, 150); });
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('.fn-term'); if (t) { if (cur === t && !tip.hidden) hide(); else show(t); } else if (!e.target.closest('.fn-tip')) hide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
    window.addEventListener('scroll', hide, { passive: true });
  }
  if (window.FN_TERMS) start();
  else { var s = document.createElement('script'); s.src = 'term-data.js'; s.onload = start; document.head.appendChild(s); }
})();
