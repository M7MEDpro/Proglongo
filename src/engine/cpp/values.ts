import { Dist, Mt19937, Surprise } from './random.ts';
import type { Loc } from './model.ts';

/** Many values in a row: a plain array, a std::array or a std::vector. A box with no value yet is undefined. */
export class List {
  items: (Val | undefined)[];
  /** Stands for the memory the boxes are in. A vector that outgrows it moves to a new one. */
  buffer: object = {};
  /** How many boxes fit before it has to move. */
  room: number;
  gone?: Gone;
  /** Just taken from somewhere that gave it up, so storing it needs no copy. */
  fresh = false;
  constructor(items: (Val | undefined)[]) {
    this.items = items;
    this.room = items.length;
  }
  /** Call after changing the number of items. */
  settle(before: number) {
    const n = this.items.length;
    if (n <= this.room) return;
    this.room = before + Math.max(before, n - before);
    this.buffer = {};
  }
}

/** Why a box is not there any more: its block ended, it was deleted, or its vector moved. */
export type Gone = 'scope' | 'deleted' | 'moved';

/** A row of boxes a pointer can walk over. A single variable is a row of one. */
export interface Place {
  /** The same object for the same memory. */
  id: object;
  /** The list the boxes are in, to mark the ones a line used. */
  row?: object;
  size(): number;
  /** One box of it, readable and writable. */
  box(at: number): { get(): Val | undefined; set(v: Val): void };
  name(at: number): string;
  gone(): Gone | undefined;
}

/** The value of a pointer: which box it points at. Without a place it is `nullptr`. */
export class Ptr {
  place?: Place;
  at: number;
  constructor(place?: Place, at = 0) {
    this.place = place;
    this.at = at;
  }
  same(other: Ptr) {
    return this.place?.id === other.place?.id && (!this.place || this.at === other.at);
  }
}
export const NULL = new Ptr();

/** A function kept in a variable. */
export class Fun {
  name: string;
  /** The function itself, as the runtime knows it. */
  info: object;
  /** The lambda or object it belongs to. */
  self?: Loc;
  constructor(name: string, info: object, self?: Loc) {
    this.name = name;
    this.info = info;
    this.self = self;
  }
}

/** What the values need to know about a class. The compiler knows more. */
export interface Shape {
  name: string;
  size: number;
  align: number;
  /** Every value inside, the ones of its bases first. */
  all: { name: string; type: Ty; isRef: boolean }[];
  /** For the classes of the standard library: how they look from outside. */
  show?: (o: Obj) => string;
  /** For containers: what to draw in a row of boxes. */
  boxes?: (o: Obj) => string[];
  /** Those boxes have no positions. */
  loose?: boolean;
  /** For smart pointers: the name of what they own. */
  points?: (o: Obj) => string | undefined;
}

/** One object of a class. */
export class Obj {
  cls: Shape;
  /** While it is being built or taken apart, it counts as its base. */
  now: Shape;
  fields = new Map<object, Loc>();
  /** Its insides were moved somewhere else. */
  empty = false;
  constructor(cls: Shape) {
    this.cls = cls;
    this.now = cls;
  }
  /** One of its values, by name. */
  at(name: string): Val | undefined {
    for (const [field, loc] of this.fields) if ((field as { name: string }).name === name) return loc.get();
    return undefined;
  }
}

/** Every class of the program that is running, with its templates filled in. */
export const CLASSES = new Map<string, Shape>();
export const isClass = (ty: Ty) => ty.startsWith('class ') && !ty.endsWith('*') && !ty.endsWith(']');
/** `std::function<int(int)>` */
export const isFunction = (ty: Ty) => ty.startsWith('std::function<') && ty.endsWith('>');
/** Where text is written to: the screen, a file or a string. */
export class Out {
  write: (text: string) => void;
  format: Format = { precision: 6, fixed: false, boolalpha: false };
  width = 0;
  left = false;
  fill = ' ';
  constructor(write: (text: string) => void) {
    this.write = write;
  }
}

/** Where `>>` takes its text from: the keyboard, a file or a string. */
export interface In {
  isIn: true;
  text: string;
  pos: number;
  failed: boolean;
  eof: boolean;
  /** What it is called in messages. The keyboard has none. */
  name?: string;
}

/** Something with positions: the items of a list, or the characters of a string. */
export interface Row {
  /** The same object for the same storage. */
  id: object;
  read(): Val[];
  write(items: Val[]): void;
  /** Set when pointers were given instead of iterators. */
  place?: Place;
  /** The list has new memory by now, so old positions mean nothing. */
  moved?(): boolean;
}

/** What `.begin()` and `.end()` give: a position in a row. */
export class Iter {
  row: Row;
  at: number;
  constructor(row: Row, at: number) {
    this.row = row;
    this.at = at;
  }
}

/** Integers, char and bool are bigint; double and float are number; text is a byte string. */
export type Val = bigint | number | string | List | Iter | Mt19937 | Dist | Surprise | Ptr | Fun | Obj | Out | In;

/** Lists are copied when they are stored, exactly like every other value in C++. */
export const clone = <T extends Val | undefined>(v: T): T => {
  if (v instanceof List) {
    if (!v.fresh) return new List(v.items.map(clone)) as T;
    v.fresh = false;
    return v;
  }
  return v instanceof Mt19937 ? (v.copy() as T) : v;
};

export type Ty =
  | `std::vector<${string}>` | `std::array<${string}>` | `${string}[${string}` | `iterator<${string}>` | 'braces'
  | 'std::mt19937' | 'std::random_device' | `std::uniform_${string}`
  /** The full name of an `enum class`. */
  | `enum ${string}`
  /** The full name of a class, with its template arguments. */
  | `class ${string}`
  | `std::function<${string}>` | `std::initializer_list<${string}>`
  /** Pointers: `int*`, `const int*`, `int**`. */
  | `${string}*` | 'nullptr'
  /** A pointer to a function: `fn<int(int, const std::string&)>`. */
  | `fn<${string}>`
  | `std::bitset<${string}>`
  | 'signed char' | 'unsigned char' | 'unsigned short'
  | 'int' | 'short' | 'long' | 'long long' | 'unsigned int' | 'unsigned long long' | 'char' | 'bool'
  | 'double' | 'float' | 'std::string' | 'text' | 'void' | 'ostream' | 'istream' | 'manip' | 'function';

interface IntInfo {
  bits: number;
  signed: boolean;
  rank: number;
}

export const INTS: Partial<Record<string, IntInfo>> = {
  bool: { bits: 1, signed: false, rank: 0 },
  char: { bits: 8, signed: true, rank: 1 },
  'signed char': { bits: 8, signed: true, rank: 1 },
  'unsigned char': { bits: 8, signed: false, rank: 1 },
  short: { bits: 16, signed: true, rank: 2 },
  'unsigned short': { bits: 16, signed: false, rank: 2 },
  int: { bits: 32, signed: true, rank: 3 },
  'unsigned int': { bits: 32, signed: false, rank: 4 },
  long: { bits: 64, signed: true, rank: 5 },
  'long long': { bits: 64, signed: true, rank: 6 },
  'unsigned long long': { bits: 64, signed: false, rank: 7 },
};

/** The names inside each `enum class` of the program that is running. */
export const ENUMS = new Map<string, Map<bigint, string>>();
export const isEnum = (ty: Ty) => ty.startsWith('enum ') && !ty.endsWith('*') && !ty.endsWith(']');
/** The parts of <random>. */
export const isRandom = (ty: Ty) => ty === 'std::mt19937' || ty === 'std::random_device' || isDist(ty);
export const isDist = (ty: Ty) => ty.startsWith('std::uniform_') && ty.endsWith('>');
/** A type the way it is written in the program. */
export const written = (ty: string): string => {
  const known = WRITTEN.get(ty);
  if (known) return known;
  const made = shortened(write(ty));
  if (WRITTEN.size > 5000) WRITTEN.clear();
  WRITTEN.set(ty, made);
  return made;
};
/** `std::chrono::duration<long long, std::ratio<1, 1000>>` is what everybody calls `milliseconds`. */
const TIMES: Record<string, string> = { '1, 1': 'seconds', '1': 'seconds', '60, 1': 'minutes', '3600, 1': 'hours', '86400, 1': 'days', '1, 1000': 'milliseconds', '1, 1000000': 'microseconds', '1, 1000000000': 'nanoseconds' };
const shortened = (s: string) => (s.includes('std::chrono::') || s.includes('std::ranges::') ? s
  .replace(/std::chrono::duration<(?:long long|int), std::ratio<([\d, ]+)>>/g, (all, x: string) => (TIMES[x] ? `std::chrono::${TIMES[x]}` : all))
  .replace(/std::chrono::time_point<std::chrono::system_clock, std::chrono::days>/g, 'std::chrono::sys_days')
  .replace(/std::chrono::time_point<(std::chrono::\w+), [^<>]*>/g, '$1::time_point')
  .replace(/^std::ranges::(\w+_view)<.*>$/, 'std::ranges::$1') : s);
const WRITTEN = new Map<string, string>();
/** What the library fills in by itself, and nobody writes. */
const FILLED = /^(std::(less|hash|default_delete|deque)<.*>|0|1|false|true)$/;
/** `std::map<int, int, std::less<int>>` is written `std::map<int, int>`. */
function tidy(name: string): string {
  if (!name.includes('std::')) return name;
  const open = name.indexOf('<');
  if (open < 0 || !name.endsWith('>')) return name;
  const head = name.slice(0, open);
  const inside = splitTypes(name.slice(open + 1, -1)).map((x) => (x.startsWith('const ') ? `const ${tidy(x.slice(6))}` : tidy(x)));
  if (head === 'std::__walker' && inside[2] === '1') return `std::list<${inside[0]}>::iterator`;
  if (head === 'std::__walker') return inside[0].startsWith('std::pair<const ') ? `std::map<${splitTypes(inside[0].slice(16, -1)).join(', ')}>::iterator` : `std::set<${inside[0]}>::iterator`;
  if (/^std::(map|set|multi\w+|unordered_\w+|unique_ptr|stack|queue)$/.test(head)) while (inside.length > 1 && FILLED.test(inside[inside.length - 1])) inside.pop();
  if (head === 'std::priority_queue' && inside[2]?.startsWith('std::less<')) inside.length = 1;
  return `${head}<${inside.join(', ')}>`;
}
const write = (ty: string): string => {
  const plain = tidy(ty.replace(/\b(enum|class) /g, '').replace(/lambda#\d+/g, 'lambda').replace(/^text$/, 'const char*'));
  if (!plain.startsWith('fn<')) return plain;
  const { ret, params } = fnParts(plain as Ty);
  return `${written(ret)} (*)(${params.map(written).join(', ')})`;
};

/** Splits `int, std::array<int, 3>` at the commas that are not inside brackets. */
export function splitTypes(list: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < list.length; i++) {
    if ('<(['.includes(list[i])) depth++;
    else if ('>)]'.includes(list[i])) depth--;
    else if (list[i] === ',' && !depth) {
      out.push(list.slice(from, i).trim());
      from = i + 1;
    }
  }
  const last = list.slice(from).trim();
  return last ? [...out, last] : out;
}

export const isFnPtr = (ty: Ty) => ty.startsWith('fn<');
/** `fn<int(int, bool)>` in its parts. */
export function fnParts(ty: Ty): { ret: Ty; params: Ty[] } {
  const inside = ty.slice(ty.indexOf('<') + 1, -1);
  let depth = 0;
  let open = 0;
  for (let i = inside.length - 1; i >= 0; i--) {
    if (inside[i] === ')') depth++;
    else if (inside[i] === '(' && --depth === 0) {
      open = i;
      break;
    }
  }
  return { ret: inside.slice(0, open) as Ty, params: splitTypes(inside.slice(open + 1, -1)) as Ty[] };
}

export const isPtr = (ty: Ty) => ty.endsWith('*');
/** What a pointer points at, and whether it may be changed through it. */
export function pointee(ty: Ty): { type: Ty; isConst: boolean } {
  const type = ty.slice(0, -1) as Ty;
  return type.startsWith('const ') && !isPtr(type) ? { type: type.slice(6) as Ty, isConst: true } : { type, isConst: false };
}
export const ptrTo = (type: Ty, isConst = false): Ty => `${isConst && !isPtr(type) && type !== 'text' ? 'const ' : ''}${type}*`;
export const isBits = (ty: Ty) => ty.startsWith('std::bitset<');
const CHARS = ['char', 'signed char', 'unsigned char'];
export const isChar = (ty: Ty) => CHARS.includes(ty);

/** How many bytes a value of this type takes, the way 64-bit compilers do it. */
export function bytes(ty: Ty): number {
  if (isPtr(ty) || isFnPtr(ty) || ty === 'text' || ty === 'nullptr') return 8;
  if (isPlainArray(ty)) return (fixedSize(ty) ?? 0) * bytes(itemType(ty));
  if (isClass(ty)) return CLASSES.get(ty.slice(6))?.size ?? 8;
  if (isFunction(ty)) return 32;
  if (ty.startsWith('std::initializer_list<')) return 16;
  if (ty in INTS) return Math.max(1, INTS[ty]!.bits / 8);
  if (isEnum(ty)) return 4;
  if (ty === 'double') return 8;
  if (ty === 'float') return 4;
  if (ty === 'std::string') return 32;
  if (isVector(ty)) return 24;
  if (isBits(ty)) return Math.ceil(Number(ty.slice(12, -1)) / 64) * 8;
  if (ty.startsWith('std::array<')) return fixedSize(ty)! * bytes(itemType(ty));
  return 8;
}
/** Types only sit at addresses that their biggest piece divides. */
export function align(ty: Ty): number {
  if (isPlainArray(ty) || ty.startsWith('std::array<')) return align(itemType(ty));
  if (isClass(ty)) return CLASSES.get(ty.slice(6))?.align ?? 8;
  return Math.min(8, bytes(ty));
}

export const isInt = (ty: Ty) => ty in INTS;
export const isFloat = (ty: Ty) => ty === 'double' || ty === 'float';
export const isNumber = (ty: Ty) => isInt(ty) || isFloat(ty);
export const isText = (ty: Ty) => ty === 'std::string' || ty === 'text';

export const isVector = (ty: Ty) => (ty.startsWith('std::vector<') || isInitList(ty)) && ty.endsWith('>');
/** `{1, 2, 3}` on its way into a function. */
export const isInitList = (ty: Ty) => ty.startsWith('std::initializer_list<') && ty.endsWith('>');
/** `int[3]`: the kind of array C++ got from C. */
export const isPlainArray = (ty: Ty) => ty.endsWith(']');
/** `int[]`: a plain array handed to a function, which no longer knows its size. */
export const isOpenArray = (ty: Ty) => ty.includes('[]');
export const isIter = (ty: Ty) => ty.startsWith('iterator<') && ty.endsWith('>');
export const isList = (ty: Ty) => isVector(ty) || (ty.startsWith('std::array<') && ty.endsWith('>')) || isPlainArray(ty);

/** Where the sizes of a plain array start: `std::array<int, 3>[2]` -> just before `[2]`. */
const dimsAt = (ty: Ty) => ty.indexOf('[', ty.lastIndexOf('>') + 1);

/** The type of one item. For `int[2][3]` that is `int[3]`: one row. */
export function itemType(ty: Ty): Ty {
  if (isPlainArray(ty)) {
    const at = dimsAt(ty);
    return (ty.slice(0, at) + ty.slice(ty.indexOf(']', at) + 1)) as Ty;
  }
  if (isVector(ty) || isIter(ty)) return ty.slice(ty.indexOf('<') + 1, -1) as Ty;
  if (isDist(ty)) return ty.slice(ty.indexOf('<') + 1, -1) as Ty;
  return ty.slice(11, ty.lastIndexOf(', ')) as Ty;
}

/** How many items a fixed-size array has. */
export function fixedSize(ty: Ty): number | undefined {
  if (isPlainArray(ty)) {
    const at = dimsAt(ty);
    return Number(ty.slice(at + 1, ty.indexOf(']', at))) || undefined;
  }
  return isVector(ty) ? undefined : Number(ty.slice(ty.lastIndexOf(', ') + 2, -1));
}

/** The value of `T{}`: zeros, empty text, empty lists. */
export function zero(ty: Ty): Val {
  if (ty === 'std::string') return '';
  if (isPtr(ty) || isFnPtr(ty) || isFunction(ty)) return NULL;
  if (isBits(ty)) return '0'.repeat(Number(ty.slice(12, -1)));
  if (isList(ty)) return new List(Array.from({ length: fixedSize(ty) ?? 0 }, () => zero(itemType(ty))));
  return convert(0n, ty);
}

/** What a new local variable holds before anyone fills it: numbers are left as they are, whatever that is. */
export function untouched(ty: Ty): Val | undefined {
  if (ty === 'std::string' || isBits(ty) || isFunction(ty)) return zero(ty);
  if (isList(ty)) return new List(Array.from({ length: fixedSize(ty) ?? 0 }, () => untouched(itemType(ty))));
  return undefined;
}

/** The type both sides are turned into before arithmetic. */
export function commonType(a: Ty, b: Ty): Ty {
  if (isFloat(a) || isFloat(b)) return a === 'double' || b === 'double' ? 'double' : 'float';
  const up = (ty: Ty): Ty => (INTS[ty]!.rank < 3 ? 'int' : ty);
  const [x, y] = [up(a), up(b)];
  return INTS[x]!.rank >= INTS[y]!.rank ? x : y;
}

export function wrap(value: bigint, ty: Ty): bigint {
  const info = INTS[ty]!;
  if (ty === 'bool') return value === 0n ? 0n : 1n;
  return info.signed ? BigInt.asIntN(info.bits, value) : BigInt.asUintN(info.bits, value);
}

export const fits = (value: bigint, ty: Ty) => wrap(value, ty) === value;

export function convert(value: Val, to: Ty): Val {
  if (to === 'std::string' || to === 'text') {
    return typeof value === 'bigint' ? String.fromCharCode(Number(BigInt.asUintN(8, value))) : value;
  }
  if (to === 'double') return Number(value);
  if (to === 'float') return Math.fround(Number(value));
  if (to === 'bool') return Number(value) !== 0 ? 1n : 0n;
  if (isInt(to)) {
    if (typeof value === 'number') return Number.isFinite(value) ? wrap(BigInt(Math.trunc(value)), to) : 0n;
    return wrap(value as bigint, to);
  }
  return value;
}

/* Text is stored as UTF-8 bytes, so .size() and [] match real C++ for Arabic and emoji too. */
export const toBytes = (text: string) =>
  Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join('');

export const fromBytes = (bytes: string) =>
  new TextDecoder().decode(Uint8Array.from(bytes, (c) => c.charCodeAt(0)));

/* ---------- Printing ---------- */

export interface Format {
  precision: number;
  fixed: boolean;
  boolalpha: boolean;
  /** 16 after `std::hex`. */
  base?: number;
  showbase?: boolean;
}

/** toFixed, but exact halves go to the even digit like C++ does (0.125 -> 0.12). */
function toFixedEven(v: number, digits: number): string {
  const rounded = v.toFixed(digits);
  if (Math.abs(v) >= 1e21) return rounded;
  const exact = Math.abs(v).toFixed(100);
  const rest = exact.slice(exact.indexOf('.') + 1 + digits);
  if (!/^50*$/.test(rest)) return rounded;
  const whole = BigInt((exact.slice(0, exact.indexOf('.')) + exact.slice(exact.indexOf('.') + 1)).slice(0, -(100 - digits)));
  const even = whole % 2n === 0n ? whole : whole + 1n;
  const s = even.toString().padStart(digits + 1, '0');
  const body = digits ? `${s.slice(0, -digits)}.${s.slice(-digits)}` : s;
  return v < 0 ? `-${body}` : body;
}

export function printDouble(v: number, f: Format): string {
  if (Number.isNaN(v)) return 'nan';
  if (!Number.isFinite(v)) return v < 0 ? '-inf' : 'inf';
  if (Object.is(v, -0)) return f.fixed && f.precision ? `-0.${'0'.repeat(f.precision)}` : '-0';
  if (f.fixed) return toFixedEven(v, f.precision);
  if (v === 0) return '0';
  const digits = Math.max(1, f.precision);
  const [mantissa, expText] = v.toExponential(digits - 1).split('e');
  const exp = Number(expText);
  const trim = (s: string) => (s.includes('.') ? s.replace(/\.?0+$/, '') : s);
  if (exp < -4 || exp >= digits) {
    return `${trim(mantissa)}e${exp < 0 ? '-' : '+'}${String(Math.abs(exp)).padStart(2, '0')}`;
  }
  return trim(toFixedEven(v, digits - 1 - exp));
}

export function printValue(v: Val, ty: Ty, f: Format): string {
  if (ty === 'bool') return f.boolalpha ? (v ? 'true' : 'false') : String(v);
  if (isChar(ty)) return String.fromCharCode(Number(BigInt.asUintN(8, v as bigint)));
  if (isFloat(ty)) return printDouble(v as number, f);
  if (f.base && f.base !== 10 && typeof v === 'bigint') {
    // Other bases have no minus sign: they show the bits.
    return (f.showbase && v ? (f.base === 16 ? '0x' : '0') : '') + BigInt.asUintN(INTS[ty]?.bits ?? 64, v).toString(f.base);
  }
  return String(v);
}

const visible = (s: string) =>
  fromBytes(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(/\0/g, '\\0');

function enumName(ty: Ty, v: bigint): string {
  const full = ty.slice(5);
  const name = ENUMS.get(full)?.get(v);
  return name ? `${full.slice(full.lastIndexOf(':') + 1)}::${name}` : `${full}(${v})`;
}

/** What a pointer points at, in words short enough for a box. */
export function showPtr(p: Ptr): string {
  if (!p.place) return 'nullptr';
  const gone = p.place.gone();
  if (gone) return gone === 'deleted' ? 'deleted memory' : 'gone';
  const name = p.place.name(p.at);
  return name.startsWith('heap') ? name : `&${name}`;
}

let deep = 0;
/** `{hp: 100, name: "Nour"}` */
export function showObj(o: Obj): string {
  if (deep > 3) return '{…}';
  deep++;
  try {
    if (o.cls.show) return o.cls.show(o);
    const parts = [...o.fields].filter(([field]) => !(field as { name: string }).name.startsWith('__')).slice(0, 8).map(([field, loc]) => {
      const { name, type } = field as { name: string; type: Ty };
      return `${name}: ${showValue(loc.get(), type)}`;
    });
    return `{${parts.join(', ')}${o.fields.size > 8 ? ', …' : ''}}`;
  } finally {
    deep--;
  }
}

/** How a value looks inside its memory box: the way you would write it in code. */
export function showValue(v: Val | undefined, ty: Ty): string {
  if (v === undefined) return '?';
  if (v instanceof Obj) return showObj(v);
  if (v instanceof Out) return 'a stream';
  if (v instanceof List) {
    const shown = v.items.slice(0, 12).map((x) => showValue(x, itemType(ty)));
    return `{${shown.join(', ')}${v.items.length > 12 ? ', …' : ''}}`;
  }
  if (v instanceof Ptr) return showPtr(v);
  if (v instanceof Fun) return v.name;
  if (v instanceof Iter) return `position ${v.at}`;
  if (v instanceof Mt19937) return `seed ${v.seed}, ${v.given} used`;
  if (v instanceof Dist) return isFloat(itemType(ty)) ? `${showValue(v.from, 'double')} to ${showValue(v.to, 'double')}` : `${v.from} to ${v.to}`;
  if (v instanceof Surprise) return 'ready';
  if (isEnum(ty)) return enumName(ty, v as bigint);
  if (ty === 'bool') return v ? 'true' : 'false';
  if (isBits(ty)) return v as string;
  if (isChar(ty)) {
    const code = Number(BigInt.asUintN(8, v as bigint));
    return code < 128 ? `'${visible(String.fromCharCode(code))}'` : `'\\x${code.toString(16)}'`;
  }
  if (isText(ty)) return `"${visible(v as string)}"`;
  if (isFloat(ty)) {
    const n = v as number;
    const s = ty === 'float' ? String(Number(n.toPrecision(7))) : String(Number(n.toPrecision(15)));
    return /^-?\d+$/.test(s) ? `${s}.0` : s;
  }
  return String(v);
}
