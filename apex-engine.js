/* A small interpreter for a teaching subset of Apex, used by the Apex practice page.
 * Supported: Integer, Long, Decimal, Double, String, Boolean, List, Set, Map; variables, if/else, for, for-each, while, do-while,
 * break, continue, return, try/catch/finally, throw, static methods, simple classes (methods and static fields), ternary, ++ and --,
 * and the most common String, List, Set, Map, Math, Integer, Decimal, System and Assert methods.
 * Not supported: SOQL and DML, triggers, instance classes and fields, interfaces, generics beyond collections, Date/Datetime.
 * It is a learning aid, not a compiler, so it will accept some code that real Apex rejects and the other way round. */
(function (root) {
  'use strict';

  /* ------------------------------------------------------------------ errors */
  function ApexError(type, msg, line) { this.apexType = type; this.apexMsg = msg; this.line = line || 0; }
  ApexError.prototype = Object.create(Error.prototype);
  function CompileError(msg, line) { this.apexMsg = msg; this.line = line || 0; this.compile = true; }
  CompileError.prototype = Object.create(Error.prototype);
  function throwErr(type, msg) { throw new ApexError(type, msg); }

  /* ------------------------------------------------------------------ values */
  function Dec(n) { this.n = parseFloat(Number(n).toPrecision(15)); }
  function ApexList(a, t) { this.a = a || []; this.t = t || 'Object'; }
  function ApexSet(t) { this.m = new Map(); this.t = t || 'Object'; }
  function ApexMap(t) { this.m = new Map(); this.t = t || 'Object'; }
  function ApexObj(cls) { this.cls = cls; }
  function isNum(v) { return typeof v === 'number' || v instanceof Dec; }
  function nv(v) { return v instanceof Dec ? v.n : v; }
  function keyOf(v) { if (v === null || v === undefined) return 'null'; if (typeof v === 'string') return 's:' + v; if (isNum(v)) return 'n:' + nv(v); if (typeof v === 'boolean') return 'b:' + v; return 'o:' + display(v); }
  function display(v) {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'string') return v;
    if (v instanceof Dec) return String(v.n);
    if (typeof v === 'number' || typeof v === 'boolean') return String(v);
    if (v instanceof ApexList) return '(' + v.a.map(display).join(', ') + ')';
    if (v instanceof ApexSet) return '{' + Array.from(v.m.values()).map(display).join(', ') + '}';
    if (v instanceof ApexMap) return '{' + Array.from(v.m.values()).map(function (p) { return display(p[0]) + '=' + display(p[1]); }).join(', ') + '}';
    if (v instanceof ApexError) return v.apexType + ': ' + v.apexMsg;
    return String(v);
  }
  function eq(a, b) {
    if (a === null || a === undefined) return b === null || b === undefined;
    if (b === null || b === undefined) return false;
    if (typeof a === 'string' && typeof b === 'string') return a.toLowerCase() === b.toLowerCase();
    if (isNum(a) && isNum(b)) return nv(a) === nv(b);
    if (a instanceof ApexList && b instanceof ApexList) return a.a.length === b.a.length && a.a.every(function (x, i) { return eq(x, b.a[i]); });
    if (a instanceof ApexSet && b instanceof ApexSet) return a.m.size === b.m.size && Array.from(a.m.keys()).every(function (k) { return b.m.has(k); });
    if (a instanceof ApexMap && b instanceof ApexMap) return a.m.size === b.m.size && Array.from(a.m.keys()).every(function (k) { return b.m.has(k) && eq(a.m.get(k)[1], b.m.get(k)[1]); });
    return a === b;
  }
  function typeName(v) {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'string') return 'String'; if (typeof v === 'boolean') return 'Boolean';
    if (typeof v === 'number') return 'Integer'; if (v instanceof Dec) return 'Decimal';
    if (v instanceof ApexList) return 'List'; if (v instanceof ApexSet) return 'Set'; if (v instanceof ApexMap) return 'Map';
    return 'Object';
  }
  function coerce(t, v, what) {
    if (!t) return v;
    var n = t.name.toLowerCase();
    if (v === null || v === undefined) return null;
    if (n === 'integer' || n === 'long') {
      if (v instanceof Dec) throwErr('System.TypeException', 'Illegal assignment from Decimal to ' + t.name + (what ? ' (' + what + ')' : '') + '. Use Integer.valueOf() or Math.round() to convert.');
      if (typeof v !== 'number') throwErr('System.TypeException', 'Illegal assignment from ' + typeName(v) + ' to ' + t.name);
      return v;
    }
    if (n === 'decimal' || n === 'double') {
      if (typeof v === 'number') return new Dec(v);
      if (v instanceof Dec) return v;
      throwErr('System.TypeException', 'Illegal assignment from ' + typeName(v) + ' to ' + t.name);
    }
    if (n === 'string') { if (typeof v !== 'string') throwErr('System.TypeException', 'Illegal assignment from ' + typeName(v) + ' to String'); return v; }
    if (n === 'boolean') { if (typeof v !== 'boolean') throwErr('System.TypeException', 'Illegal assignment from ' + typeName(v) + ' to Boolean'); return v; }
    return v;
  }

  /* ------------------------------------------------------------------ tokenizer */
  var OPS3 = [], OPS2 = ['==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '=>'];
  function tokenize(src) {
    var out = [], i = 0, line = 1, m, rest;
    while (i < src.length) {
      var c = src[i];
      if (c === '\n') { line++; i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { var e = src.indexOf('*/', i + 2); var chunk = src.slice(i, e < 0 ? src.length : e + 2); line += (chunk.match(/\n/g) || []).length; i = e < 0 ? src.length : e + 2; continue; }
      if (c === "'") {
        var j = i + 1, s = '';
        while (j < src.length && src[j] !== "'") {
          if (src[j] === '\\' && j + 1 < src.length) { var n = src[j + 1]; s += n === 'n' ? '\n' : n === 't' ? '\t' : n === 'r' ? '\r' : n; j += 2; }
          else { if (src[j] === '\n') line++; s += src[j]; j++; }
        }
        if (j >= src.length) throw new CompileError('Unterminated string literal', line);
        out.push({ t: 'str', v: s, line: line }); i = j + 1; continue;
      }
      rest = src.slice(i);
      if ((m = /^\d+\.\d+|^\.\d+/.exec(rest))) { out.push({ t: 'dec', v: parseFloat(m[0]), line: line }); i += m[0].length; continue; }
      if ((m = /^\d+[lL]?/.exec(rest))) { out.push({ t: 'num', v: parseInt(m[0], 10), line: line }); i += m[0].length; continue; }
      if ((m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest))) { out.push({ t: 'id', v: m[0], l: m[0].toLowerCase(), line: line }); i += m[0].length; continue; }
      var two = src.substr(i, 2);
      if (OPS2.indexOf(two) > -1) { out.push({ t: 'op', v: two, line: line }); i += 2; continue; }
      if ('+-*/%<>=!?:;,.(){}[]@&|'.indexOf(c) > -1) { out.push({ t: 'op', v: c, line: line }); i++; continue; }
      throw new CompileError("Unexpected character '" + c + "'", line);
    }
    out.push({ t: 'eof', v: '', line: line });
    return out;
  }

  /* ------------------------------------------------------------------ parser */
  var MODS = { 'public': 1, 'private': 1, 'protected': 1, 'global': 1, 'static': 1, 'final': 1, 'virtual': 1, 'override': 1, 'abstract': 1, 'testmethod': 1, 'webservice': 1, 'transient': 1 };
  var NOT_SUPPORTED = { 'switch': 'switch statements', 'interface': 'interfaces', 'enum': 'enums', 'trigger': 'triggers', 'insert': 'DML statements', 'update': 'DML statements', 'delete': 'DML statements', 'upsert': 'DML statements', 'undelete': 'DML statements' };
  function P(tokens) { this.t = tokens; this.i = 0; }
  P.prototype.pk = function (n) { return this.t[this.i + (n || 0)]; };
  P.prototype.nx = function () { return this.t[this.i++]; };
  P.prototype.isOp = function (v, n) { var k = this.pk(n); return k.t === 'op' && k.v === v; };
  P.prototype.isKw = function (v, n) { var k = this.pk(n); return k.t === 'id' && k.l === v; };
  P.prototype.eatOp = function (v) { if (this.isOp(v)) { this.i++; return true; } return false; };
  P.prototype.eatKw = function (v) { if (this.isKw(v)) { this.i++; return true; } return false; };
  P.prototype.fail = function (msg) {
    var k = this.pk();
    if (msg && /not supported|supported in|are not|Missing closing|needs a catch/.test(msg)) throw new CompileError(msg, k.line);
    throw new CompileError((msg || 'Unexpected token') + (k.t === 'eof' ? ' at the end of the code' : ": '" + k.v + "'"), k.line);
  };
  P.prototype.expectOp = function (v) { if (!this.eatOp(v)) this.fail("Expected '" + v + "'"); };
  P.prototype.expectId = function () { var k = this.pk(); if (k.t !== 'id') this.fail('Expected a name'); this.i++; return k; };

  // type: Name(.Name)* [<Type, Type>] ([])*   -> { name, args }
  P.prototype.tryType = function () {
    var save = this.i, k = this.pk();
    if (k.t !== 'id') return null;
    var name = this.nx().v;
    while (this.isOp('.') && this.pk(1).t === 'id') { this.i++; name += '.' + this.nx().v; }
    var args = [];
    if (this.isOp('<')) {
      this.i++;
      do { var a = this.tryType(); if (!a) { this.i = save; return null; } args.push(a); } while (this.eatOp(','));
      if (!this.eatOp('>')) { this.i = save; return null; }
    }
    while (this.isOp('[') && this.isOp(']', 1)) { this.i += 2; args = [{ name: name, args: args }]; name = 'List'; }
    return { name: name, args: args };
  };

  P.prototype.program = function () {
    var items = [];
    while (this.pk().t !== 'eof') items.push(this.item());
    return items;
  };
  P.prototype.skipAnnotations = function () { while (this.isOp('@')) { this.i++; this.expectId(); if (this.isOp('(')) { var d = 0; do { if (this.isOp('(')) d++; if (this.isOp(')')) d--; this.i++; } while (d > 0 && this.pk().t !== 'eof'); } } };
  P.prototype.skipModifiers = function () {
    var got = false;
    for (;;) {
      this.skipAnnotations();
      var k = this.pk();
      if (k.t === 'id' && MODS[k.l]) { this.i++; got = true; if (k.l === 'static') this.sawStatic = true; continue; }
      if (k.t === 'id' && (k.l === 'with' || k.l === 'without' || k.l === 'inherited') && this.isKw('sharing', 1)) { this.i += 2; got = true; continue; }
      break;
    }
    return got;
  };
  P.prototype.item = function () {
    var save = this.i; this.sawStatic = false;
    this.skipModifiers();
    var k = this.pk();
    if (k.t === 'id' && NOT_SUPPORTED[k.l] && k.l !== 'insert' && k.l !== 'update' && k.l !== 'delete' && k.l !== 'upsert' && k.l !== 'undelete') this.fail(NOT_SUPPORTED[k.l] + ' are not supported in this practice runner');
    if (this.isKw('class')) return this.classDecl();
    var line = k.line;
    var t = this.tryType();
    if (t && this.pk().t === 'id' && this.isOp('(', 1)) {
      var name = this.nx().v;
      return this.methodRest(t, name, line);
    }
    if (t && this.pk().t === 'id' && (this.isOp('=', 1) || this.isOp(';', 1)) && this.sawStatic) { this.i = save; this.skipModifiers(); return { k: 'field', decl: this.declStatement() }; }
    this.i = save;
    return { k: 'stmt', s: this.statement() };
  };
  P.prototype.classDecl = function () {
    this.i++;
    var name = this.expectId().v, parent = null;
    if (this.eatKw('extends')) parent = this.expectId().v;
    if (this.isKw('implements')) this.fail('Interfaces are not supported in this practice runner');
    this.expectOp('{');
    var members = [];
    while (!this.isOp('}')) {
      if (this.pk().t === 'eof') this.fail('Missing closing brace for class ' + name);
      this.sawStatic = false;
      var save = this.i; this.skipModifiers();
      if (this.isKw('class')) this.fail('Inner classes are not supported in this practice runner');
      var line = this.pk().line, t = this.tryType();
      if (t && this.pk().t === 'id' && this.isOp('(', 1)) { var nm = this.nx().v; members.push(this.methodRest(t, nm, line)); continue; }
      if (t && this.pk().t === 'id' && this.isOp('(', 0) === false && (this.isOp('=', 1) || this.isOp(';', 1))) { this.i = save; this.skipModifiers(); members.push({ k: 'field', decl: this.declStatement() }); continue; }
      if (t && this.isOp('(')) this.fail('Constructors are not supported in this practice runner'); // Name(...) with no return type
      this.fail('Only methods and static fields are supported inside a class here');
    }
    this.i++;
    return { k: 'class', name: name, parent: parent, members: members };
  };
  P.prototype.methodRest = function (ret, name, line) {
    this.expectOp('(');
    var params = [];
    if (!this.isOp(')')) {
      do { var pt = this.tryType(); if (!pt) this.fail('Expected a parameter type'); var pn = this.expectId().v; params.push({ type: pt, name: pn }); } while (this.eatOp(','));
    }
    this.expectOp(')');
    var body = this.block();
    return { k: 'method', ret: ret, name: name, params: params, body: body, line: line };
  };
  P.prototype.block = function () {
    this.expectOp('{');
    var out = [];
    while (!this.isOp('}')) { if (this.pk().t === 'eof') this.fail('Missing closing brace'); out.push(this.statement()); }
    this.i++;
    return { k: 'block', body: out };
  };
  P.prototype.declStatement = function () {
    var line = this.pk().line, t = this.tryType();
    var decls = [];
    do {
      var nm = this.expectId().v, init = null;
      if (this.eatOp('=')) init = this.expr();
      decls.push({ name: nm, init: init });
    } while (this.eatOp(','));
    this.expectOp(';');
    return { k: 'decl', type: t, decls: decls, line: line };
  };
  P.prototype.isDecl = function () {
    var save = this.i, t = this.tryType(), ok = false;
    if (t && this.pk().t === 'id' && !{ 'in': 1, 'instanceof': 1 }[this.pk().l]) { var nx = this.pk(1); ok = nx.t === 'op' && (nx.v === '=' || nx.v === ';' || nx.v === ',' || nx.v === ':'); }
    this.i = save; return ok;
  };
  P.prototype.statement = function () {
    var k = this.pk(), line = k.line;
    if (k.t === 'op' && k.v === '{') return this.block();
    if (k.t === 'op' && k.v === ';') { this.i++; return { k: 'block', body: [] }; }
    if (k.t === 'id') {
      if (NOT_SUPPORTED[k.l]) {
        if ({ insert: 1, update: 1, delete: 1, upsert: 1, undelete: 1 }[k.l] && this.pk(1).t === 'id' && !this.isOp('(', 1) && !this.isOp('=', 1) && !this.isOp('.', 1)) this.fail('DML (' + k.v + ') is not supported in this practice runner');
        else if (!{ insert: 1, update: 1, delete: 1, upsert: 1, undelete: 1 }[k.l]) this.fail(NOT_SUPPORTED[k.l] + ' are not supported in this practice runner');
      }
      if (k.l === 'if') {
        this.i++; this.expectOp('('); var c = this.expr(); this.expectOp(')');
        var th = this.statement(), el = null;
        if (this.eatKw('else')) el = this.statement();
        return { k: 'if', c: c, th: th, el: el, line: line };
      }
      if (k.l === 'while') { this.i++; this.expectOp('('); var wc = this.expr(); this.expectOp(')'); return { k: 'while', c: wc, body: this.statement(), line: line }; }
      if (k.l === 'do') { this.i++; var body = this.statement(); if (!this.eatKw('while')) this.fail("Expected 'while'"); this.expectOp('('); var dc = this.expr(); this.expectOp(')'); this.expectOp(';'); return { k: 'dowhile', c: dc, body: body, line: line }; }
      if (k.l === 'for') {
        this.i++; this.expectOp('(');
        var save = this.i, ft = this.tryType();
        if (ft && this.pk().t === 'id' && this.isOp(':', 1)) {
          var vn = this.nx().v; this.i++; var coll = this.expr(); this.expectOp(')');
          return { k: 'foreach', type: ft, name: vn, coll: coll, body: this.statement(), line: line };
        }
        this.i = save;
        var init = null, cond = null, incr = [];
        if (!this.isOp(';')) { if (this.isDecl()) init = this.declStatement(); else { init = { k: 'expr', e: this.expr(), line: line }; this.expectOp(';'); } } else this.i++;
        if (!this.isOp(';')) cond = this.expr(); this.expectOp(';');
        if (!this.isOp(')')) { do { incr.push(this.expr()); } while (this.eatOp(',')); }
        this.expectOp(')');
        return { k: 'for', init: init, cond: cond, incr: incr, body: this.statement(), line: line };
      }
      if (k.l === 'return') { this.i++; var rv = null; if (!this.isOp(';')) rv = this.expr(); this.expectOp(';'); return { k: 'return', e: rv, line: line }; }
      if (k.l === 'break') { this.i++; this.expectOp(';'); return { k: 'break', line: line }; }
      if (k.l === 'continue') { this.i++; this.expectOp(';'); return { k: 'continue', line: line }; }
      if (k.l === 'throw') { this.i++; var te = this.expr(); this.expectOp(';'); return { k: 'throw', e: te, line: line }; }
      if (k.l === 'try') {
        this.i++; var tb = this.block(), catches = [], fin = null;
        while (this.isKw('catch')) { this.i++; this.expectOp('('); var ct = this.tryType(); var cn = this.expectId().v; this.expectOp(')'); catches.push({ type: ct, name: cn, body: this.block() }); }
        if (this.eatKw('finally')) fin = this.block();
        if (!catches.length && !fin) this.fail('A try block needs a catch or finally block');
        return { k: 'try', body: tb, catches: catches, fin: fin, line: line };
      }
      if (MODS[k.l] && k.l === 'final') { this.i++; return this.declStatement(); }
      if (this.isDecl()) return this.declStatement();
    }
    var e = this.expr(); this.expectOp(';');
    return { k: 'expr', e: e, line: line };
  };

  // expressions (precedence climbing)
  P.prototype.expr = function () { return this.assign(); };
  P.prototype.assign = function () {
    var left = this.ternary(), k = this.pk();
    if (k.t === 'op' && (k.v === '=' || k.v === '+=' || k.v === '-=' || k.v === '*=' || k.v === '/=')) {
      if (left.k !== 'var' && left.k !== 'index') this.fail('Invalid assignment target');
      this.i++; var right = this.assign();
      return { k: 'assign', op: k.v, target: left, value: right, line: k.line };
    }
    return left;
  };
  P.prototype.ternary = function () {
    var c = this.bin(0);
    if (this.eatOp('?')) { var a = this.assign(); this.expectOp(':'); var b = this.assign(); return { k: 'cond', c: c, a: a, b: b }; }
    return c;
  };
  var LEVELS = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];
  P.prototype.bin = function (lvl) {
    if (lvl >= LEVELS.length) return this.unary();
    var left = this.bin(lvl + 1);
    for (;;) {
      var k = this.pk();
      if (k.t === 'op' && LEVELS[lvl].indexOf(k.v) > -1) { this.i++; var right = this.bin(lvl + 1); left = { k: 'bin', op: k.v, a: left, b: right, line: k.line }; } else break;
    }
    return left;
  };
  P.prototype.unary = function () {
    var k = this.pk();
    if (k.t === 'op' && (k.v === '!' || k.v === '-' || k.v === '+')) { this.i++; return { k: 'unary', op: k.v, e: this.unary(), line: k.line }; }
    if (k.t === 'op' && (k.v === '++' || k.v === '--')) { this.i++; var t = this.unary(); return { k: 'incdec', op: k.v, target: t, prefix: true, line: k.line }; }
    return this.postfix();
  };
  P.prototype.postfix = function () {
    var e = this.primary();
    for (;;) {
      var k = this.pk();
      if (k.t === 'op' && k.v === '.') {
        this.i++; var nm = this.expectId();
        if (this.isOp('(')) { this.i++; var args = this.args(); e = { k: 'call', target: e, name: nm.v, args: args, line: nm.line }; }
        else e = { k: 'member', target: e, name: nm.v, line: nm.line };
      } else if (k.t === 'op' && k.v === '[') { this.i++; var ix = this.expr(); this.expectOp(']'); e = { k: 'index', target: e, idx: ix, line: k.line }; }
      else if (k.t === 'op' && (k.v === '++' || k.v === '--')) { this.i++; e = { k: 'incdec', op: k.v, target: e, prefix: false, line: k.line }; }
      else break;
    }
    return e;
  };
  P.prototype.args = function () { var a = []; if (!this.isOp(')')) { do { a.push(this.expr()); } while (this.eatOp(',')); } this.expectOp(')'); return a; };
  P.prototype.primary = function () {
    var k = this.pk();
    if (k.t === 'num') { this.i++; return { k: 'lit', v: k.v }; }
    if (k.t === 'dec') { this.i++; return { k: 'lit', v: new Dec(k.v) }; }
    if (k.t === 'str') { this.i++; return { k: 'lit', v: k.v }; }
    if (k.t === 'op' && k.v === '(') {
      this.i++; var save = this.i, ct = this.tryType();
      if (ct && this.isOp(')') && this.pk(1).t !== 'op' ) this.fail('Type casts are not supported in this practice runner');
      this.i = save; var e = this.expr(); this.expectOp(')'); return e;
    }
    if (k.t === 'id') {
      if (k.l === 'true') { this.i++; return { k: 'lit', v: true }; }
      if (k.l === 'false') { this.i++; return { k: 'lit', v: false }; }
      if (k.l === 'null') { this.i++; return { k: 'lit', v: null }; }
      if (k.l === 'new') return this.newExpr();
      if (k.l === 'select' || (k.l === 'this')) this.fail(k.l === 'this' ? "'this' is not supported in this practice runner" : 'SOQL is not supported in this practice runner');
      this.i++;
      if (this.isOp('(')) { this.i++; var args = this.args(); return { k: 'call', target: null, name: k.v, args: args, line: k.line }; }
      return { k: 'var', name: k.v, l: k.l, line: k.line };
    }
    if (k.t === 'op' && k.v === '[') this.fail('Inline SOQL is not supported in this practice runner');
    this.fail();
  };
  P.prototype.newExpr = function () {
    var line = this.pk().line; this.i++;
    var t = this.tryType();
    if (!t) this.fail('Expected a type after new');
    var n = t.name.toLowerCase();
    if (this.isOp('{')) {
      this.i++; var items = [];
      if (n === 'map') {
        while (!this.isOp('}')) { var key = this.expr(); this.expectOp('=>'); var val = this.expr(); items.push([key, val]); if (!this.eatOp(',')) break; }
      } else {
        while (!this.isOp('}')) { items.push(this.expr()); if (!this.eatOp(',')) break; }
      }
      this.expectOp('}');
      return { k: 'newcoll', type: t, items: items, line: line };
    }
    if (this.isOp('[')) this.fail('Arrays with new T[n] are not supported; use a List');
    this.expectOp('('); var args = this.args();
    return { k: 'new', type: t, args: args, line: line };
  };

  /* ------------------------------------------------------------------ interpreter */
  function Scope(parent) { this.v = new Map(); this.p = parent || null; }
  Scope.prototype.find = function (l) { var s = this; while (s) { if (s.v.has(l)) return s; s = s.p; } return null; };

  function Interp(items, opts) {
    this.opts = opts || {}; this.max = this.opts.maxSteps || 200000; this.steps = 0; this.stats = { loops: 0, calls: 0, maxDepth: 0 };
    this.out = []; this.methods = new Map(); this.classes = new Map(); this.excParents = new Map();
    this.global = new Scope(null); this.main = [];
    var self = this;
    items.forEach(function (it) {
      if (it.k === 'method') self.addMethod(it, null);
      else if (it.k === 'class') {
        self.classes.set(it.name.toLowerCase(), it);
        if (it.parent) self.excParents.set(it.name.toLowerCase(), it.parent.toLowerCase());
        it.members.forEach(function (m) { if (m.k === 'method') self.addMethod(m, it.name); else if (m.k === 'field') self.main.push(m.decl); });
      } else if (it.k === 'field') self.main.push(it.decl);
      else self.main.push(it.s);
    });
  }
  Interp.prototype.addMethod = function (m, cls) {
    var key = m.name.toLowerCase();
    if (!this.methods.has(key)) this.methods.set(key, []);
    this.methods.get(key).push({ m: m, cls: cls });
  };
  Interp.prototype.tick = function (line) {
    if (++this.steps > this.max) throw new ApexError('System.LimitException', 'Maximum CPU time exceeded (simulated after ' + this.max + ' steps). Check for an infinite loop.', line);
  };
  Interp.prototype.loopTick = function (line) { this.stats.loops++; this.tick(line); };
  Interp.prototype.debug = function (s) { if (this.out.length < 500) this.out.push(s); else if (this.out.length === 500) this.out.push('... output truncated after 500 lines'); };
  Interp.prototype.runMain = function () {
    var self = this, sc = this.global;
    this.main.forEach(function (s) { var r = self.exec(s, sc); if (r && r.k === 'ret') return; });
  };
  Interp.prototype.callMethod = function (name, args, line) {
    var list = this.methods.get(name.toLowerCase());
    if (!list) throw new ApexError('System.CompileException', 'Method does not exist or incorrect signature: ' + name + '(' + args.map(typeName).join(', ') + ')', line);
    var cands = list.filter(function (x) { return x.m.params.length === args.length; });
    if (!cands.length) throw new ApexError('System.CompileException', 'Method does not exist or incorrect signature: ' + name + ' takes ' + list[0].m.params.length + ' argument(s) but ' + args.length + ' were given', line);
    var m = cands[0].m, sc = new Scope(this.global), self = this;
    m.params.forEach(function (p, i) { var v; try { v = coerce(p.type, args[i], 'argument ' + p.name); } catch (e) { if (e instanceof ApexError) e.line = line; throw e; } sc.v.set(p.name.toLowerCase(), { v: v, t: p.type }); });
    this.depth = (this.depth || 0) + 1; this.stats.calls++; if (this.depth > this.stats.maxDepth) this.stats.maxDepth = this.depth;
    if (this.depth > 300) { this.depth = 0; throw new ApexError('System.LimitException', 'Maximum stack depth has been reached (simulated at 300). Check for runaway recursion.', line); }
    var res;
    try { res = this.exec(m.body, sc); } finally { this.depth = Math.max(0, (this.depth || 1) - 1); }
    var rv = res && res.k === 'ret' ? res.v : null;
    if (m.ret.name.toLowerCase() === 'void') return null;
    return coerce(m.ret, rv, 'return value');
  };
  Interp.prototype.exec = function (s, sc) {
    this.tick(s.line);
    var self = this;
    try {
      switch (s.k) {
        case 'block': { var inner = new Scope(sc); for (var i = 0; i < s.body.length; i++) { var r = this.exec(s.body[i], inner); if (r) return r; } return null; }
        case 'decl': {
          s.decls.forEach(function (d) {
            var v = d.init ? self.ev(d.init, sc) : null;
            if (d.init) v = coerce(s.type, v, d.name);
            if (!d.init) { var tn = s.type.name.toLowerCase(); v = null; }
            if (sc.v.has(d.name.toLowerCase())) throw new ApexError('System.CompileException', 'Duplicate variable: ' + d.name, s.line);
            sc.v.set(d.name.toLowerCase(), { v: v, t: s.type });
          });
          return null;
        }
        case 'expr': this.ev(s.e, sc); return null;
        case 'if': { var c = this.ev(s.c, sc); if (typeof c !== 'boolean') this.condError(c, s.line); if (c) return this.exec(s.th, sc); else if (s.el) return this.exec(s.el, sc); return null; }
        case 'while': { while (true) { this.loopTick(s.line); var wc = this.ev(s.c, sc); if (typeof wc !== 'boolean') this.condError(wc, s.line); if (!wc) break; var r1 = this.exec(s.body, sc); if (r1) { if (r1.k === 'brk') break; if (r1.k === 'ret') return r1; } } return null; }
        case 'dowhile': { do { this.loopTick(s.line); var r2 = this.exec(s.body, sc); if (r2) { if (r2.k === 'brk') break; if (r2.k === 'ret') return r2; } var dc = this.ev(s.c, sc); } while (dc === true); return null; }
        case 'for': {
          var fs = new Scope(sc);
          if (s.init) this.exec(s.init, fs);
          while (true) {
            this.loopTick(s.line);
            if (s.cond) { var fc = this.ev(s.cond, fs); if (typeof fc !== 'boolean') this.condError(fc, s.line); if (!fc) break; }
            var r3 = this.exec(s.body, fs);
            if (r3) { if (r3.k === 'brk') break; if (r3.k === 'ret') return r3; }
            s.incr.forEach(function (e) { self.ev(e, fs); });
          }
          return null;
        }
        case 'foreach': {
          var coll = this.ev(s.coll, sc), arr;
          if (coll === null) throw new ApexError('System.NullPointerException', 'Attempt to de-reference a null object', s.line);
          if (coll instanceof ApexList) arr = coll.a.slice(); else if (coll instanceof ApexSet) arr = Array.from(coll.m.values()); else throw new ApexError('System.TypeException', 'Only a List or Set can be used in a for-each loop', s.line);
          for (var j = 0; j < arr.length; j++) {
            this.loopTick(s.line);
            var fe = new Scope(sc); fe.v.set(s.name.toLowerCase(), { v: coerce(s.type, arr[j]), t: s.type });
            var r4 = this.exec(s.body, fe);
            if (r4) { if (r4.k === 'brk') break; if (r4.k === 'ret') return r4; }
          }
          return null;
        }
        case 'return': return { k: 'ret', v: s.e ? this.ev(s.e, sc) : null };
        case 'break': return { k: 'brk' };
        case 'continue': return { k: 'cnt' };
        case 'throw': {
          var ex = this.ev(s.e, sc);
          if (!(ex instanceof ApexError)) throw new ApexError('System.TypeException', 'Only exceptions can be thrown', s.line);
          ex.line = ex.line || s.line; throw ex;
        }
        case 'try': return this.execTry(s, sc);
      }
    } catch (e) {
      if (e instanceof ApexError && !e.line) e.line = s.line;
      throw e;
    }
    throw new CompileError('Unsupported statement', s.line);
  };
  Interp.prototype.condError = function (c, line) { throw new ApexError('System.TypeException', 'A condition must be a Boolean, but found ' + typeName(c), line); };
  Interp.prototype.isA = function (errType, catchName) {
    var want = catchName.toLowerCase().replace(/^system\./, ''), cur = errType.toLowerCase().replace(/^system\./, '');
    var guard = 0;
    while (cur && guard++ < 10) { if (cur === want) return true; if (want === 'exception') return true; cur = this.excParents.get(cur) || null; }
    return false;
  };
  Interp.prototype.execTry = function (s, sc) {
    var result = null, pending = null;
    try { result = this.exec(s.body, sc); }
    catch (e) {
      if (!(e instanceof ApexError)) throw e;
      var handler = null, self = this;
      s.catches.forEach(function (c) { if (!handler && self.isA(e.apexType, c.type.name)) handler = c; });
      if (!handler) pending = e;
      else {
        var cs = new Scope(sc); cs.v.set(handler.name.toLowerCase(), { v: e, t: handler.type });
        try { result = this.exec(handler.body, cs); } catch (e2) { pending = e2; }
      }
    }
    if (s.fin) { var fr = this.exec(s.fin, sc); if (fr) return fr; }
    if (pending) throw pending;
    return result;
  };

  Interp.prototype.lookup = function (name, l, sc, line) {
    var s = sc.find(l);
    if (!s) throw new ApexError('System.CompileException', 'Variable does not exist: ' + name, line);
    return s.v.get(l);
  };
  Interp.prototype.ev = function (e, sc) {
    var self = this;
    switch (e.k) {
      case 'lit': return e.v;
      case 'var': return this.lookup(e.name, e.l, sc, e.line).v;
      case 'cond': { var c = this.ev(e.c, sc); if (typeof c !== 'boolean') this.condError(c, e.line); return c ? this.ev(e.a, sc) : this.ev(e.b, sc); }
      case 'unary': {
        var v = this.ev(e.e, sc);
        if (e.op === '!') { if (typeof v !== 'boolean') throw new ApexError('System.TypeException', "The ! operator needs a Boolean, but found " + typeName(v), e.line); return !v; }
        if (v === null) throw new ApexError('System.NullPointerException', 'Attempt to de-reference a null object', e.line);
        if (!isNum(v)) throw new ApexError('System.TypeException', 'Unary ' + e.op + ' needs a number', e.line);
        return e.op === '-' ? (v instanceof Dec ? new Dec(-v.n) : -v) : v;
      }
      case 'bin': return this.binary(e, sc);
      case 'assign': {
        var val = this.ev(e.value, sc);
        if (e.op !== '=') { var cur = this.readTarget(e.target, sc); val = this.arith(e.op[0], cur, val, e.line); }
        return this.writeTarget(e.target, val, sc);
      }
      case 'incdec': {
        var old = this.readTarget(e.target, sc);
        if (!isNum(old)) throw new ApexError('System.NullPointerException', 'Attempt to de-reference a null object', e.line);
        var nw = this.arith(e.op === '++' ? '+' : '-', old, 1, e.line);
        this.writeTarget(e.target, nw, sc);
        return e.prefix ? nw : old;
      }
      case 'index': {
        var t = this.ev(e.target, sc), ix = this.ev(e.idx, sc);
        if (t === null) throw new ApexError('System.NullPointerException', 'Attempt to de-reference a null object', e.line);
        if (!(t instanceof ApexList)) throw new ApexError('System.TypeException', 'Only a List can be indexed with [ ]', e.line);
        return this.listGet(t, ix, e.line);
      }
      case 'member': {
        if (e.target.k === 'var' && !sc.find(e.target.l)) {
          var ns = e.target.l, f = e.name.toLowerCase();
          if (ns === 'integer' && f === 'max_value') return 2147483647;
          if (ns === 'integer' && f === 'min_value') return -2147483648;
          if (ns === 'math' && f === 'pi') return new Dec(Math.PI);
        }
        throw new ApexError('System.CompileException', 'Field access is not supported in this practice runner: ' + e.name, e.line);
      }
      case 'call': return this.call(e, sc);
      case 'newcoll': return this.newColl(e, sc);
      case 'new': return this.newObj(e, sc);
    }
    throw new CompileError('Unsupported expression', e.line);
  };
  Interp.prototype.readTarget = function (t, sc) {
    if (t.k === 'var') return this.lookup(t.name, t.l, sc, t.line).v;
    var l = this.ev(t.target, sc), ix = this.ev(t.idx, sc);
    if (l === null) throw new ApexError('System.NullPointerException', 'Attempt to de-reference a null object', t.line);
    return this.listGet(l, ix, t.line);
  };
  Interp.prototype.writeTarget = function (t, val, sc) {
    if (t.k === 'var') { var slot = this.lookup(t.name, t.l, sc, t.line); slot.v = coerce(slot.t, val, t.name); return slot.v; }
    var l = this.ev(t.target, sc), ix = this.ev(t.idx, sc);
    if (l === null) throw new ApexError('System.NullPointerException', 'Attempt to de-reference a null object', t.line);
    this.listGet(l, ix, t.line); l.a[nv(ix)] = val; return val;
  };
  Interp.prototype.listGet = function (l, ix, line) {
    if (typeof ix !== 'number') throw new ApexError('System.TypeException', 'A List index must be an Integer', line);
    if (ix < 0 || ix >= l.a.length) throw new ApexError('System.ListException', 'List index out of bounds: ' + ix, line);
    return l.a[ix];
  };
  Interp.prototype.arith = function (op, a, b, line) {
    if (op === '+' && (typeof a === 'string' || typeof b === 'string')) return display(a) + display(b);
    if (a === null || a === undefined || b === null || b === undefined) throw new ApexError('System.NullPointerException', 'Attempt to de-reference a null object', line);
    if (!isNum(a) || !isNum(b)) throw new ApexError('System.TypeException', "Operator '" + op + "' cannot be applied to " + typeName(a) + ' and ' + typeName(b), line);
    var x = nv(a), y = nv(b), dec = a instanceof Dec || b instanceof Dec, r;
    switch (op) {
      case '+': r = x + y; break;
      case '-': r = x - y; break;
      case '*': r = x * y; break;
      case '/':
        if (y === 0) throw new ApexError('System.MathException', 'Divide by 0', line);
        r = x / y;
        if (!dec && !Number.isInteger(r)) throw new ApexError('System.CompileException', 'This practice runner does not evaluate Integer division that is not exact (' + x + ' / ' + y + '), because Apex rules for it are easy to get wrong. Use Decimal values, for example Decimal.valueOf(' + x + ') / ' + y + ', or Math.mod() and Math.floor().', line);
        break;
      case '%': if (y === 0) throw new ApexError('System.MathException', 'Divide by 0', line); r = x % y; break;
    }
    return dec ? new Dec(r) : r;
  };
  Interp.prototype.binary = function (e, sc) {
    var op = e.op;
    if (op === '&&' || op === '||') {
      var l = this.ev(e.a, sc);
      if (typeof l !== 'boolean') throw new ApexError('System.TypeException', "Operator '" + op + "' needs Boolean values, found " + typeName(l), e.line);
      if (op === '&&' && !l) return false; if (op === '||' && l) return true;
      var r = this.ev(e.b, sc);
      if (typeof r !== 'boolean') throw new ApexError('System.TypeException', "Operator '" + op + "' needs Boolean values, found " + typeName(r), e.line);
      return r;
    }
    var a = this.ev(e.a, sc), b = this.ev(e.b, sc);
    switch (op) {
      case '==': return eq(a, b);
      case '!=': return !eq(a, b);
      case '<': case '>': case '<=': case '>=': {
        if (a === null || b === null) throw new ApexError('System.NullPointerException', 'Attempt to de-reference a null object', e.line);
        var x = isNum(a) ? nv(a) : a, y = isNum(b) ? nv(b) : b;
        if (typeof x !== typeof y) throw new ApexError('System.TypeException', 'Cannot compare ' + typeName(a) + ' with ' + typeName(b), e.line);
        return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
      }
      default: return this.arith(op, a, b, e.line);
    }
  };
  Interp.prototype.newColl = function (e, sc) {
    var n = e.type.name.toLowerCase(), self = this, t = (e.type.args[0] && e.type.args[0].name) || 'Object';
    if (n === 'list') return new ApexList(e.items.map(function (x) { return coerce(e.type.args[0], self.ev(x, sc)); }), t);
    if (n === 'set') { var s = new ApexSet(t); e.items.forEach(function (x) { var v = coerce(e.type.args[0], self.ev(x, sc)); s.m.set(keyOf(v), v); }); return s; }
    if (n === 'map') { var m = new ApexMap(t); e.items.forEach(function (p) { var k = coerce(e.type.args[0], self.ev(p[0], sc)), v = coerce(e.type.args[1], self.ev(p[1], sc)); m.m.set(keyOf(k), [k, v]); }); return m; }
    throw new ApexError('System.CompileException', 'Cannot create a ' + e.type.name + ' with { } here', e.line);
  };
  var EXC = ['exception', 'dmlexception', 'nullpointerexception', 'listexception', 'mathexception', 'illegalargumentexception', 'queryexception', 'typeexception', 'limitexception', 'assertexception', 'custom'];
  Interp.prototype.newObj = function (e, sc) {
    var n = e.type.name.toLowerCase().replace(/^system\./, ''), self = this;
    var args = e.args.map(function (a) { return self.ev(a, sc); });
    var t = (e.type.args[0] && e.type.args[0].name) || 'Object';
    if (n === 'list') { if (args.length && args[0] instanceof ApexList) return new ApexList(args[0].a.slice(), t); if (args.length && args[0] instanceof ApexSet) return new ApexList(Array.from(args[0].m.values()), t); return new ApexList([], t); }
    if (n === 'set') { var s = new ApexSet(t); if (args.length && args[0] instanceof ApexList) args[0].a.forEach(function (v) { s.m.set(keyOf(v), v); }); return s; }
    if (n === 'map') { var m = new ApexMap(t); if (args.length && args[0] instanceof ApexMap) args[0].m.forEach(function (p, k) { m.m.set(k, p.slice()); }); return m; }
    if (this.classes.has(n) && this.excParents.has(n) || EXC.indexOf(n) > -1 || /exception$/.test(n)) {
      var nameOut = this.classes.has(n) ? this.classes.get(n).name : (e.type.name.replace(/^system\./i, '').replace(/^./, function (c) { return c.toUpperCase(); }));
      var isStd = !this.classes.has(n);
      var err = new ApexError(isStd ? 'System.' + nameOut : nameOut, args.length ? display(args[0]) : null, e.line);
      return err;
    }
    throw new ApexError('System.CompileException', 'Cannot create an instance of ' + e.type.name + ' in this practice runner', e.line);
  };

  /* ---- calls: static namespaces and instance methods */
  Interp.prototype.call = function (e, sc) {
    var self = this, line = e.line;
    var args = null;
    function A() { if (!args) args = e.args.map(function (a) { return self.ev(a, sc); }); return args; }
    if (!e.target) return this.callMethod(e.name, A(), line);
    if (e.target.k === 'var' && !sc.find(e.target.l)) {
      var ns = e.target.l, nm = e.name.toLowerCase();
      if (this.classes.has(ns) && this.methods.has(nm)) return this.callMethod(e.name, A(), line);
      var fn = STATIC[ns] && STATIC[ns][nm];
      if (fn) return fn.call(this, A(), line);
      if (STATIC[ns]) throw new ApexError('System.CompileException', 'Method does not exist or incorrect signature: ' + e.target.name + '.' + e.name + '()', line);
      throw new ApexError('System.CompileException', 'Variable does not exist: ' + e.target.name, line);
    }
    var tv = this.ev(e.target, sc);
    if (tv === null || tv === undefined) throw new ApexError('System.NullPointerException', 'Attempt to de-reference a null object', line);
    var table = tv instanceof ApexList ? LISTM : tv instanceof ApexSet ? SETM : tv instanceof ApexMap ? MAPM : typeof tv === 'string' ? STRM : isNum(tv) ? NUMM : tv instanceof ApexError ? EXCM : null;
    var f = table && table[e.name.toLowerCase()];
    if (!f) throw new ApexError('System.CompileException', 'Method does not exist or incorrect signature: ' + typeName(tv) + '.' + e.name + '()', line);
    return f.call(this, tv, A(), line);
  };

  function argc(n, args, name, line) { if (args.length !== n) throw new ApexError('System.CompileException', name + ' expects ' + n + ' argument(s) but ' + args.length + ' were given', line); }
  function needNum(v, line, name) { if (!isNum(v)) throw new ApexError(v === null ? 'System.NullPointerException' : 'System.TypeException', v === null ? 'Attempt to de-reference a null object' : name + ' needs a number', line); return nv(v); }
  function cmpVal(a, b) { var x = isNum(a) ? nv(a) : a, y = isNum(b) ? nv(b) : b; return x < y ? -1 : x > y ? 1 : 0; }

  var STATIC = {
    system: {
      debug: function (a) { this.debug(display(a.length > 1 ? a[1] : a[0])); return null; },
      assertequals: function (a, l) { if (!eq(a[0], a[1])) throw new ApexError('System.AssertException', 'Assertion Failed: Expected: ' + display(a[0]) + ', Actual: ' + display(a[1]) + (a[2] ? ' - ' + display(a[2]) : ''), l); return null; },
      assertnotequals: function (a, l) { if (eq(a[0], a[1])) throw new ApexError('System.AssertException', 'Assertion Failed: Values should differ but both were ' + display(a[0]), l); return null; },
      assert: function (a, l) { if (a[0] !== true) throw new ApexError('System.AssertException', 'Assertion Failed' + (a[1] ? ': ' + display(a[1]) : ''), l); return null; }
    },
    assert: {
      areequal: function (a, l) { return STATIC.system.assertequals.call(this, a, l); },
      arenotequal: function (a, l) { return STATIC.system.assertnotequals.call(this, a, l); },
      istrue: function (a, l) { if (a[0] !== true) throw new ApexError('System.AssertException', 'Assertion Failed: Expected: true, Actual: ' + display(a[0]) + (a[1] ? ' - ' + display(a[1]) : ''), l); return null; },
      isfalse: function (a, l) { if (a[0] !== false) throw new ApexError('System.AssertException', 'Assertion Failed: Expected: false, Actual: ' + display(a[0]) + (a[1] ? ' - ' + display(a[1]) : ''), l); return null; },
      isnull: function (a, l) { if (a[0] !== null) throw new ApexError('System.AssertException', 'Assertion Failed: Expected: null, Actual: ' + display(a[0]), l); return null; },
      isnotnull: function (a, l) { if (a[0] === null) throw new ApexError('System.AssertException', 'Assertion Failed: Expected a value but found null', l); return null; },
      fail: function (a, l) { throw new ApexError('System.AssertException', 'Assertion Failed' + (a[0] ? ': ' + display(a[0]) : ''), l); }
    },
    math: {
      abs: function (a, l) { var v = needNum(a[0], l, 'Math.abs'); return a[0] instanceof Dec ? new Dec(Math.abs(v)) : Math.abs(v); },
      max: function (a, l) { var x = needNum(a[0], l, 'Math.max'), y = needNum(a[1], l, 'Math.max'); var r = Math.max(x, y); return (a[0] instanceof Dec || a[1] instanceof Dec) ? new Dec(r) : r; },
      min: function (a, l) { var x = needNum(a[0], l, 'Math.min'), y = needNum(a[1], l, 'Math.min'); var r = Math.min(x, y); return (a[0] instanceof Dec || a[1] instanceof Dec) ? new Dec(r) : r; },
      mod: function (a, l) { var y = needNum(a[1], l, 'Math.mod'); if (y === 0) throw new ApexError('System.MathException', 'Divide by 0', l); return needNum(a[0], l, 'Math.mod') % y; },
      pow: function (a, l) { return new Dec(Math.pow(needNum(a[0], l, 'Math.pow'), needNum(a[1], l, 'Math.pow'))); },
      sqrt: function (a, l) { var v = needNum(a[0], l, 'Math.sqrt'); if (v < 0) throw new ApexError('System.MathException', 'Math.sqrt needs a value that is not negative', l); return new Dec(Math.sqrt(v)); },
      floor: function (a, l) { return Math.floor(needNum(a[0], l, 'Math.floor')); },
      ceil: function (a, l) { return Math.ceil(needNum(a[0], l, 'Math.ceil')); },
      round: function (a, l) { var v = needNum(a[0], l, 'Math.round'); return Math.sign(v) * Math.round(Math.abs(v)); }
    },
    string: {
      valueof: function (a) { return display(a[0]); },
      isblank: function (a) { return a[0] === null || String(a[0]).trim() === ''; },
      isnotblank: function (a) { return !(a[0] === null || String(a[0]).trim() === ''); },
      isempty: function (a) { return a[0] === null || a[0] === ''; },
      isnotempty: function (a) { return !(a[0] === null || a[0] === ''); },
      join: function (a, l) { if (!(a[0] instanceof ApexList || a[0] instanceof ApexSet)) throw new ApexError('System.TypeException', 'String.join needs a List or Set', l); var arr = a[0] instanceof ApexList ? a[0].a : Array.from(a[0].m.values()); return arr.map(display).join(a[1] === null ? '' : display(a[1])); }
    },
    integer: {
      valueof: function (a, l) {
        var v = a[0];
        if (typeof v === 'string') { if (!/^\s*-?\d+\s*$/.test(v)) throw new ApexError('System.TypeException', 'Invalid integer: ' + v, l); return parseInt(v, 10); }
        if (v === null) throw new ApexError('System.NullPointerException', 'Argument cannot be null', l);
        return Math.sign(nv(v)) * Math.round(Math.abs(nv(v)));
      }
    },
    decimal: { valueof: function (a, l) { var v = a[0]; if (typeof v === 'string') { if (isNaN(parseFloat(v)) || !/^\s*-?\d*\.?\d+\s*$/.test(v)) throw new ApexError('System.TypeException', 'Invalid decimal: ' + v, l); return new Dec(parseFloat(v)); } if (v === null) throw new ApexError('System.NullPointerException', 'Argument cannot be null', l); return new Dec(nv(v)); } },
    boolean: { valueof: function (a) { return String(a[0]).toLowerCase() === 'true'; } }
  };
  STATIC.double = STATIC.decimal; STATIC.long = STATIC.integer;

  function nullThis() { }
  var STRM = {
    length: function (s) { return s.length; },
    touppercase: function (s) { return s.toUpperCase(); },
    tolowercase: function (s) { return s.toLowerCase(); },
    trim: function (s) { return s.trim(); },
    reverse: function (s) { return s.split('').reverse().join(''); },
    capitalize: function (s) { return s.charAt(0).toUpperCase() + s.slice(1); },
    repeat: function (s, a) { return s.repeat(Math.max(0, nv(a[0]))); },
    contains: function (s, a) { return s.indexOf(String(a[0])) > -1; },
    startswith: function (s, a) { return s.toLowerCase().indexOf(String(a[0]).toLowerCase()) === 0; },
    endswith: function (s, a) { var t = String(a[0]).toLowerCase(); return s.toLowerCase().slice(s.length - t.length) === t && s.length >= t.length; },
    indexof: function (s, a) { return s.indexOf(String(a[0])); },
    lastindexof: function (s, a) { return s.lastIndexOf(String(a[0])); },
    substring: function (s, a, l) {
      var from = nv(a[0]), to = a.length > 1 ? nv(a[1]) : s.length;
      if (from < 0 || to > s.length || from > to) throw new ApexError('System.StringException', 'Ending position out of bounds: ' + to, l);
      return s.substring(from, to);
    },
    replace: function (s, a) { return s.split(String(a[0])).join(String(a[1])); },
    split: function (s, a) { return new ApexList(s.split(new RegExp(String(a[0]))), 'String'); },
    equals: function (s, a) { return s === a[0]; },
    equalsignorecase: function (s, a) { return a[0] !== null && s.toLowerCase() === String(a[0]).toLowerCase(); },
    isnumeric: function (s) { return /^\d+$/.test(s); },
    deletewhitespace: function (s) { return s.replace(/\s+/g, ''); },
    tostring: function (s) { return s; }
  };
  var NUMM = {
    intvalue: function (n) { return Math.trunc(nv(n)); },
    longvalue: function (n) { return Math.trunc(nv(n)); },
    doublevalue: function (n) { return new Dec(nv(n)); },
    abs: function (n) { return n instanceof Dec ? new Dec(Math.abs(n.n)) : Math.abs(n); },
    setscale: function (n, a) { var sc = nv(a[0]), f = Math.pow(10, sc), v = nv(n); return new Dec(Math.sign(v) * Math.round(Math.abs(v) * f + 1e-9) / f); },
    tostring: function (n) { return display(n); },
    format: function (n) { return nv(n).toLocaleString('en-US'); }
  };
  var LISTM = {
    add: function (l, a, line) { if (a.length === 2) { var i = nv(a[0]); if (i < 0 || i > l.a.length) throw new ApexError('System.ListException', 'List index out of bounds: ' + i, line); l.a.splice(i, 0, a[1]); return null; } l.a.push(a[0]); return true; },
    addall: function (l, a) { var src = a[0] instanceof ApexSet ? Array.from(a[0].m.values()) : a[0].a; src.forEach(function (v) { l.a.push(v); }); return null; },
    get: function (l, a, line) { return this.listGet(l, a[0], line); },
    set: function (l, a, line) { this.listGet(l, a[0], line); l.a[a[0]] = a[1]; return null; },
    size: function (l) { return l.a.length; },
    isempty: function (l) { return l.a.length === 0; },
    contains: function (l, a) { return l.a.some(function (x) { return eq(x, a[0]); }); },
    indexof: function (l, a) { for (var i = 0; i < l.a.length; i++) if (eq(l.a[i], a[0])) return i; return -1; },
    remove: function (l, a, line) { var i = nv(a[0]); if (i < 0 || i >= l.a.length) throw new ApexError('System.ListException', 'List index out of bounds: ' + i, line); return l.a.splice(i, 1)[0]; },
    clear: function (l) { l.a.length = 0; return null; },
    sort: function (l) { l.a.sort(cmpVal); return null; },
    reverse: function (l) { l.a.reverse(); return null; },
    clone: function (l) { return new ApexList(l.a.slice(), l.t); },
    equals: function (l, a) { return eq(l, a[0]); }
  };
  var SETM = {
    add: function (s, a) { var k = keyOf(a[0]), had = s.m.has(k); if (!had) s.m.set(k, a[0]); return !had; },
    addall: function (s, a) { var src = a[0] instanceof ApexSet ? Array.from(a[0].m.values()) : a[0].a; var ch = false; src.forEach(function (v) { var k = keyOf(v); if (!s.m.has(k)) { s.m.set(k, v); ch = true; } }); return ch; },
    contains: function (s, a) { return s.m.has(keyOf(a[0])); },
    containsall: function (s, a) { var src = a[0] instanceof ApexSet ? Array.from(a[0].m.values()) : a[0].a; return src.every(function (v) { return s.m.has(keyOf(v)); }); },
    remove: function (s, a) { return s.m.delete(keyOf(a[0])); },
    size: function (s) { return s.m.size; },
    isempty: function (s) { return s.m.size === 0; },
    clear: function (s) { s.m.clear(); return null; },
    equals: function (s, a) { return eq(s, a[0]); }
  };
  var MAPM = {
    put: function (m, a) { var k = keyOf(a[0]), old = m.m.has(k) ? m.m.get(k)[1] : null; m.m.set(k, [a[0], a[1]]); return old; },
    get: function (m, a) { var k = keyOf(a[0]); return m.m.has(k) ? m.m.get(k)[1] : null; },
    containskey: function (m, a) { return m.m.has(keyOf(a[0])); },
    remove: function (m, a) { var k = keyOf(a[0]), old = m.m.has(k) ? m.m.get(k)[1] : null; m.m.delete(k); return old; },
    size: function (m) { return m.m.size; },
    isempty: function (m) { return m.m.size === 0; },
    clear: function (m) { m.m.clear(); return null; },
    keyset: function (m) { var s = new ApexSet(); m.m.forEach(function (p, k) { s.m.set(k, p[0]); }); return s; },
    values: function (m) { return new ApexList(Array.from(m.m.values()).map(function (p) { return p[1]; })); },
    putall: function (m, a) { a[0].m.forEach(function (p, k) { m.m.set(k, p.slice()); }); return null; },
    equals: function (m, a) { return eq(m, a[0]); }
  };
  var EXCM = {
    getmessage: function (e) { return e.apexMsg; },
    gettypename: function (e) { return e.apexType; },
    getlinenumber: function (e) { return e.line; }
  };

  /* ------------------------------------------------------------------ public API */
  function toPlain(v) {
    if (v === null || v === undefined) return null;
    if (v instanceof Dec) return v.n;
    if (v instanceof ApexList) return v.a.map(toPlain);
    if (v instanceof ApexSet) return Array.from(v.m.values()).map(toPlain).sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
    if (v instanceof ApexMap) { var o = {}; v.m.forEach(function (p) { o[display(p[0])] = toPlain(p[1]); }); return o; }
    return v;
  }
  function fromPlain(v, type) {
    var n = type && type.name ? type.name.toLowerCase() : '';
    if (v === null || v === undefined) return null;
    if (Array.isArray(v)) {
      var inner = type && type.args && type.args[0];
      var items = v.map(function (x) { return fromPlain(x, inner); });
      if (n === 'set') { var s = new ApexSet(); items.forEach(function (x) { s.m.set(keyOf(x), x); }); return s; }
      return new ApexList(items);
    }
    if (typeof v === 'object') { var m = new ApexMap(); Object.keys(v).forEach(function (k) { m.m.set(keyOf(k), [k, fromPlain(v[k], type && type.args && type.args[1])]); }); return m; }
    if (typeof v === 'number' && (n === 'decimal' || n === 'double')) return new Dec(v);
    return v;
  }
  function plainEq(a, b) {
    if (a === null || b === null) return a === b;
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-9;
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every(function (x, i) { return plainEq(x, b[i]); });
    if (typeof a === 'object' && typeof b === 'object') { var ka = Object.keys(a).sort(), kb = Object.keys(b).sort(); return ka.length === kb.length && ka.every(function (k, i) { return k === kb[i] && plainEq(a[k], b[k]); }); }
    return a === b;
  }
  function describeErr(e) {
    if (e instanceof CompileError) return { type: 'Compile error', message: e.apexMsg, line: e.line };
    if (e instanceof ApexError) return { type: e.apexType, message: e.apexMsg === null ? '' : e.apexMsg, line: e.line };
    return { type: 'Error', message: 'The practice runner hit a problem: ' + (e && e.message), line: 0 };
  }
  function prepare(code, opts) {
    var items = new P(tokenize(String(code || ''))).program();
    return new Interp(items, opts);
  }
  function run(code, opts) {
    var it;
    try { it = prepare(code, opts); } catch (e) { return { ok: false, debug: [], error: describeErr(e) }; }
    try { it.runMain(); return { ok: true, debug: it.out, steps: it.steps, stats: it.stats, max: it.max }; }
    catch (e) { return { ok: false, debug: it.out, error: describeErr(e), steps: it.steps, stats: it.stats, max: it.max }; }
  }
  // tests: [{ args: [...], expect: ... }]; fn: method name
  function runTests(code, fn, tests, opts) {
    var it;
    try { it = prepare(code, opts); } catch (e) { return { ok: false, compileError: describeErr(e), results: [], debug: [] }; }
    var results = [], allOk = true;
    try { it.runMain(); } catch (e) { return { ok: false, compileError: describeErr(e), results: [], debug: it.out }; }
    var list = it.methods.get(String(fn).toLowerCase());
    if (!list) return { ok: false, compileError: { type: 'Missing method', message: 'Your code needs a method called ' + fn + '.', line: 0 }, results: [], debug: it.out };
    var m = list[0].m;
    tests.forEach(function (t) {
      var res = { args: t.args, expect: t.expect };
      it.steps = 0;
      try {
        var args = t.args.map(function (v, i) { return fromPlain(v, m.params[i] && m.params[i].type); });
        if (args.length !== m.params.length) { res.error = { type: 'Signature', message: fn + ' should take ' + t.args.length + ' parameter(s) but yours takes ' + m.params.length + '.' }; }
        else {
          var got = it.callMethod(fn, args, 0);
          res.got = toPlain(got);
          res.pass = plainEq(res.got, t.expect);
        }
      } catch (e) { res.error = describeErr(e); res.pass = false; }
      if (!res.pass) allOk = false;
      results.push(res);
    });
    return { ok: allOk, results: results, debug: it.out };
  }
  var api = { run: run, runTests: runTests, toPlain: toPlain };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FN_APEX = api;
})(typeof window !== 'undefined' ? window : this);
