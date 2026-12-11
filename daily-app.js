/* Daily challenge: three quick questions that are the same for everyone on a given day (an exam question, a bug hunt snippet
 * and a flow question). Your result and a share card stay on your device (fn-daily-v1). */
(function () {
  var root = document.getElementById('dailyApp'), U = window.FNUI, CERTS = window.FN_CERTS, BUGS = window.FN_BUGHUNT, FLOW = window.FN_FLOW;
  if (!root || !U || !CERTS || !BUGS || !FLOW) return;
  var el = U.el, KEY = 'fn-daily-v1', store = U.get(KEY, { days: {} }); if (!store.days) store.days = {};
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var now = new Date(), today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  var dayNum = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  function pick(list, salt) { var h = Math.imul(dayNum + salt * 977, 2654435761) >>> 0; return list[h % list.length]; }

  // today's three questions
  var pool = []; Object.keys(CERTS).sort().forEach(function (k) { CERTS[k].questions.forEach(function (q) { if (!q.m && q.a && q.a.length === 1) pool.push({ q: q, cert: CERTS[k].short || CERTS[k].name }); }); });
  var cq = pick(pool, 1), bug = pick(BUGS, 2), fl = pick(FLOW.STEP.concat(FLOW.PICK), 3);
  var round = [{ type: 'exam', data: cq }, { type: 'bug', data: bug }, { type: 'flow', data: fl }], idx = 0, score = 0, results = [];

  var head = el('div', 'daily-head'); var stage = el('div', 'daily-stage'); stage.setAttribute('aria-live', 'polite');
  root.appendChild(head); root.appendChild(stage);

  function niceDate() { return now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function dots() { U.clear(head); head.appendChild(el('span', 'daily-date', niceDate())); var d = el('span', 'daily-dots'); round.forEach(function (r, i) { d.appendChild(el('i', results[i] === true ? 'ok' : results[i] === false ? 'bad' : i === idx ? 'cur' : '')); }); head.appendChild(d); }

  function finishRound() {
    var already = store.days[today];
    if (!already) { store.days[today] = { s: score, of: round.length, t: Date.now() }; U.set(KEY, store); }
    U.activity(); showResult(store.days[today].s, store.days[today].of, !!already);
  }
  function step() {
    dots(); U.clear(stage);
    if (idx >= round.length) { finishRound(); return; }
    var r = round[idx];
    stage.appendChild(el('p', 'daily-q-label', 'Question ' + (idx + 1) + ' of ' + round.length + ' · ' + ({ exam: 'Exam question', bug: 'Bug hunt', flow: 'Flow and automation' })[r.type]));
    if (r.type === 'exam') mcq({ q: r.data.q.q, options: r.data.q.o, answer: r.data.q.a[0], explain: r.data.q.e }, r.data.cert);
    else if (r.type === 'flow') {
      var f = r.data;
      if (f.nodes) { stage.appendChild(el('p', 'flow-timing', f.timing)); var ol = el('ol', 'flow-nodes'); f.nodes.forEach(function (n) { var li = el('li', 'flow-node ' + n.type); li.appendChild(el('span', 'flow-label', n.label)); ol.appendChild(li); }); stage.appendChild(ol); }
      mcq({ q: f.ask || f.q, options: f.options, answer: f.answer, explain: f.explain });
    } else bugQ(r.data);
  }
  function next(ok) { results[idx] = ok; if (ok) score++; var b = U.btn(idx === round.length - 1 ? 'See my result' : 'Next question', 'btn-primary', function () { idx++; step(); }); var bar = el('div', 'soql-bar'); bar.appendChild(b); stage.appendChild(bar); dots(); }
  function mcq(q, tag) {
    if (tag) stage.appendChild(el('span', 'mock-tag', tag));
    var m = U.mcq(q, function (ok) { next(ok); }); stage.appendChild(m.node);
  }
  function bugQ(b) {
    stage.appendChild(el('h3', 'apex-title', 'Spot the problem'));
    stage.appendChild(el('p', 'apex-prompt', 'Click the line with the bug, or say the code is fine.'));
    var code = el('ol', 'bh-code'), lines = [], done = false;
    function end(n, node) {
      if (done) return; done = true; var ok = n === b.bug;
      lines.forEach(function (x, i) { x.disabled = true; if (i + 1 === b.bug) x.classList.add('hit'); }); if (!ok && node && node.classList) node.classList.add('miss');
      var fb = el('div', 'scen-fb show ' + (ok ? 'good' : 'bad')); fb.appendChild(el('strong', '', ok ? 'Right.' : (b.bug ? 'The problem is on line ' + b.bug + '.' : 'This code is fine.'))); fb.appendChild(el('p', '', b.why)); stage.appendChild(fb); next(ok);
    }
    b.code.forEach(function (t, i) { var li = el('li'), bt = el('button', 'bh-line'); bt.type = 'button'; var c = el('code'); c.textContent = t || ' '; bt.appendChild(c); bt.addEventListener('click', function () { end(i + 1, bt); }); li.appendChild(bt); code.appendChild(li); lines.push(bt); });
    stage.appendChild(code); var bar = el('div', 'soql-bar'); bar.appendChild(U.btn('No bug here', 'btn-ghost', function () { end(0, null); })); stage.appendChild(bar);
  }

  /* result + share */
  function shareText(s, of) { var sq = ''; for (var i = 0; i < of; i++) sq += i < s ? '■' : '□'; return 'ForceNotes daily challenge, ' + today + ': ' + s + '/' + of + ' ' + sq + '\n' + location.origin + location.pathname; }
  function drawCard(canvas, s, of) {
    var c = canvas.getContext('2d'), W = 1200, H = 630, F = 'system-ui, -apple-system, Segoe UI, sans-serif';
    c.fillStyle = '#0f1720'; c.fillRect(0, 0, W, H); c.fillStyle = '#2ee6a6'; c.fillRect(0, 0, W, 8);
    c.fillStyle = '#e8eef5'; c.font = '700 60px ' + F; c.fillText('Daily challenge', 64, 120);
    c.fillStyle = '#8fa3b8'; c.font = '400 30px ' + F; c.fillText(niceDate(), 64, 168);
    c.fillStyle = '#2ee6a6'; c.font = '700 190px ' + F; c.fillText(s + '/' + of, 64, 390);
    for (var i = 0; i < of; i++) { c.fillStyle = i < s ? '#2ee6a6' : '#26323f'; c.beginPath(); if (c.roundRect) c.roundRect(64 + i * 120, 440, 100, 44, 10); else c.rect(64 + i * 120, 440, 100, 44); c.fill(); }
    c.fillStyle = '#e8eef5'; c.font = '700 30px ' + F; c.fillText('ForceNotes', 64, 580); c.fillStyle = '#8fa3b8'; c.font = '400 22px ' + F; c.fillText('Free Salesforce study notes and practice · ' + location.host, 230, 580);
  }
  function showResult(s, of, replay) {
    U.clear(stage); dots();
    var box = el('div', 'daily-result'); box.appendChild(el('h2', '', s === of ? 'Perfect day.' : s + ' of ' + of + ' right'));
    box.appendChild(el('p', 'lab-note', replay ? 'You already played today, so this is your first score. Come back tomorrow for three new questions.' : (s === of ? 'Every question right. Come back tomorrow to keep it going.' : 'Come back tomorrow for three new questions. Review today\'s topics in the practice pages.')));
    var canvas = el('canvas', 'pg-card-canvas'); canvas.width = 1200; canvas.height = 630; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Your daily challenge result card'); drawCard(canvas, s, of); box.appendChild(canvas);
    var acts = el('div', 'soql-bar'), msg = el('span', 'soql-kbd', '');
    acts.appendChild(U.btn('Copy result', 'btn-primary', function () {
      var t = shareText(s, of);
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { msg.textContent = 'Copied.'; }, function () { msg.textContent = 'Could not copy. Select the text below.'; });
      else msg.textContent = 'Copying is not available here.';
    }));
    acts.appendChild(U.btn('Download card (PNG)', 'btn-ghost', function () { canvas.toBlob(function (bl) { if (!bl) return; var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'forcenotes-daily-' + today + '.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }); }));
    acts.appendChild(msg); box.appendChild(acts);
    var days = Object.keys(store.days).length; box.appendChild(el('p', 'lab-note', 'Days played on this device: ' + days + '. Your results never leave this browser.'));
    stage.appendChild(box);
  }

  if (store.days[today] && window.location.hash !== '#again') showResult(store.days[today].s, store.days[today].of, true); else step();
})();
