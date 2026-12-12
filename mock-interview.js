/* Timed mock interview. Questions come from interview-questions.html (read when the page loads, so new questions appear automatically).
 * You answer from memory, reveal the model answer, and score yourself. Rounds are saved in this browser only. */
(function () {
  var root = document.getElementById('mockApp');
  if (!root) return;
  var KEY = 'fn-mock-v1';
  var store = load();
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.rounds) return s; } catch (e) { /* ignore */ } return { rounds: [] }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  function btn(text, cls, fn) { var b = el('button', 'btn ' + (cls || 'btn-ghost'), text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }

  var bank = null, session = null, timerId = 0;
  // same id scheme as the flashcards on interview-questions.html, so a missed answer comes back as a due flashcard
  function hash(str) { var h = 5381; for (var i = 0; i < str.length; i++) { h = ((h << 5) + h + str.charCodeAt(i)) | 0; } return 'q' + (h >>> 0).toString(36); }
  function markCard(id, ok) {
    var FC = 'fn-fc-v1', DAY = 86400000, STEPS = [1, 3, 7], fcs = {}, now = Date.now();
    try { var raw = JSON.parse(localStorage.getItem(FC)); if (raw && typeof raw === 'object') fcs = raw; } catch (e) { /* ignore */ }
    var r = fcs[id];
    if (!ok) fcs[id] = { b: 0, due: now + DAY * STEPS[0], t: now };
    else if (r && r.due && now >= r.due) { r.b = (r.b || 0) + 1; r.t = now; if (r.b >= STEPS.length) { delete r.due; r.b = STEPS.length; } else r.due = now + DAY * STEPS[r.b]; }
    try { localStorage.setItem(FC, JSON.stringify(fcs)); } catch (e) { /* ignore */ }
  }
  function keyPoints(src) {
    var node = src.cloneNode(true); [].forEach.call(node.querySelectorAll('pre'), function (p) { p.remove(); });   // code samples are not key points
    var lis = node.querySelectorAll('li'), pts = [];
    if (lis.length >= 2) { [].forEach.call(lis, function (li) { var t = li.textContent.replace(/\s+/g, ' ').trim(); if (t.length >= 12) pts.push(t); }); }
    else { var txt = node.textContent.replace(/\s+/g, ' ').trim(), m = txt.match(/.+?[.!?]+(?=\s|$)/g) || []; m.forEach(function (x) { x = x.trim(); if (x.length >= 30) pts.push(x); }); }
    return pts.slice(0, 5).map(function (p) { return p.length > 170 ? p.slice(0, 167) + '…' : p; });
  }
  function covered(point, typed) {
    typed = (typed || '').toLowerCase(); if (typed.length < 20) return false;
    var words = {}; point.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(' ').forEach(function (w) { if (w.length >= 5) words[w] = 1; });
    var hit = 0; Object.keys(words).forEach(function (w) { if (typed.indexOf(w) !== -1) hit++; });
    return hit >= 2;
  }

  function loadBank() {
    if (bank) return Promise.resolve(bank);
    return fetch('interview-questions.html', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html'), items = [], topics = [];
      doc.querySelectorAll('.qa-category').forEach(function (cat) {
        var h = cat.querySelector('h3'); if (!h) return;
        var topic = h.textContent.replace(/\s+/g, ' ').trim(); topics.push(topic);
        cat.querySelectorAll('.qa-item').forEach(function (it) {
          var q = it.querySelector('.qa-question'), a = it.querySelector('.qa-answer-inner'); if (!q || !a) return;
          var qc = q.cloneNode(true); var tg = qc.querySelector('.qa-toggle'); if (tg) tg.remove();
          items.push({ id: hash(qc.innerHTML.trim()), topic: topic, level: it.getAttribute('data-level') || 'intermediate', q: qc.textContent.replace(/\s+/g, ' ').trim(), a: a });
        });
      });
      if (!items.length) throw new Error('no questions found');
      var withItems = {}; items.forEach(function (i) { withItems[i.topic] = 1; });
      bank = { items: items, topics: topics.filter(function (t) { return withItems[t]; }) };
      return bank;
    });
  }

  /* ---------------------------------------------------------------- setup */
  function setup() {
    stopTimer(); session = null; clear(root);
    var card = el('div', 'mock-card');
    card.appendChild(el('h2', '', 'Set up your round'));
    var loading = el('p', 'mock-note', 'Loading the question bank…'); card.appendChild(loading); root.appendChild(card);
    loadBank().then(function (b) {
      loading.remove();
      var form = el('div', 'mock-form');
      function field(label, node) { var w = el('label', 'mock-field'); w.appendChild(el('span', '', label)); w.appendChild(node); form.appendChild(w); return node; }
      function select(opts, def) { var s = el('select', 'soql-select'); opts.forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0]; if (String(o[0]) === String(def)) op.selected = true; s.appendChild(op); }); return s; }
      var counts = {}; b.items.forEach(function (i) { counts[i.topic] = (counts[i.topic] || 0) + 1; });
      var topicSel = field('Topic', select([['all', 'All topics (' + b.items.length + ' questions)']].concat(b.topics.map(function (t) { return [t, t + ' (' + counts[t] + ')']; })), 'all'));
      var levelSel = field('Level', select([['all', 'Any level'], ['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']], 'all'));
      var countSel = field('Questions', select([[5, '5 questions'], [10, '10 questions'], [15, '15 questions'], [20, '20 questions']], 10));
      var timeSel = field('Time per question', select([[60, '1 minute'], [90, '1 minute 30'], [120, '2 minutes'], [180, '3 minutes'], [0, 'No timer']], 90));
      card.appendChild(form);
      var note = el('p', 'mock-note', 'How it works: read the question, say or type your answer as you would in a real interview, then reveal the model answer and score yourself honestly. Nothing you type leaves this page.');
      card.appendChild(note);
      var msg = el('p', 'mock-warn'); card.appendChild(msg);
      card.appendChild(btn('Start the round', 'btn-primary', function () {
        var pool = b.items.filter(function (i) { return (topicSel.value === 'all' || i.topic === topicSel.value) && (levelSel.value === 'all' || i.level === levelSel.value); });
        if (!pool.length) { msg.textContent = 'No questions match that topic and level. Try a different mix.'; return; }
        var n = Math.min(parseInt(countSel.value, 10), pool.length);
        start(shuffle(pool).slice(0, n), parseInt(timeSel.value, 10));
      }));
      var past = store.rounds.length;
      if (past) { var p = el('p', 'mock-note', 'Rounds completed on this device: ' + past + '. Last score: ' + store.rounds[past - 1].score + '%. '); var a = el('a', '', 'See all progress'); a.href = 'progress.html'; p.appendChild(a); card.appendChild(p); }
    }).catch(function () {
      loading.textContent = 'The question bank could not be loaded. This page reads interview-questions.html, so open the site over the web (or the local server) rather than as a plain file.';
      loading.className = 'mock-warn';
    });
  }

  /* ---------------------------------------------------------------- round */
  function start(items, perQ) {
    session = { items: items.map(function (i) { return { i: i, r: null, typed: '' }; }), idx: 0, perQ: perQ, startedAt: Date.now() };
    show();
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = 0; } }
  function show() {
    stopTimer(); clear(root);
    var s = session, it = s.items[s.idx], q = it.i, revealed = false;
    var card = el('div', 'mock-card');
    var top = el('div', 'mock-top');
    top.appendChild(el('span', 'mock-count', 'Question ' + (s.idx + 1) + ' of ' + s.items.length));
    top.appendChild(el('span', 'mock-tag', q.topic));
    top.appendChild(el('span', 'mock-tag lv-' + q.level, q.level));
    var clock = null;
    if (s.perQ) { clock = el('span', 'mock-clock', fmt(s.perQ)); top.appendChild(clock); }
    card.appendChild(top);
    var bar = null;
    if (s.perQ) { var track = el('div', 'mock-track'); bar = el('div', 'mock-fill'); track.appendChild(bar); card.appendChild(track); }
    card.appendChild(el('h2', 'mock-q', q.q));
    var ta = el('textarea', 'mock-ta'); ta.rows = 5; ta.placeholder = 'Type your answer here, or say it out loud first. This is optional and stays on your device.'; ta.setAttribute('aria-label', 'Your answer'); ta.value = it.typed;
    card.appendChild(ta);
    var ansBox = el('div', 'mock-answer'); ansBox.hidden = true;
    var rate = el('div', 'mock-rate'); rate.hidden = true;
    var reveal = btn('Show the model answer', 'btn-primary', doReveal);
    card.appendChild(reveal); card.appendChild(ansBox); card.appendChild(rate);
    root.appendChild(card);
    ta.focus();

    var left = s.perQ;
    if (s.perQ) {
      var t0 = Date.now();
      timerId = setInterval(function () {
        left = s.perQ - (Date.now() - t0) / 1000;
        clock.textContent = fmt(left); bar.style.width = Math.max(0, left / s.perQ * 100) + '%';
        clock.classList.toggle('low', left < 15);
        if (left <= 0) { stopTimer(); clock.textContent = "Time's up"; if (!revealed) doReveal(); }
      }, 250);
    }
    function doReveal() {
      if (revealed) return; revealed = true; it.typed = ta.value;
      reveal.hidden = true; ansBox.hidden = false; rate.hidden = false;
      ansBox.appendChild(el('h3', '', 'Model answer'));
      var body = el('div', 'mock-answer-body'); body.appendChild(document.importNode(q.a, true)); ansBox.appendChild(body);
      var pts = keyPoints(q.a), boxes = [], rbtns = [];
      if (pts.length >= 2) {
        rate.appendChild(el('p', 'mock-rate-label', 'Which key points did your answer cover? Tick what you said.'));
        var ul = el('ul', 'mock-points');
        pts.forEach(function (p) { var li = el('li'), lb = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = covered(p, it.typed); cb.addEventListener('change', suggest); lb.appendChild(cb); lb.appendChild(el('span', '', p)); li.appendChild(lb); ul.appendChild(li); boxes.push(cb); });
        rate.appendChild(ul);
      }
      rate.appendChild(el('p', 'mock-rate-label', 'How did your answer compare?'));
      var row = el('div', 'mock-rate-row');
      function suggest() {
        if (!boxes.length) return; var n = boxes.filter(function (b) { return b.checked; }).length, ratio = n / boxes.length, want = ratio >= 0.75 ? 2 : ratio >= 0.4 ? 1 : 0;
        rbtns.forEach(function (x) { x.b.classList.toggle('suggested', x.v === want); });
      }
      [['Nailed it', 2, 'good'], ['Partly there', 1, 'mid'], ['Missed it', 0, 'bad']].forEach(function (r) {
        var rb = btn(r[0], 'btn-ghost rate-' + r[2], function () { it.r = r[1]; markCard(q.id, r[1] === 2); if (window.fnActivity) window.fnActivity(); stopTimer(); if (s.idx < s.items.length - 1) { s.idx++; show(); } else finish(); });
        rbtns.push({ b: rb, v: r[1] }); row.appendChild(rb);
      });
      rate.appendChild(row); suggest();
      if (window.fnHighlight) { try { window.fnHighlight(); } catch (e) { /* ignore */ } }
      ansBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    var quit = btn('End round', 'btn-ghost mock-quit', function () { if (confirm('End this round now? Questions you have not scored will not count.')) { var scored = s.items.filter(function (x) { return x.r !== null; }); if (scored.length) { s.items = scored; finish(); } else setup(); } });
    card.appendChild(quit);
  }

  /* ---------------------------------------------------------------- summary */
  function finish() {
    stopTimer(); clear(root);
    var s = session, n = s.items.length, pts = s.items.reduce(function (a, x) { return a + x.r; }, 0), score = Math.round(pts / (n * 2) * 100);
    var by = {}; s.items.forEach(function (x) { var t = by[x.i.topic] || (by[x.i.topic] = { n: 0, pts: 0 }); t.n++; t.pts += x.r; });
    var topics = {}; Object.keys(by).forEach(function (k) { topics[k] = { n: by[k].n, score: Math.round(by[k].pts / (by[k].n * 2) * 100) }; });
    store.rounds.push({ t: Date.now(), n: n, score: score, nailed: s.items.filter(function (x) { return x.r === 2; }).length, partly: s.items.filter(function (x) { return x.r === 1; }).length, missed: s.items.filter(function (x) { return x.r === 0; }).length, topics: topics });
    if (store.rounds.length > 40) store.rounds = store.rounds.slice(-40);
    save();
    var card = el('div', 'mock-card');
    card.appendChild(el('h2', '', 'Round complete'));
    var big = el('div', 'mock-score'); big.appendChild(el('strong', '', score + '%')); big.appendChild(el('span', '', score >= 80 ? 'Interview-ready on these topics' : score >= 55 ? 'Solid base, a few gaps to close' : 'Good start. Review the missed ones and go again'));
    card.appendChild(big);
    var tally = el('p', 'mock-note', s.items.filter(function (x) { return x.r === 2; }).length + ' nailed, ' + s.items.filter(function (x) { return x.r === 1; }).length + ' partly, ' + s.items.filter(function (x) { return x.r === 0; }).length + ' missed, out of ' + n + ' questions.');
    card.appendChild(tally);
    var tk = Object.keys(topics);
    if (tk.length > 1) {
      card.appendChild(el('h3', '', 'By topic'));
      var ul = el('ul', 'mock-topics');
      tk.sort(function (a, b) { return topics[a].score - topics[b].score; }).forEach(function (k) { var li = el('li'); li.appendChild(el('span', '', k)); li.appendChild(el('strong', '', topics[k].score + '% (' + topics[k].n + ')')); ul.appendChild(li); });
      card.appendChild(ul);
    }
    var weak = s.items.filter(function (x) { return x.r < 2; });
    if (weak.length) {
      card.appendChild(el('h3', '', 'Worth another look'));
      var wl = el('ul', 'mock-weak');
      weak.forEach(function (x) { var li = el('li'); var a = el('a', '', x.i.q); a.href = 'interview-questions.html'; li.appendChild(a); li.appendChild(el('span', 'mock-tag', x.r === 1 ? 'partly' : 'missed')); wl.appendChild(li); });
      card.appendChild(wl);
    }
    var acts = el('div', 'mock-acts');
    if (weak.length) acts.appendChild(btn('Retry the ' + weak.length + ' I missed', 'btn-primary', function () { start(shuffle(weak.map(function (x) { return x.i; })), s.perQ); }));
    acts.appendChild(btn('New round', weak.length ? 'btn-ghost' : 'btn-primary', setup));
    var pa = el('a', 'btn btn-ghost', 'My progress'); pa.href = 'progress.html'; acts.appendChild(pa);
    card.appendChild(acts);
    root.appendChild(card);
  }
  setup();
})();
