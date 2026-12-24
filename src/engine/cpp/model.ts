import { CppError, type Diagnostic } from './errors.ts';
import type { Access, ClassDecl, Expr, FieldDecl, FunctionDecl } from './parser.ts';
import { t, type Text } from './text.ts';
import {
  type In,
  align, bytes, clone, fnParts, fromBytes, isClass, isDist, isEnum, isFnPtr, isFunction, isIter, isList, isOpenArray, isPlainArray, isPtr, isVector, itemType, List, Obj, Out, pointee, Ptr,
  showPtr, showValue, toBytes, written,
  type Format, type Gone, type Place, type Shape, type Ty, type Val,
} from './values.ts';

/* ---------- Public shape ---------- */

/** One box of an array or a vector. In a grid it is a whole row. */
export interface TraceItem {
  value: string;
  changed: boolean;
  /** This line used the box. */
  used: boolean;
  items?: TraceItem[];
  /** The insides of an object. */
  fields?: TraceVar[];
}

export interface TraceVar {
  name: string;
  type: string;
  value: string;
  isConst: boolean;
  /** Set for references: the name of the variable it is another name for. */
  refTo?: string;
  changed: boolean;
  /** The boxes of an array or a vector, cut after the first ones when there are too many to draw. */
  items?: TraceItem[];
  /** How many boxes were left out. */
  more?: number;
  /** The boxes have no positions: a map, a set, a stack. */
  loose?: boolean;
  /** The insides of an object. */
  fields?: TraceVar[];
  /** For text: the positions this line used. */
  used?: number[];
  /** Where the box is, shown when the program works with addresses. */
  address?: string;
  /** For pointers: the name of the box it points at. */
  points?: string;
}

export interface TraceFrame {
  fn: string;
  vars: TraceVar[];
}

/** The program's state right after one line ran. */
export interface TraceStep {
  line: number;
  /** Which file the line is in, when the program has several. */
  file?: string;
  event: Text;
  /** Each stage of a calculation: ["x + 3", "12 + 3", "15"]. */
  calc?: string[];
  output: string;
  frames: TraceFrame[];
  /** Boxes made with `new` that nobody deleted yet. */
  heap?: TraceVar[];
  /** The files on the disk at that moment. */
  files?: { name: string; text: string }[];
}

export interface RunResult {
  ok: boolean;
  output: string;
  steps: TraceStep[];
  error?: Diagnostic;
  warnings: Diagnostic[];
  /** The program reads from the keyboard. */
  readsInput: boolean;
}

/** Lines of the library count from here, so its messages never point into the learner's program. */
export const LIBRARY_LINE = 10_000_000;
export const MAX_STEPS = 100_000;
export const MAX_TRACE = 1_500;
export const MAX_DEPTH = 400;
export const MAX_OUTPUT = 20_000;
export const cares = (ty: Ty): boolean => isClass(ty) || isFunction(ty) || (isList(ty) && !isOpenArray(ty) && cares(itemType(ty)));
export const GLOBAL_SLOTS = 1_000_000;
export const MAX_ITEMS = 100_000;
export const MAX_SHOWN = 40;

/* ---------- Runtime ---------- */

export interface Loc {
  get(): Val | undefined;
  set(v: Val): void;
  /** For one box of a row: `scores[2]`, with the real position. */
  label?: string;
  /** The row this box is in, for pointers to it. */
  place?(): { place: Place; at: number };
}

/** What a function that returns a reference hands back: the box itself. */
export class Ref {
  loc: Loc;
  constructor(loc: Loc) {
    this.loc = loc;
  }
}

export class Cell implements Loc {
  readonly name: string;
  readonly type: Ty;
  readonly isConst: boolean;
  value: Val | undefined;
  /** Set once the variable is no more. */
  gone?: Gone;
  /** `static` and global variables outlive their block. */
  lasting = false;
  /** Its object was handed to the caller, so there is nothing left here to end. */
  given = false;
  /** A value that was made for a `const &`: it lives until the whole line is done, not just the call. */
  lent = false;

  constructor(name: string, type: Ty, isConst: boolean, value?: Val) {
    this.name = name;
    this.type = type;
    this.isConst = isConst;
    this.value = clone(value);
  }
  get() {
    return this.value;
  }
  set(v: Val) {
    // A list stays the same row of boxes when it gets new contents, so other names for it keep working.
    if (v instanceof List && this.value instanceof List) refill(this.value, v);
    else this.value = clone(v);
  }
  place(): { place: Place; at: number } {
    const place: Place = { id: this, size: () => 1, box: () => this, name: () => this.name, gone: () => this.gone };
    return { place, at: 0 };
  }
}

/** New contents for the same list. It moves only when they do not fit. */
function refill(list: List, from: List) {
  list.items = clone(from).items;
  if (list.items.length > list.room) {
    list.room = list.items.length;
    list.buffer = {};
  }
}

/** The boxes of a list as something a pointer can point into. */
export function placeOf(list: List, name: string): Place {
  const { buffer } = list;
  return {
    id: buffer,
    row: list,
    size: () => list.items.length,
    box: (at) => new Item(list, at, `${name}[${at}]`),
    name: (at) => (at < list.items.length ? `${name}[${at}]` : `${name} + ${at}`),
    gone: () => list.gone ?? (list.buffer === buffer ? undefined : 'moved'),
  };
}

/** One box inside a list. */
export class Item implements Loc {
  private list: List;
  private at: number;
  readonly label: string;

  constructor(list: List, at: number, label: string) {
    this.list = list;
    this.at = at;
    this.label = label;
  }
  get() {
    return this.list.items[this.at];
  }
  set(v: Val) {
    const old = this.get();
    if (v instanceof List && old instanceof List) refill(old, v);
    else this.list.items[this.at] = clone(v);
  }
  place() {
    return { place: placeOf(this.list, this.label.slice(0, this.label.lastIndexOf('['))), at: this.at };
  }
}

/** Memory taken with `new`. */
export interface Block {
  name: string;
  cell: Cell;
  isArray: boolean;
  line: number;
  /** Made by the library for itself. */
  hidden?: boolean;
  /** Made for a smart pointer, so nobody wrote `new`. */
  isOwned?: boolean;
}

export interface Live {
  name: string;
  type: Ty;
  isConst: boolean;
  loc: Loc;
  refTo?: string;
  /** It belongs to somebody else, so it does not end here. */
  kept?: boolean;
  /** Not worth showing. */
  hidden?: boolean;
}

export interface Frame {
  fn: string;
  slots: Loc[];
  live: Live[];
  /** Where the stack stood when this function was called. */
  top?: number;
  /** The object a member function works on. */
  self?: Loc;
  /** Library code: the learner sees what it does, not how. */
  hidden?: boolean;
  /** How many temporaries there were when it started. */
  temps?: number;
  /** Parts that are already built, in case the constructor never finishes. */
  partial?: { type: Ty; loc: Cell }[];
}

/** What `throw` sends up through the calls. */
export class Thrown {
  type: Ty;
  cell: Cell;
  line: number;
  /** What to tell the learner when nobody catches it. */
  friendly?: CppError;
  constructor(type: Ty, cell: Cell, line: number, friendly?: CppError) {
    this.friendly = friendly;
    this.type = type;
    this.cell = cell;
    this.line = line;
  }
}

export class Runtime {
  output = '';
  /** What was typed. */
  keyboard: In;
  eofOk = false;
  /** The disk: every file by its name. */
  files = new Map<string, string>();
  /** How far `sleep_for` has pushed the clock, in nanoseconds. */
  slept = 0n;
  folders = new Set<string>();
  /** What this line wrote to somewhere that is not the screen. */
  said = '';
  private shelf?: { name: string; text: string }[];
  steps = 0;
  trace: TraceStep[] = [];
  frames: Frame[] = [];
  warnings: Diagnostic[] = [];
  screen = new Out((text) => this.write(text));
  format: Format = this.screen.format;
  /** `std::cerr` ends up on the same screen, but keeps its own format. */
  errors = new Out((text) => this.write(text));
  /** Where the current `>>` is reading. */
  from: In;
  /** Where the current `<<` is writing. */
  out = this.screen;
  /** Values nobody keeps, until their line is over. */
  temps: { type: Ty; loc: Cell }[] = [];
  /** Globals and `static` variables with something to do at the very end. */
  endings: { type: Ty; loc: Cell }[] = [];
  /** The learner's line that the library is working for. */
  at = 1;
  /** Ends an object: runs its destructor. The compiler fills this in. */
  end: (type: Ty, loc: Cell) => void = () => {};
  /** What is being handled right now, for a bare `throw;`. */
  handling: Thrown[] = [];
  /** Exceptions that wait in a `std::future`. */
  saved: Thrown[] = [];
  rethrown = new WeakSet<Thrown>();
  /** Somewhere in the program there is a `catch`. */
  catches = false;
  /** More than one: nothing is recorded. */
  mute = 0;
  private seen = new Map<object, string[]>();
  /** The boxes used since the last line was recorded. */
  private used = new Map<object, Set<number>>();
  heap: Block[] = [];
  /** How many of them got a number to be called by. */
  made = 0;
  /** Every block ever taken with `new`, to tell a second `delete` from a wild one. */
  blocks = new Map<object, Block>();
  /** The program works with addresses, so show them. */
  showAddresses = false;
  private stack = 0x7ffe40;
  private fixedArea = 0x404040;
  private heapEnd = 0x1f4a80;
  private addresses = new Map<object, number>();
  /** The latest line that did not fit in the trace. */
  private beyond?: { line: number; event: Text; calc?: string[] };

  constructor(input: string) {
    this.keyboard = { isIn: true, text: toBytes(input), pos: 0, failed: false, eof: false };
    this.from = this.keyboard;
  }

  /** Changes the disk. */
  save(name: string, text: string | undefined) {
    if (text === undefined) this.files.delete(name);
    else this.files.set(name, text);
    this.shelf = undefined;
  }

  private disk() {
    this.shelf ??= [...this.files].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, text]) => ({ name, text: fromBytes(text) }));
    return this.shelf.length ? this.shelf : undefined;
  }

  use(row: object, at: number) {
    const set = this.used.get(row);
    if (set) set.add(at);
    else this.used.set(row, new Set([at]));
  }

  write(text: string) {
    this.output += text;
    if (this.output.length > MAX_OUTPUT) {
      throw new CppError('runtime', this.trace[this.trace.length - 1]?.line ?? 1, t(
        'The program printed far too much, so it was stopped.',
        'البرنامج طبع كمية كبيرة جدًا، فوقفناه.',
      ), { fix: t('Check that your loop has a way to end.', 'اتأكد إن الـ loop عندك ليها نهاية.') });
    }
  }

  tick(line: number) {
    if (++this.steps > MAX_STEPS) {
      throw new CppError('runtime', line, t(
        'This loop never ends, so it was stopped.',
        'الـ loop دي مش بتخلص، فوقفناها.',
      ), {
        why: t('Its condition is always true.', 'الشرط بتاعها دايمًا true.'),
        fix: t(
          'Make sure something inside the loop changes the variable the condition looks at.',
          'اتأكد إن فيه حاجة جوه الـ loop بتغير المتغير اللي الشرط بيبص عليه.',
        ),
      });
    }
  }

  record(line: number, event: Text, calc?: string[]) {
    if (this.mute || this.frames[this.frames.length - 1]?.hidden) {
      this.steps -= 0.8;
      return this.tick(this.at);
    }
    this.tick(line);
    if (this.trace.length >= MAX_TRACE) {
      this.beyond = { line, event, calc };
      return;
    }
    this.trace.push(this.snapshot(line, event, calc));
  }

  /** A long run is cut in the middle, but its last step always shows how it really ended. */
  finish() {
    if (this.beyond) this.trace.push(this.snapshot(this.beyond.line, this.beyond.event, this.beyond.calc));
    this.beyond = undefined;
    return this.trace;
  }

  /** What a container showed on the line before. */
  private looked = new WeakMap<object, string[]>();

  /** Compares with the previous line, once per storage, so every name for it agrees. */
  private look(id: object, now: string[], done: Map<object, boolean[]>): boolean[] {
    const known = done.get(id);
    if (known) return known;
    const old = this.seen.get(id);
    const changed = now.map((v, i) => old?.[i] !== v);
    this.seen.set(id, now);
    done.set(id, changed);
    return changed;
  }

  /** Made up, but laid out the way a real computer does it: neighbours are neighbours. */
  addressOf(loc: Loc, type: Ty): number {
    const { place, at } = loc.place?.() ?? { place: { id: loc }, at: 0 };
    return this.baseOf(place.id, loc, type) + at * bytes(type);
  }

  addressIn(p: Ptr, type: Ty): number {
    if (!p.place) return 0;
    const { id } = p.place;
    return this.baseOf(id, id instanceof Cell ? id : undefined, type) + p.at * bytes(type);
  }

  private baseOf(id: object, loc: Loc | undefined, type: Ty): number {
    // A plain array and its first box start at the same place.
    if (loc instanceof Cell && loc.value instanceof List && !isVector(loc.type)) id = loc.value.buffer;
    const known = this.addresses.get(id);
    if (known !== undefined) return known;
    const cell = loc instanceof Cell ? loc : undefined;
    const size = cell ? bytes(cell.type) : bytes(type);
    const to = cell ? align(cell.type) : 8;
    let at: number;
    if (!cell || this.blocks.has(cell)) {
      at = this.heapEnd;
      const inside = cell?.value instanceof List ? cell.value.items.length * bytes(itemType(cell.type)) : 0;
      this.heapEnd += Math.ceil((Math.max(size, inside) + 16) / 16) * 16;
    } else if (cell.lasting) {
      at = Math.ceil(this.fixedArea / to) * to;
      this.fixedArea = at + size;
    } else {
      at = Math.floor((this.stack - size) / to) * to;
      this.stack = at;
    }
    this.addresses.set(id, at);
    return at;
  }

  /** The variables of a frame that were made after the first `depth` ones are gone now. */
  leave(f: Frame, depth: number) {
    for (let i = f.live.length - 1; i >= depth; i--) {
      const { loc, refTo, type, kept } = f.live[i];
      if (refTo === undefined && !kept && loc instanceof Cell && !loc.lasting) {
        if (!loc.given && loc.value !== undefined && cares(type)) {
          f.live.length = i + 1;
          this.end(type, loc);
        }
        loc.gone = 'scope';
        if (loc.value instanceof List) loc.value.gone = 'scope';
      }
    }
    f.live.length = depth;
  }

  /** Makes a variable visible. It gets its address right away, so variables sit in the order they were made. */
  born(f: Frame, v: Live) {
    f.live.push(v);
    if (this.showAddresses && v.refTo === undefined) this.addressOf(v.loc, v.type);
  }

  /** Gives memory from `new` back. */
  release(block: Block, _line: number) {
    block.cell.gone = 'deleted';
    if (block.cell.value instanceof List) block.cell.value.gone = 'deleted';
    const at = this.heap.lastIndexOf(block);
    if (at >= 0) this.heap.splice(at, 1);
  }

  /** Ends the temporaries that were made after the first `depth`. */
  sweep(depth: number) {
    while (this.temps.length > depth) {
      const { type, loc } = this.temps.pop()!;
      if (!loc.given) this.end(type, loc);
      loc.gone = 'scope';
    }
  }

  /** Takes everything apart between a `throw` and the `catch` that got it. */
  unwind(f: Frame, depth: number, temps: number) {
    while (this.frames[this.frames.length - 1] !== f) {
      const top = this.frames[this.frames.length - 1];
      this.sweep(top.temps ?? temps);
      this.leave(top, 0);
      for (const { type, loc } of (top.partial ?? []).reverse()) this.end(type, loc);
      top.partial = undefined;
      this.exit(top);
    }
    this.sweep(temps);
    this.leave(f, depth);
  }

  enter(f: Frame) {
    f.top = this.stack;
    f.temps = this.temps.length;
    this.frames.push(f);
  }

  exit(f: Frame) {
    this.leave(f, 0);
    this.frames.pop();
    this.stack = f.top ?? this.stack;
  }

  private boxes(list: List, type: Ty, done: Map<object, boolean[]>): TraceItem[] {
    const inner = itemType(type);
    const items = list.items.slice(0, MAX_SHOWN);
    const values = items.map((x) => showValue(x, inner));
    const changed = this.look(list, values, done);
    return items.map((x, i) => ({
      value: values[i],
      changed: changed[i] ?? true,
      used: this.used.get(list)?.has(i) ?? false,
      items: x instanceof List ? this.boxes(x, inner, done) : undefined,
      fields: x instanceof Obj && !x.cls.show ? this.insides(x, done) : undefined,
    }));
  }

  /** The values inside an object, each as a box of its own. */
  private insides(o: Obj, done: Map<object, boolean[]>, depth = 0): TraceVar[] {
    return [...o.fields].filter(([field, loc]) => !(loc as { hidden?: boolean }).hidden && !(field as FieldInfo).name.startsWith('__')).map(([field, loc]) => {
      const { name, type, isRef, isConst } = field as FieldInfo;
      const inner = loc.get();
      const value = showValue(inner, type);
      const plain: TraceVar = { name, type: written(type), value, isConst, refTo: isRef ? (loc as Cell).name ?? loc.label ?? name : undefined, changed: this.look(loc, [value], done)[0] };
      if (inner instanceof List && depth < 2) plain.items = this.boxes(inner, type, done);
      if (inner instanceof Obj && inner.cls.show) plain.points = inner.cls.points?.(inner);
      const boxes = inner instanceof Obj && depth < 2 ? inner.cls.boxes?.(inner) : undefined;
      if (boxes) Object.assign(plain, drawn(boxes), { loose: (inner as Obj).cls.loose });
      if (inner instanceof Obj && !inner.cls.show && depth < 3) plain.fields = this.insides(inner, done, depth + 1);
      if (inner instanceof Ptr && inner.place) plain.points = showPtr(inner).replace(/^&/, '');
      return plain;
    });
  }

  /** One variable the way the memory panel draws it. */
  private picture(v: Live, done: Map<object, boolean[]>): TraceVar {
    const now = v.loc.get();
    const value = showValue(now, v.type);
    const plain: TraceVar = { name: v.name, type: written(v.type), value, isConst: v.isConst, refTo: v.refTo, changed: false };
    if (this.showAddresses) plain.address = hex(this.addressOf(v.loc, v.type));
    if (now instanceof List) {
      const size = this.look(v.loc, [String(now.items.length)], done)[0];
      const items = this.boxes(now, v.type, done);
      const more = Math.max(0, now.items.length - MAX_SHOWN) || undefined;
      return { ...plain, items, more, changed: size || items.some((x) => x.changed) };
    }
    if (now instanceof Obj) {
      const changed = this.look(v.loc, [value], done)[0];
      const boxes = now.cls.boxes?.(now);
      if (boxes) {
        const old = this.looked.get(v.loc) ?? [];
        this.looked.set(v.loc, boxes);
        const { items, more } = drawn(boxes);
        return { ...plain, changed, more, loose: now.cls.loose, items: items.map((x) => ({ ...x, changed: !old.includes(x.value) })) };
      }
      if (now.cls.show) return { ...plain, changed, points: now.cls.points?.(now) };
      return { ...plain, changed, fields: this.insides(now, done) };
    }
    if (now instanceof Ptr && now.place) {
      plain.points = showPtr(now).replace(/^&/, '');
      plain.value = hex(this.addressIn(now, pointee(v.type).type));
    }
    const used = this.used.get(v.loc);
    return { ...plain, changed: this.look(v.loc, [value], done)[0], used: used && [...used] };
  }

  snapshot(line: number, event: Text, calc?: string[]): TraceStep {
    const done = new Map<object, boolean[]>();
    const step: TraceStep = {
      line,
      event,
      calc,
      output: fromBytes(this.output),
      frames: this.frames.filter((f) => !f.hidden).map((f) => ({ fn: f.fn, vars: f.live.filter((v) => !v.hidden).map((v) => this.picture(v, done)) })),
    };
    if (this.heap.some((b) => !b.hidden)) {
      step.heap = this.heap.filter((b) => !b.hidden).map((b) => this.picture({ name: b.name, type: b.cell.type, isConst: false, loc: b.cell }, done));
    }
    const files = this.disk();
    if (files) step.files = files;
    this.used.clear();
    return step;
  }

  warn(d: Diagnostic) {
    this.warnings.push(d);
  }
}

const drawn = (boxes: string[]): { items: TraceItem[]; more?: number } => ({
  items: boxes.slice(0, MAX_SHOWN).map((value) => ({ value, changed: false, used: false })), more: Math.max(0, boxes.length - MAX_SHOWN) || undefined,
});

export const hex = (n: number) => `0x${n.toString(16)}`;

/* ---------- Compiled pieces ---------- */

export interface Ex {
  type: Ty;
  /** Evaluates to a value of `type`. */
  ev: (f: Frame) => Val;
  /** The storage behind this expression, when it has one. */
  loc?: (f: Frame) => Loc;
  isConst?: boolean;
  /** Same code with variables replaced by their current values. */
  show: (f: Frame) => string;
  src: string;
  line: number;
  /** A plain literal: nothing to calculate. */
  literal?: boolean;
  name?: string;
  /** What to tell the learner when this runs as a line of its own. */
  says?: Text;
  /** The same, worked out after it ran. */
  tells?: (f: Frame) => Text;
  /** The value inside it that is worth narrating, like the `x + 1` of `v.push_back(x + 1)`. */
  asks?: Ex;
  /** For `{1, 2, 3}`: makes a value of the type that is needed. */
  build?: (to: Ty, line: number) => Ex;
  items?: Expr[];
  /** For cout and cin chains: the pieces in order, each remembering its latest value. */
  parts?: Part[];
  /** Set on a call to one of the learner's own functions. */
  calls?: FnInfo;
  /** For the bare name of a function: everything it can mean. */
  fns?: FnInfo[];
  /** `std::move(x)`: whoever takes it may empty it. */
  moved?: boolean;
  /** `std::ref(x)`: a new thread gets the thing itself, not a copy. */
  byRef?: boolean;
  /** Finding it runs something, so it may only happen once. */
  busy?: boolean;
  /** Builds an object right where it will live. */
  into?: (f: Frame, at: Cell) => void;
  /** For a member function by its name: the object in front of it. */
  self?: Ex;
  /** `convert<int>` */
  targs?: Bound[];
  /** `Base::greet()`: exactly this one, not what a derived class made of it. */
  exact?: boolean;
}

export interface Part {
  ex: Ex;
  last?: Val;
  /** Where `std::cin` put what it read. */
  into?: Loc;
}

export interface VarInfo {
  slot: number;
  type: Ty;
  isConst: boolean;
  line: number;
  /** The value of a `const` whole number that is known before the program runs. */
  known?: bigint;
  /** Any value fixed before the program runs: `constexpr double pi = 3.14;` */
  fixed?: Val;
  /** The compiler whose globals it is in, when that is another one. */
  home?: object;
  made?: boolean;
  /** Declared with `&`, so it is another name for something else. */
  isRef?: boolean;
}

export interface ParamInfo {
  name: string;
  type: Ty;
  isRef: boolean;
  isConst: boolean;
  /** `T&&`: it only takes what nobody needs any more. */
  isMove?: boolean;
  /** The default value, worked out again on every call that leaves it out. */
  fallback?: Ex;
}

export interface FnInfo {
  name: string;
  type: Ty;
  params: ParamInfo[];
  slots: number;
  /** It hands back the box itself: `int& at(...)`. */
  isRef?: boolean;
  /** `const int& at(...)` */
  isConst?: boolean;
  run?: Exec;
  line: number;
  isInline?: boolean;
  isStatic?: boolean;
  /** Written in another file. The linker fills this in. */
  real?: FnInfo;
  /** It hands back `T&&`. */
  isMove?: boolean;
  /** The class it belongs to. */
  owner?: ClassInfo;
  what?: 'ctor' | 'dtor' | 'lambda';
  /** `const` after its brackets. */
  keeps?: boolean;
  access?: Access;
  isVirtual?: boolean;
  isPure?: boolean;
  isFinal?: boolean;
  isDeleted?: boolean;
  isDefault?: boolean;
  isExplicit?: boolean;
  isNoexcept?: boolean;
  isConstexpr?: boolean;
  /** What a derived class has to repeat to replace it. */
  key?: string;
  /** Library code. */
  hidden?: boolean;
  /** The `: name(n)` part of a constructor, run before its body. */
  begin?: Exec;
  /** Its return type is worked out from its body. */
  isAuto?: boolean;
  /** A recipe: `template <typename T> ...`. The finished ones are in `made`. */
  recipe?: FunctionDecl;
  made?: Map<string, FnInfo>;
  /** The template arguments a finished one was made with. */
  binds?: Binds;
  /** How many values each `args...` turned out to have. */
  packs?: Map<string, number>;
  /** Compiles the body, when that has not happened yet. */
  finish?: () => void;
  /** Its lambda's captures, copied into slots before the body runs. */
  setUp?: (f: Frame) => void;
  /** For lambdas: the names around them. */
  inside?: () => object;
  decl?: FunctionDecl;
  /** The compiler that read it. */
  home?: object;
  /** The local variable that every `return` gives back: it is built where the caller wants it. */
  handsOver?: string;
}

/** What a template parameter stands for: a type, a number, or several of them. */
export interface Bound {
  type?: Ty;
  isRef?: boolean;
  isConst?: boolean;
  value?: Val;
  /** The type of `value`. */
  kind?: Ty;
  pack?: Bound[];
}
export type Binds = Map<string, Bound>;

export interface FieldInfo {
  name: string;
  type: Ty;
  isConst: boolean;
  isRef: boolean;
  isMutable?: boolean;
  access: Access;
  owner: ClassInfo;
  decl: FieldDecl;
}

export interface ClassInfo extends Shape {
  decl: ClassDecl;
  line: number;
  /** The compiler that read it. */
  home: object;
  bases: { cls: ClassInfo; access: Access }[];
  /** Its own fields, without the ones of its bases. */
  fields: FieldInfo[];
  methods: Map<string, FnInfo[]>;
  ctors: FnInfo[];
  dtor?: FnInfo;
  statics: Map<string, VarInfo & { access: Access }>;
  /** What each virtual function means for this class. */
  table: Map<string, FnInfo>;
  /** The template it came from, and with what. */
  template?: string;
  args?: Bound[];
  binds?: Binds;
  /** For lambdas: the function it can turn into. */
  lambda?: FnInfo;
  /** Everything in it has been read. */
  done: boolean;
  special: Partial<Record<'copy' | 'move' | 'copyAssign' | 'moveAssign', FnInfo | 'each' | Text>>;
}

/** One value on its way into a function: a new value, or a box that gets another name. */
export interface Passed {
  loc?: Loc;
  value?: Val;
  from?: string;
}

export interface EnumInfo {
  values: Map<string, bigint>;
  line: number;
}

export type Signal = undefined | 'break' | 'continue' | { ret: Val | Ref | undefined };
export type Exec = (f: Frame) => Signal;

export const typeName = written;

export const KIND: Partial<Record<string, Text>> = {
  int: t('a whole number', 'رقم صحيح'),
  double: t('a decimal number', 'رقم بكسر'),
  float: t('a decimal number', 'رقم بكسر'),
  char: t('a single character', 'حرف واحد'),
  bool: t('true or false', 'true أو false'),
  'std::string': t('text', 'نص'),
  text: t('text', 'نص'),
};
/** `int add(int a, int b)`, the way it is written in the program. */
export const signature = (fn: FnInfo) => {
  const params = fn.params.map((x) => {
    const at = isPlainArray(x.type) ? x.type.indexOf('[') : x.type.length;
    return `${x.isConst ? 'const ' : ''}${x.type.slice(0, at)}${x.isRef ? '&' : ''}${x.name && ` ${x.name}`}${x.type.slice(at)}`;
  });
  return written(`${fn.name}(${params.join(', ')})`);
};

export const needed = (fn: FnInfo) => fn.params.filter((x) => !x.fallback).length;

const article = (name: string) => `${/^[aeiou]/.test(name) ? 'an' : 'a'} \`${name}\``;

/** The pointer type a function fits in. */
export const fnType = (fn: FnInfo): Ty => {
  const refs = (type: Ty, isRef?: boolean, isConst?: boolean) => `${isRef && isConst ? 'const ' : ''}${type}${isRef ? '&' : ''}`;
  return `fn<${refs(fn.type, fn.isRef, fn.isConst)}(${fn.params.map((x) => refs(x.type, x.isRef, x.isConst)).join(', ')})>`;
};

/** The parameters a function type promises. */
export const fnParams = (ty: Ty): ParamInfo[] => fnParts(ty).params.map((p, i) => {
  const isRef = p.endsWith('&');
  const isConst = p.startsWith('const ') && isRef;
  return { name: `value ${i + 1}`, type: p.slice(isConst ? 6 : 0, isRef ? -1 : undefined) as Ty, isRef, isConst };
});

export const kindOf = (ty: Ty): Text => {
  if (isIter(ty)) return t('a position', 'مكان في قايمة');
  if (isClass(ty)) return ty.startsWith('class lambda') ? t('a lambda', 'lambda') : t(`a \`${written(ty)}\``, `\`${written(ty)}\``);
  if (isFunction(ty)) return t('a function', 'دالة');
  if (isEnum(ty)) return t(`one of the names in \`${written(ty)}\``, `اسم من اللي في \`${written(ty)}\``);
  if (ty === 'nullptr') return t('the empty pointer', 'الـ pointer الفاضي');
  if (isFnPtr(ty)) return t('a function', 'دالة');
  if (isPtr(ty)) return t(`the address of ${article(written(pointee(ty).type))}`, `عنوان \`${written(pointee(ty).type)}\``);
  if (ty === 'std::mt19937') return t('a random number generator', 'مولّد أرقام عشوائية');
  if (isDist(ty)) return t('a distribution', 'distribution');
  if (ty === 'braces') return t('a list of values', 'مجموعة قيم');
  if (isList(ty)) return t(`${isVector(ty) ? 'a list' : 'an array'} of \`${written(itemType(ty))}\``, `${isVector(ty) ? 'قايمة' : 'array'} من \`${written(itemType(ty))}\``);
  return KIND[ty] ?? t(`a \`${ty}\``, `\`${ty}\``);
};

/** What is in a box, for a sentence: `scores[2]` when the position was worked out while running. */
export const labelOf = (e: Ex, at?: Loc) => (e.name ? e.src : at?.label ?? e.src);

export const MATH1: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  floor: Math.floor,
  ceil: Math.ceil,
  trunc: Math.trunc,
  round: (x) => Math.sign(x) * Math.round(Math.abs(x)),
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  log: Math.log,
  exp: Math.exp,
};

export const within = (c: number, from: string, to: string) => c >= from.charCodeAt(0) && c <= to.charCodeAt(0);
export const isUpper = (c: number) => within(c, 'A', 'Z');
export const isLower = (c: number) => within(c, 'a', 'z');
export const isDigit = (c: number) => within(c, '0', '9');
export const isAlnum = (c: number) => isUpper(c) || isLower(c) || isDigit(c);

/** <cctype>, for plain English letters like the real one. */
export const CHARS: Record<string, (c: number) => number | boolean> = {
  toupper: (c) => (isLower(c) ? c - 32 : c),
  tolower: (c) => (isUpper(c) ? c + 32 : c),
  isupper: isUpper,
  islower: isLower,
  isdigit: isDigit,
  isalpha: (c) => isUpper(c) || isLower(c),
  isalnum: isAlnum,
  isspace: (c) => c === 32 || (c >= 9 && c <= 13),
  ispunct: (c) => c > 32 && c < 127 && !isAlnum(c),
};

export const STD_NAMES = [
  '__stop', '__load', '__save', '__disk', '__hash', '__prime', '__share', '__new_row', '__now', '__wall', '__nap', '__clock', '__wake', '__caught', '__again', 'format', 'move', 'forward', 'as_const', 'ref', 'cref', 'get', 'get_if', 'holds_alternative', 'cout', 'cin', 'cerr', 'clog', 'endl', 'ws', 'fixed', 'boolalpha', 'noboolalpha', 'setprecision', 'getline', 'to_string',
  'stoi', 'stoll', 'stod', 'pow', 'abs', 'max', 'min', 'swap', 'string', 'string::npos', 'flush',
  'sort', 'stable_sort', 'reverse', 'count', 'find', 'size', 'setw', 'setfill', 'left', 'right', 'shuffle',
  'begin', 'end', 'hex', 'dec', 'oct', 'showbase', 'noshowbase', ...Object.keys(MATH1), ...Object.keys(CHARS),
];

