/* Sharing and visibility simulator page. Progress is stored in this browser only (fn-share-v1). */
(function () {
  var root = document.getElementById('shareApp'), S = window.FN_SHARING, U = window.FNUI;
  if (!root || !S || !U) return;
  var el = U.el, KEY = 'fn-share-v1', store = U.get(KEY, { solved: {} }); if (!store.solved) store.solved = {};
  var cfg = S.defaults(), active = null, pending = false;

  var chips = el('div', 'lab-chips'); root.appendChild(chips);
  var goalBox = el('div', 'lab-goal'); goalBox.hidden = true; root.appendChild(goalBox);
  var layout = el('div', 'lab-split'); root.appendChild(layout);
  var controls = el('div', 'lab-panel'); var results = el('div', 'lab-panel'); layout.appendChild(controls); layout.appendChild(results);

  function save() { U.set(KEY, store); }
  function field(label, node) { var w = el('label', 'lab-field'); w.appendChild(el('span', '', label)); w.appendChild(node); return w; }
  function select(opts, val, fn) { var s = el('select', 'soql-select'); opts.forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0]; if (o[0] === val) op.selected = true; s.appendChild(op); }); s.addEventListener('change', function () { fn(s.value); }); return s; }
  function check(label, val, fn) { var w = el('label', 'lab-check'); var c = el('input'); c.type = 'checkbox'; c.checked = !!val; c.addEventListener('change', function () { fn(c.checked); }); w.appendChild(c); w.appendChild(el('span', '', label)); return w; }
  var roleOpts = Object.keys(S.ROLES).map(function (k) { return [k, S.ROLES[k].name]; });
  var userOpts = S.USERS.map(function (u) { return [u.id, u.name + ' (' + u.title + ')']; });
  var accOpts = [['read', 'Read only'], ['edit', 'Read and edit']];

  function drawControls() {
    U.clear(controls);
    controls.appendChild(el('h3', '', 'The record and its settings'));
    controls.appendChild(el('p', 'lab-note', 'One Account record. Change a setting and the results update straight away.'));
    controls.appendChild(field('Record owner', select(userOpts.filter(function (o) { return o[0] !== 'ada' && o[0] !== 'sam'; }), cfg.owner, function (v) { cfg.owner = v; update(); })));
    controls.appendChild(field('Org-wide default for Accounts', select([['private', 'Private'], ['readonly', 'Public Read Only'], ['readwrite', 'Public Read/Write']], cfg.owd, function (v) { cfg.owd = v; update(); })));
    controls.appendChild(check('Grant access using hierarchies (always on for standard objects, optional on custom objects)', cfg.hierarchy, function (v) { cfg.hierarchy = v; update(); }));
    controls.appendChild(check('Support profile has Edit on Accounts', cfg.supportEdit, function (v) { cfg.supportEdit = v; update(); }));
    var rule = el('fieldset', 'lab-set'); rule.appendChild(el('legend', '', 'Sharing rule'));
    rule.appendChild(check('Use a sharing rule', cfg.rule.on, function (v) { cfg.rule.on = v; drawControls(); update(); }));
    if (cfg.rule.on) {
      rule.appendChild(field('Share records owned by', select(roleOpts, cfg.rule.from, function (v) { cfg.rule.from = v; update(); })));
      rule.appendChild(field('With the role', select(roleOpts, cfg.rule.to, function (v) { cfg.rule.to = v; update(); })));
      rule.appendChild(field('Access level', select(accOpts, cfg.rule.access, function (v) { cfg.rule.access = v; update(); })));
    }
    controls.appendChild(rule);
    var man = el('fieldset', 'lab-set'); man.appendChild(el('legend', '', 'Manual share'));
    man.appendChild(check('Owner shares this record by hand', cfg.manual.on, function (v) { cfg.manual.on = v; drawControls(); update(); }));
    if (cfg.manual.on) {
      man.appendChild(field('Share with', select(userOpts, cfg.manual.user, function (v) { cfg.manual.user = v; update(); })));
      man.appendChild(field('Access level', select(accOpts, cfg.manual.access, function (v) { cfg.manual.access = v; update(); })));
    }
    controls.appendChild(man);
    controls.appendChild(U.btn('Reset settings', 'btn-ghost', function () { cfg = active ? S.startFor(active) : S.defaults(); drawControls(); update(); }));
  }

  function chip(text, on) { return el('span', 'lab-pill ' + (on ? 'yes' : 'no'), text); }
  function drawResults() {
    U.clear(results);
    results.appendChild(el('h3', '', 'Who can see this record?'));
    var r = S.compute(cfg);
    S.USERS.forEach(function (u) {
      var x = r.byId[u.id], row = el('div', 'lab-user ' + x.level);
      var head = el('div', 'lab-user-head');
      var who = el('div', 'lab-who'); who.appendChild(el('strong', '', u.name)); who.appendChild(el('span', '', u.title + ' · ' + (u.role ? S.ROLES[u.role].name : 'no role') + ' · ' + S.PROFILES[u.profile].label));
      var pills = el('div', 'lab-pills'); pills.appendChild(chip('Read', x.read)); pills.appendChild(chip('Edit', x.edit));
      head.appendChild(who); head.appendChild(pills); row.appendChild(head);
      var why = el('ul', 'lab-why');
      x.reasons.forEach(function (t) { why.appendChild(el('li', 'g', t)); });
      x.blocks.forEach(function (t) { why.appendChild(el('li', 'b', t)); });
      row.appendChild(why); results.appendChild(row);
    });
    return r;
  }

  function drawChips() {
    U.clear(chips);
    var free = U.btn('Free play', active ? 'btn-ghost' : 'btn-primary', function () { setActive(null); }); chips.appendChild(free);
    S.CHALLENGES.forEach(function (c, i) {
      var b = U.btn((i + 1) + '. ' + c.title, active && active.id === c.id ? 'btn-primary' : 'btn-ghost', function () { setActive(c); });
      if (store.solved[c.id]) b.classList.add('solved');
      chips.appendChild(b);
    });
    var n = Object.keys(store.solved).length; chips.appendChild(el('span', 'soql-progress', n + ' of ' + S.CHALLENGES.length + ' solved'));
  }

  function setActive(c) {
    active = c; cfg = c ? S.startFor(c) : S.defaults(); pending = false;
    drawChips(); drawControls(); update();
  }
  function update() {
    var r = drawResults();
    goalBox.hidden = !active; U.clear(goalBox);
    if (!active) return;
    goalBox.appendChild(el('span', 'soql-ch-level ' + active.level.toLowerCase(), active.level));
    goalBox.appendChild(el('p', 'lab-goal-ask', active.ask));
    var ok = active.goal(r, cfg);
    var status = el('p', 'lab-status ' + (ok ? 'ok' : ''), ok ? 'Goal met.' : 'Goal not met yet.'); goalBox.appendChild(status);
    var hint = el('p', 'apex-hint', 'Hint: ' + active.hint); hint.hidden = true; goalBox.appendChild(hint);
    if (!ok) goalBox.appendChild(U.btn('Show a hint', 'btn-ghost', function () { hint.hidden = false; }));
    if (ok) {
      goalBox.appendChild(el('p', 'lab-tip', active.tip));
      if (!store.solved[active.id]) { store.solved[active.id] = Date.now(); save(); U.activity(); drawChips(); }
    }
  }

  var h = location.hash.slice(1), start = S.CHALLENGES.filter(function (c) { return c.id === h; })[0] || null;
  setActive(start);
})();
