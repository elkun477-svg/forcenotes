/* A small SOQL interpreter for the practice page. It runs queries against the fictional org in soql-data.js.
 * Supported: SELECT fields (including parent paths such as Account.Name), COUNT() and aggregate functions, child subqueries,
 * WHERE with AND / OR / NOT, comparison operators, LIKE, IN / NOT IN (lists and subqueries), null checks, date literals,
 * GROUP BY, HAVING, ORDER BY (ASC/DESC, NULLS FIRST/LAST), LIMIT and OFFSET. It is a teaching tool, not a full SOQL engine. */
(function (root) {
  var DATA = root.FN_SOQL_DATA || (typeof require !== 'undefined' ? require('./soql-data.js') : null);
  var SCHEMA = DATA.schema, TABLES = DATA.data;

  function fail(msg) { var e = new Error(msg); e.soql = true; throw e; }
  function ci(a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }
  function findKey(obj, name) { for (var k in obj) if (ci(k, name)) return k; return null; }

  /* ---------------------------------------------------------------- tokenizer */
  function tokenize(src) {
    var out = [], i = 0, m;
    while (i < src.length) {
      var c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === "'") {
        var j = i + 1, s = '';
        while (j < src.length && src[j] !== "'") { if (src[j] === '\\' && j + 1 < src.length) { s += src[j + 1]; j += 2; } else { s += src[j]; j++; } }
        if (j >= src.length) fail("unexpected end of query: the string starting at position " + (i + 1) + " is missing its closing quote");
        out.push({ t: 'str', v: s }); i = j + 1; continue;
      }
      m = /^\d{4}-\d{2}-\d{2}/.exec(src.slice(i));
      if (m) { out.push({ t: 'date', v: m[0] }); i += m[0].length; continue; }
      m = /^\d+(\.\d+)?/.exec(src.slice(i));
      if (m) { out.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      m = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*(:\d+)?/.exec(src.slice(i));
      if (m) { out.push({ t: 'id', v: m[0], u: m[0].toUpperCase() }); i += m[0].length; continue; }
      m = /^(<=|>=|!=|<>|=|<|>)/.exec(src.slice(i));
      if (m) { out.push({ t: 'op', v: m[0] === '<>' ? '!=' : m[0] }); i += m[0].length; continue; }
      if ('(),*-'.indexOf(c) > -1) { out.push({ t: 'p', v: c }); i++; continue; }
      fail("unexpected token: '" + c + "'");
    }
    out.push({ t: 'eof', v: '' });
    return out;
  }

  /* ---------------------------------------------------------------- parser */
  var AGG = { COUNT: 1, COUNT_DISTINCT: 1, SUM: 1, AVG: 1, MIN: 1, MAX: 1 };
  var RESERVED = { FROM: 1, WHERE: 1, GROUP: 1, ORDER: 1, LIMIT: 1, OFFSET: 1, HAVING: 1, SELECT: 1, AND: 1, OR: 1, NOT: 1, IN: 1, LIKE: 1, NULLS: 1, ASC: 1, DESC: 1 };

  function Parser(tokens) { this.t = tokens; this.i = 0; }
  Parser.prototype.peek = function (n) { return this.t[this.i + (n || 0)]; };
  Parser.prototype.next = function () { return this.t[this.i++]; };
  Parser.prototype.isKw = function (kw, n) { var k = this.peek(n); return k.t === 'id' && k.u === kw; };
  Parser.prototype.eatKw = function (kw) { if (this.isKw(kw)) { this.i++; return true; } return false; };
  Parser.prototype.expectKw = function (kw) { if (!this.eatKw(kw)) this.unexpected('expected ' + kw); };
  Parser.prototype.isP = function (v) { var k = this.peek(); return k.t === 'p' && k.v === v; };
  Parser.prototype.eatP = function (v) { if (this.isP(v)) { this.i++; return true; } return false; };
  Parser.prototype.expectP = function (v) { if (!this.eatP(v)) this.unexpected("expected '" + v + "'"); };
  Parser.prototype.unexpected = function (extra) {
    var k = this.peek();
    fail(k.t === 'eof' ? 'unexpected end of query' + (extra ? ' (' + extra + ')' : '') : "unexpected token: '" + k.v + "'" + (extra ? ' (' + extra + ')' : ''));
  };
  Parser.prototype.ident = function () { var k = this.peek(); if (k.t !== 'id') this.unexpected('expected a name'); this.i++; return k; };

  Parser.prototype.query = function (isSub) {
    this.expectKw('SELECT');
    var q = { select: [], from: null, where: null, group: [], having: null, order: [], limit: null, offset: null };
    do { q.select.push(this.selectItem()); } while (this.eatP(','));
    this.expectKw('FROM');
    q.from = this.ident().v;
    if (this.peek().t === 'id' && !RESERVED[this.peek().u]) this.i++; // optional alias
    if (this.eatKw('WHERE')) q.where = this.or();
    if (this.eatKw('GROUP')) { this.expectKw('BY'); do { q.group.push(this.operand()); } while (this.eatP(',')); }
    if (this.eatKw('HAVING')) q.having = this.or();
    if (this.eatKw('ORDER')) {
      this.expectKw('BY');
      do {
        var o = { op: this.operand(), dir: 'ASC', nulls: null };
        if (this.eatKw('ASC')) o.dir = 'ASC'; else if (this.eatKw('DESC')) o.dir = 'DESC';
        if (this.eatKw('NULLS')) { if (this.eatKw('FIRST')) o.nulls = 'FIRST'; else if (this.eatKw('LAST')) o.nulls = 'LAST'; else this.unexpected('expected FIRST or LAST'); }
        q.order.push(o);
      } while (this.eatP(','));
    }
    if (this.eatKw('LIMIT')) { var l = this.next(); if (l.t !== 'num') fail('LIMIT needs a number'); q.limit = l.v; }
    if (this.eatKw('OFFSET')) { var f = this.next(); if (f.t !== 'num') fail('OFFSET needs a number'); q.offset = f.v; }
    if (!isSub && this.peek().t !== 'eof') this.unexpected();
    return q;
  };
  Parser.prototype.selectItem = function () {
    if (this.isP('(')) { this.i++; var sub = this.query(true); this.expectP(')'); return { kind: 'sub', q: sub, name: sub.from }; }
    var k = this.peek();
    if (k.t === 'id' && AGG[k.u] && this.peek(1).t === 'p' && this.peek(1).v === '(') {
      this.i += 2;
      var arg = null;
      if (!this.isP(')')) arg = this.ident().v;
      this.expectP(')');
      var alias = null;
      if (this.peek().t === 'id' && !RESERVED[this.peek().u]) alias = this.next().v;
      return { kind: 'agg', fn: k.u, arg: arg, alias: alias };
    }
    if (k.t === 'id' && !RESERVED[k.u]) { this.i++; return { kind: 'field', path: k.v }; }
    this.unexpected('expected a field');
  };
  Parser.prototype.operand = function () {
    var k = this.peek();
    if (k.t === 'id' && AGG[k.u] && this.peek(1).t === 'p' && this.peek(1).v === '(') {
      this.i += 2; var arg = null; if (!this.isP(')')) arg = this.ident().v; this.expectP(')');
      return { kind: 'agg', fn: k.u, arg: arg };
    }
    if (k.t === 'id' && !RESERVED[k.u]) { this.i++; return { kind: 'field', path: k.v }; }
    this.unexpected('expected a field');
  };
  Parser.prototype.or = function () { var l = this.and(); while (this.eatKw('OR')) l = { k: 'or', a: l, b: this.and() }; return l; };
  Parser.prototype.and = function () { var l = this.not(); while (this.eatKw('AND')) l = { k: 'and', a: l, b: this.not() }; return l; };
  Parser.prototype.not = function () { if (this.eatKw('NOT')) return { k: 'not', a: this.not() }; return this.primary(); };
  Parser.prototype.primary = function () {
    if (this.isP('(')) { this.i++; var e = this.or(); this.expectP(')'); return e; }
    var left = this.operand();
    var neg = false;
    if (this.isKw('NOT') && (this.isKw('IN', 1) || this.isKw('LIKE', 1))) { this.i++; neg = true; }
    if (this.eatKw('LIKE')) { var p = this.next(); if (p.t !== 'str') fail('LIKE needs a quoted pattern'); return { k: 'like', l: left, pat: p.v, neg: neg }; }
    if (this.eatKw('IN')) {
      this.expectP('(');
      if (this.isKw('SELECT')) { var sub = this.query(true); this.expectP(')'); return { k: 'insub', l: left, q: sub, neg: neg }; }
      var vals = [];
      do { vals.push(this.value()); } while (this.eatP(','));
      this.expectP(')');
      return { k: 'in', l: left, vals: vals, neg: neg };
    }
    var op = this.peek();
    if (op.t !== 'op') this.unexpected('expected a comparison operator');
    this.i++;
    return { k: 'cmp', l: left, op: op.v, v: this.value() };
  };
  Parser.prototype.value = function () {
    var k = this.next();
    if (k.t === 'str') return { type: 'string', v: k.v };
    if (k.t === 'num') return { type: 'number', v: k.v };
    if (k.t === 'date') return { type: 'date', v: k.v };
    if (k.t === 'p' && k.v === '-') { var n = this.next(); if (n.t !== 'num') this.unexpected('expected a number'); return { type: 'number', v: -n.v }; }
    if (k.t === 'id') {
      if (k.u === 'NULL') return { type: 'null', v: null };
      if (k.u === 'TRUE') return { type: 'boolean', v: true };
      if (k.u === 'FALSE') return { type: 'boolean', v: false };
      var r = dateLiteral(k.u);
      if (r) return { type: 'daterange', v: r };
    }
    this.i--; this.unexpected('expected a value');
  };

  /* ---------------------------------------------------------------- dates */
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; }
  function dateLiteral(u) {
    var t = new Date(), today = new Date(t.getFullYear(), t.getMonth(), t.getDate()), y = today.getFullYear(), m = today.getMonth();
    var mm = /^(LAST_N_DAYS|NEXT_N_DAYS):(\d+)$/.exec(u);
    if (mm) { var n = parseInt(mm[2], 10); return mm[1] === 'LAST_N_DAYS' ? [iso(addDays(today, -n)), iso(today)] : [iso(today), iso(addDays(today, n))]; }
    switch (u) {
      case 'TODAY': return [iso(today), iso(today)];
      case 'YESTERDAY': return [iso(addDays(today, -1)), iso(addDays(today, -1))];
      case 'TOMORROW': return [iso(addDays(today, 1)), iso(addDays(today, 1))];
      case 'THIS_YEAR': return [y + '-01-01', y + '-12-31'];
      case 'LAST_YEAR': return [(y - 1) + '-01-01', (y - 1) + '-12-31'];
      case 'NEXT_YEAR': return [(y + 1) + '-01-01', (y + 1) + '-12-31'];
      case 'THIS_MONTH': return [iso(new Date(y, m, 1)), iso(new Date(y, m + 1, 0))];
      case 'LAST_MONTH': return [iso(new Date(y, m - 1, 1)), iso(new Date(y, m, 0))];
      case 'NEXT_MONTH': return [iso(new Date(y, m + 1, 1)), iso(new Date(y, m + 2, 0))];
    }
    return null;
  }

  /* ---------------------------------------------------------------- field resolution */
  var INDEX = {};
  Object.keys(TABLES).forEach(function (o) { INDEX[o] = {}; TABLES[o].forEach(function (r) { INDEX[o][r.Id] = r; }); });

  function objectName(name) { var k = findKey(SCHEMA, name); if (!k) fail("sObject type '" + name + "' is not supported. Try Account, Contact, Opportunity, Case or User."); return k; }
  // Returns { get(record) -> value, type, label }
  function resolve(objName, path) {
    var parts = path.split('.'), cur = objName, hops = [];
    for (var i = 0; i < parts.length - 1; i++) {
      var rk = findKey(SCHEMA[cur].parents, parts[i]);
      if (!rk) fail("No such relationship '" + parts[i] + "' on entity '" + cur + "'");
      hops.push(SCHEMA[cur].parents[rk]); cur = SCHEMA[cur].parents[rk].object;
    }
    var fk = findKey(SCHEMA[cur].fields, parts[parts.length - 1]);
    if (!fk) fail("No such column '" + parts[parts.length - 1] + "' on entity '" + cur + "'. Click an object in the schema to see its fields.");
    return {
      type: SCHEMA[cur].fields[fk], label: path,
      get: function (rec) {
        var r = rec;
        for (var h = 0; h < hops.length; h++) { if (!r) return null; r = INDEX[hops[h].object][r[hops[h].field]] || null; }
        return r ? (r[fk] === undefined ? null : r[fk]) : null;
      }
    };
  }

  /* ---------------------------------------------------------------- evaluation */
  function norm(v) { return typeof v === 'string' ? v.toLowerCase() : v; }
  function cmpVals(a, b) { a = norm(a); b = norm(b); return a < b ? -1 : a > b ? 1 : 0; }
  function likeRe(p) { return new RegExp('^' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i'); }

  function compare(val, op, lit) {
    if (lit.type === 'null') return op === '=' ? val === null : val !== null;
    if (lit.type === 'daterange') {
      var lo = lit.v[0], hi = lit.v[1];
      if (val === null) return op === '!=';
      switch (op) { case '=': return val >= lo && val <= hi; case '!=': return !(val >= lo && val <= hi); case '<': return val < lo; case '<=': return val <= hi; case '>': return val > hi; case '>=': return val >= lo; }
    }
    if (val === null) return op === '!=';
    var c = cmpVals(val, lit.v);
    switch (op) { case '=': return c === 0; case '!=': return c !== 0; case '<': return c < 0; case '<=': return c <= 0; case '>': return c > 0; case '>=': return c >= 0; }
    return false;
  }
  function checkType(r, lit, label) {
    if (lit.type === 'null' || lit.type === 'daterange') return;
    var ok = (r.type === 'number' && lit.type === 'number') || ((r.type === 'string' || r.type === 'id') && lit.type === 'string') || (r.type === 'boolean' && lit.type === 'boolean') || (r.type === 'date' && (lit.type === 'date' || lit.type === 'string'));
    if (!ok) fail("invalid value for '" + label + "': expected a " + (r.type === 'id' ? 'string' : r.type) + " value, found " + lit.type);
  }

  // Compile a condition tree into a function(record, group) -> boolean. group is only used for HAVING.
  function compileCond(node, objName, inHaving) {
    switch (node.k) {
      case 'and': { var a = compileCond(node.a, objName, inHaving), b = compileCond(node.b, objName, inHaving); return function (r, g) { return a(r, g) && b(r, g); }; }
      case 'or': { var a2 = compileCond(node.a, objName, inHaving), b2 = compileCond(node.b, objName, inHaving); return function (r, g) { return a2(r, g) || b2(r, g); }; }
      case 'not': { var n = compileCond(node.a, objName, inHaving); return function (r, g) { return !n(r, g); }; }
    }
    var getter, rinfo = null, label;
    if (node.l.kind === 'agg') {
      if (!inHaving) fail('Aggregate functions are only allowed in SELECT, HAVING and ORDER BY, not in WHERE');
      getter = function (r, g) { return aggregate(node.l, g, objName); }; label = node.l.fn; rinfo = { type: 'number' };
    } else {
      rinfo = resolve(objName, node.l.path); label = node.l.path;
      getter = function (r, g) { return rinfo.get(r); };
    }
    switch (node.k) {
      case 'cmp': checkType(rinfo, node.v, label); return function (r, g) { return compare(getter(r, g), node.op, node.v); };
      case 'like': { var re = likeRe(node.pat); return function (r, g) { var v = getter(r, g); var m = v !== null && re.test(String(v)); return node.neg ? !m : m; }; }
      case 'in': {
        node.vals.forEach(function (v) { checkType(rinfo, v, label); });
        return function (r, g) { var v = getter(r, g); var hit = node.vals.some(function (l) { return l.type === 'null' ? v === null : (v !== null && cmpVals(v, l.v) === 0); }); return node.neg ? !hit : hit; };
      }
      case 'insub': {
        var inner = null;
        return function (r, g) {
          if (!inner) {
            if (node.q.select.length !== 1 || node.q.select[0].kind !== 'field') fail('A subquery used with IN must select exactly one field');
            var res = execute(node.q); var key = res.columns[0].key; inner = {};
            res.rows.forEach(function (row) { if (row[key] !== null && row[key] !== undefined) inner[String(row[key]).toLowerCase()] = 1; });
          }
          var v = getter(r, g); var hit = v !== null && !!inner[String(v).toLowerCase()];
          return node.neg ? !hit : hit;
        };
      }
    }
    fail('unsupported condition');
  }

  function aggregate(a, rows, objName) {
    var fn = a.fn;
    if (fn === 'COUNT' && !a.arg) return rows.length;
    var f = resolve(objName, a.arg);
    var vals = rows.map(f.get).filter(function (v) { return v !== null; });
    if (fn === 'COUNT') return vals.length;
    if (fn === 'COUNT_DISTINCT') { var seen = {}; vals.forEach(function (v) { seen[String(v).toLowerCase()] = 1; }); return Object.keys(seen).length; }
    if (fn === 'SUM' || fn === 'AVG') {
      if (f.type !== 'number') fail(fn + '() needs a number field, but ' + a.arg + ' is a ' + f.type);
      if (!vals.length) return null;
      var s = vals.reduce(function (x, y) { return x + y; }, 0);
      return fn === 'SUM' ? s : s / vals.length;
    }
    if (!vals.length) return null;
    return vals.reduce(function (x, y) { return (fn === 'MIN' ? cmpVals(y, x) < 0 : cmpVals(y, x) > 0) ? y : x; });
  }

  function execute(q) {
    var obj = objectName(q.from), rows = TABLES[obj].slice();
    if (q.where) { var w = compileCond(q.where, obj, false); rows = rows.filter(function (r) { return w(r, null); }); }

    var hasAgg = q.select.some(function (s) { return s.kind === 'agg'; });
    var onlyCount = q.select.length === 1 && q.select[0].kind === 'agg' && q.select[0].fn === 'COUNT' && !q.select[0].arg && !q.group.length;
    var columns = [], out;

    if (hasAgg || q.group.length) {
      q.select.forEach(function (s) { if (s.kind === 'sub') fail('Child subqueries cannot be combined with aggregate functions or GROUP BY here'); });
      var groups = [];
      if (q.group.length) {
        var gres = q.group.map(function (g) { if (g.kind !== 'field') fail('GROUP BY needs fields'); return resolve(obj, g.path); });
        var map = {};
        rows.forEach(function (r) {
          var key = JSON.stringify(gres.map(function (g) { var v = g.get(r); return typeof v === 'string' ? v.toLowerCase() : v; }));
          if (!map[key]) { map[key] = { rows: [], keys: gres.map(function (g) { return g.get(r); }) }; groups.push(map[key]); }
          map[key].rows.push(r);
        });
      } else groups = [{ rows: rows, keys: [] }];
      var aggIdx = 0;
      var cols = q.select.map(function (s) {
        if (s.kind === 'agg') { var key = s.alias || 'expr' + (aggIdx++); return { key: key, label: key, s: s }; }
        var gi = -1; q.group.forEach(function (g, i) { if (ci(g.path, s.path)) gi = i; });
        if (gi < 0) fail('Field must be grouped or aggregated: ' + s.path);
        return { key: s.path, label: s.path, gi: gi };
      });
      columns = cols;
      out = groups.map(function (g) {
        var row = {};
        cols.forEach(function (c) { row[c.key] = c.s ? aggregate(c.s, g.rows, obj) : g.keys[c.gi]; });
        row.__g = g;
        return row;
      });
      if (q.having) { var h = compileCond(q.having, obj, true); out = out.filter(function (r) { return h(null, r.__g.rows); }); }
      if (q.order.length) out = sortRows(out, q.order, obj, function (row, o) { return o.kind === 'agg' ? aggregate(o, row.__g.rows, obj) : (function () { var c = cols.filter(function (x) { return x.s ? false : ci(x.key, o.path); })[0]; if (!c) fail('ORDER BY field must also be selected when grouping: ' + o.path); return row[c.key]; })(); });
      out.forEach(function (r) { delete r.__g; });
    } else {
      if (q.having) fail('HAVING needs GROUP BY');
      q.select.forEach(function (s) { columns.push(s.kind === 'sub' ? { key: s.name, label: s.name, sub: s.q } : { key: s.path, label: s.path, f: resolve(obj, s.path) }); });
      if (q.order.length) {
        var ords = q.order.map(function (o) { if (o.op.kind !== 'field') fail('ORDER BY needs a field'); return { r: resolve(obj, o.op.path) }; });
        rows = sortRows(rows, q.order, obj, function (rec, o, i) { return ords[i].r.get(rec); }, true);
      }
      var subCache = {};
      out = rows.map(function (rec) {
        var row = {};
        columns.forEach(function (c) {
          if (c.sub) {
            var rk = findKey(SCHEMA[obj].children, c.sub.from);
            if (!rk) fail("Didn't understand relationship '" + c.sub.from + "' in FROM part of query. Child relationships on " + obj + ": " + Object.keys(SCHEMA[obj].children).join(', '));
            var rel = SCHEMA[obj].children[rk];
            var sq = JSON.parse(JSON.stringify(c.sub)); sq.from = rel.object;
            var inner = { k: 'cmp', l: { kind: 'field', path: rel.field }, op: '=', v: { type: 'string', v: rec.Id } };
            sq.where = sq.where ? { k: 'and', a: inner, b: sq.where } : inner;
            row[c.key] = execute(sq).rows;
          } else row[c.key] = c.f.get(rec);
        });
        return row;
      });
    }
    var total = out.length;
    if (q.offset) out = out.slice(q.offset);
    if (q.limit !== null) out = out.slice(0, q.limit);
    if (onlyCount) return { columns: [], rows: [], total: rows.length, countOnly: true, object: obj };
    return { columns: columns.map(function (c) { return { key: c.key, label: c.label, sub: !!c.sub }; }), rows: out, total: total, object: obj };
  }

  function sortRows(rows, order, obj, valueOf, raw) {
    var keyed = rows.map(function (r, i) { return { r: r, i: i }; });
    keyed.sort(function (A, B) {
      for (var k = 0; k < order.length; k++) {
        var o = order[k], op = o.op || o, va = valueOf(A.r, op, k), vb = valueOf(B.r, op, k);
        var desc = o.dir === 'DESC', nullsFirst = o.nulls ? o.nulls === 'FIRST' : !desc;
        if (va === null || va === undefined || vb === null || vb === undefined) {
          var an = va === null || va === undefined, bn = vb === null || vb === undefined;
          if (an && bn) continue;
          return an ? (nullsFirst ? -1 : 1) : (nullsFirst ? 1 : -1);
        }
        var c = cmpVals(va, vb);
        if (c !== 0) return desc ? -c : c;
      }
      return A.i - B.i;
    });
    return keyed.map(function (x) { return x.r; });
  }

  function run(text) {
    try {
      var src = String(text || '').trim().replace(/;+\s*$/, '');
      if (!src) fail('Type a query first, for example: SELECT Name FROM Account');
      var q = new Parser(tokenize(src)).query(false);
      var t0 = Date.now();
      var res = execute(q); res.ms = Date.now() - t0;
      return { ok: true, result: res };
    } catch (e) {
      if (e && e.soql) return { ok: false, error: e.message };
      return { ok: false, error: 'Something went wrong running that query: ' + (e && e.message) };
    }
  }
  // A comparable fingerprint of a result, used to check challenge answers.
  function fingerprint(res, ordered) {
    if (res.countOnly) return ['count:' + res.total];
    var rows = res.rows.map(function (r) {
      return JSON.stringify(res.columns.map(function (c) {
        var v = r[c.key];
        if (Array.isArray(v)) return v.map(function (x) { return Object.keys(x).map(function (k) { return norm(x[k]); }); });
        if (typeof v === 'number') return Math.round(v * 100) / 100;
        return norm(v === undefined ? null : v);
      }));
    });
    return ordered ? rows : rows.sort();
  }
  var api = { run: run, fingerprint: fingerprint, schema: SCHEMA, data: TABLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FN_SOQL = api;
})(typeof window !== 'undefined' ? window : this);
