/* Sharing and visibility simulator: the rules engine and the practice goals. Node-testable.
 * It models one Account record in a small org and answers "who can see it, and why?".
 * Simplified on purpose: it teaches the layers (object permission, owner, org-wide default, role hierarchy,
 * sharing rule, manual share), not every edge case such as teams, territories or Apex managed sharing. */
(function (root) {
  var ROLES = {
    ceo: { name: 'CEO', parent: null },
    vps: { name: 'VP Sales', parent: 'ceo' },
    west: { name: 'Sales West', parent: 'vps' },
    east: { name: 'Sales East', parent: 'vps' },
    supp: { name: 'Support', parent: 'ceo' }
  };
  var USERS = [
    { id: 'ana', name: 'Ana', title: 'CEO', role: 'ceo', profile: 'standard' },
    { id: 'vic', name: 'Vic', title: 'VP Sales', role: 'vps', profile: 'standard' },
    { id: 'wes', name: 'Wes', title: 'Sales West rep', role: 'west', profile: 'sales' },
    { id: 'eva', name: 'Eva', title: 'Sales East rep', role: 'east', profile: 'sales' },
    { id: 'sam', name: 'Sam', title: 'Support lead', role: 'supp', profile: 'support' },
    { id: 'ada', name: 'Ada', title: 'System Administrator', role: null, profile: 'admin' }
  ];
  var PROFILES = {
    standard: { label: 'Standard User', read: true, edit: true },
    sales: { label: 'Sales profile', read: true, edit: true },
    support: { label: 'Support profile', read: true, edit: false },
    admin: { label: 'System Administrator', read: true, edit: true, viewAll: true, modifyAll: true }
  };
  var LEVEL = { none: 0, read: 1, edit: 2 };
  function lv(n) { return n === 2 ? 'edit' : n === 1 ? 'read' : 'none'; }
  function ancestors(role) { var out = [], r = role && ROLES[role] ? ROLES[role].parent : null; while (r) { out.push(r); r = ROLES[r].parent; } return out; }
  function inBranch(role, top) { return !!role && (role === top || ancestors(role).indexOf(top) !== -1); }   // role is top or sits below it
  function userById(id) { return USERS.filter(function (u) { return u.id === id; })[0]; }

  function defaults() {
    return { owner: 'wes', owd: 'private', hierarchy: true, supportEdit: false,
      rule: { on: false, from: 'west', to: 'east', access: 'read' },
      manual: { on: false, user: 'eva', access: 'read' } };
  }

  /* cfg -> { users: [{ id, read, edit, level, reasons:[], blocks:[] }] } */
  function compute(cfg) {
    var owner = userById(cfg.owner);
    var profiles = {}; Object.keys(PROFILES).forEach(function (k) { profiles[k] = Object.assign({}, PROFILES[k]); });
    profiles.support.edit = !!cfg.supportEdit;
    var res = USERS.map(function (u) {
      var p = profiles[u.profile], grants = [], reasons = [], blocks = [];
      if (p.modifyAll) { return { id: u.id, read: true, edit: true, level: 'edit', reasons: ['Modify All Data on the profile: sees and edits every record, whatever the sharing settings say.'], blocks: [] }; }
      if (u.id === owner.id) grants.push([2, 'Record owner: owners can always read and edit their own records.']);
      if (cfg.owd === 'readwrite') grants.push([2, 'Org-wide default is Public Read/Write: everyone with object access can read and edit.']);
      if (cfg.owd === 'readonly') grants.push([1, 'Org-wide default is Public Read Only: everyone with object access can read.']);
      var hier = !!cfg.hierarchy;
      if (hier && u.role && owner.role && ancestors(owner.role).indexOf(u.role) !== -1) {
        grants.push([2, 'Role hierarchy: ' + ROLES[u.role].name + ' is above ' + owner.name + "'s role (" + ROLES[owner.role].name + '), so ' + u.name + ' gets the same access as the owner.']);
      }
      if (cfg.rule && cfg.rule.on && owner.role && inBranch(owner.role, cfg.rule.from)) {
        var level = cfg.rule.access === 'edit' ? 2 : 1, rname = ROLES[cfg.rule.to].name, fname = ROLES[cfg.rule.from].name;
        if (u.role && inBranch(u.role, cfg.rule.to)) grants.push([level, 'Sharing rule: records owned by ' + fname + ' are shared with ' + rname + ' (' + cfg.rule.access + ').']);
        else if (hier && u.role && ancestors(cfg.rule.to).indexOf(u.role) !== -1) grants.push([level, 'Sharing rule plus hierarchy: ' + ROLES[u.role].name + ' is above ' + rname + ', so it inherits what the rule gives ' + rname + '.']);
      }
      if (cfg.manual && cfg.manual.on) {
        var tgt = userById(cfg.manual.user), ml = cfg.manual.access === 'edit' ? 2 : 1;
        if (u.id === tgt.id) grants.push([ml, 'Manual share: the owner shared this record with ' + tgt.name + ' (' + cfg.manual.access + ').']);
        else if (hier && u.role && tgt.role && ancestors(tgt.role).indexOf(u.role) !== -1) grants.push([ml, 'Manual share plus hierarchy: ' + u.name + ' is above ' + tgt.name + ', so they inherit that access.']);
      }
      var best = 0; grants.forEach(function (g) { if (g[0] > best) best = g[0]; });
      reasons = grants.map(function (g) { return g[1]; });
      if (!p.read && !p.viewAll) { blocks.push('The ' + p.label + ' has no Read permission on Accounts. Record sharing can only widen access the profile already allows, so the answer is no.'); return { id: u.id, read: false, edit: false, level: 'none', reasons: reasons, blocks: blocks }; }
      if (best === 0) { blocks.push('No sharing grant reaches ' + u.name + ': the default is ' + ({ private: 'Private', readonly: 'Public Read Only', readwrite: 'Public Read/Write' })[cfg.owd] + ' and nothing else (hierarchy, rule or manual share) applies.'); }
      if (best === 2 && !p.edit) { best = 1; blocks.push('The record grants edit, but the ' + p.label + ' has no Edit permission on Accounts, so the result is capped at read-only.'); }
      return { id: u.id, read: best >= 1, edit: best === 2, level: lv(best), reasons: reasons, blocks: blocks };
    });
    return { users: res, byId: res.reduce(function (m, r) { m[r.id] = r; return m; }, {}) };
  }

  function can(r, id, what) { var u = r.byId[id]; return !!u && !!u[what]; }
  /* Practice goals. Each starts from `start` (overrides on top of defaults) and passes when `goal(result)` is true. */
  var CHALLENGES = [
    { id: 'peer-read', title: 'Share with a peer, read only', level: 'Beginner',
      ask: "Wes owns the account and Eva is a rep in another branch. The org-wide default must stay Private. Make it so Eva can read the record but not edit it, and Sam (Support) still cannot see it.",
      start: {}, hint: 'Leave the default on Private and add a sharing rule or a manual share. Choose Read only.',
      goal: function (r) { return can(r, 'eva', 'read') && !can(r, 'eva', 'edit') && !can(r, 'sam', 'read'); },
      tip: 'A rule widens access beyond the owner. Keeping the default Private is what keeps Sam out. Making the default Public Read Only would have shown it to Sam too.' },
    { id: 'boss-sees', title: 'Why does the manager already see it?', level: 'Beginner',
      ask: "Keep the default Private, with no rules and no manual shares. Find the settings where Vic (VP Sales) can edit the record Wes owns, while Eva cannot see it at all.",
      start: { hierarchy: false }, hint: 'Look at the hierarchy switch. Managers above the owner in the role hierarchy inherit access.',
      goal: function (r, cfg) { return cfg.owner === 'wes' && cfg.owd === 'private' && !cfg.rule.on && !cfg.manual.on && can(r, 'vic', 'edit') && !can(r, 'eva', 'read'); },
      tip: 'The role hierarchy opens records upward, never sideways. Vic sits above Wes, so Vic gets what Wes has, while Eva is a peer branch.' },
    { id: 'two-layers', title: 'Record access is not enough', level: 'Intermediate',
      ask: "Sam (Support) must be able to edit this record. Sam's profile currently has Read only on Accounts, and the default is Private. Use the fewest changes you can.",
      start: {}, hint: 'Two layers must both say yes: the profile needs Edit on the object, and the record needs an edit grant for Sam.',
      goal: function (r) { return can(r, 'sam', 'edit'); },
      tip: 'Sharing only opens records the profile already allows. Giving Sam edit access on the record does nothing until the profile also has Edit on Accounts.' },
    { id: 'lock-down', title: 'Lock it down', level: 'Intermediate',
      ask: 'The default is Public Read/Write and the record is wide open. Make it so only the owner, the owner\'s managers and the admin can read it. Nobody else may read it.',
      start: { owd: 'readwrite' }, hint: 'Which default shares nothing beyond the owner? Keep the hierarchy on so managers still see it.',
      goal: function (r) { return ['wes', 'vic', 'ana', 'ada'].every(function (i) { return can(r, i, 'read'); }) && ['eva', 'sam'].every(function (i) { return !can(r, i, 'read'); }); },
      tip: 'Private is the most restrictive default. Managers keep access through the hierarchy, and the admin through Modify All Data.' },
    { id: 'no-hierarchy', title: 'Hierarchy off, but the VP must still see it', level: 'Advanced',
      ask: "This is a custom object where Grant Access Using Hierarchies is off. Vic must still be able to read the record Wes owns, nobody else outside Sales West may read it, and the default stays Private. Use a sharing rule.",
      start: { hierarchy: false }, hint: 'With the hierarchy off, Vic gets nothing automatically. Share records owned by Sales West with the VP Sales role.',
      goal: function (r, cfg) { return cfg.owd === 'private' && !cfg.hierarchy && cfg.rule.on && can(r, 'vic', 'read') && !can(r, 'eva', 'read') && !can(r, 'sam', 'read'); },
      tip: 'Without the hierarchy, even your manager needs an explicit grant. Rules are how you give access to a role without sharing record by record.' },
    { id: 'owner-change', title: 'The owner changes', level: 'Advanced',
      ask: 'Change the owner to Eva (Sales East). With the default Private and the hierarchy on, make sure Wes can no longer read the record, while Vic and Ana still can.',
      start: { owner: 'wes' }, hint: 'Switch the owner, then check Wes. Sharing follows the new owner, not the old one.',
      goal: function (r, cfg) { return cfg.owner === 'eva' && cfg.owd === 'private' && !cfg.rule.on && !cfg.manual.on && !can(r, 'wes', 'read') && can(r, 'vic', 'read') && can(r, 'ana', 'read'); },
      tip: 'Access that comes from ownership and the hierarchy moves with the owner. That is why reassigning a record can suddenly hide it from someone.' }
  ];
  function startFor(c) { var d = defaults(), s = c.start || {}; Object.keys(s).forEach(function (k) { d[k] = s[k]; }); return d; }

  var api = { ROLES: ROLES, USERS: USERS, PROFILES: PROFILES, defaults: defaults, compute: compute, CHALLENGES: CHALLENGES, startFor: startFor, can: can };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FN_SHARING = api;
})(typeof window !== 'undefined' ? window : globalThis);
