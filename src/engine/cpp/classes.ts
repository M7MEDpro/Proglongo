import { closest, CppError } from './errors.ts';
import {
  Cell, cares, fnType, kindOf, needed, signature,
  type Bound, type ClassInfo, type Ex, type FieldInfo, type FnInfo, type Frame, type Loc, type ParamInfo, type Passed,
} from './model.ts';
import type { Access, ClassDecl, Expr, FunctionDecl, ListExpr } from './parser.ts';
import { pointAt } from './pointers.ts';
import type { Compiler } from './run.ts';
import { t, type Text } from './text.ts';
import {
  align, bytes, CLASSES, clone, Fun, isClass, isEnum, isFunction, isList, isNumber, isPtr, isVector, itemType, List, NULL, Obj, pointee, ptrTo, showValue, untouched, written, zero,
  type Ty, type Val,
} from './values.ts';

/* Structs and classes: what they hold, how they start, how they are copied and how they end. */

interface Base {
  src: string;
  line: number;
}
type Shown = Base & { show: (f: Frame) => string };

export const classOf = (ty: Ty): ClassInfo | undefined => (isClass(ty) ? (CLASSES.get(ty.slice(6)) as ClassInfo | undefined) : undefined);
export const tyOf = (cls: ClassInfo): Ty => `class ${cls.name}`;
const short = (cls: ClassInfo) => written(cls.name).replace(/^.*?::(?=[^<]*(<|$))/, '');
/** `cls` itself, or one of the classes it is built on. */
export const isKindOf = (cls: ClassInfo, base: ClassInfo): boolean => cls === base || cls.bases.some((b) => isKindOf(b.cls, base));

/* ---------- Reading a class ---------- */

/** Fills in everything a class has. Its function bodies come later, when all of it is known. */
export function readClass(c: Compiler, info: ClassInfo, decl: ClassDecl) {
  const { line } = decl;
  const me = tyOf(info);
  for (const base of decl.bases) {
    const types = base.type.pack ? c.eachPack(base.type, () => c.typeOf(base.type, line)) : [c.typeOf(base.type, line)];
    for (const type of types) {
      const cls = classOf(type);
      if (!cls) throw new CppError('type', line, t(`\`${written(type)}\` is not a class, so nothing can be built on it.`, `\`${written(type)}\` مش class، فماينفعش نبني عليها.`));
      if (cls === info || !cls.done) throw new CppError('type', line, t(`\`${written(type)}\` is not finished yet, so it cannot be a base.`, `\`${written(type)}\` لسه ماخلصتش، فماينفعش تبقى base.`));
      if (cls.decl.isFinal) {
        throw new CppError('type', line, t(`\`${short(cls)}\` is \`final\`, so nothing can be built on it.`, `\`${short(cls)}\` معمولة \`final\`، فماينفعش حاجة تتبني عليها.`));
      }
      info.bases.push({ cls, access: base.access });
      for (const [key, fn] of cls.table) info.table.set(key, fn);
    }
  }
  for (const inner of decl.inner) {
    const own = { ...inner, name: `${info.name}::${inner.name.slice(inner.name.lastIndexOf('::') + 2)}` };
    if (own.k === 'enum') {
      if (!c.enums.has(own.name)) c.enumDecl(own);
    } else c.classDecl(own);
  }

  const seen = new Map<string, number>();
  const taken = (name: string, at: number) => {
    const old = seen.get(name);
    if (old !== undefined) {
      throw new CppError('type', at, t(`\`${short(info)}\` already has a \`${name}\`, on line ${old}.`, `\`${short(info)}\` فيها \`${name}\` قبل كده، في سطر ${old}.`), {
        fix: t('Give one of them another name.', 'غيّر اسم واحد منهم.'),
      });
    }
    seen.set(name, at);
  };

  for (const f of decl.fields) {
    taken(f.name, f.line);
    const isAuto = f.type.name === 'auto' && !f.type.of;
    if (isAuto && !f.isStatic) throw new CppError('type', f.line, t('A value inside a class cannot be `auto`.', 'القيمة اللي جوه class ماينفعش تبقى `auto`.'));
    const full = isAuto ? undefined : c.fullOf(f.type, f.line);
    const type = full ? c.withDims(full.type, f.dims, f.line, f.list?.items.length) : c.expr(f.init!).type;
    if (!f.isStatic) {
      if (type === me) {
        throw new CppError('type', f.line, t(`A \`${short(info)}\` cannot hold another whole \`${short(info)}\`.`, `\`${short(info)}\` ماينفعش تشيل \`${short(info)}\` كاملة تانية جواها.`), {
          why: t('It would hold one that holds one that holds one, without end.', 'هتبقى شايلة واحدة، جواها واحدة، جواها واحدة، ومش هتخلص.'),
          fix: t(`Hold a pointer: \`${short(info)}* ${f.name}\``, `شيل pointer: \`${short(info)}* ${f.name}\``),
        });
      }
      const inside = classOf(type);
      if (inside && !inside.done) throw notDone(inside, f.line);
      info.fields.push({ name: f.name, type, isConst: full!.isConst, isRef: full!.isRef, isMutable: f.isMutable, access: f.access, owner: info, decl: f });
      continue;
    }
    const isConst = f.type.isConst;
    const slot = c.statics++;
    const fixed = isConst && f.init ? c.constant(f.init, type) : undefined;
    info.statics.set(f.name, { slot, type, isConst, line: f.line, access: f.access, home: c, fixed, known: typeof fixed === 'bigint' ? fixed : undefined });
    if (f.init || f.list || f.isInline) c.startStatic(info, f.name, f.init, f.list, f.line);
    if ((f.init || f.list) && !isConst && !f.isInline) {
      throw new CppError('type', f.line, t(`\`static ${f.name}\` cannot get its value inside the class.`, `\`static ${f.name}\` ماينفعش تاخد قيمتها جوه الـ class.`), {
        why: t('There is one box for all objects, and it has to be created in exactly one place.', 'ده صندوق واحد لكل الـ objects، ولازم يتعمل في مكان واحد بالظبط.'),
        fix: t(`Write \`inline static\`, or put \`${short(info)}::${f.name} = ...;\` below the class.`, `اكتب \`inline static\`، أو حط \`${short(info)}::${f.name} = ...;\` تحت الـ class.`),
      });
    }
  }

  // Asking for `<=>` brings `==` along.
  const order = decl.methods.find((m) => m.name === 'operator<=>' && m.isDefault);
  const both = order && !decl.methods.some((m) => m.name === 'operator==');
  for (const m of both ? [...decl.methods, { ...order, name: 'operator==', type: { name: 'bool', isConst: false, isRef: false } }] : decl.methods) {
    if (m.isFriend) {
      c.friend(info, m);
      continue;
    }
    readMethod(c, info, m);
  }
  for (const alias of decl.aliases) {
    // `using Base::Base;`
    if (!alias.name.startsWith('using ')) continue;
    if (alias.name === 'using ...') {
      const all = info.bases.flatMap((b) => b.cls.methods.get('operator()') ?? []);
      info.methods.set('operator()', [...(info.methods.get('operator()') ?? []), ...all]);
      continue;
    }
    const parts = alias.name.slice(6).split('::');
    const last = parts.pop()!;
    const from = info.bases.find((b) => b.cls.name === last || short(b.cls) === last || b.cls.template?.endsWith(last));
    const home = parts.length ? c.classNamed(parts.join('::')) : undefined;
    const theirs = home && isKindOf(info, home) ? findIn(home, last)?.fns : undefined;
    if (theirs) {
      const own = info.methods.get(last) ?? [];
      info.methods.set(last, [...own, ...theirs.filter((x) => !own.some((y) => !x.recipe && !y.recipe && sameParams(x, y)))]);
      continue;
    }
    if (from && (parts.length === 0 || parts[parts.length - 1] === last)) {
      for (const ctor of from.cls.ctors) {
        if (isSame(from.cls, ctor)) continue;
        const own: FnInfo = { ...ctor, owner: info, name: short(info), finish: undefined, begin: undefined, run: undefined };
        own.begin = (f) => {
          runCtor(c, from.cls, ctor, objOf(f), f.self!, ctor.params.map((_, i) => ({ loc: f.slots[i] })), line);
          fillFields(c, info, new Map(), line).forEach((fill) => fill(f, objOf(f), f.self!));
          return undefined;
        };
        own.run = () => undefined;
        info.ctors.push(own);
      }
    }
  }
  measure(info);
  info.done = true;
}

/** Whether everyone may know that `cls` is built on `base`. */
export function baseAccess(cls: ClassInfo, base: ClassInfo): 'public' | 'protected' | 'private' {
  if (cls === base) return 'public';
  for (const b of cls.bases) if (isKindOf(b.cls, base)) return b.access === 'public' ? baseAccess(b.cls, base) : b.access;
  return 'private';
}

export const objOf = (f: Frame) => f.self!.get() as Obj;

export function notDone(cls: ClassInfo, line: number) {
  return new CppError('type', line, t(`C++ has only heard the name \`${short(cls)}\`, not what is in it.`, `C++ سمعت عن اسم \`${short(cls)}\` بس، ولسه ماتعرفش جواها إيه.`), {
    fix: t(`Write the whole \`${short(cls)}\` above this line, or use a pointer.`, `اكتب \`${short(cls)}\` كاملة فوق السطر ده، أو استخدم pointer.`),
  });
}

/** Adds one member function. */
export function readMethod(c: Compiler, info: ClassInfo, m: FunctionDecl): FnInfo {
  const { line } = m;
  const name = m.what === 'dtor' ? m.name : m.what === 'ctor' ? short(info) : m.name;
  const base: Partial<FnInfo> = {
    owner: info, what: m.what, keeps: m.keeps, access: m.access ?? 'public', isStatic: m.isStatic, isVirtual: m.isVirtual, isPure: m.isPure, isFinal: m.isFinal,
    isDeleted: m.isDeleted, isDefault: m.isDefault, isExplicit: m.isExplicit, isNoexcept: m.isNoexcept || m.what === 'dtor', isConstexpr: m.isConstexpr, hidden: c.program.isLibrary,
  };
  let fn: FnInfo;
  if (m.template) {
    fn = { name, type: 'void', params: [], slots: 0, line, recipe: m, made: new Map(), ...base };
  } else {
    fn = { name, slots: 0, line, ...c.head(m), ...base };
    const old = [...(info.methods.get(name) ?? []), ...(m.what === 'ctor' ? info.ctors : [])].find((x) => !x.recipe && sameParams(x, fn) && x.keeps === fn.keeps && (name !== 'operator T' || x.type === fn.type));
    if (old && old.what === fn.what) {
      throw new CppError('type', line, t(`\`${short(info)}\` already has this \`${signature(fn)}\`, on line ${old.line}.`, `\`${short(info)}\` فيها \`${signature(fn)}\` دي قبل كده، في سطر ${old.line}.`));
    }
  }
  if (m.what === 'ctor') info.ctors.push(fn);
  else if (m.what === 'dtor') {
    info.dtor = fn;
    fn.key = '~';
  } else {
    if (info.fields.some((x) => x.name === name)) {
      throw new CppError('type', line, t(`\`${name}\` is already the name of a value in \`${short(info)}\`.`, `\`${name}\` اسم قيمة موجودة أصلًا في \`${short(info)}\`.`), {
        fix: t(`Name the function after what it does, like \`get_${name}\`.`, `سمّي الدالة باللي بتعمله، زي \`get_${name}\`.`),
      });
    }
    info.methods.set(name, [...(info.methods.get(name) ?? []), fn]);
    if (!fn.recipe && !fn.isStatic) fn.key = keyOf(fn);
  }
  if (fn.key) {
    const old = info.table.get(fn.key);
    if (old?.isFinal) {
      throw new CppError('type', line, t(`\`${name}\` is \`final\` in \`${short(old.owner!)}\`, so it cannot be replaced.`, `\`${name}\` معمولة \`final\` في \`${short(old.owner!)}\`، فماينفعش تتغير.`));
    }
    if (old && !fn.isVirtual) fn.isVirtual = true;
    if (old && fn.what !== 'dtor' && old.type !== fn.type && !(isPtr(old.type) && isPtr(fn.type)) && !(old.isRef && fn.isRef)) {
      throw new CppError('type', line, t(`\`${name}\` returns \`${written(fn.type)}\` here, but \`${written(old.type)}\` in \`${short(old.owner!)}\`.`, `\`${name}\` بترجع \`${written(fn.type)}\` هنا، بس \`${written(old.type)}\` في \`${short(old.owner!)}\`.`), {
        fix: t(`Return \`${written(old.type)}\`.`, `رجّع \`${written(old.type)}\`.`),
      });
    }
    if (m.isOverride && !old) throw nothingToReplace(info, fn, line);
    if (fn.isVirtual) info.table.set(fn.key, fn);
  } else if (m.isOverride) throw nothingToReplace(info, fn, line);
  return fn;
}

function nothingToReplace(info: ClassInfo, fn: FnInfo, line: number) {
  const near = info.bases.flatMap((b) => allMethods(b.cls)).find((x) => x.name === fn.name);
  const guess = closest(fn.name, info.bases.flatMap((b) => [...b.cls.table.values()].map((x) => x.name)));
  return new CppError('type', line, t(`\`${fn.name}\` says \`override\`, but there is nothing like it to replace.`, `\`${fn.name}\` مكتوب عليها \`override\`، بس مفيش حاجة زيها تتغير.`), {
    why: !near
      ? undefined
      : !near.isVirtual
        ? t(`\`${short(near.owner!)}::${near.name}\` is not \`virtual\`.`, `\`${short(near.owner!)}::${near.name}\` مش \`virtual\`.`)
        : near.keeps && !fn.keeps
          ? t('The one in the base is `const`, and this one is not. To C++ those are two different functions.', 'اللي في الـ base معاها `const` ودي لأ. وبالنسبة لـ C++ دول دالتين مختلفتين.')
          : t(`The one in the base is \`${signature(near)}${near.keeps ? ' const' : ''}\`.`, `اللي في الـ base هي \`${signature(near)}${near.keeps ? ' const' : ''}\`.`),
    fix: near
      ? !near.isVirtual ? t('Write `virtual` in front of it in the base.', 'اكتب `virtual` قبلها في الـ base.') : near.keeps && !fn.keeps ? t('Add `const` after the `( )`.', 'زوّد `const` بعد الـ `( )`.') : t('Make both first lines match.', 'خلي السطرين الأولانيين زي بعض.')
      : guess ? t(`Did you mean \`${guess}\`?`, `قصدك \`${guess}\`؟`) : t('Remove `override`, or check the name.', 'شيل `override`، أو راجع الاسم.'),
  });
}

const allMethods = (cls: ClassInfo): FnInfo[] => [...[...cls.methods.values()].flat(), ...cls.bases.flatMap((b) => allMethods(b.cls))];
const paramKey = (x: ParamInfo) => `${x.isConst && x.isRef ? 'const ' : ''}${x.type}${x.isMove ? '&&' : x.isRef ? '&' : ''}`;
const keyOf = (fn: FnInfo) => `${fn.name}(${fn.params.map(paramKey).join()})${fn.keeps ? ' const' : ''}`;
export const sameParams = (a: FnInfo, b: FnInfo) => a.params.length === b.params.length && a.params.every((x, i) => paramKey(x) === paramKey(b.params[i]));

/** How many bytes it takes, with the gaps a real compiler leaves. */
function measure(info: ClassInfo) {
  let at = 0;
  let most = 1;
  const add = (size: number, to: number) => {
    most = Math.max(most, to);
    at = Math.ceil(at / to) * to + size;
  };
  const hasTable = info.table.size > 0;
  if (hasTable && !info.bases.some((b) => b.cls.table.size)) add(8, 8);
  info.all = [];
  for (const { cls } of info.bases) {
    if (cls.all.length || cls.table.size) add(cls.size, cls.align);
    info.all.push(...cls.all);
  }
  for (const f of info.fields) {
    if (f.isRef) add(8, 8);
    else add(bytes(f.type), align(f.type));
    info.all.push(f);
  }
  info.size = info.size || Math.max(1, Math.ceil(at / most) * most);
  info.align = most;
}

/* ---------- Looking things up ---------- */

export interface Found {
  field?: FieldInfo;
  fns?: FnInfo[];
  fixed?: ClassInfo['statics'] extends Map<string, infer V> ? V : never;
  owner: ClassInfo;
  /** The strictest way it was inherited. */
  access: Access;
}

/** Finds `name` in a class or the ones it is built on. The nearest one hides the others. */
export function findIn(cls: ClassInfo, name: string): Found | undefined {
  const field = cls.fields.find((x) => x.name === name);
  if (field) return { field, owner: cls, access: field.access };
  const fns = cls.methods.get(name);
  if (fns) return { fns, owner: cls, access: 'public' };
  const fixed = cls.statics.get(name);
  if (fixed) return { fixed, owner: cls, access: fixed.access };
  for (const base of cls.bases) {
    const found = findIn(base.cls, name);
    if (found) return base.access === 'public' || found.access === 'private' ? found : { ...found, access: base.access };
  }
  return undefined;
}

/** Whether the function being read may use something marked `private` or `protected`. */
function maySee(c: Compiler, owner: ClassInfo, access: Access): boolean {
  if (access === 'public' || c.program.isLibrary) return true;
  for (let { self } = c; self; self = undefined) {
    if (self === owner || self.name.startsWith(`${owner.name}::`)) return true;
    if (access === 'protected' && isKindOf(self, owner)) return true;
    if (owner.decl.friends.includes(short(self))) return true;
  }
  return Boolean(c.friendOf?.includes(owner));
}

export function checkAccess(c: Compiler, owner: ClassInfo, access: Access, name: string, line: number) {
  if (maySee(c, owner, access)) return;
  const getter = [...owner.methods.values()].flat().find((x) => x.access === 'public' && x.name !== name && x.name.toLowerCase().includes(name.replace(/_$/, '').toLowerCase()));
  throw new CppError('type', line, t(`\`${name}\` is \`${access}\` in \`${short(owner)}\`, so it cannot be used from here.`, `\`${name}\` معمولة \`${access}\` في \`${short(owner)}\`، فماينفعش تتستخدم من هنا.`), {
    why: access === 'private'
      ? t(`Only the functions of \`${short(owner)}\` itself may touch it.`, `دوال \`${short(owner)}\` نفسها بس هي اللي تلمسها.`)
      : t(`Only \`${short(owner)}\` and the classes built on it may touch it.`, `\`${short(owner)}\` والـ classes المبنية عليها بس هي اللي تلمسها.`),
    fix: getter
      ? t(`Use what it offers: \`${getter.name}()\``, `استخدم اللي هي مدياهولك: \`${getter.name}()\``)
      : t('Go through one of its `public` functions.', 'عدّي من خلال دالة `public` من بتوعها.'),
  });
}

/** Everything the class offers, for "did you mean". */
const namesIn = (cls: ClassInfo): string[] => [...cls.fields.map((x) => x.name), ...[...cls.methods.keys()].filter((x) => !/^(operator|_)/.test(x)), ...cls.statics.keys(), ...cls.bases.flatMap((b) => namesIn(b.cls))];

function noMember(cls: ClassInfo, name: string, line: number, call: boolean) {
  const guess = closest(name, namesIn(cls));
  const what = guess ? findIn(cls, guess) : undefined;
  return new CppError('type', line, t(`\`${short(cls)}\` has no \`${name}\`.`, `\`${short(cls)}\` مفيهاش حاجة اسمها \`${name}\`.`), {
    why: guess ? undefined : t(`It has: ${namesIn(cls).slice(0, 8).map((x) => `\`${x}\``).join(', ') || 'nothing'}.`, `اللي فيها: ${namesIn(cls).slice(0, 8).map((x) => `\`${x}\``).join('، ') || 'ولا حاجة'}.`),
    fix: guess ? t(`Did you mean \`${guess}${what?.fns || (call && !what?.field) ? '()' : ''}\`?`, `قصدك \`${guess}${what?.fns || (call && !what?.field) ? '()' : ''}\`؟`) : undefined,
  });
}

/** An object that belongs to nobody yet gets a box, so functions can work on it. */
export function settle(c: Compiler, e: Ex): Ex {
  if (e.loc) return e;
  const loc = (f: Frame): Loc => {
    const cell = new Cell('temporary', e.type, false);
    if (e.into) e.into(f, cell);
    else cell.value = e.ev(f);
    c.rt.temps.push({ type: e.type, loc: cell });
    return cell;
  };
  return { ...e, loc, into: undefined, moved: true, busy: true, ev: (f) => loc(f).get()! };
}

const noDot = (object: Ex, name: string, line: number) => new CppError('type', line, t(`\`${object.src}\` is a pointer, so \`.\` does not reach what it points at.`, `\`${object.src}\` pointer، فـ \`.\` مش بتوصل للي بتشاور عليه.`), {
  fix: t(`Use an arrow: \`${object.src}->${name}\``, `استخدم السهم: \`${object.src}->${name}\``),
});

/** `nour.hp` */
export function member(c: Compiler, given: Ex, name: string, base: Base): Ex {
  const { line } = base;
  const cls = classOf(given.type);
  if (!cls) {
    if (isPtr(given.type) && classOf(pointee(given.type).type)) throw noDot(given, name, line);
    const acts = given.type === 'std::string' || isList(given.type);
    throw new CppError(acts ? 'syntax' : 'type', line, acts
      ? t(`\`.${name}\` needs \`()\` after it.`, `\`.${name}\` محتاجة \`()\` بعدها.`)
      : t(`\`${given.src}\` is ${kindOf(given.type).en}. There is no \`.${name}\` in it.`, `\`${given.src}\` ${kindOf(given.type).ar}. مفيهاش \`.${name}\`.`), acts
      ? {
          why: t('It is an action, and `()` is what makes an action run.', 'دي حاجة بتتنفذ، و`()` هي اللي بتنفذها.'),
          fix: t(`Write \`.${name}()\``, `اكتب \`.${name}()\``),
        }
      : {});
  }
  if (!cls.done) throw notDone(cls, line);
  if (name.includes('::')) {
    const at = pathIn(c, cls, name, line);
    return use(c, { ...settle(c, given), type: tyOf(at.cls) }, at.found, at.name, base);
  }
  const found = findIn(cls, name);
  if (!found) throw noMember(cls, name, line, false);
  return use(c, settle(c, given), found, name, base);
}

/** `d.Base::greet` */
function pathIn(c: Compiler, cls: ClassInfo, path: string, line: number) {
  const cut = path.lastIndexOf('::');
  const name = path.slice(cut + 2);
  const at = c.classNamed(path.slice(0, cut));
  if (!at || !isKindOf(cls, at)) throw new CppError('type', line, t(`\`${path.slice(0, cut)}\` is not a base of \`${short(cls)}\`.`, `\`${path.slice(0, cut)}\` مش base بتاعة \`${short(cls)}\`.`));
  const found = findIn(at, name);
  if (!found) throw noMember(at, name, line, false);
  return { cls: at, found, name };
}

/** One found member as an expression. */
export function use(c: Compiler, object: Ex, found: Found, name: string, base: Base): Ex {
  const { line } = base;
  checkAccess(c, found.owner, found.access, name, line);
  if (found.fixed) return c.staticVar(found.fixed, name, base);
  if (found.fns) return { ...base, type: 'function', name, fns: found.fns, self: object, ev: () => 0n, show: () => base.src };
  const field = found.field!;
  const loc = (f: Frame): Loc => {
    const at = object.loc!(f);
    const obj = at.get();
    if (!(obj instanceof Obj)) {
      throw new CppError('runtime', line, t(`\`${object.src}\` is not a finished object.`, `\`${object.src}\` لسه مش object كامل.`));
    }
    const cell = obj.fields.get(field);
    if (!cell) {
      throw new CppError('runtime', line, t(`\`${name}\` does not exist yet: \`${short(field.owner)}\` is still being built.`, `\`${name}\` لسه ماتعملتش: \`${short(field.owner)}\` لسه بتتبني.`), {
        why: t('Fields start in the order they are written in the class.', 'القيم بتبدأ بنفس ترتيب كتابتها في الـ class.'),
      });
    }
    return cell;
  };
  const isConst = field.isConst || (Boolean(object.isConst) && !field.isMutable && !field.isRef);
  return {
    ...base,
    type: field.type,
    isConst,
    name: base.src,
    moved: object.moved && !field.isRef,
    loc,
    ev: (f) => {
      const at = loc(f);
      const v = at.get();
      if (v !== undefined) return v;
      throw new CppError('runtime', line, t(`\`${base.src}\` was never given a value.`, `\`${base.src}\` لسه ماخدتش أي قيمة.`), {
        why: t('Its box holds whatever was left in memory. Real C++ would not stop here: it would use that random leftover.', 'الصندوق فيه أي حاجة كانت متسابة في الذاكرة. C++ الحقيقي مش هيوقفك هنا، هيستخدم الرقم العشوائي ده.'),
        fix: t(`Give it a start inside the class: \`${written(field.type)} ${name} = 0;\``, `إديها بداية جوه الـ class: \`${written(field.type)} ${name} = 0;\``),
      });
    },
    busy: object.busy,
    show: (f) => (object.busy || isList(field.type) || isClass(field.type) || isFunction(field.type) ? base.src : showValue(loc(f).get(), field.type)),
  };
}

/** `nour.heal(20)` */
export function callMember(c: Compiler, e: Expr, given: Ex, name: string, args: Ex[], base: Shown, targs?: Bound[]): Ex {
  const { line } = base;
  const cls = classOf(given.type)!;
  if (!cls.done) throw notDone(cls, line);
  if (name.startsWith('~')) throw c.notYet(`.${name}()`, line);
  if (name.includes('::')) {
    const at = pathIn(c, cls, name, line);
    if (!at.found.fns) throw noMember(at.cls, at.name, line, true);
    return callFound(c, e, settle(c, given), at.found.fns, at.name, args, base, targs, true);
  }
  const found = findIn(cls, name);
  if (!found) throw noMember(cls, name, line, true);
  const object = settle(c, given);
  if (!found.fns) {
    // A value that can be called: a lambda or a function kept inside.
    const value = use(c, object, found, name, { src: `${given.src}.${name}`, line });
    if (!isClass(value.type) && !isFunction(value.type) && !value.type.startsWith('fn<')) {
      throw new CppError('type', line, t(`\`${name}\` is a value, not an action, so it takes no \`()\`.`, `\`${name}\` قيمة مش أمر، فمش بتاخد \`()\`.`), { fix: t(`Write \`${given.src}.${name}\``, `اكتب \`${given.src}.${name}\``) });
    }
    return c.callValue(e, value, args, base);
  }
  return callFound(c, e, object, found.fns, name, args, base, targs);
}

/** Picks the right member function and calls it on `object`. */
export function callFound(c: Compiler, e: Expr, object: Ex, fns: FnInfo[], name: string, args: Ex[], base: Shown, targs?: Bound[], exact = false): Ex {
  const { line } = base;
  // On a `const` object only functions that promise to keep it are there.
  const fine = fns.filter((x) => x.isStatic || x.keeps || !object.isConst || x.recipe?.keeps);
  if (!fine.length) {
    const inside = object.src === '*this' || object.src === 'this';
    throw new CppError('type', line, t(
      inside ? `\`${name}\` may change the object, but this function promised \`const\`.` : `\`${object.src}\` is \`const\`, and \`${name}\` never promised to leave it alone.`,
      inside ? `\`${name}\` ممكن تغيّر الـ object، بس الدالة دي وعدت بـ \`const\`.` : `\`${object.src}\` معمولة \`const\`، و\`${name}\` ماوعدتش إنها مش هتغيّرها.`,
    ), {
      why: t('On a `const` object C++ only allows functions with `const` after their `( )`.', 'مع object عليه `const`، C++ بتسمح بس بالدوال اللي بعد الـ `( )` بتاعتها `const`.'),
      fix: t(`If \`${name}\` changes nothing, write \`const\` after its \`( )\` in the class.`, `لو \`${name}\` مش بتغيّر حاجة، اكتب \`const\` بعد الـ \`( )\` بتاعتها في الـ class.`),
    });
  }
  const fn = c.choose(name, args, line, fine, targs, object.isConst ? undefined : (x) => (x.keeps ? 1 : 0));
  checkAccess(c, fn.owner!, fn.access ?? 'public', name, line);
  if (fn.isDeleted) throw deleted(fn, line);
  c.ensure(fn, line);
  if (exact && fn.isPure) throw new CppError('type', line, t(`\`${name}\` has no body in \`${short(fn.owner!)}\`.`, `\`${name}\` ملهاش جسم في \`${short(fn.owner!)}\`.`));
  if (!fn.isStatic && object.type === 'void') {
    throw new CppError('type', line, t(`\`${name}\` works on an object, and there is none here.`, `\`${name}\` بتشتغل على object، ومفيش واحد هنا.`), {
      why: t(`Only \`static\` functions can be called with the name of the class.`, 'الدوال اللي `static` بس هي اللي بتتنادى باسم الـ class.'),
      fix: t(`Make an object first, then write \`object.${name}()\`.`, `اعمل object الأول، وبعدين اكتب \`object.${name}()\`.`),
    });
  }
  return c.callTo(e, fn, args, base, undefined, fn.isStatic ? undefined : { object, exact: exact || !fn.isVirtual });
}

export const deleted = (fn: FnInfo, line: number) => new CppError('type', line, t(`\`${signature(fn)}\` is marked \`= delete\`, so nobody can call it.`, `\`${signature(fn)}\` معمولة \`= delete\`، فمحدش يقدر يناديها.`), {
  why: t(`\`${short(fn.owner!)}\` forbids it on purpose.`, `\`${short(fn.owner!)}\` مانعاها عن قصد.`),
});

/** Which function really runs for this object. */
export function dispatch(fn: FnInfo, obj: Val | undefined): FnInfo {
  const own = fn.real ?? fn;
  if (!(obj instanceof Obj) || !fn.key) return own;
  return (obj.now as ClassInfo).table.get(fn.key) ?? own;
}

/* ---------- Building ---------- */

/** One value of its own inside an object. */
const newField = (field: FieldInfo) => new Cell(field.name, field.type, field.isConst);

export const hasOwnCtor = (cls: ClassInfo) => cls.ctors.length > 0;
export const isSame = (cls: ClassInfo, fn: FnInfo) => !fn.recipe && fn.params.length >= 1 && needed(fn) <= 1 && fn.params[0].type === tyOf(cls) && fn.params[0].isRef;
export const isPlain = (cls: ClassInfo): boolean =>
  !hasOwnCtor(cls) && cls.fields.every((x) => x.access === 'public') && ![...cls.table.values()].some((x) => x.what !== 'dtor' || x.isVirtual) && cls.bases.every((b) => b.access === 'public');

/** What a class still has to write before objects can be made of it. */
const unwritten = (cls: ClassInfo) => [...cls.table.values()].filter((x) => x.isPure);

function noAbstract(cls: ClassInfo, line: number) {
  const left = unwritten(cls);
  if (!left.length) return;
  const own = left.every((x) => x.owner === cls);
  throw new CppError('type', line, t(`\`${short(cls)}\` is only an idea, so no object can be made of it.`, `\`${short(cls)}\` مجرد فكرة، فماينفعش يتعمل منها object.`), {
    why: t(
      `${left.map((x) => `\`${signature(x)}\``).join(', ')} ${left.length === 1 ? 'has' : 'have'} no body: \`= 0\`.`,
      `${left.map((x) => `\`${signature(x)}\``).join('، ')} من غير جسم: \`= 0\`.`,
    ),
    fix: own
      ? t('Make an object of a class that is built on it and writes that function.', 'اعمل object من class مبنية عليها وكاتبة الدالة دي.')
      : t(`Write it in \`${short(cls)}\`, with \`override\`.`, `اكتبها في \`${short(cls)}\`، ومعاها \`override\`.`),
  });
}

export interface From {
  list?: ListExpr;
  args?: Ex[];
  /** Nothing was written after the name: numbers stay as they are. */
  bare?: boolean;
  /** `= x`: only constructors that are not `explicit` count. */
  copies?: boolean;
}

/** Makes a new object, the way the constructors allow. */
/** What a new thread is given: copies, unless somebody says `std::ref` or `std::move`. */
export const sent = (c: Compiler, args: Ex[]): Ex[] =>
  args.map((a) => (a.byRef || a.moved || !a.loc || a.fns || a.type === 'text' || (isList(a.type) && !isVector(a.type) && !a.type.startsWith('std::')) ? a : { ...c.own(a, a.type), loc: undefined }));

export function build(c: Compiler, cls: ClassInfo, from: From, base: Shown): Ex {
  if ((cls.name === 'std::thread' || cls.name === 'std::jthread') && from.args && !classOf(from.args[0]?.type ?? 'int')?.name.startsWith(cls.name)) from = { ...from, args: sent(c, from.args) };
  const { line } = base;
  if (!cls.done) throw notDone(cls, line);
  noAbstract(cls, line);
  const type = tyOf(cls);
  const finish = (into: (f: Frame, at: Cell) => void): Ex => ({
    ...base,
    type,
    into,
    ev: (f) => {
      const cell = new Cell('temporary', type, false);
      into(f, cell);
      return cell.value!;
    },
  });
  const { list } = from;
  if (cls.dtor) c.ensure(cls.dtor, line);
  if (cls.dtor?.isDeleted) throw deleted(cls.dtor, line);

  // The same kind of object: a copy, or the thing itself when nobody else has it.
  const lone = from.args?.length === 1 ? from.args[0] : list?.items.length === 1 && !list.names && list.items[0].k !== 'list' ? c.peekExpr(list.items[0]) : undefined;
  const other = lone && classOf(lone.type);
  if (lone && other && isKindOf(other, cls)) {
    if (other === cls) return { ...c.own(lone, type), ...(lone.loc ? {} : { src: base.src }) };
    canCopy(c, type, lone, line);
    const at = settle(c, lone);
    return finish((f, cell) => {
      const { obj, self } = open(cls, cell);
      copyPart(c, cls, obj, self, at.loc!(f), Boolean(lone.moved), line);
    });
  }

  if (!hasOwnCtor(cls)) {
    const items = list?.items ?? [];
    if (from.args?.length && !isPlain(cls)) throw noCtor(cls, from.args, line);
    if (items.length || from.args?.length) return fillPlain(c, cls, from, base, finish);
    const { bare } = from;
    if (bare) {
      const empty = cls.fields.find((x) => !x.decl.init && !x.decl.list && (x.isRef || x.isConst) && !isClass(x.type));
      if (empty) throw mustStart(cls, empty, line);
    }
    const fills = baseFills(c, cls, undefined, line);
    const fields = fillFields(c, cls, new Map(), line, !bare);
    return finish((f, cell) => {
      const { obj, self } = open(cls, cell);
      for (const fill of [...fills, ...fields]) fill(f, obj, self);
    });
  }

  // `{1, 2, 3}` prefers a constructor that takes the whole list.
  if (list?.items.length) {
    const whole = cls.ctors.find((x) => !x.recipe && x.params.length && x.params[0].type.startsWith('std::initializer_list<') && needed(x) <= 1);
    if (whole && list.items.every((x) => c.fitsItem(x, itemType(whole.params[0].type)))) {
      const all = c.fromList(list.items, whole.params[0].type, line, c.src(list));
      return construct(c, cls, whole, [all], base, finish);
    }
  }
  const args = from.args ?? (list ? c.args(list.items) : []);
  if (list) for (const arg of args) if (arg.literal && arg.type === 'double') noSqueezeInto(c, cls, args, line);
  const usable = cls.ctors.filter((x) => !(from.copies && (x.isExplicit || x.recipe?.isExplicit)));
  const counts = usable.filter((x) => x.recipe || (args.length >= needed(x) && args.length <= x.params.length));
  if (!counts.length) throw noCtor(cls, args, line, from);
  const ctor = c.choose(short(cls), args, line, counts);
  return construct(c, cls, ctor, args, base, finish);
}

function noSqueezeInto(c: Compiler, cls: ClassInfo, args: Ex[], line: number) {
  const only = cls.ctors.filter((x) => !x.recipe && x.params.length === args.length);
  if (only.length !== 1) return;
  args.forEach((arg, i) => c.noSqueeze(arg, only[0].params[i].type, line));
}

function construct(c: Compiler, cls: ClassInfo, ctor: FnInfo, args: Ex[], base: Shown, finish: (into: (f: Frame, at: Cell) => void) => Ex): Ex {
  const { line } = base;
  checkAccess(c, cls, ctor.access ?? 'public', short(cls), line);
  if (ctor.isDeleted) throw deleted(ctor, line);
  c.ensure(ctor, line);
  if (ctor.isDefault && !ctor.params.length) {
    const fills = [...baseFills(c, cls, undefined, line), ...fillFields(c, cls, new Map(), line)];
    return finish((f, cell) => {
      const { obj, self } = open(cls, cell);
      for (const fill of fills) fill(f, obj, self);
    });
  }
  const passed = c.pass(ctor, args, line);
  return finish((f, cell) => {
    const given = passed.map((get) => get(f));
    const { obj, self } = open(cls, cell);
    runCtor(c, cls, ctor, obj, self, given, line);
  });
}

const begin = (cls: ClassInfo) => new Obj(cls);
/** Starts one part of an object. `f` belongs to whoever asked for it, `self` is the object. */
type Fill = (f: Frame, obj: Obj, self: Loc) => void;
/** Boxes that stand for a part of a bigger object, which is already there. */
const PARTS = new WeakMap<Cell, { obj: Obj; self: Loc }>();
/** The object that `cell` is going to hold: a new one, or the bigger one it is a part of. */
function open(cls: ClassInfo, cell: Cell): { obj: Obj; self: Loc } {
  const part = PARTS.get(cell) ?? { obj: begin(cls), self: cell };
  cell.value = part.obj;
  return part;
}

/** Runs one constructor on an object that has nothing in it yet. */
export function runCtor(c: Compiler, cls: ClassInfo, ctor: FnInfo, obj: Obj, self: Loc, given: Passed[], line: number) {
  const outer = obj.now;
  obj.now = cls;
  c.enter(ctor.real ?? ctor, given, line, self);
  obj.now = outer;
}

function noCtor(cls: ClassInfo, args: Ex[], line: number, from?: From) {
  const all = cls.ctors.filter((x) => !x.recipe && !isSame(cls, x));
  const hidden = from?.copies && cls.ctors.some((x) => x.isExplicit && args.length >= needed(x) && args.length <= x.params.length);
  const name = short(cls);
  if (hidden) {
    return new CppError('type', line, t(`\`${args[0]?.src}\` does not become a \`${name}\` by itself.`, `\`${args[0]?.src}\` مش بتتحول لـ \`${name}\` لوحدها.`), {
      why: t('Its constructor is `explicit`: you have to say that you want one.', 'الـ constructor بتاعها `explicit`: لازم تقول إنك عايز واحدة.'),
      fix: t(`Write \`${name}(${args.map((x) => x.src).join(', ')})\``, `اكتب \`${name}(${args.map((x) => x.src).join(', ')})\``),
    });
  }
  return new CppError('type', line, args.length
    ? t(`No constructor of \`${name}\` takes ${args.length} value(s).`, `مفيش constructor في \`${name}\` بياخد ${args.length} قيمة.`)
    : t(`A \`${name}\` cannot start empty: its constructor needs values.`, `\`${name}\` ماينفعش تبدأ فاضية: الـ constructor بتاعها محتاج قيم.`), {
    why: all.length ? undefined : t('It has no constructor at all.', 'مفيهاش أي constructor.'),
    fix: all.length ? t(`It takes: ${all.map((x) => `\`${signature(x)}\``).join(', ')}`, `بياخد: ${all.map((x) => `\`${signature(x)}\``).join('، ')}`) : undefined,
  });
}

const mustStart = (cls: ClassInfo, field: FieldInfo, line: number) => new CppError('type', line, t(
  `\`${field.name}\` in \`${short(cls)}\` is ${field.isRef ? 'a reference' : '`const`'}, so it needs its value from the very start.`,
  `\`${field.name}\` في \`${short(cls)}\` ${field.isRef ? 'reference' : 'معمولة `const`'}، فلازم تاخد قيمتها من أول لحظة.`,
), {
  fix: t(`Set it in the list before the body: \`: ${field.name}(...)\``, `حطها في القايمة اللي قبل الجسم: \`: ${field.name}(...)\``),
});

/** `Point{1, 2}` for a class that is only a group of values. */
function fillPlain(c: Compiler, cls: ClassInfo, from: From, base: Shown, finish: (into: (f: Frame, at: Cell) => void) => Ex): Ex {
  const { line } = base;
  const { list } = from;
  if (!isPlain(cls)) {
    const hidden = cls.fields.find((x) => x.access !== 'public');
    throw new CppError('type', line, t(`\`{ }\` cannot fill a \`${short(cls)}\` from outside.`, `\`{ }\` مش هتعرف تملا \`${short(cls)}\` من بره.`), {
      why: hidden ? t(`\`${hidden.name}\` is \`${hidden.access}\`.`, `\`${hidden.name}\` معمولة \`${hidden.access}\`.`) : undefined,
      fix: t('Write a constructor for it.', 'اكتبلها constructor.'),
    });
  }
  const parts: (Expr | Ex)[] = from.args ?? list!.items;
  const slots: ({ base: ClassInfo } | { field: FieldInfo })[] = [...cls.bases.map((b) => ({ base: b.cls })), ...cls.fields.map((field) => ({ field }))];
  if (list?.names) {
    let last = -1;
    for (const name of list.names) {
      const at = cls.fields.findIndex((x) => x.name === name);
      if (at === -1) throw noMember(cls, name, line, false);
      if (at < last) {
        throw new CppError('type', line, t(`\`.${name}\` comes too late here.`, `\`.${name}\` جاية متأخرة هنا.`), {
          why: t(`The names must follow the order in the class: ${cls.fields.map((x) => `\`${x.name}\``).join(', ')}.`, `الأسماء لازم تمشي بترتيب الـ class: ${cls.fields.map((x) => `\`${x.name}\``).join('، ')}.`),
        });
      }
      last = at;
    }
  }
  if (parts.length > slots.length) {
    throw new CppError('type', line, t(`\`${short(cls)}\` holds ${slots.length} value(s), but got ${parts.length}.`, `\`${short(cls)}\` بتشيل ${slots.length} قيمة، بس وصلها ${parts.length}.`), {
      fix: t(`They are: ${cls.fields.map((x) => `\`${x.name}\``).join(', ')}`, `اللي فيها: ${cls.fields.map((x) => `\`${x.name}\``).join('، ')}`),
    });
  }
  const given = new Map<FieldInfo, Expr | Ex>();
  const fills: Fill[] = [];
  slots.forEach((slot, i) => {
    if ('base' in slot) {
      const part = parts[i];
      const made = part === undefined
        ? build(c, slot.base, {}, base)
        : 'k' in part && part.k === 'list' ? build(c, slot.base, { list: part }, base) : build(c, slot.base, { args: [toEx(c, part)] }, base);
      fills.push((f, obj) => adopt(obj, made.ev(f) as Obj));
      return;
    }
    const at = list?.names ? list.names.indexOf(slot.field.name) : i;
    if (at >= 0 && parts[at] !== undefined) given.set(slot.field, parts[at]);
  });
  fills.push(...cls.fields.map((field) => fillField(c, field, given.has(field) ? asExpr(given.get(field)!) : undefined, line, true, !from.args)));
  return finish((f, cell) => {
    const { obj, self } = open(cls, cell);
    for (const fill of fills) fill(f, obj, self);
  });
}

const toEx = (c: Compiler, x: Expr | Ex): Ex => ('k' in x ? c.expr(x) : x);
const asExpr = (x: Expr | Ex): Expr => ('k' in x ? x : { k: 'ready', ex: x, line: x.line, start: 0, end: 0 });

/** Takes over the insides of a base that was built apart. */
function adopt(obj: Obj, part: Obj) {
  for (const [field, loc] of part.fields) obj.fields.set(field, loc);
}

/** Starts the bases of an object: with what the constructor says, or with nothing. */
export function baseFills(c: Compiler, cls: ClassInfo, inits: Map<ClassInfo, { args?: Expr[]; list?: ListExpr; line: number }> | undefined, line: number): Fill[] {
  return cls.bases.map(({ cls: base }) => {
    const init = inits?.get(base);
    const at = init?.line ?? line;
    if (!init && base.ctors.length && !base.ctors.some((x) => x.recipe || needed(x) === 0)) {
      const all = base.ctors.filter((x) => !isSame(base, x)).map((x) => `\`${signature(x)}\``).join(', ');
      throw new CppError('type', line, t(`\`${short(cls)}\` has to say how its \`${short(base)}\` part starts.`, `\`${short(cls)}\` لازم تقول جزء الـ \`${short(base)}\` بتاعها هيبدأ إزاي.`), {
        why: t(`\`${short(base)}\` cannot start empty. It takes: ${all}`, `\`${short(base)}\` ماينفعش تبدأ فاضية. بتاخد: ${all}`),
        fix: t(`Call it before the body: \`: ${short(base)}(...)\``, `ناديها قبل الجسم: \`: ${short(base)}(...)\``),
      });
    }
    return partOf(c, base, { list: init?.list, args: init?.args && c.args(init.args) }, at);
  });
}

/** Builds a base right inside the object that is built on it. */
function partOf(c: Compiler, base: ClassInfo, from: From, line: number): Fill {
  const src = short(base);
  const left = base.table;
  // A base that is only an idea is fine as a part of something finished.
  base.table = new Map([...left].filter(([, x]) => !x.isPure));
  let made: Ex;
  try {
    made = build(c, base, from.args || from.list ? from : { args: [] }, { src, line, show: () => src });
  } finally {
    base.table = left;
  }
  return (f, obj, self) => {
    const outer = obj.now;
    obj.now = base;
    const cell = new Cell('part', tyOf(base), false);
    PARTS.set(cell, { obj, self });
    if (made.into) made.into(f, cell);
    else adopt(obj, made.ev(f) as Obj);
    obj.now = outer;
  };
}

/** Starts the fields of a class one after the other. */
export function fillFields(c: Compiler, cls: ClassInfo, inits: Map<string, { args?: Expr[]; list?: ListExpr; line: number }>, line: number, zeroed = false): Fill[] {
  return cls.fields.map((field) => {
    const init = inits.get(field.name);
    if (!init) {
      if (inits.size >= 0 && (field.isRef || (field.isConst && !isClass(field.type))) && !field.decl.init && !field.decl.list) throw mustStart(cls, field, line);
      return fillField(c, field, undefined, line, zeroed);
    }
    const base = { src: field.name, line: init.line, show: () => field.name };
    if (field.isRef) return fillField(c, field, (init.args ?? init.list!.items)[0], init.line, zeroed);
    const start = c.starter(field.type, init.list ? { list: init.list } : { args: init.args! }, base, true, field.name);
    return (f, obj) => {
      const cell = newField(field);
      start(f, cell);
      obj.fields.set(field, cell);
    };
  });
}

/** Starts one field with a value, with its own default, or with nothing. */
function fillField(c: Compiler, field: FieldInfo, given: Expr | undefined, line: number, zeroed = false, strict = false): Fill {
  const { decl } = field;
  const base = { src: field.name, line: given ? line : decl.line, show: () => field.name };
  if (field.isRef) {
    const init = given ?? decl.init;
    if (!init) throw mustStart(field.owner, field, line);
    const e = c.expr(init);
    const loc = field.isConst && !e.loc ? settle(c, e).loc! : c.writable({ ...e, isConst: false }, line, t('A reference cannot name', 'الـ reference ماينفعش يتربط بـ'));
    if (e.isConst && !field.isConst) c.writable(e, line, t('', ''));
    if (e.type !== field.type && !(classOf(e.type) && classOf(field.type) && isKindOf(classOf(e.type)!, classOf(field.type)!))) c.coerce(e, field.type, line);
    return (f, obj, self) => { obj.fields.set(field, loc(given ? f : { ...f, self })); };
  }
  if (given && strict && given.k !== 'list') c.noSqueeze(c.peekExpr(given), field.type, line);
  const from = given ? (given.k === 'list' ? { list: given } : { init: given }) : decl.init ? { init: decl.init } : decl.list ? { list: decl.list } : {};
  const make = () => c.starter(field.type, from, base, zeroed, field.name);
  // What is written inside the class is read as part of it, not of the line that makes the object.
  const start = given ? make() : c.within(field.owner, make);
  return (f, obj, self) => {
    const cell = newField(field);
    start(given || f.self === self ? f : { ...f, self }, cell);
    obj.fields.set(field, cell);
  };
}

/** The part of a constructor that runs before its body. */
export function beginning(c: Compiler, cls: ClassInfo, decl: FunctionDecl): (f: Frame) => undefined {
  const inits = decl.inits ?? [];
  const forBases = new Map<ClassInfo, { args?: Expr[]; list?: ListExpr; line: number }>();
  const forFields = new Map<string, { args?: Expr[]; list?: ListExpr; line: number }>();
  for (const init of inits) {
    const type = init.type ? c.typeOf(init.type, init.line) : undefined;
    const base = type && classOf(type);
    if (base === cls || init.name === short(cls)) {
      // One constructor hands the work to another one.
      const made = build(c, cls, { list: init.list, args: init.args && c.args(init.args) }, { src: short(cls), line: init.line, show: () => short(cls) });
      return (f) => {
        const cell = new Cell('part', tyOf(cls), false);
        PARTS.set(cell, { obj: objOf(f), self: f.self! });
        made.into!(f, cell);
        return undefined;
      };
    }
    if (base && cls.bases.some((b) => b.cls === base)) forBases.set(base, init);
    else if (cls.fields.some((x) => x.name === init.name)) {
      if (forFields.has(init.name)) throw new CppError('type', init.line, t(`\`${init.name}\` is in the list twice.`, `\`${init.name}\` مكتوبة مرتين في القايمة.`));
      forFields.set(init.name, init);
    } else {
      const theirs = findIn(cls, init.name);
      const guess = closest(init.name, cls.fields.map((x) => x.name));
      throw new CppError('type', init.line, theirs?.field
        ? t(`\`${init.name}\` belongs to \`${short(theirs.owner)}\`, so only its constructor can start it.`, `\`${init.name}\` بتاعة \`${short(theirs.owner)}\`، فالـ constructor بتاعها بس هو اللي يبدأها.`)
        : t(`\`${short(cls)}\` has no value called \`${init.name}\` to start.`, `\`${short(cls)}\` مفيهاش قيمة اسمها \`${init.name}\` تبدأها.`), {
        fix: theirs?.field
          ? t(`Pass it on: \`: ${short(theirs.owner)}(...)\``, `ابعتها لها: \`: ${short(theirs.owner)}(...)\``)
          : guess ? t(`Did you mean \`${guess}\`?`, `قصدك \`${guess}\`؟`) : undefined,
      });
    }
  }
  const order = [...forFields.keys()].map((x) => cls.fields.findIndex((y) => y.name === x));
  const late = order.findIndex((x, i) => i > 0 && x < order[i - 1]);
  if (late > 0) {
    const [a, b] = [cls.fields[order[late]].name, cls.fields[order[late - 1]].name];
    c.warn([...forFields.values()][late].line, t(`\`${a}\` really starts before \`${b}\`, whatever this list says.`, `\`${a}\` في الحقيقة بتبدأ قبل \`${b}\`، مهما كان ترتيب القايمة.`), {
      why: t('Fields start in the order they are written in the class.', 'القيم بتبدأ بنفس ترتيب كتابتها في الـ class.'),
      fix: t('Write the list in the same order as the class.', 'اكتب القايمة بنفس ترتيب الـ class.'),
    });
  }
  const bases = baseFills(c, cls, forBases, decl.line);
  const fields = fillFields(c, cls, forFields, decl.line);
  const line = inits[0]?.line;
  return (f) => {
    const obj = objOf(f);
    const keep = (type: Ty, loc: Cell) => (f.partial ??= []).push({ type, loc });
    bases.forEach((fill, i) => {
      fill(f, obj, f.self!);
      const { cls: base } = cls.bases[i];
      if (needsEnd(tyOf(base))) {
        const cell = new Cell('part', tyOf(base), false);
        cell.value = obj;
        keep(tyOf(base), cell);
      }
    });
    fields.forEach((fill, i) => {
      fill(f, obj, f.self!);
      const cell = obj.fields.get(cls.fields[i]);
      if (cell instanceof Cell && !cls.fields[i].isRef && cares(cls.fields[i].type)) keep(cls.fields[i].type, cell);
    });
    if (line !== undefined && forFields.size) {
      const told = cls.fields.filter((x) => forFields.has(x.name)).slice(0, 4).map((x) => `\`${x.name}\` = ${showValue(obj.fields.get(x)?.get(), x.type)}`).join(', ');
      c.rt.record(line, t(`The values start: ${told}.`, `القيم بدأت: ${told}.`));
    }
    return undefined;
  };
}

/* ---------- Copying and moving ---------- */

type Way = 'copy' | 'move' | 'copyAssign' | 'moveAssign';

/** How a class is copied or moved: by a function somebody wrote, value by value, or not at all. */
export function special(c: Compiler, cls: ClassInfo, way: Way): FnInfo | 'each' | Text {
  const known = cls.special[way];
  if (known) return known;
  cls.special[way] = 'each';
  const isCtor = way === 'copy' || way === 'move';
  const isMove = way === 'move' || way === 'moveAssign';
  const all = isCtor ? cls.ctors : cls.methods.get('operator=') ?? [];
  const wrote = (move: boolean, ctor: boolean) => (ctor ? cls.ctors : cls.methods.get('operator=') ?? []).find((x) => isSame(cls, x) && Boolean(x.params[0].isMove) === move);
  const byValue = isCtor ? undefined : all.find((x) => !x.recipe && x.params.length === 1 && x.params[0].type === tyOf(cls) && !x.params[0].isRef);
  const own = wrote(isMove, isCtor) ?? byValue;
  const name = short(cls);
  let out: FnInfo | 'each' | Text;
  if (own) out = own.isDeleted ? t(`\`${name}\` forbids it with \`= delete\`.`, `\`${name}\` مانعاه بـ \`= delete\`.`) : own.isDefault ? each() : own;
  else if (isMove) {
    const suppressed = wrote(false, true) || wrote(false, false) || cls.dtor || wrote(true, true) || wrote(true, false);
    out = suppressed ? special(c, cls, isCtor ? 'copy' : 'copyAssign') : each();
  } else if (wrote(true, true) || wrote(true, false)) out = t(`\`${name}\` says how it is moved, so it is not copied by itself.`, `\`${name}\` كاتبة بتتنقل إزاي، فمش بتتنسخ لوحدها.`);
  else out = each();
  cls.special[way] = out;
  return out;

  function each(): 'each' | Text {
    if (!isCtor) {
      const stuck = cls.fields.find((x) => x.isRef || (x.isConst && !x.decl.isStatic));
      if (stuck) return t(`\`${stuck.name}\` in it is ${stuck.isRef ? 'a reference' : '`const`'}, and that never changes.`, `\`${stuck.name}\` اللي جواها ${stuck.isRef ? 'reference' : '`const`'}، وده مش بيتغير أبدًا.`);
    }
    for (const type of [...cls.bases.map((b) => tyOf(b.cls)), ...cls.fields.filter((x) => !x.isRef).map((x) => x.type)]) {
      const why = whyNot(c, type, way);
      if (why) return why;
    }
    return 'each';
  }
}

/** Why something of this type cannot be copied or moved, if so. */
export function whyNot(c: Compiler, type: Ty, way: Way): Text | undefined {
  if (isList(type)) return isVector(type) && (way === 'move' || way === 'moveAssign') ? undefined : cares(itemType(type)) ? whyNot(c, itemType(type), way === 'copyAssign' ? 'copy' : way) : undefined;
  const cls = classOf(type);
  if (!cls) return undefined;
  const how = special(c, cls, way);
  return typeof how === 'object' && 'en' in how ? how : undefined;
}

export function canCopy(c: Compiler, type: Ty, e: Ex, line: number, way: Way = 'copy') {
  const how = e.moved ? (way === 'copy' ? 'move' : 'moveAssign') : way;
  const why = whyNot(c, type, how);
  if (!why) {
    const cls = classOf(type);
    const fn = cls && special(c, cls, how);
    if (fn && typeof fn === 'object' && 'params' in fn) {
      checkAccess(c, cls!, fn.access ?? 'public', short(cls!), line);
      c.ensure(fn, line);
    }
    return;
  }
  const alone = /^class std::(unique_ptr|thread|unique_lock|jthread)/.test(type);
  throw new CppError('type', line, t(`\`${e.src}\` cannot be ${e.moved ? 'moved' : 'copied'}.`, `\`${e.src}\` ماينفعش ${e.moved ? 'تتنقل' : 'تتنسخ'}.`), {
    why: alone ? t('It is the only owner of what it holds, and two owners would clean up twice.', 'هي المالك الوحيد للي شايلاه، ولو بقوا اتنين هينضفوا مرتين.') : why,
    fix: e.moved ? undefined : alone || !whyNot(c, type, way === 'copy' ? 'move' : 'moveAssign')
      ? t(`Hand it over with \`std::move(${e.src})\`, or use a reference.`, `سلّمها بـ \`std::move(${e.src})\`، أو استخدم reference.`)
      : t('Use a reference instead.', 'استخدم reference بدالها.'),
  });
}

/** A new value just like the one in `from`. With `moved` it may take its insides. */
export function duplicate(c: Compiler, type: Ty, from: Loc, moved: boolean, line: number): Val | undefined {
  const v = from.get();
  if (v === undefined) return undefined;
  const cls = classOf(type);
  if (cls) {
    const cell = new Cell('copy', type, false);
    cell.value = begin(cls);
    copyPart(c, cls, cell.value as Obj, cell, from, moved, line);
    return cell.value;
  }
  if (v instanceof List) {
    if (moved && isVector(type)) {
      const out = new List(v.items);
      out.buffer = v.buffer;
      out.room = v.room;
      out.fresh = true;
      v.items = [];
      v.room = 0;
      v.buffer = {};
      return out;
    }
    if (!cares(type)) return clone(v);
    const inner = itemType(type);
    const out = new List(v.items.map((_, i) => duplicate(c, inner, { get: () => v.items[i], set: (x) => { v.items[i] = x; }, place: from.place }, moved, line)));
    return out;
  }
  if (v instanceof Fun && v.self && isFunction(type)) {
    const { self } = v;
    if (moved) {
      from.set(NULL);
      return v;
    }
    const inner = (self as Cell).type;
    const cell = new Cell('copy', inner, false);
    cell.value = duplicate(c, inner, self, false, line);
    return new Fun(v.name, v.info, cell);
  }
  if (moved && type === 'std::string') from.set('');
  return clone(v);
}

/** Copies or moves one class of an object: its bases, then its own values. */
export function copyPart(c: Compiler, cls: ClassInfo, obj: Obj, self: Loc, from: Loc, moved: boolean, line: number) {
  const how = special(c, cls, moved ? 'move' : 'copy');
  if (typeof how === 'object' && 'params' in how) {
    runCtor(c, cls, how, obj, self, [{ loc: from, from: 'other' }], line);
    return;
  }
  const other = from.get() as Obj;
  for (const { cls: base } of cls.bases) copyPart(c, base, obj, self, from, moved, line);
  for (const field of cls.fields) {
    const there = other.fields.get(field)!;
    if (field.isRef) {
      obj.fields.set(field, there);
      continue;
    }
    const cell = newField(field);
    cell.value = duplicate(c, field.type, there, moved && !field.isConst, line);
    obj.fields.set(field, cell);
  }
}

/** `a = b` for whole objects. */
export function assignObj(c: Compiler, left: Ex, given: Ex, e: Expr, base: Shown): Ex {
  const { line } = base;
  const type = left.type;
  const cls = classOf(type)!;
  const loc = c.writable(left, line, t('You cannot store into', 'ماينفعش تخزن في'));
  const other = classOf(given.type);
  const all = findIn(cls, 'operator=')?.fns ?? [];
  const more = all.filter((x) => !isSame(cls, x) && !(x.params[0]?.type === type));
  if (more.length && !(other && isKindOf(other, cls)) && given.type !== 'braces') {
    const fit = more.filter((x) => x.recipe || c.fit(given, x.params[0]) !== undefined);
    if (fit.length) return callFound(c, e, settle(c, left), fit, 'operator=', [given], base);
  }
  const right = given.build ? given.build(type, line) : other && isKindOf(other, cls) ? given : c.coerce(given, type, line);
  const value = settle(c, right);
  const way = value.moved ? 'moveAssign' : 'copyAssign';
  canCopy(c, type, value, line, 'copyAssign');
  const how = special(c, cls, way);
  if (typeof how === 'object' && 'params' in how) return callFound(c, e, left, [how], 'operator=', [how.params[0].isRef ? value : right], base);
  return {
    ...base,
    type,
    loc,
    ev: (f) => {
      const from = value.loc!(f);
      const to = loc(f);
      if (to.get() === undefined) to.set(begin(cls));
      if (from.get() !== to.get()) assignPart(c, cls, to, from, Boolean(value.moved), line);
      c.last = { at: to, old: '…', now: showValue(to.get(), type) };
      return to.get()!;
    },
    tells: () => t(`\`${left.src}\` is now ${c.last?.now}.`, `\`${left.src}\` بقت ${c.last?.now}.`),
  };
}

function assignPart(c: Compiler, cls: ClassInfo, to: Loc, from: Loc, moved: boolean, line: number) {
  const [target, other] = [to.get() as Obj, from.get() as Obj];
  const how = special(c, cls, moved ? 'moveAssign' : 'copyAssign');
  if (typeof how === 'object' && 'params' in how) {
    const given: Passed = how.params[0].isRef ? { loc: from } : { value: duplicate(c, tyOf(cls), from, moved, line)! };
    c.enter(how.real ?? how, [given], line, to);
    return;
  }
  for (const { cls: base } of cls.bases) assignPart(c, base, to, from, moved, line);
  for (const field of cls.fields) assignVal(c, field.type, target.fields.get(field)!, other.fields.get(field)!, moved, line);
}

/** Puts a copy of `from` into `to`, ending what was there. */
export function assignVal(c: Compiler, type: Ty, to: Loc, from: Loc, moved: boolean, line: number) {
  const cls = classOf(type);
  if (cls && to.get() instanceof Obj) {
    if (to.get() !== from.get()) assignPart(c, cls, to, from, moved, line);
    return;
  }
  const v = duplicate(c, type, from, moved, line);
  if (cares(type)) endVal(c, type, to.get());
  if (v !== undefined) to.set(v);
}

/* ---------- The end ---------- */

export function needsEnd(type: Ty): boolean {
  if (isFunction(type)) return true;
  if (isList(type)) return cares(type) && needsEnd(itemType(type));
  const cls = classOf(type);
  return Boolean(cls && (cls.dtor || cls.table.has('~') || cls.fields.some((x) => !x.isRef && needsEnd(x.type)) || cls.bases.some((b) => needsEnd(tyOf(b.cls)))));
}

/** The end of a value: destructors run, outside in. */
export function endVal(c: Compiler, type: Ty, v: Val | undefined, loc?: Loc) {
  if (v === undefined || !needsEnd(type)) return;
  if (v instanceof List) {
    const inner = itemType(type);
    const items = isVector(type) ? [...v.items] : [...v.items].reverse();
    for (const x of items) endVal(c, inner, x);
    return;
  }
  if (v instanceof Fun) {
    if (v.self) endVal(c, (v.self as Cell).type, v.self.get(), v.self);
    return;
  }
  if (!(v instanceof Obj)) return;
  const cls = classOf(type)!;
  const real = cls.table.has('~') ? (v.cls as ClassInfo) : cls;
  endPart(c, real, v, loc ?? holder(tyOf(real), v));
}

const holder = (type: Ty, v: Obj): Cell => {
  const cell = new Cell('object', type, false);
  cell.value = v;
  return cell;
};

function endPart(c: Compiler, cls: ClassInfo, obj: Obj, self: Loc) {
  const outer = obj.now;
  obj.now = cls;
  if (cls.dtor && !cls.dtor.isDefault) {
    c.ensure(cls.dtor, cls.dtor.line);
    c.enter(cls.dtor.real ?? cls.dtor, [], cls.dtor.line, self);
  }
  for (const field of [...cls.fields].reverse()) {
    if (field.isRef) continue;
    const cell = obj.fields.get(field);
    if (!(cell instanceof Cell)) continue;
    endVal(c, field.type, cell.value, cell);
    cell.gone = 'scope';
  }
  for (const { cls: base } of [...cls.bases].reverse()) endPart(c, base, obj, self);
  obj.now = outer;
}

/** A value of this type that nobody chose: zeros or leftovers, and objects made by their constructors. */
export function blank(c: Compiler, type: Ty, zeroed: boolean, line: number, src: string): (f: Frame) => Val | undefined {
  if (isList(type) && !isVector(type) && cares(itemType(type))) {
    const one = blank(c, itemType(type), zeroed, line, src);
    const n = (zero(type) as List).items.length;
    return (f) => new List(Array.from({ length: n }, () => one(f)));
  }
  const cls = classOf(type);
  if (cls) {
    const made = build(c, cls, zeroed ? {} : { bare: true }, { src, line, show: () => src });
    return (f) => made.ev(f);
  }
  return () => (zeroed ? zero(type) : untouched(type));
}

/* ---------- Conversions ---------- */

/** Turns `e` into an object, or an object into something else, when its class says how. */
export function convertClass(c: Compiler, e: Ex, to: Ty, line: number, how: 'silent' | 'asked' | 'question' = 'silent'): Ex | undefined {
  const [from, want] = [classOf(e.type), classOf(to)];
  if (want && !want.name.startsWith('lambda#')) {
    if (c.converting && !(from && isKindOf(from, want))) return undefined;
    if (from && isKindOf(from, want)) return build(c, want, { args: [e] }, { src: e.src, line, show: e.show });
    if (want.done) {
      const open = want.ctors.filter((x) => (how !== 'silent' || !(x.isExplicit || x.recipe?.isExplicit)) && (x.recipe || (needed(x) <= 1 && x.params.length >= 1)) && !isSame(want, x));
      const outer = c.converting;
      c.converting = how === 'silent' ? 'silent' : 'asked';
      try {
      const fits = open.filter((x) => (x.recipe ? Boolean(c.deduce(x, [e], undefined, line)) : c.fit(e, x.params[0], true) !== undefined));
      if (fits.length) {
        return build(c, want, { args: [e] }, { src: e.src, line, show: e.show });
      }
      } finally {
        c.converting = outer;
      }
    }
  }
  if (from) {
    const all = conversions(from).filter((x) => how !== 'silent' || !x.isExplicit);
    const exact = all.find((x) => x.type === to) ?? (isNumber(to) ? all.find((x) => isNumber(x.type)) : undefined);
    if (exact) {
      const made = callFound(c, { k: 'ready', ex: e, line, start: 0, end: 0 }, settle(c, e), [exact], 'operator T', [], { src: e.src, line, show: e.show });
      return exact.type === to ? made : c.coerce(made, to, line);
    }
    // A lambda that remembers nothing is as good as a function.
    if (from.lambda && to.startsWith('fn<') && !from.fields.length) {
      const fn = from.lambda.recipe ? undefined : from.lambda;
      if (fn && fnType(fn) === to) {
        c.ensure(fn, line);
        const at = settle(c, e);
        return { ...e, type: to, loc: undefined, into: undefined, ev: (f) => { const cell = new Cell('lambda', e.type, false); cell.value = at.loc!(f).get(); return new Fun('lambda', fn, cell); } };
      }
    }
  }
  return undefined;
}

const conversions = (cls: ClassInfo): FnInfo[] => [...(cls.methods.get('operator T') ?? []), ...cls.bases.flatMap((b) => conversions(b.cls))];

/* ---------- Operators ---------- */

const WORDS: Record<string, string> = { '<=>': 'operator<=>' };

/** `a + b` when one of them is an object, or an `enum class` somebody wrote operators for. */
export function operate(c: Compiler, e: Expr, op: string, left: Ex, right: Ex | undefined, base: Shown): Ex | undefined {
  const { line } = base;
  const mine = (x: Ex | undefined) => x && (isClass(x.type) || isEnum(x.type));
  if (!mine(left) && !mine(right)) return undefined;
  const name = WORDS[op] ?? `operator${op}`;
  const args = right ? [left, right] : [left];
  const cls = classOf(left.type);
  const inside = (cls && findIn(cls, name)?.fns) || [];
  const outside = c.nearby(name, args);
  const all: { fn: FnInfo; member: boolean }[] = [
    ...inside.filter((x) => x.keeps || !left.isConst).map((fn) => ({ fn, member: true })),
    ...outside.map((fn) => ({ fn, member: false })),
  ];
  const fits = all.filter(({ fn, member: own }) => {
    const given = own ? args.slice(1) : args;
    if (fn.recipe) return Boolean(c.deduce(fn, given, undefined, line));
    return given.length >= needed(fn) && given.length <= fn.params.length && given.every((x, i) => c.fit(x, fn.params[i]) !== undefined);
  });
  if (fits.length) {
    const members = fits.filter((x) => x.member);
    if (members.length && members.length === fits.length) return callFound(c, e, settle(c, left), members.map((x) => x.fn), name, args.slice(1), base);
    const free = fits.filter((x) => !x.member).map((x) => x.fn);
    const fn = c.choose(name, args, line, free);
    if (fn.isDeleted) throw deleted(fn, line);
    c.ensure(fn, line);
    return c.callTo(e, fn, args, base);
  }
  // `a != b` is the opposite of `a == b`, and `<` and its friends follow from `<=>`.
  if (op === '!=') {
    const same = operate(c, e, '==', left, right, base);
    return same && { ...same, type: 'bool', loc: undefined, ev: (f) => (same.ev(f) ? 0n : 1n) };
  }
  if (op === '==' && right && classOf(right.type) && right.type !== left.type && findIn(classOf(right.type)!, name)) return operate(c, e, op, right, left, base);
  if (['<', '>', '<=', '>='].includes(op) && right) {
    const order = operate(c, e, '<=>', left, right, base);
    if (order) return operate(c, e, op, order, { src: '0', line, type: 'int', literal: true, ev: () => 0n, show: () => '0' }, base) ?? order;
  }
  // `"x" < view` is read from the other side when only the right one knows how to compare.
  const flipped = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' }[op];
  if (flipped && right && classOf(right.type) && right.type !== left.type && findIn(classOf(right.type)!, 'operator<=>')) return operate(c, e, flipped, right, left, base);
  if (inside.length || outside.length) {
    const listed = [...inside, ...outside].slice(0, 3).map((x) => `\`${signature(x)}\``).join(', ');
    if (!isEnum(left.type) || inside.length) {
      throw new CppError('type', line, t(`\`${op}\` is written for \`${short(cls ?? classOf(right!.type)!)}\`, but not for these two types.`, `\`${op}\` مكتوبة لـ \`${short(cls ?? classOf(right!.type)!)}\`، بس مش للنوعين دول.`), {
        fix: t(`There is: ${listed}`, `الموجود: ${listed}`),
      });
    }
  }
  return undefined;
}

/** Writes the body of `bool operator==(const T&) const = default;`. */
export function defaulted(c: Compiler, cls: ClassInfo, fn: FnInfo, line: number) {
  const op = fn.name.slice(8);
  const at = (from: (f: Frame) => Loc, field: FieldInfo): Ex => ({
    src: field.name, line, type: field.type, isConst: true, show: () => field.name,
    loc: (f) => (from(f).get() as Obj).fields.get(field)!,
    ev: (f) => (from(f).get() as Obj).fields.get(field)!.get()!,
  });
  const mine = (f: Frame) => f.self!;
  const other = (f: Frame) => f.slots[0];
  const all = cls.all as FieldInfo[];
  const parts = all.map((field) => {
    const [a, b] = [at(mine, field), at(other, field)];
    const ready = (ex: Ex): Expr => ({ k: 'ready', ex, line, start: 0, end: 0 });
    return c.binary({ k: 'binary', op, left: ready(a), right: ready(b), line, start: 0, end: 0 }, { src: field.name, line });
  });
  if (op === '==') {
    fn.run = (f) => ({ ret: parts.every((x) => x.ev(f)) ? 1n : 0n });
    return;
  }
  const type = parts[0]?.type ?? 'class std::strong_ordering';
  if (fn.isAuto) {
    fn.type = parts.some((x) => x.type.includes('partial')) ? 'class std::partial_ordering' : type;
    fn.isAuto = false;
  }
  fn.run = (f) => {
    let last: Val | undefined;
    for (const x of parts) {
      last = x.ev(f);
      if ((last as Obj).at('__v') !== 0n) break;
    }
    return { ret: last };
  };
}

/** An operator the class does not have. */
export function noOperator(op: string, left: Ex, right: Ex | undefined, line: number) {
  const cls = classOf(left.type) ?? (right && classOf(right.type));
  if (!cls) return undefined;
  const name = short(cls);
  const prints = op === '<<' && left.type === 'ostream';
  return new CppError('type', line, prints
    ? t(`\`std::cout\` does not know how to print a \`${name}\`.`, `\`std::cout\` مش عارفة تطبع \`${name}\`.`)
    : t(`\`${op}\` means nothing for a \`${name}\` yet.`, `\`${op}\` لسه ملهاش معنى مع \`${name}\`.`), {
    why: t('C++ cannot guess it. The one who writes the class has to say it.', 'C++ مش هتخمّن. اللي كاتب الـ class هو اللي لازم يقول.'),
    fix: prints
      ? cls.fields.length && cls.fields.every((x) => x.access === 'public')
        ? t(`Print its values one by one, like \`${right!.src}.${cls.fields[0].name}\`, or write an \`operator<<\` for it.`, `اطبع قيمها واحدة واحدة، زي \`${right!.src}.${cls.fields[0].name}\`، أو اكتبلها \`operator<<\`.`)
        : t(`Write \`std::ostream& operator<<(std::ostream& out, const ${name}& x)\`.`, `اكتب \`std::ostream& operator<<(std::ostream& out, const ${name}& x)\`.`)
      : op === '==' ? t(`Write \`bool operator==(const ${name}&) const = default;\` inside it.`, `اكتب \`bool operator==(const ${name}&) const = default;\` جواها.`)
      : t(`Write an \`operator${op}\` for it.`, `اكتبلها \`operator${op}\`.`),
  });
}

/** `this` */
export function thisExpr(c: Compiler, base: Base): Ex {
  const { self } = c;
  if (!self || c.noThis) {
    throw new CppError('type', base.line, t('`this` only means something inside a member function.', '`this` ليها معنى بس جوه دالة من دوال الـ class.'), {
      why: c.noThis ? t('A `static` function belongs to the class, not to one object.', 'الدالة الـ `static` بتاعة الـ class كلها، مش بتاعة object معين.') : undefined,
    });
  }
  return { ...base, type: ptrTo(tyOf(self), c.keeps), ev: (f) => pointAt(f.self!), show: () => 'this' };
}

/** `*this`, without going through the pointer. */
export function me(c: Compiler, base: Base): Ex {
  return { ...base, src: '*this', type: tyOf(c.self!), isConst: c.keeps, loc: (f) => f.self!, ev: (f) => f.self!.get()!, show: () => '*this' };
}
