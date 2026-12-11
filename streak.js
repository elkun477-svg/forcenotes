/* Daily study streak. Any practice action calls window.fnActivity(); one day with activity keeps the streak alive.
 * Stored only in this browser (fn-streak-v1): { days: { 'YYYY-MM-DD': count } }. */
(function () {
  var KEY = 'fn-streak-v1';
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.days && typeof s.days === 'object') return s; } catch (e) { /* ignore */ } return { days: {} }; }
  function save(s) {
    var keys = Object.keys(s.days).sort();
    if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(function (k) { delete s.days[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
  }
  function stats() {
    var s = load(), today = new Date(), d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var doneToday = !!s.days[dayKey(d)];
    var cur = 0, probe = new Date(d);
    if (!doneToday) probe.setDate(probe.getDate() - 1);          // a streak is still alive until the end of today
    while (s.days[dayKey(probe)]) { cur++; probe.setDate(probe.getDate() - 1); }
    var keys = Object.keys(s.days).sort(), best = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      var p = k.split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2]);
      if (prev && Math.round((dt - prev) / 86400000) === 1) run++; else run = 1;
      if (run > best) best = run; prev = dt;
    });
    var week = 0, weekDays = []; for (var i = 6; i >= 0; i--) { var x = new Date(d); x.setDate(x.getDate() - i); var on = !!s.days[dayKey(x)]; weekDays.push(on); if (on) week++; }
    return { current: cur, best: Math.max(best, cur), doneToday: doneToday, week: week, weekDays: weekDays, total: keys.length };
  }
  window.fnActivity = function () { var s = load(), k = dayKey(new Date()); s.days[k] = (s.days[k] || 0) + 1; save(s); if (window.fnBadgeCheck) window.fnBadgeCheck(); };
  window.fnStreak = stats;
})();
