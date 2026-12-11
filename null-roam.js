/* Null, the ForceNotes bug, wanders the homepage, reacts to what you hover and tells the odd joke.
 * Homepage only. Respects "reduce motion", sits still on phones, and can be switched off (remembered in fn-null-v1). */
(function () {
  var KEY = 'fn-null-v1';
  function on() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
  function setOn(v) { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) { /* ignore */ } }
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia && matchMedia('(max-width: 760px)');
  var QUIPS = [
    'NullPointerException? Never met her.', 'I put the bug in debug. Sorry.', 'SELECT * FROM snacks LIMIT 1;',
    'Governor limit: 100 queries. I used 99 on lunch.', 'Bulkify me, captain!', 'I am not lost. I am in a loop.',
    'Fun fact: I was never initialised.', 'Test coverage: 75%. Snack coverage: 100%.', 'I would fix that bug, but I am the bug.',
    'Roses are red, SOQL is blue, I forgot my WHERE, now I return all of you.', 'Have you tried turning the flow off and on again?',
    'Today is a good day to read the release notes. Said no one ever. Do it anyway.'
  ];
  var BY_HREF = {
    'pillars.html': 'Six pillars. I counted twice.', 'roadmap.html': 'A roadmap! I love a plan I will not follow.',
    'how-records-connect.html': 'Everything hangs off Account. Like me off this button.', 'interview-questions.html': 'Interviewers love governor limits. So do I, sadly.',
    'certifications.html': 'Mock exams. I got 74%. The pass mark was 75. Tragic.', 'soql-practice.html': 'Write a query. Do not forget the WHERE.',
    'apex-practice.html': 'I wrote a bug in there. On purpose.', 'scenarios.html': 'Scenarios! Where nothing is ever just a quick fix.',
    'study-notes.html': 'Short notes. My favourite kind.', 'cheat-sheets.html': 'Cheating, but legally.', 'glossary.html': 'Words, but explained nicely.',
    'daily-challenge.html': 'Three questions a day. I got two. The third got me.', 'bug-hunt.html': 'My home turf. Mind the bugs.', 'sharing-simulator.html': 'Who can see what? Not me, apparently.', 'flow-practice.html': 'Go with the flow. Mind the loops.', 'subscribe.html': 'One note a week. I will not spam you. I am a bug, not a spammer.', 'progress.html': 'Look at you go.', 'study-plans.html': 'Day 1: panic. Day 2: plan.'
  };

  var el = document.createElement('div'); el.className = 'null-roam'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="null-bub"></div><div class="null-flip"><svg viewBox="0 0 200 200"><g class="null-legs" stroke="#6E7A8C" stroke-width="5" stroke-linecap="round" fill="none"><path d="M62 118L36 108L24 116"/><path d="M60 138L32 140L22 152"/><path d="M66 158L44 172L40 184"/><path d="M138 118L164 108L176 116"/><path d="M140 138L168 140L178 152"/><path d="M134 158L156 172L160 184"/></g><ellipse cx="100" cy="142" rx="46" ry="44" fill="#8B7CFF" stroke="#6A5AE0" stroke-width="3"/><text x="75" y="152" font-family="Courier New, monospace" font-size="19" font-weight="700" fill="#1E1B3D">{</text><text x="114" y="152" font-family="Courier New, monospace" font-size="19" font-weight="700" fill="#1E1B3D">}</text><g stroke="#6E7A8C" stroke-width="4" stroke-linecap="round" fill="none"><path d="M88 38Q80 18 66 14"/><path d="M112 38Q120 18 134 14"/></g><circle cx="65" cy="14" r="6" fill="#22D3B6"/><circle cx="135" cy="14" r="6" fill="#22D3B6"/><circle cx="100" cy="68" r="38" fill="#22D3B6" stroke="#0A8F7A" stroke-width="3"/><ellipse cx="85" cy="64" rx="10" ry="11" fill="#fff"/><ellipse cx="115" cy="64" rx="10" ry="11" fill="#fff"/><circle class="pl" cx="87" cy="66" r="5.5" fill="#0B0E14"/><circle class="pr" cx="117" cy="66" r="5.5" fill="#0B0E14"/><ellipse cx="72" cy="80" rx="6" ry="3.5" fill="#FF9A8F" opacity=".85"/><ellipse cx="128" cy="80" rx="6" ry="3.5" fill="#FF9A8F" opacity=".85"/><path d="M88 79Q100 89 112 79" stroke="#04130F" stroke-width="3.2" fill="none" stroke-linecap="round"/></svg></div>';
  var bub = el.querySelector('.null-bub'), flip = el.querySelector('.null-flip'), pl = el.querySelector('.pl'), pr = el.querySelector('.pr');

  var toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'null-toggle';
  document.body.appendChild(el); document.body.appendChild(toggle);

  var SIZE = 58, pos = { x: 24, y: 0 }, timer = null, bubT = null, busy = false, lastMouse = null, dragging = false, talkT = null, moved = false;
  var POS_KEY = 'fn-null-pos';
  function vw() { return document.documentElement.clientWidth; }
  function vh() { return window.innerHeight; }
  function clamp(x, y) {
    var maxX = vw() - SIZE - 10, maxY = vh() - SIZE - 10;
    // keep clear of the header and of the chat button in the bottom-right corner
    if (x > vw() - 150 && y > vh() - 150) x = vw() - 160;
    return { x: Math.max(8, Math.min(maxX, x)), y: Math.max(76, Math.min(maxY, y)) };
  }
  function place(p, walking) { pos = p; el.classList.toggle('walk', !!walking); el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; }
  function say(t) {
    bub.textContent = t || QUIPS[Math.floor(Math.random() * QUIPS.length)];
    // keep the bubble on screen: lean it right or left near the edges, and drop it below when Null is near the top
    bub.classList.toggle('left', pos.x < 110); bub.classList.toggle('right', pos.x > vw() - 160 && pos.x >= 110); bub.classList.toggle('below', pos.y < 130);
    bub.classList.add('on'); clearTimeout(bubT); bubT = setTimeout(function () { bub.classList.remove('on'); }, 3200); }
  function hop() { if (calm) return; el.classList.add('hop'); setTimeout(function () { el.classList.remove('hop'); }, 520); }
  function walkTo(x, y, quip) {
    var p = clamp(x, y); if (p.x < pos.x - 4) flip.style.transform = 'scaleX(-1)'; else if (p.x > pos.x + 4) flip.style.transform = 'scaleX(1)';
    // the bubble must not be mirrored with the bug
    bub.style.transform = 'translateX(-50%)';
    place(p, true); clearTimeout(walkTo._t);
    walkTo._t = setTimeout(function () { el.classList.remove('walk'); if (quip && !dragging) say(quip === true ? null : quip); }, calm ? 0 : 1800);
  }
  function wander() {
    if (!on() || calm || small.matches || document.hidden || busy) return;
    walkTo(20 + Math.random() * (vw() - 120), 90 + Math.random() * (vh() - 190), Math.random() < 0.45);
  }

  function savedPos() { try { var p = JSON.parse(localStorage.getItem(POS_KEY)); if (p && typeof p.x === 'number' && typeof p.y === 'number') return p; } catch (e) { /* ignore */ } return null; }
  function restPosition() { var p = savedPos(); place(p ? clamp(p.x, p.y) : clamp(18, vh() - SIZE - 24), false); }
  function apply() {
    var enabled = on();
    el.style.display = enabled ? '' : 'none';
    toggle.textContent = enabled ? 'Hide Null' : 'Show Null';
    toggle.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    toggle.setAttribute('aria-label', enabled ? 'Hide Null, the bug mascot' : 'Show Null, the bug mascot');
    clearInterval(timer);
    if (enabled) {
      if (calm || small.matches) restPosition(); else timer = setInterval(wander, 5200);
    }
  }
  // Null speaks up now and then on his own, whether or not he is walking
  function talkLater() {
    clearTimeout(talkT);
    talkT = setTimeout(function () {
      if (on() && !document.hidden && !dragging && !document.documentElement.classList.contains('menu-open')) say();
      talkLater();
    }, (calm ? 22000 : 9000) + Math.random() * (calm ? 14000 : 8000));
  }
  talkLater();

  // pick him up: press and hold (or just drag) to move him anywhere; he stays where you drop him
  var grab = null, holdT = null;
  el.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button > 0) return;
    grab = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y }; moved = false;
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    holdT = setTimeout(function () { if (grab) startDrag(); }, 300);
  });
  function startDrag() { dragging = true; moved = true; clearTimeout(walkTo._t); el.classList.remove('walk'); el.classList.add('drag'); bub.classList.remove('on'); if (navigator.vibrate) { try { navigator.vibrate(12); } catch (err) { /* ignore */ } } }
  el.addEventListener('pointermove', function (e) {
    if (!grab || e.pointerId !== grab.id) return;
    var dx = e.clientX - grab.sx, dy = e.clientY - grab.sy;
    if (!dragging && Math.hypot(dx, dy) > 8) { clearTimeout(holdT); startDrag(); }
    if (dragging) { e.preventDefault(); var p = clamp(grab.ox + dx, grab.oy + dy); pos = p; el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; }
  });
  function drop(e) {
    if (!grab || (e && e.pointerId !== grab.id)) return;
    clearTimeout(holdT); var was = dragging; grab = null; dragging = false; el.classList.remove('drag');
    try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch (err) { /* ignore */ }
    if (was) { hop(); say('Whee!'); busy = true; setTimeout(function () { busy = false; }, 4000); }
  }
  el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);

  toggle.addEventListener('click', function () { setOn(!on()); apply(); if (on()) { restPosition(); say('Miss me?'); } });
  window.addEventListener('resize', function () { place(clamp(pos.x, pos.y), false); apply(); });
  small.addEventListener && small.addEventListener('change', apply);

  // react to what the visitor points at
  document.addEventListener('mouseover', function (e) {
    if (!on() || calm || small.matches) return;
    var t = e.target.closest && e.target.closest('a.path-card, .quick-topics a, .start-here a, .today-list a, .trending-card a, .btn');
    if (!t || busy) return;
    busy = true; setTimeout(function () { busy = false; }, 3600);
    var r = t.getBoundingClientRect(), href = (t.getAttribute('href') || '').split('#')[0].split('?')[0];
    walkTo(r.right - 20, r.top - 52, BY_HREF[href] || true);
  });
  // eyes follow the cursor
  document.addEventListener('mousemove', function (e) {
    if (!on()) return; lastMouse = e;
    var cx = pos.x + SIZE / 2, cy = pos.y + SIZE / 2, dx = e.clientX - cx, dy = e.clientY - cy, d = Math.max(1, Math.hypot(dx, dy));
    pl.setAttribute('cx', 87 + dx / d * 4); pl.setAttribute('cy', 66 + dy / d * 4); pr.setAttribute('cx', 117 + dx / d * 4); pr.setAttribute('cy', 66 + dy / d * 4);
  }, { passive: true });
  el.addEventListener('click', function () { if (moved) { moved = false; return; } hop(); say(); });
  // pointer-events are off except on Null himself, so he never blocks a link
  document.addEventListener('visibilitychange', function () { if (document.hidden) bub.classList.remove('on'); });

  // new badges earned since the last homepage visit
  (function () {
    try {
      var got = Object.keys(JSON.parse(localStorage.getItem('fn-badges-v1')) || {}), seenRaw = localStorage.getItem('fn-null-badges'), seenIds = seenRaw ? JSON.parse(seenRaw) : null;
      localStorage.setItem('fn-null-badges', JSON.stringify(got));
      if (seenIds && got.length) {
        var fresh = got.filter(function (id) { return seenIds.indexOf(id) === -1; });
        if (fresh.length) setTimeout(function () { if (!on()) return; hop(); say(fresh.length === 1 ? 'You earned a new badge! I am not crying. You are.' : 'You earned ' + fresh.length + ' new badges since last time!'); }, 2600);
      }
    } catch (e) { /* ignore */ }
  })();
  restPosition();
  apply();
  var seen = false; try { seen = sessionStorage.getItem('fn-null-hi') === '1'; sessionStorage.setItem('fn-null-hi', '1'); } catch (e) { /* ignore */ }
  if (on() && !seen) setTimeout(function () { say('Hi, I am Null. I live here.'); hop(); }, 900);
})();
