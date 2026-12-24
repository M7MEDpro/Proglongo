import { CppError, closest, type Diagnostic } from './errors.ts';
import { hasFiles, isCode, locate, splitFiles } from './files.ts';
import {
  beginning, blank, build, callFound, callMember, canCopy, checkAccess, classOf, convertClass, defaulted, deleted, dispatch, duplicate, endVal, findIn, isKindOf, isSame, me, member,
  needsEnd, noOperator, notDone, operate, readClass, sameParams, settle, special, thisExpr, tyOf, use, assignObj, assignVal,
  type Found,
  sent,
} from './classes.ts';
import { callValue, makeLambda, toFunction } from './lambda.ts';
import { hashOf, PRIMES, stopped } from './builtin.ts';
import { library, usesLibrary } from './library.ts';
import { streamView, tidyPath } from './streams.ts';
import { TRAITS } from './traits.ts';
import {
  parseAll, useLibrary,
  type ClassDecl, type ConceptDecl, type Declarator, type EnumDecl, type Expr, type FunctionDecl, type ListExpr, type Param, type Program, type Stmt, type TArg, type TypeRef,
} from './parser.ts';
import { blankClass, boundName, deduce, detail, fill, makeClass, makeFunction, readArgs, spaceOf, type Recipe } from './templates.ts';
import {
  addressOf, bitAt, bitMath, BIT_OPS, bitsMethod, CLIMITS, decay, deref, doDelete, follow, functionValue, limits, LIMITS, makeNew, movePointer, pointAt, pointerItem, pointerMath, sizeOf,
  toBits, toPointer,
} from './pointers.ts';
import { Dist, Mt19937, real, shuffle, Surprise, whole, type Source } from './random.ts';
import { allowed, formatOne, readFormat } from './format.ts';
import { t, type Text } from './text.ts';
import {
  type In,
  bytes, CLASSES, clone, commonType, convert, ENUMS, fits, fixedSize, fnParts, fromBytes, Fun, isBits, isClass, isDist, isEnum, isFloat, isFnPtr, isFunction, isInitList, isInt, isIter, isList, isNumber,
  isOpenArray, isPlainArray, isPtr, isRandom, ptrTo, isText, isVector, itemType, Iter, List, NULL, Obj, Out, pointee, printValue, Ptr, showValue, toBytes, untouched, wrap,
  written, zero,
  type Row, type Ty, type Val,
} from './values.ts';

import {
  type TraceStep,
  type RunResult,
  MAX_DEPTH,
  GLOBAL_SLOTS,
  MAX_ITEMS,
  type Loc,
  Cell,
  Item,
  type Frame,
  Runtime,
  type Ex,
  type Part,
  type VarInfo,
  type ParamInfo,
  type FnInfo,
  type EnumInfo,
  type Exec,
  typeName,
  signature,
  needed,
  cares,
  Thrown,
  kindOf,
  type Binds,
  type Bound,
  type ClassInfo,
  type FieldInfo,
  labelOf,
  LIBRARY_LINE,
  hex,
  placeOf,
  fnParams,
  fnType,
  Ref,
  type Passed,
  MATH1,
  CHARS,
  STD_NAMES,
} from './model.ts';

export type { RunResult, TraceFrame, TraceItem, TraceStep, TraceVar } from './model.ts';

/* ---------- Compiler ---------- */

/** Everything that changes while a program is being read, apart from what it already said. */
export interface State {
  scopes: Map<string, VarInfo>[];
  slots: number;
  current?: FnInfo;
  loops: number;
  switches: number;
  usings: { from: string; alias?: string; inside?: boolean }[];
  ns: string;
  self?: ClassInfo;
  keeps: boolean;
  noThis: boolean;
  friendOf?: ClassInfo[];
  binds: Binds;
  packs: Map<string, number>;
  packAt?: number;
  zeroed: boolean;
  gaps?: ((f: Frame) => string)[];
  base: number;
  capture?: (name: string, v: VarInfo, line: number) => VarInfo;
  fixing: boolean;
}
interface Full {
  type: Ty;
  isConst: boolean;
  isRef: boolean;
  isMove?: boolean;
}


/** A value that is only known once the program runs. */
class NotFixed extends Error {}
const quiet = () => {
  const rt = new Runtime('');
  rt.mute = 1;
  return rt;
};
/** Reads a program with the names of the library in mind: `std::set<int> s(a, b)` needs them. */
export function read(source: string) {
  const known = usesLibrary(source) ? library().program.known : undefined;
  useLibrary(() => known);
  return parseAll(source);
}
/** An object that only lives because a reference holds on to it. */
const UNNAMED = '(no name)';
const ready = (ex: Ex): Expr => ({ k: 'ready', ex, line: ex.line, start: 0, end: 0 });
/** Every lambda is a type of its own, so one that was looked at once must not be made a second time. */
const keepLambdas = (items: Expr[], args: Ex[]): Expr[] =>
  (items.length === args.length ? items.map((x, i) => (x.k === 'lambda' ? ready(args[i]) : x)) : items);
const EMPTY_FN: FunctionDecl = { k: 'function', name: '', type: { name: 'void', isConst: false, isRef: false }, params: [], line: 1, start: 0, end: 0 };
const family = (cls: ClassInfo): ClassInfo[] => [cls, ...cls.bases.flatMap((b) => family(b.cls))];
/** The class that this one is written in. */
const parentOf = (cls: ClassInfo): ClassInfo | undefined => {
  let depth = 0;
  for (let i = cls.name.length - 1; i > 0; i--) {
    if (cls.name[i] === '>') depth++;
    else if (cls.name[i] === '<') depth--;
    else if (!depth && cls.name[i] === ':' && cls.name[i - 1] === ':') return CLASSES.get(cls.name.slice(0, i - 1)) as ClassInfo | undefined;
  }
  return undefined;
};
/** What an iterator points at. */
const itemOf = (type: Ty): Ty => {
  const row = type.slice(9, -1).replace(/^const /, '') as Ty;
  return row === 'std::string' ? 'char' : itemType(row);
};
const isLocked = (type: Ty) => type.startsWith('iterator<const ');

/** The one local variable that every `return` of a function names, if there is one. */
function onlyReturn(body: Stmt, params: ParamInfo[]): string | undefined {
  const names = new Set<string>();
  const walk = (x: unknown) => {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) return x.forEach(walk);
    const node = x as { k?: string; value?: Expr };
    if (node.k === 'lambda' || node.k === 'class') return;
    if (node.k === 'return') names.add(node.value?.k === 'name' ? node.value.name : '');
    Object.values(x).forEach(walk);
  };
  walk(body);
  const [name] = names;
  return names.size === 1 && name && !params.some((x) => x.name === name) ? name : undefined;
}

/** Sorts in place the way a small `std::sort` does: every item walks back to its place. Long rows are split first. */
function mergeSort(part: Val[], before: (x: Val, y: Val) => boolean) {
  if (part.length <= 16) {
    for (let i = 1; i < part.length; i++) {
      const x = part[i];
      let at = i;
      while (at > 0 && before(x, part[at - 1])) part[at] = part[--at];
      part[at] = x;
    }
    return;
  }
  const half = part.length >> 1;
  const [a, b] = [part.slice(0, half), part.slice(half)];
  mergeSort(a, before);
  mergeSort(b, before);
  for (let i = 0, j = 0, at = 0; at < part.length; at++) part[at] = j >= b.length || (i < a.length && !before(b[j], a[i])) ? a[i++] : b[j++];
}

export class Compiler {
  readonly program: Program;
  readonly warnings: Diagnostic[] = [];
  readsInput = false;
  rt!: Runtime;
  scopes: Map<string, VarInfo>[] = [];
  /** Every function by name. More than one under a name means it is overloaded. */
  fns = new Map<string, FnInfo[]>();
  /** First call of each function, to catch the ones that were promised but never written. */
  called = new Map<FnInfo, number>();
  /** Where each local variable was created, for "it does not exist here" messages. */
  locals = new Map<string, number>();
  statics = GLOBAL_SLOTS * 2;
  /** While set, new variables start at zero: globals and `static` ones do. */
  zeroed = false;
  /** The latest box an assignment changed. */
  last?: { at: Loc; old: string; now: string };
  /** While set, calls write a numbered gap instead of themselves, to be filled with their answers. */
  gaps?: ((f: Frame) => string)[];
  filled = new WeakMap<string[], () => string>();
  answers = new WeakMap<Expr, WeakMap<Frame, Val>>();
  later = new Map<string, number>();
  slots = 0;
  current?: FnInfo;
  loops = 0;
  switches = 0;
  /** The program works with addresses. */
  pointers = false;
  /** The namespace the current line is in. */
  ns = '';
  usings: { from: string; alias?: string; inside?: boolean }[] = [];
  spaces = new Set<string>();
  enums = new Map<string, EnumInfo>();
  /** Variables outside functions that every file could see: name and line. */
  readonly shared = new Map<string, number>();
  /** Finds a function in the files this one does not include. */
  elsewhere: (name: string) => { file: string; header?: string } | undefined = () => undefined;

  constructor(program: Program, library?: Compiler) {
    this.program = program;
    this.library = library;
  }

  /* Helpers */

  src(n: { start: number; end: number }) {
    return this.program.source.slice(n.start, n.end).replace(/\s+/g, ' ');
  }

  has(header: string) {
    return this.program.includes.some((i) => i.name === header);
  }

  needs(header: string, what: string, line: number) {
    // Several headers may bring the same thing. The first is the one to recommend.
    const all = header.split('|');
    if (this.program.isLibrary || line >= LIBRARY_LINE || !header || all.some((x) => this.has(x))) return;
    [header] = all;
    throw new CppError('type', line, t(
      `\`${what}\` needs \`#include <${header}>\`.`,
      `\`${what}\` محتاجة \`#include <${header}>\`.`,
    ), {
      why: t(
        `It is not built into the language. It comes from the \`${header}\` library.`,
        `هي مش جزء من اللغة نفسها، دي جاية من مكتبة \`${header}\`.`,
      ),
      fix: t(`Add \`#include <${header}>\` as the first line.`, `حط \`#include <${header}>\` في أول سطر.`),
    });
  }

  warn(line: number, message: Text, more: { why?: Text; fix?: Text } = {}) {
    if (this.program.isLibrary) return;
    this.warnings.push({ kind: 'warning', line, message, ...more });
  }

  find(name: string): VarInfo | undefined {
    for (let i = this.scopes.length - 1; i > 0; i--) {
      const v = this.scopes[i].get(name);
      if (v) return i < this.base ? this.capture!(name, v, this.atLine) : v;
    }
    if (this.self && this.memberHere(name)) return undefined;
    for (const level of this.meanings(name)) {
      const hits = level.filter((x) => this.scopes[0]?.has(x));
      if (hits.length > 1) throw this.ambiguous(name, hits, this.atLine);
      if (hits.length) return this.scopes[0].get(hits[0]);
    }
    return undefined;
  }

  atLine = 1;

  /** The full names that `name` can stand for here, nearest first. What `using` brings in counts as written outside. */
  meanings(name: string): string[][] {
    if (name.startsWith('::')) return [[name.slice(2)]];
    const levels: string[][] = [];
    for (let cls = this.self; cls; cls = parentOf(cls)) for (const x of family(cls)) levels.push([`${x.name}::${name}`]);
    for (let { ns } = this; ns; ns = ns.includes('::') ? ns.slice(0, ns.lastIndexOf('::')) : '') levels.push([`${ns}::${name}`]);
    const [head, ...rest] = name.split('::');
    const full = (u: { from: string; alias?: string }) => (u.alias === undefined ? `${u.from}::${name}` : [u.from, ...rest].join('::'));
    const brought = this.usings.filter((u) => u.alias === undefined || u.alias === head);
    // `using bank::add;` inside a function hides everything outside, like a local variable would.
    const inside = brought.filter((u) => u.inside && u.alias !== undefined).map(full);
    return [inside, ...levels, [...new Set([name, ...brought.map(full)])]];
  }

  /** Every function that `name` can mean here. */
  named(name: string): FnInfo[] {
    for (const level of this.meanings(name)) {
      const all = level.flatMap((x) => this.fns.get(x) ?? []);
      if (all.length) return all;
    }
    if (!this.library) return [];
    return this.meanings(name).flat().filter((x) => x.startsWith('std::')).flatMap((x) => this.library!.fns.get(x) ?? []);
  }

  enumNamed(name: string): string | undefined {
    return this.meanings(name).flat().find((x) => this.enums.has(x));
  }

  ambiguous(name: string, all: string[], line: number) {
    const list = [...new Set(all)].map((x) => `\`${x.includes('::') ? x : `::${x}`}\``);
    return new CppError('type', line, t(
      `\`${name}\` could be ${list.join(' or ')}.`,
      `\`${name}\` ممكن تكون ${list.join(' أو ')}.`,
    ), {
      why: t('`using namespace` brought in two things with one name, and C++ never guesses.', '`using namespace` جابت حاجتين بنفس الاسم، وC++ مابتخمنش.'),
      fix: t('Write the full name, with its namespace.', 'اكتب الاسم كامل، بالـ namespace بتاعته.'),
    });
  }

  addVar(name: string, type: Ty, isConst: boolean, line: number): VarInfo {
    const scope = this.scopes[this.scopes.length - 1];
    const old = scope.get(name);
    if (old) {
      throw new CppError('type', line, t(
        `\`${name}\` was already created on line ${old.line}.`,
        `\`${name}\` معمولة قبل كده في سطر ${old.line}.`,
      ), {
        why: t(
          'Writing a type in front of a name creates a new variable, and two cannot share a name here.',
          'لما تكتب نوع قبل الاسم إنت بتعمل متغير جديد، وماينفعش اتنين بنفس الاسم في نفس المكان.',
        ),
        fix: t(
          `To change its value, drop the type: \`${name} = ...;\``,
          `لو عايز تغير قيمته بس، شيل النوع: \`${name} = ...;\``,
        ),
      });
    }
    const info = { slot: this.slots++, type, isConst, line };
    scope.set(name, info);
    if (this.scopes.length > 1) this.locals.set(name, line);
    return info;
  }

  plainType(ref: TypeRef, line: number): Ty {
    if (ref.name === 'auto' || ref.name === 'void') {
      throw new CppError('type', line, t(`\`${ref.name}\` cannot be used here.`, `\`${ref.name}\` ماينفعش تتكتب هنا.`));
    }
    if (ref.name === 'vector' || ref.name === 'array') this.needs(ref.name, `std::${ref.name}`, line);
    if ((ref.name === 'vector' || ref.name === 'array') && !ref.item) {
      throw new CppError('type', line, t(`\`std::${ref.name}\` needs to know what is inside: \`std::${ref.name}<int>\`.`, `\`std::${ref.name}\` محتاجة تعرف جواها إيه: \`std::${ref.name}<int>\`.`));
    }
    if (ref.name === 'vector' || ref.name === 'array') {
      const item = this.typeOf(ref.item!, line);
      const type: Ty = ref.name === 'vector' ? `std::vector<${item}>` : `std::array<${item}, ${this.sizeOf(ref.size!)}>`;
      return ref.inside ? this.insideOf(type, ref.inside, line) : type;
    }
    if (ref.name === 'std::string' && ref.inside) return this.insideOf('std::string', ref.inside, line);
    if (ref.name === 'std::mt19937' || ref.name === 'std::random_device' || ref.name.startsWith('uniform_')) {
      const name = ref.name.replace(/^(std::)?/, 'std::');
      this.needs('random', name, line);
      if (!ref.item) return name as Ty;
      const item = this.typeOf(ref.item, line);
      if (name.includes('real') ? !isFloat(item) : !isInt(item) || item === 'char' || item === 'bool') {
        throw new CppError('type', line, t(`\`${name}\` cannot give \`${item}\` values.`, `\`${name}\` مش بتطلّع قيم \`${item}\`.`), {
          fix: name.includes('real') ? t('Use `<double>`.', 'استخدم `<double>`.') : t('Use `<int>`. For decimals there is `std::uniform_real_distribution<double>`.', 'استخدم `<int>`. ولو عايز كسور فيه `std::uniform_real_distribution<double>`.'),
        });
      }
      return `${name}<${item}>` as Ty;
    }
    if (ref.name === '*') {
      if (ref.item!.name === 'void') throw this.notYet('void*', line);
      const { type: inner, isConst } = this.fullOf(ref.item!, line);
      if (inner === 'char' && isConst) return 'text';
      this.pointers ||= !this.program.isLibrary && !isClass(inner);
      return ptrTo(inner, isConst);
    }
    if (ref.name === '[]') return `${this.typeOf(ref.item!, line)}[]`;
    if (ref.name === 'fn') {
      const part = (x: TypeRef) => (x.name === 'void' ? 'void' : `${x.isConst && x.isRef ? 'const ' : ''}${this.typeOf(x, line)}${x.isRef ? '&' : ''}`);
      return `fn<${part(ref.item!)}(${ref.params!.map(part).join(', ')})>`;
    }
    if (ref.name === 'bitset') return `std::bitset<${this.sizeOf(ref.size!)}>`;
    if (this.enums.has(ref.name)) return `enum ${ref.name}`;
    const named = this.namedType(ref, line);
    if (named) return named;
    const local = this.enumNamed(ref.name);
    return local ? `enum ${local}` : ref.name as Ty;
  }

  /** The value of a whole number the compiler can work out by itself. */
  known(e: Expr): bigint | undefined {
    switch (e.k) {
      case 'int':
        return BigInt(e.text.replace(/[uUlL']/g, ''));
      case 'group':
        return this.known(e.inner);
      case 'name':
        return e.of || e.std ? this.knownBy(e) : this.binds.get(e.name)?.value !== undefined ? this.knownBy(e) : e.name.includes('::') || this.memberHere(e.name) ? this.knownBy(e) : this.find(e.name)?.known;
      case 'sizeof':
        return e.type ? BigInt(bytes(this.typeOf(e.type, e.line))) : undefined;
      case 'binary': {
        const [a, b] = [this.known(e.left), this.known(e.right)];
        if (a === undefined || b === undefined) return undefined;
        return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '/' && b ? a / b : undefined;
      }
      case 'call':
      case 'count':
        return this.knownBy(e);
      default:
        return undefined;
    }
  }

  /** The same, by really working it out. */
  knownBy(e: Expr): bigint | undefined {
    try {
      const v = this.constant(e);
      return typeof v === 'bigint' ? v : undefined;
    } catch (err) {
      if (err instanceof CppError) return undefined;
      throw err;
    }
  }

  sizeOf(e: Expr): number {
    const n = this.known(e);
    if (n === undefined) {
      this.expr(e);
      throw new CppError('type', e.line, t(
        `The size \`${this.src(e)}\` is not known before the program runs.`,
        `العدد \`${this.src(e)}\` مش معروف قبل ما البرنامج يشتغل.`,
      ), {
        why: t(
          'An array gets its boxes when the program is built, so its size must be a number or a `const` number. Some compilers let this through, but it is not standard C++.',
          'الـ array بتتحجز صناديقها وقت بناء البرنامج، فالعدد لازم يبقى رقم أو `const`. فيه compilers بتعدّيها، بس ده مش C++ الأساسية.',
        ),
        fix: t('For a size that comes from the user, use `std::vector`.', 'لو العدد جاي من اليوزر، استخدم `std::vector`.'),
      });
    }
    if (n < 1n || n > BigInt(MAX_ITEMS)) {
      throw new CppError('type', e.line, t(`An array cannot have ${n} items here.`, `ماينفعش array فيها ${n} عنصر هنا.`));
    }
    return Number(n);
  }

  /** Adds the `[3]` after a name to its type. */
  withDims(type: Ty, dims: Declarator['dims'], line: number, count?: number): Ty {
    if (!dims) return type;
    const sizes = dims.map((d, i) => {
      if (d) return this.sizeOf(d);
      if (i === 0 && count) return count;
      throw new CppError('type', line, t('This array has no size.', 'الـ array دي ملهاش عدد.'), {
        fix: t('Write how many boxes it has: `int scores[3];`', 'اكتب فيها كام صندوق: `int scores[3];`'),
      });
    });
    return `${type}${sizes.map((n) => `[${n}]`).join('')}` as Ty;
  }

  /** `int scores[]` as a parameter is only the place where the array starts. */
  paramType(param: Param): Ty {
    const type = this.typeOf(param.type, param.line);
    if (!param.dims) return type;
    const rest = param.dims.slice(1);
    return `${type}[]${rest.length ? this.withDims('int', rest, param.line).slice(3) : ''}` as Ty;
  }
  /** Makes `e` usable where a value of type `to` is needed. */
  coerce(e: Ex, to: Ty, line: number, where: 'store' | 'pass' | 'return' = 'store'): Ex {
    if (e.type === to) return e;
    if (e.build) return e.build(to, line);
    if (isFunction(to)) {
      const made = toFunction(this, e, to, line);
      if (made) return made;
    }
    if (isClass(e.type) || isClass(to)) {
      const made = convertClass(this, e, to, line);
      if (made) return made;
    }
    if (isIter(e.type) && to === `iterator<const ${e.type.slice(9)}`) return { ...e, type: to, loc: undefined };
    if (isPtr(to) || isFnPtr(to)) {
      const made = toPointer(this, e, to, line);
      if (made) return made;
    }
    if (isBits(to)) return toBits(this, e, to, line);
    if (to === 'bool' && (isPtr(e.type) || isFnPtr(e.type) || isFunction(e.type) || e.type === 'nullptr')) {
      return { ...e, type: 'bool', loc: undefined, ev: (f) => (e.ev(f) === NULL || (e.ev(f) instanceof Ptr && !(e.ev(f) as Ptr).place) ? 0n : 1n) };
    }
    if (e.type === 'text' && to === 'std::string') return { ...e, type: to };
    if (isPlainArray(e.type) && itemType(e.type) === 'char' && to === 'std::string') {
      return { ...e, type: to, loc: undefined, ev: (f) => this.cText(e.ev(f) as List, line) };
    }
    if (isPtr(e.type) && pointee(e.type).type === 'char' && to === 'std::string' && !/^&/.test(e.src)) {
      return { ...e, type: to, loc: undefined, ev: (f) => this.textAt(e.ev(f) as Ptr, e.src, line) };
    }
    if (isNumber(e.type) && isNumber(to)) {
      return { ...e, type: to, loc: undefined, ev: (f) => convert(e.ev(f), to) };
    }
    if (e.type === 'istream' && to === 'bool') {
      return {
        ...e,
        type: 'bool',
        ev: (f) => {
          const was = this.rt.eofOk;
          this.rt.eofOk = true;
          const from = e.ev(f) as In;
          this.rt.eofOk = was;
          return from.failed ? 0n : 1n;
        },
      };
    }
    const want = kindOf(to);
    const got = kindOf(e.type);
    let fix: Text | undefined;
    if (isEnum(e.type) && isNumber(to)) {
      fix = t(`Say it on purpose: \`static_cast<${to}>(${e.src})\``, `قولها عن قصد: \`static_cast<${to}>(${e.src})\``);
    } else if (isEnum(to)) {
      const known = this.enums.get(to.slice(5));
      const first = known && [...known.values.keys()][0];
      fix = first ? t(`Use one of its names, like \`${written(to)}::${first}\`.`, `استخدم اسم من أسماءها، زي \`${written(to)}::${first}\`.`) : undefined;
    } else if (e.type === 'text' && isNumber(to) && /^"-?[\d.]+"$/.test(e.src)) {
      fix = t(`Remove the quotes: \`${e.src.slice(1, -1)}\``, `شيل علامات التنصيص: \`${e.src.slice(1, -1)}\``);
    } else if (e.type === 'text' && to === 'char' && e.src.length === 3) {
      fix = t(`Use single quotes: \`'${e.src[1]}'\``, `استخدم علامة مفردة: \`'${e.src[1]}'\``);
    } else if (e.type === 'text' && to === 'bool') {
      fix = t('Write `true` or `false` without quotes.', 'اكتب `true` أو `false` من غير علامات تنصيص.');
    } else if (isText(e.type) && where === 'store') {
      fix = t('Change the type to `std::string`.', 'غيّر النوع لـ `std::string`.');
    } else if (to === 'std::string' && e.literal) {
      fix = t(`Put quotes around it: \`"${e.src.replace(/'/g, '')}"\``, `حطها بين علامات تنصيص: \`"${e.src.replace(/'/g, '')}"\``);
    } else if (isPtr(e.type) && pointee(e.type).type === to) {
      fix = t(`Follow the address with a star: \`*${e.src}\``, `امشي ورا العنوان بنجمة: \`*${e.src}\``);
    } else if (isList(e.type) && itemType(e.type) === to) {
      fix = t(`Pick one item: \`${e.src}[0]\``, `اختار عنصر واحد: \`${e.src}[0]\``);
    } else if (isVector(to) && isList(e.type)) {
      fix = t('Copy the items over in a loop.', 'انقل العناصر واحد واحد في loop.');
    } else if (to === 'std::string' && isNumber(e.type)) {
      fix = t(`Turn it into text: \`std::to_string(${e.src})\``, `حوّلها لنص: \`std::to_string(${e.src})\``);
    }
    throw new CppError('type', line, t(
      `\`${e.src}\` is ${got.en}, but \`${typeName(to)}\` holds ${want.en}.`,
      `\`${e.src}\` ${got.ar}، بس \`${typeName(to)}\` بيشيل ${want.ar}.`,
    ), {
      why: t(
        'Every box in C++ accepts one kind of value, and the compiler checks before the program starts.',
        'كل صندوق في C++ بيقبل نوع واحد، والـ compiler بيراجع ده قبل ما البرنامج يبدأ.',
      ),
      fix,
    });
  }

  /** A value nobody else holds, ready to be put in a new box. */
  own(e: Ex, type: Ty): Ex {
    if (!e.loc || e.into || !(cares(type) || e.moved)) return e;
    if (cares(type)) canCopy(this, type, e, e.line);
    const { loc } = e;
    return {
      ...e,
      loc: undefined,
      moved: undefined,
      ev: (f) => {
        const at = loc(f);
        return at.get() === undefined ? e.ev(f) : duplicate(this, type, at, Boolean(e.moved) && !e.isConst, e.line)!;
      },
    };
  }

  /** What `T(...)` or `T{...}` starts with. */
  initial(type: Ty, list: Extract<Expr, { k: 'list' }> | undefined, args: Expr[] | undefined, base: { src: string; line: number }): Ex | undefined {
    const cls = classOf(type);
    if (cls) return build(this, cls, list ? { list } : args ? { args: this.args(args) } : { bare: true }, { ...base, show: () => base.src });
    if (list) return this.fromList(this.spread(list.items), type, base.line, base.src, false, list);
    if (!args) return undefined;
    if (!args.length) return { ...base, type, ev: () => zero(type), show: () => base.src };
    const given = this.args(args);
    if (!given.length) return { ...base, type, ev: () => zero(type), show: () => base.src };
    if (given.length === 1 && !isList(type)) return this.own(this.coerce(given[0], type, base.line), type);
    return this.construct(type, given, { ...base, show: () => base.src });
  }

  condition(e: Ex): Ex {
    if (isClass(e.type)) {
      const made = convertClass(this, e, 'bool', e.line, 'question');
      if (made) return made;
      throw new CppError('type', e.line, t(`\`${e.src}\` is a \`${written(e.type)}\`, not a yes/no question.`, `\`${e.src}\` نوعها \`${written(e.type)}\`، مش سؤال إجابته آه أو لأ.`));
    }
    if (e.type === 'ostream' || e.type === 'text' || e.type === 'std::string' || e.type === 'void' || isList(e.type) || isIter(e.type) || isEnum(e.type) || isRandom(e.type)) {
      throw new CppError('type', e.line, t(
        `\`${e.src}\` is not a yes/no question.`,
        `\`${e.src}\` مش سؤال إجابته آه أو لأ.`,
      ), { fix: t('Use a comparison, like `x > 5`.', 'استخدم مقارنة، زي `x > 5`.') });
    }
    return this.coerce(e, 'bool', e.line);
  }

  /** The stages of a calculation worth showing, or undefined for a plain literal. */
  calc(e: Ex, f: Frame): string[] | undefined {
    if (e.literal || e.type === 'manip' || e.type === 'braces' || e.type === 'ostream' || isList(e.type) || isRandom(e.type) || isClass(e.type) || isFunction(e.type) || this.program.isLibrary) return undefined;
    const filled = e.show(f);
    const stages = filled === e.src ? [e.src] : [e.src, filled];
    const after = this.withAnswers(e, f);
    if (after) this.filled.set(stages, after);
    return stages;
  }

  /** `3 * fact(2)` becomes `3 * 2` once `fact(2)` has answered. Call before evaluating. */
  withAnswers(e: Ex, f: Frame): (() => string) | undefined {
    if (!e.src.includes('(')) return undefined;
    const outer = this.gaps;
    const gaps: ((f: Frame) => string)[] = (this.gaps = []);
    const text = e.show(f);
    this.gaps = outer;
    return gaps.length ? () => text.replace(/\u0001(\d+)\u0001/g, (_, i) => gaps[Number(i)](f)) : undefined;
  }

  finishCalc(stages: string[] | undefined, v: Val, ty: Ty): string[] | undefined {
    if (!stages) return undefined;
    const last = showValue(v, ty);
    const after = this.filled.get(stages)?.();
    if (after && after !== last && after !== stages[stages.length - 1]) stages = [...stages, after];
    return stages[stages.length - 1] === last ? (stages.length > 1 ? stages : undefined) : [...stages, last];
  }

  /* Expressions */

  expr(e: Expr): Ex {
    const base = { src: this.src(e), line: e.line };
    this.atLine = e.line;
    switch (e.k) {
      case 'int': {
        const digits = e.text.replace(/[uUlL']/g, '');
        const isBase = /^0[xXbB]/.test(digits);
        if (/^0\d/.test(digits)) {
          this.warn(e.line, t(
            `\`${e.text}\` starts with 0, so C++ reads it in base 8.`,
            `\`${e.text}\` بيبدأ بصفر، فـ C++ بتقراه بنظام أساسه 8.`,
          ), { fix: t('Remove the leading zero.', 'شيل الصفر اللي في الأول.') });
          if (/[89]/.test(digits)) {
            throw new CppError('syntax', e.line, t(
              `\`${e.text}\` is not a valid number.`,
              `\`${e.text}\` مش رقم سليم.`,
            ), { fix: t('Remove the leading zero.', 'شيل الصفر اللي في الأول.') });
          }
        }
        const v = /^0\d/.test(digits) ? BigInt(`0o${digits.slice(1)}`) : BigInt(digits);
        const suffix = e.text.match(/[uUlL]*$/)![0].toLowerCase();
        const type: Ty = suffix.includes('u')
          ? suffix.includes('l') || !fits(v, 'unsigned int') ? 'unsigned long long' : 'unsigned int'
          : suffix.includes('l') || !fits(v, 'int')
            // Hex and binary numbers may also become unsigned before they grow.
            ? isBase && !suffix && fits(v, 'unsigned int') ? 'unsigned int' : isBase && !fits(v, 'long long') ? 'unsigned long long' : 'long long'
            : 'int';
        return { ...base, type, literal: true, ev: () => v, show: () => base.src };
      }
      case 'float': {
        const v = e.single ? Math.fround(Number(e.text)) : Number(e.text);
        return { ...base, type: e.single ? 'float' : 'double', literal: true, ev: () => v, show: () => base.src };
      }
      case 'str': {
        const v = toBytes(e.value);
        return { ...base, type: 'text', literal: true, ev: () => v, show: () => base.src };
      }
      case 'char': {
        const bytes = toBytes(e.value);
        if (bytes.length > 1) {
          throw new CppError('type', e.line, t(
            `\`${base.src}\` does not fit in one \`char\`.`,
            `\`${base.src}\` أكبر من \`char\` واحد.`,
          ), {
            why: t('A `char` is one byte. Letters outside English need more.', 'الـ `char` بايت واحد، والحروف العربي محتاجة أكتر.'),
            fix: t(`Use text: \`"${e.value}"\``, `استخدم نص: \`"${e.value}"\``),
          });
        }
        const v = BigInt.asIntN(8, BigInt(bytes.charCodeAt(0)));
        return { ...base, type: 'char', literal: true, ev: () => v, show: () => base.src };
      }
      case 'bool': {
        const v = e.value ? 1n : 0n;
        return { ...base, type: 'bool', literal: true, ev: () => v, show: () => base.src };
      }
      case 'group': {
        const inner = this.expr(e.inner);
        return { ...inner, ...base, show: (f) => `(${inner.show(f)})` };
      }
      case 'name':
        return this.nameExpr(e, base);
      case 'null':
        return { ...base, type: 'nullptr', literal: true, ev: () => NULL, show: () => base.src };
      case 'quiet': {
        const outer = this.risky;
        this.risky = false;
        this.peekExpr(e.arg);
        const v = this.risky ? 0n : 1n;
        this.risky = outer;
        return { ...base, type: 'bool', literal: true, ev: () => v, show: () => base.src };
      }
      case 'new':
        return makeNew(this, e, base);
      case 'delete':
        return doDelete(this, e, base);
      case 'sizeof':
        return sizeOf(this, e, base);
      case 'limits':
        return limits(this, e, base);
      case 'ready':
        return e.ex as Ex;
      case 'this':
        return thisExpr(this, base);
      case 'member':
        return this.memberExpr(e, base);
      case 'lambda':
        return makeLambda(this, e, base);
      case 'throw':
        return this.throwExpr(e, base);
      case 'pack':
        throw new CppError('syntax', e.line, t('`...` cannot be used here.', '`...` ماينفعش هنا.'));
      case 'count': {
        const n = BigInt(this.packs.get(e.name) ?? this.binds.get(e.name)?.pack?.length ?? this.packSize({ k: 'name', name: e.name }, e.line));
        return { ...base, type: 'unsigned long long', literal: true, ev: () => n, show: () => String(n) };
      }
      case 'fold':
        return this.fold(e, base);
      case 'requires': {
        const v = this.meets(e) ? 1n : 0n;
        return { ...base, type: 'bool', literal: true, ev: () => v, show: () => base.src };
      }
      case 'comma': {
        const all = e.items.map((x) => this.expr(x));
        const last = all[all.length - 1];
        return { ...last, ...base, loc: last.loc && ((f) => (all.slice(0, -1).forEach((x) => x.ev(f)), last.loc!(f))), into: undefined, ev: (f) => (all.slice(0, -1).forEach((x) => x.ev(f)), last.ev(f)) };
      }
      case 'unary':
        return this.unary(e, base);
      case 'step':
        return this.doing(this.stepExpr(e, base));
      case 'binary':
        return this.binary(e, base);
      case 'assign':
        return this.doing(this.assign(e, base));
      case 'cond': {
        const test = this.expr(e.test);
        if (test.type === 'ostream') throw this.needParens(e.line);
        const cond = this.condition(test);
        let yes = decay(this.expr(e.yes));
        let no = decay(this.expr(e.no));
        if (e.yes.k === 'throw' || e.no.k === 'throw') {
          const real = e.yes.k === 'throw' ? no : yes;
          return { ...real, ...base, loc: undefined, into: undefined, ev: (f) => (cond.ev(f) ? yes.ev(f) : no.ev(f)), show: () => base.src };
        }
        if (yes.fns?.length === 1 && no.fns?.length === 1) {
          yes = functionValue(this, yes, yes.fns[0], e.line);
          no = functionValue(this, no, no.fns[0], e.line);
        }
        const type: Ty = yes.type === 'nullptr' ? no.type : isNumber(yes.type) && isNumber(no.type)
          ? yes.type === no.type ? yes.type : commonType(yes.type, no.type)
          : isText(yes.type) && isText(no.type)
            ? yes.type === no.type ? yes.type : 'std::string'
            : yes.type;
        yes = this.coerce(yes, type, e.line);
        no = this.coerce(no, type, e.line);
        const same = yes.loc && no.loc && yes.type === no.type;
        if (!same && cares(type)) [yes, no] = [this.own(yes, type), this.own(no, type)];
        return {
          ...base,
          type,
          loc: same ? (f) => (cond.ev(f) ? yes.loc!(f) : no.loc!(f)) : undefined,
          isConst: yes.isConst || no.isConst,
          ev: (f) => (cond.ev(f) ? yes.ev(f) : no.ev(f)),
          show: (f) => `${test.show(f)} ? ${yes.show(f)} : ${no.show(f)}`,
        };
      }
      case 'cast': {
        const full = this.fullOf(e.type, e.line, true);
        const to = full.type;
        const arg = this.expr(e.arg);
        const cast = this.castObject(e, full, arg, base);
        if (cast) return cast;
        if (!(isNumber(arg.type) || isEnum(arg.type)) || !(isNumber(to) || isEnum(to))) return { ...this.coerce(arg, to, e.line), ...base, loc: undefined };
        return {
          ...base,
          type: to,
          ev: (f) => convert(arg.ev(f), to),
          show: (f) => {
            const v = this.peekValue(arg, f);
            return v === undefined ? base.src : showValue(convert(v, to), to);
          },
        };
      }
      case 'call':
        return this.call(e, base);
      case 'method':
        return this.method(e, base);
      case 'list':
        return { ...base, type: 'braces', items: e.items, ev: () => 0n, show: () => base.src, build: (to, line) => this.fromList(this.spread(e.items), to, line, base.src, false, e) };
      case 'make':
        if (!e.type.args && !e.type.item && !this.instance(e.type.name) && (this.recipeNamed(e.type.name) || e.type.name === 'vector')) {
          const args = this.args(e.list?.items ?? e.args);
          const type = this.guessType(e.type.name, args, e.line);
          const items = keepLambdas(e.list?.items ?? e.args, args);
          if (type) return this.initial(type, e.list && { ...e.list, items }, e.list ? undefined : items, base)!;
        }
        if (this.enums.has(e.type.name)) {
          const [arg] = e.list?.items ?? e.args;
          return this.expr({ ...e, k: 'cast', arg: arg ?? { k: 'int', text: '0', line: e.line, start: e.start, end: e.end } });
        }
        if (isRandom(this.typeOf(e.type, e.line))) {
          return this.dice(this.typeOf(e.type, e.line), (e.list?.items ?? e.args).map((a) => this.expr(a)), { ...base, show: () => base.src });
        }
        {
          const items = e.list?.items ?? e.args;
          const turned = items.length === 1 ? this.onPurpose(this.lookAhead(items[0]), items[0], this.typeOf(e.type, e.line), e.line) : undefined;
          if (turned) return { ...turned, ...base, show: () => base.src };
        }
        return { ...this.initial(this.typeOf(e.type, e.line), e.list, e.list ? undefined : e.args, base)!, ...base, show: () => base.src };
      case 'index': {
        const object = this.expr(e.object);
        if (isClass(object.type)) {
          const found = findIn(classOf(object.type)!, 'operator[]');
          if (!found?.fns) throw noOperator('[]', object, undefined, e.line)!;
          return callFound(this, e, settle(this, object), found.fns, 'operator[]', this.args([e.index]), { ...base, show: () => base.src });
        }
        if (isIter(object.type)) return this.expr({ k: 'unary', op: '*', arg: { k: 'binary', op: '+', left: ready(object), right: e.index, line: e.line, start: e.start, end: e.end }, line: e.line, start: e.start, end: e.end });
        if (isList(object.type)) return this.item(object, this.coerce(this.expr(e.index), 'long long', e.line), base);
        if (isPtr(object.type)) return pointerItem(this, object, this.coerce(this.expr(e.index), 'long long', e.line), base);
        if (isBits(object.type)) return bitAt(this, object, this.expr(e.index), { ...base, show: () => base.src });
        if (object.type !== 'std::string' && object.type !== 'text') {
          throw new CppError('type', e.line, t(
            `\`${object.src}\` has no numbered positions, so \`[ ]\` cannot be used on it.`,
            `\`${object.src}\` ملهاش أماكن مترقمة، فماينفعش معاها \`[ ]\`.`,
          ));
        }
        const index = this.coerce(this.expr(e.index), 'long long', e.line);
        const place = (f: Frame): Loc => this.charAt(object, Number(index.ev(f)), f, e.line);
        return {
          ...base,
          type: 'char',
          isConst: object.isConst || !object.loc || object.type === 'text',
          loc: object.loc && object.type !== 'text' ? place : undefined,
          ev: (f) => place(f).get()!,
          show: (f) => `${object.name ? object.src : object.show(f)}[${index.show(f)}]`,
        };
      }
    }
  }

  /** A side-effect-free look at a simple value, used only for narration. */
  peekValue(e: Ex, f: Frame): Val | undefined {
    if (e.literal) return e.ev(f);
    if (e.name && e.loc) return e.loc(f).get();
    return undefined;
  }

  charAt(object: Ex, i: number, f: Frame, line: number): Loc {
    const home = object.loc?.(f);
    const s = (home ? home.get() : object.ev(f)) as string;
    if (!s.length) {
      throw new CppError('runtime', line, t(
        `\`${object.src}\` is empty, so it has no characters to pick.`,
        `\`${object.src}\` فاضية، فمفيهاش حروف تختار منها.`,
      ), { fix: t(`Check first: \`if (!${object.src}.empty())\``, `اتأكد الأول: \`if (!${object.src}.empty())\``) });
    }
    if (i < 0 || i >= s.length) {
      throw new CppError('runtime', line, t(
        `Position ${i} does not exist in \`${object.src}\`. It has ${s.length} character(s).`,
        `مفيش مكان رقمه ${i} في \`${object.src}\`. طولها ${s.length}.`,
      ), {
        why: t(
          'Counting starts at 0, so the last position is the length minus 1. Real C++ would not warn you; it would read random memory.',
          'العد بيبدأ من 0، فآخر مكان هو الطول ناقص 1. C++ الحقيقي مش هينبهك، هيقرا حاجة عشوائية من الذاكرة.',
        ),
      });
    }
    if (home) this.rt.use(home, i);
    return {
      label: `${labelOf(object, home)}[${i}]`,
      get: () => BigInt.asIntN(8, BigInt((home ? (home.get() as string) : s).charCodeAt(i))),
      set: (v) => {
        const cur = home!.get() as string;
        home!.set(cur.slice(0, i) + String.fromCharCode(Number(BigInt.asUintN(8, v as bigint))) + cur.slice(i + 1));
      },
    };
  }

  needParens(line: number) {
    return new CppError('type', line, t(
      '`<<` runs before this comparison, so C++ reads the line the wrong way.',
      '`<<` بتتنفذ قبل المقارنة دي، فـ C++ بتفهم السطر غلط.',
    ), {
      why: t(
        'It prints the first part, then tries to compare the screen itself with the rest.',
        'بتطبع الجزء الأول، وبعدين تحاول تقارن الشاشة نفسها بالباقي.',
      ),
      fix: t('Put the whole question in brackets: `std::cout << (a > b);`', 'حط السؤال كله بين قوسين: `std::cout << (a > b);`'),
    });
  }

  nameExpr(e: Extract<Expr, { k: 'name' }>, base: { src: string; line: number }): Ex {
    if (e.of) {
      const trait = this.trait(e.of.name, e.of.args ?? [], e.name, base);
      if (trait) return trait;
      const type = this.typeOf(e.of, e.line);
      const cls = classOf(type);
      const known = isEnum(type) ? this.library?.enums.get(type.slice(5))?.values.get(e.name) : undefined;
      if (known !== undefined) return { ...base, type, literal: true, ev: () => known, show: () => base.src };
      if (!cls) throw new CppError('type', e.line, t(`\`${written(type)}\` has no \`${e.name}\`.`, `\`${written(type)}\` مفيهاش \`${e.name}\`.`));
      return this.inClass(cls, e.name, base);
    }
    if (e.name === 'nullopt' && this.library && (e.std || this.program.usingStd)) {
      this.libraryNeeds('nullopt', e.line);
      const cls = CLASSES.get('std::nullopt_t') as ClassInfo;
      return { ...base, type: tyOf(cls), moved: true, ev: () => new Obj(cls), show: () => base.src };
    }
    if (!e.std) {
      if (this.packs.has(e.name)) {
        if (this.packAt === undefined) {
          throw new CppError('type', e.line, t(`\`${e.name}\` is several values, so it needs a \`...\` after it.`, `\`${e.name}\` أكتر من قيمة، فمحتاجة \`...\` بعدها.`));
        }
        e = { ...e, name: `${e.name}#${this.packAt}` };
      }
      const given = this.binds.get(e.name);
      const bound = given?.pack ? given.pack[this.packAt ?? -1] : given;
      if (bound?.value !== undefined) {
        const { value } = bound;
        const type: Ty = bound.kind ?? (typeof value === 'number' ? 'double' : 'int');
        return { ...base, type, literal: true, ev: () => value, show: () => showValue(value, type) };
      }
      const v = this.find(e.name);
      if (v && (v.slot === -1 || (this.fixing && (v.fixed ?? v.known) !== undefined))) {
        const value = (v.fixed ?? v.known)!;
        const cell = new Cell(e.name, v.type, true, value);
        return { ...base, type: v.type, isConst: true, name: e.name, loc: () => cell, ev: () => value, show: () => showValue(value, v.type) };
      }
      if (v) {
        if (this.fixing && v.slot >= GLOBAL_SLOTS) throw new NotFixed();
        const loc = (f: Frame) => f.slots[v.slot] ?? this.globals.slots[v.slot] ?? this.fixedLoc(v, e.name);
        return {
          ...base,
          type: v.type,
          isConst: v.isConst,
          name: e.name,
          loc,
          ev: (f) => {
            const at = loc(f);
            if (at instanceof Cell && at.gone) throw this.danglingRef(e.name, at, e.line);
            const value = at.get();
            if (value === undefined) {
              throw new CppError('runtime', e.line, t(
                `\`${e.name}\` was never given a value.`,
                `\`${e.name}\` لسه ماخدتش أي قيمة.`,
              ), {
                why: t(
                  'Its box holds whatever was left in memory. Real C++ would not stop here: it would use that random leftover.',
                  'الصندوق فيه أي حاجة كانت متسابة في الذاكرة. C++ الحقيقي مش هيوقفك هنا، هيستخدم الرقم العشوائي ده.',
                ),
                fix: t(
                  `Give it a starting value on line ${v.line}, like \`= 0\`.`,
                  `إديها قيمة من البداية في سطر ${v.line}، زي \`= 0\`.`,
                ),
              });
            }
            return value;
          },
          show: (f) => (isList(v.type) || isRandom(v.type) || isClass(v.type) || isFunction(v.type) || v.type === 'ostream' ? e.name : showValue(loc(f).get(), v.type)),
        };
      }
      const found = this.memberHere(e.name);
      if (found) return this.memberName(found, e.name, base);
    }

    const ready = e.targs ? undefined : this.libraryVar(e);
    if (ready) return { ...ready, ...base };
    const own = e.std ? [] : this.named(e.name);
    const fns = own.length ? own : this.libraryNamed(e);
    if (e.targs) {
      const full = this.meanings(e.name).flat();
      if ([this, this.library].some((c) => c && full.concat(`std::${e.name}`).some((x) => c.conceptsHere.has(x)))) {
        const name = full.some((x) => this.conceptsHere.has(x) || this.library?.conceptsHere.has(x)) ? e.name : `std::${e.name}`;
        const v = this.concept(name, readArgs(this, e.targs, e.line)) ? 1n : 0n;
        return { ...base, type: 'bool', literal: true, ev: () => v, show: () => base.src };
      }
      const trait = this.trait(e.name, e.targs, 'value', base);
      if (trait) return trait;
      const targs = readArgs(this, e.targs, e.line);
      if (fns.length) return { ...base, type: 'function', name: own.length ? e.name : `std::${e.name}`, fns, targs, ev: () => 0n, show: () => e.name };
      if (STD_NAMES.includes(e.name)) return { ...this.stdName(e.name, base), targs };
    }
    if (!e.std && e.name.includes('::')) {
      const cut = e.name.lastIndexOf('::');
      const cls = this.classNamed(e.name.slice(0, cut));
      if (cls && !this.enumNamed(e.name.slice(0, cut))) return this.inClass(cls, e.name.slice(cut + 2), base);
    }
    if (!e.std && e.name.includes('::')) {
      const at = e.name.lastIndexOf('::');
      const type = this.enumNamed(e.name.slice(0, at));
      if (type) return this.enumValue(type, e.name.slice(at + 2), base);
    }

    if (STD_NAMES.includes(e.name) && !own.length) {
      if (!e.std && !this.program.usingStd && !this.program.stdNames.has(e.name)) {
        throw new CppError('type', e.line, t(
          `\`${e.name}\` needs \`std::\` in front of it.`,
          `\`${e.name}\` لازم قبلها \`std::\`.`,
        ), {
          why: t(
            '`std` is the name of the standard library. `std::` means "the one from the standard library".',
            '`std` ده اسم المكتبة الأساسية، و`std::` يعني "اللي جوه المكتبة الأساسية".',
          ),
          fix: t(`Write \`std::${e.name}\``, `اكتب \`std::${e.name}\``),
        });
      }
      return { ...this.stdName(e.name, base), fns: fns.length ? fns : undefined };
    }

    if (fns.length) {
      if (!own.length) this.libraryNeeds(e.name, base.line);
      return { ...base, type: 'function', name: own.length ? e.name : `std::${e.name}`, fns, ev: () => 0n, show: () => e.name };
    }
    if (!e.std && e.name in CLIMITS && this.has('climits')) {
      const [type, v] = CLIMITS[e.name];
      return { ...base, type, ev: () => v, show: () => e.name };
    }

    const laterLine = this.later.get(e.name);
    if (!e.std && laterLine !== undefined) {
      throw new CppError('type', e.line, t(
        `\`${e.name}\` is used here, but it is only written further down, on line ${laterLine}.`,
        `\`${e.name}\` مستخدمة هنا، بس هي مكتوبة تحت في سطر ${laterLine}.`,
      ), {
        why: t('C++ reads the file from top to bottom.', 'C++ بتقرا الملف من فوق لتحت.'),
        fix: t(
          'Move the function above `main`, or write its first line there with a `;`.',
          'انقل الدالة فوق `main`، أو اكتب أول سطر منها هناك وبعده `;`.',
        ),
      });
    }

    const goneLine = this.locals.get(e.name);
    if (!e.std && goneLine !== undefined) {
      throw new CppError('type', e.line, t(
        `\`${e.name}\` does not exist here.`,
        `\`${e.name}\` مش موجودة هنا.`,
      ), {
        why: t(
          `The one created on line ${goneLine} lives only inside its own \`{ }\`.`,
          `اللي اتعملت في سطر ${goneLine} عايشة جوه الـ \`{ }\` بتاعتها بس.`,
        ),
        fix: t(
          'Create it before those `{ }`. If it is inside a function, `return` its value.',
          'اعملها قبل الـ `{ }` دي. ولو هي جوه دالة، رجّع قيمتها بـ `return`.',
        ),
      });
    }

    const brought = e.std ? undefined : this.lost(e, base);
    if (brought) return brought;
    const known = e.std ? STD_NAMES : [...this.scopes.flatMap((s) => [...s.keys()]), ...this.fns.keys(), ...STD_NAMES.slice(0, 3)];
    const guess = closest(e.name, known);
    const shown = guess && STD_NAMES.includes(guess) && !this.find(guess) ? `std::${guess}` : guess;
    throw new CppError('type', e.line, t(
      `C++ does not know any \`${base.src}\`.`,
      `C++ مش عارفة حاجة اسمها \`${base.src}\`.`,
    ), {
      why: guess
        ? guess.toLowerCase() === e.name.toLowerCase()
          ? t('Capital and small letters are different in C++.', 'الحرف الكبير غير الحرف الصغير في C++.')
          : undefined
        : t(
            'If it is a variable, it must be created before this line. If it is text, it needs quotes.',
            'لو ده متغير، لازم تعمله قبل السطر ده. لو ده نص، لازم علامات تنصيص.',
          ),
      fix: shown
        ? t(`Did you mean \`${shown}\`?`, `قصدك \`${shown}\`؟`)
        : t(`Text looks like this: \`"${e.name}"\``, `النص بيتكتب كده: \`"${e.name}"\``),
    });
  }

  /** The library's own functions, when this name can mean one of them. */
  /** Something with a fixed value that the library brings along: `std::views::filter`, `std::chrono::March`. */
  libraryVar(e: Extract<Expr, { k: 'name' }>): Ex | undefined {
    if (!this.library) return undefined;
    const names = e.std ? [`std::${e.name}`] : [...this.meanings(e.name).flat().filter((x) => x.startsWith('std::')), ...(this.program.usingStd ? [`std::${e.name}`] : [])];
    const full = names.find((x) => this.library!.scopes[0].get(x)?.fixed !== undefined);
    if (!full) return undefined;
    const { type, fixed } = this.library.scopes[0].get(full)!;
    this.needs(this.library.headers.get(full) ?? '', full, e.line);
    const cell = new Cell(full, type, true, fixed);
    return { src: full, line: e.line, type, isConst: true, name: full, loc: () => cell, ev: () => fixed!, show: () => full };
  }

  libraryNamed(e: Extract<Expr, { k: 'name' }>): FnInfo[] {
    // The library's own classes look in the library itself.
    if (this.program.isLibrary) return e.std ? this.fns.get(`std::${e.name}`) ?? [] : [];
    if (!this.library || (!e.std && !this.program.usingStd && !this.program.stdNames.has(e.name))) return [];
    return this.library.fns.get(`std::${e.name}`) ?? [];
  }

  libraryNeeds(name: string, line: number) {
    const header = this.library?.headers.get(`std::${name}`);
    if (header) this.needs(header, `std::${name}`, line);
  }

  /** A name that belongs to the class of the current function. */
  memberName(found: Found, name: string, base: { src: string; line: number }): Ex {
    if (found.fixed) return this.staticVar(found.fixed, name, base);
    const here = this.here(base.line);
    if (found.fns) return { ...base, type: 'function', name, fns: found.fns, self: here, ev: () => 0n, show: () => base.src };
    if (here.type === 'void') {
      throw new CppError('type', base.line, t(`\`${name}\` belongs to one object, but a \`static\` function has no object.`, `\`${name}\` بتاعة object معين، بس الدالة الـ \`static\` ملهاش object.`), {
        fix: t('Pass the object as a parameter, or drop the `static`.', 'ابعت الـ object كـ parameter، أو شيل `static`.'),
      });
    }
    return use(this, here, { ...found, access: 'public' }, name, base);
  }

  memberExpr(e: Extract<Expr, { k: 'member' }>, base: { src: string; line: number }): Ex {
    const object = this.expr(e.object);
    return member(this, object, e.name, base);
  }

  /** `(args + ...)` */
  fold(e: Extract<Expr, { k: 'fold' }>, base: { src: string; line: number }): Ex {
    // In `(args + ... + 0)` the pack comes first.
    if (e.init && !this.hasPack(e.pack, e.line) && this.hasPack(e.init, e.line)) return this.fold({ ...e, pack: e.init, init: e.pack, left: false }, base);
    const parts = this.eachPack(e.pack, () => ready(this.expr(e.pack)));
    if (e.init) parts[e.left ? 'unshift' : 'push'](ready(this.expr(e.init)));
    if (!parts.length) {
      const v = { '&&': 1n, '||': 0n }[e.op];
      if (v === undefined && e.op !== ',') throw new CppError('type', e.line, t(`There is nothing to put \`${e.op}\` between here.`, `مفيش حاجة نحط بينها \`${e.op}\` هنا.`));
      return { ...base, type: v === undefined ? 'void' : 'bool', ev: () => v ?? 0n, show: () => base.src };
    }
    const at = { line: e.line, start: e.start, end: e.end };
    if (e.op === ',') return this.expr({ k: 'comma', items: parts, ...at });
    const join = (a: Expr, b: Expr): Expr => ({ k: 'binary', op: e.op, left: a, right: b, ...at });
    return { ...this.expr(e.left ? parts.reduce(join) : parts.reduceRight((b, a) => join(a, b))), ...base };
  }

  /** Casts that have to do with classes. */
  /** `std::string(view)`, `unsigned(month)`: an object that lets itself be turned into something plain, when asked by name. */
  lookAhead(e: Expr): Ex | undefined {
    return e.k === 'pack' ? undefined : this.peekExpr(e);
  }

  onPurpose(x: Ex | undefined, arg: Expr, to: Ty, line: number): Ex | undefined {
    if (!x || !isClass(x.type) || !(isNumber(to) || to === 'std::string')) return undefined;
    return convertClass(this, this.expr(arg), to, line, 'asked');
  }

  castObject(e: Extract<Expr, { k: 'cast' }>, full: Full, arg: Ex, base: { src: string; line: number }): Ex | undefined {
    const { line } = e;
    const to = full.type;
    const show = () => base.src;
    if (to === 'void') return { ...base, type: 'void', ev: (f) => (arg.ev(f), 0n), show };
    if (e.how === 'const') return { ...arg, ...base, type: isPtr(to) ? to : arg.type, isConst: false, show };
    const [from, want] = isPtr(to) ? [isPtr(arg.type) ? classOf(pointee(arg.type).type) : undefined, classOf(pointee(to).type)] : [classOf(arg.type), classOf(to)];
    if (e.how === 'dynamic') {
      if (!from || !want || !(isPtr(to) || full.isRef)) {
        throw new CppError('type', line, t('`dynamic_cast` works on pointers and references to classes.', '`dynamic_cast` بتشتغل على pointers و references لـ classes.'));
      }
      if (![...from.table.values()].some((x) => x.isVirtual)) {
        throw new CppError('type', line, t(`\`${written(from.name)}\` has nothing \`virtual\`, so its objects do not know what they really are.`, `\`${written(from.name)}\` مفيهاش أي حاجة \`virtual\`، فالـ objects بتاعتها ماتعرفش هي إيه في الحقيقة.`), {
          fix: t(`Give it a virtual destructor: \`virtual ~${written(from.name)}() = default;\``, `اديها virtual destructor: \`virtual ~${written(from.name)}() = default;\``),
        });
      }
      const fits = (v: Val | undefined) => v instanceof Obj && isKindOf(v.cls as ClassInfo, want);
      if (isPtr(to)) {
        return { ...base, type: to, show, ev: (f) => {
          const p = arg.ev(f) as Ptr;
          return p.place && fits(follow(this, p, arg.src, line).get()) ? p : NULL;
        } };
      }
      const { loc } = arg;
      if (!loc) return undefined;
      const check = (f: Frame) => {
        const at = loc(f);
        if (!fits(at.get())) throw this.raise('bad_cast', 'std::bad_cast', new CppError('runtime', line, t(`\`${arg.src}\` is not really a \`${written(to)}\`.`, `\`${arg.src}\` مش \`${written(to)}\` في الحقيقة.`)));
        return at;
      };
      return { ...base, type: to, isConst: full.isConst, loc: check, ev: (f) => check(f).get()!, show };
    }
    if (full.isRef && arg.loc && (arg.type === to || (from && want && (isKindOf(from, want) || isKindOf(want, from))))) {
      return { ...arg, ...base, type: to, isConst: full.isConst || (arg.isConst && !full.isMove), moved: full.isMove || undefined, show };
    }
    if (isPtr(to) && from && want && isKindOf(want, from)) return { ...arg, ...base, type: to, loc: undefined, show };
    if (want && !isPtr(to)) return { ...build(this, want, { args: [arg] }, { ...base, show }), ...base, show };
    if (from && !isPtr(to)) {
      const made = convertClass(this, arg, to, line, 'asked');
      if (made) return { ...made, ...base, show };
    }
    return undefined;
  }

  /** `std::is_same_v<T, int>`, `std::is_integral<T>::value` */
  trait(full: string, args: TArg[], what: string, base: { src: string; line: number }): Ex | undefined {
    const name = full.replace(/^std::/, '').replace(/_v$/, '');
    if (what !== 'value' || !TRAITS.includes(name)) return undefined;
    const given = readArgs(this, args, base.line);
    const [a, b] = given;
    const ty = a?.type;
    if (!ty) return undefined;
    const cls = classOf(ty);
    if (name === 'tuple_size') {
      const n = BigInt(isList(ty) ? fixedSize(ty)! : cls?.args?.length ?? 0);
      return { ...base, type: 'unsigned long long', literal: true, ev: () => n, show: () => String(n) };
    }
    const probe = (moved: boolean): Ex => ({ src: 'x', line: base.line, type: ty, isConst: !moved, moved: moved || undefined, loc: () => this.screenLoc, ev: () => 0n, show: () => 'x' });
    const can = (way: 'copy' | 'move') => this.tries(() => canCopy(this, ty, probe(way === 'move'), base.line));
    const quietMove = () => {
      const how = cls && special(this, cls, 'move');
      return typeof how !== 'object' || !('params' in how) || Boolean(how.isNoexcept);
    };
    const same = () => a.type === b.type && Boolean(a.isRef) === Boolean(b.isRef) && Boolean(a.isConst) === Boolean(b.isConst);
    const table: Record<string, () => boolean> = {
      is_same: same,
      is_integral: () => isInt(ty),
      is_floating_point: () => isFloat(ty),
      is_arithmetic: () => isNumber(ty),
      is_signed: () => isNumber(ty) && !/^(unsigned|bool)/.test(ty),
      is_unsigned: () => /^(unsigned|bool)/.test(ty),
      is_pointer: () => isPtr(ty) || isFnPtr(ty),
      is_class: () => isClass(ty) || isVector(ty) || ty === 'std::string',
      is_enum: () => isEnum(ty),
      is_const: () => Boolean(a.isConst),
      is_reference: () => Boolean(a.isRef),
      is_lvalue_reference: () => Boolean(a.isRef),
      is_base_of: () => Boolean(cls && b.type && classOf(b.type) && isKindOf(classOf(b.type)!, cls)),
      is_convertible: () => this.fit({ ...probe(false), loc: undefined, isConst: undefined }, { name: '', type: b.type!, isRef: false, isConst: false }) !== undefined,
      is_copy_constructible: () => can('copy'),
      is_move_constructible: () => can('move'),
      is_nothrow_move_constructible: () => can('move') && quietMove(),
      is_default_constructible: () => !cls || this.tries(() => build(this, cls, {}, { src: '', line: base.line, show: () => '' })),
      is_abstract: () => Boolean(cls && [...cls.table.values()].some((x) => x.isPure)),
      is_polymorphic: () => Boolean(cls && cls.table.size),
      is_empty: () => Boolean(cls && !cls.all.length && !cls.table.size),
      is_final: () => Boolean(cls?.decl.isFinal),
      is_constructible: () => (cls ? this.tries(() => build(this, cls, { args: given.slice(1).map((x) => ({ ...probe(true), type: x.type!, isConst: x.isConst, moved: !x.isRef || undefined })) }, { src: '', line: base.line, show: () => '' })) : given.length === 1 || this.fit({ ...probe(false), type: b.type!, loc: undefined }, { name: '', type: ty, isRef: false, isConst: false }) !== undefined),
      is_copy_assignable: () => (cls ? Boolean(special(this, cls, 'copyAssign')) : true),
      is_move_assignable: () => (cls ? Boolean(special(this, cls, 'moveAssign') || special(this, cls, 'copyAssign')) : true),
      is_array: () => isList(ty) && !isVector(ty) && !ty.startsWith('std::'),
      __is_row: () => ty.endsWith('[]'),
      is_void: () => String(ty) === 'void',
    };
    if (!table[name]) return undefined;
    this.needs('type_traits', full, base.line);
    const v = table[name]() ? 1n : 0n;
    return { ...base, type: 'bool', literal: true, ev: () => v, show: () => base.src };
  }

  danglingRef(name: string, at: Cell, line: number) {
    return new CppError('runtime', line, t(
      `\`${name}\` is another name for \`${at.name}\`, which no longer exists.`,
      `\`${name}\` اسم تاني لـ \`${at.name}\`، ودي مبقتش موجودة.`,
    ), {
      why: t('This is a dangling reference. Real C++ would read whatever is in that memory now.', 'ده اسمه dangling reference. C++ الحقيقي هيقرا أي حاجة موجودة في الذاكرة دي دلوقتي.'),
      fix: t('Return the value itself, not a reference to a local variable.', 'رجّع القيمة نفسها، مش reference لمتغير جوه الدالة.'),
    });
  }

  /** Better answers for a name that exists, only not here. */
  lost(e: Extract<Expr, { k: 'name' }>, base: { src: string; line: number }): Ex | undefined {
    const { name } = e;
    const short = name.slice(name.lastIndexOf(':') + 1);
    const type = this.enumNamed(name);
    if (type) {
      const first = [...this.enums.get(type)!.values.keys()][0];
      throw new CppError('type', e.line, t(`\`${name}\` is a type, not a value.`, `\`${name}\` نوع، مش قيمة.`), {
        fix: first ? t(`Pick one of its names, like \`${name}::${first}\`.`, `اختار اسم من أسماءها، زي \`${name}::${first}\`.`) : undefined,
      });
    }
    for (const [full, info] of this.enums) {
      if (!name.includes('::') && info.values.has(name)) {
        // `using enum Color;`
        if (this.usings.some((u) => u.alias === undefined && u.from === full)) return this.enumValue(full, name, base);
        throw new CppError('type', e.line, t(`\`${name}\` lives inside \`${full}\`.`, `\`${name}\` عايشة جوه \`${full}\`.`), {
          why: t('The names of an `enum class` stay inside it, so two of them can use the same word.', 'أسماء الـ `enum class` بتفضل جواها، عشان اتنين منها يقدروا يستخدموا نفس الكلمة.'),
          fix: t(`Write \`${full}::${name}\``, `اكتب \`${full}::${name}\``),
        });
      }
    }
    const full = [...this.fns.keys(), ...this.scopes[0].keys()].find((x) => x !== name && x.endsWith(`::${short}`));
    if (full) {
      const home = full.slice(0, full.lastIndexOf('::'));
      throw new CppError('type', e.line, t(`There is no \`${name}\` here, but there is a \`${full}\`.`, `مفيش \`${name}\` هنا، بس فيه \`${full}\`.`), {
        why: t(`It lives in the namespace \`${home}\`.`, `هي عايشة في الـ namespace اللي اسمها \`${home}\`.`),
        fix: t(`Write \`${full}\``, `اكتب \`${full}\``),
      });
    }
    const away = this.elsewhere(name);
    if (away) {
      const here = this.program.file;
      throw new CppError('type', e.line, t(
        `\`${here}\` does not know any \`${base.src}\`.`,
        `\`${here}\` مش عارف حاجة اسمها \`${base.src}\`.`,
      ), {
        why: t(
          `It is written in \`${away.file}\`, but the compiler reads each \`.cpp\` file alone and never looks in the others.`,
          `هي مكتوبة في \`${away.file}\`، بس الـ compiler بيقرا كل ملف \`.cpp\` لوحده، ومش بيبص على الباقي.`,
        ),
        fix: away.header
          ? t(`Include its header: \`#include "${away.header}"\``, `هات الـ header بتاعها: \`#include "${away.header}"\``)
          : t('Put its first line, ending with `;`, in a header and include that.', 'حط أول سطر منها، وفي آخره `;`، جوه header واعمله include.'),
      });
    }
  }

  enumValue(type: string, name: string, base: { src: string; line: number }): Ex {
    const { values } = this.enums.get(type)!;
    const v = values.get(name);
    if (v === undefined) {
      const guess = closest(name, values.keys());
      const all = [...values.keys()].map((x) => `\`${x}\``).join(', ');
      throw new CppError('type', base.line, t(`\`${type}\` has no \`${name}\`.`, `\`${type}\` مفيهاش \`${name}\`.`), {
        fix: guess ? t(`Did you mean \`${type}::${guess}\`?`, `قصدك \`${type}::${guess}\`؟`) : t(`It has: ${all}`, `اللي فيها: ${all}`),
      });
    }
    return { ...base, type: `enum ${type}`, literal: true, ev: () => v, show: () => base.src };
  }

  enumDecl(e: EnumDecl) {
    const values = new Map<string, bigint>();
    let next = 0n;
    for (const { name, value, line } of e.values) {
      if (value) {
        const v = this.known(value);
        if (v === undefined) {
          throw new CppError('type', line, t(`The value of \`${name}\` has to be a fixed whole number.`, `قيمة \`${name}\` لازم تبقى رقم صحيح ثابت.`));
        }
        next = v;
      }
      if (values.has(name)) throw new CppError('type', line, t(`\`${name}\` is in the list twice.`, `\`${name}\` مكتوبة مرتين في القايمة.`));
      values.set(name, next++);
    }
    const old = this.enums.get(e.name);
    if (old) {
      throw this.twice(e.name, e.line, old.line);
    }
    this.enums.set(e.name, { values, line: e.line });
    const names = new Map<bigint, string>();
    for (const [name, v] of values) if (!names.has(v)) names.set(v, name);
    ENUMS.set(e.name, names);
  }

  /** The same thing written twice in one file, usually because a header was pasted in twice. */
  twice(name: string, line: number, old: number) {
    const pasted = line === old;
    return new CppError('type', line, t(
      pasted ? `\`${name}\` was pasted in twice.` : `There is already a \`${name}\`, on line ${old}.`,
      pasted ? `\`${name}\` اتلزقت مرتين.` : `فيه \`${name}\` قبل كده، في سطر ${old}.`,
    ), pasted
      ? {
          why: t('This header was included twice in the same `.cpp` file, maybe through another header.', 'الـ header ده اتعمله include مرتين في نفس ملف الـ `.cpp`، يمكن عن طريق header تاني.'),
          fix: t('Put `#pragma once` on its first line.', 'حط `#pragma once` في أول سطر فيه.'),
        }
      : { fix: t('Give one of them another name.', 'غيّر اسم واحد منهم.') });
  }

  /** A random number generator, or a way to use one. */
  dice(type: Ty, args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    const { line } = base;
    if (args.length === 1 && args[0].type === type) return { ...args[0], ...base, loc: undefined };
    if (type === 'std::random_device') {
      this.arity(type, args.length, 0, line);
      return { ...base, type, ev: () => new Surprise() };
    }
    if (type === 'std::mt19937') {
      if (args.length > 1) this.arity(type, args.length, 1, line);
      if (args[0]?.type === 'std::random_device') {
        throw new CppError('type', line, t(`\`${args[0].src}\` is the device, not a number from it.`, `\`${args[0].src}\` هي الجهاز نفسه، مش رقم منه.`), {
          fix: t(`Ask it for a number: \`${args[0].src}()\``, `اطلب منها رقم: \`${args[0].src}()\``),
        });
      }
      const seed = args[0] && this.coerce(args[0], 'unsigned int', line, 'pass');
      return { ...base, type, ev: (f) => new Mt19937(seed ? (seed.ev(f) as bigint) : 5489n) };
    }
    if (args.length > 2) this.arity(type, args.length, 2, line);
    const item = itemType(type);
    const [a, b] = args.map((x) => this.coerce(x, item, line, 'pass'));
    return {
      ...base,
      type,
      ev: (f) => {
        const from = a ? (a.ev(f) as bigint | number) : isFloat(item) ? 0 : 0n;
        const to = b ? (b.ev(f) as bigint | number) : isFloat(item) ? 1 : 2n ** 31n - 1n;
        if (from > to) {
          throw new CppError('runtime', line, t(`There is nothing from ${from} to ${to}.`, `مفيش حاجة من ${from} لـ ${to}.`), {
            fix: t('Write the smaller number first.', 'اكتب الرقم الأصغر الأول.'),
          });
        }
        return new Dist(from, to);
      },
    };
  }

  /** `gen()`, `device()` or `die(gen)`. */
  roll(what: Ex, args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    const { line } = base;
    if (!isDist(what.type)) {
      this.arity(what.src, args.length, 0, line);
      return { ...base, type: 'unsigned int', ev: (f) => ((what.loc?.(f).get() ?? what.ev(f)) as Source).next() };
    }
    if (args.length !== 1 || !(args[0].type === 'std::mt19937' || args[0].type === 'std::random_device')) {
      throw new CppError('type', line, t(`\`${what.src}\` needs a generator to take its randomness from.`, `\`${what.src}\` محتاجة مولّد تاخد منه العشوائية.`), {
        why: t('It only knows which numbers you want. The generator makes them.', 'هي عارفة إنت عايز أنهي أرقام بس. المولّد هو اللي بيعملها.'),
        fix: t(`Like this: \`${what.src}(gen)\``, `كده: \`${what.src}(gen)\``),
      });
    }
    const [from] = args;
    if (!from.loc || from.isConst) this.writable(from, line, t('Taking a number changes the generator, so it cannot be', 'لما تاخد رقم المولّد بيتغير، فماينفعش يبقى'));
    const item = itemType(what.type);
    return {
      ...base,
      type: item,
      ev: (f) => {
        const { from: a, to: b } = what.ev(f) as Dist;
        const source = from.loc!(f).get() as Source;
        return isFloat(item) ? real(source, Number(a), Number(b)) : whole(source, BigInt(a), BigInt(b));
      },
    };
  }

  /** `assert(x == 5)` */
  check(args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    const { line } = base;
    this.needs('cassert', 'assert', line);
    let bare = args[0]?.src.replace(/"[^"]*"|'[^']*'/g, '') ?? '';
    while (/\([^()]*\)/.test(bare)) bare = bare.replace(/\([^()]*\)/g, '');
    if (args.length !== 1 || bare.includes(',')) {
      throw new CppError('type', line, t('`assert` takes exactly one question.', '`assert` بتاخد سؤال واحد بالظبط.'), {
        why: args.length ? t('It is older than most of C++, and any comma outside `( )` looks like a second question to it.', 'هي أقدم من أغلب C++، وأي فاصلة بره `( )` بتبان لها سؤال تاني.') : undefined,
        fix: args.length ? t('Put one more pair of brackets around everything: `assert((...))`', 'حط قوسين زيادة حوالين الكل: `assert((...))`') : undefined,
      });
    }
    const ask = this.condition(args[0]);
    if (this.program.defines.has('NDEBUG')) {
      return { ...base, type: 'void', ev: () => 0n, says: t('`NDEBUG` is on, so this check is not even in the program.', '`NDEBUG` شغالة، فالسؤال ده مش موجود في البرنامج أصلًا.') };
    }
    const { src } = args[0];
    return {
      ...base,
      type: 'void',
      asks: { ...args[0], type: 'bool', ev: ask.ev },
      says: t(`Check passed: \`${src}\`.`, `السؤال نجح: \`${src}\`.`),
      ev: (f) => {
        const stages = this.calc(args[0], f);
        const v = ask.ev(f);
        this.asked = v;
        if (v) return 0n;
        const all = this.finishCalc(stages, 0n, 'bool');
        const seen = all && all.length > 2 ? all[all.length - 2] : undefined;
        this.rt.record(line, t(`This check failed: \`${src}\`.`, `السؤال ده فشل: \`${src}\`.`), all);
        throw new CppError('runtime', line, t(`Assertion failed: \`${src}\``, `الـ assert فشلت: \`${src}\``), {
          why: seen
            ? t(`It worked out to \`${seen}\`, which is false. \`assert\` stops the program right there.`, `طلعت \`${seen}\`، ودي false. و\`assert\` بتوقف البرنامج في مكانها.`)
            : t('It was false. `assert` stops the program right there.', 'طلعت false. و`assert` بتوقف البرنامج في مكانها.'),
          fix: t('Either the code is wrong, or the check is. Decide which one first.', 'يا الكود غلط، يا السؤال نفسه غلط. قرر مين فيهم الأول.'),
        });
      },
    };
  }

  /** `std::cout` has a place too, so a pointer or a reference can lead to it. */
  streamLoc(name: string, of: () => Val): Loc {
    const id = {};
    const place = { id, size: () => 1, box: () => ({ get: of, set: () => undefined }), name: () => name, gone: () => undefined };
    return { get: of, set: () => undefined, label: name, place: () => ({ place, at: 0 }) };
  }
  screenLoc = this.streamLoc('std::cout', () => this.rt.screen);
  errorLoc = this.streamLoc('std::cerr', () => this.rt.errors);
  keyLoc = this.streamLoc('std::cin', () => this.rt.keyboard);

  stdName(name: string, base: { src: string; line: number }): Ex {
    const plain = { ...base, name: `std::${name}`, show: () => base.src };
    switch (name) {
      case 'cout':
        this.needs('iostream', 'std::cout', base.line);
        return { ...plain, type: 'ostream', loc: () => this.screenLoc, ev: () => this.rt.screen, parts: [] };
      case 'cin':
        this.needs('iostream', 'std::cin', base.line);
        this.readsInput = true;
        return { ...plain, type: 'istream', loc: () => this.keyLoc, ev: () => this.rt.keyboard };
      case 'cerr':
      case 'clog':
        this.needs('iostream', `std::${name}`, base.line);
        return { ...plain, type: 'ostream', loc: () => this.errorLoc, ev: () => this.rt.errors, parts: [] };
      case 'endl':
        return { ...plain, type: 'manip', ev: () => (this.rt.out.write('\n'), 0n) };
      case 'flush':
        return { ...plain, type: 'manip', ev: () => 0n };
      case 'ws':
        return { ...plain, type: 'manip', ev: () => (this.skipSpace(), 0n) };
      case 'fixed':
        return { ...plain, type: 'manip', ev: () => ((this.rt.out.format.fixed = true), 0n) };
      case 'hex':
      case 'dec':
      case 'oct':
        return { ...plain, type: 'manip', ev: () => ((this.rt.out.format.base = name === 'hex' ? 16 : name === 'oct' ? 8 : 10), 0n) };
      case 'showbase':
      case 'noshowbase':
        return { ...plain, type: 'manip', ev: () => ((this.rt.out.format.showbase = name === 'showbase'), 0n) };
      case 'boolalpha':
        return { ...plain, type: 'manip', ev: () => ((this.rt.out.format.boolalpha = true), 0n) };
      case 'left':
      case 'right':
        return { ...plain, type: 'manip', ev: () => ((this.rt.out.left = name === 'left'), 0n) };
      case 'noboolalpha':
        return { ...plain, type: 'manip', ev: () => ((this.rt.out.format.boolalpha = false), 0n) };
      case 'string::npos':
        return { ...plain, type: 'unsigned long long', literal: true, ev: () => 2n ** 64n - 1n };
      default:
        return { ...plain, type: 'function', ev: () => 0n };
    }
  }

  unary(e: Extract<Expr, { k: 'unary' }>, base: { src: string; line: number }): Ex {
    if (e.op === '&') return addressOf(this, e, base);
    const arg = this.expr(e.arg);
    if (isClass(arg.type) || (isEnum(arg.type) && e.op !== '*')) {
      if (e.arrow) {
        const found = findIn(classOf(arg.type)!, 'operator->');
        if (!found?.fns) {
          throw new CppError('type', e.line, t(`\`${arg.src}\` is an object, not a pointer, so \`->\` does not work on it.`, `\`${arg.src}\` object، مش pointer، فـ \`->\` مش بتشتغل عليها.`), { fix: t(`Use a dot: \`${arg.src}.\``, `استخدم نقطة: \`${arg.src}.\``) });
        }
        const next = callFound(this, e, settle(this, arg), found.fns, 'operator->', [], { ...base, src: arg.src, show: () => arg.src });
        return this.unary({ ...e, arg: ready(next) }, base);
      }
      const made = operate(this, e, e.op, arg, undefined, { ...base, show: () => base.src });
      if (made) return made;
      if (e.op !== '!') {
        const no = noOperator(e.op, arg, undefined, e.line);
        if (no) throw no;
      }
    }
    if (e.op === '*' && isIter(arg.type)) return this.atIter(arg, base);
    if (e.op === '*') return deref(this, arg, base);
    if (e.op === '~' && isBits(arg.type)) {
      return { ...base, type: arg.type, ev: (f) => Array.from(arg.ev(f) as string, (b) => (b === '1' ? '0' : '1')).join(''), show: (f) => `~${arg.show(f)}` };
    }
    if (e.op === '~' && !isInt(arg.type)) {
      throw new CppError('type', e.line, t(`\`~\` flips bits, so it needs a whole number.`, '`~` بتقلب الـ bits، فمحتاجة رقم صحيح.'));
    }
    if (e.op === '!') {
      const c = this.condition(arg);
      return { ...base, type: 'bool', ev: (f) => (c.ev(f) ? 0n : 1n), show: (f) => `!${arg.show(f)}` };
    }
    if (!isNumber(arg.type)) {
      throw new CppError('type', e.line, t(
        `\`${e.op}\` works on numbers, and \`${arg.src}\` is not one.`,
        `\`${e.op}\` بتشتغل على الأرقام، و\`${arg.src}\` مش رقم.`,
      ));
    }
    const type = isInt(arg.type) ? commonType(arg.type, 'int') : arg.type;
    return {
      ...base,
      type,
      literal: arg.literal,
      ev: (f) => {
        const v = convert(arg.ev(f), type);
        if (e.op === '+') return v;
        if (e.op === '~') return wrap(~(v as bigint), type);
        return typeof v === 'bigint' ? this.checked(-v, type, e.line) : -(v as number);
      },
      show: (f) => (arg.literal ? base.src : `${e.op}${arg.show(f)}`),
    };
  }

  writable(e: Ex, line: number, action: Text): (f: Frame) => Loc {
    if (e.isConst) {
      throw new CppError('type', line, t(
        `\`${e.src}\` is \`const\`, so it cannot be changed.`,
        `\`${e.src}\` معمولة \`const\`، فماينفعش تتغير.`,
      ), {
        why: t('`const` is a promise that this value stays the same.', '`const` وعد إن القيمة دي هتفضل زي ما هي.'),
        fix: t(
          'Remove `const` if it really has to change, or store the new value in another variable.',
          'لو لازم تتغير شيل `const`، أو حط القيمة الجديدة في متغير تاني.',
        ),
      });
    }
    if (!e.loc) {
      throw new CppError('type', line, t(
        `${action.en} \`${e.src}\`, because it is not a variable.`,
        `${action.ar} \`${e.src}\`، لأنها مش متغير.`,
      ), {
        why: t(
          'The left side of `=` must be a box that can hold something.',
          'اللي على شمال `=` لازم يبقى صندوق يقدر يشيل حاجة.',
        ),
      });
    }
    return e.loc;
  }

  checked(v: bigint, type: Ty, line: number): bigint {
    const out = wrap(v, type);
    if (out !== v && !type.startsWith('unsigned')) {
      const max = LIMITS.max(type).toLocaleString('en-US');
      throw new CppError('runtime', line, t(
        `The result, ${v}, is too big for \`${type}\`.`,
        `النتيجة ${v} أكبر من اللي \`${type}\` يقدر يشيله.`,
      ), {
        why: t(
          `The biggest \`${type}\` is ${max}. Going past it has no defined result in C++.`,
          `أكبر رقم في \`${type}\` هو ${max}. لو عديته، C++ مش ضامنة النتيجة تبقى إيه.`,
        ),
        fix: type === 'int' ? t('Use `long long` for bigger numbers.', 'استخدم `long long` للأرقام الأكبر.') : undefined,
      });
    }
    return out;
  }

  arith(op: string, a: Val, b: Val, type: Ty, line: number): Val {
    if (typeof a === 'bigint' && typeof b === 'bigint') {
      if ((op === '/' || op === '%') && b === 0n) {
        throw new CppError('runtime', line, t('This divides by zero.', 'هنا بتقسم على صفر.'), {
          why: t(
            'Whole numbers cannot be divided by zero. The real program would crash at this line.',
            'الأرقام الصحيحة ماينفعش تتقسم على صفر. البرنامج الحقيقي هيقع عند السطر ده.',
          ),
          fix: t('Check that the number is not 0 before dividing.', 'اتأكد إن الرقم مش 0 قبل ما تقسم.'),
        });
      }
      const v = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : op === '/' ? a / b : a % b;
      return this.checked(v, type, line);
    }
    const [x, y] = [a as number, b as number];
    const v = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : x / y;
    return type === 'float' ? Math.fround(v) : v;
  }

  stepExpr(e: Extract<Expr, { k: 'step' }>, base: { src: string; line: number }): Ex {
    const arg = this.expr(e.arg);
    if (isClass(arg.type)) {
      const zero: Ex = { src: '0', line: e.line, type: 'int', literal: true, ev: () => 0n, show: () => '0' };
      const found = findIn(classOf(arg.type)!, `operator${e.op}`);
      if (!found?.fns) throw noOperator(e.op, arg, undefined, e.line)!;
      return callFound(this, e, settle(this, arg), found.fns, `operator${e.op}`, e.prefix ? [] : [zero], { ...base, show: () => base.src });
    }
    if (isEnum(arg.type)) {
      const zero: Ex = { src: '0', line: e.line, type: 'int', literal: true, ev: () => 0n, show: () => '0' };
      const made = operate(this, e, e.op, arg, e.prefix ? undefined : zero, { ...base, show: () => base.src });
      if (made) return made;
    }
    if (isIter(arg.type)) {
      const at = this.writable(arg, e.line, t('You cannot move', 'ماينفعش تحرّك'));
      return {
        ...base, type: arg.type, loc: e.prefix ? at : undefined, show: () => base.src,
        ev: (f) => {
          const home = at(f);
          const old = home.get() as Iter;
          const now = new Iter(old.row, old.at + (e.op === '++' ? 1 : -1));
          this.store(home, now, arg.type);
          return e.prefix ? now : old;
        },
      };
    }
    if (isPtr(arg.type) || (arg.type === 'text' && e.op === '++')) return movePointer(this, arg, e.op[0], undefined, e.prefix, base);
    const loc = this.writable(arg, e.line, t('You cannot count up', 'ماينفعش تزوّد'));
    if (!isNumber(arg.type) || arg.type === 'bool') {
      throw new CppError('type', e.line, t(
        `\`${e.op}\` only works on numbers.`,
        `\`${e.op}\` بتشتغل على الأرقام بس.`,
      ));
    }
    const type = arg.type;
    const one: Val = isFloat(type) ? 1 : 1n;
    return {
      ...base,
      type,
      loc: e.prefix ? loc : undefined,
      ev: (f) => {
        const at = loc(f);
        const before = at.get() ?? arg.ev(f);
        const after = this.arith(e.op === '++' ? '+' : '-', before, one, type, e.line);
        this.store(at, after, type);
        return e.prefix ? after : before;
      },
      show: () => base.src,
    };
  }

  binary(e: Extract<Expr, { k: 'binary' }>, base: { src: string; line: number }): Ex {
    let left = this.expr(e.left);
    if (isClass(left.type) && (e.op === '<<' || e.op === '>>')) left = streamView(this, left, e.op === '<<' ? 'ostream' : 'istream') ?? left;
    if (left.type === 'ostream' && e.op === '<<') {
      const right = this.expr(e.right);
      if (isClass(right.type) || isEnum(right.type) || isPtr(right.type)) {
        const plainOf = () => (isClass(right.type) ? ['std::string', 'double', 'long long'].map((to) => convertClass(this, right, to as Ty, e.line)).find((x) => x && !isText(x.type)) : undefined);
        let made: Ex | undefined;
        try {
          made = operate(this, e, '<<', left, right, { ...base, show: () => base.src });
        } catch (error) {
          // `std::atomic<int>` has no `<<` of its own, but it turns into its number.
          const plain = plainOf();
          if (!plain) throw error;
          return this.print(left, plain, base);
        }
        if (made) return { ...made, parts: [...(left.parts ?? []), { ex: { ...right, literal: true } }] };
        if (isClass(right.type)) {
          const plain = plainOf();
          if (plain) return this.print(left, plain, base);
          throw noOperator('<<', left, right, e.line)!;
        }
      }
      return this.print(left, right, base);
    }
    if (left.type === 'istream' && e.op === '>>') {
      const right = this.expr(e.right);
      const made = isClass(right.type) && operate(this, e, '>>', left, right, { ...base, show: () => base.src });
      return made || this.read(left, right, base);
    }

    if ((left.type === 'ostream' && e.op === '>>') || (left.type === 'istream' && e.op === '<<')) {
      const out = left.type === 'ostream';
      throw new CppError('type', e.line, t(
        `The arrows point the wrong way: \`std::${out ? 'cout' : 'cin'}\` uses \`${out ? '<<' : '>>'}\`.`,
        `الأسهم معكوسة: \`std::${out ? 'cout' : 'cin'}\` بتاخد \`${out ? '<<' : '>>'}\`.`,
      ), {
        why: out
          ? t('The arrows show where the data goes: into `cout`, the screen.', 'الأسهم بتوريك الداتا رايحة فين: داخلة على `cout`، يعني الشاشة.')
          : t('The arrows show where the data goes: out of `cin`, into your variable.', 'الأسهم بتوريك الداتا رايحة فين: طالعة من `cin` وداخلة على المتغير.'),
        fix: t(`Use \`${out ? '<<' : '>>'}\``, `استخدم \`${out ? '<<' : '>>'}\``),
      });
    }

    const right = this.expr(e.right);
    if (left.type === 'ostream') throw this.needParens(e.line);
    const { op } = e;
    const show = (f: Frame) => `${left.show(f)} ${op} ${right.show(f)}`;
    if (isClass(left.type) || isClass(right.type) || isEnum(left.type) || isEnum(right.type)) {
      const made = operate(this, e, op, left, right, { ...base, show });
      if (made) return made;
      const simple = (x: Ex) => !isClass(x.type) ? x : ['long long', 'double', 'bool', 'std::string'].map((to) => convertClass(this, x, to as Ty, e.line)).find(Boolean);
      if (op !== '&&' && op !== '||') {
        const [a, b] = [simple(left), simple(right)];
        if (a && b && (a !== left || b !== right)) return this.binary({ ...e, left: ready(a), right: ready(b) }, base);
        const no = noOperator(op, left, right, e.line);
        if (no) throw no;
      }
    }
    if (op === '<=>') return this.order(left, right, { ...base, show });

    if (op === '&&' || op === '||') {
      const [a, b] = [this.condition(left), this.condition(right)];
      if (left.type === 'bool' && right.literal && right.type !== 'bool' && op === '||') {
        this.warn(e.line, t(
          `\`${right.src}\` alone always counts as true.`,
          `\`${right.src}\` لوحدها دايمًا بتتحسب true.`,
        ), {
          why: t('Each side of `||` must be a full question.', 'كل ناحية من `||` لازم تبقى سؤال كامل.'),
          fix: t('Repeat the variable: `x == 1 || x == 2`', 'كرر المتغير: `x == 1 || x == 2`'),
        });
      }
      return {
        ...base,
        type: 'bool',
        ev: (f) => (op === '&&' ? (a.ev(f) && b.ev(f) ? 1n : 0n) : a.ev(f) || b.ev(f) ? 1n : 0n),
        show,
      };
    }

    const compare = ['==', '!=', '<', '>', '<=', '>='].includes(op);
    if (isIter(left.type) || isIter(right.type)) return this.iterMath(op, left, right, { ...base, show });
    const address = (x: Ex) => isPtr(x.type) || isFnPtr(x.type) || x.type === 'nullptr';
    if (address(left) || address(right) || ((op === '+' || op === '-') && (isPlainArray(left.type) || isPlainArray(right.type)))) {
      return pointerMath(this, op, left, right, { ...base, show });
    }
    // `"abc" + 1` is nearly always a mistake. `p + 1` on a `const char*` walks on.
    if (left.type === 'text' && op === '+' && isInt(right.type) && e.left.k === 'name') return pointerMath(this, op, left, right, { ...base, show });
    if (isBits(left.type)) {
      if (op === '<<' || op === '>>') {
        const by = this.coerce(right, 'int', e.line, 'pass');
        return {
          ...base,
          type: left.type,
          ev: (f) => {
            const s = left.ev(f) as string;
            const n = Math.min(s.length, Number(by.ev(f)));
            return op === '<<' ? s.slice(n) + '0'.repeat(n) : '0'.repeat(n) + s.slice(0, s.length - n);
          },
          show,
        };
      }
      const other = this.coerce(right, left.type, e.line, 'pass');
      if (op === '==' || op === '!=') return { ...base, type: 'bool', ev: (f) => this.compare(op, left.ev(f), other.ev(f)), show };
      if (['&', '|', '^'].includes(op)) {
        const mix = (a: string, b: string) => (op === '&' ? a === '1' && b === '1' : op === '|' ? a === '1' || b === '1' : a !== b);
        return {
          ...base,
          type: left.type,
          ev: (f) => {
            const b = other.ev(f) as string;
            return Array.from(left.ev(f) as string, (x, i) => (mix(x, b[i]) ? '1' : '0')).join('');
          },
          show,
        };
      }
    }
    if (isList(left.type) && isList(right.type) && compare) {
      if (isPlainArray(left.type) || isPlainArray(right.type)) {
        throw new CppError('type', e.line, t(
          `\`${op}\` cannot compare plain arrays.`,
          `\`${op}\` مش بتعرف تقارن plain arrays.`,
        ), {
          why: t('It would compare where they are in memory, not what is inside them.', 'هتقارن مكانهم في الذاكرة، مش اللي جواهم.'),
          fix: t('Compare item by item in a loop, or use `std::array` or `std::vector`.', 'قارن عنصر عنصر في loop، أو استخدم `std::array` أو `std::vector`.'),
        });
      }
      if (left.type === right.type && (op === '==' || op === '!=')) {
        const same = this.sameAs(left.type, e.line);
        return { ...base, type: 'bool', ev: (f) => (same(left.ev(f), right.ev(f), f) === (op === '==') ? 1n : 0n), show };
      }
    }

    if (isText(left.type) || isText(right.type)) {
      const other = isText(left.type) ? right : left;
      if (op === '+' && left.type === 'text' && right.type === 'text') {
        throw new CppError('type', e.line, t(
          'Two pieces of quoted text cannot be joined with `+`.',
          'ماينفعش تجمع نصين بين علامات تنصيص بـ `+`.',
        ), {
          why: t('At least one side has to be a `std::string`.', 'لازم ناحية واحدة على الأقل تبقى `std::string`.'),
          fix: t('Print them one after the other with `<<`.', 'اطبعهم ورا بعض بـ `<<`.'),
        });
      }
      const joins = isText(other.type) || (other.type === 'char' && op === '+' && (left.type === 'std::string' || right.type === 'std::string'));
      if (!joins || (op !== '+' && !compare)) {
        const bad = isText(left.type) && isText(right.type) ? undefined : other;
        throw new CppError('type', e.line, t(
          `\`${op}\` does not work between ${kindOf(left.type).en} and ${kindOf(right.type).en}.`,
          `\`${op}\` ماينفعش بين ${kindOf(left.type).ar} و${kindOf(right.type).ar}.`,
        ), {
          fix: bad && op === '+' && isNumber(bad.type)
            ? t(
                `Print them separately with \`<<\`, or turn the number into text: \`std::to_string(${bad.src})\``,
                `اطبعهم بـ \`<<\` كل واحد لوحده، أو حوّل الرقم لنص: \`std::to_string(${bad.src})\``,
              )
            : undefined,
        });
      }
      const text = (x: Ex) => (f: Frame) => convert(x.ev(f), 'std::string') as string;
      const [a, b] = [text(left), text(right)];
      if (op === '+') return { ...base, type: 'std::string', ev: (f) => a(f) + b(f), show };
      return { ...base, type: 'bool', ev: (f) => this.compare(op, a(f), b(f)), show };
    }

    if (isEnum(left.type) || isEnum(right.type)) {
      if (left.type === right.type && compare) {
        return { ...base, type: 'bool', ev: (f) => this.compare(op, left.ev(f), right.ev(f)), show };
      }
      const [one, other] = isEnum(left.type) ? [left, right] : [right, left];
      const name = written(one.type);
      throw new CppError('type', e.line, compare
        ? t(`\`${one.src}\` is a \`${name}\`, and \`${other.src}\` is not.`, `\`${one.src}\` نوعها \`${name}\`، و\`${other.src}\` لأ.`)
        : t(`\`${op}\` does not work on a \`${name}\`.`, `\`${op}\` مش بتشتغل على \`${name}\`.`), {
        why: t('An `enum class` never turns into a number by itself. That is what makes it safe.', 'الـ `enum class` عمرها ما بتتحول لرقم لوحدها، وده اللي بيخليها أمان.'),
        fix: isNumber(other.type)
          ? t(`If you really want its number: \`static_cast<int>(${one.src})\``, `لو عايز رقمها فعلًا: \`static_cast<int>(${one.src})\``)
          : t(`Compare it with another \`${name}\`.`, `قارنها بـ \`${name}\` زيها.`),
      });
    }

    if (!isNumber(left.type) || !isNumber(right.type)) {
      const bad = isNumber(left.type) ? right : left;
      throw new CppError('type', e.line, t(
        `\`${bad.src}\` is not a value, so \`${op}\` cannot use it.`,
        `\`${bad.src}\` مش قيمة، فـ \`${op}\` مش هتعرف تستخدمها.`,
      ), { fix: bad.type === 'function' ? t(`Call it: \`${bad.src}(...)\``, `ناديها: \`${bad.src}(...)\``) : undefined });
    }

    const type = commonType(left.type, right.type);
    if (compare) {
      if (e.left.k === 'binary' && ['<', '>', '<=', '>='].includes(e.left.op) && op !== '==' && op !== '!=') {
        this.warn(e.line, t(
          `\`${base.src}\` does not mean what it does in maths.`,
          `\`${base.src}\` مش معناها زي الرياضة.`,
        ), {
          why: t(
            `\`${left.src}\` becomes 1 or 0 first, and that is compared with \`${right.src}\`.`,
            `\`${left.src}\` بتبقى 1 أو 0 الأول، وبعدين دي اللي بتتقارن بـ \`${right.src}\`.`,
          ),
          fix: t('Split it in two with `&&`: `0 < x && x < 10`', 'قسّمها اتنين بـ `&&`: `0 < x && x < 10`'),
        });
      }
      return {
        ...base,
        type: 'bool',
        ev: (f) => this.compare(op, convert(left.ev(f), type), convert(right.ev(f), type)),
        show,
      };
    }

    if (op === '%' && isFloat(type)) {
      throw new CppError('type', e.line, t(
        '`%` only works between whole numbers.',
        '`%` بتشتغل بين الأرقام الصحيحة بس.',
      ), {
        why: t(
          'It gives what is left over after dividing, which only makes sense without decimals.',
          'هي بتديك الباقي من القسمة، وده مالوش معنى مع الكسور.',
        ),
      });
    }
    if (BIT_OPS.includes(op)) {
      if (!isInt(left.type) || !isInt(right.type)) {
        throw new CppError('type', e.line, t(`\`${op}\` works on the bits of whole numbers.`, `\`${op}\` بتشتغل على الـ bits بتاعة الأرقام الصحيحة.`), {
          fix: op === '<<' || op === '>>'
            ? t(`To print or read, the line must start with \`std::${op === '<<' ? 'cout' : 'cin'}\`.`, `لو عايز ${op === '<<' ? 'تطبع' : 'تقرا'}، السطر لازم يبدأ بـ \`std::${op === '<<' ? 'cout' : 'cin'}\`.`)
            : op === '^' ? t('For powers, use `std::pow(a, b)`.', 'لو قصدك الأس، استخدم `std::pow(a, b)`.') : undefined,
        });
      }
      if ((op === '&' || op === '|') && left.type === 'bool' && right.type === 'bool') {
        this.warn(e.line, t(`\`${op}\` works on single bits. Between two questions you almost always want \`${op}${op}\`.`, `\`${op}\` بتشتغل على الـ bits. بين سؤالين إنت غالبًا عايز \`${op}${op}\`.`), {
          fix: t(`Type it twice: \`${op}${op}\``, `اكتبها مرتين: \`${op}${op}\``),
        });
      }
      if (op === '^' && left.literal && right.literal) {
        this.warn(e.line, t('`^` is not "to the power of". It compares bits.', '`^` مش "أس". دي بتقارن bits.'), { fix: t('For powers, use `std::pow(a, b)`.', 'لو قصدك الأس، استخدم `std::pow(a, b)`.') });
      }
      const shifts = op === '<<' || op === '>>';
      const own = shifts ? commonType(left.type, 'int') : type;
      return {
        ...base,
        type: own,
        ev: (f) => {
          const a = convert(left.ev(f), own) as bigint;
          return bitMath(op, a, convert(right.ev(f), shifts ? 'long long' : own) as bigint, own, base.src, e.line);
        },
        show,
      };
    }

    return {
      ...base,
      type,
      ev: (f) => {
        const a = convert(left.ev(f), type);
        return this.arith(op, a, convert(right.ev(f), type), type, e.line);
      },
      show,
    };
  }

  /** `==` for two values of one type, also when they are lists of objects. */
  sameAs(type: Ty, line: number): (a: Val | undefined, b: Val | undefined, f: Frame) => boolean {
    if (isList(type)) {
      const inner = this.sameAs(itemType(type), line);
      return (a, b, f) => (a as List).items.length === (b as List).items.length && (a as List).items.every((x, i) => inner(x, (b as List).items[i], f));
    }
    if (!isClass(type)) return (a, b) => a === b;
    const two = this.pairOf(type, line);
    const ask = this.condition(this.binary({ k: 'binary', op: '==', left: ready(two.a), right: ready(two.b), line, start: 0, end: 0 }, { src: '==', line }));
    return (a, b, f) => two.with(a!, b!, () => Boolean(ask.ev(f)));
  }

  /** Two values of a type that stand in for whatever is compared at the moment. */
  pairOf(type: Ty, line: number) {
    const now: (Val | undefined)[] = [];
    const ex = (i: number): Ex => {
      const loc: Loc = { get: () => now[i], set: (v) => { now[i] = v; }, label: 'an item' };
      return { src: i ? 'b' : 'a', line, type, isConst: true, loc: () => loc, ev: () => now[i]!, show: () => (i ? 'b' : 'a') };
    };
    return {
      a: ex(0),
      b: ex(1),
      with: <T>(a: Val, b: Val, run: () => T): T => {
        const old = [...now];
        [now[0], now[1]] = [a, b];
        const out = run();
        [now[0], now[1]] = old;
        return out;
      },
    };
  }

  /** `a <=> b` for plain values. */
  order(left: Ex, right: Ex, base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    this.needs('compare', '<=>', base.line);
    const text = isText(left.type) && isText(right.type);
    if (!text && !(isNumber(left.type) && isNumber(right.type)) && !(isEnum(left.type) && left.type === right.type)) throw this.notYet(base.src, base.line);
    const type = text || isEnum(left.type) ? undefined : commonType(left.type, right.type);
    const cls = isFloat(type ?? 'int') ? 'std::partial_ordering' : 'std::strong_ordering';
    const lib = this.library ?? this;
    const made = CLASSES.get(cls) as ClassInfo;
    const put = lib.apart({}, () => build(lib, made, { args: [{ ...base, type: 'int', ev: () => 0n }] }, base));
    return {
      ...base,
      type: `class ${cls}`,
      ev: (f) => {
        const [a, b] = type ? [convert(left.ev(f), type), convert(right.ev(f), type)] : [left.ev(f), right.ev(f)];
        const cell = new Cell('order', `class ${cls}`, false);
        put.into!({ fn: '', slots: [], live: [], hidden: true }, cell);
        const field = [...(cell.value as Obj).fields.values()][0];
        field.set(a < b ? -1n : a > b ? 1n : a === b ? 0n : 2n);
        return cell.value!;
      },
    };
  }

  compare(op: string, a: Val, b: Val): bigint {
    const yes = op === '==' ? a === b : op === '!=' ? a !== b : op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;
    return yes ? 1n : 0n;
  }

  /** The text a `char*` points at, up to its `'\\0'`. */
  textAt(p: Ptr, src: string, line: number): string {
    let out = '';
    for (let at = p.at; ; at++) {
      const c = follow(this, new Ptr(p.place, at), src, line).get() ?? 0n;
      if (c === 0n) return out;
      out += convert(c, 'std::string') as string;
    }
  }

  print(left: Ex, right: Ex, base: { src: string; line: number }): Ex {
    if (isPlainArray(right.type) && itemType(right.type) === 'char') right = this.coerce(right, 'std::string', right.line);
    if (isList(right.type) || isIter(right.type) || right.type === 'braces') {
      throw new CppError('type', right.line, t(
        `\`std::cout\` cannot print all of \`${right.src}\` at once.`,
        `\`std::cout\` مش بتعرف تطبع \`${right.src}\` كلها مرة واحدة.`,
      ), {
        why: isPlainArray(right.type)
          ? t('Real C++ would print the place where it starts in memory, not the values.', 'C++ الحقيقي هيطبع مكان بدايتها في الذاكرة، مش القيم.')
          : t('It prints one value at a time.', 'هي بتطبع قيمة واحدة في المرة.'),
        fix: t('Print the items one by one in a loop.', 'اطبع العناصر واحد واحد في loop.'),
      });
    }
    if (isEnum(right.type) || isRandom(right.type)) {
      const name = written(right.type);
      throw new CppError('type', right.line, t(
        `\`std::cout\` does not know how to print a \`${name}\`.`,
        `\`std::cout\` مش عارفة تطبع \`${name}\`.`,
      ), isEnum(right.type)
        ? {
            why: t('The names exist only in your code. They are gone once the program is built.', 'الأسماء موجودة في الكود بتاعك بس، وبتختفي لما البرنامج يتبني.'),
            fix: t(`Write a function that turns it into text with a \`switch\`. For its number: \`static_cast<int>(${right.src})\``, `اكتب دالة تحوّلها لنص بـ \`switch\`. ولو عايز رقمها: \`static_cast<int>(${right.src})\``),
          }
        : { fix: t('Ask it for a number first.', 'اطلب منها رقم الأول.') });
    }
    if (right.type === 'void' || right.type === 'ostream' || right.type === 'istream' || right.type === 'function') {
      throw new CppError('type', right.line, t(
        `\`${right.src}\` has no value to print.`,
        `\`${right.src}\` ملهاش قيمة تتطبع.`,
      ), {
        fix: right.type === 'function' ? t(`Call it with \`()\`: \`${right.src}()\``, `ناديها بـ \`()\`: \`${right.src}()\``) : undefined,
      });
    }
    if (right.type === 'nullptr') {
      throw new CppError('type', right.line, t('`nullptr` itself cannot be printed.', '`nullptr` نفسها ماينفعش تتطبع.'));
    }
    if (isPtr(right.type) && pointee(right.type).type === 'char') {
      const p = right;
      right = { ...p, type: 'std::string', loc: undefined, ev: (f) => this.textAt(p.ev(f) as Ptr, p.src, base.line) };
    }
    const target = isPtr(right.type) ? pointee(right.type).type : undefined;
    const part: Part = { ex: right };
    const go = (f: Frame): Out => {
      const { rt } = this;
      const out = left.ev(f) as Out;
      if (right.type === 'manip') {
        rt.out = out;
        right.ev(f);
        return out;
      }
      const v = right.ev(f);
      part.last = v;
      const text = target ? (v as Ptr).place ? hex(rt.addressIn(v as Ptr, target)) : '0' : isFnPtr(right.type) ? '1' : printValue(v, right.type, out.format);
      const pad = out.fill.repeat(Math.max(0, out.width - text.length));
      out.width = 0;
      out.write(out.left ? text + pad : pad + text);
      return out;
    };
    return {
      ...base,
      type: 'ostream',
      parts: [...(left.parts ?? []), part],
      ev: go,
      loc: (f) => {
        const out = go(f);
        return { get: () => out, set: () => undefined };
      },
      show: () => base.src,
    };
  }

  skipSpace(from = this.rt.from) {
    while (from.pos < from.text.length && /\s/.test(from.text[from.pos])) from.pos++;
  }

  outOfInput(from: In, line: number): void {
    if (from.name || this.rt.eofOk) {
      from.failed = true;
      from.eof = true;
      return;
    }
    throw new CppError('runtime', line, t(
      'The program is waiting for you to type something.',
      'البرنامج مستنيك تكتب حاجة.',
    ), {
      why: t(
        '`std::cin` stops the program until there is something to read.',
        '`std::cin` بتوقف البرنامج لحد ما يلاقي حاجة يقراها.',
      ),
      fix: t('Fill in the keyboard box, then run again.', 'اكتب في خانة الكيبورد وشغّل تاني.'),
    });
  }

  read(left: Ex, right: Ex, base: { src: string; line: number }): Ex {
    if (right.type === 'manip') {
      const ev = (f: Frame): In => {
        const from = left.ev(f) as In;
        this.rt.from = from;
        right.ev(f);
        return from;
      };
      return { ...base, type: 'istream', ev, loc: (f) => this.streamLoc(base.src, ((v) => () => v)(ev(f))), show: () => base.src };
    }
    if (right.literal) {
      throw new CppError('type', base.line, t(
        `\`std::cin\` cannot put anything into \`${right.src}\`.`,
        `\`std::cin\` مش هتعرف تحط حاجة في \`${right.src}\`.`,
      ), {
        why: t('It needs a variable to store what the user typed.', 'محتاجة متغير تخزن فيه اللي اليوزر كتبه.'),
        fix: t('Print the message with `std::cout`, then read into a variable.', 'اطبع الرسالة بـ `std::cout`، وبعدين اقرا في متغير.'),
      });
    }
    const loc = this.writable(right, base.line, t('`std::cin` cannot store into', '`std::cin` ماينفعش تخزن في'));
    const { type } = right;
    if (!isNumber(type) && type !== 'std::string') {
      if (isEnum(type)) {
        throw new CppError('type', base.line, t(`\`std::cin\` cannot read a \`${written(type)}\`.`, `\`std::cin\` مش بتعرف تقرا \`${written(type)}\`.`), {
          fix: t('Read a number or some text, then turn it into one of the names yourself.', 'اقرا رقم أو نص، وبعدين حوّله إنت لواحد من الأسماء.'),
        });
      }
      throw new CppError('type', base.line, t(
        `\`std::cin\` cannot fill all of \`${right.src}\` at once.`,
        `\`std::cin\` مش بتعرف تملا \`${right.src}\` كلها مرة واحدة.`,
      ), { fix: t('Read one item at a time in a loop.', 'اقرا عنصر عنصر في loop.') });
    }
    const part: Part = { ex: right };
    const ev = (f: Frame): In => {
      const from = left.ev(f) as In;
      const { rt } = this;
      if (from.failed) return from;
      this.skipSpace(from);
      const rest = from.text.slice(from.pos);
      if (!rest) {
        this.outOfInput(from, base.line);
        return from;
      }
      if (type === 'std::string') {
        const word = rest.match(/^\S+/)![0];
        from.pos += word.length;
        if (from.pos >= from.text.length) from.eof = true;
        (part.into = loc(f)).set(word);
        return from;
      }
      if (type === 'char') {
        from.pos++;
        (part.into = loc(f)).set(BigInt.asIntN(8, BigInt(rest.charCodeAt(0))));
        return from;
      }
      const m = isFloat(type) ? rest.match(/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/) : rest.match(/^[+-]?\d+/);
      const ok = m && (isFloat(type) || fits(BigInt(m[0]), type));
      if (!ok) {
        from.failed = true;
        loc(f).set(isFloat(type) ? 0 : 0n);
        if (!from.name) rt.warn({
          kind: 'warning',
          line: base.line,
          message: t(
            `\`${right.src}\` expected a number, but the input was \`${fromBytes(rest.match(/^\S+/)![0])}\`.`,
            `\`${right.src}\` مستنية رقم، بس اللي اتكتب \`${fromBytes(rest.match(/^\S+/)![0])}\`.`,
          ),
          why: t(
            '`std::cin` stored 0 and stopped reading. Every later `std::cin` is skipped too, until `std::cin.clear()`.',
            '`std::cin` حطت 0 وبطلت تقرا، وأي `std::cin` بعدها هتتفوت لحد `std::cin.clear()`.',
          ),
        });
        return from;
      }
      from.pos += m[0].length;
      if (from.pos >= from.text.length) from.eof = true;
      (part.into = loc(f)).set(isFloat(type) ? convert(Number(m[0]), type) : BigInt(m[0]));
      return from;
    };
    return {
      ...base,
      type: 'istream',
      parts: [...(left.parts ?? []), part],
      ev,
      loc: (f) => this.streamLoc(base.src, ((v) => () => v)(ev(f))),
      show: () => base.src,
    };
  }

  /** What a chain of `<<` or `>>` starts with. */
  streamRoot(e: Expr): string {
    let at = e;
    while (at.k === 'binary') at = at.left;
    if (at.k === 'call' && at.args.length) at = at.args[0];
    if (at.k === 'method') at = at.object;
    return this.src(at);
  }

  /** `(x += 2) += 3`: whoever takes the box of a change also makes it happen, once. */
  doing(x: Ex): Ex {
    const { loc } = x;
    if (!loc || x.busy || isClass(x.type)) return x;
    return {
      ...x,
      busy: true,
      loc: (f) => {
        this.last = undefined;
        x.ev(f);
        return this.last ? (this.last as { at: Loc }).at : loc(f);
      },
    };
  }

  assign(e: Extract<Expr, { k: 'assign' }>, base: { src: string; line: number }): Ex {
    const left = this.expr(e.left);
    const op = e.op.slice(0, -1);
    if (isClass(left.type)) {
      const given = this.expr(e.right);
      const shown = { ...base, show: () => base.src };
      if (!op) return assignObj(this, left.loc ? left : settle(this, left), given, e, shown);
      if (left.isConst) this.writable(left, e.line, t('', ''));
      const made = operate(this, e, e.op, left, given, shown);
      if (made) return made;
      throw noOperator(e.op, left, given, e.line)!;
    }
    const loc = this.writable(left, e.line, t('You cannot store into', 'ماينفعش تخزن في'));
    let right = this.expr(e.right);
    if (isIter(left.type) && (op === '+' || op === '-')) {
      return this.assign({ ...e, op: '=', right: { k: 'binary', op, left: e.left, right: e.right, line: e.line, start: e.start, end: e.end } }, base);
    }
    if (op && (isPtr(left.type) || (left.type === 'text' && op === '+'))) return { ...movePointer(this, left, op, right, true, base) };
    if (BIT_OPS.includes(op) && isBits(left.type)) {
      return this.assign({ ...e, op: '=', right: { k: 'binary', op, left: e.left, right: e.right, line: e.line, start: e.start, end: e.end } }, base);
    }

    if (!op) {
      if (left.type === 'std::string' && right.type === 'char') {
        right = { ...right, type: 'std::string', ev: ((ev) => (f: Frame) => convert(ev(f), 'std::string'))(right.ev) };
      }
      if (isPlainArray(left.type)) {
        throw new CppError('type', e.line, t(
          `A plain array like \`${left.src}\` cannot be filled with one \`=\`.`,
          `الـ plain array زي \`${left.src}\` ماينفعش تتملي بـ \`=\` واحدة.`,
        ), {
          why: t('Only one box at a time can be assigned.', 'بتقدر تغيّر صندوق واحد في المرة بس.'),
          fix: t('Copy item by item in a loop, or use `std::array` or `std::vector`.', 'انقل عنصر عنصر في loop، أو استخدم `std::array` أو `std::vector`.'),
        });
      }
      this.checkLoss(right, left.type, e.line);
      const value = this.coerce(right, left.type, e.line);
      if (cares(left.type) || (value.moved && value.loc)) {
        const from = settle(this, value);
        if (cares(left.type)) canCopy(this, left.type, value, e.line);
        return {
          ...base,
          type: left.type,
          loc,
          ev: (f) => {
            const there = from.loc!(f);
            const at = loc(f);
            const old = showValue(at.get(), left.type);
            if (there.get() !== at.get() || !(at.get() instanceof List)) assignVal(this, left.type, at, there, Boolean(from.moved) && !from.isConst, e.line);
            this.last = { at, old, now: showValue(at.get(), left.type) };
            return at.get()!;
          },
          show: () => base.src,
        };
      }
      return {
        ...base,
        type: left.type,
        loc,
        ev: (f) => {
          const v = value.ev(f);
          this.store(loc(f), v, left.type);
          return v;
        },
        show: () => base.src,
      };
    }

    if (left.type === 'std::string') {
      if (op === '+' && right.type === 'class std::string_view') right = convertClass(this, right, 'std::string', e.line, 'asked')!;
      if (op !== '+' || !(isText(right.type) || right.type === 'char')) {
        throw new CppError('type', e.line, t(
          `\`${e.op}\` cannot add ${kindOf(right.type).en} to text.`,
          `\`${e.op}\` ماينفعش تزوّد ${kindOf(right.type).ar} على نص.`,
        ), { fix: isNumber(right.type) ? t(`Use \`std::to_string(${right.src})\``, `استخدم \`std::to_string(${right.src})\``) : undefined });
      }
      return {
        ...base,
        type: 'std::string',
        loc,
        ev: (f) => {
          const more = convert(right.ev(f), 'std::string') as string;
          const at = loc(f);
          const v = (at.get() as string) + more;
          this.store(at, v, 'std::string');
          return v;
        },
        show: () => base.src,
      };
    }
    if (!isNumber(right.type)) this.coerce(right, left.type, e.line);
    const type = commonType(left.type, right.type);
    if (BIT_OPS.includes(op)) {
      if (!isInt(type)) throw new CppError('type', e.line, t(`\`${e.op}\` only works on whole numbers.`, `\`${e.op}\` بتشتغل على الأرقام الصحيحة بس.`));
      const own = op === '<<' || op === '>>' ? commonType(left.type, 'int') : type;
      return {
        ...base,
        type: left.type,
        loc,
        ev: (f) => {
          const b = right.ev(f) as bigint;
          const at = loc(f);
          const v = convert(bitMath(op, convert(at.get() ?? left.ev(f), own) as bigint, convert(b, own) as bigint, own, base.src, e.line), left.type);
          this.store(at, v, left.type);
          return v;
        },
        show: () => base.src,
      };
    }
    if (op === '%' && isFloat(type)) {
      throw new CppError('type', e.line, t('`%=` only works on whole numbers.', '`%=` بتشتغل على الأرقام الصحيحة بس.'));
    }
    return {
      ...base,
      type: left.type,
      loc,
      ev: (f) => {
        const b = convert(right.ev(f), type);
        const at = loc(f);
        const v = convert(this.arith(op, convert(at.get() ?? left.ev(f), type), b, type, e.line), left.type);
        this.store(at, v, left.type);
        return v;
      },
      show: () => base.src,
    };
  }

  /** Puts a value in a box and remembers what was there, for the narration. */
  store(at: Loc, v: Val, type: Ty) {
    const old = showValue(at.get(), type);
    at.set(v);
    this.last = { at, old, now: showValue(at.get(), type) };
  }

  /** Warns when a stored value silently loses its decimals. */
  checkLoss(e: Ex, to: Ty, line: number) {
    if (isFloat(e.type) && isInt(to) && to !== 'bool') {
      this.warn(line, t(
        `\`${to}\` keeps only whole numbers, so the decimals of \`${e.src}\` are cut off.`,
        `\`${to}\` بيشيل أرقام صحيحة بس، فالكسر اللي في \`${e.src}\` هيتشال.`,
      ), {
        why: t('It cuts, it does not round: 3.9 becomes 3.', 'بيقص مش بيقرّب: 3.9 بتبقى 3.'),
        fix: t('Use `double` to keep them.', 'استخدم `double` لو عايز الكسر.'),
      });
    }
    if (isFloat(to) && isInt(e.type) && /(^|[^/])\/([^/]|$)/.test(e.src)) {
      this.warn(line, t(
        `\`${e.src}\` divides whole numbers, so the decimals are gone before they reach \`${to}\`.`,
        `\`${e.src}\` قسمة أرقام صحيحة، فالكسر بيضيع قبل ما يوصل للـ \`${to}\`.`,
      ), {
        fix: t(
          'Make one side a `double`, for example with `static_cast<double>(...)`.',
          'خلي ناحية منهم `double`، مثلًا بـ `static_cast<double>(...)`.',
        ),
      });
    }
  }

  /* Calls */

  call(e: Extract<Expr, { k: 'call' }>, base: { src: string; line: number }): Ex {
    if (e.fn.k === 'name' && e.fn.name === 'assert' && !e.fn.std && !this.named('assert').length) {
      const asked = e.args.map((a) => this.expr(a));
      return this.check(asked, { ...base, show: () => base.src });
    }
    let near: FnInfo[] | undefined;
    if (e.fn.k === 'name' && !e.fn.std && !e.fn.of && !e.fn.name.includes('::') && !this.packs.has(e.fn.name) && !this.find(e.fn.name) && !this.memberHere(e.fn.name) && !this.named(e.fn.name).length) {
      // C++ also looks in the namespace that the arguments come from.
      near = this.nearby(e.fn.name, this.args(e.args).map((x) => ({ ...x })));
      if (!near.length) near = undefined;
    }
    const callee: Ex = near ? { src: this.src(e.fn), line: e.line, type: 'function', name: (e.fn as { name: string }).name, ev: () => 0n, show: () => '' } : this.expr(e.fn);
    if (isRandom(callee.type)) return this.roll(callee, e.args.map((a) => this.expr(a)), { ...base, show: () => base.src });
    if (isClass(callee.type)) return callValue(this, e, callee, this.args(e.args), { ...base, show: () => base.src });
    const isPointer = isFnPtr(callee.type) || isFunction(callee.type);
    if (!isPointer && (callee.type !== 'function' || !callee.name)) {
      throw new CppError('type', e.line, t(
        `\`${callee.src}\` is not a function, so \`()\` does not work on it.`,
        `\`${callee.src}\` مش دالة، فماينفعش بعدها \`()\`.`,
      ), {
        fix: callee.name && isNumber(callee.type)
          ? t('To multiply, write `*` between them.', 'لو قصدك ضرب، اكتب `*` بينهم.')
          : undefined,
      });
    }
    const args = callee.name === 'std::async' ? sent(this, this.args(e.args)) : this.args(e.args);
    const plain = (f: Frame) => `${callee.src}(${args.map((a) => a.show(f)).join(', ')})`;
    if (callee.self && callee.fns) return callFound(this, e, callee.self, callee.fns, callee.name!, args, { ...base, show: plain }, callee.targs, callee.exact);
    if (callee.name?.startsWith('std::') && !isPointer && !this.goesLibrary(callee.name.slice(5), args, callee.fns)) return this.stdCall(callee.name.slice(5), args, { ...base, show: plain }, callee.targs, e);

    const fn = isPointer ? this.behind(callee, args.length, e.line) : this.choose(callee.name!, args, e.line, near ?? callee.fns, callee.targs);
    if (fn.isDeleted) throw deleted(fn, e.line);
    this.ensure(fn, e.line);
    return this.callTo(e, fn, args, { ...base, show: plain }, isPointer ? callee : undefined);
  }

  /** Whether the version written in C++ has to do it, because the built-in one only knows plain values. */
  goesLibrary(name: string, args: Ex[], fns?: FnInfo[]): boolean {
    if (!fns?.length) return false;
    if (!STD_NAMES.includes(name)) return true;
    const object = (x: Ex | undefined) => Boolean(x) && (isClass(x!.type) || cares(x!.type));
    if (name === 'find' || name === 'count') return object(args[0]) || object(args[2]) || (isIter(args[0]?.type) && isClass(itemOf(args[0].type))) || (isPtr(args[0]?.type) && isClass(pointee(args[0].type).type));
    if (name === 'max' || name === 'min') return args.length === 3 || object(args[0]) || (args.length === 2 && Boolean(args[0].build));
    if (name === 'sort' || name === 'stable_sort' || name === 'reverse' || name === 'shuffle') return isClass(args[0]?.type);
    return args.some(object);
  }

  /** The function a pointer promises: its shape is known, but which one it is comes later. */
  behind(callee: Ex, got: number, line: number): FnInfo {
    const { ret } = fnParts(callee.type);
    const params = fnParams(callee.type);
    this.arity(callee.src, got, params.length, line);
    const isRef = ret.endsWith('&');
    const isConst = isRef && ret.startsWith('const ');
    return { name: callee.src, type: ret.slice(isConst ? 6 : 0, isRef ? -1 : undefined) as Ty, params, slots: 0, line, isRef, isConst };
  }

  /** A call to one of the learner's functions, with everything it is given. */
  callTo(
    e: Expr, fn: FnInfo, args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }, pointer?: Ex, on?: { object: Ex; exact: boolean },
  ): Ex {
    const plain = base.show;
    if (!pointer && !this.called.has(fn)) this.called.set(fn, e.line);
    if (!fn.isNoexcept) this.risky = true;
    if (this.fixing && !pointer && !fn.isConstexpr && !fn.hidden && fn.what !== 'lambda') throw new NotFixed();
    const outside = !this.program.isLibrary;
    // Kept per piece of source, because a line can be compiled twice: once to run and once to narrate.
    const answers = this.answers.get(e) ?? new WeakMap<Frame, Val>();
    this.answers.set(e, answers);
    const show = (f: Frame) => {
      if (!this.gaps) return plain(f);
      const { gaps } = this;
      this.gaps = undefined;
      const unanswered = plain(f);
      this.gaps = gaps;
      answers.delete(f);
      gaps.push((frame) => {
        const v = answers.get(frame);
        return v === undefined || fn.type === 'void' ? unanswered : showValue(v, fn.type);
      });
      return `\u0001${gaps.length - 1}\u0001`;
    };
    const passed = this.pass(fn, args, e.line);
    const go = (f: Frame): Val | Ref => {
      // `const int n = ask();` was read as a normal value, so this has to be asked again.
      if (this.fixing && !pointer && !fn.isConstexpr && !fn.hidden && fn.what !== 'lambda') throw new NotFixed();
      let own = fn.real ?? fn;
      let self = on?.object.loc!(f);
      if (on && self) {
        const now = self.get();
        if (!(now instanceof Obj)) {
          if (self instanceof Cell && self.gone) throw this.danglingRef(on.object.src, self, e.line);
          throw new CppError('runtime', e.line, t(`\`${on.object.src}\` is not a finished object.`, `\`${on.object.src}\` لسه مش object كامل.`));
        }
        if (!on.exact) own = dispatch(fn, now);
      }
      if (outside && e.line < LIBRARY_LINE) this.rt.at = e.line;
      if (pointer) {
        const at = pointer.ev(f);
        if (!(at instanceof Fun) && isFunction(pointer.type)) {
          throw this.raise('bad_function_call', 'bad_function_call', new CppError('runtime', e.line, t(`\`${pointer.src}\` is empty: no function was put in it.`, `\`${pointer.src}\` فاضية: محدش حط فيها دالة.`), {
            fix: t(`Ask first: \`if (${pointer.src})\``, `اسأل الأول: \`if (${pointer.src})\``),
          }));
        }
        if (at instanceof Fun) self = at.self;
        if (!(at instanceof Fun)) {
          throw new CppError('runtime', e.line, t(`\`${pointer.src}\` holds no function yet.`, `\`${pointer.src}\` لسه مفيهاش أي دالة.`), {
            why: t('It is `nullptr`. The real program would crash.', 'فيها `nullptr`. البرنامج الحقيقي هيقع.'),
          });
        }
        own = at.info as FnInfo;
        own = own.real ?? own;
      }
      const ret = this.enter(own, passed.map((get) => get(f)), e.line, self);
      if (outside && e.line < LIBRARY_LINE) this.rt.at = e.line;
      answers.set(f, ret instanceof Ref ? ret.loc.get() ?? 0n : ret);
      return ret;
    };
    const read = (f: Frame): Val => {
      const ret = go(f);
      return ret instanceof Ref ? this.readRef(ret.loc, fn.name, e.line) : ret;
    };
    return {
      ...base,
      show,
      type: fn.type,
      calls: fn,
      loc: fn.isRef ? (f) => {
        const { loc } = go(f) as Ref;
        this.readRef(loc, fn.name, e.line, true);
        return loc;
      } : undefined,
      isConst: fn.isConst,
      moved: fn.isMove,
      busy: true,
      ev: read,
    };
  }

  /** What a reference shows, when what it names is still there. */
  readRef(loc: Loc, name: string, line: number, empty = false): Val {
    if (loc instanceof Cell && loc.gone && !loc.lent) {
      throw new CppError('runtime', line, t(`\`${name}\` handed back a reference to \`${loc.name}\`, which ended with the function.`, `\`${name}\` رجّعت reference لـ \`${loc.name}\`، ودي خلصت مع الدالة.`), {
        why: t('This is a dangling reference. Real C++ would read whatever is in that memory now.', 'ده اسمه dangling reference. C++ الحقيقي هيقرا أي حاجة موجودة في الذاكرة دي دلوقتي.'),
        fix: t('Return the value itself: drop the `&`.', 'رجّع القيمة نفسها: شيل الـ `&`.'),
      });
    }
    const v = loc.get();
    if (v === undefined && !empty) throw new CppError('runtime', line, t(`What \`${name}\` handed back was never given a value.`, `اللي \`${name}\` رجّعته لسه ماخدش أي قيمة.`));
    return v ?? 0n;
  }

  /** Lines the arguments up with the parameters: each one becomes a new box, or another name for an old one. */
  pass(fn: FnInfo, args: Ex[], line: number): ((f: Frame) => Passed)[] {
    return fn.params.map((param, i) => {
      if (i >= args.length) {
        const e = param.fallback!;
        return (f) => ({ value: e.ev({ ...f, slots: [] }) });
      }
      const stream = param.isRef && (param.type === 'ostream' || param.type === 'istream') ? streamView(this, args[i], param.type) : undefined;
      if (stream) return (f) => ({ loc: stream.loc!(f), from: stream.src });
      const arg = args[i];
      const kin = classOf(arg.type) && classOf(param.type) && isKindOf(classOf(arg.type)!, classOf(param.type)!);
      if (param.isRef && param.isMove) {
        if (arg.loc && !arg.moved && (arg.type === param.type || kin)) {
          throw new CppError('type', line, t(`\`${param.name}\` only takes something that nobody needs any more, and \`${arg.src}\` still has a name.`, `\`${param.name}\` بتاخد حاجة محدش محتاجها تاني بس، و\`${arg.src}\` لسه ليها اسم.`), {
            fix: t(`Give it away on purpose: \`std::move(${arg.src})\``, `سلّمها عن قصد: \`std::move(${arg.src})\``),
          });
        }
        const at = settle(this, arg.type === param.type || kin ? arg : this.coerce(arg, param.type, line, 'pass'));
        return (f) => ({ loc: at.loc!(f), from: arg.src });
      }
      if (param.isRef && kin && (arg.loc || cares(param.type))) {
        if (!param.isConst) this.writable(arg, line, t('This function changes its argument, so it cannot take', 'الدالة دي بتغيّر اللي بتاخده، فماينفعش تاخد'));
        const at = settle(this, arg);
        return (f) => ({ loc: at.loc!(f), from: arg.src });
      }
      if (isOpenArray(param.type)) {
        const loose = isPlainArray(arg.type) && itemType(arg.type) === itemType(param.type);
        if (!loose || !arg.loc) {
          throw new CppError('type', line, t(
            `\`${param.name}\` takes a plain array of \`${itemType(param.type)}\`, but \`${arg.src}\` is ${kindOf(arg.type).en}.`,
            `\`${param.name}\` بتاخد plain array من \`${itemType(param.type)}\`، بس \`${arg.src}\` ${kindOf(arg.type).ar}.`,
          ));
        }
        if (arg.isConst && !param.isConst) this.writable(arg, line, t('', ''));
        return (f) => ({ loc: arg.loc!(f), from: arg.src });
      }
      if (param.isRef && !param.isConst) {
        if (arg.moved && !param.isMove) {
          throw new CppError('type', line, t(`\`${param.name}\` changes what it is given, so it cannot take a temporary copy.`, `\`${param.name}\` بتغيّر اللي بتاخده، فماينفعش تاخد نسخة مؤقتة.`), {
            why: t('A `&` parameter needs the variable itself. A thread gets copies, unless you say otherwise.', 'الـ parameter اللي عليه `&` عايز المتغير نفسه. والـ thread بياخد نسخ، إلا لو قلتله غير كده.'),
            fix: t('For a thread write `std::ref(x)`. Otherwise leave out `std::move`.', 'مع الـ thread اكتب `std::ref(x)`. وغير كده شيل `std::move`.'),
          });
        }
        const loc = this.writable(arg, line, t('This function changes its argument, so it cannot take', 'الدالة دي بتغيّر اللي بتاخده، فماينفعش تاخد'));
        if (arg.type !== param.type) {
          throw new CppError('type', line, t(
            `\`${param.name}\` is a \`${written(param.type)}&\`, so it needs a \`${written(param.type)}\` variable.`,
            `\`${param.name}\` نوعها \`${written(param.type)}&\`، فلازم تاخد متغير \`${written(param.type)}\`.`,
          ));
        }
        return (f) => ({ loc: loc(f), from: arg.src });
      }
      if (param.isRef && arg.loc && arg.type === param.type) return (f) => ({ loc: arg.loc!(f), from: arg.src });
      const value = this.own(this.coerce(arg, param.type, line, 'pass'), param.type);
      if (param.isRef && cares(param.type)) {
        const at = settle(this, value);
        return (f) => ({ loc: at.loc!(f), from: arg.src });
      }
      return (f) => ({ value: value.ev(f) });
    });
  }

  /** Runs a function: a new frame, its parameters, its lines, and back. */
  enter(own: FnInfo, given: Passed[], line: number, self?: Loc): Val | Ref {
    const { rt } = this;
    const { owner } = own;
    const isLambda = own.what === 'lambda';
    const name = isLambda ? 'lambda' : owner ? `${written(owner.name)}::${own.name === 'operator T' ? `operator ${written(own.type)}` : own.name}` : written(own.name);
    const callFrame: Frame = { fn: name, slots: new Array(Math.min(own.slots, 1000)), live: [], self, hidden: own.hidden };
    if (own.finish) this.ensure(own, line);
    if (!own.run) {
      throw new CppError('runtime', line, t(`\`${name}\` has no body to run.`, `\`${name}\` ملهاش جسم يشتغل.`), {
        why: own.isPure ? t('It is pure virtual, and the object is not finished yet.', 'هي pure virtual، والـ object لسه مخلصش.') : undefined,
      });
    }
    const top = rt.frames.length;
    if (top >= MAX_DEPTH) {
      throw new CppError('runtime', line, t(
        `\`${own.name}\` keeps calling itself and never stops.`,
        `\`${own.name}\` عمالة تنادي نفسها ومش بتوقف.`,
      ), {
        why: t(
          'Every call takes some memory. The real program would run out and crash: a stack overflow.',
          'كل نداء بياخد حتة من الذاكرة. البرنامج الحقيقي هيخلصها ويقع، وده اسمه stack overflow.',
        ),
        fix: t('Add a case that returns without calling itself.', 'حط حالة بترجع من غير ما تنادي نفسها.'),
      });
    }
    rt.enter(callFrame);
    if (self && owner && !isLambda && !own.isStatic) rt.born(callFrame, { name: '*this', type: tyOf(owner), isConst: Boolean(own.keeps), loc: self, kept: true, refTo: self instanceof Cell && !['temporary', 'part', 'copy', 'object'].includes(self.name) ? self.name : (self as Loc).label });
    own.params.forEach((param, i) => {
      const { loc, value, from } = given[i];
      const target = loc ?? new Cell(param.name.replace('#', ' '), param.type, param.isConst, value);
      if (!loc && param.isRef && target instanceof Cell) target.lent = true;
      callFrame.slots[i] = target;
      // A copy made for the call lives until the whole line is done.
      const passing = !loc && (cares(param.type) || (param.isRef && own.hidden)) && target instanceof Cell;
      if (passing) rt.temps.push({ type: param.type, loc: target });
      if (param.name || (!loc && cares(param.type))) rt.born(callFrame, { kept: passing || undefined, name: param.name.replace('#', ' '), hidden: !param.name, type: param.type, isConst: param.isConst, loc: target, refTo: loc ? from ?? param.name : undefined });
    });
    callFrame.temps = rt.temps.length;
    if (!callFrame.hidden) {
      const cls = owner && written(owner.name);
      const more = own.params.length ? t(' with its values', ' بالقيم بتاعتها') : t('', '');
      rt.record(own.line, own.what === 'ctor'
        ? given.length === 1 && isSame(owner!, own)
          ? own.params[0].isMove
            ? t(`Build a \`${cls}\` by moving: take the insides of another one.`, `ابني \`${cls}\` بالنقل: خد اللي جوه واحدة تانية.`)
            : t(`Build a \`${cls}\` as a copy of another one.`, `ابني \`${cls}\` نسخة من واحدة تانية.`)
          : t(`Build a \`${cls}\`: its constructor runs${more.en}.`, `ابني \`${cls}\`: الـ constructor بتاعها اشتغل${more.ar}.`)
        : own.what === 'dtor'
          ? t(`A \`${cls}\` ends here, so its destructor runs.`, `\`${cls}\` خلصت هنا، فالـ destructor بتاعها اشتغل.`)
          : t(`Jump into \`${name}\`${more.en}.`, `دخلنا جوه \`${name}\`${more.ar}.`));
    }
    const signal = own.isNoexcept || own.hidden ? this.guarded(own, callFrame, line) : this.runBody(own, callFrame);
    const partial = callFrame.partial;
    callFrame.partial = undefined;
    void partial;
    rt.exit(callFrame);
    const ret = signal && typeof signal === 'object' ? signal.ret : undefined;
    if (ret === undefined && own.type !== 'void' && own.type !== 'ostream') {
      throw new CppError('runtime', own.line, t(
        `\`${own.name}\` promised to hand back \`${written(own.type)}\`, but it ended without a \`return\`.`,
        `\`${own.name}\` وعدت ترجع \`${written(own.type)}\`، بس خلصت من غير \`return\`.`,
      ), {
        why: t(
          'Real C++ would not stop here. The caller would get a random leftover.',
          'C++ الحقيقي مش هيوقفك هنا. اللي نادى الدالة هياخد أي رقم عشوائي.',
        ),
        fix: t('Make sure every path ends with `return`.', 'اتأكد إن كل طريق آخره `return`.') });
    }
    return ret ?? 0n;
  }

  private runBody(own: FnInfo, f: Frame) {
    own.setUp?.(f);
    own.begin?.(f);
    return own.run!(f);
  }

  /** Runs a function that promised not to throw, or one of the library. */
  private guarded(own: FnInfo, f: Frame, line: number) {
    try {
      return this.runBody(own, f);
    } catch (e) {
      if (e instanceof Thrown && own.isNoexcept && !own.hidden) {
        const what = this.whatOf(e.cell);
        throw new CppError('runtime', e.line, t(`An exception tried to leave \`${own.name}\`, which promised \`noexcept\`.`, `exception حاولت تخرج من \`${own.name}\`، وهي واعدة بـ \`noexcept\`.`), {
          why: t(`The program is stopped on the spot, even if there is a \`catch\` outside.${what ? ` It said: "${what}"` : ''}`, `البرنامج بيقف في مكانه، حتى لو فيه \`catch\` بره.${what ? ` كانت بتقول: "${what}"` : ''}`),
        });
      }
      if (e instanceof CppError && e.diagnostic.line >= LIBRARY_LINE && line < LIBRARY_LINE) {
        const { diagnostic: d } = e;
        throw new CppError(d.kind, line, d.message, { why: d.why, fix: d.fix });
      }
      throw e;
    }
  }

  /** How well a value fits a parameter: 0 exact, 1 widened, 2 converted, 3 text to std::string. */
  fit(arg: Ex, param: ParamInfo, simple = Boolean(this.converting)): number | undefined {
    if (this.converting === 'silent' && arg.type === 'text' && param.type === 'std::string') return undefined;
    if (isOpenArray(param.type)) return isPlainArray(arg.type) && itemType(arg.type) === itemType(param.type) ? 0 : undefined;
    if (param.isRef && (param.type === 'ostream' || param.type === 'istream') && isClass(arg.type)) return streamView(this, arg, param.type) ? 2 : undefined;
    const [from, want] = [classOf(arg.type), classOf(param.type)];
    const kin = from && want && from !== want && isKindOf(from, want);
    if (param.isRef && param.isMove) {
      if (arg.loc && !arg.moved) return undefined;
      if (arg.type === param.type) return 0;
      if (kin) return 2;
      const rank = this.fit(arg, { ...param, isMove: false, isConst: true }, simple);
      return rank && rank - 0.25;
    }
    if (param.isRef && !param.isConst) return arg.loc && !arg.isConst && !arg.moved && (arg.type === param.type || kin) ? (kin ? 2 : 0) : undefined;
    if (arg.type === 'braces') {
      if (want) return !simple && this.tries(() => arg.build!(param.type, arg.line)) ? 4 : undefined;
      if (isList(param.type) || param.type.startsWith('std::initializer_list')) return this.tries(() => arg.build!(param.type, arg.line)) ? 1 : undefined;
      return 3;
    }
    if (arg.type === param.type) return param.isRef && (!arg.loc || arg.moved || !arg.isConst) ? 0.5 : 0;
    if (kin) return 2;
    if (isFunction(param.type)) return this.tries(() => { if (!toFunction(this, arg, param.type, arg.line)) throw new CppError('type', arg.line, t('', '')); }) ? 4 : undefined;
    if (from || want) return !simple && this.tries(() => { if (!convertClass(this, arg, param.type, arg.line)) throw new CppError('type', arg.line, t('', '')); }) ? 4 : undefined;
    if (arg.type === 'text' && param.type === 'std::string') return 3;
    if (isFnPtr(param.type)) return arg.fns?.some((x) => fnType(x) === param.type) || arg.type === 'nullptr' ? 0 : undefined;
    if (isPtr(param.type)) {
      if (arg.type === 'nullptr') return 2;
      const from = decay(arg).type;
      if (from === param.type) return 0;
      if (!isPtr(from) || (pointee(from).isConst && !pointee(param.type).isConst)) return undefined;
      const [a, b] = [pointee(from).type, pointee(param.type).type];
      return a === b ? 1 : classOf(a) && classOf(b) && isKindOf(classOf(a)!, classOf(b)!) ? 2 : undefined;
    }
    if (isIter(arg.type) && param.type === `iterator<const ${arg.type.slice(9)}`) return 1;
    if (!isNumber(arg.type) || !isNumber(param.type)) return undefined;
    const widened = (param.type === 'int' && ['char', 'bool', 'short'].includes(arg.type)) || (param.type === 'double' && arg.type === 'float');
    return widened ? 1 : 2;
  }

  /** Whether something can be compiled at all. */
  tries(run: () => unknown): boolean {
    const n = this.warnings.length;
    try {
      run();
      return true;
    } catch (e) {
      if (e instanceof CppError) return false;
      throw e;
    } finally {
      this.warnings.length = n;
    }
  }

  fitsItem(x: Expr, type: Ty): boolean {
    const e = this.peekExpr(x);
    if (e.build && !isClass(type)) return isList(type) && Boolean(e.items) && e.items!.every((y) => this.fitsItem(y, itemType(type)));
    return this.fit(e, { name: '', type, isRef: false, isConst: false }) !== undefined;
  }

  deduce(fn: FnInfo, args: Ex[], given: Bound[] | undefined, line: number) {
    const home = (fn.owner?.home ?? fn.home ?? this) as Compiler;
    return home.apart({ ns: spaceOf(fn.owner?.template ?? fn.owner?.name ?? fn.name), binds: fn.binds ?? new Map(), self: fn.owner }, () => deduce(home, fn, args, given, line));
  }

  /** Why no template could be filled in. */
  private noFill(name: string, all: FnInfo[], args: Ex[], line: number): CppError {
    const [fn] = all;
    const decl = fn.recipe!;
    const names = decl.template!.map((x) => x.name.replace(/^auto:/, 'auto '));
    const shared = decl.template!.find((p) => decl.params.filter((x) => x.type.name === p.name).length > 1);
    const types = [...new Set(args.map((x) => `\`${written(x.type)}\``))].join(', ');
    const asks = decl.template!.find((x) => x.concept)?.concept?.name ?? (decl.requires && (fn.home as Compiler | undefined ?? this).src(decl.requires));
    if (args.length < decl.params.filter((x) => !x.fallback && !x.type.pack).length || (args.length > decl.params.length && !decl.params.some((x) => x.type.pack))) {
      return new CppError('type', line, t(`\`${name}\` takes ${decl.params.length} value(s), but got ${args.length}.`, `\`${name}\` بتاخد ${decl.params.length} قيمة، بس وصلها ${args.length}.`));
    }
    if (shared && new Set(args.map((x) => x.type)).size > 1) {
      return new CppError('type', line, t(`C++ cannot work out \`${shared.name}\` for \`${name}\`: it got ${types}.`, `C++ مش عارفة تحدد \`${shared.name}\` في \`${name}\`: وصلها ${types}.`), {
        why: t(`\`${shared.name}\` can only be one type, and it never converts while guessing.`, `\`${shared.name}\` لازم يبقى نوع واحد، وهي مش بتحوّل وهي بتخمّن.`),
        fix: t(`Say it yourself: \`${name}<double>(...)\``, `قولها بنفسك: \`${name}<double>(...)\``),
      });
    }
    if (asks) {
      return new CppError('type', line, t(`${types || `\`${name}\``} does not meet what \`${name}\` asks for: \`${asks}\`.`, `${types || `\`${name}\``} مش محقق شرط \`${name}\`: \`${asks}\`.`), {
        why: t('A concept is a promise about the type. This one does not keep it.', 'الـ concept شرط على النوع، والنوع ده مش محققه.'),
      });
    }
    return new CppError('type', line, t(`C++ cannot work out ${names.map((x) => `\`${x}\``).join(', ')} for \`${name}\`.`, `C++ مش عارفة تحدد ${names.map((x) => `\`${x}\``).join('، ')} في \`${name}\`.`), {
      fix: t(`Write it between \`< >\`: \`${name}<int>(...)\``, `اكتبها بين \`< >\`: \`${name}<int>(...)\``),
    });
  }

  /** Picks the function a call means, the way C++ does when several share a name. */
  choose(name: string, args: Ex[], line: number, given = this.named(name), targs?: Bound[], extra?: (fn: FnInfo) => number): FnInfo {
    let all = given;
    const made = new Map<FnInfo, FnInfo>();
    if (all.some((x) => x.recipe)) {
      const plain = targs ? [] : all.filter((x) => !x.recipe);
      const filled = all.filter((x) => x.recipe).flatMap((x) => {
        const binds = this.deduce(x, args, targs, line);
        if (!binds) return [];
        const fn = makeFunction(this, x, binds, line);
        made.set(fn, x);
        return [fn];
      });
      if (!plain.length && !filled.length) throw this.noFill(name, all.filter((x) => x.recipe), args, line);
      all = [...plain, ...filled];
      if (all.length === 1 && filled.length) return all[0];
    } else if (targs) {
      throw new CppError('type', line, t(`\`${name}\` is not a template, so it takes no \`< >\`.`, `\`${name}\` مش template، فمش بتاخد \`< >\`.`));
    }
    const right = all.filter((fn) => args.length >= needed(fn) && args.length <= fn.params.length);
    if (all.length === 1 || right.length === 0) {
      const [fn] = all;
      if (right.length) return fn;
      const [min, max] = [needed(fn), fn.params.length];
      const want = min === max ? `${max}` : `${min}-${max}`;
      const list = all.map((x) => `\`${signature(x)}\``).join(', ');
      throw new CppError('type', line, all.length > 1
        ? t(`No \`${name}\` takes ${args.length} value(s).`, `مفيش \`${name}\` بتاخد ${args.length} قيمة.`)
        : t(`\`${name}\` takes ${want} value(s), but got ${args.length}.`, `\`${name}\` بتاخد ${want} قيمة، بس وصلها ${args.length}.`), {
        fix: t(`Match what was written: ${list}`, `امشي على اللي مكتوب: ${list}`),
      });
    }
    if (right.length === 1) return right[0];

    const fits = right
      .map((fn) => ({ fn, ranks: [...args.map((a, i) => this.fit(a, fn.params[i])), extra?.(fn) ?? 0] }))
      .filter((c): c is { fn: FnInfo; ranks: number[] } => c.ranks.every((r) => r !== undefined));
    const best = fits.filter((c) => fits.every((o) =>
      o === c || (c.ranks.every((r, i) => r <= o.ranks[i]) && c.ranks.some((r, i) => r < o.ranks[i]))));
    if (best.length === 1) return best[0].fn;
    if (made.size && fits.length > 1) {
      // Of two equally good ones, the plain function wins, and then the template that says more.
      const top = fits.filter((c) => !fits.some((o) => o.ranks.every((r, i) => r <= c.ranks[i]) && o.ranks.some((r, i) => r < c.ranks[i])));
      const plain = top.filter((c) => !made.has(c.fn));
      if (plain.length === 1) return plain[0].fn;
      const size = (c: { fn: FnInfo }) => detail(made.get(c.fn)!.recipe!);
      const sorted = [...top].filter((c) => made.has(c.fn)).sort((a, b) => size(b) - size(a));
      if (!plain.length && sorted.length && (sorted.length === 1 || size(sorted[0]) > size(sorted[1]))) return sorted[0].fn;
    }
    const list = right.map((x) => `\`${signature(x)}\``).join(', ');
    throw new CppError('type', line, fits.length
      ? t(`C++ cannot choose which \`${name}\` you mean.`, `C++ مش عارفة إنت قصدك أنهي \`${name}\`.`)
      : t(`No \`${name}\` accepts these types.`, `مفيش \`${name}\` بتقبل الأنواع دي.`), {
      why: fits.length
        ? t('More than one fits equally well, and C++ never guesses.', 'فيه أكتر من واحدة مناسبة بنفس الدرجة، وC++ مابتخمنش.')
        : undefined,
      fix: t(`Pass exactly the types of one of them: ${list}`, `ابعت نفس أنواع واحدة منهم: ${list}`),
    });
  }

  arity(name: string, got: number, want: number, line: number) {
    if (got === want) return;
    throw new CppError('type', line, t(
      `\`${name}\` takes ${want} value(s), but got ${got}.`,
      `\`${name}\` بتاخد ${want} قيمة، بس وصلها ${got}.`,
    ));
  }

  /** `std::format("{} is {}", name, age)` */
  format(args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    const { line } = base;
    this.needs('format', 'std::format', line);
    const [first, ...rest] = args;
    const text = first && (first.type === 'text' || first.type === 'std::string') ? this.constant(ready(first)) : undefined;
    if (typeof text !== 'string') {
      throw new CppError('type', line, t('The first thing in `std::format` must be a fixed text.', 'أول حاجة في `std::format` لازم تبقى نص ثابت.'), {
        why: t('The compiler checks it against your values before the program ever runs.', 'الـ compiler بيراجعه على القيم بتاعتك قبل ما البرنامج يشتغل.'),
        fix: t('Write the text right there: `std::format("{}", x)`', 'اكتب النص في مكانه: `std::format("{}", x)`'),
      });
    }
    const pieces = readFormat(text);
    if (typeof pieces === 'string') {
      const [en, ar] = {
        open: ['A `{` in the text is never closed properly.', 'فيه `{` في النص مش مقفولة صح.'],
        close: ['There is a `}` too many in the text.', 'فيه `}` زيادة في النص.'],
        spec: ['What stands after the `:` is not a valid format.', 'اللي بعد الـ `:` مش format صح.'],
        mixed: ['Either number all the `{}` or none of them.', 'يا ترقّم كل الـ `{}` يا ماترقّمش ولا واحدة.'],
      }[pieces];
      throw new CppError('type', line, t(en, ar), { fix: t('For a real brace write it twice: `{{` or `}}`.', 'لو عايز القوس نفسه اكتبه مرتين: `{{` أو `}}`.') });
    }
    const most = Math.max(-1, ...pieces.flatMap((x) => (typeof x === 'string' ? [] : [x.arg, ...[x.spec.width, x.spec.precision].flatMap((y) => (typeof y === 'object' ? [y.arg] : []))])));
    if (most >= rest.length) {
      throw new CppError('type', line, t(`The text asks for ${most + 1} value(s), but got ${rest.length}.`, `النص عايز ${most + 1} قيمة، بس وصله ${rest.length}.`), {
        fix: t('Every `{}` needs a value behind the text.', 'كل `{}` محتاجة قيمة بعد النص.'),
      });
    }
    const at = { line, start: 0, end: 0 };
    const all = rest.map((x): { type: Ty; ev: (f: Frame) => Val } => {
      if (isNumber(x.type) || isText(x.type)) return x;
      if (x.type === 'class std::string_view') return this.expr({ k: 'call', fn: { k: 'member', object: ready(x), name: '__text', ...at }, args: [], ...at });
      if (x.type.startsWith('class std::chrono::')) return this.expr({ k: 'call', fn: { k: 'name', name: 'std::chrono::__say', std: false, ...at }, args: [ready(x)], ...at });
      throw new CppError('type', line, t(`\`std::format\` does not know how to write a \`${written(x.type)}\`.`, `\`std::format\` مش عارفة تكتب \`${written(x.type)}\`.`), {
        fix: t('Give it one of the values inside, or turn it into text first.', 'اديها قيمة من اللي جواه، أو حوّله لنص الأول.'),
      });
    });
    for (const piece of pieces) {
      if (typeof piece === 'string' || !piece.spec.type) continue;
      const { type, src } = { ...all[piece.arg], src: rest[piece.arg].src };
      if (!allowed(type).includes(piece.spec.type)) {
        throw new CppError('type', line, t(`\`${piece.spec.type}\` does not fit \`${src}\`, which is a \`${written(type)}\`.`, `\`${piece.spec.type}\` مش مناسبة لـ \`${src}\`، ودي \`${written(type)}\`.`));
      }
    }
    return {
      ...base,
      type: 'std::string',
      ev: (f) => {
        const vs = all.map((x) => x.ev(f));
        const size = (x: number | { arg: number } | undefined) => (typeof x === 'object' ? Number(vs[x.arg] as bigint) : x);
        return pieces.map((x) => (typeof x === 'string' ? x : formatOne(vs[x.arg], all[x.arg].type, x.spec, size(x.spec.width), size(x.spec.precision)))).join('');
      },
    };
  }

  stdCall(name: string, args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }, targs?: Bound[], e?: Expr): Ex {
    const { line } = base;
    if (name === 'move' || name === 'forward' || name === 'as_const' || name === 'ref' || name === 'cref') {
      this.needs(name === 'ref' || name === 'cref' ? 'functional|thread|future' : 'utility|memory|string|vector|algorithm|map|set|unordered_map|unordered_set|iostream|functional|tuple|optional|deque|list|queue|stack', `std::${name}`, line);
      this.arity(`std::${name}`, args.length, 1, line);
      const [x] = args;
      const moves = name === 'move' || (name === 'forward' && !targs?.[0]?.isRef);
      return { ...x, ...base, literal: undefined, byRef: name === 'ref' || name === 'cref' || undefined, moved: moves || undefined, isConst: x.isConst || name === 'as_const' || name === 'cref' };
    }
    if ((name === 'get' || name === 'get_if' || name === 'holds_alternative') && targs) return this.getPart(args, targs[0], base, name);
    if (name === '__now') return { ...base, type: 'long long', ev: () => BigInt(Math.round(performance.now() * 1e6)) + this.rt.slept };
    if (name === '__wall') return { ...base, type: 'long long', ev: () => BigInt(Date.now()) * 1_000_000n + this.rt.slept };
    // Nobody waits here for real: only the clock moves on.
    if (name === '__nap') return { ...base, type: 'void', ev: (f) => { const n = args[0].ev(f) as bigint; if (n > 0n) this.rt.slept += n; return 0n; } };
    // Threads run one after the other here. Each one starts with the clock of its creator, and `join` waits for the later one.
    if (name === '__clock') return { ...base, type: 'long long', ev: (f) => { const now = this.rt.slept; const to = args[0].ev(f) as bigint; if (to >= 0n) this.rt.slept = to; return now; } };
    if (name === '__wake') return { ...base, type: 'void', ev: (f) => { const end = args[0].ev(f) as bigint; if (end > this.rt.slept) this.rt.slept = end; return 0n; } };
    if (name === '__caught') {
      return { ...base, type: 'long long', ev: () => {
        const now = this.rt.handling[this.rt.handling.length - 1];
        this.rt.rethrown.add(now);
        return BigInt(this.rt.saved.push(now) - 1);
      } };
    }
    if (name === '__again') return { ...base, type: 'void', ev: (f) => { const x = this.rt.saved[Number(args[0].ev(f))]; this.rt.rethrown.delete(x); throw x; } };
    if (name === 'format') return this.format(args, base);
    if (name === '__stop') return { ...base, type: 'void', ev: (f) => { throw stopped(String(args[0].ev(f)), this.rt.at); } };
    if (name === '__load') {
      // 0: the text of a file. 1: the names in a folder, one per line.
      return { ...base, type: 'std::string', ev: (f) => {
        const file = tidyPath(args[1].ev(f) as string);
        const { files, folders } = this.rt;
        if (args[0].ev(f) === 0n) return files.get(file) ?? '';
        const inside = file === '.' || !file ? '' : `${file}/`;
        const names = [...files.keys(), ...folders].filter((x) => x !== file && x.startsWith(inside) && !x.slice(inside.length).includes('/'));
        return names.sort().join('\n');
      } };
    }
    if (name === '__save') return { ...base, type: 'void', ev: (f) => { this.rt.save(tidyPath(args[0].ev(f) as string), args[1].ev(f) as string); return 0n; } };
    if (name === '__disk') {
      return { ...base, type: 'bool', ev: (f) => {
        const what = Number(args[0].ev(f));
        const file = tidyPath(args[1].ev(f) as string);
        const { rt } = this;
        const { files, folders } = rt;
        const isFolder = folders.has(file) || file === '.' || file === '';
        const home = file.includes('/') ? file.slice(0, file.lastIndexOf('/')) : '';
        const hasHome = !home || folders.has(home);
        if (what === 0) return files.has(file) ? 1n : 0n;
        if (what === 1) return isFolder ? 1n : 0n;
        if (what === 2) return hasHome && !isFolder ? 1n : 0n;
        if (what === 3) {
          if (files.has(file)) rt.save(file, undefined);
          else if (folders.has(file)) folders.delete(file);
          else return 0n;
          return 1n;
        }
        if (isFolder || files.has(file) || !hasHome) return 0n;
        folders.add(file);
        return 1n;
      } };
    }
    if (name === '__hash') {
      const [x] = args;
      if (!isNumber(x.type) && !isText(x.type) && !isEnum(x.type) && !isPtr(x.type)) {
        throw new CppError('type', line, t(`C++ has no hash for a \`${written(x.type)}\`.`, `C++ معندهاش hash لـ \`${written(x.type)}\`.`), {
          why: t('An unordered container turns every key into a number first. It can do that for numbers and text.', 'الـ unordered containers بتحوّل كل key لرقم الأول. وده جاهز للأرقام والنصوص بس.'),
          fix: t('Use `std::map` or `std::set` and write `operator<`, or write a hash of your own.', 'استخدم `std::map` أو `std::set` واكتب `operator<`، أو اكتب hash بنفسك.'),
        });
      }
      return { ...base, type: 'unsigned long long', ev: (f) => hashOf(x.ev(f), x.type) };
    }
    if (name === '__prime') return { ...base, type: 'unsigned long long', ev: (f) => { const n = args[0].ev(f) as bigint; return PRIMES.find((x) => x >= n) ?? n; } };
    const need = (n: number) => this.arity(`std::${name}`, args.length, n, line);
    if (name in MATH1) {
      need(1);
      this.needs('cmath', `std::${name}`, line);
      const x = this.coerce(args[0], 'double', line, 'pass');
      return { ...base, type: 'double', ev: (f) => MATH1[name](x.ev(f) as number) };
    }
    if (name in CHARS) {
      need(1);
      this.needs('cctype', `std::${name}`, line);
      const c = this.coerce(args[0], 'int', line, 'pass');
      return { ...base, type: 'int', ev: (f) => BigInt(CHARS[name](Number(c.ev(f)))) };
    }
    switch (name) {
      case 'pow': {
        need(2);
        this.needs('cmath', 'std::pow', line);
        const [a, b] = args.map((x) => this.coerce(x, 'double', line, 'pass'));
        return { ...base, type: 'double', ev: (f) => (a.ev(f) as number) ** (b.ev(f) as number) };
      }
      case 'abs': {
        need(1);
        const [x] = args;
        if (!isNumber(x.type)) this.coerce(x, 'double', line, 'pass');
        const type = isInt(x.type) ? commonType(x.type, 'int') : x.type;
        return {
          ...base,
          type,
          ev: (f) => {
            const v = convert(x.ev(f), type);
            return typeof v === 'bigint' ? this.checked(v < 0n ? -v : v, type, line) : Math.abs(v as number);
          },
        };
      }
      case 'max':
      case 'min': {
        if (args.length === 1 && args[0].build) {
          this.needs('algorithm', `std::${name}({...})`, line);
          const all = this.guessList(args[0], line);
          return {
            ...base,
            type: itemType(all.type),
            ev: (f) => (all.ev(f) as List).items.reduce((x, y) => ((name === 'max' ? x! < y! : y! < x!) ? y : x))!,
          };
        }
        need(2);
        const [a, b] = args;
        if (a.type !== b.type) {
          throw new CppError('type', line, t(
            `\`std::${name}\` needs both values to have the same type. These are \`${a.type}\` and \`${b.type}\`.`,
            `\`std::${name}\` لازم القيمتين يبقوا نفس النوع. دول \`${a.type}\` و\`${b.type}\`.`,
          ));
        }
        return {
          ...base,
          type: a.type,
          ev: (f) => {
            const [x, y] = [a.ev(f), b.ev(f)];
            return name === 'max' ? (x < y ? y : x) : y < x ? y : x;
          },
        };
      }
      case 'swap': {
        need(2);
        const [a, b] = args.map((x) => this.writable(x, line, t('You cannot swap', 'ماينفعش تبدّل')));
        let told = t('Swapped.', 'اتبدلوا.');
        if (args[0].type !== args[1].type) {
          throw new CppError('type', line, t(
            '`std::swap` needs two variables of the same type.',
            '`std::swap` محتاجة متغيرين من نفس النوع.',
          ));
        }
        return {
          ...base,
          type: 'void',
          ev: (f) => {
            const [p, q] = [a(f), b(f)];
            const [x, y] = [clone(p.get() ?? args[0].ev(f)), clone(q.get() ?? args[1].ev(f))];
            p.set(y);
            q.set(x);
            const [m, n] = [labelOf(args[0], p), labelOf(args[1], q)];
            const [v, w] = [showValue(y, args[0].type), showValue(x, args[1].type)];
            told = t(`Swapped: \`${m}\` is now ${v}, and \`${n}\` is ${w}.`, `اتبدلوا: \`${m}\` بقت ${v}، و\`${n}\` بقت ${w}.`);
            return 0n;
          },
          tells: () => told,
        };
      }
      case 'to_string': {
        need(1);
        const [x] = args;
        if (!isNumber(x.type)) {
          throw new CppError('type', line, t('`std::to_string` turns numbers into text.', '`std::to_string` بتحوّل الأرقام لنص.'), {
            fix: isText(x.type) ? t('This is already text.', 'ده نص أصلًا.') : undefined,
          });
        }
        const type = isInt(x.type) ? commonType(x.type, 'int') : x.type;
        return {
          ...base,
          type: 'std::string',
          ev: (f) => printValue(convert(x.ev(f), type), type, { precision: 6, fixed: true, boolalpha: false }),
        };
      }
      case 'stoi':
      case 'stoll':
      case 'stod': {
        if (args.length !== 2) need(1);
        // The second one learns how many characters were used.
        const used = args[1] && args[1].type !== 'nullptr' ? deref(this, args[1], { src: args[1].src, line }).loc : undefined;
        const x = this.coerce(args[0], 'std::string', line, 'pass');
        return {
          ...base,
          type: name === 'stoi' ? 'int' : name === 'stoll' ? 'long long' : 'double',
          ev: (f) => {
            const s = x.ev(f) as string;
            const m = name !== 'stod' ? s.match(/^\s*[+-]?\d+/) : s.match(/^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/);
            if (!m) {
              throw this.raise('invalid_argument', name, new CppError('runtime', line, t(
                `\`"${fromBytes(s)}"\` does not start with a number.`,
                `\`"${fromBytes(s)}"\` مش بادئة برقم.`,
              )));
            }
            used?.(f).set(BigInt(m[0].length));
            if (name === 'stod') return Number(m[0]);
            const n = BigInt(m[0].trim());
            const size = name === 'stoi' ? 32 : 64;
            if (BigInt.asIntN(size, n) === n) return n;
            throw this.raise('out_of_range', name, this.caught(() => this.checked(n, name === 'stoi' ? 'int' : 'long long', line)));
          },
        };
      }
      case 'setw': {
        need(1);
        this.needs('iomanip', 'std::setw', line);
        const n = this.coerce(args[0], 'int', line, 'pass');
        return { ...base, type: 'manip', ev: (f) => ((this.rt.out.width = Number(n.ev(f))), 0n) };
      }
      case 'setfill': {
        need(1);
        this.needs('iomanip', 'std::setfill', line);
        const c = this.coerce(args[0], 'char', line, 'pass');
        return { ...base, type: 'manip', ev: (f) => ((this.rt.out.fill = convert(c.ev(f), 'std::string') as string), 0n) };
      }
      case 'sort':
      case 'stable_sort':
      case 'reverse':
      case 'shuffle':
      case 'count':
      case 'find':
        return this.rowCall(name, args, base);
      case 'begin':
      case 'end': {
        need(1);
        const [x] = args;
        if (isOpenArray(x.type)) throw this.lostSize(x, line);
        if (isPlainArray(x.type)) {
          const p = decay(x);
          return { ...p, ...base, ev: (f) => (name === 'begin' ? p.ev(f) : new Ptr((p.ev(f) as Ptr).place, fixedSize(x.type))) };
        }
        if (isClass(x.type)) return callMember(this, e!, x, name, [], base);
        if (!isList(x.type) && x.type !== 'std::string') throw this.notYet(base.src, line);
        const row = this.rowOf(x, line);
        return { ...base, type: `iterator<${x.isConst ? 'const ' : ''}${x.type}>`, ev: (f) => new Iter(row(f), name === 'begin' ? 0 : this.lengthOf(x.ev(f))) };
      }
      case 'size': {
        need(1);
        const [x] = args;
        if (isOpenArray(x.type)) throw this.lostSize(x, line);
        if (isClass(x.type)) return callMember(this, e!, x, name, [], base);
        if (x.type !== 'std::string' && !isList(x.type)) {
          throw new CppError('type', line, t(`\`${x.src}\` has no size.`, `\`${x.src}\` ملهاش عدد.`));
        }
        return { ...base, type: 'unsigned long long', ev: (f) => BigInt(this.lengthOf(x.ev(f))) };
      }
      case 'setprecision': {
        need(1);
        this.needs('iomanip', 'std::setprecision', line);
        const n = this.coerce(args[0], 'int', line, 'pass');
        return { ...base, type: 'manip', ev: (f) => ((this.rt.out.format.precision = Number(n.ev(f))), 0n) };
      }
      case 'string': {
        if (args.length === 1) return { ...((isClass(args[0].type) && convertClass(this, args[0], 'std::string', line, 'asked')) || this.coerce(args[0], 'std::string', line)), ...base, literal: false };
        if (args.length === 2) return this.construct('std::string', args, base);
        need(0);
        return { ...base, type: 'std::string', ev: () => '' };
      }
      case 'getline': {
        if (args.length !== 3) need(2);
        const from = streamView(this, args[0], 'istream') ?? args[0];
        const into = args[1];
        const until = args[2] && this.coerce(args[2], 'char', line, 'pass');
        if (from.type !== 'istream' || into.type !== 'std::string') {
          throw new CppError('type', line, t(
            '`std::getline` needs `std::cin` and a `std::string` variable.',
            '`std::getline` محتاجة `std::cin` ومتغير `std::string`.',
          ), { fix: t('Like this: `std::getline(std::cin, name);`', 'كده: `std::getline(std::cin, name);`') });
        }
        const loc = this.writable(into, line, t('`std::getline` cannot store into', '`std::getline` ماينفعش تخزن في'));
        const part: Part = { ex: into };
        const ev = (f: Frame): In => {
          const source = from.ev(f) as In;
          if (source.failed) return source;
          const { text, pos } = source;
          if (pos >= text.length) {
            this.outOfInput(source, line);
            return source;
          }
          const end = text.indexOf(until ? String.fromCharCode(Number(BigInt.asUintN(8, until.ev(f) as bigint))) : '\n', pos);
          (part.into = loc(f)).set(text.slice(pos, end === -1 ? undefined : end));
          source.pos = end === -1 ? text.length : end + 1;
          if (end === -1) source.eof = true;
          return source;
        };
        return {
          ...base,
          type: 'istream',
          parts: [part],
          ev,
          loc: (f) => this.streamLoc(base.src, ((v) => () => v)(ev(f))),
        };
      }
      default:
        throw new CppError('type', line, t(`\`std::${name}\` is not a function.`, `\`std::${name}\` مش دالة.`));
    }
  }

  /** The few actions of `std::cout` and its family that are not `<<`. */
  outputMethod(name: string, of: Ex, args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }): Ex | undefined {
    const { line } = base;
    if (name === 'put') {
      this.arity('.put', args.length, 1, line);
      const c = this.coerce(args[0], 'char', line, 'pass');
      return { ...base, type: 'ostream', parts: [], ev: (f) => { const out = of.ev(f) as Out; out.write(printValue(c.ev(f), 'char', out.format)); return out; } };
    }
    if (name === 'flush') return { ...base, type: 'ostream', parts: [], ev: (f) => of.ev(f) };
    if (name === 'good' || name === 'fail') return { ...base, type: 'bool', ev: () => (name === 'good' ? 1n : 0n) };
    if (name === 'precision' && args.length === 1) {
      const n = this.coerce(args[0], 'int', line, 'pass');
      return { ...base, type: 'void', ev: (f) => { (of.ev(f) as Out).format.precision = Number(n.ev(f)); return 0n; } };
    }
    return undefined;
  }

  /** Asking `std::cin` how it is doing, and repairing it. */
  inputMethod(
    name: string,
    of: Ex,
    args: Ex[],
    base: { src: string; line: number; show: (f: Frame) => string },
  ): Ex | undefined {
    const { line } = base;
    switch (name) {
      case 'fail':
      case 'good':
      case 'eof':
        this.arity(`.${name}`, args.length, 0, line);
        return { ...base, type: 'bool', ev: (f) => { const from = of.ev(f) as In; return (name === 'fail' ? from.failed : name === 'eof' ? from.eof : !from.failed && !from.eof) ? 1n : 0n; } };
      case 'get':
      case 'peek': {
        if (args.length && (name === 'peek' || args.length > 1)) this.arity(`.${name}`, args.length, 0, line);
        const into: ((f: Frame) => Loc) | undefined = !args[0] ? undefined : this.writable(args[0], line, t('`.get` cannot store into', '`.get` ماينفعش تخزن في'));
        return {
          ...base,
          type: into ? 'istream' : 'int',
          parts: into ? [] : undefined,
          ev: (f) => {
            const from = of.ev(f) as In;
            const got = from.failed || from.pos >= from.text.length ? undefined : BigInt(from.text.charCodeAt(from.pos));
            if (got === undefined) {
              from.eof = true;
              if (name === 'get') from.failed = true;
            } else if (name === 'get') from.pos++;
            if (!into) return got ?? -1n;
            if (got !== undefined) into(f).set(BigInt.asIntN(8, got));
            return from;
          },
        };
      }
      case 'clear':
        this.arity('.clear', args.length, 0, line);
        return {
          ...base,
          type: 'void',
          says: t(
            '`std::cin` works again. What was typed is still waiting.',
            '`std::cin` رجعت تشتغل، بس اللي اتكتب لسه واقف مستني.',
          ),
          ev: (f) => { const from = of.ev(f) as In; from.failed = false; from.eof = false; return 0n; },
        };
      case 'ignore': {
        if (args.length > 2) this.arity('.ignore', args.length, 2, line);
        const count = args[0] && this.coerce(args[0], 'long long', line, 'pass');
        const stop = args[1] && this.coerce(args[1], 'int', line, 'pass');
        return {
          ...base,
          type: 'void',
          says: stop
            ? t('Throw away the rest of that line.', 'ارمي باقي السطر ده.')
            : t('Throw away what was typed.', 'ارمي اللي اتكتب.'),
          ev: (f) => {
            const from = of.ev(f) as In;
            const until = stop?.ev(f);
            for (let n = count ? Number(count.ev(f)) : 1; n > 0 && !from.failed && from.pos < from.text.length; n--) {
              if (BigInt(from.text.charCodeAt(from.pos++)) === until) break;
            }
            return 0n;
          },
        };
      }
      default:
        return undefined;
    }
  }

  /** The same finger, but it walks backwards. */
  turned(forward: Ex, base: { src: string; line: number }): Ex {
    const back = this.typeOf({ name: 'std::reverse_iterator', args: [{ type: { name: `=${forward.type}`, isConst: false, isRef: false } }], isConst: false, isRef: false }, base.line);
    return build(this, classOf(back)!, { args: [forward] }, { ...base, show: () => base.src } as Parameters<typeof build>[3]);
  }

  method(e: Extract<Expr, { k: 'method' }>, base: { src: string; line: number }): Ex {
    const object = this.expr(e.object);
    if (object.type !== 'std::string' && !isList(object.type)) return this.methodOf(e, object, base);
    // The text or row is worked out once, however often the action below looks at it.
    let held: { at?: Loc; v?: Val } = {};
    const hold = <T>(run: (f: Frame) => T) => (f: Frame): T => {
      const before = held;
      held = object.loc ? { at: object.loc(f) } : { v: object.ev(f) };
      try { return run(f); } finally { held = before; }
    };
    const once: Ex = { ...object, ev: (f) => held.v ?? held.at?.get() ?? object.ev(f), loc: object.loc && ((f) => held.at ?? object.loc!(f)) };
    const made = this.methodOf(e, once, base);
    return { ...made, ev: hold(made.ev), loc: made.loc && hold(made.loc) };
  }

  methodOf(e: Extract<Expr, { k: 'method' }>, object: Ex, base: { src: string; line: number }): Ex {
    const args = this.args(e.args);
    const { line } = e;
    const show = (f: Frame) => `${object.show(f)}${e.object.k === 'unary' && e.object.arrow ? '->' : '.'}${e.name}(${args.map((a) => a.show(f)).join(', ')})`;
    if (isClass(object.type) && ['get', 'peek', 'ignore', 'put', 'flush', 'precision'].includes(e.name)) {
      const view = streamView(this, object, ['get', 'peek', 'ignore'].includes(e.name) ? 'istream' : 'ostream');
      const made = view && (view.type === 'istream' ? this.inputMethod(e.name, view, args, { ...base, show }) : this.outputMethod(e.name, view, args, { ...base, show }));
      if (made) return made;
    }
    if (isClass(object.type)) return callMember(this, e, object, e.name, args, { ...base, show }, e.targs && readArgs(this, e.targs, line));
    if (object.type === 'istream') {
      const result = this.inputMethod(e.name, object, args, { ...base, show });
      if (result) return result;
    }
    if (object.type === 'ostream') {
      const result = this.outputMethod(e.name, object, args, { ...base, show });
      if (result) return result;
    }
    if (object.type === 'istream' || object.type === 'ostream') {
      throw new CppError('unsupported', line, t(
        `\`${object.src}.${e.name}\` is real C++, but this site cannot run it yet.`,
        `\`${object.src}.${e.name}\` C++ سليم، بس الموقع لسه مش بيعرف يشغّله.`,
      ));
    }
    if (isList(object.type)) return this.listMethod(e.name, object, args, { ...base, show });
    if (isBits(object.type)) return bitsMethod(this, e.name, object, args, { ...base, show });
    if (isPtr(object.type)) {
      throw new CppError('type', line, t(`\`${object.src}\` is a pointer, so \`.\` does not reach what it points at.`, `\`${object.src}\` pointer، فـ \`.\` مش بتوصل للي بتشاور عليه.`), {
        fix: t(`Use an arrow: \`${object.src}->${e.name}()\``, `استخدم السهم: \`${object.src}->${e.name}()\``),
      });
    }
    if (object.type !== 'std::string') {
      throw new CppError('type', line, t(
        `\`${object.src}\` is \`${typeName(object.type)}\`, which has no \`.${e.name}()\`.`,
        `\`${object.src}\` نوعها \`${typeName(object.type)}\`، ومفيهاش \`.${e.name}()\`.`,
      ), { why: t('Only some types come with their own actions. `std::string` is one.', 'مش كل الأنواع ليها أوامر خاصة بيها. `std::string` واحد منهم.') });
    }
    const s = (f: Frame) => object.ev(f) as string;
    const size: Ty = 'unsigned long long';
    const edit = () => this.writable(object, line, t('You cannot change', 'ماينفعش تغير'));
    const num = (i: number) => {
      if (!args[i]) this.arity(`.${e.name}`, args.length, i + 1, line);
      return this.coerce(args[i], 'long long', line, 'pass');
    };
    const need = (n: number) => this.arity(`.${e.name}`, args.length, n, line);
    /** An action that changes the text in place, and says what it became. */
    const change = (make: (f: Frame, old: string) => string): Ex => {
      const loc = edit();
      let now = '';
      return {
        ...base,
        show,
        type: 'void',
        ev: (f) => {
          const at = loc(f);
          now = make(f, at.get() as string);
          at.set(now);
          return 0n;
        },
        tells: () => t(`\`${object.src}\` is now ${showValue(now, 'std::string')}.`, `\`${object.src}\` بقت ${showValue(now, 'std::string')}.`),
      };
    };
    /** Checks a starting position. The end itself is allowed. */
    const place = (at: Val, text: string) => {
      const i = Number(at);
      if (i >= 0 && i <= text.length) return i;
      throw new CppError('runtime', line, t(
        `\`.${e.name}\` starts at ${at === 2n ** 64n - 1n || i < 0 ? '`npos`, which means "not found"' : i}, but the text has only ${text.length} character(s).`,
        `\`.${e.name}\` بتبدأ من ${i < 0 ? '`npos`، يعني "ملقتش حاجة"' : i}، بس طول النص ${text.length}.`,
      ), { fix: i < 0 ? t('Check for `std::string::npos` before using the position.', 'اتأكد إنها مش `std::string::npos` قبل ما تستخدم المكان.') : undefined });
    };
    switch (e.name) {
      case 'size':
      case 'length':
        need(0);
        return { ...base, show, type: size, ev: (f) => BigInt(s(f).length) };
      case 'reserve': {
        // Only a promise about memory: nothing about the text changes.
        need(1);
        const count = this.coerce(args[0], 'long long', line, 'pass');
        return { ...base, show, type: 'void', ev: (f) => { s(f); this.howMany(count.ev(f), line); return 0n; } };
      }
      case 'empty':
        need(0);
        return { ...base, show, type: 'bool', ev: (f) => (s(f) ? 0n : 1n) };
      case 'at':
      case 'front':
      case 'back': {
        need(e.name === 'at' ? 1 : 0);
        const index = e.name === 'at' ? num(0) : undefined;
        const place = (f: Frame) => {
          const n = s(f).length;
          const i = index ? Number(index.ev(f)) : e.name === 'front' ? 0 : n - 1;
          if (index && (i < 0 || i >= n)) throw this.raise('out_of_range', `basic_string::at: __n (which is ${BigInt.asUintN(64, BigInt(i))}) >= this->size() (which is ${n})`, this.caught(() => this.charAt(object, i, f, line)));
          return this.charAt(object, i, f, line);
        };
        return { ...base, show, type: 'char', isConst: object.isConst, loc: object.loc && place, ev: (f) => place(f).get()! };
      }
      case 'substr': {
        const from = num(0);
        const count = args.length > 1 ? num(1) : undefined;
        return {
          ...base,
          show,
          type: 'std::string',
          ev: (f) => {
            const start = from.ev(f);
            const long = s(f).length;
            if (Number(start) > long || Number(start) < 0) throw this.raise('out_of_range', `basic_string::substr: __pos (which is ${BigInt.asUintN(64, start as bigint)}) > this->size() (which is ${long})`, this.caught(() => place(start, s(f))));
            const at = place(start, s(f));
            const n = count ? Number(count.ev(f)) : Infinity;
            return s(f).slice(at, n < 0 ? undefined : at + n);
          },
        };
      }
      case 'find':
      case 'rfind': {
        const [what] = args;
        if (args.length !== 2) need(1);
        if (what.type !== 'char') this.coerce(what, 'std::string', line, 'pass');
        const from = args.length > 1 ? num(1) : undefined;
        return {
          ...base,
          show,
          type: size,
          ev: (f) => {
            const text = convert(what.ev(f), 'std::string') as string;
            const at = from && Number(from.ev(f));
            // JavaScript would find empty text past the end. C++ says "not there".
            if (at !== undefined && e.name === 'find' && at > s(f).length) return wrap(-1n, size);
            return wrap(BigInt(e.name === 'find' ? s(f).indexOf(text, at) : s(f).lastIndexOf(text, at)), size);
          },
        };
      }
      case 'find_first_of':
      case 'find_first_not_of':
      case 'find_last_of':
      case 'find_last_not_of': {
        if (args.length !== 2) need(1);
        const what = args[0].type === 'char' ? args[0] : this.coerce(args[0], 'std::string', line, 'pass');
        const from = args.length > 1 ? num(1) : undefined;
        const first = e.name.startsWith('find_first');
        const inside = !e.name.includes('not');
        return {
          ...base,
          show,
          type: size,
          ev: (f) => {
            const text = s(f);
            const any = convert(what.ev(f), 'std::string') as string;
            const at = from ? Number(from.ev(f)) : first ? 0 : Infinity;
            for (let i = first ? at : Math.min(at, text.length - 1); i >= 0 && i < text.length; i += first ? 1 : -1) if (any.includes(text[i]) === inside) return BigInt(i);
            return wrap(-1n, size);
          },
        };
      }
      case 'starts_with':
      case 'ends_with': {
        need(1);
        const x = args[0].type === 'char' ? args[0] : this.coerce(args[0], 'std::string', line, 'pass');
        return {
          ...base,
          show,
          type: 'bool',
          ev: (f) => {
            const text = convert(x.ev(f), 'std::string') as string;
            return (e.name === 'starts_with' ? s(f).startsWith(text) : s(f).endsWith(text)) ? 1n : 0n;
          },
        };
      }
      case 'compare': {
        need(1);
        const x = this.coerce(args[0], 'std::string', line, 'pass');
        return {
          ...base,
          show,
          type: 'int',
          ev: (f) => {
            const [a, b] = [s(f), x.ev(f) as string];
            for (let i = 0; i < a.length && i < b.length; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1n : 1n;
            return BigInt(a.length - b.length);
          },
        };
      }
      case 'c_str':
      case 'data':
        need(0);
        return { ...base, show, type: 'text', ev: (f) => s(f) };
      case 'push_back': {
        need(1);
        const c = this.coerce(args[0], 'char', line, 'pass');
        return change((_, old) => old + (convert(c.ev(_), 'std::string') as string));
      }
      case 'append': {
        need(1);
        const x = this.coerce(args[0], 'std::string', line, 'pass');
        return change((f, old) => old + (x.ev(f) as string));
      }
      case 'pop_back': {
        need(0);
        return change((_, old) => {
          if (!old) throw this.emptyError(object, line);
          return old.slice(0, -1);
        });
      }
      case 'clear':
        need(0);
        return change(() => '');
      case 'insert': {
        need(2);
        const [at, x] = [num(0), this.coerce(args[1], 'std::string', line, 'pass')];
        return change((f, old) => {
          const i = place(at.ev(f), old);
          return old.slice(0, i) + (x.ev(f) as string) + old.slice(i);
        });
      }
      case 'erase': {
        if (args.length !== 2) need(1);
        if (isIter(args[0].type)) throw this.notYet(`.erase(${args[0].src})`, line);
        const [at, count] = [num(0), args.length > 1 ? num(1) : undefined];
        return change((f, old) => {
          const i = place(at.ev(f), old);
          return old.slice(0, i) + (count ? old.slice(i + Number(count.ev(f))) : '');
        });
      }
      case 'replace': {
        need(3);
        const [at, count, x] = [num(0), num(1), this.coerce(args[2], 'std::string', line, 'pass')];
        return change((f, old) => {
          const i = place(at.ev(f), old);
          return old.slice(0, i) + (x.ev(f) as string) + old.slice(i + Number(count.ev(f)));
        });
      }
      case 'begin':
      case 'end': {
        need(0);
        const row = this.rowOf(object, line);
        return { ...base, show, type: object.isConst ? 'iterator<const std::string>' : 'iterator<std::string>', ev: (f) => new Iter(row(f), e.name === 'begin' ? 0 : s(f).length) };
      }
      case 'cbegin':
      case 'cend':
        need(0);
        return this.methodOf({ ...e, name: e.name.slice(1) }, { ...object, isConst: true }, base);
      case 'rbegin':
      case 'rend':
      case 'crbegin':
      case 'crend': {
        need(0);
        const forward = this.methodOf({ ...e, name: e.name.endsWith('rbegin') ? 'end' : 'begin' }, e.name[0] === 'c' ? { ...object, isConst: true } : object, base);
        return this.turned(forward, base);
      }
      default: {
        const guess = closest(e.name, ['size', 'length', 'empty', 'at', 'front', 'back', 'substr', 'find', 'rfind', 'find_first_of', 'find_first_not_of', 'find_last_of', 'find_last_not_of', 'push_back', 'pop_back', 'append', 'clear', 'insert', 'erase', 'replace', 'starts_with', 'ends_with', 'begin', 'end']);
        throw new CppError(guess ? 'type' : 'unsupported', line, t(
          `\`std::string\` has no \`.${e.name}()\` here.`,
          `مفيش \`.${e.name}()\` في \`std::string\` هنا.`,
        ), { fix: guess ? t(`Did you mean \`.${guess}()\`?`, `قصدك \`.${guess}()\`؟`) : undefined });
      }
    }
  }

  /* Arrays, vectors and grids */

  /** The latest value handed to an action like `.push_back(...)`. */
  asked?: Val;

  lengthOf(v: Val | undefined): number {
    return v instanceof List ? v.items.length : (v as string).length;
  }

  notYet(what: string, line: number) {
    return new CppError('unsupported', line, t(
      `\`${what}\` is real C++, but this site cannot run it yet.`,
      `\`${what}\` C++ سليم، بس الموقع لسه مش بيعرف يشغّله.`,
    ), { fix: t('Solve this one with what the lessons have covered so far.', 'حل التمرين باللي اتشرح لحد دلوقتي.') });
  }

  emptyError(object: Ex, line: number) {
    return new CppError('runtime', line, t(
      `\`${object.src}\` is empty, so there is nothing to take.`,
      `\`${object.src}\` فاضية، فمفيش حاجة تتاخد منها.`,
    ), {
      why: t('Real C++ does not check this. The program could crash or go on with nonsense.', 'C++ الحقيقي مش بيتأكد من ده. البرنامج ممكن يقع أو يكمّل بكلام فاضي.'),
      fix: t(`Ask first: \`if (!${object.src}.empty())\``, `اسأل الأول: \`if (!${object.src}.empty())\``),
    });
  }

  lostSize(e: Ex, line: number) {
    return new CppError('type', line, t(
      `Inside this function, \`${e.src}\` no longer knows how many items it has.`,
      `جوه الدالة دي، \`${e.src}\` مبقتش عارفة فيها كام عنصر.`,
    ), {
      why: t('A plain array is handed over as "it starts here". The size is not sent along.', 'الـ plain array بتتبعت على إنها "بتبدأ من هنا" بس. العدد مش بيروح معاها.'),
      fix: t('Pass the size as a second parameter, or use `std::vector`.', 'ابعت العدد كـ parameter تاني، أو استخدم `std::vector`.'),
    });
  }

  /** Text kept the old C way: characters that end with a zero. */
  cText(list: List, line: number): string {
    let out = '';
    for (const x of list.items) {
      if (x === undefined) break;
      if (x === 0n) return out;
      out += convert(x, 'std::string') as string;
    }
    throw new CppError('runtime', line, t(
      'This `char` array has no `\'\\0\'` at its end, so C++ does not know where the text stops.',
      'الـ `char` array دي مفيش في آخرها `\'\\0\'`، فـ C++ مش عارفة النص بيخلص فين.',
    ), { fix: t('Use `std::string`. It keeps track of its own length.', 'استخدم `std::string`. هي بتعرف طولها لوحدها.') });
  }

  noSqueeze(e: Ex, type: Ty, line: number) {
    if (!(isFloat(e.type) && isInt(type)) && !(e.type === 'double' && type === 'float' && !e.literal)) return;
    throw new CppError('type', line, t(
      `\`{ }\` refuses to squeeze \`${e.src}\` into \`${type}\`.`,
      `\`{ }\` مش راضية تحشر \`${e.src}\` في \`${type}\`.`,
    ), {
      why: t(
        'Part of the value would be lost. With `=`, C++ would do it silently.',
        'جزء من القيمة كان هيضيع. مع `=` كانت C++ هتعملها من غير ما تقولك.',
      ),
      fix: t('Use `double`.', 'استخدم `double`.'),
    });
  }

  /** Lists skip the check that their type needs a value: their own contents say it. */
  coerceSource(e: Ex, to: Ty, line: number): Ex {
    return e.build ? e.build(to, line) : e;
  }

  /** `{1, 2, 3}` where nothing says the type: the first item decides. */
  guessList(e: Ex, line: number): Ex {
    if (!e.items!.length) throw new CppError('type', line, t('This list is empty.', 'القايمة دي فاضية.'));
    const first = this.expr(e.items![0]).type;
    return e.build!(`std::vector<${first === 'text' ? 'std::string' : first}>`, line);
  }

  /** Makes a value of type `to` out of `{ ... }`. */
  fromList(items: Expr[], to: Ty, line: number, src: string, opened = false, list?: ListExpr): Ex {
    const base = { src, line, show: () => src };
    const cls = classOf(to);
    if (cls) return build(this, cls, { list: { k: 'list', line, start: list?.start ?? 0, end: list?.end ?? 0, items, names: list?.names }, copies: true }, base);
    if (!isList(to)) {
      if (!items.length) return { ...base, type: to, literal: !isFunction(to), ev: () => zero(to) };
      if (to === 'std::string' && items.every((x) => x.k === 'char')) {
        const chars = items.map((x) => this.expr(x));
        return { ...base, type: to, ev: (f) => chars.map((c) => convert(c.ev(f), 'std::string') as string).join('') };
      }
      if (items.length > 1) {
        throw new CppError('type', line, t(
          `\`${to}\` holds one value, but \`${src}\` has ${items.length}.`,
          `\`${to}\` بيشيل قيمة واحدة، بس \`${src}\` فيها ${items.length}.`,
        ));
      }
      const x = this.expr(items[0]);
      if (!x.build) this.noSqueeze(x, to, line);
      return { ...this.own(this.coerce(x, to, line), to), loc: undefined };
    }

    const inner = itemType(to);
    const size = fixedSize(to);
    const stdArray = !isVector(to) && !isPlainArray(to);
    // std::array has one more pair of braces inside it, which may be written out.
    if (stdArray && !opened && items.length === 1 && items[0].k === 'list' && (!isList(inner) || items[0].items.every((x) => x.k === 'list'))) {
      return this.fromList(items[0].items, to, line, src, true);
    }
    if (stdArray && !opened && isList(inner) && items.length > 1 && items[0].k === 'list') {
      throw new CppError('type', line, t(
        'A `std::array` of arrays needs one more pair of `{ }` around all its rows.',
        'الـ `std::array` اللي جواها arrays محتاجة `{ }` زيادة حوالين كل الصفوف.',
      ), { fix: t('Like this: `{{ {1, 2}, {3, 4} }}`', 'كده: `{{ {1, 2}, {3, 4} }}`') });
    }
    if (size !== undefined && items.length > size) {
      throw new CppError('type', line, t(
        `There are ${items.length} values here, but only ${size} box(es).`,
        `هنا فيه ${items.length} قيم، بس عدد الصناديق ${size}.`,
      ), { fix: t('Make the array bigger, or remove the extra values.', 'كبّر الـ array، أو شيل القيم الزيادة.') });
    }
    const parts = items.map((item) => {
      const x = this.expr(item);
      if (isPlainArray(inner) && itemType(inner) === 'char' && x.type === 'text') return this.charArray(x, inner, line);
      if (isList(inner) && !x.build && !isList(x.type)) throw this.notYet(src, line);
      if (!x.build) this.noSqueeze(x, inner, x.line);
      return this.own(this.coerce(x, inner, x.line), inner);
    });
    // The real list copies its items out of the `{ }`, so they have to allow that.
    if (cares(inner) && isVector(to) && !isInitList(to) && parts.length) canCopy(this, inner, { ...parts[0], src: parts[0].src, moved: undefined }, line);
    const rest = size !== undefined && size > parts.length ? blank(this, inner, true, line, src) : undefined;
    return {
      ...base,
      type: to,
      literal: parts.every((x) => x.literal),
      ev: (f) => {
        const values: (Val | undefined)[] = parts.map((x) => clone(x.ev(f)));
        while (size !== undefined && values.length < size) values.push(rest!(f));
        return new List(values);
      },
    };
  }

  /** `char word[] = "hi"` keeps h, i and a zero that marks the end. */
  charArray(x: Ex, to: Ty, line: number): Ex {
    const size = fixedSize(to)!;
    const text = x.ev({ fn: '', slots: [], live: [] }) as string;
    if (text.length + 1 > size) {
      throw new CppError('type', line, t(
        `${x.src} needs ${text.length + 1} boxes: one for each character, and one for the \`'\\0'\` at the end.`,
        `${x.src} محتاجة ${text.length + 1} صناديق: واحد لكل حرف، وواحد للـ \`'\\0'\` اللي في الآخر.`,
      ), { fix: t('Leave the size out, and C++ counts for you: `char word[] = "hi";`', 'سيب العدد فاضي وC++ هتعدّ لوحدها: `char word[] = "hi";`') });
    }
    const chars = Array.from({ length: size }, (_, i) => BigInt.asIntN(8, BigInt(text.charCodeAt(i) || 0)));
    return { ...x, type: to, ev: () => new List([...chars]) };
  }

  /** `T name(...)` for the types that hold many values. */
  construct(type: Ty, args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    const { line } = base;
    if (isBits(type)) {
      if (args.length > 1) this.arity(written(type), args.length, 1, line);
      return args.length ? { ...this.coerce(args[0], type, line, 'pass'), ...base } : { ...base, type, ev: () => zero(type) };
    }
    if (type !== 'std::string' && !isVector(type)) {
      throw new CppError('type', line, t(`\`${type}\` is filled with \`{ }\`, not \`( )\`.`, `\`${type}\` بتتملي بـ \`{ }\`، مش \`( )\`.`), {
        fix: t('Like this: `= {1, 2, 3}`', 'كده: `= {1, 2, 3}`'),
      });
    }
    const inner = type === 'std::string' ? 'char' : itemType(type);
    if (!args.length) return { ...base, type, literal: true, ev: () => zero(type) };
    if (args.length === 1 && type === 'std::string' && isClass(args[0].type)) {
      const turned = convertClass(this, args[0], type, line, 'asked');
      if (turned) return { ...turned, ...base };
    }
    if (args.length === 1 && args[0].type === `std::initializer_list<${inner}>`) return { ...this.own({ ...args[0], type }, type), ...base, loc: undefined };
    if (args.length === 1 && (args[0].type === type || args[0].build)) return { ...this.own(this.coerce(args[0], type, line), type), ...base, loc: undefined };
    if (args.length === 2 && (isClass(args[0].type) || isPtr(args[0].type) || (isIter(args[0].type) && itemOf(args[0].type) !== inner)) && args[0].type === args[1].type) return this.gather(type, args[0], args[1], base);
    if (args.length === 2 && isIter(args[0].type) && isIter(args[1].type)) {
      const [a, b] = args.map((x) => ({ ...x, type: x.type.replace(/^iterator<const /, 'iterator<') as Ty }));
      if (a.type !== b.type || (type !== 'std::string' && a.type !== `iterator<${type}>`)) throw this.notYet(base.src, line);
      return {
        ...base,
        type,
        ev: (f) => {
          const [from, to] = [a.ev(f) as Iter, b.ev(f) as Iter];
          const items = from.row.read().slice(from.at, to.at).map((x) => (cares(inner) ? duplicate(this, inner, { get: () => x, set: () => undefined }, false, line)! : clone(x)));
          return type === 'std::string' ? items.map((c) => convert(c, 'std::string') as string).join('') : new List(items);
        },
      };
    }
    if (args.length > 2 || !isNumber(args[0].type)) {
      throw new CppError('type', line, t(
        `\`${type}\` does not know what to do with \`${base.src}\`.`,
        `\`${type}\` مش عارفة تعمل إيه بـ \`${base.src}\`.`,
      ), {
        fix: t('To list the values themselves, use `{ }`. With `( )` you write how many, then the value.', 'لو عايز تكتب القيم نفسها استخدم `{ }`. أما `( )` فبتكتب فيها العدد، وبعده القيمة.'),
      });
    }
    const count = this.coerce(args[0], 'long long', line, 'pass');
    const value = args[1] && this.coerce(args[1], inner, line, 'pass');
    if (type === 'std::string' && !value) throw this.notYet(base.src, line);
    if (cares(inner)) {
      const fresh = value ? undefined : blank(this, inner, true, line, base.src);
      const at = value && settle(this, value);
      if (value) canCopy(this, inner, { ...value, moved: undefined }, line);
      return { ...base, type, ev: (f) => {
        const n = this.howMany(count.ev(f), line);
        const from = at?.loc!(f);
        return new List(Array.from({ length: n }, () => (from ? duplicate(this, inner, from, false, line) : fresh!(f))));
      } };
    }
    return {
      ...base,
      type,
      ev: (f) => {
        const n = this.howMany(count.ev(f), line);
        const v = value ? value.ev(f) : zero(inner);
        if (type === 'std::string') return (convert(v, 'std::string') as string).repeat(n);
        return new List(Array.from({ length: n }, () => clone(v)));
      },
    };
  }

  howMany(n: Val, line: number): number {
    const count = Number(n);
    if (count >= 0 && count <= MAX_ITEMS) return count;
    throw new CppError('runtime', line, t(
      `${count} items is not a size this can have.`,
      `${count} عنصر عدد ماينفعش هنا.`,
    ), {
      why: count < 0
        ? t('A size cannot be negative. The real program would stop here too.', 'العدد ماينفعش يبقى سالب. والبرنامج الحقيقي كان هيقف هنا برضه.')
        : t('This site keeps lists small so your browser stays fast.', 'الموقع بيخلي القوايم صغيرة عشان المتصفح يفضل سريع.'),
    });
  }

  boxAt(object: Ex, i: number, f: Frame, line: number, checked: boolean): Item {
    const home = object.loc?.(f);
    const list = (home ? home.get() : object.ev(f)) as List;
    const n = list.items.length;
    if (i < 0 || i >= n) {
      const name = labelOf(object, home);
      const wrong = new CppError('runtime', line, n
        ? t(
            `\`${name}[${i}]\` does not exist. The last one is \`${name}[${n - 1}]\`.`,
            `مفيش حاجة اسمها \`${name}[${i}]\`. آخر واحد هو \`${name}[${n - 1}]\`.`,
          )
        : t(`\`${name}\` is empty, so \`${name}[${i}]\` does not exist.`, `\`${name}\` فاضية، فمفيش \`${name}[${i}]\`.`), {
        why: checked
          ? t('`.at()` checks the position, so the real program would stop here too.', '`.at()` بتتأكد من المكان، فالبرنامج الحقيقي كان هيقف هنا برضه.')
          : t(
              'Counting starts at 0. Real C++ would not warn you: it would use memory that belongs to something else.',
              'العد بيبدأ من 0. C++ الحقيقي مش هينبهك: هيستخدم ذاكرة بتاعة حاجة تانية.',
            ),
        fix: n && i === n
          ? t(`${n} item(s) means the last position is ${n - 1}. In a loop, stop with \`<\`, not \`<=\`.`, `العدد ${n} يعني آخر مكان ${n - 1}. ولو في loop، اقف بـ \`<\` مش \`<=\`.`)
          : n ? undefined : t('Add items first, for example with `.push_back()`.', 'ضيف عناصر الأول، مثلًا بـ `.push_back()`.'),
      });
      const size = BigInt.asUintN(64, BigInt(i));
      throw checked
        ? this.raise('out_of_range', isVector(object.type) ? `vector::_M_range_check: __n (which is ${size}) >= this->size() (which is ${n})` : `array::at: __n (which is ${size}) >= _Nm (which is ${n})`, wrong)
        : wrong;
    }
    this.rt.use(list, i);
    return new Item(list, i, `${labelOf(object, home)}[${i}]`);
  }

  /** `*it` */
  atIter(it: Ex, base: { src: string; line: number }): Ex {
    const type = itemOf(it.type);
    const isText = it.type.endsWith('std::string>');
    const at = (f: Frame): Loc => {
      const { row, at: i } = it.ev(f) as Iter;
      if (row.place) return follow(this, new Ptr(row.place, i), it.src, base.line);
      if (row.moved?.()) {
        throw new CppError('runtime', base.line, t(`\`${it.src}\` still points into the old place of a vector that has moved.`, `\`${it.src}\` لسه بتشاور على المكان القديم بتاع vector اتنقل.`), {
          why: t('Adding or removing items can make every iterator useless.', 'لما تضيف أو تشيل عناصر، ممكن كل الـ iterators تبقى مالهاش لازمة.'),
          fix: t('Ask for a new one with `.begin()` afterwards.', 'هات واحد جديد بـ `.begin()` بعدها.'),
        });
      }
      const n = row.read().length;
      if (i < 0 || i >= n) {
        throw new CppError('runtime', base.line, t(`\`${it.src}\` is ${i < 0 ? 'before the beginning' : 'at the end'}, so there is no item there.`, `\`${it.src}\` ${i < 0 ? 'قبل البداية' : 'واقفة عند النهاية'}، فمفيش عنصر هناك.`), {
          why: t('`.end()` is one step past the last item. Real C++ would read memory that is not yours.', '`.end()` خطوة بعد آخر عنصر. C++ الحقيقي هيقرا ذاكرة مش بتاعتك.'),
          fix: t('Compare it with `.end()` first.', 'قارنها بـ `.end()` الأول.'),
        });
      }
      this.rt.use(row.id, i);
      return isText
        ? { label: `position ${i}`, get: () => row.read()[i], set: (v) => { const all = row.read(); all[i] = v; row.write(all); } }
        : new Item(row.id as List, i, `item ${i}`);
    };
    return { ...base, type, isConst: isLocked(it.type), loc: at, ev: (f) => at(f).get()!, show: () => base.src };
  }

  /** Copies everything between two iterators of any kind into a list or a string. */
  gather(type: Ty, from: Ex, to: Ex, base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    const { line } = base;
    const inner: Ty = type === 'std::string' ? 'char' : itemType(type);
    const it = this.slotEx('it', from.type, line);
    const end = this.slotEx('end', to.type, line);
    const node = { line, start: 0, end: 0 };
    const goes = this.condition(this.expr({ k: 'binary', op: '!=', left: ready(it), right: ready(end), ...node }));
    const step = this.expr({ k: 'step', op: '++', prefix: true, arg: ready(it), ...node });
    const item = this.own(this.coerce(this.expr({ k: 'unary', op: '*', arg: ready(it), ...node }), inner, line), inner);
    const [a, b] = [this.own(from, from.type), this.own(to, to.type)];
    return {
      ...base,
      type,
      ev: (f) => {
        f.slots[it.slot] = new Cell('it', it.type, false, a.ev(f));
        f.slots[end.slot] = new Cell('end', end.type, false, b.ev(f));
        const items: Val[] = [];
        while (goes.ev(f)) {
          items.push(clone(item.ev(f)));
          this.howMany(BigInt(items.length), line);
          step.ev(f);
        }
        return type === 'std::string' ? items.map((x) => convert(x, 'std::string') as string).join('') : new List(items);
      },
    };
  }

  /** `std::get<0>(t)` */
  getPart(args: Ex[], which: Bound, base: { src: string; line: number; show: (f: Frame) => string }, name = 'get'): Ex {
    const { line } = base;
    this.arity(`std::${name}`, args.length, 1, line);
    const whole = name === 'get_if' ? deref(this, args[0], { src: args[0].src.replace(/^&/, ''), line }) : settle(this, args[0]);
    const cls = classOf(whole.type);
    if (cls?.template === 'std::variant') {
      const kinds = (cls.all as FieldInfo[]).filter((x) => /^_\d$/.test(x.name)).map((x) => itemType(x.type));
      const at = which.type !== undefined ? kinds.indexOf(which.type) : Number(which.value);
      if (!kinds[at]) {
        throw new CppError('type', line, t(`This variant can never hold ${which.type ? `a \`${written(which.type)}\`` : `a type number ${at}`}.`, `الـ variant دي عمرها ما هتشيل ${which.type ? `\`${written(which.type)}\`` : `نوع رقمه ${at}`}.`), {
          why: t(`It holds one of these: ${kinds.map((x) => `\`${written(x)}\``).join(', ')}.`, `هي بتشيل واحد من دول: ${kinds.map((x) => `\`${written(x)}\``).join('، ')}.`),
        });
      }
      if (name === 'holds_alternative') {
        const index = callMember(this, { k: 'method', object: { k: 'name', name: 'v', std: false, line, start: 0, end: 0 }, name: 'index', args: [], line, start: 0, end: 0 } as never, whole, 'index', [], base);
        return { ...base, type: 'bool', ev: (f) => (index.ev(f) === BigInt(at) ? 1n : 0n) };
      }
      const part = callMember(this, { k: 'method', object: { k: 'name', name: 'v', std: false, line, start: 0, end: 0 }, name: `__get${at}`, args: [], line, start: 0, end: 0 } as never, whole, name === 'get' ? `__get${at}` : `__if${at}`, [], base);
      return { ...part, show: base.show };
    }
    if (cls && (cls.template === 'std::pair' || cls.template === 'std::tuple')) {
      const fields = cls.all as FieldInfo[];
      const at = which.type !== undefined ? fields.findIndex((x) => x.type === which.type) : Number(which.value);
      const field = fields[at];
      if (!field) throw new CppError('type', line, t(`There is no part ${at} here. It has ${fields.length}, counted from 0.`, `مفيش حتة رقمها ${at} هنا. هما ${fields.length}، والعد من 0.`));
      return { ...use(this, whole, { field, owner: field.owner, access: 'public' }, field.name, base), show: base.show };
    }
    if (isList(whole.type) && !isVector(whole.type)) return this.box(whole, () => Number(which.value), true, base);
    throw this.notYet(base.src, line);
  }

  /** One box of a list as an expression. `where` works out its position. */
  box(object: Ex, where: (f: Frame, list: () => List) => number, checked: boolean, base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    const type = itemType(object.type);
    const at = (f: Frame) => this.boxAt(object, where(f, () => object.ev(f) as List), f, base.line, checked);
    return {
      ...base,
      type,
      isConst: object.isConst,
      loc: object.loc ? at : undefined,
      busy: object.busy || Boolean(object.calls) || undefined,
      ev: (f) => {
        const box = at(f);
        const v = box.get();
        if (v !== undefined) return v;
        throw new CppError('runtime', base.line, t(
          `\`${box.label}\` was never given a value.`,
          `\`${box.label}\` لسه ماخدتش أي قيمة.`,
        ), {
          why: t(
            'Its box holds whatever was left in memory. Real C++ would use that random leftover.',
            'الصندوق فيه أي حاجة كانت متسابة في الذاكرة. C++ الحقيقي هيستخدم الرقم العشوائي ده.',
          ),
          fix: t('Start with zeros by adding `{}`: `int scores[3] = {};`', 'ابدأ بأصفار بإنك تزوّد `{}`: `int scores[3] = {};`'),
        });
      },
    };
  }

  item(object: Ex, index: Ex, base: { src: string; line: number }): Ex {
    return this.box(object, (f) => Number(index.ev(f)), false, {
      ...base,
      show: (f) => `${object.show(f)}[${index.show(f)}]`,
    });
  }

  listMethod(name: string, object: Ex, args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    const { line } = base;
    const { type } = object;
    const inner = itemType(type);
    const need = (n: number) => this.arity(`.${name}`, args.length, n, line);
    if (isOpenArray(type)) throw this.lostSize(object, line);
    if (isPlainArray(type)) {
      throw new CppError('type', line, t(
        `\`${object.src}\` is a plain array, which has no \`.${name}()\`.`,
        `\`${object.src}\` plain array، ومفيهاش \`.${name}()\`.`,
      ), {
        why: t('It is only a row of boxes, with no actions of its own.', 'هي مجرد صف صناديق، من غير أي أوامر خاصة بيها.'),
        fix: name === 'size'
          ? t(`Use \`std::size(${object.src})\`, or make it a \`std::array\`.`, `استخدم \`std::size(${object.src})\`، أو خليها \`std::array\`.`)
          : t('Use `std::vector` or `std::array`.', 'استخدم `std::vector` أو `std::array`.'),
      });
    }
    const list = (f: Frame) => object.ev(f) as List;
    switch (name) {
      case 'size':
        need(0);
        return { ...base, type: 'unsigned long long', ev: (f) => BigInt(list(f).items.length) };
      case 'empty':
        need(0);
        return { ...base, type: 'bool', ev: (f) => (list(f).items.length ? 0n : 1n) };
      case 'capacity':
        if (!isVector(type)) break;
        need(0);
        return { ...base, type: 'unsigned long long', ev: (f) => BigInt(list(f).room) };
      case 'data': {
        need(0);
        if (!object.loc) break;
        const { loc } = object;
        return { ...base, type: ptrTo(inner, object.isConst), ev: (f) => new Ptr(placeOf(loc(f).get() as List, object.src)) };
      }
      case 'at': {
        need(1);
        const i = this.coerce(args[0], 'long long', line, 'pass');
        return this.box(object, (f) => Number(i.ev(f)), true, base);
      }
      case 'front':
      case 'back':
        need(0);
        return this.box(object, (_, items) => {
          const n = items().items.length;
          if (!n) throw this.emptyError(object, line);
          return name === 'front' ? 0 : n - 1;
        }, true, base);
      case 'begin':
      case 'end': {
        need(0);
        const row = this.rowOf(object, line);
        return { ...base, type: `iterator<${object.isConst ? 'const ' : ''}${type}>`, ev: (f) => new Iter(row(f), name === 'begin' ? 0 : list(f).items.length) };
      }
      case 'cbegin':
      case 'cend':
        need(0);
        return this.listMethod(name.slice(1), { ...object, isConst: true }, args, base);
      case 'rbegin':
      case 'rend':
      case 'crbegin':
      case 'crend': {
        need(0);
        const forward = this.listMethod(name.endsWith('rbegin') ? 'end' : 'begin', name[0] === 'c' ? { ...object, isConst: true } : object, args, base);
        return this.turned(forward, base);
      }
    }
    const heavy = cares(inner) && needsEnd(inner);
    /** Ends the items that are taken out. */
    const drop = (gone: (Val | undefined)[]) => { if (heavy) for (const x of gone) endVal(this, inner, x); };
    /** A vector that outgrows its memory moves its objects over, one by one. */
    const grow = (now: List, f: Frame) => {
      void f;
      if (!heavy || now.items.length < now.room) return;
      const cls = classOf(inner);
      const how = cls && special(this, cls, 'move');
      const safe = typeof how !== 'object' || !('params' in how) || how.isNoexcept || Boolean(special(this, cls!, 'copy') === undefined);
      const moves = safe || typeof special(this, cls!, 'copy') === 'object' && 'en' in (special(this, cls!, 'copy') as object);
      const old = now.items;
      const at = (i: number): Loc => ({ get: () => old[i], set: (v) => { old[i] = v; }, label: `${object.src}[${i}]` });
      if (moves) {
        now.items = old.map((x, i) => {
          const y = duplicate(this, inner, at(i), true, line);
          endVal(this, inner, x);
          return y;
        });
      } else {
        const fresh = old.map((_, i) => duplicate(this, inner, at(i), false, line));
        drop(old);
        now.items = fresh;
      }
      now.room = Math.max(1, now.room * 2);
      now.buffer = {};
    };

    const edit = (run: (items: (Val | undefined)[], f: Frame) => Text): Ex => {
      const loc = this.writable(object, line, t('You cannot change', 'ماينفعش تغير'));
      let told: Text;
      return {
        ...base,
        type: 'void',
        ev: (f) => {
          const now = loc(f).get() as List;
          const before = now.items.length;
          told = run(now.items, f);
          this.howMany(now.items.length, line);
          now.settle(before);
          return 0n;
        },
        tells: () => told,
      };
    };
    const has = (n: number) => t(`\`${object.src}\` now has ${n}.`, `\`${object.src}\` بقى فيها ${n}.`);

    if (name === 'fill' && !isVector(type)) {
      need(1);
      const x = this.coerce(args[0], inner, line, 'pass');
      return edit((items, f) => {
        const v = x.ev(f);
        items.forEach((_, i) => (items[i] = cares(inner) ? duplicate(this, inner, { get: () => v, set: () => undefined }, false, line) : clone(v)));
        return t(`Every box of \`${object.src}\` is now ${showValue(v, inner)}.`, `كل صناديق \`${object.src}\` بقت ${showValue(v, inner)}.`);
      });
    }
    if (isVector(type)) {
      switch (name) {
        case 'push_back': {
          need(1);
          const given = this.coerce(args[0], inner, line, 'pass');
          this.checkLoss(args[0], inner, line);
          // A new object is made first, and then moved into the list.
          const x = heavy ? this.own(settle(this, given), inner) : this.own(given, inner);
          return {
            ...edit((items, f) => {
              const v = clone(x.ev(f));
              this.asked = v;
              if (heavy) {
                const now = object.loc!(f).get() as List;
                grow(now, f);
                items = now.items;
              }
              items.push(v);
              const n = has(items.length);
              return t(`Add ${showValue(v, inner)} at the end. ${n.en}`, `ضيف ${showValue(v, inner)} في الآخر. ${n.ar}`);
            }),
            asks: x,
          };
        }
        case 'emplace_back': {
          const what = `${object.src}.emplace_back`;
          const make = isClass(inner)
            ? build(this, classOf(inner)!, { args }, { src: what, line, show: () => what })
            : args.length ? args.length === 1 && !isList(inner) ? this.own((isClass(args[0].type) && (isNumber(inner) || inner === 'std::string') && convertClass(this, args[0], inner, line, 'asked')) || this.coerce(args[0], inner, line, 'pass'), inner) : this.construct(inner, args, base) : { src: what, line, type: inner, ev: () => zero(inner), show: () => what };
          const loc = this.writable(object, line, t('You cannot change', 'ماينفعش تغير'));
          let told: Text;
          const go = (f: Frame): Loc => {
            const now = loc(f).get() as List;
            const v = clone(make.ev(f));
            const before = now.items.length;
            grow(now, f);
            now.items.push(v);
            this.howMany(BigInt(now.items.length), line);
            now.settle(before);
            const n = has(now.items.length);
            told = t(`Build ${showValue(v, inner)} right inside the list. ${n.en}`, `ابني ${showValue(v, inner)} جوه القايمة على طول. ${n.ar}`);
            return new Item(now, before, `${object.src}[${before}]`);
          };
          return { ...base, type: inner, loc: go, ev: (f) => go(f).get()!, tells: () => told };
        }
        case 'shrink_to_fit': {
          need(0);
          const loc = this.writable(object, line, t('You cannot change', 'ماينفعش تغير'));
          return { ...base, type: 'void', ev: (f) => {
            const now = loc(f).get() as List;
            if (now.room !== now.items.length) {
              now.room = now.items.length;
              now.buffer = {};
            }
            return 0n;
          } };
        }
        case 'swap': {
          need(1);
          const [a, b] = [this.writable(object, line, t('You cannot swap', 'ماينفعش تبدّل')), this.writable(args[0], line, t('You cannot swap', 'ماينفعش تبدّل'))];
          return { ...base, type: 'void', ev: (f) => {
            const [x, y] = [a(f).get() as List, b(f).get() as List];
            [x.items, x.room, x.buffer, y.items, y.room, y.buffer] = [y.items, y.room, y.buffer, x.items, x.room, x.buffer];
            return 0n;
          } };
        }
        case 'assign': {
          const made = this.construct(type, args, base);
          return edit((items, f) => {
            const now = (made.ev(f) as List).items;
            drop(items);
            items.length = 0;
            items.push(...now);
            return has(items.length);
          });
        }
        case 'pop_back':
          need(0);
          return edit((items) => {
            if (!items.length) throw this.emptyError(object, line);
            const last = items.pop();
            const v = showValue(last, inner);
            drop([last]);
            const n = has(items.length);
            return t(`Remove the last one, ${v}. ${n.en}`, `شيل آخر واحد، ${v}. ${n.ar}`);
          });
        case 'reserve': {
          need(1);
          const count = this.coerce(args[0], 'long long', line, 'pass');
          const loc = this.writable(object, line, t('You cannot change', 'ماينفعش تغير'));
          let told: Text;
          return {
            ...base,
            type: 'void',
            ev: (f) => {
              const now = loc(f).get() as List;
              const n = this.howMany(count.ev(f), line);
              if (n > now.room) {
                now.room = n;
                now.buffer = {};
              }
              told = t(`\`${object.src}\` now has room for ${now.room} without moving.`, `\`${object.src}\` بقى عندها مكان لـ ${now.room} من غير ما تتنقل.`);
              return 0n;
            },
            tells: () => told,
          };
        }
        case 'clear':
          need(0);
          return edit((items) => {
            drop(items);
            items.length = 0;
            return t(`Everything in \`${object.src}\` is gone.`, `كل اللي في \`${object.src}\` اتمسح.`);
          });
        case 'resize': {
          if (args.length !== 2) need(1);
          const count = this.coerce(args[0], 'long long', line, 'pass');
          const x = args[1] && this.coerce(args[1], inner, line, 'pass');
          const fresh = x ? undefined : blank(this, inner, true, line, base.src);
          return edit((items, f) => {
            const n = this.howMany(count.ev(f), line);
            const v = x?.ev(f);
            if (items.length > n) drop(items.splice(n));
            while (items.length < n) items.push(v === undefined ? fresh!(f) : cares(inner) ? duplicate(this, inner, { get: () => v, set: () => undefined }, false, line) : clone(v));
            return has(n);
          });
        }
        case 'insert':
        case 'erase': {
          if (name === 'insert' || args.length !== 2) need(name === 'insert' ? 2 : 1);
          const [at, second] = args;
          const open = (x: Ex) => x.type.replace(/^iterator<const /, 'iterator<');
          if (name === 'insert' && args.length === 3 && args[1].type === args[2].type && !isNumber(args[1].type)) {
            const more = this.gather(type, args[1], args[2], base);
            return { ...edit((items, f) => {
              const from = (at.ev(f) as Iter).at;
              const all = (more.ev(f) as List).items;
              items.splice(from, 0, ...all);
              return has(items.length);
            }), type: at.type };
          }
          if (open(at) !== `iterator<${type}>` || (name === 'erase' && second && open(second) !== open(at))) {
            throw new CppError('type', line, t(
              `\`.${name}\` does not take a plain number as the position.`,
              `\`.${name}\` مش بتاخد رقم عادي كمكان.`,
            ), {
              fix: t(
                `Count from the beginning: \`${object.src}.${name}(${object.src}.begin() + 2${name === 'insert' ? ', value' : ''})\``,
                `عدّ من البداية: \`${object.src}.${name}(${object.src}.begin() + 2${name === 'insert' ? ', value' : ''})\``,
              ),
            });
          }
          const x = name === 'insert' ? this.own(this.coerce(second, inner, line, 'pass'), inner) : undefined;
          let stands = 0;
          const row = this.rowOf(object, line);
          const made = edit((items, f) => {
            const from = (at.ev(f) as Iter).at;
            const to = !x && second ? (second.ev(f) as Iter).at : from + 1;
            const last = x ? items.length : items.length - 1;
            if ((from < 0 || from > last || to > items.length + (x ? 1 : 0)) && !(second && !x && from === to)) {
              throw new CppError('runtime', line, t(
                `\`${object.src}\` has no position ${from} to ${x ? 'insert at' : 'erase'}. It has ${items.length} item(s).`,
                `\`${object.src}\` مفيهاش مكان رقمه ${from}. فيها ${items.length} عنصر.`,
              ), { why: t('Real C++ would not check. It would damage memory.', 'C++ الحقيقي مش هيتأكد، وهيخرّب في الذاكرة.') });
            }
            stands = from;
            if (x) {
              const v = clone(x.ev(f));
              items.splice(from, 0, v);
              return t(
                `Put ${showValue(v, inner)} at position ${from}. Everything after it moved one place right.`,
                `حطينا ${showValue(v, inner)} في مكان ${from}. وكل اللي بعده اتحرك خطوة لليمين.`,
              );
            }
            const out = items.splice(from, to - from);
            const gone = out.map((v) => showValue(v, inner)).join(', ');
            drop(out);
            return t(
              `Remove ${gone || 'nothing'} from position ${from}. Everything after it moved left.`,
              `شيل ${gone || 'ولا حاجة'} من مكان ${from}. وكل اللي بعده اتحرك لليسار.`,
            );
          });
          return { ...made, type: `iterator<${type}>`, ev: (f) => {
            made.ev(f);
            return new Iter(row(f), stands);
          } };
        }
      }
    }
    const kind = isVector(type) ? 'std::vector' : 'std::array';
    if (kind === 'std::array' && ['push_back', 'pop_back', 'insert', 'erase', 'resize', 'clear'].includes(name)) {
      throw new CppError('type', line, t(
        `A \`std::array\` has no \`.${name}()\`. Its size never changes.`,
        `\`std::array\` مفيهاش \`.${name}()\`. عددها مش بيتغير أبدًا.`,
      ), { fix: t('Use `std::vector` for a list that grows and shrinks.', 'استخدم `std::vector` لو القايمة بتكبر وتصغر.') });
    }
    const later = ['max_size', 'emplace'];
    if (later.includes(name)) throw this.notYet(`.${name}()`, line);
    const guess = { length: 'size', add: 'push_back', append: 'push_back', push: 'push_back', pop: 'pop_back', remove: 'erase' }[name]
      ?? closest(name, ['size', 'empty', 'at', 'front', 'back', 'push_back', 'pop_back', 'clear', 'insert', 'erase', 'resize', 'fill']);
    throw new CppError('type', line, t(
      `\`${kind}\` has no \`.${name}()\`.`,
      `مفيش \`.${name}()\` في \`${kind}\`.`,
    ), { fix: guess ? t(`Did you mean \`.${guess}()\`?`, `قصدك \`.${guess}()\`؟`) : undefined });
  }

  /** The storage `.begin()` and `.end()` walk over. */
  rowOf(object: Ex, line: number): (f: Frame) => Row {
    if (!object.loc) throw this.notYet(`${object.src}.begin()`, line);
    const loc = object.loc;
    return (f) => {
      const home = loc(f);
      const now = home.get();
      if (now instanceof List) {
        const { buffer } = now;
        return { id: now, read: () => now.items as Val[], write: (items) => (now.items = items), moved: () => now.buffer !== buffer || now.gone !== undefined };
      }
      return {
        id: home,
        read: () => Array.from(home.get() as string, (c) => BigInt.asIntN(8, BigInt(c.charCodeAt(0)))),
        write: (items) => home.set(items.map((c) => convert(c, 'std::string') as string).join('')),
      };
    };
  }

  iterMath(op: string, left: Ex, right: Ex, base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    const it = isIter(left.type) ? left : right;
    if (isIter(left.type) && isInt(right.type) && (op === '+' || op === '-')) {
      return {
        ...base,
        type: left.type,
        ev: (f) => {
          const from = left.ev(f) as Iter;
          return new Iter(from.row, from.at + (op === '+' ? 1 : -1) * Number(right.ev(f)));
        },
      };
    }
    if (isInt(left.type) && op === '+') return this.iterMath(op, right, left, base);
    if (left.type.replace('<const ', '<') === right.type.replace('<const ', '<') && (op === '-' || ['==', '!=', '<', '>', '<=', '>='].includes(op))) {
      return {
        ...base,
        type: op === '-' ? 'long long' : 'bool',
        ev: (f) => {
          const [a, b] = [(left.ev(f) as Iter).at, (right.ev(f) as Iter).at];
          return op === '-' ? BigInt(a - b) : this.compare(op, a, b);
        },
      };
    }
    throw new CppError('type', base.line, t(
      `\`${it.src}\` is a position, and \`${op}\` does not work on it here.`,
      `\`${it.src}\` مكان في القايمة، و\`${op}\` ماينفعش عليه هنا.`,
    ));
  }

  /** The ready-made tools of <algorithm> that take a beginning and an end. */
  rowCall(name: string, args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    const { line } = base;
    this.needs('algorithm', `std::${name}`, line);
    if (args.length > 1 && isPtr(decay(args[0]).type) && decay(args[1]).type === decay(args[0]).type) {
      // Pointers into an array work wherever iterators do.
      const pointer = decay(args[0]).type;
      const asIter = (x: Ex): Ex => ({
        ...x,
        type: `iterator<${pointee(pointer).type}[]>`,
        ev: (f) => {
          const p = x.ev(f) as Ptr;
          if (!p.place) follow(this, p, x.src, line);
          const place = p.place!;
          const read = () => Array.from({ length: place.size() }, (_, i) => place.box(i).get()!);
          return new Iter({ id: place.id, read, write: (items) => items.forEach((v, i) => place.box(i).set(v)), place }, p.at);
        },
      });
      const out = this.rowCall(name, [asIter(decay(args[0])), asIter(decay(args[1])), ...args.slice(2)], base);
      return isIter(out.type) ? { ...out, type: pointer, ev: (f) => { const it = out.ev(f) as Iter; return new Ptr(it.row.place, it.at); } } : out;
    }
    const looks = name === 'count' || name === 'find';
    const mixes = name === 'shuffle';
    const sorts = name === 'sort' || name === 'stable_sort';
    if (args.length < 2 || !isIter(args[0].type) || args[0].type !== args[1].type) {
      const list = args[0]?.src ?? 'v';
      throw new CppError('type', line, t(
        `\`std::${name}\` needs to know where to start and where to stop.`,
        `\`std::${name}\` محتاجة تعرف تبدأ منين وتقف فين.`,
      ), {
        fix: t(
          `Like this: \`std::${name}(${list}.begin(), ${list}.end()${looks ? ', value' : mixes ? ', gen' : ''})\``,
          `كده: \`std::${name}(${list}.begin(), ${list}.end()${looks ? ', value' : mixes ? ', gen' : ''})\``,
        ),
      });
    }
    if (!sorts || args.length !== 3) this.arity(`std::${name}`, args.length, looks || mixes ? 3 : 2, line);
    if (mixes && (args[2].type !== 'std::mt19937' || !args[2].loc)) {
      throw new CppError('type', line, t('`std::shuffle` needs a generator at the end.', '`std::shuffle` محتاجة مولّد في الآخر.'), {
        fix: t('Make one first: `std::mt19937 gen(42);`', 'اعمل واحد الأول: `std::mt19937 gen(42);`'),
      });
    }
    const [a, b] = args;
    const holder = a.type.slice(9, -1) as Ty;
    const inner = holder === 'std::string' ? 'char' : itemType(holder);
    const between = (f: Frame) => {
      const [from, to] = [a.ev(f) as Iter, b.ev(f) as Iter];
      const all = from.row.read();
      if (from.row.id !== to.row.id || from.at > to.at || from.at < 0 || to.at > all.length) {
        throw new CppError('runtime', line, t(
          'The beginning and the end do not belong together.',
          'البداية والنهاية مش تبع بعض.',
        ), { fix: t('Take both from the same list.', 'خد الاتنين من نفس القايمة.') });
      }
      return { from, to, all };
    };
    if (looks) {
      const x = this.coerce(args[2], inner, line, 'pass');
      return {
        ...base,
        type: name === 'count' ? 'long long' : a.type,
        ev: (f) => {
          const { from, to, all } = between(f);
          const v = x.ev(f);
          const part = all.slice(from.at, to.at);
          if (name === 'count') return BigInt(part.filter((y) => y === v).length);
          const at = part.indexOf(v);
          return new Iter(from.row, at === -1 ? to.at : from.at + at);
        },
      };
    }
    const before = sorts ? this.before(inner, args[2], line) : undefined;
    // `const` text and lists have no begin() that lets anyone change them.
    let told: Text;
    return {
      ...base,
      type: 'void',
      ev: (f) => {
        const { from, to, all } = between(f);
        const part = all.slice(from.at, to.at);
        if (mixes) shuffle(part, args[2].loc!(f).get() as Mt19937);
        else if (name === 'reverse') part.reverse();
        else before!(f, part);
        const now = [...all.slice(0, from.at), ...part, ...all.slice(to.at)];
        from.row.write(now);
        const shown = holder === 'std::string'
          ? showValue(now.map((c) => convert(c, 'std::string') as string).join(''), 'std::string')
          : showValue(new List(now), holder);
        told = mixes
          ? t(`Mixed up: ${shown}`, `اتلخبطت: ${shown}`)
          : sorts && args.length === 3
          ? t(`Sorted by your own rule: ${shown}`, `اترتبت بالقاعدة بتاعتك: ${shown}`)
          : sorts
          ? t(`Sorted from small to big: ${shown}`, `اترتبت من الصغير للكبير: ${shown}`)
          : t(`Turned around: ${shown}`, `اتقلبت: ${shown}`);
        return 0n;
      },
      tells: () => told,
    };
  }

  /** Puts a row in order, by `<` or by a rule somebody wrote. Equal ones keep their places. */
  before(inner: Ty, rule: Ex | undefined, line: number): (f: Frame, part: Val[]) => void {
    if (!rule && !isClass(inner) && !isList(inner)) return (_f, part) => { part.sort((x, y) => (x < y ? -1 : y < x ? 1 : 0)); };
    let pair: [Val, Val] = [0n, 0n];
    const side = (at: 0 | 1): Ex => {
      const loc: Loc = { get: () => pair[at], set: () => undefined, label: at ? 'b' : 'a' };
      return { src: at ? 'b' : 'a', line, type: inner, isConst: !rule, loc: () => loc, ev: () => pair[at], show: () => (at ? 'b' : 'a') };
    };
    const [a, b] = [side(0), side(1)];
    let held: Loc | undefined;
    let ask: Ex;
    if (rule) {
      const fn = rule.type === 'function' && rule.fns ? functionValue(this, rule, rule.fns.find((x) => x.params.length === 2) ?? rule.fns[0], line) : rule;
      if (!isClass(fn.type) && !isFnPtr(fn.type) && !isFunction(fn.type)) {
        throw new CppError('type', line, t(`\`${rule.src}\` is not a rule for sorting.`, `\`${rule.src}\` مش قاعدة للترتيب.`), {
          fix: t('Pass a lambda that answers "does a come before b?": `[](int a, int b) { return a > b; }`', 'ابعت lambda بتجاوب على "هل a قبل b؟": `[](int a, int b) { return a > b; }`'),
        });
      }
      const target: Ex = { ...fn, loc: () => held!, ev: () => held!.get()!, into: undefined, busy: undefined };
      ask = this.coerce(this.callValue({ k: 'ready', ex: target, line, start: 0, end: 0 }, target, [a, b], { src: rule.src, line, show: () => rule.src }), 'bool', line);
      const start = fn;
      return (f, part) => {
        const outer = [held, pair] as const;
        const cell = new Cell('rule', fn.type, false);
        if (start.into) start.into(f, cell);
        else cell.value = start.ev(f);
        held = cell;
        try {
          mergeSort(part, (x, y) => { pair = [x, y]; return ask.ev(f) === 1n; });
        } finally {
          [held, pair] = outer;
        }
      };
    }
    const ready = (ex: Ex): Expr => ({ k: 'ready', ex, line, start: 0, end: 0 });
    ask = this.binary({ k: 'binary', op: '<', left: ready(a), right: ready(b), line, start: 0, end: 0 }, { src: 'a < b', line });
    return (f, part) => {
      const outer = pair;
      try {
        mergeSort(part, (x, y) => { pair = [x, y]; return ask.ev(f) === 1n; });
      } finally {
        pair = outer;
      }
    };
  }

  /** `for (int x : scores)` */
  each(s: Extract<Stmt, { k: 'each' }>): Exec {
    const { line } = s;
    let over = this.expr(s.over);
    if (over.build) over = this.guessList(over, line);
    if (isOpenArray(over.type)) throw this.lostSize(over, line);
    if (isClass(over.type)) return this.eachObject(s, over);
    if ((over.type === 'std::string' || isList(over.type)) && (s.names || cares(over.type) || (!over.loc && isClass(over.type)))) return this.eachItem(s, over);
    if (over.type !== 'std::string' && !isList(over.type)) {
      throw new CppError('type', line, t(
        `\`${over.src}\` is ${kindOf(over.type).en}, so there is nothing to go through.`,
        `\`${over.src}\` ${kindOf(over.type).ar}، فمفيش حاجة نمشي عليها.`,
      ), {
        fix: isNumber(over.type)
          ? t('To count up to a number, use the usual `for (int i = 0; i < n; i++)`.', 'لو عايز تعدّ لحد رقم، استخدم `for (int i = 0; i < n; i++)` العادية.')
          : undefined,
      });
    }
    const inner: Ty = over.type === 'std::string' ? 'char' : itemType(over.type);
    const auto = s.type.name === 'auto' && !s.type.of;
    if (!auto && classOf(this.typeOf(s.type, line))) return this.eachItem(s, over);
    const type = auto ? inner : this.typeOf(s.type, line);
    let current: Val = 0n;
    const convertItem = this.coerce({ src: `an item of ${over.src}`, line, type: inner, ev: () => current, show: () => over.src }, type, line);
    this.checkLoss({ ...convertItem, type: inner }, type, line);
    const { isRef } = s.type;
    const isConst = s.type.isConst || (isRef && auto && Boolean(over.isConst));
    if (isRef && !isConst) {
      if (over.isConst) {
        throw new CppError('type', line, t(
          `\`${over.src}\` is \`const\`, so \`${s.name}\` must be \`const\` too.`,
          `\`${over.src}\` معمولة \`const\`، فـ \`${s.name}\` لازم تبقى \`const\` كمان.`,
        ), { fix: t(`Write \`const ${type}& ${s.name}\``, `اكتب \`const ${type}& ${s.name}\``) });
      }
      if (type !== inner) {
        throw new CppError('type', line, t(
          `\`${s.name}\` is a \`${type}&\`, but the items are \`${inner}\`.`,
          `\`${s.name}\` نوعها \`${type}&\`، بس العناصر \`${inner}\`.`,
        ), { fix: t(`Use \`${inner}&\` or \`auto&\`.`, `استخدم \`${inner}&\` أو \`auto&\`.`) });
      }
    }
    if (s.body.k === 'empty') this.emptyBody(line, 'for');
    this.scopes.push(new Map());
    const info = this.addVar(s.name, type, isConst, line);
    const body = this.loopBody(s.body);
    this.scopes.pop();

    return (f) => {
      const home = over.loc?.(f);
      const fixed = home ? undefined : over.ev(f);
      const whole: Ex = { ...over, loc: home && (() => home), ev: () => (home ? home.get()! : fixed!) };
      const size = this.lengthOf(whole.ev(f));
      const depth = f.live.length;
      for (let i = 0; i < size; i++) {
        if (this.lengthOf(whole.ev(f)) !== size) {
          throw new CppError('runtime', line, t(
            `\`${over.src}\` changed its size while this loop was walking through it.`,
            `\`${over.src}\` عددها اتغير والـ loop لسه ماشية عليها.`,
          ), {
            why: t(
              'The loop worked out where to stop before it started. Real C++ would carry on into memory that is not yours.',
              'الـ loop حسبت هتقف فين قبل ما تبدأ. C++ الحقيقي كان هيكمّل في ذاكرة مش بتاعتك.',
            ),
            fix: t('Collect the changes in another list, or loop with an index.', 'اجمع التغييرات في قايمة تانية، أو لف برقم المكان.'),
          });
        }
        const at: Loc = over.type === 'std::string' ? this.charAt(whole, i, f, line) : this.boxAt(whole, i, f, line, true);
        const v = at.get();
        if (v === undefined) {
          throw new CppError('runtime', line, t(
            `\`${at.label}\` was never given a value.`,
            `\`${at.label}\` لسه ماخدتش أي قيمة.`,
          ));
        }
        current = v;
        const same = isRef && type === inner;
        const cell: Loc = same ? at : new Cell(s.name, type, isConst, convertItem.ev(f));
        f.slots[info.slot] = cell;
        this.rt.born(f, { name: s.name, type, isConst, loc: cell, refTo: same ? at.label : undefined });
        const shown = showValue(cell.get(), type);
        this.rt.record(line, same && !isConst
          ? t(`Round ${i + 1}: \`${s.name}\` is another name for \`${at.label}\`, which is ${shown}.`, `لفة ${i + 1}: \`${s.name}\` اسم تاني لـ \`${at.label}\`، وفيها ${shown}.`)
          : t(`Round ${i + 1}: \`${s.name}\` is ${shown}.`, `لفة ${i + 1}: \`${s.name}\` فيها ${shown}.`));
        const signal = body(f);
        if (typeof signal === 'object') return signal;
        this.rt.leave(f, depth);
        if (signal === 'break') return undefined;
      }
      this.rt.record(line, size
        ? t('No more items, so the loop ends.', 'العناصر خلصت، يبقى الـ loop خلصت.')
        : t('There are no items, so the loop does not run.', 'مفيش عناصر، فالـ loop مش هتشتغل.'));
      return undefined;
    };
  }

  /** The variable of a `for (auto x : all)`, made again for every item. */
  private eachVar(s: Extract<Stmt, { k: 'each' }>, item: Ex): (f: Frame, round: number) => void {
    const { line } = s;
    if (s.names) {
      const put = this.bindNames(s.type, s.names, item, line);
      return (f, round) => {
        const what = put(f);
        this.rt.record(line, t(`Round ${round}: ${what}.`, `لفة ${round}: ${what}.`));
      };
    }
    const isAuto = s.type.name === 'auto' && !s.type.of;
    const type = isAuto ? decay(item).type : this.typeOf(s.type, line);
    const kin = classOf(type) && classOf(item.type) && isKindOf(classOf(item.type)!, classOf(type)!);
    const same = s.type.isRef && Boolean(item.loc) && (type === item.type || kin);
    const isConst = s.type.isConst || (s.type.isRef && isAuto && Boolean(item.isConst));
    if (s.type.isRef && !isConst && !s.type.isMove) {
      if (item.isConst) {
        throw new CppError('type', line, t(`\`${this.src(s.over)}\` cannot be changed here, so \`${s.name}\` must be \`const\` too.`, `\`${this.src(s.over)}\` ماينفعش تتغير هنا، فـ \`${s.name}\` لازم تبقى \`const\` كمان.`), {
          fix: t(`Write \`const auto& ${s.name}\``, `اكتب \`const auto& ${s.name}\``),
        });
      }
      if (!same) this.writable({ ...item, loc: undefined }, line, t('A reference cannot name', 'الـ reference ماينفعش يتربط بـ'));
    }
    const info = this.addVar(s.name, type, isConst, line);
    if (same) {
      return (f, round) => {
        const loc = item.loc!(f);
        f.slots[info.slot] = loc;
        const name = loc.label ?? item.src;
        this.rt.born(f, { name: s.name, type, isConst, loc, refTo: name });
        const shown = showValue(loc.get(), type);
        this.rt.record(line, isConst
          ? t(`Round ${round}: \`${s.name}\` is ${shown}.`, `لفة ${round}: \`${s.name}\` فيها ${shown}.`)
          : t(`Round ${round}: \`${s.name}\` is another name for \`${name}\`, which is ${shown}.`, `لفة ${round}: \`${s.name}\` اسم تاني لـ \`${name}\`، وفيها ${shown}.`));
      };
    }
    const value = this.own(this.coerce(item, type, line), type);
    return (f, round) => {
      const cell = new Cell(s.name, type, isConst);
      if (value.into) value.into(f, cell);
      else cell.value = clone(value.ev(f));
      f.slots[info.slot] = cell;
      this.rt.born(f, { name: s.name, type, isConst, loc: cell });
      const shown = showValue(cell.value, type);
      this.rt.record(line, t(`Round ${round}: \`${s.name}\` is ${shown}.`, `لفة ${round}: \`${s.name}\` فيها ${shown}.`));
    };
  }

  private noMore(line: number, any: boolean) {
    this.rt.record(line, any
      ? t('No more items, so the loop ends.', 'العناصر خلصت، يبقى الـ loop خلصت.')
      : t('There are no items, so the loop does not run.', 'مفيش عناصر، فالـ loop مش هتشتغل.'));
  }

  /** `for (const Player& p : team)` */
  private eachItem(s: Extract<Stmt, { k: 'each' }>, given: Ex): Exec {
    const { line } = s;
    const over = given.loc ? given : settle(this, given);
    const inner: Ty = over.type === 'std::string' ? 'char' : itemType(over.type);
    this.scopes.push(new Map());
    const slot = this.slots++;
    const item: Ex = { src: `${over.src}[i]`, line, type: inner, isConst: over.isConst, loc: (f) => f.slots[slot], ev: (f) => f.slots[slot].get()!, show: () => over.src };
    const put = this.eachVar(s, item);
    const body = this.loopBody(s.body);
    this.scopes.pop();
    return (f) => {
      const home = over.loc!(f);
      const whole: Ex = { ...over, loc: () => home, ev: () => home.get()! };
      const size = this.lengthOf(home.get());
      const depth = f.live.length;
      for (let i = 0; i < size; i++) {
        if (this.lengthOf(home.get()) !== size) {
          throw new CppError('runtime', line, t(`\`${over.src}\` changed its size while this loop was walking through it.`, `\`${over.src}\` عددها اتغير والـ loop لسه ماشية عليها.`), {
            fix: t('Collect the changes in another list, or loop with an index.', 'اجمع التغييرات في قايمة تانية، أو لف برقم المكان.'),
          });
        }
        f.slots[slot] = over.type === 'std::string' ? this.charAt(whole, i, f, line) : this.boxAt(whole, i, f, line, true);
        const temps = this.rt.temps.length;
        put(f, i + 1);
        const signal = body(f);
        if (typeof signal === 'object') return signal;
        this.rt.leave(f, depth);
        this.rt.sweep(temps);
        if (signal === 'break') return undefined;
      }
      this.noMore(line, size > 0);
      return undefined;
    };
  }

  /** The same for anything that has a `begin()` and an `end()`. */
  private eachObject(s: Extract<Stmt, { k: 'each' }>, given: Ex): Exec {
    const { line } = s;
    const over = given.loc && !given.moved ? given : settle(this, given);
    const base = { src: over.src, line, show: () => over.src };
    const node = { line, start: 0, end: 0 };
    const cls = classOf(over.type)!;
    if (!findIn(cls, 'begin')) {
      throw new CppError('type', line, t(`\`${over.src}\` is a \`${written(cls.name)}\`, and a loop cannot walk through that.`, `\`${over.src}\` نوعها \`${written(cls.name)}\`، والـ loop ماتعرفش تمشي عليها.`), {
        why: t('A range `for` needs a `begin()` and an `end()`.', 'الـ `for` دي محتاجة `begin()` و `end()`.'),
      });
    }
    this.scopes.push(new Map());
    const slot = this.slots++;
    const range: Ex = { ...over, loc: (f) => f.slots[slot], ev: (f) => f.slots[slot].get()! };
    const [first, last] = ['begin', 'end'].map((x) => callMember(this, s.over, range, x, [], base));
    const it = this.slotEx('it', first.type, line);
    const end = this.slotEx('end', last.type, line);
    const goes = this.condition(this.expr({ k: 'binary', op: '!=', left: ready(it), right: ready(end), ...node }));
    const step = this.expr({ k: 'step', op: '++', prefix: true, arg: ready(it), ...node });
    const item = { ...this.expr({ k: 'unary', op: '*', arg: ready(it), ...node }), src: `an item of ${over.src}` };
    const put = this.eachVar(s, item);
    const body = this.loopBody(s.body);
    this.scopes.pop();
    return (f) => {
      const { rt } = this;
      const depth = f.live.length;
      f.slots[slot] = over.loc!(f);
      const cells = [first, last].map((x, i) => {
        const cell = new Cell(i ? 'end' : 'it', x.type, false);
        if (x.into) x.into(f, cell);
        else cell.value = clone(x.ev(f));
        rt.born(f, { name: cell.name, type: x.type, isConst: false, loc: cell, hidden: true });
        return cell;
      });
      [f.slots[it.slot], f.slots[end.slot]] = cells;
      const inner = f.live.length;
      const temps = rt.temps.length;
      let round = 0;
      while (goes.ev(f)) {
        rt.sweep(temps);
        rt.tick(line);
        put(f, ++round);
        const signal = body(f);
        if (typeof signal === 'object') return signal;
        rt.leave(f, inner);
        if (signal === 'break') {
          rt.leave(f, depth);
          return undefined;
        }
        step.ev(f);
        rt.sweep(temps);
      }
      rt.sweep(temps);
      rt.leave(f, depth);
      this.noMore(line, round > 0);
      return undefined;
    };
  }

  /** A new array or vector. */
  listDecl(s: Extract<Stmt, { k: 'decl' }>, d: Declarator, declared: Ty): Exec {
    const { line } = d;
    const init = d.init && this.expr(d.init);
    const textInit = init && init.type === 'text' ? init : undefined;
    const count = d.list?.items.length || (textInit && declared === 'char' ? (textInit.ev({ fn: '', slots: [], live: [] }) as string).length + 1 : undefined);
    const type = this.withDims(declared, d.dims, line, count);
    const src = this.src(d);
    let value: Ex | undefined;
    if (d.list) value = this.fromList(this.spread(d.list.items), type, line, this.src(d.list), false, d.list);
    else if (d.args) value = this.construct(type, this.args(d.args), { src, line, show: () => src });
    else if (init && textInit && isPlainArray(type) && itemType(type) === 'char') value = this.charArray(textInit, type, line);
    else if (init && isPlainArray(type)) {
      throw new CppError('type', line, isPlainArray(init.type)
        ? t('A plain array cannot be copied with `=`.', 'الـ plain array ماينفعش تتنسخ بـ `=`.')
        : t(`An array needs its values inside \`{ }\`, but got \`${init.src}\`.`, `الـ array محتاجة قيمها جوه \`{ }\`، بس لقينا \`${init.src}\`.`), {
        fix: isPlainArray(init.type)
          ? t('Use `std::array` or `std::vector`. Those copy with `=`.', 'استخدم `std::array` أو `std::vector`. دول بيتنسخوا بـ `=`.')
          : t(`Write \`{${init.src}}\``, `اكتب \`{${init.src}}\``),
      });
    } else if (init) {
      if (!isList(init.type)) {
        throw new CppError('type', line, t(
          `\`${d.name}\` holds ${kindOf(type).en}, but \`${init.src}\` is ${kindOf(init.type).en}.`,
          `\`${d.name}\` بتشيل ${kindOf(type).ar}، بس \`${init.src}\` ${kindOf(init.type).ar}.`,
        ), { fix: t(`Put the values in \`{ }\`: \`{${init.src}}\``, `حط القيم جوه \`{ }\`: \`{${init.src}}\``) });
      }
      value = this.own(this.coerce(init, type, line), type);
    }
    if (s.type.isConst && !value) {
      throw new CppError('type', line, t(
        `\`const ${d.name}\` needs its values right now.`,
        `\`const ${d.name}\` لازم تاخد قيمها دلوقتي.`,
      ), { why: t('It can never be changed later, so this is the only chance.', 'مش هينفع تتغير بعدين، فدي الفرصة الوحيدة.') });
    }
    const zeroed = this.zeroed || this.scopes.length === 1;
    const { isConst } = s.type;
    const info = this.addVar(d.name, type, isConst, line);
    if (isConst && s.type.isFixed) info.fixed = this.constant(d.init ?? d.list ?? { k: 'list', items: [], line, start: 0, end: 0 }, type);
    const inner = itemType(type);
    const fresh = value ? undefined : cares(type) ? blank(this, type, zeroed, line, src) : () => (zeroed ? zero(type) : untouched(type));
    return (f) => {
      const cell = new Cell(d.name, type, isConst, value ? value.ev(f) : fresh!(f));
      if (f === this.globals && cares(type)) this.rt.endings.push({ type, loc: cell });
      f.slots[info.slot] = cell;
      this.rt.born(f, { name: d.name, type, isConst, loc: cell });
      const { items } = cell.value as List;
      if (f === this.globals) cell.lasting = true;
      const n = items.length;
      const copied = init?.loc && init.moved ? t(`, with everything that was in \`${init.src}\``, `، فيها كل اللي كان في \`${init.src}\``) : init && init.loc ? t(`, a full copy of \`${init.src}\``, `، نسخة كاملة من \`${init.src}\``) : t('', '');
      const wide = items[0] instanceof List ? items[0].items.length : 0;
      const event = wide
        ? t(`New grid \`${d.name}\`: ${n} row(s) of ${wide}${copied.en}.`, `شبكة جديدة اسمها \`${d.name}\`: ${n} صفوف في كل صف ${wide}${copied.ar}.`)
        : !n
          ? t(`New list \`${d.name}\`, still empty. It will hold \`${written(inner)}\` values.`, `قايمة جديدة اسمها \`${d.name}\`، لسه فاضية. هتشيل قيم \`${written(inner)}\`.`)
          : t(
              `New row of ${n} \`${inner}\` box(es) called \`${d.name}\`${copied.en}, numbered from 0 to ${n - 1}.`,
              `صف جديد اسمه \`${d.name}\` فيه ${n} صناديق \`${inner}\`${copied.ar}، مترقمين من 0 لـ ${n - 1}.`,
            );
      const raw = !wide && n > 0 && items[0] === undefined;
      this.rt.record(line, raw
        ? t(`${event.en} Nothing useful in them yet.`, `${event.ar} ولسه مفيهمش قيم مفيدة.`)
        : event);
      return undefined;
    };
  }

  /* Statements */

  block(body: Stmt[]): Exec {
    const { usings } = this;
    this.scopes.push(new Map());
    const runs = body.map((s) => this.stmt(s));
    this.scopes.pop();
    this.usings = usings;
    return (f) => {
      const depth = f.live.length;
      for (const run of runs) {
        const signal = run(f);
        if (signal) {
          if (typeof signal !== 'object') this.rt.leave(f, depth);
          return signal;
        }
      }
      this.rt.leave(f, depth);
      return undefined;
    };
  }

  stmt(s: Stmt): Exec {
    const run = this.oneStmt(s);
    if (!['decl', 'expr', 'return', 'each', 'switch', 'bind'].includes(s.k)) return run;
    return (f) => {
      const { temps } = this.rt;
      const n = temps.length;
      const signal = run(f);
      if (temps.length > n) this.rt.sweep(n);
      return signal;
    };
  }

  oneStmt(s: Stmt): Exec {
    switch (s.k) {
      case 'class':
        this.classDecl(s);
        return () => undefined;
      case 'try':
        return this.tryStmt(s);
      case 'assert':
        this.assertion(s);
        return () => undefined;
      case 'bind': {
        const from = this.expr(s.init);
        const put = this.bindNames(s.type, s.names, from, s.line);
        return (f) => {
          const what = put(f);
          this.rt.record(s.line, s.type.isRef
            ? t(`\`${from.src}\` comes apart, and each part gets a name: ${what}.`, `\`${from.src}\` بتتفك، وكل حتة بتاخد اسم: ${what}.`)
            : t(`A copy of \`${from.src}\` comes apart: ${what}.`, `نسخة من \`${from.src}\` بتتفك: ${what}.`));
          return undefined;
        };
      }
      case 'empty':
        return () => undefined;
      case 'enum':
        this.enumDecl(s);
        return () => undefined;
      case 'using':
        this.use(s);
        return () => undefined;
      case 'block':
        return this.block(s.body);
      case 'decl':
        return this.decl(s);
      case 'expr':
        return this.exprStmt(s.expr);
      case 'if': {
        if (s.isConstexpr) {
          const v = this.constant(s.test, 'bool');
          if (v === undefined) {
            throw new CppError('type', s.line, t(`\`if constexpr\` needs an answer before the program runs, and \`${this.src(s.test)}\` has none.`, `\`if constexpr\` محتاجة إجابة قبل ما البرنامج يشتغل، و\`${this.src(s.test)}\` ملهاش.`));
          }
          const taken = v ? s.yes : s.no;
          const run = taken && this.block([taken]);
          return (f) => {
            this.rt.record(s.line, t(`This was decided while building: ${v ? 'only this branch exists' : 'this branch was left out'}.`, `دي اتحددت وقت البناء: ${v ? 'الفرع ده بس هو الموجود' : 'الفرع ده اتشال'}.`));
            return run?.(f);
          };
        }
        if (s.init || s.made) {
          this.scopes.push(new Map());
          const before = this.stmt((s.init ?? s.made)!);
          const rest = this.stmt({ ...s, init: undefined, made: s.init && s.made });
          this.scopes.pop();
          return (f) => {
            const depth = f.live.length;
            before(f);
            const signal = rest(f);
            if (typeof signal !== 'object') this.rt.leave(f, depth);
            return signal;
          };
        }
        const ask = this.test(s.test, s.line, 'if');
        if (s.yes.k === 'empty') this.emptyBody(s.line, 'if');
        const yes = this.block([s.yes]);
        const no = s.no && this.block([s.no]);
        return (f) => {
          const ok = ask(f, no
            ? t('so the `else` part runs', 'يبقى جزء الـ `else` هو اللي هيشتغل')
            : t('so the block is skipped', 'يبقى البلوك هيتفوت'), t('so we go inside', 'يبقى هندخل جوه'));
          return ok ? yes(f) : no?.(f);
        };
      }
      case 'while': {
        if (s.made) {
          // `while (auto x = next())`: a new `x` on every round.
          this.scopes.push(new Map());
          const make = this.stmt(s.made);
          const check = this.test(s.test, s.line, 'while');
          const inside = this.loopBody(s.body);
          this.scopes.pop();
          return (f) => {
            while (true) {
              const depth = f.live.length;
              make(f);
              const signal = check(f, t('so the loop ends', 'يبقى الـ loop خلصت'), t('so we go around', 'يبقى هنلف لفة')) ? inside(f) : 'break';
              if (typeof signal === 'object') return signal;
              this.rt.leave(f, depth);
              if (signal === 'break') return undefined;
            }
          };
        }
        const ask = this.test(s.test, s.line, 'while');
        if (s.body.k === 'empty') this.emptyBody(s.line, 'while');
        const body = this.loopBody(s.body);
        return (f) => {
          while (ask(f, t('so the loop ends', 'يبقى الـ loop خلصت'), t('so we go around', 'يبقى هنلف لفة'))) {
            const signal = body(f);
            if (signal === 'break') break;
            if (typeof signal === 'object') return signal;
          }
          return undefined;
        };
      }
      case 'do': {
        const body = this.loopBody(s.body);
        const ask = this.test(s.test, s.test.line, 'while');
        return (f) => {
          do {
            const signal = body(f);
            if (signal === 'break') break;
            if (typeof signal === 'object') return signal;
          } while (ask(f, t('so the loop ends', 'يبقى الـ loop خلصت'), t('so we go around again', 'يبقى هنلف تاني')));
          return undefined;
        };
      }
      case 'for': {
        this.scopes.push(new Map());
        const init = s.init && this.stmt(s.init);
        const test = s.test && this.test(s.test, s.line, 'for');
        const steps = s.steps.map((e) => this.exprStmt(e, s.line));
        if (s.body.k === 'empty') this.emptyBody(s.line, 'for');
        const body = this.loopBody(s.body);
        this.scopes.pop();
        return (f) => {
          const depth = f.live.length;
          init?.(f);
          while (!test || test(f, t('so the loop ends', 'يبقى الـ loop خلصت'), t('so we go around', 'يبقى هنلف لفة'))) {
            if (!test) this.rt.tick(s.line);
            const signal = body(f);
            if (signal === 'break') break;
            if (typeof signal === 'object') return signal;
            for (const step of steps) step(f);
          }
          this.rt.leave(f, depth);
          return undefined;
        };
      }
      case 'each':
        return this.each(s);
      case 'switch':
        return this.switchStmt(s);
      case 'break':
      case 'continue': {
        if (!this.loops && !(s.k === 'break' && this.switches)) {
          throw new CppError('syntax', s.line, t(
            `\`${s.k}\` only works inside a loop${s.k === 'break' ? ' or a `switch`' : ''}.`,
            `\`${s.k}\` بتشتغل جوه loop${s.k === 'break' ? ' أو `switch`' : ''} بس.`,
          ));
        }
        const word = s.k;
        return () => {
          this.rt.record(s.line, word === 'break'
            ? t('Leave right away.', 'اخرج على طول.')
            : t('Skip the rest of this round.', 'فوّت باقي اللفة دي.'));
          return word;
        };
      }
      case 'return':
        return this.returnStmt(s);
    }
  }

  use(s: Extract<Stmt, { k: 'using' }>) {
    const known = (name: string) => this.meanings(name).flat().find((x) =>
      this.fns.has(x) || this.enums.has(x) || this.scopes[0].has(x) || (s.alias === undefined && (this.spaces.has(x) || this.library?.spaces.has(x))));
    const full = known(s.from);
    if (!full) {
      const guess = closest(s.from, s.alias === undefined ? this.spaces : [...this.fns.keys(), ...this.enums.keys()]);
      throw new CppError('type', s.line, t(`C++ has not seen any \`${s.from}\` yet.`, `C++ لسه ماشافتش حاجة اسمها \`${s.from}\`.`), {
        fix: guess ? t(`Did you mean \`${guess}\`?`, `قصدك \`${guess}\`؟`) : t('Write or include it before this line.', 'اكتبها أو اعملها include قبل السطر ده.'),
      });
    }
    this.usings = [...this.usings, { from: full, alias: s.alias, inside: this.scopes.length > 1 }];
  }

  emptyBody(line: number, word: string) {
    this.warn(line, t(
      `There is a \`;\` right after this \`${word}\`, so it controls nothing.`,
      `فيه \`;\` بعد الـ \`${word}\` على طول، فهي مش بتتحكم في أي حاجة.`,
    ), { fix: t('Delete that `;`.', 'امسح الـ `;` دي.') });
  }

  loopBody(body: Stmt): Exec {
    this.loops++;
    const run = this.block([body]);
    this.loops--;
    return run;
  }

  test(e: Expr, line: number, word: string) {
    if (e.k === 'assign' && e.op === '=') {
      this.warn(line, t(
        `This \`${word}\` stores a value instead of comparing.`,
        `الـ \`${word}\` دي بتخزن قيمة بدل ما تقارن.`,
      ), {
        why: t('`=` puts a value in. `==` asks if two values are equal.', '`=` بتحط قيمة. `==` بتسأل القيمتين زي بعض ولا لأ.'),
        fix: t('Use `==`.', 'استخدم `==`.'),
      });
    }
    const raw = this.expr(e);
    const test = this.condition(raw);
    return (f: Frame, no: Text, yes: Text): boolean => {
      const stages = this.calc(raw, f);
      const n = this.rt.temps.length;
      const v = test.ev(f);
      if (this.rt.temps.length > n) this.rt.sweep(n);
      const then = v ? yes : no;
      this.rt.record(line, t(
        `\`${raw.src}\` is ${v ? 'true' : 'false'}, ${then.en}.`,
        `\`${raw.src}\` طلعت ${v ? 'true' : 'false'}، ${then.ar}.`,
      ), this.finishCalc(stages, v, 'bool'));
      return Boolean(v);
    };
  }

  switchStmt(s: Extract<Stmt, { k: 'switch' }>): Exec {
    if (s.init) {
      this.scopes.push(new Map());
      const before = this.stmt(s.init);
      const rest = this.switchStmt({ ...s, init: undefined });
      this.scopes.pop();
      return (f) => {
        const depth = f.live.length;
        before(f);
        const signal = rest(f);
        if (typeof signal !== 'object') this.rt.leave(f, depth);
        return signal;
      };
    }
    const value = this.expr(s.value);
    if (!isInt(value.type) && !isEnum(value.type)) {
      throw new CppError('type', s.line, t(
        '`switch` only works on whole numbers and single characters.',
        '`switch` بتشتغل على أرقام صحيحة أو حرف واحد بس.',
      ), { fix: t('For text or decimals, use `if` and `else if`.', 'للنصوص والكسور استخدم `if` و `else if`.') });
    }
    this.switches++;
    this.scopes.push(new Map());
    const cases = s.cases.map((c) => {
      const test = c.test && this.expr(c.test);
      if (test && (isEnum(value.type) || isEnum(test.type)) && test.type !== value.type) this.coerce(test, value.type, c.line);
      if (test && ((!isInt(test.type) && !isEnum(test.type)) || !(test.literal || test.isConst))) {
        throw new CppError('type', c.line, t(
          '`case` needs a fixed value, like `1` or `\'a\'`.',
          '`case` لازم يبقى بعدها قيمة ثابتة، زي `1` أو `\'a\'`.',
        ));
      }
      return { test, line: c.line, body: c.body.map((b) => this.stmt(b)) };
    });
    this.scopes.pop();
    this.switches--;
    if (isEnum(value.type) && s.cases.every((c) => c.test)) {
      const name = value.type.slice(5);
      const used = cases.map((c) => c.test!.ev({ fn: '', slots: [], live: [] }));
      const left = [...(ENUMS.get(name) ?? [])].filter(([v]) => !used.includes(v)).map(([, x]) => `\`${name}::${x}\``);
      if (left.length) {
        this.warn(s.line, t(`This \`switch\` forgets ${left.join(', ')}.`, `الـ \`switch\` دي ناسية ${left.join('، ')}.`), {
          fix: t('Add a `case` for each one.', 'ضيف `case` لكل واحدة.'),
        });
      }
    }
    return (f) => {
      const depth = f.live.length;
      const v = value.ev(f);
      let at = cases.findIndex((c) => c.test && c.test.ev(f) === v);
      if (at === -1) at = cases.findIndex((c) => !c.test);
      const shown = showValue(v, value.type);
      this.rt.record(s.line, at === -1
        ? t(`\`${value.src}\` is ${shown}. No case matches, so we skip it all.`, `\`${value.src}\` قيمتها ${shown}. مفيش case مناسبة، فهنعدي كله.`)
        : t(`\`${value.src}\` is ${shown}. Jump to line ${cases[at].line}.`, `\`${value.src}\` قيمتها ${shown}. هننط لسطر ${cases[at].line}.`));
      if (at === -1) return undefined;
      for (const c of cases.slice(at)) {
        for (const run of c.body) {
          const signal = run(f);
          if (signal === 'break') {
            this.rt.leave(f, depth);
            return undefined;
          }
          if (signal) return signal;
        }
      }
      this.rt.leave(f, depth);
      return undefined;
    };
  }

  returnStmt(s: Extract<Stmt, { k: 'return' }>): Exec {
    const fn = this.current!;
    const said = this.nameOf(fn);
    let raw = s.value && this.expr(s.value);
    if (fn.isAuto) {
      fn.isAuto = undefined;
      if (raw && fn.decl?.type.exact && raw.loc && !raw.moved && (raw.calls ? raw.calls.isRef : s.value!.k !== 'name' && s.value!.k !== 'member')) {
        fn.isRef = true;
        fn.isConst = Boolean(raw.isConst);
      }
      if (raw) {
        const like = fn.isRef ? raw : decay(raw);
        if (like.fns?.length === 1 && !like.self) fn.type = functionValue(this, like, like.fns[0], s.line).type;
        else if (like.build && !fn.isRef) throw new CppError('type', s.line, t('C++ cannot work out what type `{ }` is here.', 'C++ مش عارفة `{ }` دي نوعها إيه هنا.'));
        else fn.type = like.type;
      }
    }
    if (fn.what === 'ctor' || fn.what === 'dtor') {
      if (s.value) throw new CppError('type', s.line, t('A constructor or destructor hands nothing back.', 'الـ constructor والـ destructor مش بيرجعوا حاجة.'));
    }
    if (!s.value || !raw) {
      if (fn.type !== 'void') {
        throw new CppError('type', s.line, t(
          `\`return\` needs a value here, because \`${said}\` gives back a \`${written(fn.type)}\`.`,
          `\`return\` محتاجة قيمة هنا، لأن \`${said}\` بترجع \`${written(fn.type)}\`.`,
        ));
      }
      return () => (this.rt.record(s.line, t(`\`${said}\` is done.`, `\`${said}\` خلصت.`)), { ret: undefined });
    }
    if (fn.type === 'void') {
      if (raw.type === 'void') {
        const { ev } = raw;
        return (f) => (ev(f), { ret: undefined });
      }
      throw new CppError('type', s.line, t(
        `\`${said}\` is \`void\`, so it cannot return a value.`,
        `\`${said}\` نوعها \`void\`، فماينفعش ترجع قيمة.`,
      ), { fix: t(`Change \`void\` to the type you want to return.`, 'غيّر `void` للنوع اللي عايز ترجعه.') });
    }
    if (fn.isRef) {
      const kin = classOf(raw.type) && classOf(fn.type) && isKindOf(classOf(raw.type)!, classOf(fn.type)!);
      if (fn.type === 'ostream' && raw.type === 'ostream') {
        const { ev } = raw;
        return (f) => {
          const out = ev(f);
          return { ret: new Ref({ get: () => out, set: () => undefined }) };
        };
      }
      if (raw.type !== fn.type && !kin) this.coerce(raw, fn.type, s.line, 'return');
      if (raw.isConst && !fn.isConst) this.writable(raw, s.line, t('', ''));
      const loc = this.writable({ ...raw, isConst: false }, s.line, t('A reference cannot name', 'الـ reference ماينفعش يتربط بـ'));
      return (f) => {
        const at = loc(f);
        const name = labelOf(raw!, at);
        this.rt.record(s.line, t(`\`${said}\` hands back \`${name}\` itself, not a copy.`, `\`${said}\` رجّعت \`${name}\` نفسها، مش نسخة.`));
        return { ret: new Ref(at) };
      };
    }
    this.checkLoss(raw, fn.type, s.line);
    if (cares(fn.type) && s.value.k === 'name' && raw.loc && !raw.moved) {
      const v = this.scopes.slice(Math.max(1, this.base)).map((x) => x.get((s.value as { name: string }).name)).find(Boolean);
      const local = v && !fn.params.some((x) => x.name === (s.value as { name: string }).name && x.isRef);
      const { loc, src } = raw;
      if (local && raw.type === fn.type && fn.handsOver === s.value.name) {
        // Every `return` names this one, so it was built where the caller wants it.
        return (f) => {
          const at = loc(f);
          if (!(at instanceof Cell) || at.lasting) throw this.notYet(src, s.line);
          at.given = true;
          this.rt.record(s.line, t(`\`${said}\` hands back \`${src}\` itself. Nothing is copied.`, `\`${said}\` رجّعت \`${src}\` نفسها. مفيش أي نسخ.`));
          return { ret: at.value };
        };
      }
      if (local) raw = { ...raw, moved: true };
    }
    const value = this.own(this.coerce(raw, fn.type, s.line, 'return'), fn.type);
    const from = raw;
    return (f) => {
      const stages = this.calc(from, f);
      const v = value.ev(f);
      const shown = showValue(v, fn.type);
      this.rt.record(s.line, fn.name === 'main'
        ? v === 0n
          ? t('`main` ends here. 0 tells the computer everything went fine.', '`main` خلصت هنا. الـ 0 بتقول للكمبيوتر إن كله تمام.')
          : t(`\`main\` ends here with code ${shown}. Anything but 0 means "something went wrong".`, `\`main\` خلصت هنا بالكود ${shown}. أي رقم غير 0 معناه إن فيه مشكلة.`)
        : t(`\`${said}\` hands back ${shown}.`, `\`${said}\` رجّعت ${shown}.`), this.finishCalc(stages, v, fn.type));
      return { ret: v };
    };
  }

  /** What a function is called in sentences. */
  nameOf(fn: FnInfo): string {
    if (fn.what === 'lambda') return 'lambda';
    return written(fn.owner && !fn.name.includes('::') ? `${fn.owner.name}::${fn.name === 'operator T' ? `operator ${fn.type}` : fn.name}` : fn.name);
  }

  /** `static` keeps one box for the whole run, so it lives next to the globals. */
  staticDecl(s: Extract<Stmt, { k: 'decl' }>): Exec {
    const slots = this.slots;
    this.slots = this.statics;
    // Reading the line may read other functions first, and those need places of their own.
    this.statics += 1000;
    const { isStatic: _, ...plain } = s;
    this.zeroed = true;
    const runs = s.vars.map((d) => ({ d, slot: this.slots, make: this.decl({ ...plain, vars: [d] }) }));
    this.zeroed = false;
    this.slots = slots;
    return (f) => {
      for (const { d, slot, make } of runs) {
        const old = this.globals.slots[slot];
        if (old) {
          const cell = old as Cell;
          this.rt.born(f, { name: d.name, type: cell.type, isConst: s.type.isConst, loc: cell });
          this.rt.record(d.line, t(
            `\`${d.name}\` is \`static\`, so its box is still here from last time. This line is skipped.`,
            `\`${d.name}\` معمولة \`static\`، فالصندوق لسه موجود من المرة اللي فاتت. السطر ده بيتفوت.`,
          ));
          continue;
        }
        make(f);
        const cell = f.slots[slot] as Cell;
        cell.lasting = true;
        if (cares(cell.type)) this.rt.endings.push({ type: cell.type, loc: cell });
        this.globals.slots[slot] = f.slots[slot];
        delete f.slots[slot];
      }
      return undefined;
    };
  }

  /** `std::pair p{1, 2.5};` */
  private guessFrom(name: string, d: Declarator, line: number): { type?: Ty; d: Declarator } {
    const args = d.init ? [this.peekExpr(d.init)] : this.args(d.list?.items ?? d.args ?? []);
    if (name === 'array') return { type: args.length ? `std::array<${decay(args[0]).type}, ${args.length}>` : undefined, d };
    return {
      type: this.guessType(name, args, line),
      d: { ...d, list: d.list && { ...d.list, items: keepLambdas(d.list.items, args) }, args: d.args && keepLambdas(d.args, args) },
    };
  }

  randomDecl(s: Extract<Stmt, { k: 'decl' }>, d: Declarator, type: Ty): Exec {
    const { line } = d;
    const args = (d.args ?? d.list?.items ?? (d.init ? [d.init] : [])).map((a) => this.expr(a));
    const make = this.dice(type, args, { src: this.src(d), line, show: () => this.src(d) });
    const info = this.addVar(d.name, type, s.type.isConst, line);
    return (f) => {
      const cell = new Cell(d.name, type, s.type.isConst, make.ev(f));
      f.slots[info.slot] = cell;
      this.rt.born(f, { name: d.name, type, isConst: s.type.isConst, loc: cell });
      const v = cell.value;
      this.rt.record(line, v instanceof Mt19937
        ? t(`New generator \`${d.name}\`. All its numbers follow from the seed ${v.seed}.`, `مولّد جديد اسمه \`${d.name}\`. كل أرقامه طالعة من الـ seed ‏${v.seed}.`)
        : v instanceof Dist
          ? t(`\`${d.name}\` will give numbers from ${showValue(v, type)}, all equally likely.`, `\`${d.name}\` هتطلّع أرقام من ${showValue(v, type).replace('to', 'لـ')}، وكلهم بنفس الفرصة.`)
          : t(`\`${d.name}\` asks the computer itself for randomness.`, `\`${d.name}\` بتطلب العشوائية من الكمبيوتر نفسه.`));
      return undefined;
    };
  }

  decl(s: Extract<Stmt, { k: 'decl' }>): Exec {
    if (s.isStatic) return this.staticDecl(s);
    if (s.vars.some((d) => d.type)) {
      // `int* p, x;` is two declarations with different types.
      const each = s.vars.map((d) => this.decl({ ...s, type: d.type ?? s.type, vars: [{ ...d, type: undefined }] }));
      return (f) => {
        for (const run of each) run(f);
        return undefined;
      };
    }
    const runs = s.vars.map((one): Exec => {
      let d = one;
      const { line } = d;
      if (d.init && this.named(d.name).length && !this.find(d.name) && new RegExp(`(?<![:\\w])${d.name}\\s*\\(`).test(this.src(d.init))) {
        throw new CppError('type', line, t(
          `\`${d.name}\` is a variable from here on, so it cannot be called.`,
          `\`${d.name}\` بقت متغير من أول هنا، فماينفعش تتنادى.`,
        ), {
          why: t(
            'The new variable has the same name as the function, and hides it.',
            'المتغير الجديد واخد نفس اسم الدالة، فمخبّيها.',
          ),
          fix: t('Give the variable another name.', 'غيّر اسم المتغير.'),
        });
      }
      const isAuto = (s.type.name === 'auto' && !s.type.of) || (s.type.name === '*' && s.type.item!.name === 'auto');
      const guess = !isAuto && !s.type.args && !s.type.item && !s.type.of && !this.binds.has(s.type.name) && !this.instance(s.type.name) && (s.type.name === 'vector' || s.type.name === 'array' || this.recipeNamed(s.type.name))
        ? this.guessFrom(s.type.name, d, line) : undefined;
      if (guess) ({ d } = guess);
      const declared = isAuto ? undefined : guess?.type ?? this.typeOf(s.type, line);
      if (declared && !s.type.isRef && (d.dims ? false : isClass(declared) || isFunction(declared))) return this.objectDecl(s, d, declared);
      if (declared && !s.type.isRef && (d.dims || isList(declared))) return this.listDecl(s, d, declared);
      if (declared && !s.type.isRef && isRandom(declared)) return this.randomDecl(s, d, declared);
      const braced = d.list?.items ?? d.args;
      if (braced && braced.length > 1 && !(declared === 'std::string' && d.args)) {
        throw new CppError('type', line, t(
          `\`${d.name}\` holds one value, but got ${braced.length}.`,
          `\`${d.name}\` بتشيل قيمة واحدة، بس وصلها ${braced.length}.`,
        ), {
          fix: declared
            ? t(`For many values: \`std::vector<${declared}> ${d.name}\``, `لو عايز قيم كتير: \`std::vector<${declared}> ${d.name}\``)
            : t(`Say the type yourself: \`std::vector<int> ${d.name} = {...};\``, `اكتب النوع بنفسك: \`std::vector<int> ${d.name} = {...};\``),
        });
      }
      const only = d.init ?? braced?.[0];
      let init = d.args && d.args.length > 1
        ? this.construct('std::string', d.args.map((a) => this.expr(a)), { src: this.src(d), line, show: () => this.src(d) })
        : only && ((!d.init && declared && this.onPurpose(this.lookAhead(only), only, declared, line)) || this.expr(only));
      if (init && isAuto && !s.type.isRef) init = decay(init);
      if (init?.fns && !declared && init.fns.length === 1 && !init.self) init = functionValue(this, init, init.fns[0], line);
      if (init && !declared && !s.type.isRef && (isClass(init.type) || isFunction(init.type))) return this.objectDecl(s, { ...d, init: ready(init), list: undefined, args: undefined }, init.type);
      if (init && s.type.name === '*' && isAuto && !isPtr(init.type)) {
        throw new CppError('type', line, t(`\`auto*\` needs a pointer, and \`${init.src}\` is ${kindOf(init.type).en}.`, `\`auto*\` محتاجة pointer، و\`${init.src}\` ${kindOf(init.type).ar}.`), {
          fix: init.loc ? t(`Take its address: \`&${init.src}\``, `خد عنوانها: \`&${init.src}\``) : undefined,
        });
      }
      if (init && !declared && !s.type.isRef && isList(init.type)) return this.listDecl(s, { ...d, init: ready(init), list: undefined, args: undefined }, init.type);
      if (init && init.type === 'braces' && isAuto && d.init) init = this.guessList(init, line);
      if (init && init.type === 'braces' && !declared) throw this.notYet('{ { } }', line);
      if (init && !(init.fns && declared && isFnPtr(declared)) && (['void', 'function', 'manip'].includes(init.type) || (!s.type.isRef && ['ostream', 'istream'].includes(init.type)))) {
        throw new CppError('type', line, t(`\`${init.src}\` has no value to store.`, `\`${init.src}\` ملهاش قيمة تتخزن.`));
      }
      let type: Ty;
      if (isAuto) {
        if (!init) {
          throw new CppError('type', line, t(
            `\`auto ${d.name}\` has no value, so C++ cannot work out its type.`,
            `\`auto ${d.name}\` ملهاش قيمة، فـ C++ مش هتعرف تستنتج النوع.`,
          ), {
            why: t('`auto` copies the type from the value on the right.', '`auto` بتاخد النوع من القيمة اللي على اليمين.'),
            fix: t(`Give it a value: \`auto ${d.name} = 0;\``, `إديها قيمة: \`auto ${d.name} = 0;\``),
          });
        }
        type = init.type === 'text' ? 'text' : init.type;
      } else {
        type = declared!;
      }

      if (s.type.isRef) {
        if (!init) {
          throw new CppError('type', line, t(
            `The reference \`${d.name}\` must name a variable straight away.`,
            `الـ reference \`${d.name}\` لازم يتربط بمتغير من أول ما تعمله.`,
          ));
        }
        const viewed: Ex = ((type === 'ostream' || type === 'istream') && streamView(this, init, type)) || init;
        init = viewed;
        const kin = classOf(init.type) && classOf(type) && isKindOf(classOf(init.type)!, classOf(type)!);
        if (init.isConst && !s.type.isConst && !s.type.isMove && !isAuto) {
          throw new CppError('type', line, t(
            `\`${init.src}\` is \`const\`, so its reference must be \`const\` too.`,
            `\`${init.src}\` معمولة \`const\`، فالـ reference بتاعها لازم يبقى \`const\` كمان.`,
          ));
        }
        const isConst = s.type.isConst || (isAuto && Boolean(init.isConst));
        if (s.type.isMove && init.loc && !init.moved && !isAuto) {
          throw new CppError('type', line, t(`\`${written(type)}&&\` only takes something that nobody needs any more, and \`${init.src}\` has a name.`, `\`${written(type)}&&\` بتاخد حاجة محدش محتاجها تاني، و\`${init.src}\` ليها اسم.`), {
            fix: t(`Use \`&\`, or \`std::move(${init.src})\`.`, `استخدم \`&\`، أو \`std::move(${init.src})\`.`),
          });
        }
        if (init.loc || (!s.type.isConst && !s.type.isMove)) {
          if (init.loc && s.type.isConst && init.type !== type && !kin) {
            return this.decl({ ...s, type: { ...s.type, isRef: false }, vars: [{ ...d, init: ready(init), list: undefined, args: undefined }] });
          }
          const loc = this.writable({ ...init, isConst: false }, line, t('A reference cannot name', 'الـ reference ماينفعش يتربط بـ'));
          if (init.type !== type && !kin) this.coerce(init, type, line);
          const from = init.src;
          const info = this.addVar(d.name, type, isConst, line);
          return (f) => {
            const at = loc(f);
            f.slots[info.slot] = at;
            this.rt.born(f, { name: d.name, type, isConst, loc: at, refTo: at.label ?? from });
            this.rt.record(line, t(
              `\`${d.name}\` is now a second name for \`${from}\`. No new box.`,
              `\`${d.name}\` بقى اسم تاني لـ \`${from}\`. مفيش صندوق جديد.`,
            ));
            return undefined;
          };
        }
        if (cares(type)) {
          const plain = { ...s, type: { ...s.type, isRef: false, isMove: undefined } };
          const from = { ...d, init: ready(init), list: undefined, args: undefined };
          if (kin && init.type !== type) {
            // The unnamed object stays whole, only its name says less about it.
            const make = this.objectDecl(plain, { ...from, name: UNNAMED }, init.type);
            const again = this.decl({ ...s, vars: [{ ...from, init: { k: 'name', name: UNNAMED, std: false, line, start: 0, end: 0 } }] });
            return (f) => make(f) ?? again(f);
          }
          return isList(type) ? this.listDecl(plain, from, type) : this.objectDecl(plain, from, type);
        }
      }

      if (s.type.isConst && !init && !d.list) {
        throw new CppError('type', line, t(
          `\`const ${d.name}\` needs its value right now.`,
          `\`const ${d.name}\` لازم تاخد قيمتها دلوقتي.`,
        ), {
          why: t('It can never be changed later, so this is the only chance.', 'مش هينفع تتغير بعدين، فدي الفرصة الوحيدة.'),
          fix: t(`Add \`= value\` after \`${d.name}\`.`, `حط \`= value\` بعد \`${d.name}\`.`),
        });
      }
      if (init) {
        if (d.list) this.noSqueeze(init, type, line);
        this.checkLoss(init, type, line);
        init = { ...this.own(this.coerce(init, type, line), type), literal: init.literal };
      }
      const raw = init;
      const known = s.type.isConst && isInt(type) && only ? this.known(only) : undefined;
      const fixed = s.type.isConst && raw && !isPtr(type) ? this.constant(ready(raw), type) : undefined;
      if (s.type.isFixed && fixed === undefined && !isPtr(type)) {
        throw new CppError('type', line, t(`\`constexpr ${d.name}\` must be known before the program runs, and \`${only ? this.src(only) : d.name}\` is not.`, `\`constexpr ${d.name}\` لازم تبقى معروفة قبل ما البرنامج يشتغل، و\`${only ? this.src(only) : d.name}\` مش كده.`), {
          why: t('Whatever comes from the keyboard, a normal variable or a normal function is only known later.', 'أي حاجة جاية من الكيبورد أو متغير عادي أو دالة عادية بتتعرف بعدين.'),
          fix: t('Use `const`, or make everything on the right `constexpr` too.', 'استخدم `const`، أو خلي كل اللي على اليمين `constexpr` كمان.'),
        });
      }
      const info = this.addVar(d.name, type, s.type.isConst, line);
      info.known = known ?? (typeof fixed === 'bigint' ? fixed : undefined);
      info.fixed = fixed;
      const empty = d.list || this.zeroed || this.scopes.length === 1 ? zero(type) : untouched(type);
      const shownType = `${s.type.isConst ? 'const ' : ''}${type === 'text' ? 'const char*' : written(type)}`;
      return (f) => {
        const stages = raw && this.calc(raw, f);
        const v = raw ? raw.ev(f) : empty;
        const cell = new Cell(d.name, type, s.type.isConst, v);
        if (f === this.globals) cell.lasting = true;
        f.slots[info.slot] = cell;
        this.rt.born(f, { name: d.name, type, isConst: s.type.isConst, loc: cell });
        const shown = showValue(v, type);
        this.rt.record(line, v === undefined
          ? t(`New box \`${d.name}\` for \`${shownType}\`, with nothing useful in it yet.`, `صندوق جديد اسمه \`${d.name}\` نوعه \`${shownType}\`، ولسه مفيهوش قيمة مفيدة.`)
          : t(`New box \`${d.name}\` for \`${shownType}\`. Put ${shown} in it.`, `صندوق جديد اسمه \`${d.name}\` نوعه \`${shownType}\`، وحطينا فيه ${shown}.`),
          v === undefined ? undefined : this.finishCalc(stages, v, type));
        return undefined;
      };
    });
    return (f) => {
      for (const run of runs) run(f);
      return undefined;
    };
  }

  exprStmt(e: Expr, atLine = e.line): Exec {
    let x = this.expr(e);
    const line = atLine;
    // An object that nobody takes still has to end.
    if (!x.loc && cares(x.type) && e.k !== 'lambda') x = { ...settle(this, x), calls: x.calls, tells: x.tells, says: x.says };

    if (x.type === 'function') {
      throw new CppError('type', line, t(`\`${x.src}\` is not being called.`, `\`${x.src}\` ماتنادتش.`), {
        fix: t(`Add \`()\`: \`${x.src}()\``, `حط \`()\`: \`${x.src}()\``),
      });
    }

    if (x.type === 'ostream' && x.parts) {
      const shown = x.parts;
      const root = this.streamRoot(e);
      return (f) => {
        const before = this.rt.output.length;
        // Narrate the first piece that needs working out.
        const piece = shown.find(({ ex }) => !ex.literal && ex.type !== 'manip');
        const stages = piece && this.calc(piece.ex, f);
        this.rt.said = '';
        x.ev(f);
        if (this.rt.said) {
          const wrote = showValue(this.rt.said, 'text');
          this.rt.record(line, t(`Write ${wrote} into \`${root}\`.`, `اكتب \u2066${wrote}\u2069 في \`${root}\`.`), piece && piece.last !== undefined ? this.finishCalc(stages, piece.last, piece.ex.type) : undefined);
          return undefined;
        }
        const printed = showValue(this.rt.output.slice(before), 'text');
        this.rt.record(line, printed === '""'
          ? t('Nothing new on the screen.', 'مفيش حاجة جديدة على الشاشة.')
          : t(`Print ${printed}.`, `اطبع \u2066${printed}\u2069.`),
          piece && piece.last !== undefined ? this.finishCalc(stages, piece.last, piece.ex.type) : undefined);
        return undefined;
      };
    }

    if (x.type === 'istream') {
      const into = x.parts ?? [];
      const root = this.streamRoot(e);
      return (f) => {
        const from = x.ev(f) as In;
        const got = into.filter((x) => x.into).map(({ ex, into: at }) => `\`${labelOf(ex, at)}\` = ${showValue(at!.get(), ex.type)}`).join(', ');
        this.rt.record(line, from.failed
          ? t(`\`${root}\` could not read that.`, `\`${root}\` ماعرفتش تقرا ده.`)
          : from.name ? t(`Read from \`${root}\`: ${got}.`, `قرينا من \`${root}\`: ${got}.`)
          : t(`Read from the keyboard: ${got}.`, `قرينا من الكيبورد: ${got}.`));
        return undefined;
      };
    }

    const target = e.k === 'assign' || e.k === 'step' ? this.expr(e.k === 'assign' ? e.left : e.arg) : undefined;
    if (target && isClass(target.type) && e.k === 'assign' && runsSomething(e.left)) {
      return (f) => {
        x.ev(f);
        this.rt.record(line, t(`\`${x.src}\` ran.`, `\`${x.src}\` اتنفذت.`));
        return undefined;
      };
    }
    if (target && isClass(target.type)) {
      const moves = e.k === 'assign' && e.op === '=' && this.peekExpr(e.right);
      return (f) => {
        x.ev(f);
        const at = target.loc?.(f);
        const now = showValue(at?.get(), target.type);
        this.rt.record(line, moves && moves.moved
          ? t(`\`${target.src}\` took over what was in \`${moves.src}\`. Now it is ${now}.`, `\`${target.src}\` أخدت اللي كان جوه \`${moves.src}\`. دلوقتي هي ${now}.`)
          : moves && moves.loc && moves.type === target.type
            ? t(`\`${target.src}\` becomes a copy of \`${moves.src}\`: ${now}.`, `\`${target.src}\` بقت نسخة من \`${moves.src}\`: ${now}.`)
            : t(`Now \`${target.src}\` is ${now}.`, `دلوقتي \`${target.src}\` هي ${now}.`));
        return undefined;
      };
    }
    if (target && (e.k === 'assign' || e.k === 'step')) {
      const source = e.k === 'assign' ? this.coerceSource(this.expr(e.right), target.type, line) : undefined;
      // `x += 5` reads better as `x + 5`.
      const compound = e.k === 'assign' && e.op !== '=' ? e.op.slice(0, -1) : e.k === 'step' ? e.op[0] : undefined;
      const rightSrc = source?.src ?? '1';
      // `x->name` already says which box it is.
      const field = (e.k === 'assign' ? e.left : e.arg).k === 'member';
      return (f) => {
        const rest = compound && (source ? source.show(f) : '1');
        const after = compound && source && this.withAnswers(source, f);
        let stages = !compound && source ? this.calc(source, f) : undefined;
        x.ev(f);
        const { at, old, now } = this.last!;
        // A box inside the library has no name worth telling.
        const name = target.calls?.hidden || field ? target.src : labelOf(target, at);
        const home = target.src !== name || field ? undefined : at instanceof Cell && at.name !== name ? at.name : undefined;
        const which = home ? t(`\`${target.src}\` is \`${home}\`. `, `\`${target.src}\` هي \`${home}\`. `) : t('', '');
        if (compound) {
          stages = [`${name} ${compound} ${rightSrc}`, `${old} ${compound} ${rest}`];
          if (after) this.filled.set(stages, () => `${old} ${compound} ${after()}`);
        }
        this.rt.record(line, old === '?'
          ? t(`${which.en}Put ${now} in \`${name}\`.`, `${which.ar}حطينا ${now} في \`${name}\`.`)
          : home
            ? t(`${which.en}It was ${old}. Now it is ${now}.`, `${which.ar}كانت ${old}، وبقت ${now}.`)
            : t(`\`${name}\` was ${old}. Now it is ${now}.`, `\`${name}\` كانت ${old}، وبقت ${now}.`),
          this.finishCalc(stages, at.get()!, target.type));
        return undefined;
      };
    }

    const pure = ['binary', 'name', 'int', 'float', 'str', 'char', 'bool', 'group', 'unary', 'index', 'cast'].includes(e.k);
    if (pure && !x.calls && !(e.k === 'binary' && isClass(x.type))) {
      this.warn(line, e.k === 'binary' && e.op === '=='
        ? t(`\`${x.src}\` only asks a question. It changes nothing.`, `\`${x.src}\` بتسأل سؤال بس، ومش بتغير حاجة.`)
        : t(`\`${x.src}\` is worked out and thrown away.`, `\`${x.src}\` بتتحسب وتترمي.`), {
        fix: e.k === 'binary' && e.op === '=='
          ? t('To store a value, use one `=`.', 'لو عايز تخزن قيمة، استخدم `=` واحدة.')
          : t('Print it with `std::cout <<`, or store it in a variable.', 'اطبعها بـ `std::cout <<` أو خزنها في متغير.'),
      });
    }
    if (x.calls) {
      const { type } = x.calls;
      const name = this.nameOf(x.calls);
      return (f) => {
        const v = x.ev(f);
        const shown = type !== 'void' && type !== 'ostream' && !x.calls!.isRef && !x.calls!.hidden && showValue(v, type);
        this.rt.record(line, shown
          ? t(`\`${name}\` handed back ${shown}, but nothing here uses it.`, `\`${name}\` رجّعت ${shown}، بس مفيش حاجة هنا استخدمتها.`)
          : x.calls!.hidden || x.calls!.isVirtual
            ? t(`\`${x.src}\` ran.`, `\`${x.src}\` اتنفذت.`)
            : t(`\`${name}\` is done. Back to this line.`, `\`${name}\` خلصت. رجعنا للسطر ده.`));
        return undefined;
      };
    }
    return (f) => {
      const stages = x.asks && this.calc(x.asks, f);
      x.ev(f);
      const v = x.asks && this.asked;
      this.rt.record(line, x.tells?.(f) ?? x.says ?? t(`Run \`${x.src}\`.`, `نفّذ \`${x.src}\`.`),
        v !== undefined ? this.finishCalc(stages, v, x.asks!.type) : undefined);
      return undefined;
    };
  }

  /* Classes, templates and what is going on while reading them */

  /** The class whose function is being read. */
  self?: ClassInfo;
  /** That function promised `const`. */
  keeps = false;
  /** It is `static`, so there is no object. */
  noThis = false;
  /** Classes that let the current function see everything. */
  friendOf?: ClassInfo[];
  pals = new Map<string, ClassInfo[]>();
  binds: Binds = new Map();
  /** How many values each `args...` has. */
  packs = new Map<string, number>();
  packAt?: number;
  /** The first scope that belongs to the function itself. The ones below it are around a lambda. */
  base = 0;
  capture?: (name: string, v: VarInfo, line: number) => VarInfo;
  recipes = new Map<string, Recipe>();
  conceptsHere = new Map<string, ConceptDecl>();
  specials = new Map<FnInfo, { key: string; decl: FunctionDecl }[]>();
  /** Functions of classes that wait until the whole class is known. */
  waiting: FnInfo[] = [];
  /** The part of the standard library that is written in C++. */
  library?: Compiler;
  headers = new Map<string, string>();
  /** Something that may throw was used since this was last cleared. */
  risky = false;
  /** One conversion that somebody wrote is going on, and C++ never does two in a row. */
  converting?: 'silent' | 'asked';
  /** Only what is known before the program runs may be used right now. */
  fixing = false;

  state(): State {
    const { scopes, slots, current, loops, switches, usings, ns, self, keeps, noThis, friendOf, binds, packs, packAt, zeroed, gaps, base, capture, fixing } = this;
    return { scopes, slots, current, loops, switches, usings, ns, self, keeps, noThis, friendOf, binds, packs, packAt, zeroed, gaps, base, capture, fixing };
  }

  load(s: Partial<State>) {
    Object.assign(this, s);
  }

  /** Reads something that has nothing to do with the current line, and comes back. */
  apart<T>(at: Partial<State>, run: () => T): T {
    const before = this.state();
    this.load({
      scopes: [this.scopes[0] ?? new Map()], slots: 0, current: undefined, loops: 0, switches: 0, usings: this.usings.filter((u) => !u.inside), ns: '', self: undefined, keeps: false,
      noThis: false, friendOf: undefined, binds: new Map(), packs: new Map(), packAt: undefined, zeroed: false, gaps: undefined, base: 0, capture: undefined, fixing: false, ...at,
    });
    try {
      return run();
    } finally {
      this.load(before);
    }
  }

  withBinds<T>(binds: Binds, run: () => T): T {
    const before = this.binds;
    this.binds = new Map([...before, ...binds]);
    try {
      return run();
    } finally {
      this.binds = before;
    }
  }

  atPack<T>(at: number, run: () => T): T {
    const before = this.packAt;
    this.packAt = at;
    try {
      return run();
    } finally {
      this.packAt = before;
    }
  }

  /** The starting value of a field, read as part of its class but with the places of the current function. */
  within<T>(cls: ClassInfo, run: () => T): T {
    const before = this.state();
    this.load({ scopes: [this.scopes[0]], self: cls, keeps: false, noThis: false, binds: new Map([...this.binds, ...(cls.binds ?? [])]), base: 0, capture: undefined });
    try {
      return run();
    } finally {
      const { slots } = this;
      this.load({ ...before, slots });
    }
  }

  private hasPack(inner: object, line: number): boolean {
    try {
      return this.packSize(inner, line) >= 0;
    } catch {
      return false;
    }
  }

  /** How many times `inner...` is repeated. */
  packSize(inner: object, line: number): number {
    let n: number | undefined;
    const walk = (x: unknown) => {
      if (n !== undefined || !x || typeof x !== 'object') return;
      if (Array.isArray(x)) return x.forEach(walk);
      const { name, k } = x as { name?: string; k?: string };
      if (typeof name === 'string') {
        if (this.binds.get(name)?.pack) n = this.binds.get(name)!.pack!.length;
        else if (k === 'name' && this.packs.has(name)) n = this.packs.get(name);
      }
      if (k !== 'ready') Object.values(x).forEach(walk);
    };
    walk(inner);
    if (n === undefined) throw new CppError('type', line, t('There is no parameter pack in front of this `...`.', 'مفيش parameter pack قبل الـ `...` دي.'));
    return n;
  }

  eachPack<T>(inner: object, run: () => T): T[] {
    return Array.from({ length: this.packSize(inner, this.atLine) }, (_, i) => this.atPack(i, run));
  }

  /** Writes out every `args...` in a list. */
  spread(list: Expr[]): Expr[] {
    if (!list.some((x) => x.k === 'pack')) return list;
    return list.flatMap((x) => (x.k === 'pack' ? this.eachPack(x.inner, () => ready(this.expr(x.inner))) : [x]));
  }

  args(list: Expr[]): Ex[] {
    return this.spread(list).map((a) => this.expr(a));
  }

  /** Looks at an expression without keeping what that says. */
  peekExpr(e: Expr): Ex {
    const n = this.warnings.length;
    const x = this.expr(e);
    this.warnings.length = n;
    return x;
  }

  /** Works something out before the program runs. Nothing when that is not possible. */
  constant(e: Expr, to?: Ty): Val | undefined {
    const outer = this.fixing;
    const { rt } = this;
    this.fixing = true;
    try {
      this.rt ??= quiet();
      const x = this.expr(e);
      const v = (to && to !== x.type ? this.coerce(x, to, e.line) : x.type === 'bool' || isNumber(x.type) || isEnum(x.type) || isText(x.type) || isClass(x.type) || isList(x.type) || isPtr(x.type) ? x : undefined)?.ev({ fn: '', slots: [], live: [] });
      return v === undefined ? undefined : clone(v);
    } catch (err) {
      if (err instanceof NotFixed || err instanceof Thrown || err instanceof TypeError) return undefined;
      if (err instanceof CppError && err.diagnostic.kind === 'runtime') return undefined;
      throw err;
    } finally {
      this.fixing = outer;
      this.rt = rt;
    }
  }

  /** What something comes to while the program is being built, or nothing when it has to run first. */
  fixedBy(work: (f: Frame) => Val | undefined): Val | undefined {
    const { rt, fixing } = this;
    this.fixing = true;
    try {
      this.rt ??= quiet();
      return work({ fn: '', slots: [], live: [] });
    } catch (err) {
      if (err instanceof NotFixed || err instanceof Thrown || err instanceof TypeError || (err instanceof CppError && err.diagnostic.kind === 'runtime')) return undefined;
      throw err;
    } finally {
      this.fixing = fixing;
      this.rt = rt;
    }
  }

  /* Types */

  /** The class a name stands for, seen from here. */
  classNamed(name: string): ClassInfo | undefined {
    const b = this.binds.get(name);
    if (b?.type) return classOf(b.type);
    // `A::period::num`: `A` stands for a class, and `period` is a type inside it.
    const cut = name.indexOf('::');
    const head = cut > 0 ? this.binds.get(name.slice(0, cut)) : undefined;
    if (head?.type) return classOf(this.insideOf(head.type, name.slice(cut + 2), this.atLine));
    const own = this.instance(name);
    if (own) return own;
    for (const full of this.meanings(name).flat()) {
      const cls = CLASSES.get(full);
      if (cls) return cls as ClassInfo;
      const means = this.program.known.types.get(full)?.means;
      if (means && !this.program.known.types.get(full)!.template) return classOf(this.typeOf(means, this.atLine));
    }
    return undefined;
  }

  /** Inside `Stack<int>`, the name `Stack` means just that one. */
  instance(name: string): ClassInfo | undefined {
    for (let cls = this.self; cls; cls = parentOf(cls)) {
      if (cls.template === name || (cls.template && cls.template.endsWith(`::${name}`))) return cls;
      if (cls.template && name.startsWith(`${cls.template}::`)) return CLASSES.get(cls.name + name.slice(cls.template.length)) as ClassInfo | undefined;
      const base = cls.bases.find((x) => x.cls.template === name || x.cls.template?.endsWith(`::${name}`));
      if (base) return base.cls;
    }
    return undefined;
  }

  recipeNamed(name: string): Recipe | undefined {
    return this.recipes.get(name) ?? this.library?.recipes.get(name);
  }

  /** A type as it is written, with everything that hangs on it. `free` also lets `void` through. */
  fullOf(ref: TypeRef, line: number, free = false): Full {
    const { isConst, isRef, isMove } = ref;
    const bound = this.binds.get(ref.name);
    if (bound) {
      const b = bound.pack ? bound.pack[this.packAt ?? -1] : bound;
      if (!b) throw new CppError('type', line, t(`\`${ref.name}\` stands for several types, so it needs a \`...\`.`, `\`${ref.name}\` مكانها أكتر من نوع، فمحتاجة \`...\`.`));
      if (b.type === undefined) throw new CppError('type', line, t(`\`${ref.name}\` stands for a number, not a type.`, `\`${ref.name}\` مكانها رقم، مش نوع.`));
      const type = ref.inside ? this.insideOf(b.type, ref.inside, line) : b.type;
      return { type, isConst: isConst || Boolean(b.isConst), isRef: isRef || Boolean(b.isRef), isMove: isMove && !b.isRef };
    }
    if (ref.of) {
      const e = this.peekExpr(ref.of);
      const asIs = e.loc && !e.moved && (ref.of.k === 'group' || ref.of.k === 'index' || (ref.of.k === 'unary' && ref.of.op === '*'));
      // `decltype(x)` is what `x` was declared as, with its `const` and its `&`.
      const named = ref.of.k === 'name' && !ref.of.std ? this.find(ref.of.name) : undefined;
      return { type: e.type, isConst: isConst || Boolean((asIs || named) && e.isConst), isRef: isRef || Boolean(asIs) || Boolean(named?.isRef) || Boolean(e.calls?.isRef) };
    }
    if (free && ref.name === 'void') return { type: 'void', isConst, isRef };
    const inner = this.throughNames(ref, line);
    if (inner) return { type: inner.type, isConst: isConst || inner.isConst, isRef: isRef || inner.isRef, isMove: isMove && !inner.isRef };
    return { type: this.plainType(ref, line), isConst, isRef, isMove };
  }

  /** `std::remove_reference_t<T>` and `typename X<T>::type` may stand for something with a `const` or a `&`. */
  throughNames(ref: TypeRef, line: number): Full | undefined {
    if (!ref.args) return undefined;
    const known = this.program.known.types.get(ref.name);
    if (known?.means && known.template) {
      if (ref.inside) return undefined;
      const binds = fill(this, known.template, readArgs(this, ref.args, line), ref.name, line);
      return this.withBinds(binds, () => this.fullOf(known.means!, line, true));
    }
    if (!ref.inside || ref.inside.includes('::') || !this.recipeNamed(ref.name)) return undefined;
    const cls = classOf(this.typeOf({ ...ref, inside: undefined }, line));
    for (const at of cls ? family(cls) : []) {
      const alias = at.decl.aliases.find((x) => x.name === ref.inside);
      const home = at.home as Compiler;
      if (alias) return home.apart({ binds: at.binds ?? new Map(), self: at, ns: spaceOf(at.name) }, () => home.fullOf(alias.type, line, true));
    }
    return undefined;
  }

  typeOf(ref: TypeRef, line: number): Ty {
    return this.fullOf(ref, line).type;
  }

  /** `std::vector<int>::iterator`, `T::value_type` */
  insideOf(type: Ty, path: string, line: number): Ty {
    const [name, ...rest] = path.split('::');
    let found: Ty | undefined;
    const cls = classOf(type);
    if (cls) {
      for (const at of family(cls)) {
        const alias = at.decl.aliases.find((x) => x.name === name);
        const home = at.home as Compiler;
        if (alias) found = home.apart({ binds: at.binds ?? new Map(), self: at, ns: spaceOf(at.name) }, () => home.typeOf(alias.type, line));
        else if (CLASSES.has(`${at.name}::${name}`)) found = `class ${at.name}::${name}`;
        else if (home.enums.has(`${at.name}::${name}`)) found = `enum ${at.name}::${name}`;
        if (found) break;
      }
    } else if (isList(type) || type === 'std::string') {
      const inner: Ty = type === 'std::string' ? 'char' : itemType(type);
      found = { value_type: inner, reference: inner, iterator: `iterator<${type}>` as Ty, const_iterator: `iterator<const ${type}>` as Ty, size_type: 'unsigned long long' as Ty, difference_type: 'long long' as Ty,
        reverse_iterator: `class std::reverse_iterator<iterator<${type}>>` as Ty }[name];
      if (found?.startsWith('class ')) this.typeOf({ name: 'std::reverse_iterator', args: [{ type: { name: `=iterator<${type}>`, isConst: false, isRef: false } }], isConst: false, isRef: false }, line);
    } else if (isIter(type)) {
      found = { value_type: itemOf(type), reference: itemOf(type), difference_type: 'long long' as Ty }[name];
    } else if (isPtr(type)) found = { value_type: pointee(type).type, reference: pointee(type).type, difference_type: 'long long' as Ty }[name];
    if (!found) throw new CppError('type', line, t(`\`${written(type)}\` has no type called \`${name}\` inside.`, `\`${written(type)}\` مفيش جواها نوع اسمه \`${name}\`.`));
    return rest.length ? this.insideOf(found, rest.join('::'), line) : found;
  }

  /** The names that are classes, or stand for other types. */
  namedType(ref: TypeRef, line: number): Ty | undefined {
    const { name } = ref;
    if (name.startsWith('=')) return name.slice(1) as Ty;
    if (name === 'std::function') {
      this.needs('functional', 'std::function', line);
      const shape = ref.args?.[0]?.type;
      if (shape?.name !== 'sig') {
        throw new CppError('type', line, t('`std::function` needs to know the shape: `std::function<int(int, int)>`.', '`std::function` محتاجة تعرف الشكل: `std::function<int(int, int)>`.'), {
          why: t('First what it gives back, then what it takes.', 'الأول اللي بترجعه، وبعدين اللي بتاخده.'),
        });
      }
      return `std::function<${this.shape(shape, line)}>`;
    }
    if (name === 'sig') return `fn<${this.shape(ref, line)}>`;
    if (name === 'std::initializer_list') return `std::initializer_list<${this.typeOf(ref.args![0].type!, line)}>`;
    const made = this.instance(name);
    if (made && !ref.args) return ref.inside ? this.insideOf(tyOf(made), ref.inside, line) : tyOf(made);
    const known = this.program.known.types.get(name);
    if (known?.means && known.template) {
      const binds = fill(this, known.template, readArgs(this, ref.args ?? [], line), name, line);
      const type = this.withBinds(binds, () => this.typeOf(known.means!, line));
      return ref.inside ? this.insideOf(type, ref.inside, line) : type;
    }
    const recipe = this.recipeNamed(name);
    if (recipe) {
      if (!this.program.isLibrary && this.library?.recipes.get(name) === recipe) this.needs(this.library.headers.get(name) ?? '', name, line);
      if (!ref.args) {
        throw new CppError('type', line, t(`\`${name}\` needs to know its types here: \`${name}<...>\`.`, `\`${name}\` محتاجة تعرف الأنواع بتاعتها هنا: \`${name}<...>\`.`));
      }
      const given = readArgs(this, ref.args, line);
      const cls = makeClass(this, name, recipe, given, line);
      return ref.inside ? this.insideOf(tyOf(cls), ref.inside, line) : tyOf(cls);
    }
    const cls = CLASSES.get(name) as ClassInfo | undefined;
    if (cls) {
      const header = this.library?.headers.get(name);
      if (header && !this.program.isLibrary) this.needs(header, name, line);
      return `class ${name}`;
    }
    if (this.library?.enums.has(name)) {
      if (!this.program.isLibrary) this.needs(this.library.headers.get(name) ?? '', name, line);
      return `enum ${name}`;
    }
    return undefined;
  }

  /** `int(int, const std::string&)` */
  shape(ref: TypeRef, line: number): string {
    const part = (x: TypeRef): string[] => (x.pack ? this.eachPack(x, () => one(x)) : [one(x)]);
    const one = (x: TypeRef) => {
      if (x.name === 'void') return 'void';
      const full = this.fullOf(x, line);
      return `${full.isConst && full.isRef ? 'const ' : ''}${full.type}${full.isRef ? '&' : ''}`;
    };
    return `${part(ref.item!)[0]}(${ref.params!.flatMap(part).join(', ')})`;
  }

  /** `std::pair p{1, 2.5};`: works out what goes between the `< >`. */
  guessType(name: string, args: Ex[], line: number): Ty | undefined {
    if (name === 'vector' && args.length) {
      const [a] = args;
      if (isIter(a.type) && args.length === 2) return `std::vector<${itemOf(a.type)}>`;
      if (isVector(a.type) && args.length === 1) return a.type;
      return `std::vector<${a.type === 'text' ? 'std::string' : a.type}>`;
    }
    const recipe = this.recipeNamed(name);
    if (!recipe || recipe !== this.recipes.get(name) && this.program.isLibrary === false && !this.library?.recipes.has(name)) return undefined;
    // `std::greater{}`: every type is already chosen.
    if (!args.length && recipe.decl.template!.every((x) => x.fallback)) return this.typeOf({ name, args: [], isConst: false, isRef: false }, line);
    const { decl, home } = recipe;
    const ctors: FunctionDecl[] = decl.methods.filter((x) => x.what === 'ctor');
    if (!ctors.length && (decl.fields.length || decl.bases.length)) {
      const parts = [...decl.bases.map((x) => ({ type: x.type, name: '' })), ...decl.fields.filter((x) => !x.isStatic)];
      ctors.push({ ...EMPTY_FN, params: parts.slice(0, args.length).map((x) => ({ type: x.type, name: x.name, line })) });
    }
    // A copy of the same kind keeps the same types.
    if (args.length === 1 && classOf(args[0].type)?.template === name) return args[0].type;
    for (const guide of recipe.guides ?? []) {
      const probe: FnInfo = { name, type: 'void', params: [], slots: 0, line, recipe: { ...EMPTY_FN, params: guide.params, template: guide.template ?? [] }, made: new Map() };
      const got = home.apart({ ns: spaceOf(name) }, () => {
        const binds = deduce(home, probe, args, undefined, line);
        // A guide for `const char*` is only meant for that.
        const fits = binds && guide.params.every((x, i) => x.type.pack || guide.template?.length || !args[i] || [args[i].type, decay(args[i]).type].includes(home.typeOf(x.type, line)));
        if (!fits) return undefined;
        return home.withBinds(binds, () => {
          const known = guide.params.map((x): ParamInfo => (x.type.pack ? { name: '', type: 'int', isRef: false, isConst: false } : { name: x.name, ...home.fullOf(x.type, line) }));
          return home.apart2(known, new Map(), () => home.typeOf(guide.type, line));
        });
      });
      if (got) return got;
    }
    for (const ctor of ctors) {
      const recipeFn: FnInfo = { name, type: 'void', params: [], slots: 0, line, recipe: { ...ctor, template: [...decl.template!, ...(ctor.template ?? [])] }, made: new Map() };
      const got = home.apart({ ns: spaceOf(name) }, () => deduce(home, recipeFn, args, undefined, line));
      if (got) return tyOf(makeClass(this, name, recipe, decl.template!.flatMap((x) => got.get(x.name)!.pack ?? [got.get(x.name)!]), line));
    }
    return undefined;
  }

  /* Declarations */

  classDecl(decl: ClassDecl) {
    const { name, line } = decl;
    if (decl.special) {
      const recipe = this.recipes.get(name);
      if (!recipe) throw new CppError('type', line, t(`There is no template called \`${name}\` to make a special version of.`, `مفيش template اسمها \`${name}\` نعمل منها نسخة خاصة.`));
      recipe.specials.push(decl);
      return;
    }
    if (decl.template) {
      const old = this.recipes.get(name);
      if (old && !old.decl.isPromise) {
        if (decl.isPromise) return;
        throw this.twice(name, line, old.decl.line);
      }
      if (old) old.decl = decl;
      else this.recipes.set(name, { decl, specials: [], home: this, outside: [] });
      return;
    }
    const isLocal = this.scopes.length > 1;
    const old = isLocal ? undefined : (CLASSES.get(name) as ClassInfo | undefined);
    if (old?.done) {
      if (decl.isPromise || (old.home !== this && old.line === line)) return;
      throw this.twice(name, line, old.line);
    }
    if (old && decl.isPromise) return;
    const info = old ?? blankClass(this, decl, name);
    Object.assign(info, { decl, line, home: this });
    CLASSES.set(name, info);
    if (decl.isPromise) return;
    const at: Partial<State> = { ns: this.ns, self: info, binds: this.binds };
    const inner = this.self;
    this.apart(at, () => readClass(this, info, decl));
    for (const fn of [...info.ctors, ...[...info.methods.values()].flat(), ...(info.dtor ? [info.dtor] : [])]) {
      if (fn.recipe || fn.run || !fn.decl || !(fn.decl.body || fn.decl.isDefault)) continue;
      this.promise(fn, () => at);
      this.waiting.push(fn);
    }
    if (inner && !isLocal) return;
    while (this.waiting.length) this.ensure(this.waiting.shift()!, line);
  }

  /** A function that a class lets in, although it is not part of it. */
  friend(info: ClassInfo, m: FunctionDecl) {
    const ns = spaceOf(info.template ?? info.name);
    const name = ns ? `${ns}::${m.name}` : m.name;
    this.pals.set(name, [...(this.pals.get(name) ?? []), info]);
    if (m.template && !m.body) return;
    const { binds } = this;
    this.friends.push(() => this.apart({ ns, binds, self: info.template ? info : undefined }, () => {
      const fn = this.fn({ ...m, name, isInline: true, isFriend: true }, true);
      if (fn && m.body && !fn.recipe) this.promise(fn, () => ({ ns, binds, friendOf: [info], self: info, noThis: true }), name, m);
    }));
    if (info.template || !this.self) this.settleFriends();
  }
  friends: (() => void)[] = [];
  settleFriends() {
    while (this.friends.length) this.friends.shift()!();
  }

  /** Leaves the body of a function for the moment somebody needs it. */
  promise(fn: FnInfo, at: () => Partial<State>, name?: string, decl = fn.decl!) {
    fn.finish = () => {
      try {
        this.apart(at(), () => this.body(fn, decl));
      } catch (e) {
        throw name ? this.blame(e, this.askedAt, name) : e;
      }
    };
  }
  askedAt = 1;

  /** Makes sure a function is ready to run. */
  ensure(fn: FnInfo, line: number) {
    const { finish } = fn;
    if (!finish) return;
    fn.finish = undefined;
    const home = (fn.owner?.home ?? fn.home ?? this) as Compiler;
    const before = home.askedAt;
    home.askedAt = line;
    try {
      finish();
    } finally {
      home.askedAt = before;
    }
  }

  /** Something went wrong inside a template: say who asked for it. */
  blame(e: unknown, line: number, name: string): unknown {
    if (!(e instanceof CppError) || line === e.diagnostic.line) return e;
    const { diagnostic: d } = e;
    if (d.line >= LIBRARY_LINE) {
      if (this.program.isLibrary && line >= LIBRARY_LINE) return e;
      return new CppError(d.kind, line, d.message, { why: d.why, fix: d.fix });
    }
    const why = t(`This came up while filling in \`${written(name)}\` for line ${line}.`, `ده ظهر وإحنا بنملا \`${written(name)}\` عشان سطر ${line}.`);
    return new CppError(d.kind, d.line, d.message, { why: d.why ? (d.why.en.includes(why.en) ? d.why : t(`${d.why.en} ${why.en}`, `${d.why.ar} ${why.ar}`)) : why, fix: d.fix });
  }

  /** The first line of a function: what it takes and what it gives back. */
  head(m: FunctionDecl): Pick<FnInfo, 'type' | 'params' | 'isRef' | 'isConst' | 'isMove' | 'isAuto' | 'packs' | 'decl' | 'home'> {
    const packs = new Map<string, number>();
    const params = m.params.flatMap((param): ParamInfo[] => {
      if (param.type.pack) {
        const all = this.eachPack(param.type, () => this.fullOf(param.type, param.line));
        if (param.name) packs.set(param.name, all.length);
        return all.map((x, i) => ({ name: param.name && `${param.name}#${i}`, type: x.type, isRef: x.isRef, isConst: x.isConst, isMove: x.isMove || undefined }));
      }
      const { isRef, isConst, isMove } = this.fullOf(param.type, param.line);
      const type = this.paramType(param);
      return [{ name: param.name, type, isRef, isConst, isMove: isMove || undefined, fallback: param.fallback && this.fallback(param.fallback, type, param.line) }];
    });
    const isAuto = m.type.name === 'auto' && !m.type.of;
    const gives = isAuto ? undefined : m.type.name === 'void' ? { type: 'void' as Ty, isRef: false, isConst: false } : this.apart2(params, packs, () => this.fullOf(m.type, m.line, true));
    return {
      type: gives?.type ?? 'void', params, isRef: (gives ? gives.isRef : m.type.isRef) || undefined, isConst: (gives ? gives.isRef && gives.isConst : m.type.isRef && m.type.isConst) || undefined,
      isAuto: isAuto || undefined, packs: packs.size ? packs : undefined, decl: m, home: this,
    };
  }

  /** `-> decltype(a + b)` may use the parameters. */
  private apart2<T>(params: ParamInfo[], packs: Map<string, number>, run: () => T): T {
    const before = this.state();
    this.scopes = [...this.scopes, new Map()];
    this.packs = new Map([...this.packs, ...packs]);
    for (const x of params) if (x.name) this.addVar(x.name, x.type, x.isConst, this.atLine).isRef = x.isRef;
    try {
      return run();
    } finally {
      this.load(before);
    }
  }

  fallback(e: Expr, type: Ty, line: number): Ex {
    const base = { src: this.src(e), line, show: () => this.src(e) };
    if (e.k === 'list') return this.fromList(e.items, type, line, base.src, false, e);
    return this.own(this.coerce(this.expr(e), type, line), type);
  }

  /** The body of a function, in a place of its own. */
  body(fn: FnInfo, decl: FunctionDecl) {
    const cls = fn.owner;
    this.current = fn;
    if (fn.what !== 'lambda') {
      this.self = cls ?? this.self;
      this.keeps = Boolean(fn.keeps);
      this.noThis = Boolean(fn.isStatic) || !cls;
      this.friendOf ??= this.pals.get(fn.name);
    }
    if (fn.binds) this.binds = new Map([...this.binds, ...fn.binds]);
    this.packs = new Map([...this.packs, ...(fn.packs ?? [])]);
    this.slots = 0;
    const scope = new Map<string, VarInfo>();
    if (fn.what === 'lambda') this.scopes[this.scopes.length - 1] = scope;
    else this.scopes.push(scope);
    for (const param of fn.params) {
      if (param.name) this.addVar(param.name, param.type, param.isConst, decl.line).isRef = param.isRef;
      else this.slots++;
    }
    fn.handsOver = decl.body && onlyReturn(decl.body, fn.params);
    if (fn.what === 'ctor' && cls && !decl.isDefault) fn.begin = beginning(this, cls, decl);
    if (decl.isDefault) {
      if (cls && /^operator(==|<=>)$/.test(fn.name)) defaulted(this, cls, fn, decl.line);
      else fn.run = () => undefined;
      return;
    }
    // Functions may call themselves, so this one has to look written already.
    fn.run ??= () => undefined;
    const { usings } = this;
    const runs = (decl.body?.body ?? []).map((s) => this.stmt(s));
    this.usings = usings;
    this.scopes.pop();
    if (fn.isAuto) fn.isAuto = undefined;
    fn.slots = this.slots;
    fn.run = (f) => {
      for (const run of runs) {
        const signal = run(f);
        if (signal) return signal;
      }
      return undefined;
    };
  }

  /** Functions that are found because of what they are given: C++ also looks where those types live. */
  nearby(name: string, args: Ex[]): FnInfo[] {
    const all = new Set(this.named(name));
    const look = (type: Ty) => {
      while (isPtr(type)) type = pointee(type).type;
      const cls = classOf(type);
      if (cls) {
        for (const at of family(cls)) {
          const home = at.home as Compiler;
          const ns = spaceOf(at.template ?? at.name);
          for (const c of new Set([home, this])) for (const fn of c.fns.get(ns ? `${ns}::${name}` : name) ?? []) all.add(fn);
        }
        for (const b of cls.args ?? []) if (b.type && !b.type.startsWith('class std::less')) look(b.type);
      } else if (isEnum(type) && type.includes('::')) {
        for (const fn of this.fns.get(`${spaceOf(type.slice(5))}::${name}`) ?? []) all.add(fn);
      } else if (isEnum(type) && this.program.isLibrary) {
        for (const c of this.users) for (const fn of c.fns.get(name) ?? []) all.add(fn);
      }
    };
    for (const x of args) look(x.type);
    return [...all];
  }
  /** For the library: the files that use it. */
  users: Compiler[] = [];

  /** A `static` value of a class. */
  staticVar(v: VarInfo, name: string, base: { src: string; line: number }): Ex {
    const home = (v.home ?? this) as Compiler;
    const loc = (f: Frame) => f.slots[v.slot] ?? home.globals.slots[v.slot] ?? this.fixedLoc(v, name);
    return {
      ...base,
      type: v.type,
      isConst: v.isConst,
      name: base.src,
      loc,
      ev: (f) => loc(f).get()!,
      show: (f) => (isList(v.type) || isClass(v.type) ? base.src : showValue(loc(f)?.get(), v.type)),
    };
  }

  /** A `constexpr` value, for the moments when the program is not running yet. */
  fixedLoc(v: VarInfo, name: string): Loc {
    const value = v.fixed ?? v.known;
    if (value === undefined) {
      if (this.fixing) throw new NotFixed();
      throw new CppError('link', v.line, t(`\`static ${name}\` was promised in the class, but never made.`, `\`static ${name}\` اتوعد بيها في الـ class، بس محدش عملها.`), {
        why: t('The class only says that it exists. Its box still has to be created once.', 'الـ class بتقول إنها موجودة بس. الصندوق نفسه لسه لازم يتعمل مرة واحدة.'),
        fix: t('Write `inline static` and give it a value right there.', 'اكتب `inline static` وإديها قيمتها في مكانها.'),
      });
    }
    return new Cell(name, v.type, true, value);
  }

  /** Gives a `static` value of a class its box, before `main` starts. */
  startStatic(info: ClassInfo, name: string, init: Expr | undefined, list: ListExpr | undefined, line: number, args?: Expr[]) {
    const v = info.statics.get(name)!;
    v.made = true;
    const start = this.within(info, () => this.starter(v.type, { init, list, args }, { src: name, line, show: () => name }, true, name));
    const label = `${written(info.name)}::${name}`;
    this.inits.push({
      line,
      run: (f) => {
        const cell = new Cell(label, v.type, v.isConst);
        cell.lasting = true;
        start(f, cell);
        this.globals.slots[v.slot] = cell;
        if (cares(v.type)) this.rt.endings.push({ type: v.type, loc: cell });
        if (this.program.isLibrary || v.isConst) return undefined;
        this.rt.born(this.globals, { name: label, type: v.type, isConst: v.isConst, loc: cell });
        this.rt.record(line, t(`New shared box \`${label}\`, one for all objects: ${showValue(cell.value, v.type)}.`, `صندوق مشترك جديد \`${label}\`، واحد لكل الـ objects: ${showValue(cell.value, v.type)}.`));
        return undefined;
      },
    });
  }

  assertion(s: Extract<Stmt, { k: 'assert' }>) {
    const v = this.constant(s.test, 'bool');
    if (v === undefined) {
      throw new CppError('type', s.line, t(`\`${this.src(s.test)}\` is not known before the program runs.`, `\`${this.src(s.test)}\` مش معروفة قبل ما البرنامج يشتغل.`), {
        why: t('`static_assert` checks while the program is being built.', '`static_assert` بتتأكد والبرنامج لسه بيتبني.'),
      });
    }
    if (v) return;
    throw new CppError('type', s.line, s.says
      ? t(`This check failed while building: "${s.says}"`, `السؤال ده فشل وقت البناء: "${s.says}"`)
      : t(`\`static_assert\` failed: \`${this.src(s.test)}\` is false.`, `\`static_assert\` فشلت: \`${this.src(s.test)}\` طلعت false.`), {
      why: t('The program is not even built when a `static_assert` is false.', 'البرنامج مش بيتبني أصلًا لو `static_assert` طلعت false.'),
    });
  }

  /** Whether some types meet a concept. */
  concept(name: string, given: Bound[]): boolean {
    const all = this.meanings(name).flat();
    const [home, decl] = [this, this.library].flatMap((c): [Compiler, ConceptDecl][] => (c ? all.flatMap((x) => (c.conceptsHere.has(x) ? [[c, c.conceptsHere.get(x)!] as [Compiler, ConceptDecl]] : [])) : []))[0] ?? [];
    if (!home || !decl) throw new CppError('type', this.atLine, t(`There is no concept called \`${name}\`.`, `مفيش concept اسمه \`${name}\`.`));
    const binds = fill(home, decl.template, given, name, this.atLine);
    return home.apart({ ns: spaceOf(decl.name), binds }, () => {
      try {
        return Boolean(home.constant(decl.test, 'bool'));
      } catch (e) {
        if (e instanceof CppError) return false;
        throw e;
      }
    });
  }

  /** `requires(T a) { a + a; }` */
  meets(e: Extract<Expr, { k: 'requires' }>): boolean {
    const before = this.state();
    this.scopes = [...this.scopes, new Map()];
    try {
      for (const x of e.params) {
        const full = this.fullOf(x.type, x.line);
        if (x.name) this.addVar(x.name, full.type, full.isConst, x.line);
      }
      const outer = this.fixing;
      this.fixing = false;
      for (const need of e.needs) {
        if (need.isTest) {
          if (!this.constant(need.expr)) return false;
          continue;
        }
        const x = this.peekExpr(need.expr);
        const { concept } = need.gives ?? {};
        if (concept && !this.concept(concept.name, [{ type: x.type, isRef: Boolean(x.loc) || undefined }, ...readArgs(this, concept.args, e.line)].map((b, i) => (i ? b : { type: b.type })))) return false;
      }
      this.fixing = outer;
      return true;
    } catch (err) {
      if (err instanceof CppError) return false;
      throw err;
    } finally {
      this.load(before);
    }
  }

  /* Objects */

  /** Puts the first value into a box that is still empty. */
  starter(type: Ty, from: { init?: Expr; list?: ListExpr; args?: Expr[] }, base: { src: string; line: number; show: (f: Frame) => string }, zeroed: boolean, name = ''): (f: Frame, cell: Cell) => void {
    const { line } = base;
    const put = (e: Ex) => (f: Frame, cell: Cell) => {
      if (e.into) e.into(f, cell);
      else cell.value = clone(e.ev(f));
    };
    const cls = classOf(type);
    if (cls) {
      if (from.init) {
        const e = this.expr(from.init);
        if (e.build) return put(e.build(type, line));
        const same = classOf(e.type);
        if (e.type === type || (same && isKindOf(same, cls))) return put(build(this, cls, { args: [e], copies: true }, base));
        return put(convertClass(this, e, type, line) ?? (same && !cls.done ? (() => { throw notDone(cls, line); })() : build(this, cls, { args: [e], copies: true }, base)));
      }
      if (from.list) return put(build(this, cls, { list: from.list }, base));
      if (from.args) return put(build(this, cls, { args: this.args(from.args) }, base));
      return put(build(this, cls, zeroed ? {} : { bare: true }, base));
    }
    if (from.init && isPlainArray(type) && itemType(type) === 'char') {
      const e = this.expr(from.init);
      if (e.type === 'text') return put(this.charArray(e, type, line));
    }
    if (from.init) {
      const e = this.expr(from.init);
      if (!e.build) this.checkLoss(e, type, line);
      return put(this.own(this.coerce(e, type, line), type));
    }
    const list = from.list && this.spread(from.list.items);
    if (list?.length || (list && isList(type))) return put(this.own(this.fromList(list, type, line, base.src, false, from.list), type));
    if (from.args?.length) {
      const args = this.args(from.args);
      if (args.length === 1 && !isList(type)) return put(this.own(this.coerce(args[0], type, line), type));
      return put(this.own(this.construct(type, args, base), type));
    }
    const fresh = blank(this, type, zeroed || Boolean(from.list) || Boolean(from.args), line, name || base.src);
    return (f, cell) => { cell.value = fresh(f); };
  }

  /** `Player nour("Nour");` */
  objectDecl(s: Extract<Stmt, { k: 'decl' }>, d: Declarator, type: Ty): Exec {
    const { line } = d;
    const { isConst } = s.type;
    const src = this.src(d);
    if (d.dims) return this.listDecl(s, d, type);
    // A function kept in a variable may call itself by that name.
    const early = isFunction(type) ? this.addVar(d.name, type, isConst, line) : undefined;
    const start = this.starter(type, d, { src, line, show: () => src }, this.zeroed || this.scopes.length === 1, d.name);
    const info = early ?? this.addVar(d.name, type, isConst, line);
    if (s.type.isFixed) {
      info.fixed = this.fixedBy((f) => {
        const cell = new Cell(d.name, type, true);
        start(f, cell);
        return cell.value;
      });
    } else if (isConst && s.type.isConst && this.current === undefined && d.init && !cares(type)) info.fixed = this.constant(d.init, type);
    const what = written(type);
    return (f) => {
      const cell = new Cell(d.name, type, isConst);
      if (f === this.globals) cell.lasting = true;
      if (early) f.slots[info.slot] = cell;
      start(f, cell);
      f.slots[info.slot] = cell;
      this.rt.born(f, { name: d.name, type, isConst, loc: cell });
      if (f === this.globals && cares(type)) this.rt.endings.push({ type, loc: cell });
      const v = cell.value;
      const shown = showValue(v, type);
      this.rt.record(line, v instanceof Fun || type.startsWith('class lambda')
        ? t(`\`${d.name}\` now holds a function: ${v instanceof Obj ? 'the lambda' : `\`${shown}\``}.`, `\`${d.name}\` بقت شايلة دالة: ${v instanceof Obj ? 'الـ lambda' : `\`${shown}\``}.`)
        : v instanceof Obj && !v.cls.show && v.fields.size === 0
          ? t(`New object \`${d.name}\`, a \`${what}\`.`, `object جديد اسمه \`${d.name}\`، نوعه \`${what}\`.`)
          : t(`New object \`${d.name}\`, a \`${what}\`: ${shown}.`, `object جديد اسمه \`${d.name}\`، نوعه \`${what}\`: ${shown}.`));
      return undefined;
    };
  }

  /** The parts of something that comes apart: the values of an object, or the boxes of an array. */
  partsOf(whole: Ex, count: number, line: number): Ex[] {
    const cls = classOf(whole.type);
    let parts: Ex[];
    if (cls) {
      const fields = cls.all as FieldInfo[];
      const hidden = fields.find((x) => x.access !== 'public');
      if (hidden && !cls.name.startsWith('std::')) checkAccess(this, cls, hidden.access, hidden.name, line);
      parts = fields.map((field) => use(this, whole, { field, owner: field.owner, access: 'public' }, field.name, { src: `${whole.src}.${field.name}`, line }));
    } else if (isList(whole.type) && !isVector(whole.type)) {
      parts = Array.from({ length: fixedSize(whole.type)! }, (_, i) => this.box(whole, () => i, false, { src: `${whole.src}[${i}]`, line, show: () => `${whole.src}[${i}]` }));
    } else {
      throw new CppError('type', line, t(`\`${whole.src}\` is ${kindOf(whole.type).en}, and that does not come apart into names.`, `\`${whole.src}\` ${kindOf(whole.type).ar}، ودي مش بتتفك لأسماء.`), {
        why: t('It works for structs, pairs, tuples and arrays: their size is known.', 'ده بيشتغل مع الـ structs والـ pairs والـ tuples والـ arrays: عددهم معروف.'),
      });
    }
    if (parts.length !== count) {
      throw new CppError('type', line, t(`There are ${count} name(s) here, but \`${whole.src}\` has ${parts.length} part(s).`, `هنا فيه ${count} اسم، بس \`${whole.src}\` فيها ${parts.length} حتة.`), {
        fix: t('Write exactly one name for each part.', 'اكتب اسم واحد بالظبط لكل حتة.'),
      });
    }
    return parts;
  }

  /** `auto [name, score] = best();` gives each part a name. */
  bindNames(type: TypeRef, names: string[], from: Ex, line: number): (f: Frame) => string {
    const { rt } = this;
    void rt;
    const isConst = type.isConst || (type.isRef && Boolean(from.isConst));
    const slot = this.slots++;
    const own = type.isRef ? undefined : this.own(from, from.type);
    const settled = type.isRef ? settle(this, from) : undefined;
    const whole: Ex = { src: from.src, line, type: from.type, isConst, loc: (f) => f.slots[slot], ev: (f) => f.slots[slot].get()!, show: () => from.src };
    const parts = this.partsOf(whole, names.length, line);
    const vars = names.map((name, i) => (name === '_' && this.scopes[this.scopes.length - 1].has('_') ? { slot: this.slots++, type: parts[i].type, isConst } : this.addVar(name, parts[i].type, isConst || Boolean(parts[i].isConst), line)));
    return (f) => {
      if (settled) f.slots[slot] = settled.loc!(f);
      else {
        const cell = new Cell(names.join(', '), from.type, isConst);
        if (own!.into) own!.into(f, cell);
        else cell.value = clone(own!.ev(f));
        f.slots[slot] = cell;
        this.rt.born(f, { name: '', type: from.type, isConst, loc: cell, hidden: true });
      }
      return parts.map((part, i) => {
        const loc = part.loc!(f);
        f.slots[vars[i].slot] = loc;
        this.rt.born(f, { name: names[i], type: part.type, isConst: vars[i].isConst, loc, kept: true, refTo: type.isRef ? part.src : undefined });
        return `\`${names[i]}\` = ${showValue(loc.get(), part.type)}`;
      }).join(', ');
    };
  }

  /** One value by itself that may be used as an operand many times. */
  slotEx(src: string, type: Ty, line: number, isConst = false): Ex & { slot: number } {
    const slot = this.slots++;
    return { src, line, type, isConst, slot, loc: (f) => f.slots[slot], ev: (f) => f.slots[slot].get()!, show: () => src };
  }

  /** `try { ... } catch (const std::exception& e) { ... }` */
  tryStmt(s: Extract<Stmt, { k: 'try' }>): Exec {
    this.catches = true;
    const body = this.block(s.body.body);
    const catches = s.catches.map((c) => {
      this.scopes.push(new Map());
      const type = c.type && this.typeOf(c.type, c.line);
      if (c.type && classOf(type!) && !c.type.isRef) {
        this.warn(c.line, t('This catches a copy, and a copy keeps only the base part.', 'كده بتمسك نسخة، والنسخة بتاخد جزء الـ base بس.'), { fix: t(`Catch it by reference: \`const ${written(type!)}&\``, `امسكها بـ reference: \`const ${written(type!)}&\``) });
      }
      const slot = this.slots++;
      if (c.name) this.scopes[this.scopes.length - 1].set(c.name, { slot, type: type!, isConst: c.type!.isConst, line: c.line });
      const run = this.block(c.body.body);
      this.scopes.pop();
      return { ...c, ty: type, slot, run };
    });
    return (f) => {
      const { rt } = this;
      const [depth, temps] = [f.live.length, rt.temps.length];
      this.rt.record(s.line, t('Try the block. If something throws, jump to `catch`.', 'جرّب البلوك. لو حاجة عملت throw، هننط للـ `catch`.'));
      try {
        return body(f);
      } catch (x) {
        if (!(x instanceof Thrown)) throw x;
        const got = catches.find((c) => !c.ty || c.ty === x.type || (classOf(c.ty) && classOf(x.type) && isKindOf(classOf(x.type)!, classOf(c.ty)!)));
        if (!got) throw x;
        rt.unwind(f, depth, temps);
        rt.handling.push(x);
        try {
          if (got.name) {
            f.slots[got.slot] = x.cell;
            rt.born(f, { name: got.name, type: x.type, isConst: got.type!.isConst, loc: x.cell, kept: true });
          }
          rt.record(got.line, got.ty
            ? t(`Caught here: the \`${written(x.type)}\` fits this \`catch\`.`, `اتمسك هنا: الـ \`${written(x.type)}\` مناسب للـ \`catch\` دي.`)
            : t('`catch (...)` takes anything.', '`catch (...)` بتمسك أي حاجة.'));
          const signal = got.run(f);
          rt.leave(f, depth);
          if (!rt.rethrown.has(x)) endVal(this, x.type, x.cell.value, x.cell);
          return signal;
        } finally {
          rt.handling.pop();
        }
      }
    };
  }
  /** The program catches exceptions, so the library has to throw real ones. */
  catches = false;

  throwExpr(e: Extract<Expr, { k: 'throw' }>, base: { src: string; line: number }): Ex {
    const { line } = e;
    if (!e.value) {
      return {
        ...base, type: 'void', show: () => base.src,
        ev: () => {
          const { handling } = this.rt;
          const now = handling[handling.length - 1];
          if (!now) throw new CppError('runtime', line, t('There is nothing to throw again here.', 'مفيش حاجة هنا تترمي تاني.'));
          this.rt.record(line, t('Throw the same thing again, for the next `catch` outside.', 'ارمي نفس الحاجة تاني، للـ `catch` اللي بره.'));
          this.rt.rethrown.add(now);
          throw now;
        },
      };
    }
    let value = decay(this.expr(e.value));
    if (value.build) throw this.notYet(base.src, line);
    value = this.own(value, value.type);
    const { type } = value;
    return {
      ...base, type: 'void', show: () => base.src,
      ev: (f) => {
        const cell = new Cell('exception', type, false);
        if (value.into) value.into(f, cell);
        else cell.value = clone(value.ev(f));
        if (!this.program.isLibrary) {
          const what = this.whatOf(cell);
          this.rt.record(line, what === undefined
            ? t(`Throw ${showValue(cell.value, type)}. This function stops here.`, `ارمي ${showValue(cell.value, type)}. الدالة دي بتقف هنا.`)
            : t(`Throw a \`${written(type)}\`: "${what}". This function stops here.`, `ارمي \`${written(type)}\`: "${what}". الدالة دي بتقف هنا.`));
        }
        throw new Thrown(type, cell, this.program.isLibrary ? this.rt.at : line);
      },
    };
  }

  /** What `.what()` of an exception says. */
  whatOf(cell: Cell): string | undefined {
    const obj = cell.value;
    if (!(obj instanceof Obj)) return undefined;
    const fn = [...(obj.cls as ClassInfo).table.values()].find((x) => x.name === 'what');
    if (!fn) return undefined;
    this.rt.mute++;
    try {
      this.ensure(fn, cell === undefined ? 1 : this.atLine);
      return fromBytes(this.enter(fn, [], this.rt.at, cell) as string);
    } finally {
      this.rt.mute--;
    }
  }

  /** The error something ends with. */
  private caught(run: () => unknown): CppError {
    try {
      run();
    } catch (e) {
      if (e instanceof CppError) return e;
      throw e;
    }
    throw new Error('it was fine');
  }

  /** Something the real library answers with an exception. */
  raise(kind: string, what: string, friendly: CppError): CppError | Thrown {
    if (!this.rt.catches || !this.library) return friendly;
    const name = `std::${kind}`;
    const cls = CLASSES.get(name) as ClassInfo | undefined;
    if (!cls) return friendly;
    const lib = this.library;
    const text: Ex = { src: 'text', line: 1, type: 'std::string', ev: () => what, show: () => '' };
    const made = lib.apart({}, () => build(lib, cls, { args: cls.ctors.some((x) => x.params[0]?.type === 'std::string') ? [text] : [] }, { src: name, line: 1, show: () => name }));
    const cell = new Cell('exception', tyOf(cls), false);
    made.into!({ fn: '', slots: [], live: [], hidden: true }, cell);
    return new Thrown(tyOf(cls), cell, friendly.diagnostic.line, friendly);
  }

  /** Calls something kept in a value: a lambda, an object with `()`, or a function in a variable. */
  callValue(e: Expr, callee: Ex, args: Ex[], base: { src: string; line: number; show: (f: Frame) => string }): Ex {
    return callValue(this, e, callee, args, base);
  }

  /** The variable of the function around a lambda, by name. */
  localVar(name: string): VarInfo | undefined {
    for (let i = this.scopes.length - 1; i > 0; i--) {
      const v = this.scopes[i].get(name);
      if (v) return i < this.base ? this.capture!(name, v, this.atLine) : v;
    }
    return undefined;
  }

  /** What `name` means as a part of the class around this line. */
  memberHere(name: string): Found | undefined {
    for (let cls = this.self; cls; cls = parentOf(cls)) {
      const found = findIn(cls, name);
      if (found && (cls === this.self || found.fixed || found.fns?.every((x) => x.isStatic))) return found;
    }
    return undefined;
  }

  /** The object of the current function, or nothing worth naming when there is none. */
  here(line: number): Ex {
    if (!this.self || this.noThis) return { src: '', line, type: 'void', ev: () => 0n, show: () => '' };
    return me(this, { src: '*this', line });
  }

  /** `Player::count`, `Base::greet` */
  inClass(cls: ClassInfo, name: string, base: { src: string; line: number }): Ex {
    if (!cls.done && cls !== this.self) throw notDone(cls, base.line);
    const found = findIn(cls, name);
    if (!found) {
      const values = (cls.home as Compiler).enums.get(`${cls.name}::${name}`);
      const names = [...cls.statics.keys(), ...cls.methods.keys()];
      const guess = closest(name, names);
      throw new CppError('type', base.line, t(`\`${written(cls.name)}\` has no \`${name}\`.`, `\`${written(cls.name)}\` مفيهاش \`${name}\`.`), {
        fix: guess && !values ? t(`Did you mean \`${written(cls.name)}::${guess}\`?`, `قصدك \`${written(cls.name)}::${guess}\`؟`) : undefined,
      });
    }
    checkAccess(this, found.owner, found.access, name, base.line);
    if (found.fixed) return this.staticVar(found.fixed, name, base);
    const inside = this.self && !this.noThis && isKindOf(this.self, cls);
    if (found.fns) return { ...base, type: 'function', name, fns: found.fns, self: inside ? this.here(base.line) : { ...this.here(base.line), type: 'void' }, exact: true, ev: () => 0n, show: () => base.src };
    if (!inside) {
      throw new CppError('type', base.line, t(`\`${name}\` belongs to each object, not to \`${written(cls.name)}\` itself.`, `\`${name}\` بتاعة كل object لوحده، مش بتاعة \`${written(cls.name)}\` نفسها.`), {
        fix: t(`Write it after an object: \`object.${name}\``, `اكتبها بعد object: \`object.${name}\``),
      });
    }
    return use(this, this.here(base.line), found, name, base);
  }

  /* Program */

  globals: Frame = { fn: '', slots: [], live: [] };

  inits: { line: number; run: Exec }[] = [];

  /** Reads one `.cpp` file. It knows nothing about the others. */
  compile() {
    this.scopes = [new Map()];
    const { items } = this.program;
    for (const item of items) {
      if (item.k === 'function' && item.body && !this.later.has(item.name)) this.later.set(item.name, item.line);
    }
    // Globals live in their own slot range, so they never clash with a function's locals.
    let globalSlot = GLOBAL_SLOTS;
    for (const item of items) {
      this.ns = item.ns;
      for (let { ns } = item; ns; ns = ns.includes('::') ? ns.slice(0, ns.lastIndexOf('::')) : '') this.spaces.add(ns);
      if (item.k === 'decl') {
        this.slots = globalSlot;
        const { isStatic, ...plain } = item;
        const cut = item.vars[0].name.lastIndexOf('::');
        const owner = cut > 0 ? (CLASSES.get(item.vars[0].name.slice(0, cut)) as ClassInfo | undefined) : undefined;
        if (owner) {
          for (const d of item.vars) this.staticOf(owner, d);
          continue;
        }
        this.inits.push({ line: item.line, run: this.decl(plain) });
        globalSlot = this.slots;
        if (!item.type.isConst && !isStatic && !item.isInline) for (const d of item.vars) this.shared.set(d.name, d.line);
      } else if (item.k === 'enum') {
        this.enumDecl(item);
      } else if (item.k === 'using') {
        this.use(item);
      } else if (item.k === 'class') {
        this.classDecl(item);
      } else if (item.k === 'assert') {
        this.assertion(item);
      } else if (item.k === 'concept') {
        this.conceptsHere.set(item.name, item);
      } else if (item.k === 'guide') {
        const recipe = this.recipes.get(item.name);
        if (recipe) recipe.guides = [...(recipe.guides ?? []), item];
      } else {
        this.fn(item);
      }
      this.settleFriends();
    }
  }

  /** `int Player::count = 0;` */
  private staticOf(cls: ClassInfo, d: Declarator) {
    const name = d.name.slice(d.name.lastIndexOf('::') + 2);
    const v = cls.statics.get(name);
    if (!v) {
      throw new CppError('type', d.line, t(`\`${written(cls.name)}\` has no \`static\` called \`${name}\`.`, `\`${written(cls.name)}\` مفيهاش \`static\` اسمها \`${name}\`.`), {
        fix: cls.fields.some((x) => x.name === name) ? t('Write `static` in front of it inside the class.', 'اكتب `static` قبلها جوه الـ class.') : undefined,
      });
    }
    if (v.made) throw this.twice(d.name, d.line, v.line);
    if (v.home !== this) {
      // The box lives with the class, whoever creates it.
      (v.home as Compiler).startStatic(cls, name, d.init, d.list, d.line, d.args);
    } else this.startStatic(cls, name, d.init, d.list, d.line, d.args);
  }

  /** A member function whose body stands outside of its class. */
  private outside(item: FunctionDecl) {
    const { line } = item;
    const owner = item.owner!;
    const recipe = this.recipes.get(owner);
    if (recipe) {
      if (!recipe.decl.methods.some((x) => x.name === item.name && x.what === item.what)) throw this.unpromised(owner, item);
      recipe.outside.push(item);
      return;
    }
    const cls = CLASSES.get(owner) as ClassInfo | undefined;
    if (!cls) throw new CppError('type', line, t(`C++ has not seen the class \`${owner}\` yet.`, `C++ لسه ماشافتش الـ class \`${owner}\`.`));
    if (!cls.done) throw notDone(cls, line);
    const at: Partial<State> = { ns: this.ns, self: cls };
    const all = item.what === 'ctor' ? cls.ctors : item.what === 'dtor' ? (cls.dtor ? [cls.dtor] : []) : cls.methods.get(item.name) ?? [];
    if (item.template) {
      const old = all.find((x) => x.recipe && x.recipe.params.length === item.params.length);
      if (!old) throw this.unpromised(owner, item);
      old.recipe = { ...old.recipe!, ...item, access: old.access };
      return;
    }
    const head = this.apart(at, () => this.head(item));
    const probe: FnInfo = { name: item.name, slots: 0, line, ...head };
    const old = all.find((x) => !x.recipe && sameParams(x, probe) && Boolean(x.keeps) === Boolean(item.keeps));
    if (!old) throw this.unpromised(owner, item, all, probe);
    if (old.decl?.body || old.decl?.isDefault) throw this.twice(`${owner}::${item.name}`, line, old.line);
    if (!item.what && (old.type !== head.type || Boolean(old.isRef) !== Boolean(head.isRef))) {
      throw new CppError('type', line, t(`\`${owner}::${item.name}\` returns \`${written(head.type)}\` here, but \`${written(old.type)}\` in the class.`, `\`${owner}::${item.name}\` بترجع \`${written(head.type)}\` هنا، بس \`${written(old.type)}\` جوه الـ class.`));
    }
    head.params.forEach((x, i) => {
      if (x.fallback && old.params[i].fallback) throw new CppError('type', line, t(`The default for \`${x.name}\` is written twice.`, `القيمة الافتراضية لـ \`${x.name}\` مكتوبة مرتين.`), { fix: t('Keep it only inside the class.', 'سيبها جوه الـ class بس.') });
      x.fallback ??= old.params[i].fallback;
    });
    old.params = head.params;
    old.line = line;
    old.isInline ||= item.isInline;
    old.decl = { ...item, isStatic: old.isStatic, isNoexcept: old.isNoexcept };
    old.home = this;
    this.promise(old, () => at, undefined, old.decl);
    this.ensure(old, line);
  }

  private unpromised(owner: string, item: FunctionDecl, near: FnInfo[] = [], got?: FnInfo) {
    const name = item.what === 'ctor' ? owner.slice(owner.lastIndexOf(':') + 1) : item.name;
    return new CppError('type', item.line, t(`\`${owner}\` never promised this \`${name}\`.`, `\`${owner}\` عمرها ما وعدت بـ \`${name}\` دي.`), {
      why: near.length
        ? got && sameParams(near[0], got)
          ? t('Inside the class one of them says `const`, and the other does not.', 'واحدة فيهم معاها `const`، والتانية لأ.')
          : t(`Inside the class it is \`${signature(near[0])}\`.`, `جوه الـ class هي \`${signature(near[0])}\`.`)
        : t('Every member function has to be named inside the class first.', 'كل دالة في الـ class لازم أول سطر منها يبقى مكتوب جواها الأول.'),
      fix: near.length ? t('Make both first lines match, with the same types and the same `const`.', 'خلي السطرين زي بعض، بنفس الأنواع ونفس الـ `const`.') : t(`Add its first line to \`${owner}\`, ending with \`;\`.`, `ضيف أول سطر منها جوه \`${owner}\`، وفي آخره \`;\`.`),
    });
  }

  /** Starts the program: `all` are its files, and this one has `main`. */
  start(rt: Runtime, all: Compiler[]) {
    const seen = new Set<number>();
    rt.showAddresses = all.some((c) => c.pointers && !c.program.isLibrary);
    rt.catches = all.some((c) => c.catches && !c.program.isLibrary);
    rt.end = (type, loc) => endVal(this, type, loc.value, loc);
    for (const c of all) c.rt = rt;
    for (const c of all) {
      c.globals.slots = [];
      if (!c.inits.length) continue;
      if (c.program.isLibrary) {
        // Its constants are needed, but nobody has to see them being made.
        const steps = rt.trace.length;
        rt.frames.push(c.globals);
        for (const init of c.inits) init.run(c.globals);
        rt.frames.pop();
        rt.trace.length = steps;
        c.globals.live.length = 0;
        continue;
      }
      rt.frames.push(c.globals);
      for (const init of c.inits) {
        const [steps, live] = [rt.trace.length, c.globals.live.length];
        init.run(c.globals);
        // A constant from a header exists once in every file. Seeing it once is enough.
        if (seen.has(init.line)) {
          rt.trace.length = steps;
          c.globals.live.length = live;
        }
        seen.add(init.line);
      }
      if (!c.globals.live.length) rt.frames.pop();
    }
    const frame: Frame = { fn: 'main', slots: [], live: [] };
    rt.enter(frame);
    // `main(int argc, char* argv[])`: the first word is always the program itself.
    const words = new List(['./program'].map((word) => {
      const chars = new List([...word, '\0'].map((c) => BigInt(c.charCodeAt(0))));
      return pointAt(new Item(chars, 0, 'argv[0]'));
    }));
    this.main!.params.forEach((param, i) => {
      const cell = new Cell(param.name, param.type, param.isConst, i === 0 ? 1n : isOpenArray(param.type) ? words : pointAt(new Item(words, 0, 'argv[0]')));
      frame.slots[i] = cell;
      rt.born(frame, { name: param.name, type: param.type, isConst: param.isConst, loc: cell });
    });
    const signal = this.main!.run!(frame);
    if (!signal) rt.record(this.mainEnd, t('End of `main`. The program is done.', 'آخر `main`. البرنامج خلص.'));
    if (frame.live.some((v) => cares(v.type) && v.refTo === undefined && !v.kept)) {
      rt.finish();
      rt.leave(frame, 0);
    }
    while (rt.endings.length) {
      const { type, loc } = rt.endings.pop()!;
      loc.lasting = false;
      rt.end(type, loc);
    }
    this.leaks();
  }

  /** Memory from `new` that is still there when the program ends. */
  leaks() {
    const { rt } = this;
    const left = rt.heap.filter((b) => !b.hidden);
    const lines = [...new Set(left.map((b) => b.line))];
    for (const line of lines) {
      const n = left.filter((b) => b.line === line).length;
      if (left.find((b) => b.line === line)!.isOwned) {
        rt.warn({
          kind: 'warning',
          line,
          message: t('What was made here was never destroyed.', 'اللي اتعمل هنا عمره ما اتمسح.'),
          why: t('Its owners keep each other alive in a circle, or `release()` let go of it. That is a memory leak, even with smart pointers.', 'اللي ماسكينه ماسكين بعض في دايرة، أو `release()` سابته. ده memory leak، حتى مع الـ smart pointers.'),
          fix: t('Turn one side of the circle into a `std::weak_ptr`.', 'خلي ناحية واحدة من الدايرة `std::weak_ptr`.'),
        });
        continue;
      }
      rt.warn({
        kind: 'warning',
        line,
        message: n === 1
          ? t('The memory from this `new` was never given back.', 'الذاكرة اللي `new` دي أخدتها مارجعتش.')
          : t(`This \`new\` ran ${n} times and that memory was never given back.`, `\`new\` دي اشتغلت ${n} مرات، والذاكرة دي مارجعتش.`),
        why: t('This is a memory leak. In a program that runs for days, it grows until the computer slows down.', 'ده اسمه memory leak. في برنامج شغال أيام، بيفضل يكبر لحد ما الجهاز يبطّأ.'),
        fix: t('Every `new` needs one `delete`, and every `new[]` needs one `delete[]`.', 'كل `new` محتاجة `delete` واحدة، وكل `new[]` محتاجة `delete[]` واحدة.'),
      });
    }
  }

  get main(): FnInfo | undefined {
    return this.fns.get('main')?.[0];
  }

  /** The functions written here, and the ones only promised here but called. */
  get written(): FnInfo[] {
    return [...this.fns.values()].flat().filter((fn) => fn.run);
  }

  get missing(): [FnInfo, number][] {
    return [...this.called].filter(([fn]) => !fn.run);
  }

  mainEnd = 1;

  fn(item: FunctionDecl, quietly = false): FnInfo | undefined {
    if (item.owner) {
      this.outside(item);
      return undefined;
    }
    if (item.special) {
      this.specialFn(item);
      return undefined;
    }
    if (item.template) return this.templateFn(item);
    const head = this.head(item);
    const { type, params } = head;
    if (item.name === 'main' && type !== 'int') {
      throw new CppError('type', item.line, t('`main` must be `int main()`.', '`main` لازم تبقى `int main()`.'), {
        fix: t(`Change \`${item.type.name}\` to \`int\`.`, `غيّر \`${item.type.name}\` لـ \`int\`.`),
      });
    }
    const same = this.fns.get(item.name) ?? [];
    if (item.outside && !same.length) {
      const at = item.name.lastIndexOf('::');
      throw new CppError('type', item.line, t(
        `\`${item.name.slice(0, at)}\` never promised a function called \`${item.name.slice(at + 2)}\`.`,
        `\`${item.name.slice(0, at)}\` عمرها ما وعدت بدالة اسمها \`${item.name.slice(at + 2)}\`.`,
      ), {
        why: t('A function can only be written from outside if its first line is already inside the namespace.', 'الدالة ينفع تتكتب من بره بس لو أول سطر منها موجود جوه الـ namespace.'),
        fix: t('Include the header that has it, and check the spelling.', 'اعمل include للـ header اللي فيه السطر ده، وراجع الإملا.'),
      });
    }
    const old = same.find((fn) => fn.params.length === params.length && fn.params.every((x, i) =>
      x.type === params[i].type && x.isRef === params[i].isRef && Boolean(x.isMove) === Boolean(params[i].isMove) && (!x.isRef || x.isConst === params[i].isConst)) && !fn.recipe);
    if (old && old.run && item.body && old.line === item.line) throw this.twice(item.name, item.line, old.line);
    if (old && ((old.type !== type && !old.isAuto && !head.isAuto) || (old.run && item.body))) {
      throw new CppError('type', item.line, t(
        `There is already a \`${item.name}\` that takes the same types, on line ${old.line}.`,
        `فيه \`${item.name}\` بتاخد نفس الأنواع قبل كده، في سطر ${old.line}.`,
      ), {
        why: t(
          'Two functions can share a name only when what they take is different. What they return does not count.',
          'دالتين ينفع ياخدوا نفس الاسم بس لو بياخدوا حاجات مختلفة. اللي بيرجعوه مش بيفرق.',
        ),
        fix: t('Give one of them another name.', 'غيّر اسم واحدة منهم.'),
      });
    }
    params.forEach((param, i) => {
      if (param.fallback && old?.params[i].fallback && old.line !== item.line) {
        throw new CppError('type', item.line, t(
          `The default for \`${param.name}\` is written twice.`,
          `القيمة الافتراضية لـ \`${param.name}\` مكتوبة مرتين.`,
        ), { fix: t(`Keep it only on line ${old.line}.`, `سيبها في سطر ${old.line} بس.`) });
      }
      param.fallback ??= old?.params[i].fallback;
      if (i > 0 && params[i - 1].fallback && !param.fallback) {
        throw new CppError('type', item.line, t(
          `\`${params[i - 1].name}\` has a default value, so \`${param.name}\` after it needs one too.`,
          `\`${params[i - 1].name}\` ليها قيمة افتراضية، فـ \`${param.name}\` اللي بعدها لازم يبقى ليها كمان.`,
        ), {
          why: t(
            'Values are matched from left to right, so only the last ones can be left out.',
            'القيم بتتوزع من الشمال لليمين، فاللي ينفع يتساب هو اللي في الآخر بس.',
          ),
          fix: t(`Move \`${params[i - 1].name}\` to the end.`, `انقل \`${params[i - 1].name}\` في الآخر.`),
        });
      }
    });
    const info: FnInfo = old ?? {
      name: item.name,
      slots: 0,
      line: item.line,
      ...head,
      isNoexcept: item.isNoexcept,
      isConstexpr: item.isConstexpr,
      hidden: this.program.isLibrary || undefined,
    };
    // A promise that comes after the real thing changes nothing.
    if (old?.run) return old;
    info.isInline ||= item.isInline;
    info.isStatic ||= item.isStatic;
    info.params = params;
    info.line = item.line;
    if (!old) this.fns.set(item.name, [...same, info]);
    if (item.isDeleted) info.isDeleted = true;
    if (item.isFriend && !this.pals.has(item.name)) this.pals.set(item.name, []);
    if (!item.body || quietly) return info;
    info.decl = item;
    if (item.name === 'main') this.mainEnd = item.body.endLine;
    const { ns, usings } = this;
    if (this.program.isLibrary) this.promise(info, () => ({ ns }));
    else {
      this.apart({ ns, usings }, () => this.body(info, item));
    }
    return info;
  }

  /** `template <typename T> T biggest(T a, T b)` */
  private templateFn(item: FunctionDecl): FnInfo {
    const same = this.fns.get(item.name) ?? [];
    const shape = (x: FunctionDecl) => JSON.stringify([x.params.map((p) => p.type), x.template!.map((p) => [Boolean(p.value), p.pack])], (key, v) => (key === 'line' || key === 'start' || key === 'end' ? undefined : v));
    const old = same.find((x) => x.recipe && !x.recipe.body && shape(x.recipe) === shape(item));
    if (old) {
      if (item.body) {
        old.recipe = { ...item, params: item.params.map((x, i) => ({ ...x, fallback: x.fallback ?? old.recipe!.params[i].fallback })) };
        old.line = item.line;
      }
      return old;
    }
    const again = item.body && same.find((x) => x.recipe?.body && shape(x.recipe) === shape(item) && x.recipe.requires === item.requires && !item.template!.some((p) => p.concept) && !x.recipe.template!.some((p) => p.concept));
    if (again) throw this.twice(item.name, item.line, again.line);
    const info: FnInfo = {
      name: item.name, type: 'void', params: [], slots: 0, line: item.line, recipe: item, made: new Map(), home: this, isInline: true, isConstexpr: item.isConstexpr,
      hidden: this.program.isLibrary || undefined, isNoexcept: item.isNoexcept, isDeleted: item.isDeleted,
    };
    this.fns.set(item.name, [...same, info]);
    return info;
  }

  /** `template <> int size<bool>(bool x)`: a version for one choice only. */
  private specialFn(item: FunctionDecl) {
    const all = (this.fns.get(item.name) ?? []).filter((x) => x.recipe);
    const given = item.special!.length ? readArgs(this, item.special!, item.line) : undefined;
    const args = item.params.map((x): Ex => ({ src: x.name, line: x.line, type: this.typeOf(x.type, x.line), ev: () => 0n, show: () => x.name }));
    for (const fn of all) {
      const binds = this.deduce(fn, args, given, item.line);
      if (!binds) continue;
      const key = fn.recipe!.template!.map((x) => boundName(binds.get(x.name)!)).join('; ');
      this.specials.set(fn, [...(this.specials.get(fn) ?? []), { key, decl: item }]);
      return;
    }
    throw new CppError('type', item.line, t(`There is no template \`${item.name}\` that this could be a special version of.`, `مفيش template اسمها \`${item.name}\` تبقى دي نسخة خاصة منها.`));
  }
}

/* ---------- Linker ---------- */

/** What makes a function the same one in every file: its name and what it takes, not what its parameters are called. */
const symbol = (fn: FnInfo) =>
  `${fn.owner ? `${fn.owner.name}::` : ''}${fn.name}(${fn.params.map((x) => `${x.isRef && x.isConst ? 'const ' : ''}${x.type}${x.isRef ? '&' : ''}`).join()})`;

/** Joins the files: every promise has to find its function, and no name may exist twice. Gives back the one with `main`. */
function link(all: Compiler[]): Compiler {
  const known = new Map<string, FnInfo>();
  const globals = new Map<string, number>();
  for (const c of all) {
    for (const fn of c.written) {
      if (fn.isStatic) continue;
      const old = known.get(symbol(fn));
      if (old && !(old.isInline && fn.isInline)) throw doubled(fn.name, fn.line, old.line);
      known.set(symbol(fn), fn);
    }
    for (const [name, line] of c.shared) {
      const old = globals.get(name);
      if (old !== undefined) throw doubled(name, line, old);
      globals.set(name, line);
    }
  }
  for (const c of all) {
    for (const [fn, line] of c.missing) {
      if (fn.owner?.name.startsWith('lambda') || fn.finish || fn.isPure || fn.isDefault || fn.what === 'lambda' || fn.hidden || fn.isDeleted) continue;
      if (fn.owner) throw unwritten(fn, line);
      const found = known.get(symbol(fn));
      if (found && found.type === fn.type) {
        fn.real = found;
        continue;
      }
      const near = [...known.values()].find((x) => x.name === fn.name);
      const spread = all.length > 1;
      throw new CppError('link', line, t(
        `\`${fn.name}\` was promised on line ${fn.line}, but it is not written anywhere.`,
        `\`${fn.name}\` اتوعد بيها في سطر ${fn.line}، بس مش مكتوبة في أي حتة.`,
      ), {
        why: found
          ? t(
              `Here it hands back \`${written(fn.type)}\`, but on line ${found.line} it hands back \`${written(found.type)}\`. The real linker does not even check this, and the answers would be garbage.`,
              `هنا بترجع \`${written(fn.type)}\`، بس في سطر ${found.line} بترجع \`${written(found.type)}\`. والـ linker الحقيقي مش بيراجع دي أصلًا، والنتايج كانت هتطلع أي كلام.`,
            )
          : near
          ? t(
              `There is a \`${written(near.type)} ${signature(near)}\` on line ${near.line}. To C++ that is a different function.`,
              `فيه \`${written(near.type)} ${signature(near)}\` في سطر ${near.line}. بس دي بالنسبة لـ C++ دالة تانية.`,
            )
          : t(
              'A first line that ends with `;` only says the function exists. Something still has to do the work.',
              'أول سطر لما ينتهي بـ `;` بيقول إن الدالة موجودة بس. لسه لازم حد يكتب الشغل نفسه.',
            ),
        fix: near
          ? t('Make the two first lines match, type by type.', 'خلي السطرين الأولانيين زي بعض، نوع بنوع.')
          : spread
            ? t(`Write \`${signature(fn)}\` with its \`{ }\` in one of the \`.cpp\` files.`, `اكتب \`${signature(fn)}\` بالـ \`{ }\` بتاعتها في واحد من ملفات الـ \`.cpp\`.`)
            : t(`Write \`${signature(fn)}\` with its \`{ }\`, using the same types.`, `اكتب \`${signature(fn)}\` بالـ \`{ }\` بتاعتها، وبنفس الأنواع.`),
      });
    }
  }
  const first = all.find((c) => c.main?.run);
  if (!first) {
    throw new CppError('link', 1, t('This program has no `main`.', 'البرنامج ده مفيهوش `main`.'), {
      why: t('Running a C++ program means running its `main` function.', 'تشغيل أي برنامج C++ معناه تشغيل الدالة `main` اللي فيه.'),
      fix: t('Put your code inside `int main() { ... }`.', 'حط الكود جوه `int main() { ... }`.'),
    });
  }
  return first;
}

/** A member function that was called, but only promised. */
const unwritten = (fn: FnInfo, line: number) => {
  const cls = written(fn.owner!.name);
  return new CppError('link', line, t(`\`${cls}::${fn.name}\` was promised on line ${fn.line}, but it is not written anywhere.`, `\`${cls}::${fn.name}\` اتوعد بيها في سطر ${fn.line}، بس مش مكتوبة في أي حتة.`), {
    why: t('Inside the class it only has a first line. Something still has to do the work.', 'جوه الـ class ليها أول سطر بس. لسه لازم حد يكتب الشغل نفسه.'),
    fix: t(`Write \`${cls}::${signature(fn)}\` with its \`{ }\` below the class or in a \`.cpp\` file.`, `اكتب \`${cls}::${signature(fn)}\` بالـ \`{ }\` بتاعتها تحت الـ class أو في ملف \`.cpp\`.`),
  });
};

const doubled = (name: string, line: number, old: number) =>
  new CppError('link', line, line === old
    ? t(`\`${name}\` ended up in more than one file.`, `\`${name}\` بقت موجودة في أكتر من ملف.`)
    : t(`\`${name}\` is written twice: here and on line ${old}.`, `\`${name}\` مكتوبة مرتين: هنا وفي سطر ${old}.`), {
    why: line === old
      ? t('This header is pasted into several `.cpp` files, so each of them got its own full copy. The linker accepts only one.', 'الـ header ده بيتلزق في أكتر من ملف `.cpp`، فكل واحد فيهم بقى معاه نسخة كاملة. والـ linker بيقبل واحدة بس.')
      : t('Every file is fine alone. The linker finds two when it joins them, and cannot choose.', 'كل ملف لوحده تمام. بس الـ linker لقى اتنين وهو بيجمعهم، ومش هيعرف يختار.'),
    fix: line === old
      ? t('Keep only the first line, ending with `;`, in the header. Move the rest to a `.cpp` file.', 'سيب أول سطر بس في الـ header وفي آخره `;`، وانقل الباقي لملف `.cpp`.')
      : t('Delete one of them, or give it another name.', 'امسح واحدة منهم، أو غيّر اسمها.'),
  });

/* ---------- Entry point ---------- */

const unique = (list: Diagnostic[]) =>
  list.filter((w, i) => list.findIndex((o) => o.line === w.line && o.message.en === w.message.en) === i);

/** Turns line numbers of the whole program into "line 3 of `shapes.h`", also inside sentences. */
function placed(source: string) {
  const files = hasFiles(source) ? splitFiles(source) : [];
  /** Skips text in quotes or backticks: a program may print the words "line 3" itself. */
  const words = (text: Text, home?: string): Text => {
    const swap = (s: string, lang: 'en' | 'ar') => s.replace(/"[^"]*"|`[^`]*`|(line|سطر) (\d+)/g, (all, word, n) => {
      const at = word && locate(files, Number(n));
      if (!at) return all;
      const here = `${word} ${at.line}`;
      return at.file === home ? here : lang === 'en' ? `${here} of \`${at.file}\`` : `${here} في \`${at.file}\``;
    });
    return { en: swap(text.en, 'en'), ar: swap(text.ar, 'ar') };
  };
  return {
    step(s: TraceStep): TraceStep {
      const at = locate(files, s.line);
      return at ? { ...s, ...at, event: words(s.event, at.file) } : s;
    },
    message(d: Diagnostic): Diagnostic {
      const at = locate(files, d.line);
      return at ? { ...d, ...at, message: words(d.message, at.file), why: d.why && words(d.why, at.file), fix: d.fix && words(d.fix, at.file) } : d;
    },
  };
}

/** Working it out changes something, so it may not be worked out again just to talk about it. */
function runsSomething(e: unknown): boolean {
  if (!e || typeof e !== 'object') return false;
  if (['call', 'assign', 'step', 'new', 'method'].includes((e as { k?: string }).k ?? '')) return true;
  return Object.values(e).some((x) => (Array.isArray(x) ? x.some(runsSomething) : runsSomething(x)));
}

/** Nobody caught it, so the whole program stops. */
function uncaught(e: Thrown, c: Compiler): CppError {
  if (e.friendly) return e.friendly;
  const what = c.whatOf(e.cell);
  const type = `\`${written(e.type)}\``;
  return new CppError('runtime', e.line, what === undefined
    ? t(`Nobody caught this: ${showValue(e.cell.value, e.type)}, a ${type}.`, `محدش مسك دي: ${showValue(e.cell.value, e.type)}، ونوعها ${type}.`)
    : t(`Nobody caught this ${type}: "${what}"`, `محدش مسك الـ ${type} ده: "${what}"`), {
    why: t('An exception that leaves `main` ends the program on the spot.', 'الـ exception اللي يخرج من `main` بيوقف البرنامج في مكانه.'),
    fix: t('Put the risky call in a `try`, with a `catch` that fits.', 'حط النداء ده جوه `try`، ومعاها `catch` مناسبة.'),
  });
}

export function runCpp(source: string, input = ''): RunResult {
  const all: Compiler[] = [];
  let rt: Runtime | undefined;
  const { step, message } = placed(source);
  const result = (error?: Diagnostic): RunResult => ({
    ok: !error,
    output: rt ? fromBytes(rt.output) : '',
    steps: (rt?.finish() ?? []).map(step),
    error: error && message(error),
    warnings: unique([...all.flatMap((c) => c.warnings), ...(rt?.warnings ?? [])]).map(message),
    readsInput: all.some((c) => c.readsInput) || (Boolean(error) && /\bcin\b/.test(source)),
  });
  try {
    ENUMS.clear();
    CLASSES.clear();
    const lib = usesLibrary(source) ? library() : undefined;
    let shelf: Compiler | undefined;
    if (lib) {
      shelf = new Compiler(lib.program);
      shelf.headers = lib.headers;
      shelf.users = all;
      shelf.compile();
    }
    const programs = read(source);
    const files = hasFiles(source) ? splitFiles(source) : [];
    for (const program of programs) {
      const c = new Compiler(program, shelf);
      c.elsewhere = (name) => {
        const home = programs.flatMap((x) => x.items).find((x) => x.k === 'function' && x.body && x.name === name);
        const file = home && locate(files, home.line)?.file;
        const header = files.find((f) => /\.h(pp)?$/.test(f.name) && new RegExp(`\\b${name.slice(name.lastIndexOf(':') + 1)}\\s*\\(`).test(f.text))?.name;
        return file && file !== program.file ? { file, header } : undefined;
      };
      all.push(c);
      c.compile();
    }
    const first = link(all);
    rt = new Runtime(input);
    for (const f of files) if (!isCode(f.name)) rt.save(f.name, toBytes(f.text && !f.text.endsWith('\n') ? `${f.text}\n` : f.text));
    first.start(rt, shelf ? [shelf, ...all] : all);
    return result();
  } catch (e) {
    if (e instanceof Thrown) return result(uncaught(e, all[0]).diagnostic);
    if (e instanceof RangeError && /call stack/i.test(e.message)) return result(new CppError('runtime', rt?.at ?? 1, t('The program calls itself too deeply.', 'البرنامج بينادي نفسه بعمق زيادة.')).diagnostic);
    if (!(e instanceof CppError)) throw e;
    return result(e.diagnostic);
  }
}
