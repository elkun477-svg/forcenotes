/* Homepage "Today's 10 minutes" card and study streak. Reads only this browser's saved progress (fn-* keys). */
(function () {
  var root = document.getElementById('todayCard'), T = window.FN_TODAY;
  if (!root || !T) return;
  var DAY = 86400000, now = Date.now();
  function get(k, f) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? f : v; } catch (e) { return f; } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function dueTime(r) { if (!r) return null; if (r.due) return r.due; if (r.b === undefined && r.l === false) return (r.t || 0) + DAY; return null; }

  var tasks = [];
  // 1. exam questions due for review
  var certs = get('fn-cert-v1', {}), bestCert = null, certDue = 0;
  Object.keys(certs).forEach(function (id) {
    var q = (certs[id] && certs[id].q) || {}, n = 0;
    Object.keys(q).forEach(function (k) { var d = dueTime(q[k]); if (d !== null && d <= now) n++; });
    certDue += n; if (n && (!bestCert || n > bestCert.n)) bestCert = { id: id, n: n };
  });
  if (certDue) tasks.push({ href: 'certifications.html#' + bestCert.id, t: 'Review ' + certDue + ' exam question' + (certDue === 1 ? '' : 's'), d: 'Questions you missed are due again. About ' + Math.max(2, Math.min(10, Math.ceil(certDue * 0.7))) + ' minutes.' });
  // 2. flashcards due
  var fc = get('fn-fc-v1', {}), fcDue = 0;
  Object.keys(fc).forEach(function (k) { if (fc[k] && fc[k].due && fc[k].due <= now) fcDue++; });
  if (fcDue) tasks.push({ href: 'interview-questions.html?flashcards=due', t: 'Flip ' + fcDue + ' interview flashcard' + (fcDue === 1 ? '' : 's'), d: 'Cards you marked "Not yet" are ready to try again.' });
  // daily challenge, once a day
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var nd = new Date(), todayKey = nd.getFullYear() + '-' + pad(nd.getMonth() + 1) + '-' + pad(nd.getDate());
  if (!((get('fn-daily-v1', { days: {} }).days || {})[todayKey])) tasks.push({ href: 'daily-challenge.html', t: 'Daily challenge', d: 'Three new questions, the same for everyone today. About 2 minutes.' });
  function left(key, total) { return Object.keys((get(key, { solved: {} }).solved) || {}).length < total; }
  // 3. rotate through the hands-on practice so each day feels different
  var soql = get('fn-soql-v1', { solved: {} }).solved || {}, apex = get('fn-apex-v1', { solved: {} }).solved || {}, scen = get('fn-scen-v1', { done: {} }).done || {};
  function next(list, done) { for (var i = 0; i < list.length; i++) if (!done[list[i].id]) return list[i]; return null; }
  var cand = [
    function () { var c = next(T.soql, soql); return c && { href: 'soql-practice.html#' + c.id, t: 'SOQL challenge: ' + c.title, d: 'Write one query. About 5 minutes.' }; },
    function () { var c = next(T.apex, apex); return c && { href: 'apex-practice.html#' + c.id, t: 'Apex exercise: ' + c.title, d: 'Write a short method and run its tests. About 8 minutes.' }; },
    function () { return left('fn-bug-v1', 12) && { href: 'bug-hunt.html', t: 'Bug hunt: find the flaw', d: 'Click the faulty line in a short snippet. About 3 minutes.' }; },
    function () { return left('fn-formula-v1', 12) && { href: 'formula-practice.html', t: 'Formula practice', d: 'Write one formula or validation rule. About 5 minutes.' }; },
    function () { return left('fn-flow-v1', 16) && { href: 'flow-practice.html', t: 'Flow practice: what happens?', d: 'Read a small flow and predict the result. About 3 minutes.' }; },
    function () { var c = next(T.scen, scen); return c && { href: 'scenarios.html#' + c.id, t: 'Scenario: ' + c.title, d: 'Three decisions with feedback. About ' + c.time + '.' }; }
  ];
  var start = Math.floor(now / DAY) % cand.length;
  for (var k = 0; k < cand.length && tasks.length < 3; k++) { var t = cand[(start + k) % cand.length](); if (t) tasks.push(t); }
  if (!tasks.length) tasks.push({ href: 'mock-interview.html', t: 'Run a mock interview round', d: 'You have finished every exercise. Keep sharp with random questions on a timer.' });
  tasks = tasks.slice(0, 3);

  var st = window.fnStreak ? window.fnStreak() : { current: 0, best: 0, doneToday: false, week: [], total: 0 };
  var head = el('div', 'today-head');
  var title = el('div'); title.appendChild(el('span', 'eyebrow', 'Today')); title.appendChild(el('h2', '', "Today's 10 minutes")); head.appendChild(title);
  var sb = el('div', 'today-streak' + (st.doneToday ? ' done' : ''));
  sb.appendChild(el('strong', '', String(st.current))); sb.appendChild(el('span', '', 'day streak'));
  var wk = el('span', 'today-week'); wk.setAttribute('aria-hidden', 'true');
  (st.weekDays || []).forEach(function (on) { wk.appendChild(el('i', on ? 'on' : '')); }); sb.appendChild(wk);
  head.appendChild(sb); root.appendChild(head);
  root.appendChild(el('p', 'today-note', st.doneToday ? 'You practised today, so your streak is safe. Add more if you like.' : st.current ? 'Practise today to keep your ' + st.current + '-day streak going.' : 'Pick one and start a streak. Any practice you do counts.'));
  var ul = el('ul', 'today-list');
  tasks.forEach(function (x) { var li = el('li'), a = el('a'); a.href = x.href; a.appendChild(el('strong', '', x.t)); a.appendChild(el('span', '', x.d)); li.appendChild(a); ul.appendChild(li); });
  root.appendChild(ul);
  var foot = el('p', 'today-foot'); var pa = el('a', '', 'See all my progress'); pa.href = 'progress.html'; foot.appendChild(pa);
  foot.appendChild(document.createTextNode(' · Saved only in this browser.')); root.appendChild(foot);
  root.hidden = false;
})();
