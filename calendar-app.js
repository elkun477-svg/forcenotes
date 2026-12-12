/* Calendar page: moves dates that have passed into a "Recently passed" list, and adds "Add to calendar" (.ics) buttons.
 * The events themselves are written into the page by tools/build-hub-pages.js, so the list works without JavaScript. */
(function () {
  var items = [].slice.call(document.querySelectorAll('.cal-item'));
  if (!items.length) return;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var now = new Date(), today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  function ymd(s) { return s.replace(/-/g, ''); }
  function nextDay(s) { var p = s.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1)); return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()); }
  function esc(t) { return String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function vevent(it) {
    var d = it.getAttribute('data-date');
    return ['BEGIN:VEVENT', 'UID:fn-' + ymd(d) + '-' + Math.abs(hash(it.getAttribute('data-title'))) + '@forcenotes', 'DTSTAMP:' + ymd(today) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + ymd(d), 'DTEND;VALUE=DATE:' + nextDay(d), 'SUMMARY:' + esc(it.getAttribute('data-title')), 'DESCRIPTION:' + esc(it.getAttribute('data-note') + ' (ForceNotes)'), 'END:VEVENT'];
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0; return h; }
  function file(events, fname) {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ForceNotes//Salesforce calendar//EN'];
    events.forEach(function (e) { lines = lines.concat(vevent(e)); }); lines.push('END:VCALENDAR');
    var blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  var past = [], upcoming = [];
  items.forEach(function (it) { (it.getAttribute('data-date') < today ? past : upcoming).push(it); });

  // buttons on exact dates in the future
  upcoming.forEach(function (it) {
    if (it.getAttribute('data-approx') === '1') return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost cal-add'; b.textContent = 'Add to calendar';
    b.addEventListener('click', function () { file([it], 'forcenotes-' + it.getAttribute('data-date') + '.ics'); });
    it.querySelector('.cal-body').appendChild(b);
  });

  // move passed items under a collapsed heading and drop month headings that became empty
  if (past.length) {
    var det = document.createElement('details'); det.className = 'hub-acc cal-past'; var sum = document.createElement('summary');
    sum.textContent = 'Recently passed (' + past.length + ')'; det.appendChild(sum);
    var list = document.createElement('div'); list.className = 'cal-list'; det.appendChild(list);
    past.forEach(function (it) { list.appendChild(it); it.classList.add('is-past'); });
    var app = document.getElementById('calApp'); app.appendChild(det);
    [].slice.call(app.querySelectorAll('.cal-list')).forEach(function (l) {
      if (!l.children.length) { var h = l.previousElementSibling; if (h && h.classList.contains('hub-month')) h.remove(); l.remove(); }
    });
  }
  var tools = document.getElementById('calTools');
  var exact = upcoming.filter(function (it) { return it.getAttribute('data-approx') !== '1'; });
  if (tools && exact.length) {
    var all = document.createElement('button'); all.type = 'button'; all.className = 'btn btn-primary'; all.textContent = 'Download all upcoming dates (.ics)';
    all.addEventListener('click', function () { file(exact, 'forcenotes-salesforce-calendar.ics'); });
    tools.appendChild(all);
    var n = document.createElement('span'); n.className = 'lab-note'; n.textContent = exact.length + ' dates with an exact day. Works with Google, Apple and Outlook calendars.'; tools.appendChild(n);
  }
  if (!upcoming.length) { var m = document.createElement('p'); m.className = 'lab-note'; m.textContent = 'No upcoming dates are listed right now. Check back after the next update.'; document.getElementById('calApp').prepend(m); }
})();
