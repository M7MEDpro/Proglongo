import { CppError } from './errors.ts';
import { Cell, fnParams, Ref, type ClassInfo, type Ex, type FieldInfo, type FnInfo, type Frame, type Loc, type ParamInfo, type VarInfo } from './model.ts';
import type { ClassDecl, Expr, FunctionDecl, LambdaExpr } from './parser.ts';
import { callFound, classOf, duplicate, findIn, objOf, settle } from './classes.ts';
import { functionValue } from './pointers.ts';
import type { Compiler, State } from './run.ts';
import { blankClass } from './templates.ts';
import { t } from './text.ts';
import { CLASSES, fnParts, Fun, isClass, isFnPtr, isFunction, NULL, Obj, written, type Ty } from './values.ts';

/* Lambdas and `std::function`: functions that travel as values. */

interface Base {
  src: string;
  line: number;
}
type Shown = Base & { show: (f: Frame) => string };

/** Captured names get slots of their own, far away from the ones of the function. */
const CAPTURES = 500_000;

/** `[count, &sum](int x) { ... }`: a small object with one function in it. */
export function makeLambda(c: Compiler, e: LambdaExpr, base: Base): Ex {
  const { line } = e;
  const name = `lambda#${CLASSES.size + 1}`;
  const nowhere: ClassDecl = { k: 'class', name, word: 'struct', bases: [], fields: [], methods: [], aliases: [], inner: [], friends: [], line, start: e.start, end: e.end };
  const info: ClassInfo = blankClass(c, nowhere, name);
  info.done = true;
  info.size = 1;
  CLASSES.set(name, info);

  let around: State = c.state();
  /** What it remembers: where each one comes from, and the slot it gets inside. */
  const kept: { field: FieldInfo; slot: number; from: Ex; isMove?: boolean }[] = [];
  const byName = new Map<string, VarInfo>();
  /** Names that only exist inside: `[total = 0]`. */
  const fresh = new Map<string, VarInfo>();
  const needsThis = e.self || e.all !== undefined;

  const keep = (what: string, from: Ex, byRef: boolean): VarInfo => {
    const isConst = byRef ? Boolean(from.isConst) : !e.isMutable;
    const type = from.type;
    const field: FieldInfo = {
      name: what, type, isConst, isRef: byRef, access: 'private', owner: info,
      decl: { type: { name: 'auto', isConst: false, isRef: byRef }, name: what, access: 'private', line },
    };
    const slot = CAPTURES + kept.length;
    kept.push({ field, slot, from });
    info.fields.push(field);
    info.all.push(field);
    const v: VarInfo = { slot, type, isConst, line };
    byName.set(what, v);
    return v;
  };
  const outside = <T>(run: () => T): T => {
    const inside = c.state();
    c.load(around);
    try {
      return run();
    } finally {
      around = c.state();
      c.load(inside);
    }
  };

  for (const cap of e.captures) {
    if (byName.has(cap.name)) throw new CppError('type', line, t(`\`${cap.name}\` is captured twice.`, `\`${cap.name}\` متاخدة مرتين.`));
    if (cap.init) {
      let from = c.expr(cap.init);
      if (from.fns?.length === 1) from = functionValue(c, from, from.fns[0], line);
      if (from.build) from = c.guessList(from, line);
      fresh.set(cap.name, keep(cap.name, cap.byRef ? from : c.own(from, from.type), cap.byRef));
      continue;
    }
    if (e.all === (cap.byRef ? '&' : '=')) c.warn(line, t(`\`${e.all}\` already takes \`${cap.name}\` that way.`, `\`${e.all}\` بتاخد \`${cap.name}\` كده أصلًا.`));
    const v = c.localVar(cap.name);
    if (!v) {
      throw new CppError('type', line, t(`There is no variable \`${cap.name}\` here to capture.`, `مفيش متغير اسمه \`${cap.name}\` هنا يتاخد.`), {
        why: c.self && findIn(c.self, cap.name) ? t(`\`${cap.name}\` belongs to the object, so the lambda needs \`this\`.`, `\`${cap.name}\` بتاعة الـ object، فالـ lambda محتاجة \`this\`.`) : undefined,
        fix: c.self && findIn(c.self, cap.name) ? t('Write `[this]`.', 'اكتب `[this]`.') : undefined,
      });
    }
    const from = c.nameExpr({ k: 'name', name: cap.name, std: false, line, start: e.start, end: e.end }, { src: cap.name, line });
    keep(cap.name, cap.byRef ? from : c.own(from, from.type), cap.byRef);
  }

  /** Called when the body uses a variable of the function around it. */
  const capture = (what: string, v: VarInfo, at: number): VarInfo => {
    const known = byName.get(what);
    if (known) return known;
    if (v.slot >= 1_000_000) return v;
    if (!e.all) {
      if (v.known !== undefined || v.fixed !== undefined) return v;
      throw new CppError('type', at, t(`The lambda does not know \`${what}\`.`, `الـ lambda ماتعرفش \`${what}\`.`), {
        why: t('A lambda sees only its own parameters and what is written in its `[ ]`.', 'الـ lambda بتشوف الـ parameters بتاعتها واللي مكتوب في الـ `[ ]` بتاعتها بس.'),
        fix: t(`Write \`[${[...byName.keys(), what].join(', ')}]\` for a copy, or \`[&${what}]\` for the variable itself.`, `اكتب \`[${[...byName.keys(), what].join(', ')}]\` لو عايز نسخة، أو \`[&${what}]\` لو عايز المتغير نفسه.`),
      });
    }
    return outside(() => {
      const from = c.nameExpr({ k: 'name', name: what, std: false, line: at, start: e.start, end: e.end }, { src: what, line: at });
      return keep(what, e.all === '=' ? c.own(from, from.type) : from, e.all === '&');
    });
  };

  const decl: FunctionDecl = {
    k: 'function', name: 'operator()', type: e.ret ?? { name: 'auto', isConst: false, isRef: false }, params: e.params, body: e.body, template: e.template,
    keeps: !e.isMutable, access: 'public', line, start: e.start, end: e.end,
  };
  const inside = (): Partial<State> => ({
    scopes: [...around.scopes, fresh, new Map()], base: around.scopes.length, capture, self: around.self, keeps: around.keeps || (e.selfCopy && !e.isMutable), noThis: around.noThis || !needsThis,
    binds: around.binds, packs: around.packs, packAt: around.packAt, ns: around.ns, usings: around.usings,
  });
  const setUp = (f: Frame) => {
    const obj = objOf(f);
    const { rt } = c;
    for (const { field, slot, from } of kept) {
      const loc = obj.fields.get(field)!;
      f.slots[slot] = loc;
      if (!f.hidden) rt.born(f, { name: field.name, type: field.type, isConst: field.isConst, loc, refTo: field.isRef ? (loc as Cell).name ?? loc.label ?? from.src : undefined, kept: true });
    }
    f.self = (obj as Obj & { me?: Loc }).me;
  };
  const shared: Partial<FnInfo> = { what: 'lambda', owner: info, keeps: !e.isMutable, access: 'public', setUp, hidden: c.program.isLibrary, inside };
  let fn: FnInfo;
  if (e.template) {
    fn = { name: 'operator()', type: 'void', params: [], slots: 0, line, recipe: decl, made: new Map(), ...shared };
  } else {
    fn = { name: 'operator()', slots: 0, line, ...c.head(decl), ...shared };
    c.apart(inside(), () => c.body(fn, decl));
  }
  info.methods.set('operator()', [fn]);
  info.lambda = fn;
  const type: Ty = `class ${name}`;
  const make = (f: Frame): Obj => {
    const obj = new Obj(info) as Obj & { me?: Loc };
    for (const { field, from } of kept) {
      if (field.isRef) {
        obj.fields.set(field, from.loc!(f));
        continue;
      }
      const cell = new Cell(field.name, field.type, field.isConst);
      if (from.into) from.into(f, cell);
      else cell.value = from.ev(f);
      obj.fields.set(field, cell);
    }
    obj.me = f.self;
    if (e.selfCopy && f.self) {
      const cell = new Cell('*this', `class ${around.self!.name}`, !e.isMutable);
      cell.value = duplicate(c, cell.type, f.self, false, line);
      obj.me = cell;
    }
    return obj;
  };
  return { ...base, type, ev: make, into: (f, cell) => { cell.value = make(f); }, show: () => 'lambda' };
}

/** Calls something that is kept in a variable: a lambda, a `std::function` or a pointer to a function. */
export function callValue(c: Compiler, e: Expr, callee: Ex, args: Ex[], base: Shown): Ex {
  const { line } = base;
  const cls = classOf(callee.type);
  if (cls) {
    const found = findIn(cls, 'operator()');
    if (!found?.fns) {
      throw new CppError('type', line, t(`\`${callee.src}\` is an object, and its class has no \`operator()\`, so it cannot be called.`, `\`${callee.src}\` object، والـ class بتاعها مفيهاش \`operator()\`، فماينفعش تتنادى.`));
    }
    return callFound(c, e, settle(c, callee), found.fns, cls.lambda ? 'lambda' : 'operator()', args, base);
  }
  return c.callTo(e, c.behind(callee, args.length, line), args, base, callee);
}

/** Turns anything that can be called into a `std::function`. */
export function toFunction(c: Compiler, given: Ex, to: Ty, line: number): Ex | undefined {
  if (given.type === 'nullptr') return { ...given, type: to };
  const { ret, params } = fnParts(to);
  const wants: ParamInfo[] = fnParams(to);
  const shape = `${written(ret)}(${params.map(written).join(', ')})`;
  let e = given;
  if (e.type === 'function' && e.fns) {
    const fit = e.fns.length === 1 ? e.fns[0] : e.fns.find((x) => x.params.length === wants.length && x.params.every((y, i) => y.type === wants[i].type));
    if (!fit || fit.recipe) return undefined;
    e = functionValue(c, e, fit, line);
  }
  const callable = (isClass(e.type) && findIn(classOf(e.type)!, 'operator()')) || isFnPtr(e.type) || isFunction(e.type);
  if (!callable) return undefined;

  const isRef = ret.endsWith('&');
  const isConst = isRef && ret.startsWith('const ');
  const type = ret.slice(isConst ? 6 : 0, isRef ? -1 : undefined) as Ty;
  const target: Ex = { src: e.src, line, type: e.type, loc: (f) => f.self!, ev: (f) => f.self!.get()!, show: () => e.src };
  const args = wants.map((x, i): Ex => ({
    src: `value ${i + 1}`, line, type: x.type, isConst: x.isConst, moved: !x.isRef, loc: (f) => f.slots[i], ev: (f) => f.slots[i].get()!, show: () => `value ${i + 1}`,
  }));
  let answer: Ex;
  try {
    const node: Expr = { k: 'ready', ex: target, line, start: 0, end: 0 };
    answer = callValue(c, node, target, args, { src: `${e.src}(...)`, line, show: () => e.src });
    if (type !== 'void' && !isRef) answer = c.own(c.coerce(answer, type, line, 'return'), type);
  } catch (err) {
    if (!(err instanceof CppError)) throw err;
    throw new CppError('type', line, t(`\`${e.src}\` does not fit \`${shape}\`.`, `\`${e.src}\` مش على شكل \`${shape}\`.`), {
      why: err.diagnostic.message,
      fix: t(`It must take \`(${params.map(written).join(', ')})\` and give back \`${written(ret)}\`.`, `لازم تاخد \`(${params.map(written).join(', ')})\` وترجّع \`${written(ret)}\`.`),
    });
  }
  const direct = classOf(e.type)?.lambda;
  const info: FnInfo = {
    name: 'std::function', type, isRef, isConst, params: wants, slots: wants.length, line, hidden: true, what: direct ? 'lambda' : undefined,
    run: (f) => (type === 'void' ? (answer.ev(f), { ret: undefined }) : { ret: isRef ? new Ref(answer.loc!(f)) : answer.ev(f) }),
  };
  const held = c.own(e, e.type);
  const label = isClass(e.type) ? 'lambda' : e.src;
  return {
    ...base(e),
    type: to,
    ev: (f) => {
      const v = held.into ? undefined : held.ev(f);
      if (v === NULL) return NULL;
      const box = new Cell(label, e.type, false);
      if (held.into) held.into(f, box);
      else box.value = v;
      return new Fun(v instanceof Fun ? v.name : label, info, box);
    },
    show: () => e.src,
  };
}
const base = (e: Ex) => ({ src: e.src, line: e.line });
