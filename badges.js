/* Badges and milestones, worked out from the progress already stored in this browser (fn-* keys). Nothing is uploaded.
 * Earned badges are remembered in fn-badges-v1. A small toast appears when a new one is earned, and a "fn-badge" event
 * fires so Null (on the homepage) can celebrate. The first run quietly records badges you had already earned. */
(function () {
  var KEY = 'fn-badges-v1';
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } }
  function count(o, field) { var s = o && (field ? o[field] : o); return s && typeof s === 'object' ? Object.keys(s).length : 0; }

  function stats() {
    var st = window.fnStreak ? window.fnStreak() : { best: 0, total: 0 };
    var cert = get('fn-cert-v1', {}), seen = 0, att = 0;
    Object.keys(cert).forEach(function (id) { seen += count(cert[id], 'q'); att += (cert[id].attempts || []).length; });
    var daily = get('fn-daily-v1', { days: {} }).days || {}, dailyKeys = Object.keys(daily);
    return {
      streakBest: st.best || 0, active: st.total || 0,
      apex: count(get('fn-apex-v1', {}), 'solved'), soql: count(get('fn-soql-v1', {}), 'solved'), scen: count(get('fn-scen-v1', {}), 'done'),
      mock: (get('fn-mock-v1', { rounds: [] }).rounds || []).length, examQs: seen, studied: (get('fn-studied-v1', []) || []).length,
      share: count(get('fn-share-v1', {}), 'solved'), formula: count(get('fn-formula-v1', {}), 'solved'), bug: count(get('fn-bug-v1', {}), 'solved'),
      flow: count(get('fn-flow-v1', {}), 'solved'), dm: count(get('fn-dm-v1', {}), 'solved'),
      notes: count(get('fn-notebook-v1', {}), 'items'), orgCheck: get('fn-orgcheck-v1', {}).done ? 1 : 0, career: count(get('fn-career-v1', {})), guide: get('fn-guide-v1', {}).q1 ? 1 : 0,
      dailyDays: dailyKeys.length, dailyPerfect: dailyKeys.filter(function (k) { return daily[k] && daily[k].s >= daily[k].of && daily[k].of > 0; }).length
    };
  }
  var T = { apex: 12, soql: 12, scen: 8, share: 6, formula: 12, bug: 12, flow: 16, dm: 8 };
  var ALL = [
    ['first-step', 'First step', 'Did your first practice activity', '1', function (s) { return s.active >= 1; }],
    ['streak-3', 'On a roll', 'A 3-day streak', '3', function (s) { return s.streakBest >= 3; }],
    ['streak-7', 'Week warrior', 'A 7-day streak', '7', function (s) { return s.streakBest >= 7; }],
    ['streak-30', 'Habit built', 'A 30-day streak', '30', function (s) { return s.streakBest >= 30; }],
    ['soql-1', 'First query', 'Solved a SOQL challenge', 'Q', function (s) { return s.soql >= 1; }],
    ['soql-all', 'Query master', 'Solved every SOQL challenge', 'QQ', function (s) { return s.soql >= T.soql; }],
    ['apex-1', 'Hello, Apex', 'Solved an Apex exercise', 'A', function (s) { return s.apex >= 1; }],
    ['apex-all', 'Apex ace', 'Solved every Apex exercise', 'AA', function (s) { return s.apex >= T.apex; }],
    ['formula-1', 'Formula starter', 'Solved a formula or validation challenge', 'f(x)', function (s) { return s.formula >= 1; }],
    ['formula-all', 'Formula wizard', 'Solved every formula challenge', 'ff', function (s) { return s.formula >= T.formula; }],
    ['bug-1', 'Bug spotter', 'Found a bug in the bug hunt', 'B', function (s) { return s.bug >= 1; }],
    ['bug-all', 'Exterminator', 'Found every bug', 'BB', function (s) { return s.bug >= T.bug; }],
    ['flow-1', 'Going with the flow', 'Answered a flow question right', 'F', function (s) { return s.flow >= 1; }],
    ['flow-all', 'Flow master', 'Answered every flow question right', 'FF', function (s) { return s.flow >= T.flow; }],
    ['share-1', 'Gatekeeper', 'Solved a sharing challenge', 'S', function (s) { return s.share >= 1; }],
    ['share-all', 'Sharing guru', 'Solved every sharing challenge', 'SS', function (s) { return s.share >= T.share; }],
    ['dm-all', 'Architect\'s eye', 'Chose the right relationship every time', 'DM', function (s) { return s.dm >= T.dm; }],
    ['scen-all', 'Scenario master', 'Completed every scenario', 'SC', function (s) { return s.scen >= T.scen; }],
    ['mock-1', 'Mock rookie', 'Finished a mock interview round', 'M', function (s) { return s.mock >= 1; }],
    ['mock-5', 'Interview regular', 'Finished 5 mock interview rounds', 'M5', function (s) { return s.mock >= 5; }],
    ['exam-50', 'Exam warm-up', 'Practised 50 exam questions', '50', function (s) { return s.examQs >= 50; }],
    ['studied-50', 'Study buddy', 'Marked 50 interview answers as studied', 'ST', function (s) { return s.studied >= 50; }],
    ['daily-1', 'Daily player', 'Played a daily challenge', 'D', function (s) { return s.dailyDays >= 1; }],
    ['daily-7', 'Seven dailies', 'Played the daily challenge on 7 different days', 'D7', function (s) { return s.dailyDays >= 7; }],
    ['daily-perfect', 'Perfect day', 'Got every daily question right', '3/3', function (s) { return s.dailyPerfect >= 1; }],
    ['notes-5', 'Note taker', 'Saved 5 items to your notebook', 'N5', function (s) { return s.notes >= 5; }],
    ['org-check', 'Org inspector', 'Finished the org health check', 'OC', function (s) { return s.orgCheck >= 1; }],
    ['career-10', 'Career builder', 'Ticked 10 items in the career hub', 'CH', function (s) { return s.career >= 10; }],
    ['cert-plan', 'Exam planner', 'Used the certification guide', 'CG', function (s) { return s.guide >= 1; }],
    ['all-rounder', 'All-rounder', 'Solved something in SOQL, Apex, formulas, the bug hunt and flows', '*', function (s) { return s.soql && s.apex && s.formula && s.bug && s.flow; }]
  ].map(function (b) { return { id: b[0], name: b[1], desc: b[2], mark: b[3], test: b[4] }; });

  var timer = 0;
  function toast(b) {
    var t = document.createElement('div'); t.className = 'badge-toast'; t.setAttribute('role', 'status');
    var m = document.createElement('span'); m.className = 'badge-mark'; m.textContent = b.mark;
    var x = document.createElement('div'); var s1 = document.createElement('strong'); s1.textContent = 'Badge earned: ' + b.name; var s2 = document.createElement('span'); s2.textContent = b.desc;
    x.appendChild(s1); x.appendChild(s2); t.appendChild(m); t.appendChild(x);
    var a = document.createElement('a'); a.href = 'progress.html#badges'; a.textContent = 'See all'; t.appendChild(a);
    document.body.appendChild(t); setTimeout(function () { t.classList.add('on'); }, 30);
    setTimeout(function () { t.classList.remove('on'); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 400); }, 5200);
  }
  function check() {
    var store = get(KEY, null), first = store === null; store = store || {};
    var s = stats(), fresh = [];
    ALL.forEach(function (b) { if (!store[b.id]) { var ok = false; try { ok = !!b.test(s); } catch (e) { /* ignore */ } if (ok) { store[b.id] = Date.now(); fresh.push(b); } } });
    if (fresh.length || first) { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } }
    if (fresh.length && !first) {
      fresh.slice(0, 3).forEach(function (b, i) { setTimeout(function () { toast(b); }, i * 1500); });
      try { window.dispatchEvent(new CustomEvent('fn-badge', { detail: { badges: fresh } })); } catch (e) { /* ignore */ }
    }
    return fresh;
  }
  function earned() { return get(KEY, {}) || {}; }
  window.FN_BADGES = { all: ALL, stats: stats, earned: earned, check: check, totals: T };
  window.fnBadgeCheck = function () { clearTimeout(timer); timer = setTimeout(check, 250); };
  window.addEventListener('load', function () { setTimeout(check, 700); });
})();
