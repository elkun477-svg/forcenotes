/* My progress: reads everything ForceNotes saved in this browser (keys starting with fn-) and summarises it. Nothing leaves the device. */
(function () {
  var root = document.getElementById('progressApp');
  if (!root) return;
  var CERTS = window.FN_CERTS || {}, PLANS = window.FN_PLANS || [], SOQL = window.FN_SOQL_CHALLENGES || [];
  var DAY = 86400000;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function get(k, fallback) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? fallback : v; } catch (e) { return fallback; } }
  function pct(n, d) { return d ? Math.round(n / d * 100) : 0; }
  function btn(text, cls, fn) { var b = el('button', 'btn ' + (cls || 'btn-ghost'), text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
  function dueTime(r) { if (!r) return null; if (r.due) return r.due; if (r.b === undefined && r.l === false) return (r.t || 0) + DAY; return null; }
  function bar(p, low) { var b = el('div', 'cert-bar'), f = el('span'); f.style.width = p + '%'; if (low) f.className = 'low'; b.appendChild(f); return b; }
  function tile(num, label, sub) { var t = el('div', 'pg-tile'); t.appendChild(el('strong', '', num)); t.appendChild(el('span', '', label)); if (sub) t.appendChild(el('em', '', sub)); return t; }
  function section(title, intro) { var s = el('section', 'pg-section'); s.appendChild(el('h2', '', title)); if (intro) s.appendChild(el('p', 'cert-note', intro)); return s; }

  function render() {
    clear(root);
    var certStore = get('fn-cert-v1', {}), studied = get('fn-studied-v1', []), soql = get('fn-soql-v1', { solved: {} }), mock = get('fn-mock-v1', { rounds: [] }), plans = get('fn-plans-v1', {});
    var now = Date.now(), totalSeen = 0, totalRight = 0, totalDue = 0, attempts = 0, weak = [], dueByCert = [], certRows = [];

    Object.keys(CERTS).forEach(function (id) {
      var c = CERTS[id], cs = certStore[id]; if (!cs) return;
      var seen = 0, right = 0, due = 0, byDom = {};
      c.questions.forEach(function (q) {
        var r = cs.q && cs.q[q.id]; if (!r) return;
        seen++; var ok = r.l; if (ok) right++;
        var d = byDom[q.d] || (byDom[q.d] = { seen: 0, right: 0 }); d.seen++; if (ok) d.right++;
        var dt = dueTime(r); if (dt !== null && dt <= now) due++;
      });
      var best = null; (cs.attempts || []).forEach(function (a) { attempts++; if (a.mode === 'exam' && (best === null || a.pct > best)) best = a.pct; });
      if (!seen) return;
      totalSeen += seen; totalRight += right; totalDue += due;
      certRows.push({ c: c, seen: seen, right: right, best: best, due: due });
      if (due) dueByCert.push({ c: c, due: due });
      c.domains.forEach(function (d) { var x = byDom[d.id]; if (x && x.seen >= 3) weak.push({ c: c, d: d, seen: x.seen, p: pct(x.right, x.seen) }); });
    });

    var rounds = mock.rounds || [], studiedN = studied.length, solvedN = SOQL.filter(function (q) { return soql.solved && soql.solved[q.id]; }).length;
    var planDone = 0, planTotal = 0; PLANS.forEach(function (p) { planTotal += p.steps.length; planDone += p.steps.filter(function (s) { return plans[p.id] && plans[p.id][s.id]; }).length; });
    var any = totalSeen || studiedN || solvedN || rounds.length || planDone;

    if (!any) {
      var e = el('div', 'pg-empty');
      e.appendChild(el('h2', '', 'Nothing here yet'));
      e.appendChild(el('p', '', 'Your progress appears here once you practise. Try a quick quiz, solve a SOQL challenge, or start a study plan, then come back.'));
      var row = el('div', 'pg-links');
      [['certifications.html', 'Certification practice'], ['soql-practice.html', 'SOQL practice'], ['study-plans.html', 'Study plans'], ['mock-interview.html', 'Mock interview']].forEach(function (l) { var a = el('a', 'btn btn-ghost', l[1]); a.href = l[0]; row.appendChild(a); });
      e.appendChild(row); root.appendChild(e);
    } else {
      var tiles = el('div', 'pg-tiles');
      tiles.appendChild(tile(String(totalSeen), 'exam questions practised', totalSeen ? pct(totalRight, totalSeen) + '% last answered right' : ''));
      tiles.appendChild(tile(String(totalDue), 'due for review', totalDue ? 'ready now' : 'nothing due'));
      tiles.appendChild(tile(String(studiedN), 'interview answers studied', ''));
      tiles.appendChild(tile(solvedN + '/' + SOQL.length, 'SOQL challenges solved', ''));
      tiles.appendChild(tile(String(rounds.length), 'mock interview rounds', rounds.length ? 'last score ' + rounds[rounds.length - 1].score + '%' : ''));
      tiles.appendChild(tile(planTotal ? pct(planDone, planTotal) + '%' : '0%', 'study plan steps done', planDone + ' of ' + planTotal));
      root.appendChild(tiles);

      if (totalDue) {
        var s1 = section('Due for review today', 'Questions you missed come back after 1, 3 and 7 days. Clear them to lock them in.');
        var ul = el('ul', 'pg-list');
        dueByCert.forEach(function (x) { var li = el('li'); li.appendChild(el('span', '', x.c.name)); var a = el('a', 'btn btn-primary', 'Review ' + x.due + ' now'); a.href = 'certifications.html#' + x.c.id; li.appendChild(a); ul.appendChild(li); });
        s1.appendChild(ul); root.appendChild(s1);
      }
      if (weak.length) {
        weak.sort(function (a, b) { return a.p - b.p; });
        var s2 = section('Weakest exam sections', 'Sections where you have answered at least three questions, lowest first. Start here.');
        var ul2 = el('ul', 'pg-list');
        weak.slice(0, 6).forEach(function (w) {
          var li = el('li'); var l = el('span'); l.appendChild(el('strong', '', w.c.short)); l.appendChild(document.createTextNode(': ' + w.d.name));
          li.appendChild(l); var m = el('span', 'pg-meter'); m.appendChild(bar(w.p, w.p < w.c.exam.passing)); m.appendChild(el('em', '', w.p + '% (' + w.seen + ')')); li.appendChild(m);
          var a = el('a', 'plan-link', 'Practise →'); a.href = 'certifications.html#' + w.c.id; li.appendChild(a); ul2.appendChild(li);
        });
        s2.appendChild(ul2); root.appendChild(s2);
      }
      if (certRows.length) {
        var s3 = section('By certification');
        var tb = el('table', 'cert-table'), th = el('thead'), hr = el('tr');
        ['Exam', 'Practised', 'Accuracy', 'Best mock exam', 'Due'].forEach(function (h) { hr.appendChild(el('th', '', h)); }); th.appendChild(hr); tb.appendChild(th);
        var body = el('tbody');
        certRows.forEach(function (r) {
          var tr = el('tr'); var h = el('th'); var a = el('a', '', r.c.short); a.href = 'certifications.html#' + r.c.id; h.appendChild(a); tr.appendChild(h);
          tr.appendChild(el('td', '', r.seen + ' of ' + r.c.questions.length));
          var td = el('td'); var cell = el('div', 'cert-acc'); var p = pct(r.right, r.seen); cell.appendChild(bar(p, p < r.c.exam.passing)); cell.appendChild(el('span', '', p + '%')); td.appendChild(cell); tr.appendChild(td);
          tr.appendChild(el('td', '', r.best === null ? 'none yet' : r.best + '%')); tr.appendChild(el('td', '', String(r.due))); body.appendChild(tr);
        });
        tb.appendChild(body); var w = el('div', 'cert-table-wrap'); w.appendChild(tb); s3.appendChild(w); root.appendChild(s3);
      }
      if (rounds.length) {
        var s4 = section('Mock interview history', 'Your last rounds, newest first.');
        var ul4 = el('ul', 'pg-list');
        rounds.slice(-6).reverse().forEach(function (r) { var li = el('li'); li.appendChild(el('span', '', new Date(r.t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ': ' + r.n + ' questions')); var m = el('span', 'pg-meter'); m.appendChild(bar(r.score, r.score < 55)); m.appendChild(el('em', '', r.score + '%')); li.appendChild(m); ul4.appendChild(li); });
        s4.appendChild(ul4); root.appendChild(s4);
      }
      if (planTotal && planDone) {
        var s5 = section('Study plans');
        var ul5 = el('ul', 'pg-list');
        PLANS.forEach(function (p) { var n = p.steps.filter(function (s) { return plans[p.id] && plans[p.id][s.id]; }).length; if (!n) return; var li = el('li'); var a = el('a', '', p.title); a.href = 'study-plans.html#' + p.id; li.appendChild(a); var m = el('span', 'pg-meter'); m.appendChild(bar(pct(n, p.steps.length))); m.appendChild(el('em', '', n + ' of ' + p.steps.length)); li.appendChild(m); ul5.appendChild(li); });
        s5.appendChild(ul5); root.appendChild(s5);
      }
    }

    /* backup */
    var s6 = section('Back up or move your progress', 'Progress lives only in this browser. Export it to keep a copy, or to move to another device, then import it there.');
    var acts = el('div', 'pg-links'), msg = el('p', 'pg-msg'); msg.setAttribute('aria-live', 'polite');
    acts.appendChild(btn('Export my progress', 'btn-primary', function () {
      var out = { app: 'forcenotes', version: 1, exported: new Date().toISOString(), data: {} };
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('fn-') === 0 && k !== 'fn-theme') out.data[k] = localStorage.getItem(k); }
      var blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'forcenotes-progress-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      msg.textContent = 'Exported. Keep the file somewhere safe.';
    }));
    var file = el('input'); file.type = 'file'; file.accept = 'application/json,.json'; file.hidden = true;
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; if (!f) return;
      if (f.size > 2 * 1024 * 1024) { msg.textContent = 'That file is too large to be a ForceNotes backup.'; return; }
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var j = JSON.parse(rd.result);
          if (!j || j.app !== 'forcenotes' || !j.data || typeof j.data !== 'object') throw new Error('not a backup');
          var keys = Object.keys(j.data).filter(function (k) { return /^fn-[a-z0-9-]+$/.test(k) && k !== 'fn-theme' && typeof j.data[k] === 'string'; });
          keys.forEach(function (k) { JSON.parse(j.data[k]); });
          if (!keys.length) throw new Error('empty');
          if (!confirm('Import ' + keys.length + ' saved item' + (keys.length === 1 ? '' : 's') + '? This replaces the matching progress on this device.')) return;
          keys.forEach(function (k) { localStorage.setItem(k, j.data[k]); });
          msg.textContent = 'Imported. Refreshing your summary.'; render();
        } catch (e) { msg.textContent = 'That file is not a valid ForceNotes backup, so nothing was changed.'; }
      };
      rd.readAsText(f); file.value = '';
    });
    acts.appendChild(btn('Import a backup', 'btn-ghost', function () { file.click(); }));
    acts.appendChild(btn('Clear all my progress', 'btn-ghost', function () {
      if (!confirm('Delete all ForceNotes progress saved on this device? Export first if you want a copy.')) return;
      var rm = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('fn-') === 0 && k !== 'fn-theme') rm.push(k); }
      rm.forEach(function (k) { localStorage.removeItem(k); }); render();
    }));
    s6.appendChild(acts); s6.appendChild(file); s6.appendChild(msg); root.appendChild(s6);
  }
  render();
})();
