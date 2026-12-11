/* Salesforce formula practice engine: a small interpreter for the formula language used in formula fields and
 * validation rules. Node-testable. A learning tool, not the real compiler: it covers the everyday operators and
 * functions and gives Salesforce-style errors for the mistakes learners make most (text and number mixed, picklists
 * compared directly, unknown fields, wrong argument counts). */
(function (root) {
  function FErr(message, pos) { this.message = message; this.pos = pos; }
  var FUNCS = {};   // name -> { min, max, fn(args, ctx) } ; "lazy" functions get thunks

  /* ---------- values: number | string | boolean | null (blank) | {date:days} | {pick:string|null} ---------- */
  function isDate(v) { return v && typeof v === 'object' && 'date' in v; }
  function isPick(v) { return v && typeof v === 'object' && 'pick' in v; }
  function kind(v) { return v === null ? 'blank' : isDate(v) ? 'date' : isPick(v) ? 'picklist' : typeof v === 'number' ? 'number' : typeof v === 'string' ? 'text' : 'checkbox'; }
  function tname(k) { return ({ number: 'Number', text: 'Text', checkbox: 'Boolean', date: 'Date', picklist: 'Picklist', blank: 'blank' })[k] || k; }
  function days(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 86400000); }
  function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? { date: days(+m[1], +m[2], +m[3]) } : null; }
  function ymd(v) { var d = new Date(v.date * 86400000); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
  function dateText(v) { var x = ymd(v); return x.y + '-' + ('0' + x.m).slice(-2) + '-' + ('0' + x.d).slice(-2); }

  /* ---------- tokenizer ---------- */
  function tokenize(src) {
    var t = [], i = 0, n = src.length, m;
    while (i < n) {
      var c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && src[i + 1] === '*') { var e = src.indexOf('*/', i + 2); if (e < 0) throw new FErr('Comment is not closed. End it with */', i); i = e + 2; continue; }
      if (c === '"' || c === "'") {
        var q = c, j = i + 1, s = '';
        while (j < n && src[j] !== q) { if (src[j] === '\\' && j + 1 < n) { var nx = src[j + 1]; s += nx === 'n' ? '\n' : nx; j += 2; } else s += src[j++]; }
        if (j >= n) throw new FErr('Text is not closed: add the closing ' + q, i);
        t.push({ k: 'str', v: s, p: i }); i = j + 1; continue;
      }
      if ((m = /^\d+(\.\d+)?/.exec(src.slice(i)))) { t.push({ k: 'num', v: parseFloat(m[0]), p: i }); i += m[0].length; continue; }
      if ((m = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*/.exec(src.slice(i)))) { t.push({ k: 'id', v: m[0], p: i }); i += m[0].length; continue; }
      var two = src.substr(i, 2);
      if (['&&', '||', '<=', '>=', '!=', '<>', '=='].indexOf(two) !== -1) { t.push({ k: 'op', v: two === '==' ? '=' : two === '<>' ? '!=' : two, p: i }); i += 2; continue; }
      if ('+-*/^&=<>!(),'.indexOf(c) !== -1) { t.push({ k: 'op', v: c, p: i }); i++; continue; }
      throw new FErr("Unexpected character '" + c + "'", i);
    }
    t.push({ k: 'eof', p: n });
    return t;
  }

  /* ---------- parser (precedence low to high: || ; && ; compare ; + - & ; * / ; ^ ; unary) ---------- */
  function parse(src) {
    var t = tokenize(src), p = 0;
    function peek() { return t[p]; }
    function isOp(v) { return t[p].k === 'op' && t[p].v === v; }
    function take() { return t[p++]; }
    function expect(v) { if (!isOp(v)) { var tk = peek(); throw new FErr('Expected "' + v + '"' + (tk.k === 'eof' ? ' but the formula ended' : ' but found "' + (tk.v === undefined ? '' : tk.v) + '"'), tk.p); } return take(); }
    function bin(next, ops) { return function () { var l = next(); while (peek().k === 'op' && ops.indexOf(peek().v) !== -1) { var o = take(); l = { t: 'bin', op: o.v, l: l, r: next(), p: o.p }; } return l; }; }
    var unary, pow, mul, add, cmp, and, or, expr;
    function primary() {
      var tk = peek();
      if (tk.k === 'num') { take(); return { t: 'lit', v: tk.v }; }
      if (tk.k === 'str') { take(); return { t: 'lit', v: tk.v }; }
      if (tk.k === 'op' && tk.v === '(') { take(); var e = expr(); expect(')'); return e; }
      if (tk.k === 'id') {
        take();
        var up = tk.v.toUpperCase();
        if (isOp('(')) {
          take(); var args = [];
          if (!isOp(')')) { do { args.push(expr()); if (isOp(',')) take(); else break; } while (true); }
          expect(')');
          return { t: 'call', name: up, args: args, p: tk.p };
        }
        if (up === 'TRUE') return { t: 'lit', v: true };
        if (up === 'FALSE') return { t: 'lit', v: false };
        return { t: 'field', name: tk.v, p: tk.p };
      }
      if (tk.k === 'eof') throw new FErr('The formula ended unexpectedly. Check for a missing value or closing bracket', tk.p);
      throw new FErr('Unexpected "' + tk.v + '"', tk.p);
    }
    unary = function () { if (isOp('-') || isOp('!')) { var o = take(); return { t: 'un', op: o.v, e: unary(), p: o.p }; } return pow(); };
    pow = function () { var l = primary(); while (isOp('^')) { var o = take(); l = { t: 'bin', op: '^', l: l, r: primary(), p: o.p }; } return l; };
    mul = bin(unary, ['*', '/']); add = bin(mul, ['+', '-', '&']); cmp = bin(add, ['=', '!=', '<', '>', '<=', '>=']);
    and = bin(cmp, ['&&']); or = bin(and, ['||']); expr = or;
    var ast = expr();
    if (peek().k !== 'eof') throw new FErr('Unexpected "' + peek().v + '". Is an operator or a comma missing?', peek().p);
    return ast;
  }

  /* ---------- evaluation ---------- */
  function num(v, where, pos) {
    if (v === null) return 0;
    if (typeof v === 'number') return v;
    throw new FErr('Incorrect parameter type for ' + where + '. Expected Number, received ' + tname(kind(v)), pos);
  }
  function text(v, where, pos) {
    if (v === null) return '';
    if (typeof v === 'string') return v;
    throw new FErr('Incorrect parameter type for ' + where + '. Expected Text, received ' + tname(kind(v)), pos);
  }
  function bool(v, where, pos) {
    if (typeof v === 'boolean') return v;
    throw new FErr('Incorrect parameter type for ' + where + '. Expected Boolean, received ' + tname(kind(v)), pos);
  }
  function noPick(v, pos, name) { if (isPick(v)) throw new FErr('Field ' + (name || '') + ' is a picklist field. Picklist fields are only supported in certain functions, such as ISPICKVAL, TEXT and ISBLANK', pos); return v; }

  function evalNode(n, ctx) {
    switch (n.t) {
      case 'lit': return n.v;
      case 'field': {
        var f = ctx.schema[n.name]; if (!f) { var guess = Object.keys(ctx.schema).filter(function (k) { return k.toLowerCase() === n.name.toLowerCase(); })[0]; throw new FErr('Field ' + n.name + ' does not exist.' + (guess ? ' Did you mean ' + guess + '? Names must match exactly.' : ' Check spelling.'), n.p); }
        var raw = ctx.rec[n.name]; if (raw === undefined) raw = null;
        if (f === 'picklist') return { pick: raw, field: n.name };
        if (f === 'date') { if (raw === null) return null; return parseDate(raw) || null; }
        return raw;
      }
      case 'un': {
        var v = noPick(evalNode(n.e, ctx), n.p);
        if (n.op === '-') return -num(v, "operator '-'", n.p);
        return !bool(v, "operator '!'", n.p);
      }
      case 'bin': return evalBin(n, ctx);
      case 'call': return evalCall(n, ctx);
    }
    throw new FErr('Unsupported expression', 0);
  }
  function evalBin(n, ctx) {
    var op = n.op;
    if (op === '&&' || op === '||') {
      var l = bool(noPick(evalNode(n.l, ctx), n.p, n.l.name), "operator '" + op + "'", n.p);
      if (op === '&&' && !l) return false; if (op === '||' && l) return true;
      return bool(noPick(evalNode(n.r, ctx), n.p, n.r.name), "operator '" + op + "'", n.p);
    }
    var a = noPick(evalNode(n.l, ctx), n.p, n.l.name), b = noPick(evalNode(n.r, ctx), n.p, n.r.name);
    if (op === '&') return text(a, "operator '&'", n.p) + text(b, "operator '&'", n.p);
    if (op === '+') {
      if (isDate(a) && (typeof b === 'number' || b === null)) return { date: a.date + (b || 0) };
      if (typeof a === 'string' && (typeof b === 'string' || b === null)) return a + (b || '');
      if (typeof a === 'string' || typeof b === 'string') throw new FErr("Incorrect parameter type for operator '+'. Expected Number, received Text. Use & to join text, and TEXT() to turn a number into text", n.p);
      return num(a, "operator '+'", n.p) + num(b, "operator '+'", n.p);
    }
    if (op === '-') {
      if (isDate(a) && isDate(b)) return a.date - b.date;
      if (isDate(a) && (typeof b === 'number' || b === null)) return { date: a.date - (b || 0) };
      return num(a, "operator '-'", n.p) - num(b, "operator '-'", n.p);
    }
    if (op === '*') return num(a, "operator '*'", n.p) * num(b, "operator '*'", n.p);
    if (op === '/') { var d = num(b, "operator '/'", n.p); if (d === 0) throw new FErr('Division by zero. Guard it, for example IF(Total = 0, 0, Part / Total)', n.p); return num(a, "operator '/'", n.p) / d; }
    if (op === '^') return Math.pow(num(a, "operator '^'", n.p), num(b, "operator '^'", n.p));
    // comparisons
    var ka = kind(a), kb = kind(b);
    if (ka === 'blank' || kb === 'blank') { if (ka === 'blank' && kb === 'blank') a = b = 0; else if (ka === 'blank') a = kb === 'text' ? '' : kb === 'date' ? null : 0; else b = ka === 'text' ? '' : ka === 'date' ? null : 0; }
    if (isDate(a)) a = a.date; if (isDate(b)) b = b.date;
    if (typeof a !== typeof b && !(a === null || b === null)) throw new FErr("Incorrect parameter type for operator '" + op + "'. Cannot compare " + tname(ka) + ' with ' + tname(kb), n.p);
    if (a === null || b === null) return op === '!=' ? a !== b : false;
    if (typeof a === 'string' && op !== '=' && op !== '!=') { a = a.toLowerCase(); b = b.toLowerCase(); }
    if (op === '=') return typeof a === 'string' ? a.toLowerCase() === b.toLowerCase() : a === b;
    if (op === '!=') return typeof a === 'string' ? a.toLowerCase() !== b.toLowerCase() : a !== b;
    if (op === '<') return a < b; if (op === '>') return a > b; if (op === '<=') return a <= b; return a >= b;
  }

  function arity(n, min, max) {
    var c = n.args.length;
    if (c < min || (max !== undefined && c > max)) throw new FErr('Incorrect number of parameters for function ' + n.name + "(). Expected " + (max === undefined ? 'at least ' + min : min === max ? min : min + ' to ' + max) + ', received ' + c, n.p);
  }
  function evalCall(n, ctx) {
    var name = n.name, A = n.args;
    function ev(i) { return evalNode(A[i], ctx); }
    function V(i) { return noPick(ev(i), n.p, A[i].name); }
    function N(i) { return num(V(i), name + '()', n.p); }
    function T(i) { return text(V(i), name + '()', n.p); }
    function B(i) { return bool(V(i), name + '()', n.p); }
    switch (name) {
      case 'IF': arity(n, 3, 3); return B(0) ? V(1) : V(2);
      case 'AND': arity(n, 1); for (var i = 0; i < A.length; i++) if (!B(i)) return false; return true;
      case 'OR': arity(n, 1); for (var j = 0; j < A.length; j++) if (B(j)) return true; return false;
      case 'NOT': arity(n, 1, 1); return !B(0);
      case 'ISBLANK': { arity(n, 1, 1); var v = ev(0); if (isPick(v)) return v.pick === null || v.pick === ''; return v === null || v === ''; }
      case 'BLANKVALUE': { arity(n, 2, 2); var bv = V(0); return bv === null || bv === '' ? V(1) : bv; }
      case 'NULLVALUE': { arity(n, 2, 2); var nv = V(0); return nv === null ? V(1) : nv; }
      case 'ISPICKVAL': { arity(n, 2, 2); var pv = ev(0); if (!isPick(pv)) throw new FErr('ISPICKVAL() needs a picklist field as its first parameter', n.p); var want = T(1); return pv.pick !== null && String(pv.pick).toLowerCase() === want.toLowerCase(); }
      case 'TEXT': { arity(n, 1, 1); var tv = ev(0); if (isPick(tv)) return tv.pick === null ? '' : String(tv.pick); if (tv === null) return ''; if (isDate(tv)) return dateText(tv); if (typeof tv === 'number') return String(tv); if (typeof tv === 'boolean') throw new FErr('Incorrect parameter type for function TEXT(). Expected Number, Date, Picklist, received Boolean', n.p); throw new FErr('Incorrect parameter type for function TEXT(). Expected Number, Date or Picklist, received Text. It is already text', n.p); }
      case 'VALUE': { arity(n, 1, 1); var s = T(0).trim(); if (!/^-?\d+(\.\d+)?$/.test(s)) throw new FErr('VALUE() could not turn "' + s + '" into a number', n.p); return parseFloat(s); }
      case 'LEN': arity(n, 1, 1); return T(0).length;
      case 'UPPER': arity(n, 1, 1); return T(0).toUpperCase();
      case 'LOWER': arity(n, 1, 1); return T(0).toLowerCase();
      case 'TRIM': arity(n, 1, 1); return T(0).trim().replace(/\s+/g, ' ');
      case 'LEFT': arity(n, 2, 2); return T(0).slice(0, Math.max(0, N(1)));
      case 'RIGHT': { arity(n, 2, 2); var rs = T(0), rn = Math.max(0, N(1)); return rn ? rs.slice(-rn) : ''; }
      case 'MID': { arity(n, 3, 3); var ms = T(0), st = N(1), ln = N(2); return ms.substr(Math.max(0, st - 1), Math.max(0, ln)); }
      case 'FIND': { arity(n, 2, 3); var fi = T(1).toLowerCase().indexOf(T(0).toLowerCase(), A.length > 2 ? N(2) - 1 : 0); return fi + 1; }
      case 'CONTAINS': arity(n, 2, 2); return T(0).toLowerCase().indexOf(T(1).toLowerCase()) !== -1;
      case 'BEGINS': arity(n, 2, 2); return T(0).toLowerCase().indexOf(T(1).toLowerCase()) === 0;
      case 'SUBSTITUTE': arity(n, 3, 3); return T(0).split(T(1)).join(T(2));
      case 'REGEX': { arity(n, 2, 2); var re; try { re = new RegExp('^(?:' + T(1) + ')$'); } catch (e) { throw new FErr('REGEX() pattern is not valid', n.p); } return re.test(T(0)); }
      case 'ABS': arity(n, 1, 1); return Math.abs(N(0));
      case 'SQRT': { arity(n, 1, 1); var sq = N(0); if (sq < 0) throw new FErr('SQRT() cannot take a negative number', n.p); return Math.sqrt(sq); }
      case 'CEILING': arity(n, 1, 1); return Math.ceil(N(0));
      case 'FLOOR': arity(n, 1, 1); return Math.floor(N(0));
      case 'ROUND': { arity(n, 2, 2); var f = Math.pow(10, N(1)); return Math.round((N(0) + Number.EPSILON) * f) / f; }
      case 'MOD': { arity(n, 2, 2); var dv = N(1); if (dv === 0) throw new FErr('Division by zero in MOD()', n.p); return N(0) % dv; }
      case 'MAX': arity(n, 1); return Math.max.apply(null, A.map(function (x, k) { return N(k); }));
      case 'MIN': arity(n, 1); return Math.min.apply(null, A.map(function (x, k) { return N(k); }));
      case 'CASE': {
        arity(n, 4); if (A.length % 2 !== 0) throw new FErr('CASE() needs an expression, value and result pairs, and a final default result', n.p);
        var subject = V(0);
        for (var k = 1; k + 1 < A.length; k += 2) { var cmpv = V(k); if (typeof subject === 'string' && typeof cmpv === 'string' ? subject.toLowerCase() === cmpv.toLowerCase() : subject === cmpv) return V(k + 1); }
        return V(A.length - 1);
      }
      case 'TODAY': arity(n, 0, 0); return ctx.today;
      case 'DATE': { arity(n, 3, 3); var y = N(0), mo = N(1), d = N(2), dt = new Date(Date.UTC(y, mo - 1, d)); if (dt.getUTCMonth() !== ((mo - 1) % 12 + 12) % 12 || dt.getUTCDate() !== d) throw new FErr('DATE() got an invalid date (' + y + '-' + mo + '-' + d + ')', n.p); return { date: Math.round(dt.getTime() / 86400000) }; }
      case 'YEAR': case 'MONTH': case 'DAY': {
        arity(n, 1, 1); var dv2 = V(0); if (!isDate(dv2)) throw new FErr('Incorrect parameter type for function ' + name + '(). Expected Date, received ' + tname(kind(dv2)), n.p);
        var x = ymd(dv2); return name === 'YEAR' ? x.y : name === 'MONTH' ? x.m : x.d;
      }
      case 'ISCHANGED': case 'PRIORVALUE': case 'ISNEW': throw new FErr(name + '() is not supported in this practice tool. It needs to know the previous version of the record', n.p);
      default: throw new FErr('Unknown function ' + name + '(). Check the spelling', n.p);
    }
  }

  /* ---------- public API ---------- */
  function evaluate(formula, schema, rec, opts) {
    opts = opts || {};
    try {
      if (!String(formula).trim()) throw new FErr('Write a formula first', 0);
      var ast = parse(formula);
      var today = opts.today ? parseDate(opts.today) : (function () { var d = new Date(); return { date: days(d.getFullYear(), d.getMonth() + 1, d.getDate()) }; })();
      var v = evalNode(ast, { schema: schema, rec: rec || {}, today: today });
      if (isPick(v)) throw new FErr('A picklist field cannot be the result by itself. Wrap it in TEXT()', 0);
      return { ok: true, value: v, type: kind(v) };
    } catch (e) {
      if (e instanceof FErr) return { ok: false, error: { message: e.message, pos: e.pos } };
      throw e;
    }
  }
  function show(v) { return v === null ? '(blank)' : isDate(v) ? dateText(v) : typeof v === 'string' ? '"' + v + '"' : String(v); }
  function same(a, b) { if (isDate(a) && isDate(b)) return a.date === b.date; if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-9; return a === b; }

  /* Run a practice challenge. ch: { returnType, schema, today, tests: [{ rec, expect }] } */
  function runChallenge(ch, formula) {
    var results = [], compileError = null;
    for (var i = 0; i < ch.tests.length; i++) {
      var t = ch.tests[i], r = evaluate(formula, ch.schema, t.rec, { today: ch.today });
      if (!r.ok) { if (!compileError) compileError = r.error; results.push({ rec: t.rec, expect: t.expect, error: r.error, pass: false, shown: t.shown !== false }); continue; }
      var expect = ch.returnType === 'date' && typeof t.expect === 'string' ? parseDate(t.expect) : t.expect;
      var wrongType = ch.returnType && !(r.type === ch.returnType || (r.type === 'blank' && ch.returnType !== 'checkbox'));
      results.push({ rec: t.rec, expect: t.expect, got: r.value, gotShown: show(r.value), pass: !wrongType && same(r.value, expect), typeError: wrongType ? 'The formula returns ' + tname(r.type) + ', but this field must return ' + tname(ch.returnType) : null, shown: t.shown !== false });
    }
    return { ok: results.every(function (x) { return x.pass; }), results: results, compileError: compileError };
  }

  var api = { evaluate: evaluate, runChallenge: runChallenge, parseDate: parseDate, dateText: dateText, show: show, FErr: FErr };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FN_FORMULA = api;
})(typeof window !== 'undefined' ? window : globalThis);
