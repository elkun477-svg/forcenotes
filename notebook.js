/* My notebook: save pages, sections, glossary terms and interview questions, with notes. Stored only in this browser (fn-notebook-v1).
 * Loaded on every page. It adds a small Save button next to the breadcrumb, bookmarks beside section headings on topic pages,
 * bookmarks in the glossary and a Save button inside each interview answer. Exposes window.fnNotebook for the notebook page. */
(function () {
  var KEY = 'fn-notebook-v1';
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && v.items && typeof v.items === 'object') return v; } catch (e) { /* ignore */ } return { items: {}, pad: '' }; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } }
  var api = window.fnNotebook = {
    list: function () { var s = load(); return Object.keys(s.items).map(function (k) { return s.items[k]; }).sort(function (a, b) { return b.ts - a.ts; }); },
    has: function (id) { return !!load().items[id]; },
    add: function (it) { var s = load(); var old = s.items[it.id] || {}; s.items[it.id] = { id: it.id, kind: it.kind, title: it.title, url: it.url, ts: old.ts || Date.now(), note: old.note || '' }; save(s); changed(); },
    remove: function (id) { var s = load(); delete s.items[id]; save(s); changed(); },
    toggle: function (it) { if (api.has(it.id)) { api.remove(it.id); return false; } api.add(it); return true; },
    setNote: function (id, note) { var s = load(); if (s.items[id]) { s.items[id].note = note; save(s); } },
    getPad: function () { return load().pad || ''; },
    setPad: function (t) { var s = load(); s.pad = t; save(s); },
    clear: function () { var s = load(); s.items = {}; save(s); changed(); }
  };
  function changed() { try { document.dispatchEvent(new CustomEvent('fn-notebook')); } catch (e) { /* ignore */ } if (window.fnBadgeCheck) window.fnBadgeCheck(); }

  var file = location.pathname.split('/').pop() || 'index.html';
  if (file === 'notebook.html' || file === 'index.html' || file === '404.html') return;
  var SECTION_PAGES = /^(platform-crm-basics|data-model-relationships|security-sharing|automation|apex-development|architecture-integration|design-patterns|cheat-sheets|release-notes)\.html$/;
  function txt(n) { return (n.textContent || '').replace(/\s+/g, ' ').trim(); }

  function bind(btn, item, labels) {
    function paint() { var on = api.has(item.id); btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); if (labels) btn.textContent = on ? labels[1] : labels[0]; btn.title = on ? 'Saved in your notebook. Press to remove.' : 'Save to your notebook'; }
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); api.toggle(item); paint(); });
    document.addEventListener('fn-notebook', paint); paint();
  }
  function mark(item, label) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nb-mark';
    b.setAttribute('aria-label', 'Save ' + label + ' to notebook'); b.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h8a1 1 0 0 1 1 1v11l-5-3-5 3V3a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    bind(b, item); return b;
  }

  function init() {
    // 1. whole page
    var crumb = document.querySelector('.breadcrumb');
    if (crumb) {
      var h1 = document.querySelector('h1');
      var title = h1 ? txt(h1) : document.title.replace(/\s*\|\s*ForceNotes$/, '');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'nb-save';
      bind(b, { id: file, kind: 'page', title: title, url: file }, ['Save', 'Saved']);
      crumb.appendChild(b);
    }
    // 2. section headings on topic pages
    if (SECTION_PAGES.test(file)) {
      [].forEach.call(document.querySelectorAll('.wrap h2[id]'), function (h) {
        var t = txt(h); if (!t) return;
        h.appendChild(mark({ id: file + '#' + h.id, kind: 'section', title: t, url: file + '#' + h.id }, 'section "' + t + '"'));
      });
    }
    // 3. glossary
    if (file === 'glossary.html') {
      [].forEach.call(document.querySelectorAll('.gl-item'), function (it) {
        var dt = it.querySelector('dt'); if (!dt) return; var t = txt(dt);
        dt.appendChild(mark({ id: 'glossary.html#' + it.id, kind: 'term', title: t, url: 'glossary.html#' + it.id }, 'term "' + t + '"'));
      });
    }
    // 4. interview questions
    if (file === 'interview-questions.html') {
      var items = [].slice.call(document.querySelectorAll('.qa-item'));
      items.forEach(function (it) {
        var qid = it.dataset.qid, inner = it.querySelector('.qa-answer-inner'), qb = it.querySelector('.qa-question');
        if (!qid || !inner || !qb) return;
        var c = qb.cloneNode(true); [].forEach.call(c.querySelectorAll('.qa-toggle,.qa-check'), function (n) { n.remove(); });
        var item = { id: 'interview-questions.html?open=' + qid, kind: 'question', title: txt(c), url: 'interview-questions.html?open=' + qid };
        var row = document.createElement('p'); row.className = 'nb-row';
        var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'nb-save'; bind(b2, item, ['Save question', 'Saved to notebook']);
        row.appendChild(b2); inner.appendChild(row);
      });
      var open = new URLSearchParams(location.search).get('open');
      if (open) {
        var target = items.filter(function (it) { return it.dataset.qid === open; })[0];
        if (target) { if (!target.classList.contains('open')) target.classList.add('open'); setTimeout(function () { target.scrollIntoView({ block: 'center' }); }, 60); }
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
