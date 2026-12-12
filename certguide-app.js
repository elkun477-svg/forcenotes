/* "Which certification next?" quiz. Scores each exam from four answers and explains the order. Answers are kept in this browser (fn-guide-v1).
 * Exam facts come from the table on the page (built from the official exam guides); this file only holds the matching rules. */
(function () {
  var root = document.getElementById('guideApp'), G = window.FN_GUIDE;
  if (!root || !G) return;
  var KEY = 'fn-guide-v1';
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function put(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  var Q1 = [['new', 'I am new to Salesforce'], ['admin', 'I use Salesforce at work, mostly configuring it'], ['dev', 'I write code (Apex, JavaScript or similar)'], ['biz', 'I work with customers, processes or requirements']];
  var Q2 = [['build', 'Building apps and automation with clicks'], ['code', 'Writing code and components'], ['customer', 'Working with customers and designing solutions'], ['req', 'Understanding the business problem and writing requirements'], ['ai', 'AI agents and prompts']];
  var Q4 = [['low', 'Up to 3 hours'], ['mid', '3 to 6 hours'], ['high', 'More than 6 hours']];
  var HOLD = ['admin', 'appbuilder', 'pd1', 'pd2', 'jsdev', 'ba', 'sales', 'service', 'agentforce'];
  var S1 = { 'new': { admin: 6, appbuilder: 2, ba: 1 }, admin: { admin: 5, appbuilder: 4, sales: 1, service: 1, agentforce: 1 }, dev: { pd1: 6, jsdev: 2, admin: 2, pd2: 1 }, biz: { ba: 4, admin: 4, sales: 2, service: 2 } };
  var S2 = { build: { appbuilder: 4, admin: 3 }, code: { pd1: 5, jsdev: 3, pd2: 2 }, customer: { sales: 4, service: 4, admin: 1 }, req: { ba: 5, admin: 1 }, ai: { agentforce: 5, aiforce: 3, admin: 1 } };
  var ORDER = ['admin', 'appbuilder', 'pd1', 'ba', 'sales', 'service', 'agentforce', 'jsdev', 'pd2', 'aiforce'];
  var WHY = {
    admin: 'Covers setup, security, data and automation: the foundation almost every other path builds on.',
    appbuilder: 'Takes declarative design further: data modelling, business logic with Flow and building the user interface.',
    pd1: 'Tests Apex, SOQL, triggers and Lightning Web Components: the core of developer work.',
    jsdev: 'Focuses on JavaScript itself, which helps with Lightning Web Components and front-end work.',
    pd2: 'Goes deeper into advanced Apex, integration and performance, and builds on Developer I.',
    sales: 'For designing sales processes and using the sales AI features.',
    service: 'For designing service solutions, knowledge, channels and case management.',
    agentforce: 'Covers agents, prompts and data grounding: the AI side of the platform.',
    ba: 'Teaches discovery, process mapping and user stories: the analyst toolkit.',
    aiforce: 'A low-cost entry exam on the AIforce platform, with no coding expected.'
  };
  var PLAN = { admin: 'admin', appbuilder: 'appbuilder', pd1: 'pd1' };
  var TIME = { low: 'With about three hours a week, take one exam at a time and expect it to run longer than the study plan schedule.', mid: 'With three to six hours a week, one exam at a time is realistic. Follow a study plan and book the exam once practice scores are steady.', high: 'With more than six hours a week you can move quickly, but keep practising a little every day so the facts stick.' };

  function name(id) { return id === 'aiforce' ? 'AIforce Foundations' : (G.certs[id] ? G.certs[id].short : id); }
  function rank(a) {
    var held = {}; (a.hold || []).forEach(function (h) { held[h] = true; });
    var sc = {};
    ORDER.forEach(function (id) { sc[id] = (S1[a.q1] && S1[a.q1][id] || 0) + (S2[a.q2] && S2[a.q2][id] || 0); });
    ['appbuilder', 'agentforce', 'sales', 'service'].forEach(function (id) { if (!held.admin) sc[id] -= 2; });
    if (!held.pd1) sc.pd2 -= 6;
    return ORDER.filter(function (id) { return !held[id] && sc[id] >= 2; }).sort(function (x, y) { return sc[y] - sc[x] || ORDER.indexOf(x) - ORDER.indexOf(y); }).slice(0, 3);
  }

  var form = el('div', 'lab-panel'), out = el('div', 'hub-result'); out.setAttribute('aria-live', 'polite');
  function radioGroup(title, key, opts, saved) {
    var f = el('fieldset', 'hub-fs'); f.appendChild(el('legend', '', title));
    opts.forEach(function (o) {
      var l = el('label', 'lab-check'), i = el('input'); i.type = 'radio'; i.name = key; i.value = o[0]; if (saved === o[0]) i.checked = true;
      l.appendChild(i); l.appendChild(el('span', '', o[1])); f.appendChild(l);
    });
    return f;
  }
  var a = get();
  form.appendChild(radioGroup('1. Where are you starting from?', 'q1', Q1, a.q1));
  form.appendChild(radioGroup('2. What do you enjoy most?', 'q2', Q2, a.q2));
  var f3 = el('fieldset', 'hub-fs'); f3.appendChild(el('legend', '', '3. Which of these do you already hold? (tick any)'));
  HOLD.forEach(function (id) { var l = el('label', 'lab-check'), i = el('input'); i.type = 'checkbox'; i.name = 'hold'; i.value = id; if ((a.hold || []).indexOf(id) > -1) i.checked = true; l.appendChild(i); l.appendChild(el('span', '', G.certs[id].short)); f3.appendChild(l); });
  form.appendChild(f3);
  form.appendChild(radioGroup('4. How many hours a week can you study?', 'q4', Q4, a.q4));
  var go = el('button', 'btn btn-primary', 'Show my suggestion'); go.type = 'button';
  var reset = el('button', 'btn btn-ghost', 'Clear answers'); reset.type = 'button'; reset.style.marginLeft = '8px';
  var err = el('p', 'lab-note hub-err'); err.style.color = 'var(--coral)'; err.hidden = true;
  form.appendChild(go); form.appendChild(reset); form.appendChild(err);
  root.textContent = ''; root.appendChild(form); root.appendChild(out);

  function val(name) { var c = form.querySelector('input[name="' + name + '"]:checked'); return c ? c.value : ''; }
  function show(ans) {
    out.textContent = '';
    var top = rank(ans);
    if (!top.length) {
      var p = el('div', 'lab-panel'); p.appendChild(el('h3', '', 'You already hold the main exams for that direction'));
      p.appendChild(el('p', 'lab-note', 'Look at the role pages for advanced paths, or build something real to deepen what you know.'));
      var l = el('a', '', 'See role paths'); l.href = 'roles.html'; p.appendChild(l); out.appendChild(p); return;
    }
    var h = el('h2', '', 'Your suggested order'); h.className = 'hub-h2'; out.appendChild(h);
    var why = 'Based on starting as "' + (Q1.filter(function (x) { return x[0] === ans.q1; })[0] || ['', ''])[1].toLowerCase() + '" and enjoying "' + (Q2.filter(function (x) { return x[0] === ans.q2; })[0] || ['', ''])[1].toLowerCase() + '".';
    out.appendChild(el('p', 'lab-note', why));
    top.forEach(function (id, i) {
      var c = el('div', 'lab-panel hub-pick' + (i === 0 ? ' first' : ''));
      c.appendChild(el('span', 'lab-pill yes', i === 0 ? 'Start here' : 'Then consider'));
      c.appendChild(el('h3', '', (i + 1) + '. ' + name(id)));
      c.appendChild(el('p', 'lab-note', WHY[id]));
      var row = el('p', 'hub-links');
      function add(t, href, ext) { var x = el('a', '', t); x.href = href; if (ext) { x.target = '_blank'; x.rel = 'noopener'; } row.appendChild(x); }
      if (id === 'aiforce') add('Read our report', 'trending-45.html');
      else { add('Practise it', 'certifications.html#' + id); add('Exam guide', G.certs[id].guide, true); if (PLAN[id]) add('Study plan', 'study-plans.html#' + PLAN[id]); }
      c.appendChild(row); out.appendChild(c);
    });
    if (TIME[ans.q4]) out.appendChild(el('p', 'lab-note', TIME[ans.q4]));
    out.appendChild(el('p', 'lab-note', 'This is a starting point. Read the official exam guide for any exam before you book it.'));
  }
  go.addEventListener('click', function () {
    var ans = { q1: val('q1'), q2: val('q2'), q4: val('q4'), hold: [].map.call(form.querySelectorAll('input[name="hold"]:checked'), function (i) { return i.value; }) };
    if (!ans.q1 || !ans.q2) { err.textContent = 'Answer questions 1 and 2 first.'; err.hidden = false; return; }
    err.hidden = true; put(ans); show(ans);
    if (window.fnActivity) window.fnActivity();
  });
  reset.addEventListener('click', function () { [].forEach.call(form.querySelectorAll('input'), function (i) { i.checked = false; }); out.textContent = ''; put({}); err.hidden = true; });
  if (a.q1 && a.q2) show(a);
})();
