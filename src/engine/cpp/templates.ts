import { looksOf } from './builtin.ts';
import { CppError } from './errors.ts';
import { fnType, type Binds, type Bound, type ClassInfo, type Ex, type FnInfo } from './model.ts';
import type { ClassDecl, Expr, FunctionDecl, Guide, TArg, TParam, TypeRef } from './parser.ts';
import { classOf, readClass } from './classes.ts';
import { decay } from './pointers.ts';
import type { Compiler } from './run.ts';
import { t } from './text.ts';
import {
  CLASSES, fixedSize, fnParts, isFnPtr, isFunction, isPtr, isVector, itemType, pointee, written,
  type Ty,
} from './values.ts';

/* Templates: recipes for functions and classes, filled in when they are used. */

/** A class template, with the versions written by hand for special types. */
export interface Recipe {
  decl: ClassDecl;
  specials: ClassDecl[];
  home: Compiler;
  /** Member functions written outside of the class. */
  outside: FunctionDecl[];
  /** Which types it gets from what it is given, when the learner said so. */
  guides?: Guide[];
}

/** `Stack<int>` as text: what tells two finished ones apart. */
export const boundName = (b: Bound): string => b.pack
  ? b.pack.map(boundName).join(', ')
  : b.type !== undefined ? `${b.isConst ? 'const ' : ''}${b.type}${b.isRef ? '&' : ''}` : String(b.value);

export const plain = (type: Ty): Bound => ({ type });

/** Reads `<int, 3>` as it stands in the program. */
export function readArgs(c: Compiler, args: TArg[], line: number): Bound[] {
  return args.flatMap((a): Bound[] => {
    if (!a.type) {
      const v = c.constant(a.value!);
      if (v === undefined) throw new CppError('type', line, t(`\`${c.src(a.value!)}\` is not known before the program runs.`, `\`${c.src(a.value!)}\` مش معروفة قبل ما البرنامج يشتغل.`));
      return [{ value: v }];
    }
    // A name that stands for a number looks like a type until it is looked up.
    if (a.type.pack) {
      const name = [...c.binds].find(([key, b]) => b.pack && mentions(a.type!, key))?.[0];
      const n = name ? c.binds.get(name)!.pack!.length : 0;
      return Array.from({ length: n }, (_, i) => c.atPack(i, () => one(c, a.type!, line)));
    }
    return [one(c, a.type, line)];
  });
}

function one(c: Compiler, ref: TypeRef, line: number): Bound {
  const b = c.binds.get(ref.name);
  if (b && b.type === undefined && !b.pack) return b;
  const full = c.fullOf(ref, line, true);
  return { type: full.type, isRef: full.isRef || undefined, isConst: full.isConst || undefined };
}

export const mentions = (ref: TypeRef, name: string): boolean =>
  ref.name === name || Boolean(ref.item && mentions(ref.item, name)) || Boolean(ref.params?.some((x) => mentions(x, name))) || Boolean(ref.args?.some((x) => x.type && mentions(x.type, name)));

/** Pairs a template's parameters with what they were given. */
export function fill(c: Compiler, params: TParam[], given: Bound[], name: string, line: number, start: Binds = new Map()): Binds {
  const binds: Binds = new Map(start);
  let at = 0;
  for (const param of params) {
    if (binds.has(param.name) && at >= given.length) continue;
    if (param.pack) {
      binds.set(param.name, { pack: given.slice(at) });
      at = given.length;
      continue;
    }
    let bound = given[at++];
    if (!bound && param.fallback) {
      const { fallback } = param;
      bound = c.withBinds(binds, () => readArgs(c, [fallback], line)[0]);
    }
    if (!bound) {
      throw new CppError('type', line, t(`\`${written(name)}\` still needs its \`${param.name}\`.`, `\`${written(name)}\` لسه محتاجة الـ \`${param.name}\` بتاعتها.`), {
        why: t('A template is a recipe. Every open name in it must be filled in.', 'الـ template وصفة. كل اسم مفتوح فيها لازم يتحدد.'),
        fix: t(`Write it between \`< >\`: \`${written(name)}<int>\``, `اكتبها بين \`< >\`: \`${written(name)}<int>\``),
      });
    }
    if (param.value ? bound.type !== undefined : bound.type === undefined) {
      throw new CppError('type', line, param.value
        ? t(`\`${param.name}\` in \`${written(name)}\` stands for a number, not a type.`, `\`${param.name}\` في \`${written(name)}\` مكانها رقم، مش نوع.`)
        : t(`\`${param.name}\` in \`${written(name)}\` stands for a type, not a value.`, `\`${param.name}\` في \`${written(name)}\` مكانها نوع، مش قيمة.`));
    }
    binds.set(param.name, param.value ? { ...bound, kind: param.value.name === 'auto' ? undefined : c.withBinds(binds, () => c.typeOf(param.value!, line)) } : bound);
  }
  if (at < given.length) {
    throw new CppError('type', line, t(`\`${written(name)}\` takes ${params.length} template argument(s), but got ${given.length}.`, `\`${written(name)}\` بتاخد ${params.length} بين الـ \`< >\`، بس وصلها ${given.length}.`));
  }
  return binds;
}

/** `Stack<int>`: made the first time somebody asks for it. */
export function makeClass(_c: Compiler, name: string, recipe: Recipe, given: Bound[], line: number): ClassInfo {
  const { home, decl } = recipe;
  const all = home.apart({ ns: spaceOf(name) }, () => {
    const binds = fill(home, decl.template!, given, name, line);
    return decl.template!.flatMap((x) => binds.get(x.name)!.pack ?? [binds.get(x.name)!]);
  });
  const full = `${name}<${all.map(boundName).join(', ')}>`;
  const known = CLASSES.get(full) as ClassInfo | undefined;
  if (known) return known;

  let used = decl;
  let binds: Binds | undefined;
  let fewest = Infinity;
  for (const s of recipe.specials) {
    const got: Binds = new Map();
    const names = new Set((s.template ?? []).map((x) => x.name));
    const args = s.special!;
    const fits = home.apart({ ns: spaceOf(name) }, () => {
      let at = 0;
      for (const arg of args) {
        if (arg.type?.pack) {
          got.set(arg.type.name, { pack: all.slice(at) });
          at = all.length;
          continue;
        }
        const b = all[at++];
        if (!b) return false;
        if (arg.type) {
          if (b.type === undefined || !matchBound(home, arg.type, b, names, got, line)) return false;
        } else if (arg.value!.k === 'name' && names.has(arg.value!.name)) got.set(arg.value!.name, b);
        else if (b.value !== home.constant(arg.value!)) return false;
      }
      return at === all.length;
    });
    if (fits && names.size < fewest) {
      fewest = names.size;
      used = s;
      binds = got;
    }
  }
  if (used.isPromise) {
    throw new CppError('type', line, t(`\`${written(full)}\` was only promised, never written.`, `\`${written(full)}\` اتوعد بيها بس، ومحدش كتبها.`));
  }
  binds ??= home.apart({ ns: spaceOf(name) }, () => fill(home, decl.template!, given, name, line));
  const info = blankClass(home, used, full);
  info.template = name;
  info.args = all;
  info.binds = binds;
  CLASSES.set(full, info);
  try {
    home.apart({ ns: spaceOf(name), binds, self: info }, () => {
      checkNeeds(home, used.template, used.requires, binds!, full, line);
      readClass(home, info, { ...used, methods: used.methods.map((m) => attach(m, recipe, used)) });
    });
  } catch (e) {
    if (!info.done) CLASSES.delete(full);
    throw home.blame(e, line, full);
  }
  for (const fn of [...info.ctors, ...[...info.methods.values()].flat(), ...(info.dtor ? [info.dtor] : [])]) {
    // Bodies of templates are read when somebody calls them, like a real compiler does.
    if (fn.run) continue;
    if (!fn.recipe) home.promise(fn, () => ({ ns: spaceOf(name), binds: outer(fn, recipe, used, binds!), self: info }), full);
    else fn.binds = binds;
  }
  return info;
}

/** `game::Player` lives in `game`. What stands between `< >` does not count. */
export const spaceOf = (full: string) => {
  const name = full.includes('<') ? full.slice(0, full.indexOf('<')) : full;
  return name.includes('::') ? name.slice(0, name.lastIndexOf('::')) : '';
};

/** Gives a member function the body that was written for it further down. */
function attach(m: FunctionDecl, recipe: Recipe, used: ClassDecl): FunctionDecl {
  if (m.body || used !== recipe.decl) return m;
  const same = (x: FunctionDecl) => x.name === m.name && x.what === m.what && x.params.length === m.params.length && Boolean(x.keeps) === Boolean(m.keeps);
  const late = recipe.outside.find(same);
  return late ? { ...m, body: late.body, inits: late.inits, params: m.params.map((x, i) => ({ ...x, name: late.params[i].name })), line: late.line } : m;
}

/** The names it uses may differ between the class and a body written outside. */
function outer(fn: FnInfo, recipe: Recipe, used: ClassDecl, binds: Binds): Binds {
  const late = recipe.outside.find((x) => x.line === fn.line);
  if (!late?.template || used !== recipe.decl) return binds;
  const out: Binds = new Map(binds);
  late.template.forEach((x, i) => out.set(x.name, binds.get(used.template![i].name)!));
  return out;
}

export function blankClass(c: Compiler, decl: ClassDecl, name: string): ClassInfo {
  return {
    name, size: 0, align: 1, all: [], decl, line: decl.line, home: c, bases: [], fields: [], methods: new Map(), ctors: [], statics: new Map(), table: new Map(), done: false, special: {},
    ...(c.program.isLibrary ? looksOf(name) : {}),
  };
}

/* ---------- Working out what T is ---------- */

function matchBound(c: Compiler, ref: TypeRef, b: Bound, names: Set<string>, got: Binds, line: number): boolean {
  if (names.has(ref.name) && !ref.inside) {
    if (ref.isRef && !b.isRef) return false;
    if (ref.isConst && !b.isConst) return false;
    const rest = { ...b, isRef: ref.isRef ? undefined : b.isRef, isConst: ref.isConst ? undefined : b.isConst };
    const old = got.get(ref.name);
    if (old) return boundName(old) === boundName(rest);
    got.set(ref.name, rest);
    return true;
  }
  if (Boolean(b.isRef) !== ref.isRef || (Boolean(b.isConst) !== ref.isConst && ref.name !== '*')) return false;
  if (!usesNames(ref, names)) return c.typeOf(ref, line) === b.type;
  return match(c, ref, b.type!, names, got, line);
}

const usesNames = (ref: TypeRef, names: Set<string>): boolean => [...names].some((x) => mentions(ref, x));

/** Lays `std::vector<T>` over a real type and notes what `T` has to be. */
export function match(c: Compiler, ref: TypeRef, ty: Ty, names: Set<string>, got: Binds, line: number, isConst?: boolean, isRef?: boolean): boolean {
  if (ref.inside) return true;
  if (names.has(ref.name)) {
    const now: Bound = { type: ty, isConst: isConst || undefined, isRef: isRef || undefined };
    const old = got.get(ref.name);
    if (old) return old.type === ty;
    got.set(ref.name, now);
    return true;
  }
  if (!usesNames(ref, names)) return true;
  if (ref.name === '*') {
    if (!isPtr(ty)) return false;
    const p = pointee(ty);
    return match(c, ref.item!, p.type, names, got, line, p.isConst && !ref.item!.isConst);
  }
  if (ref.name === '[]') return ty.endsWith('[]') && match(c, ref.item!, ty.slice(0, -2) as Ty, names, got, line);
  if (ref.name === 'vector') return isVector(ty) && match(c, ref.item!, itemType(ty), names, got, line);
  if (ref.name === 'std::initializer_list') return isVector(ty) && match(c, ref.args![0].type!, itemType(ty), names, got, line);
  if (ref.name === 'array') {
    if (!ty.startsWith('std::array<') || !match(c, ref.item!, itemType(ty), names, got, line)) return false;
    if (ref.size?.k === 'name' && names.has(ref.size.name)) got.set(ref.size.name, { value: BigInt(fixedSize(ty)!) });
    return true;
  }
  if (ref.name === 'fn' || ref.name === 'std::function' || ref.name === 'sig') {
    if (!isFnPtr(ty) && !isFunction(ty)) return false;
    const shape = ref.name === 'std::function' ? ref.args![0].type! : ref;
    const { ret, params } = fnParts(ty);
    if (ref.params && ref.params.length !== params.length && !ref.params.some((x) => x.pack)) return false;
    return match(c, shape.item!, bare(ret), names, got, line) && shape.params!.every((x, i) => {
      if (x.pack) {
        got.set(x.name, { pack: params.slice(i).map((y) => ({ type: bare(y), isRef: y.endsWith('&') || undefined, isConst: (y.startsWith('const ') && y.endsWith('&')) || undefined })) });
        return true;
      }
      return params[i] !== undefined && match(c, x, bare(params[i]), names, got, line);
    });
  }
  if (ref.args) {
    const wanted = (cls: ClassInfo | undefined): ClassInfo | undefined => cls && (cls.template === ref.name ? cls : cls.bases.map((b) => wanted(b.cls)).find(Boolean));
    const cls = wanted(classOf(ty));
    if (!cls) return false;
    let at = 0;
    return ref.args.every((arg) => {
      if (arg.type?.pack) {
        const rest = cls.args!.slice(at);
        at = cls.args!.length;
        got.set(arg.type.name, { pack: rest });
        return true;
      }
      const b = cls.args![at++];
      if (!b) return false;
      if (arg.type) {
        const bound = names.has(arg.type.name) && b.type === undefined;
        if (bound) got.set(arg.type.name, b);
        return bound || (b.type !== undefined && matchBound(c, arg.type, b, names, got, line));
      }
      if (arg.value!.k === 'name' && names.has(arg.value!.name)) got.set(arg.value!.name, b);
      return true;
    });
  }
  return true;
}
const bare = (s: string) => s.replace(/^const (?=.*&$)/, '').replace(/&+$/, '') as Ty;

/** Finds out what a function template has to be to take these values. Nothing when it cannot. */
export function deduce(c: Compiler, fn: FnInfo, args: Ex[], given: Bound[] | undefined, line: number): Binds | undefined {
  const decl = fn.recipe!;
  const params = decl.template!;
  const got: Binds = new Map(fn.binds);
  if (given) {
    let at = 0;
    for (const param of params) {
      if (at >= given.length) break;
      if (param.pack) {
        got.set(param.name, { pack: given.slice(at) });
        at = given.length;
      } else got.set(param.name, given[at++]);
    }
    if (at < given.length) return undefined;
  }
  const names = new Set(params.map((x) => x.name).filter((x) => !got.has(x) || fn.binds?.has(x)));
  for (const x of names) got.delete(x);
  const least = decl.params.filter((x) => !x.fallback && !x.type.pack).length;
  const most = decl.params.some((x) => x.type.pack) ? Infinity : decl.params.length;
  if (args.length < least || args.length > most) return undefined;

  const take = (ref: TypeRef, arg: Ex): boolean => {
    if (arg.type === 'function') {
      if (arg.fns?.length !== 1 || arg.fns[0].recipe || arg.self) return !usesNames(ref, names);
      return match(c, ref, fnType(arg.fns[0]), names, got, line);
    }
    if (arg.type === 'braces') {
      if (!usesNames(ref, names)) return true;
      // `sort(v, {}, ...)`: empty braces take what the template has prepared.
      if (!arg.items?.length && params.some((x) => x.name === ref.name && x.fallback)) return true;
      if (ref.name !== 'vector' && ref.name !== 'std::initializer_list') return false;
      return match(c, ref, c.guessList(arg, line).type, names, got, line);
    }
    if (arg.type === 'void') return false;
    // `T&&` keeps what it was given: a variable stays a reference, a passing value does not.
    if (ref.isMove && names.has(ref.name) && !ref.isConst) return match(c, ref, arg.type, names, got, line, arg.isConst, Boolean(arg.loc) && !arg.moved);
    const e = ref.isRef ? arg : decay(arg);
    return match(c, ref, e.type, names, got, line, ref.isRef && !ref.isConst && arg.isConst);
  };
  for (let i = 0, at = 0; i < decl.params.length; i++) {
    const { type } = decl.params[i];
    if (type.pack) {
      const rest = args.slice(at);
      at = args.length;
      const name = [...names].find((x) => mentions(type, x));
      if (!name) continue;
      const pack: Bound[] = [];
      for (const arg of rest) {
        got.delete(name);
        if (!take(type, arg)) return undefined;
        pack.push(got.get(name)!);
      }
      got.set(name, { pack });
      continue;
    }
    if (at < args.length && !take(type, args[at++])) return undefined;
  }
  try {
    for (const param of params) {
      if (got.has(param.name)) continue;
      if (param.pack) got.set(param.name, { pack: [] });
      else if (param.fallback) got.set(param.name, c.withBinds(got, () => readArgs(c, [param.fallback!], line)[0]));
      else return undefined;
    }
    if (!meets(c, params, decl.requires, got)) return undefined;
  } catch (e) {
    if (e instanceof CppError) return undefined;
    throw e;
  }
  return got;
}

/** Whether everything the template asks for is true. */
export function meets(c: Compiler, params: TParam[] | undefined, requires: Expr | undefined, binds: Binds): boolean {
  return c.withBinds(binds, () => {
    for (const param of params ?? []) {
      if (!param.concept) continue;
      for (const b of param.pack ? binds.get(param.name)!.pack! : [binds.get(param.name)!]) {
        if (!c.concept(param.concept.name, [b, ...readArgs(c, param.concept.args, c.atLine)])) return false;
      }
    }
    return !requires || Boolean(c.constant(requires));
  });
}

function checkNeeds(c: Compiler, params: TParam[] | undefined, requires: Expr | undefined, binds: Binds, name: string, line: number) {
  if (meets(c, params, requires, binds)) return;
  const asked = params?.find((x) => x.concept)?.concept?.name ?? (requires && c.src(requires));
  throw new CppError('type', line, t(`\`${written(name)}\` does not meet \`${asked}\`.`, `\`${written(name)}\` مش محققة شرط \`${asked}\`.`));
}

/** The finished function for one choice of types. */
export function makeFunction(c: Compiler, fn: FnInfo, binds: Binds, line: number): FnInfo {
  const decl = fn.recipe!;
  const key = decl.template!.map((x) => boundName(binds.get(x.name)!)).join('; ');
  const known = fn.made!.get(key);
  if (known) return known;
  const home = (fn.owner?.home as Compiler | undefined) ?? c;
  const special = c.specials.get(fn)?.find((x) => x.key === key);
  const used = special?.decl ?? decl;
  const at = fn.inside ? { ...fn.inside(), binds: new Map([...(fn.inside() as { binds: Binds }).binds, ...binds]) } : { ns: fn.name.includes('::') ? spaceOf(fn.name) : fn.owner ? spaceOf(fn.owner.template ?? fn.owner.name) : '', binds, self: fn.owner };
  let made!: FnInfo;
  try {
    home.apart(at, () => {
      made = { ...fn, slots: 0, ...home.head(used), recipe: undefined, made: undefined, binds, line: used.line };
    });
  } catch (e) {
    throw home.blame(e, line, fn.name);
  }
  made.recipe = undefined;
  fn.made!.set(key, made);
  if (used.body || used.isDefault) home.promise(made, () => at, fn.name, used);
  return made;
}

/** How closely a template describes what it takes. `std::vector<T>` says more than `T`. */
export const detail = (decl: FunctionDecl): number => {
  const size = (ref: TypeRef): number => 1 + (ref.item ? size(ref.item) : 0) + (ref.args ?? []).reduce((sum, x) => sum + (x.type ? size(x.type) : 1), 0) - (ref.pack ? 0.5 : 0) - (ref.isMove ? 0.1 : 0);
  return decl.params.reduce((sum, x) => sum + size(x.type), 0) + (decl.requires || decl.template?.some((x) => x.concept) ? 0.25 : 0);
};

