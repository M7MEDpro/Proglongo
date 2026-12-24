import { CppError, closest } from './errors.ts';
import type { Token } from './lexer.ts';
import { TRAITS } from './traits.ts';
import { preprocess, type Unit } from './preprocess.ts';
import { t } from './text.ts';

/* ---------- Tree ---------- */

interface Node {
  line: number;
  /** Source range, so messages can quote the exact code. */
  start: number;
  end: number;
}

export type Expr = Node &
  (
    | { k: 'int'; text: string }
    | { k: 'float'; text: string; single: boolean }
    | { k: 'str'; value: string }
    | { k: 'char'; value: string }
    | { k: 'bool'; value: boolean }
    /** `targs` for `convert<int>`: types chosen by hand. */
    /** `of` is the type in front, for `Stack<int>::size`. */
    | { k: 'name'; name: string; std: boolean; targs?: TArg[]; of?: TypeRef }
    | { k: 'this' }
    /** Something already worked out, put back among the rest. */
    | { k: 'ready'; ex: object }
    /** `p.x`: a value inside an object. */
    | { k: 'member'; object: Expr; name: string }
    | LambdaExpr
    | { k: 'throw'; value?: Expr }
    /** `args...` */
    | { k: 'pack'; inner: Expr }
    /** `(args + ...)` or `(... + args)`, with an optional first value. */
    | { k: 'fold'; op: string; pack: Expr; init?: Expr; left: boolean }
    /** `sizeof...(args)` */
    | { k: 'count'; name: string }
    /** `requires(T a) { a + a; }`: true when everything in it compiles. */
    | { k: 'requires'; params: Param[]; needs: { expr: Expr; gives?: TypeRef; isTest?: boolean }[] }
    /** `noexcept(f())` is not run, only asked. */
    | { k: 'comma'; items: Expr[] }
    | { k: 'unary'; op: string; arg: Expr; arrow?: boolean }
    | { k: 'step'; op: '++' | '--'; prefix: boolean; arg: Expr }
    | { k: 'binary'; op: string; left: Expr; right: Expr }
    | { k: 'assign'; op: string; left: Expr; right: Expr }
    | { k: 'cond'; test: Expr; yes: Expr; no: Expr }
    | { k: 'call'; fn: Expr; args: Expr[] }
    | { k: 'method'; object: Expr; name: string; args: Expr[]; targs?: TArg[] }
    | { k: 'null' }
    /** `new int(5)`, or `new int[n]` when there is a `count`. */
    | { k: 'new'; type: TypeRef; count?: Expr; args?: Expr[]; list?: ListExpr }
    | { k: 'delete'; many: boolean; arg: Expr }
    | { k: 'sizeof'; type?: TypeRef; arg?: Expr }
    /** `std::numeric_limits<int>::max()` */
    | { k: 'limits'; type: TypeRef; what: string }
    | { k: 'index'; object: Expr; index: Expr }
    /** `noexcept(...)`: can this throw? */
    | { k: 'quiet'; arg: Expr }
    | { k: 'cast'; type: TypeRef; arg: Expr; how?: 'dynamic' | 'const' | 'reinterpret' }
    | { k: 'group'; inner: Expr }
    /** `{1, 2, 3}`: what it means depends on where it is written. */
    | { k: 'list'; items: Expr[]; names?: string[] }
    /** `std::vector<int>(5, 0)` or `std::vector<int>{1, 2}` */
    | { k: 'make'; type: TypeRef; args: Expr[]; list?: ListExpr }
  );

export interface LambdaExpr extends Node {
  k: 'lambda';
  captures: { name: string; byRef: boolean; init?: Expr }[];
  /** `[=]` or `[&]` */
  all?: '=' | '&';
  /** `[this]` */
  self?: boolean;
  /** `[*this]` */
  selfCopy?: boolean;
  params: Param[];
  ret?: TypeRef;
  isMutable?: boolean;
  body: Extract<Stmt, { k: 'block' }>;
  template?: TParam[];
}

/** What stands between `<` and `>`: a type, or a number. */
export interface TArg {
  type?: TypeRef;
  value?: Expr;
}

/** `typename T`, `int N`, `typename... Args` or `Number T`. */
export interface TParam {
  name: string;
  /** Set when it stands for a value: `int N`. */
  value?: TypeRef;
  pack?: boolean;
  fallback?: TArg;
  /** The concept it has to meet. */
  concept?: { name: string; args: TArg[] };
}

export type ListExpr = Extract<Expr, { k: 'list' }>;

export interface TypeRef {
  name: string;
  /** For `std::vector<T>`, `std::array<T, N>` and the ways of picking random numbers. */
  item?: TypeRef;
  size?: Expr;
  /** Only for `fn`, a pointer to a function. `item` is what the function gives back. */
  params?: TypeRef[];
  isConst: boolean;
  /** `constexpr` */
  isFixed?: boolean;
  isRef: boolean;
  /** `T&&` */
  isMove?: boolean;
  /** `Stack<int>` */
  args?: TArg[];
  /** `T::value_type`: a type found inside the first one. */
  inside?: string;
  /** `Args...` */
  pack?: boolean;
  /** `decltype(auto)`: what a function hands back stays a reference when it is one. */
  exact?: boolean;
  /** `decltype(x)` */
  of?: Expr;
  /** `Number auto x` */
  concept?: { name: string; args: TArg[] };
}

/** A pointer is a type named `*`, and its `item` is what it points at. */
const pointerTo = (item: TypeRef, isConst = false): TypeRef => ({ name: '*', item, isConst, isRef: false });

export interface Declarator extends Node {
  name: string;
  init?: Expr;
  /** `int a[3]` or `int grid[2][3]`. A missing size is counted from the values. */
  dims?: (Expr | undefined)[];
  /** The values of `x{...}` and `x = {...}`. */
  list?: ListExpr;
  /** Everything between the brackets of `x(...)`. */
  args?: Expr[];
  /** Set when it differs from the first one: in `int* p, x;` only `p` is a pointer. */
  type?: TypeRef;
}

export type Stmt = Node &
  (
    | { k: 'decl'; type: TypeRef; vars: Declarator[]; isStatic?: boolean; isInline?: boolean }
    | { k: 'expr'; expr: Expr }
    | { k: 'block'; body: Stmt[]; endLine: number }
    | { k: 'if'; test: Expr; yes: Stmt; no?: Stmt; init?: Stmt; isConstexpr?: boolean; made?: Extract<Stmt, { k: 'decl' }> }
    | { k: 'while'; test: Expr; body: Stmt; made?: Extract<Stmt, { k: 'decl' }> }
    | { k: 'do'; body: Stmt; test: Expr }
    | { k: 'for'; init?: Stmt; test?: Expr; steps: Expr[]; body: Stmt }
    | { k: 'each'; type: TypeRef; name: string; names?: string[]; over: Expr; body: Stmt; init?: Stmt }
    | { k: 'switch'; init?: Stmt; value: Expr; cases: { test?: Expr; line: number; body: Stmt[] }[] }
    | { k: 'return'; value?: Expr }
    | { k: 'break' }
    | { k: 'continue' }
    | { k: 'empty' }
    | { k: 'try'; body: Extract<Stmt, { k: 'block' }>; catches: { type?: TypeRef; name: string; body: Extract<Stmt, { k: 'block' }>; line: number }[] }
    /** `auto [a, b] = pair;` */
    | { k: 'bind'; type: TypeRef; names: string[]; init: Expr }
    | { k: 'assert'; test: Expr; says?: string }
    | ClassDecl
    | EnumDecl
    | Using
  );

/** `enum class Color { Red, Green = 5 };` */
export interface EnumDecl extends Node {
  k: 'enum';
  /** With its namespace: `game::Color`. */
  name: string;
  values: { name: string; value?: Expr; line: number }[];
}

/** `Box(const char*) -> Box<std::string>;`: which types a class template gets from what it is given. */
export interface Guide extends Node {
  k: 'guide';
  name: string;
  template?: TParam[];
  params: FunctionDecl['params'];
  type: TypeRef;
}

/** `using namespace game;`, or `using game::draw;` when there is an `alias`. */
export interface Using extends Node {
  k: 'using';
  from: string;
  alias?: string;
}

export interface Param {
  type: TypeRef;
  /** Empty when a prototype leaves it out: `int twice(int);` */
  name: string;
  dims?: (Expr | undefined)[];
  fallback?: Expr;
  line: number;
}

export type Access = 'public' | 'private' | 'protected';

export interface FieldDecl {
  type: TypeRef;
  name: string;
  dims?: (Expr | undefined)[];
  init?: Expr;
  list?: ListExpr;
  access: Access;
  isStatic?: boolean;
  isInline?: boolean;
  isMutable?: boolean;
  line: number;
}

/** `struct Point { ... };` and `class Player : public Entity { ... };` */
export interface ClassDecl extends Node {
  k: 'class';
  name: string;
  word: 'struct' | 'class' | 'union';
  bases: { type: TypeRef; access: Access }[];
  fields: FieldDecl[];
  methods: FunctionDecl[];
  /** `using value_type = T;` */
  aliases: { name: string; type: TypeRef }[];
  inner: (ClassDecl | EnumDecl)[];
  friends: string[];
  isFinal?: boolean;
  template?: TParam[];
  requires?: Expr;
  /** `template <> struct Name<bool>` */
  special?: TArg[];
  /** Only promised: `class Player;` */
  isPromise?: boolean;
}

/** `template <typename T> concept Number = ...;` */
export interface ConceptDecl extends Node {
  k: 'concept';
  name: string;
  template: TParam[];
  test: Expr;
}

export interface FunctionDecl extends Node {
  k: 'function';
  type: TypeRef;
  /** With its namespace: `game::draw`. */
  name: string;
  /** Written as `void game::draw()` from outside the namespace, so it has to be promised inside. */
  outside?: boolean;
  isInline?: boolean;
  /** Only its own file can see it. */
  isStatic?: boolean;
  params: Param[];
  body?: Extract<Stmt, { k: 'block' }>;
  /** The class it belongs to, when it is written outside of it. */
  owner?: string;
  what?: 'ctor' | 'dtor';
  /** The `: name(n), age(a)` of a constructor. */
  inits?: { name: string; type?: TypeRef; args?: Expr[]; list?: ListExpr; line: number }[];
  /** `const` after the brackets: it does not change its object. */
  keeps?: boolean;
  isVirtual?: boolean;
  isOverride?: boolean;
  isFinal?: boolean;
  isPure?: boolean;
  isDefault?: boolean;
  isDeleted?: boolean;
  isExplicit?: boolean;
  isNoexcept?: boolean;
  isConstexpr?: boolean;
  isFriend?: boolean;
  access?: Access;
  template?: TParam[];
  requires?: Expr;
  /** `template <> int size<bool>()` */
  special?: TArg[];
  /** `-> int` */
  gives?: TypeRef;
}

export interface Program {
  source: string;
  /** Set when the program has several files. */
  file?: string;
  includes: Unit['includes'];
  defines: Set<string>;
  usingStd: boolean;
  /** Names brought in one by one, like `using std::cout;`. */
  stdNames: Set<string>;
  /** `ns` is the namespace each one is written in. */
  items: ((FunctionDecl | Extract<Stmt, { k: 'decl' | 'assert' }> | EnumDecl | ClassDecl | ConceptDecl | Using | Guide) & { ns: string })[];
  /** Set for the parts of the standard library that are themselves written in C++. */
  isLibrary?: boolean;
  known: { types: Map<string, KnownType>; makers: Set<string> };
}

/* ---------- Tables ---------- */

const NUMBER_WORDS = new Set(['int', 'long', 'short', 'unsigned', 'signed']);
const TYPE_WORDS = new Set([...NUMBER_WORDS, 'double', 'float', 'char', 'bool', 'void', 'auto', 'const', 'constexpr']);
const CONTAINERS = new Set(['vector', 'array']);
/** Everything `<random>` needs: where the numbers come from, and how they are turned into the ones you want. */
const DICE = new Set(['uniform_int_distribution', 'uniform_real_distribution']);
const RANDOM = new Set(['mt19937', 'random_device', ...DICE]);
const TEMPLATED = new Set([...CONTAINERS, ...DICE, 'bitset']);
/** Whole numbers with an exact number of bits, and what they really are. */
const SIZED: Record<string, string> = {
  size_t: 'unsigned long long', int8_t: 'signed char', int16_t: 'short', int32_t: 'int', int64_t: 'long long',
  uint8_t: 'unsigned char', uint16_t: 'unsigned short', uint32_t: 'unsigned int', uint64_t: 'unsigned long long', uintmax_t: 'unsigned long long', intmax_t: 'long long',
  ostream: 'ostream', istream: 'istream', ptrdiff_t: 'long long', nullptr_t: 'nullptr',
};
const STD_TYPES = new Set(['string', 'bitset', ...Object.keys(SIZED), ...CONTAINERS, ...RANDOM]);
const LATER = new Set(['extern', 'goto', 'co_await', 'co_yield', 'co_return', 'thread_local', 'union']);
const NOT_HERE = new Set(['public', 'private', 'protected', 'override', 'friend', 'explicit', 'mutable', 'operator', 'concept', 'requires', 'template', 'typename']);
const LATER_STD = new Set([
  'print', 'println', 'bind', 'regex', 'any', 'source_location',
  'forward_list', 'multimap', 'multiset', 'valarray', 'complex', 'rand', 'srand', 'time', 'stable_partition', 'nth_element', 'coroutine_handle',
]);

const PRECEDENCE: Record<string, number> = {
  '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<=>': 7.5,
  '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10,
};
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=']);

/* ---------- Parser ---------- */

/** Every `.cpp` of a program. A program in one file has one. */
export const parseAll = (source: string): Program[] => preprocess(source).map((unit) => parse(source, unit, libraryFor()));

/** What a type is known by while reading: enough to tell `Stack<int> s` from `a < b > c`. */
export interface KnownType {
  means?: TypeRef;
  isClass?: boolean;
  /** Its `<...>`, when it needs one. */
  template?: TParam[];
  /** A `T` of the template being read. */
  isParam?: boolean;
}

/** Names that the standard library brings in. */
export interface Known {
  types: Map<string, KnownType>;
  /** Function templates, which may be followed by `<int>`. */
  makers: Set<string>;
}
let libraryFor: () => Known | undefined = () => undefined;
export const useLibrary = (find: typeof libraryFor) => { libraryFor = find; };

/** `std::views` is only a short name for `std::ranges::views`. */
function withViews(all: readonly Token[]): Token[] {
  if (!all.some((x) => x.text === 'views')) return [...all];
  const isOpen = all.some((x, i) => x.text === 'using' && all[i + 1]?.text === 'namespace' && all[i + 2]?.text === 'std' && all[i + 3]?.text === ';');
  return all.flatMap((tok, i) => {
    if (tok.text !== 'views' || !['::', ';'].includes(all[i + 1]?.text)) return [tok];
    const add = (...words: string[]) => [...words.map((text): Token => ({ ...tok, kind: text === '::' ? 'op' : 'id', text, value: text })), tok];
    if (all[i - 1]?.text === '::') return all[i - 2]?.text === 'std' ? add('ranges', '::') : [tok];
    return isOpen && all[i + 1].text === '::' ? add('std', '::', 'ranges', '::') : [tok];
  });
}

/** `namespace fs = std::filesystem;` only means: read every later `fs::` as `std::filesystem::`. */
function withoutAliases(all: Token[]): Token[] {
  if (!all.some((x, i) => x.text === 'namespace' && all[i + 2]?.text === '=')) return [...all];
  const short = new Map<string, Token[]>();
  const out: Token[] = [];
  for (let i = 0; i < all.length; i++) {
    const tok = all[i];
    if (tok.text === 'namespace' && all[i + 2]?.text === '=') {
      const end = all.findIndex((x, j) => j > i && x.text === ';');
      if (end > 0) {
        const path = all.slice(i + 3, end);
        short.set(all[i + 1].text, short.get(path[0].text)?.concat(path.slice(1)) ?? path);
        i = end;
        out.push(all[end]);
        continue;
      }
    }
    const long = tok.kind === 'id' && all[i + 1]?.text === '::' && all[i - 1]?.text !== '::' ? short.get(tok.text) : undefined;
    if (long) out.push(...long.map((x) => ({ ...x, line: tok.line, start: tok.start, end: tok.end })));
    else out.push(tok);
  }
  return out;
}

const NOTES = new Set(['nodiscard', 'maybe_unused', 'fallthrough', 'noreturn', 'deprecated', 'likely', 'unlikely']);
/** `[[nodiscard]]` and friends only talk to the compiler. `consteval` is `constexpr` that may not wait. */
function withoutNotes(all: Token[]): Token[] {
  if (!all.some((x, i) => x.text === 'consteval' || x.text === 'constinit' || (NOTES.has(x.text) && all[i - 1]?.text === '['))) return all;
  const out: Token[] = [];
  for (let i = 0; i < all.length; i++) {
    const tok = all[i];
    if (tok.text === '[' && all[i + 1]?.text === '[' && NOTES.has(all[i + 2]?.text)) {
      while (i < all.length && !(all[i].text === ']' && all[i + 1]?.text === ']')) i++;
      i++;
    } else if (tok.text === 'consteval') out.push({ ...tok, kind: 'kw', text: 'constexpr', value: 'constexpr' });
    else if (tok.text !== 'constinit') out.push(tok);
  }
  return out;
}

export function parse(source: string, unit: Unit = preprocess(source)[0], library?: Known, isLibrary = false): Program {
  const { includes } = unit;
  const tokens = withoutNotes(withoutAliases(isLibrary ? unit.tokens : withViews(unit.tokens)));
  let p = 0;
  let usingStd = false;
  const stdNames = new Set<string>();
  /** The namespace being read. */
  let space = '';
  /** Types the learner made so far, by full name. An `enum class` has no `means`. */
  let types = new Map<string, KnownType>([['std::function', { template: [{ name: 'F' }] }], ['std::initializer_list', { template: [{ name: 'T' }] }], ...(library?.types ?? [])]);
  const makers = new Set<string>([...TRAITS.flatMap((x) => [`std::${x}`, `std::${x}_v`]), 'std::forward', 'std::get', 'std::get_if', 'std::holds_alternative', 'std::as_const', 'std::__new_row', ...(library?.makers ?? [])]);
  const concepts = new Set<string>(library?.makers);
  /** `template <typename T> constexpr T pi = 3.14;` is a function without `()`. */
  const values = new Set<string>();
  let usings: { from: string; alias?: string }[] = [];

  /** The full name of the learner's type that `name` stands for here. */
  const typeNamed = (name: string): string | undefined => {
    for (let ns = space; ; ns = ns.includes('::') ? ns.slice(0, ns.lastIndexOf('::')) : '') {
      const full = ns ? `${ns}::${name}` : name;
      if (types.has(full)) return full;
      if (!ns) break;
    }
    if (types.has(`std::${name}`) && (usingStd || stdNames.has(name))) return `std::${name}`;
    const [head, ...rest] = name.split('::');
    return usings
      .map((u) => (u.alias === undefined ? `${u.from}::${name}` : u.alias === head ? [u.from, ...rest].join('::') : ''))
      .find((full) => types.has(full));
  };

  const peek = (n = 0): Token => tokens[Math.min(p + n, tokens.length - 1)];
  const is = (text: string, n = 0) => {
    const tok = peek(n);
    return (tok.kind === 'op' || tok.kind === 'kw') && tok.text === text;
  };
  const prev = (): Token => tokens[Math.max(0, p - 1)];
  const next = (): Token => tokens[p < tokens.length - 1 ? p++ : p];
  const accept = (text: string) => (is(text) ? (next(), true) : false);
  const node = (from: Token) => ({ line: from.line, start: from.start, end: prev().end });

  const unsupported = (tok: Token, what = tok.text) =>
    new CppError(
      'unsupported',
      tok.line,
      t(`\`${what}\` is real C++, but this site cannot run it yet.`, `\`${what}\` C++ سليم، بس الموقع لسه مش بيعرف يشغّله.`),
      {
        fix: t(
          'Solve this one with what the lessons have covered so far.',
          'حل التمرين باللي اتشرح لحد دلوقتي.',
        ),
      },
    );

  const expectSemicolon = (after: Token) => {
    if (accept(';')) return;
    const tok = peek();
    if (tok.kind === 'op' && (tok.text === ')' || tok.text === ']')) {
      throw new CppError('syntax', tok.line, t(
        `There is an extra \`${tok.text}\` here.`,
        `فيه \`${tok.text}\` زيادة هنا.`,
      ), {
        fix: t('Every closing bracket needs one that opened it.', 'كل قوس بيقفل لازم يكون ليه قوس فتحه قبله.'),
      });
    }
    // Two values side by side after << usually means a forgotten <<
    if (tok.line === after.line && (tok.kind === 'str' || tok.kind === 'id' || tok.kind === 'int') && inCout) {
      throw new CppError('syntax', tok.line, t(
        `Something is missing before \`${tok.text}\`.`,
        `فيه حاجة ناقصة قبل \`${tok.text}\`.`,
      ), {
        why: t(
          'Each thing you send to `std::cout` needs its own `<<` in front of it.',
          'كل حاجة بتبعتها لـ `std::cout` لازم يبقى قبلها `<<` خاصة بيها.',
        ),
        fix: t(`Write \`<< ${tok.text}\``, `اكتب \`<< ${tok.text}\``),
      });
    }
    throw new CppError('syntax', after.line, t(
      `Line ${after.line} is missing a \`;\` at the end.`,
      `ناقص \`;\` في آخر سطر ${after.line}.`,
    ), {
      why: t(
        'C++ does not care where the line ends. Only `;` tells it the instruction is finished.',
        'C++ مش بيهمها السطر خلص فين. `;` هي اللي بتقولها إن الأمر خلص.',
      ),
      fix: t(`Add \`;\` after \`${after.text}\`.`, `حط \`;\` بعد \`${after.text}\`.`),
    });
  };

  const expect = (text: string, opened?: Token) => {
    if (accept(text)) return;
    const tok = peek();
    const at = tok.kind === 'eof' || tok.line !== prev().line ? prev() : tok;
    if (opened) {
      throw new CppError('syntax', opened.line, t(
        `The \`${opened.text}\` on line ${opened.line} is never closed.`,
        `الـ \`${opened.text}\` اللي في سطر ${opened.line} مقفلتش.`,
      ), {
        why: t('Brackets always come in pairs.', 'الأقواس دايمًا بتيجي في أزواج: واحد يفتح وواحد يقفل.'),
        fix: t(`Add \`${text}\` after \`${at.text}\` on line ${at.line}.`, `حط \`${text}\` بعد \`${at.text}\` في سطر ${at.line}.`),
      });
    }
    throw new CppError('syntax', at.line, t(
      `Expected \`${text}\` here${tok.kind === 'eof' ? '' : `, but found \`${tok.text}\``}.`,
      `المفروض ييجي هنا \`${text}\`${tok.kind === 'eof' ? '' : `، بس لقينا \`${tok.text}\``}.`,
    ), { fix: t(`Add \`${text}\` after \`${prev().text}\`.`, `حط \`${text}\` بعد \`${prev().text}\`.`) });
  };

  /** `game::Color` as one name, and how many tokens it takes. */
  const pathAt = (n = 0): { name: string; length: number } => {
    let name = peek(n).text;
    let length = 1;
    while (is('::', n + length) && peek(n + length + 1).kind === 'id') {
      name += `::${peek(n + length + 1).text}`;
      length += 2;
    }
    return { name, length };
  };

  const ownType = (dependent = isLibrary): { full: string; length: number } | undefined => {
    if (peek().kind !== 'id') return undefined;
    let { name, length } = pathAt();
    // `Shape::Kind::Round` may start with a type and go on with something inside it.
    const whole = typeNamed(name);
    if (whole !== undefined) return { full: whole, length };
    const parts = name.split('::');
    while (parts.length > 1) {
      parts.pop();
      length -= 2;
      name = parts.join('::');
      const full = typeNamed(name);
      if (full === undefined) continue;
      // Only the types inside `T` can follow; everything else is a value.
      return types.get(full)!.isParam && dependent ? { full, length } : undefined;
    }
    return undefined;
  };

  /** Uses up one `>`, also when it is glued to another one. */
  const closeAngle = (open?: Token) => {
    if (is('>>') || is('>=') || is('>>=')) {
      const both = tokens[p];
      const text = both.text.slice(1);
      tokens[p] = { ...both, text, value: text, start: both.start + 1 };
    } else expect('>', open);
  };

  /** `<int, 3>` */
  const parseTArgs = (): TArg[] => {
    const open = peek();
    expect('<');
    const args: TArg[] = [];
    if (!is('>') && !is('>>')) {
      do {
        if (startsType()) {
          const type = parseType(true);
          if (is('(')) {
            // `std::function<int(int, int)>`
            args.push({ type: { name: 'sig', item: type, params: parseTypes(), isConst: false, isRef: false } });
          } else if (is('[') && is(']', 1)) {
            // `std::unique_ptr<int[]>`
            p += 2;
            args.push({ type: { name: '[]', item: type, isConst: false, isRef: false } });
          } else args.push({ type: accept('...') ? { ...type, pack: true } : type });
        } else args.push({ value: parseBinary(PRECEDENCE['+']) });
      } while (accept(','));
    }
    closeAngle(open);
    return args;
  };

  /** Answers a question about what comes next, without moving. */
  const look = <T>(read: () => T): T | undefined => {
    let got: T | undefined;
    attempt(() => { got = read(); return undefined; });
    return got;
  };

  /** Tries to read something, and goes back to where it was when that does not work out. */
  const attempt = <T>(read: () => T | undefined): T | undefined => {
    const [at, kept] = [p, tokens.slice(p, p + 200)];
    try {
      const got = read();
      if (got !== undefined) return got;
    } catch (e) {
      if (!(e instanceof CppError)) throw e;
    }
    p = at;
    kept.forEach((tok, i) => { tokens[at + i] = tok; });
    return undefined;
  };

  const isStdType = (n = 0) =>
    (peek(n).kind === 'id' && peek(n).text === 'std' && is('::', n + 1) && STD_TYPES.has(peek(n + 2).text)) ||
    ((usingStd || stdNames.has(peek(n).text) || peek(n).text === 'size_t') && peek(n).kind === 'id' && STD_TYPES.has(peek(n).text) && (peek(n + 1).kind === 'id' || ['&', '*', '>', '>>', ','].some((x) => is(x, n + 1)) || (TEMPLATED.has(peek(n).text) && is('<', n + 1))));

  /** `std::map` and friends, which are written in C++ themselves. */
  const libraryType = (): { full: string; length: number } | undefined => {
    if (peek().kind !== 'id' || peek().text !== 'std') return undefined;
    const { name, length } = pathAt();
    if (types.has(name)) return { full: name, length };
    const parts = name.split('::');
    if (parts.length > 2 && types.has(parts.slice(0, 2).join('::')) && !is('(', length)) return undefined;
    return undefined;
  };
  const isConceptAuto = () => {
    if (peek().kind !== 'id') return 0;
    const { name, length } = pathAt();
    return concepts.has(name) && is('auto', length) ? length : 0;
  };

  const startsType = () => (peek().kind === 'kw' && (TYPE_WORDS.has(peek().text) || peek().text === 'typename' || peek().text === 'decltype')) || isStdType()
    || libraryType() !== undefined || ownType() !== undefined || isConceptAuto() > 0;

  /** `<int>` after `std::vector`, or `<int, 3>` after `std::array`. */
  const parseInside = (name: string): Pick<TypeRef, 'item' | 'size'> => {
    const example = name === 'array' ? 'std::array<int, 3>' : name === 'bitset' ? 'std::bitset<8>' : `std::${name}<int>`;
    const open = peek();
    if (!is('<') && name === 'vector') return {};
    if (!accept('<')) {
      throw new CppError('unsupported', prev().line, t(
        `This site needs to know what is inside: \`${example}\`.`,
        `الموقع محتاج يعرف جواها إيه: \`${example}\`.`,
      ), { fix: t('Write the type of the items between `<` and `>`.', 'اكتب نوع الحاجات بين `<` و `>`.') });
    }
    if (name === 'bitset') {
      const size = parseBinary(PRECEDENCE['+']);
      expect('>', open);
      return { size };
    }
    if (!startsType()) {
      throw new CppError('syntax', open.line, t(
        `A type has to come after \`std::${name}<\`.`,
        `بعد \`std::${name}<\` لازم ييجي نوع.`,
      ), { fix: t(`For example: \`${example}\``, `مثلًا: \`${example}\``) });
    }
    const item = parseType();
    let size: Expr | undefined;
    if (name === 'array') {
      if (!accept(',')) {
        throw new CppError('syntax', open.line, t(
          '`std::array` also needs its size.',
          '`std::array` محتاجة العدد كمان.',
        ), {
          why: t('Its size is part of its type and never changes.', 'العدد جزء من النوع نفسه، ومش بيتغير أبدًا.'),
          fix: t(`Like this: \`${example}\``, `كده: \`${example}\``),
        });
      }
      size = parseBinary(PRECEDENCE['+']);
    }
    // `vector<vector<int>>` ends with two brackets that look like one arrow.
    closeAngle(open);
    return { item, size };
  };

  /** The `[3]` or `[2][3]` after a name. */
  const parseDims = (): (Expr | undefined)[] | undefined => {
    const dims: (Expr | undefined)[] = [];
    while (is('[')) {
      const open = next();
      dims.push(is(']') ? undefined : parseExpr());
      expect(']', open);
    }
    return dims.length ? dims : undefined;
  };

  /** While set, `Grid<int>::size` is read as a type up to `::`. */
  let stopsAtParts = false;
  const parseType = (sized = false): TypeRef => {
    const stops = stopsAtParts;
    stopsAtParts = false;
    let isConst = false;
    let inside: Partial<TypeRef> = {};
    let name = '';
    let concept: TypeRef['concept'];
    let isFixed: boolean | undefined;
    let dependent = isLibrary;
    let said = false;
    const words: string[] = [];
    const first = peek();
    for (;;) {
      if (is('const') || is('constexpr')) {
        if (next().text === 'constexpr') isFixed = true;
        isConst = true;
      } else if (!name && !words.length && isConceptAuto()) {
        // `const Sized auto& x`
        const n = isConceptAuto();
        concept = { name: pathAt().name, args: [] };
        p += n;
      } else if (!name && accept('typename')) {
        // It only says that what follows is a type.
        dependent = true;
        said = true;
      } else if (!name && !words.length && is('decltype')) {
        next();
        const open = peek();
        expect('(');
        inside = is('auto') ? (next(), { exact: true }) : { of: parseExpr() };
        name = 'auto';
        expect(')', open);
      } else if (is('char') && !name && words.length === 1 && /signed$/.test(words[0])) {
        name = `${words.pop()} ${next().text}`;
      } else if (!name && peek().kind === 'kw' && NUMBER_WORDS.has(peek().text)) {
        words.push(next().text);
      } else if (!name && !words.length && peek().kind === 'kw' && TYPE_WORDS.has(peek().text)) {
        name = next().text;
      } else if (!name && !words.length && isStdType()) {
        if (peek().text === 'std') p += 2;
        const word = next().text;
        name = word === 'string' ? 'std::string' : TEMPLATED.has(word) ? word : RANDOM.has(word) ? `std::${word}` : SIZED[word];
        if (CONTAINERS.has(word) || word === 'bitset' || (DICE.has(word) && is('<') && !is('>', 1))) inside = parseInside(word);
        else if (DICE.has(word)) {
          if (accept('<')) next();
          inside = { item: { name: word === 'uniform_int_distribution' ? 'int' : 'double', isConst: false, isRef: false } };
        }
        if (is('::') && ['iterator', 'const_iterator', 'reverse_iterator', 'size_type', 'value_type'].includes(peek(1).text)) {
          next();
          inside = { ...inside, inside: next().text };
        }
      } else if (!name && !words.length && (libraryType() ?? ownType(dependent))) {
        const { full, length } = (libraryType() ?? ownType(dependent))!;
        p += length;
        const { means, template } = types.get(full)!;
        name = means && !template ? means.name : full;
        if (means && !template) {
          const { isConst: locked, isRef: _, ...rest } = means;
          inside = rest;
          isConst ||= locked;
        }
        if (template && is('<')) inside = { args: parseTArgs() };
        while (!stops && is('::') && peek(1).kind === 'id' && !(is('(', 2) || (is('::', 2) && !said)) && (types.get(full)!.isParam || template)) {
          next();
          inside = { ...inside, inside: [inside.inside, next().text].filter(Boolean).join('::') };
        }
      } else {
        break;
      }
    }
    if (is('double') && words.join() === 'long') throw unsupported(first, 'long double');
    if (words.length) {
      const unsigned = words.includes('unsigned');
      const longs = words.filter((w) => w === 'long').length;
      if (words.includes('short')) {
        name = unsigned ? 'unsigned short' : 'short';
      } else if (longs) name = unsigned ? 'unsigned long long' : longs === 1 ? 'long' : 'long long';
      else name = unsigned ? 'unsigned int' : 'int';
    }
    if (!name) {
      const tok = peek();
      throw new CppError('syntax', first.line, t(
        `\`${first.text}\` needs a type after it.`,
        `\`${first.text}\` لازم ييجي بعدها نوع.`,
      ), {
        why: t(
          '`const` only says "do not change this". C++ still wants to know what kind of value it is.',
          '`const` بتقول "ماتغيرش ده" بس. C++ لسه عايزة تعرف نوع القيمة إيه.',
        ),
        fix: t(`For example: \`const int ${tok.text}\``, `مثلًا: \`const int ${tok.text}\``),
      });
    }
    let type: TypeRef = { name, isConst, isFixed, isRef: false, ...inside, concept };
    while (is('*')) type = parseStar(type);
    if (is('[') && !sized && name !== 'auto') {
      throw new CppError('syntax', peek().line, t(
        'In C++ the `[ ]` goes after the name, not after the type.',
        'في C++ الـ `[ ]` بتيجي بعد الاسم، مش بعد النوع.',
      ), {
        fix: t(
          `Like this: \`${name} scores[3]\`. To return many values from a function, use \`std::vector\`.`,
          `كده: \`${name} scores[3]\`. ولو عايز دالة ترجع قيم كتير، استخدم \`std::vector\`.`,
        ),
      });
    }
    if (accept('&')) type = { ...type, isRef: true };
    else if (accept('&&')) type = { ...type, isRef: true, isMove: true };
    return type;
  };

  /** The `*` or `* const` after a type. */
  const parseStar = (item: TypeRef): TypeRef => {
    next();
    return pointerTo(item, accept('const'));
  };

  /** `int (*action)(int, int)`: what comes after the first type. */
  const parseFnPtr = (item: TypeRef): { type: TypeRef; name: Token } => {
    const open = next();
    next();
    const isConst = accept('const');
    const name = parseName('variable');
    expect(')', open);
    return { type: { name: 'fn', item, params: parseTypes(), isConst, isRef: false }, name };
  };

  /** Everything between the `(` that was just read and its `)`. */
  const parseParams = (bracket: Token): Param[] => {
    const params: Param[] = [];
    if (!is(')')) {
      do {
        if (is('...')) throw unsupported(peek(), '(...)');
        if (!startsType()) {
          throw new CppError('syntax', peek().line, t(
            `\`${peek().text}\` needs a type in front of it.`,
            `\`${peek().text}\` لازم قبلها نوع.`,
          ), { fix: t(`For example: \`int ${peek().text}\``, `مثلًا: \`int ${peek().text}\``) });
        }
        let ptype = parseType();
        if (accept('...')) ptype = { ...ptype, pack: true };
        let pname: Token | undefined;
        if (startsFnPtr()) ({ type: ptype, name: pname } = parseFnPtr(ptype));
        else pname = is(',') || is(')') || is('[') || is('=') ? undefined : parseName('parameter');
        const dims = parseDims();
        const fallback = accept('=') ? parseValue() : undefined;
        params.push({ type: ptype, name: pname?.text ?? '', dims, line: (pname ?? prev()).line, fallback });
      } while (accept(','));
    }
    expect(')', bracket);
    return params;
  };

  /** `void show(auto x)` is short for a template with one type per `auto`. */
  const freeTypes = (params: Param[], template?: TParam[]): TParam[] | undefined => {
    const more: TParam[] = [];
    const swap = (type: TypeRef): TypeRef => {
      if (type.name === 'auto' && !type.of) {
        const name = `auto:${more.length + 1}`;
        more.push({ name, concept: type.concept, pack: type.pack });
        return { ...type, name, concept: undefined };
      }
      return type.item ? { ...type, item: swap(type.item) } : type;
    };
    for (const param of params) param.type = swap(param.type);
    return more.length ? [...(template ?? []), ...more] : template;
  };

  /** The `(int, bool)` of a function type. Names are allowed and mean nothing. */
  const parseTypes = (): TypeRef[] => {
    const open = peek();
    expect('(');
    const params: TypeRef[] = [];
    if (!is(')')) {
      do {
        params.push(parseType());
        if (peek().kind === 'id') next();
      } while (accept(','));
    }
    expect(')', open);
    return params;
  };
  const startsFnPtr = () => is('(') && is('*', 1);

  const parseName = (what: 'variable' | 'function' | 'parameter'): Token => {
    const tok = peek();
    if (tok.kind === 'id') return next();
    if (tok.kind === 'kw') {
      throw new CppError('syntax', tok.line, t(
        `\`${tok.text}\` cannot be used as a name.`,
        `\`${tok.text}\` ماينفعش تبقى اسم.`,
      ), {
        why: t('It is a word C++ keeps for itself.', 'دي كلمة محجوزة، C++ بتستخدمها لحاجة تانية.'),
        fix: t(`Pick another name, like \`my_${tok.text}\`.`, `اختار اسم تاني، زي \`my_${tok.text}\`.`),
      });
    }
    throw new CppError('syntax', prev().line, t(
      `A ${what} name is missing after \`${prev().text}\`.`,
      `فيه اسم ناقص بعد \`${prev().text}\`.`,
    ), {
      fix: t(
        'Write a name made of letters, digits or `_`, starting with a letter.',
        'اكتب اسم من حروف أو أرقام أو `_`، ويبدأ بحرف.',
      ),
    });
  };

  /* Expressions */

  let inCout = false;

  const parseExpr = (): Expr => parseAssign();

  const parseList = (): ListExpr => {
    const open = next();
    const items: Expr[] = [];
    const names: string[] = [];
    while (!is('}')) {
      if (is('.') && peek(1).kind === 'id') {
        // `{.name = "Nour", .age = 17}`
        next();
        names.push(next().text);
        if (is('{')) {
          items.push(parseList());
          if (!accept(',')) break;
          continue;
        }
        expect('=');
      }
      items.push(parseValue());
      if (accept('...')) items.push({ k: 'pack', inner: items.pop()!, ...node(open) });
      if (!accept(',')) break;
    }
    expect('}', open);
    return { k: 'list', items, names: names.length ? names : undefined, ...node(open) };
  };

  /** An expression, or `{...}` where a whole value can be written. */
  const parseValue = (): Expr => (is('{') ? parseList() : parseExpr());

  const parseAssign = (): Expr => {
    const from = peek();
    if (accept('throw')) {
      const value = is(';') || is(')') ? undefined : parseAssign();
      return { k: 'throw', value, ...node(from) };
    }
    const left = parseBinary(1);
    if (accept('?')) {
      const yes = parseAssign();
      expect(':');
      const no = parseAssign();
      return { k: 'cond', test: left, yes, no, ...node(from) };
    }
    if (peek().kind === 'op' && ASSIGN.has(peek().text)) {
      const op = next().text;
      const right = is('{') ? parseList() : parseAssign();
      return { k: 'assign', op, left, right, ...node(from) };
    }
    return left;
  };

  const parseBinary = (min: number): Expr => {
    const from = peek();
    let left = parseUnary();
    for (;;) {
      const tok = peek();
      if (is('...', 1)) return left;
      const prec = tok.kind === 'op' ? PRECEDENCE[tok.text] : undefined;
      if (prec === undefined || prec < min) return left;
      next();
      const right = parseBinary(prec + 1);
      left = { k: 'binary', op: tok.text, left, right, ...node(from) };
    }
  };

  const parseUnary = (): Expr => {
    const tok = peek();
    if (tok.kind === 'op' && (tok.text === '!' || tok.text === '-' || tok.text === '+')) {
      next();
      const arg = parseUnary();
      return { k: 'unary', op: tok.text, arg, ...node(tok) };
    }
    if (tok.kind === 'op' && (tok.text === '++' || tok.text === '--')) {
      next();
      const arg = parseUnary();
      return { k: 'step', op: tok.text, prefix: true, arg, ...node(tok) };
    }
    if (tok.kind === 'op' && (tok.text === '&' || tok.text === '*' || tok.text === '~')) {
      next();
      const arg = parseUnary();
      return { k: 'unary', op: tok.text, arg, ...node(tok) };
    }
    if (accept('new')) {
      if (is('(')) throw unsupported(tok, 'new (address)');
      const type = parseType(true);
      const open = peek();
      if (accept('[')) {
        const count = parseExpr();
        expect(']', open);
        let list = is('{') ? parseList() : undefined;
        if (!list && accept('(')) {
          expect(')');
          list = { k: 'list', items: [], ...node(open) };
        }
        return { k: 'new', type, count, list, ...node(tok) };
      }
      const list = is('{') ? parseList() : undefined;
      const args = !list && accept('(') ? parseArgs() : undefined;
      return { k: 'new', type, args, list, ...node(tok) };
    }
    if (accept('delete')) {
      const many = is('[') && is(']', 1);
      if (many) p += 2;
      const arg = parseUnary();
      return { k: 'delete', many, arg, ...node(tok) };
    }
    if (accept('sizeof')) {
      const open = peek();
      if (accept('...')) {
        expect('(');
        const name = parseName('variable').text;
        expect(')');
        return { k: 'count', name, ...node(tok) };
      }
      if (is('(')) {
        next();
        if (startsType()) {
          const type = parseType(true);
          const dims = parseDims();
          if (dims) throw unsupported(tok, 'sizeof(T[n])');
          expect(')', open);
          return { k: 'sizeof', type, ...node(tok) };
        }
        p--;
      }
      const arg = parseUnary();
      return { k: 'sizeof', arg, ...node(tok) };
    }
    return parsePostfix();
  };

  const parseArgs = (): Expr[] => {
    const open = prev();
    const args: Expr[] = [];
    const wasCout = inCout;
    inCout = false;
    if (!is(')')) {
      do {
        const at = peek();
        const value = parseValue();
        args.push(accept('...') ? { k: 'pack', inner: value, ...node(at) } : value);
      } while (accept(','));
    }
    expect(')', open);
    inCout = wasCout;
    return args;
  };

  /** `name`, or `Base::name` */
  const parsePartName = (): string => {
    let name = parseName('function').text;
    while (accept('::')) name += `::${parseName('function').text}`;
    return name;
  };

  const parsePostfix = (): Expr => {
    const from = peek();
    let e = parsePrimary();
    for (;;) {
      if (accept('(')) {
        e = { k: 'call', fn: e, args: parseArgs(), ...node(from) };
      } else if (is('[')) {
        const open = next();
        const index = is('{') ? parseList() : parseExpr();
        expect(']', open);
        e = { k: 'index', object: e, index, ...node(from) };
      } else if (is('.') || is('->')) {
        // `p->x` is short for `(*p).x`.
        if (next().text === '->') e = { k: 'unary', op: '*', arg: e, arrow: true, ...node(from), end: tokens[p - 2].end };
        if (accept('template')) { /* only a hint for the compiler */ }
        const name = is('operator') ? parseOperatorName() : is('~') ? (next(), `~${parseName('function').text}`) : parsePartName();
        const targs = is('<') ? attempt(() => { const args = parseTArgs(); return is('(') ? args : undefined; }) : undefined;
        if (!accept('(')) {
          e = { k: 'member', object: e, name, ...node(from) };
          continue;
        }
        e = { k: 'method', object: e, name, targs, args: parseArgs(), ...node(from) };
      } else if (is('++') || is('--')) {
        const op = next().text as '++' | '--';
        e = { k: 'step', op, prefix: false, arg: e, ...node(from) };
      } else {
        return e;
      }
    }
  };

  /** `operator+`, `operator()`, `operator bool` */
  const parseOperatorName = (): string => {
    next();
    if (is('(') && is(')', 1)) { p += 2; return 'operator()'; }
    if (is('[') && is(']', 1)) { p += 2; return 'operator[]'; }
    if (is('new') || is('delete')) throw unsupported(peek(), `operator ${peek().text}`);
    if (peek().kind === 'op') return `operator${next().text}`;
    if (peek().kind === 'str') throw unsupported(peek(), 'operator""');
    parseType(true);
    return 'operator T';
  };

  /** `[count, &sum](int x) { ... }` */
  const parseLambda = (tok: Token): Expr => {
    const captures: LambdaExpr['captures'] = [];
    let all: LambdaExpr['all'];
    let self = false;
    let selfCopy: boolean | undefined;
    while (!is(']')) {
      if (accept('=')) all = '=';
      else if (is('&') && (is(',', 1) || is(']', 1))) { next(); all = '&'; } else if (accept('this')) self = true;
      else if (is('*') && is('this', 1)) { p += 2; self = true; selfCopy = true; }
      else {
        const byRef = accept('&');
        const name = parseName('variable').text;
        const init = accept('=') ? parseExpr() : is('{') ? parseList() : undefined;
        if (accept('...')) throw unsupported(prev(), '[args...]');
        captures.push({ name, byRef, init });
      }
      if (!accept(',')) break;
    }
    expect(']', tok);
    const outerTypes = types;
    if (is('<')) types = new Map(types);
    // `[]<typename T>(T x) { ... }`
    const own = is('<') ? parseTemplate(true) : undefined;
    const params = accept('(') ? parseParams(prev()) : [];
    let isMutable = false;
    for (;;) {
      if (accept('mutable')) isMutable = true;
      else if (!accept('constexpr') && !accept('noexcept')) break;
    }
    const ret = accept('->') ? parseType() : undefined;
    const wasCout = inCout;
    inCout = false;
    if (!is('{')) {
      throw new CppError('syntax', prev().line, t('A lambda needs its work between `{ }`.', 'الـ lambda محتاجة شغلها يبقى جوه `{ }`.'), {
        fix: t('Like this: `[](int x) { return x * 2; }`', 'كده: `[](int x) { return x * 2; }`'),
      });
    }
    const template = freeTypes(params, own?.template);
    const body = parseBlock();
    if (own) types = outerTypes;
    inCout = wasCout;
    return { k: 'lambda', captures, all, self, selfCopy, params, ret, isMutable, body, template, ...node(tok) };
  };

  const parsePrimary = (): Expr => {
    const tok = next();
    switch (tok.kind) {
      case 'int':
        return { k: 'int', text: tok.text, ...node(tok) };
      case 'float':
        return { k: 'float', text: tok.value, single: /[fF]$/.test(tok.text), ...node(tok) };
      case 'str': {
        let value = tok.value;
        while (peek().kind === 'str') value += next().value;
        return { k: 'str', value, ...node(tok) };
      }
      case 'char':
        return { k: 'char', value: tok.value, ...node(tok) };
      case 'id': {
        const word = tok.text === 'std' && is('::') ? peek(1).text : (usingStd || stdNames.has(tok.text)) && (is('<') || is('{')) ? tok.text : '';
        p--;
        const own = libraryType() ?? ownType();
        let makes = own && (is('(', own.length) || is('{', own.length));
        if (own && !makes && is('<', own.length) && types.get(own.full)!.template) {
          // `Stack<int>()` makes one, `Stack<int>::size` looks inside.
          const look = attempt(() => {
            stopsAtParts = true;
            const type = parseType(true);
            if (is('(') || is('{')) return { type };
            if (is('::')) {
              next();
              const name = parseName('function').text;
              return { type, name };
            }
            return undefined;
          });
          if (look?.name) return { k: 'name', name: look.name, std: false, of: look.type, ...node(tok) };
          if (look) {
            if (is('{')) return { k: 'make', type: look.type, args: [], list: parseList(), ...node(tok) };
            expect('(');
            return { k: 'make', type: look.type, args: parseArgs(), ...node(tok) };
          }
          makes = undefined;
        }
        p++;
        if (tok.text === 'std' && word === 'numeric_limits') {
          p += 2;
          const open = peek();
          expect('<');
          const type = parseType();
          expect('>', open);
          expect('::');
          const what = parseName('function').text;
          expect('(');
          expect(')');
          return { k: 'limits', type, what, ...node(tok) };
        }
        if (TEMPLATED.has(word) || RANDOM.has(word) || makes || (tok.text === 'std' && word === 'string' && is('{', 2))) {
          p--;
          const type = parseType();
          if (is('{')) return { k: 'make', type, args: [], list: parseList(), ...node(tok) };
          expect('(');
          return { k: 'make', type, args: parseArgs(), ...node(tok) };
        }
        if (tok.text === 'std' && is('::')) {
          next();
          const name = parseName('function');
          if (name.text === 'string' && is('::') && peek(1).text === 'npos') {
            p += 2;
            return { k: 'name', name: 'string::npos', std: true, ...node(tok) };
          }
          let full = name.text;
          while (is('::') && peek(1).kind === 'id') {
            p += 2;
            full += `::${prev().text}`;
          }
          const cut = full.lastIndexOf('::');
          if (cut > 0 && types.has(`std::${full.slice(0, cut)}`)) {
            return { k: 'name', name: full.slice(cut + 2), std: false, of: { name: `std::${full.slice(0, cut)}`, isConst: false, isRef: false }, ...node(tok) };
          }
          const targs = is('<') && makers.has(`std::${full}`) ? attempt(parseTArgs) : undefined;
          if (targs && accept('::')) return { k: 'name', name: parseName('function').text, std: false, of: { name: `std::${full}`, args: targs, isConst: false, isRef: false }, ...node(tok) };
          if (LATER_STD.has(name.text) && !makers.has(`std::${full}`)) throw unsupported(tok, `std::${full}`);
          return { k: 'name', name: full, std: true, targs, ...node(tok) };
        }
        p--;
        const { name, length } = pathAt();
        p += length;
        const targs = is('<') && makers.has(name) ? attempt(parseTArgs) : is('<') && [...makers].some((x) => x.endsWith(`::${name}`))
          ? attempt(() => { const args = parseTArgs(); return is('(') || is(')') || is(';') || is(',') || is('&&') || is('||') || is('}') || is('{') ? args : undefined; })
          : undefined;
        if (targs && values.has(name)) return { k: 'call', fn: { k: 'name', name, std: false, targs, ...node(tok) }, args: [], ...node(tok) };
        return { k: 'name', name, std: false, targs, ...node(tok) };
      }
      case 'kw': {
        if (tok.text === 'this') return { k: 'this', ...node(tok) };
        if (tok.text === 'noexcept') {
          const open = peek();
          expect('(');
          const arg = parseExpr();
          expect(')', open);
          return { k: 'quiet', arg, ...node(tok) };
        }
        if (tok.text === 'requires') {
          const params = accept('(') ? parseParams(prev()) : [];
          const open = peek();
          expect('{');
          const needs: Extract<Expr, { k: 'requires' }>['needs'] = [];
          while (!is('}')) {
            if (is('typename')) {
              // `typename T::value_type;` only asks whether there is such a type.
              const at = peek();
              needs.push({ expr: { k: 'sizeof', type: parseType(true), ...node(at) } });
              expectSemicolon(prev());
              continue;
            }
            if (accept('requires')) {
              needs.push({ expr: parseBinary(1), isTest: true });
              expectSemicolon(prev());
              continue;
            }
            if (accept('{')) {
              const expr = parseExpr();
              expect('}');
              accept('noexcept');
              let gives: TypeRef | undefined;
              if (accept('->')) {
                const { name, length } = pathAt();
                p += length;
                const args = is('<') ? parseTArgs() : [];
                gives = { name: 'auto', isConst: false, isRef: false, concept: { name, args } };
              }
              needs.push({ expr, gives });
            } else needs.push({ expr: parseExpr() });
            expectSemicolon(prev());
          }
          expect('}', open);
          return { k: 'requires', params, needs, ...node(tok) };
        }
        if (tok.text === 'dynamic_cast' || tok.text === 'const_cast' || tok.text === 'reinterpret_cast') {
          const how = tok.text.slice(0, tok.text.indexOf('_')) as 'dynamic' | 'const' | 'reinterpret';
          if (how === 'reinterpret') throw unsupported(tok);
          expect('<');
          const type = parseType(true);
          closeAngle();
          const open = peek();
          expect('(');
          const arg = parseExpr();
          expect(')', open);
          return { k: 'cast', type, arg, how, ...node(tok) };
        }
        if (tok.text === 'nullptr') return { k: 'null', ...node(tok) };
        if (tok.text === 'true' || tok.text === 'false') {
          return { k: 'bool', value: tok.text === 'true', ...node(tok) };
        }
        if (tok.text === 'static_cast') {
          if (!is('<')) {
            throw new CppError('syntax', tok.line, t('`static_cast` needs a type.', '`static_cast` محتاجة نوع.'), {
              fix: t('Like this: `static_cast<double>(x)`', 'كده: `static_cast<double>(x)`'),
            });
          }
          next();
          const type = parseType(true);
          closeAngle();
          const open = peek();
          expect('(');
          const arg = parseExpr();
          expect(')', open);
          return { k: 'cast', type, arg, ...node(tok) };
        }
        if (LATER.has(tok.text) || NOT_HERE.has(tok.text)) throw unsupported(tok);
        if (TYPE_WORDS.has(tok.text)) {
          if (is('(')) {
            next();
            const arg: Expr = is(')') ? { k: 'int', text: '0', ...node(tok) } : parseExpr();
            expect(')');
            return { k: 'cast', type: { name: ({ unsigned: 'unsigned int', signed: 'int' } as Record<string, string>)[tok.text] ?? tok.text, isConst: false, isRef: false }, arg, ...node(tok) };
          }
          throw new CppError('syntax', tok.line, t(
            `The type \`${tok.text}\` does not belong here.`,
            `النوع \`${tok.text}\` مش مكانه هنا.`,
          ), {
            why: t(
              'You write the type once, when you create the variable. After that you use only its name.',
              'النوع بيتكتب مرة واحدة بس وإنت بتعمل المتغير. بعد كده بتستخدم اسمه لوحده.',
            ),
            fix: t(`Remove \`${tok.text}\`.`, `امسح \`${tok.text}\`.`),
          });
        }
        break;
      }
      case 'op':
        if (tok.text === '::' && peek().kind === 'id') {
          const { name, length } = pathAt();
          p += length;
          return { k: 'name', name: `::${name}`, std: false, ...node(tok) };
        }
        if (tok.text === '[') return parseLambda(tok);
        if (tok.text === '(') {
          const wasCout = inCout;
          inCout = false;
          if (is('...')) {
            next();
            const op = next().text;
            const pack = parseUnary();
            expect(')', tok);
            inCout = wasCout;
            return { k: 'fold', op, pack, left: true, ...node(tok) };
          }
          const fold = attempt(() => {
            const first = parseBinary(1);
            if (peek().kind !== 'op' || !is('...', 1)) return undefined;
            const op = next().text;
            next();
            if (accept(')')) return { op, pack: first, left: false };
            if (next().text !== op) return undefined;
            const second = parseUnary();
            expect(')', tok);
            // `(std::cout << ... << args)`: the pack is the side that comes last.
            return { op, init: first, pack: second, left: true };
          });
          if (fold) {
            inCout = wasCout;
            return { k: 'fold', ...fold, ...node(tok) };
          }
          if (startsType() && is(')', 1)) throw unsupported(peek(), `(${peek().text})`);
          const inner = parseExpr();
          expect(')', tok);
          inCout = wasCout;
          return { k: 'group', inner, ...node(tok) };
        }
        break;
      default:
        break;
    }

    const before = tokens[Math.max(0, p - 2)];
    const at = tok.kind === 'eof' || before.line < tok.line ? before : tok;
    if (tok.kind === 'eof') {
      throw new CppError('syntax', at.line, t(
        `The code stops in the middle, after \`${at.text}\`.`,
        `الكود وقف في النص بعد \`${at.text}\`.`,
      ), { fix: t('Finish the instruction, then close it with `;`.', 'كمّل الأمر واقفله بـ `;`.') });
    }
    throw new CppError('syntax', at.line, t(
      `A value is missing between \`${before.text}\` and \`${tok.text}\`.`,
      `فيه قيمة ناقصة بين \`${before.text}\` و \`${tok.text}\`.`,
    ), {
      fix: t(
        `Put a number, some text or a variable after \`${before.text}\`, or delete the extra symbol.`,
        `حط رقم أو نص أو متغير بعد \`${before.text}\`، أو امسح العلامة الزيادة.`,
      ),
    });
  };

  /* Statements */

  /** `[name, score]` */
  const parseNames = (): string[] => {
    const open = next();
    const names: string[] = [];
    do names.push(parseName('variable').text); while (accept(','));
    expect(']', open);
    return names;
  };

  const parseDecl = (): Extract<Stmt, { k: 'decl' | 'bind' }> => {
    const from = peek();
    const type = parseType();
    if (is('[') && type.name === 'auto') {
      const names = parseNames();
      const init = accept('=') ? parseExpr() : is('{') ? parseList().items[0] : (expect('='), parseExpr());
      expectSemicolon(prev());
      return { k: 'bind', type, names, init, ...node(from) };
    }
    if (startsFnPtr()) {
      const made = parseFnPtr(type);
      return finishDecl(from, made.type, made.name);
    }
    return finishDecl(from, type, parseName('variable'));
  };

  /** `inTest` is for `if (auto x = f())`, where a `)` ends it. */
  const finishDecl = (from: Token, type: TypeRef, firstName: Token, inTest = false): Extract<Stmt, { k: 'decl' }> => {
    const vars: Declarator[] = [];
    let name = firstName;
    // The stars belong to the names, not to the type.
    let base = type;
    while (base.name === '*') base = base.item!;
    let own: TypeRef | undefined;
    for (;;) {
      let init: Expr | undefined;
      let list: ListExpr | undefined;
      let args: Expr[] | undefined;
      const dims = parseDims();
      if (is('(') && (is(')', 1) || (peek(1).kind === 'kw' && TYPE_WORDS.has(peek(1).text)))) {
        throw new CppError('syntax', name.line, t(
          `\`${name.text}()\` is a function, and a function cannot be written inside another one.`,
          `\`${name.text}()\` دالة، والدالة ماينفعش تتكتب جوه دالة تانية.`,
        ), {
          why: t(
            'A type followed by a name and `( )` starts a new function.',
            'لما تكتب نوع وبعده اسم و`( )` يبقى إنت بتبدأ دالة جديدة.',
          ),
          fix: t(
            'Move it above `main`. To call a function, leave the type out.',
            'انقلها فوق `main`. ولو قصدك تنادي دالة، ماتكتبش النوع.',
          ),
        });
      }
      if (accept('=')) {
        if (is('{')) list = parseList();
        else init = parseExpr();
      } else if (is('{')) {
        list = parseList();
      } else if (accept('(')) {
        args = parseArgs();
        if (is('->') || is('.')) {
          throw new CppError('syntax', name.line, t(`\`${name.text}(...)\` creates a variable here, so nothing can follow it but \`;\`.`, `\`${name.text}(...)\` هنا بتعمل متغير، فماينفعش ييجي بعدها غير \`;\`.`));
        }
      } else if (peek().kind === 'op' && peek().text === '==') {
        throw new CppError('syntax', peek().line, t('`==` compares. It does not store.', '`==` بتقارن، مش بتخزن.'), {
          why: t(
            'One `=` puts a value in a variable. Two `==` ask whether two values are equal.',
            '`=` واحدة بتحط قيمة في المتغير. `==` اتنين بتسأل: هل القيمتين زي بعض؟',
          ),
          fix: t(`Use a single \`=\` after \`${name.text}\`.`, `استخدم \`=\` واحدة بعد \`${name.text}\`.`),
        });
      }
      vars.push({ name: name.text, init, dims, list, args, type: own, ...node(name) });
      if (!accept(',')) break;
      if (startsType()) {
        throw new CppError('syntax', peek().line, t(
          `Do not repeat the type after a comma.`,
          'ماتكررش النوع بعد الفاصلة.',
        ), {
          fix: t(
            `Either \`${type.name} a, b;\` or end the first one with \`;\`.`,
            `يا إما \`${type.name} a, b;\` يا إما اقفل الأول بـ \`;\`.`,
          ),
        });
      }
      if (is('*') || type.name === '*') {
        own = base;
        while (is('*')) own = parseStar(own);
      }
      name = parseName('variable');
    }
    const last = prev();
    if (inTest && is(')')) return { k: 'decl', type, vars, ...node(from) };
    if (!is(';') && peek().kind === 'id' && peek().line === last.line && last.kind === 'id' && !vars[vars.length - 1].init) {
      throw new CppError('syntax', last.line, t(
        `Variable names cannot contain spaces: \`${last.text} ${peek().text}\`.`,
        `اسم المتغير ماينفعش فيه مسافة: \`${last.text} ${peek().text}\`.`,
      ), { fix: t(`Join them: \`${last.text}_${peek().text}\``, `وصّلهم: \`${last.text}_${peek().text}\``) });
    }
    expectSemicolon(last);
    return { k: 'decl', type, vars, ...node(from) };
  };

  const parseBlock = (): Extract<Stmt, { k: 'block' }> => {
    const open = peek();
    expect('{');
    const body: Stmt[] = [];
    const outer = { types: new Map(types), usings };
    while (!is('}')) {
      if (peek().kind === 'eof') {
        throw new CppError('syntax', open.line, t(
          `The \`{\` on line ${open.line} is never closed.`,
          `الـ \`{\` اللي في سطر ${open.line} مقفلتش.`,
        ), {
          why: t(
            '`{` and `}` mark where a group of instructions starts and ends.',
            '`{` و `}` بيحددوا مجموعة الأوامر بتبدأ فين وتخلص فين.',
          ),
          fix: t('Add a `}` at the end of that group.', 'حط `}` في آخر المجموعة.'),
        });
      }
      body.push(parseStmt());
    }
    const close = next();
    ({ types, usings } = outer);
    return { k: 'block', body, endLine: close.line, ...node(open) };
  };

  const parseTest = (): Expr => {
    const open = peek();
    if (!is('(')) {
      throw new CppError('syntax', prev().line, t(
        `\`${prev().text}\` needs its condition inside \`( )\`.`,
        `الشرط بتاع \`${prev().text}\` لازم يبقى جوه \`( )\`.`,
      ), { fix: t(`Like this: \`${prev().text} (x > 5)\``, `كده: \`${prev().text} (x > 5)\``) });
    }
    next();
    const test = parseExpr();
    expect(')', open);
    return test;
  };

  /** `(test)`, `(init; test)` or `(auto x = f())`. */
  const parseHead = (): { test: Expr; init?: Stmt; made?: Extract<Stmt, { k: 'decl' }> } => {
    if (!is('(')) return { test: parseTest() };
    const open = peek();
    const at = p;
    next();
    let init: Stmt | undefined;
    if (startsType() && !startsMake()) {
      const from = peek();
      const type = parseType();
      if (is('[')) {
        const names = parseNames();
        expect('=');
        init = { k: 'bind', type, names, init: parseExpr(), ...node(from) };
        expect(';');
      } else {
        const decl = finishDecl(from, type, parseName('variable'), true);
        if (accept(')')) return { test: { k: 'name', name: decl.vars[0].name, std: false, line: decl.line, start: decl.start, end: decl.end }, made: decl };
        init = decl;
      }
    } else {
      init = attempt((): Stmt | undefined => {
        const expr = parseExpr();
        return accept(';') ? { k: 'expr', expr, ...node(open) } : undefined;
      });
    }
    if (!init) {
      p = at;
      return { test: parseTest() };
    }
    if (startsType() && !startsMake()) {
      // `if (auto r = f(); auto* x = g(&r))`
      const from = peek();
      const made = finishDecl(from, parseType(), parseName('variable'), true);
      expect(')', open);
      return { test: { k: 'name', name: made.vars[0].name, std: false, line: made.line, start: made.start, end: made.end }, init, made };
    }
    const test = parseExpr();
    expect(')', open);
    return { test, init };
  };

  /** `Player("Nour").attack()` and `Counter::next()` start with a type, but are not declarations. */
  const startsMake = (): boolean => {
    if (!libraryType() && !ownType() && !isStdType()) return false;
    // `if (P::den == 1)`: without `typename` in front, what `P` holds is a value.
    const inside = types.get(pathAt().name)?.isParam || types.get(peek().text)?.isParam ? is('::', 1) : false;
    return look(() => { parseType(true); return is('(') || is('{') || is('::') || (inside && peek().kind !== 'id' && !is('&') && !is('*') && !is('&&')); }) ?? false;
  };

  const parseTry = (): Extract<Stmt, { k: 'try' }> => {
    const from = next();
    const body = parseBlock();
    const catches: Extract<Stmt, { k: 'try' }>['catches'] = [];
    while (is('catch')) {
      const at = next();
      const open = peek();
      expect('(');
      let type: TypeRef | undefined;
      let name = '';
      if (!accept('...')) {
        type = parseType();
        if (peek().kind === 'id') name = next().text;
      }
      expect(')', open);
      catches.push({ type, name, body: parseBlock(), line: at.line });
    }
    if (!catches.length) {
      throw new CppError('syntax', from.line, t('A `try` needs a `catch` right after it.', 'الـ `try` لازم ييجي بعدها `catch` على طول.'), {
        fix: t('Add `catch (const std::exception& e) { ... }` after the block.', 'حط `catch (const std::exception& e) { ... }` بعد البلوك.'),
      });
    }
    return { k: 'try', body, catches, ...node(from) };
  };

  const parseAssert = (): Extract<Stmt, { k: 'assert' }> => {
    const from = next();
    const open = peek();
    expect('(');
    const test = parseExpr();
    const says = accept(',') ? next().value : undefined;
    expect(')', open);
    expectSemicolon(prev());
    return { k: 'assert', test, says, ...node(from) };
  };

  const parseStmt = (): Stmt => {
    const from = peek();

    if (is('{')) return parseBlock();
    if (accept(';')) return { k: 'empty', ...node(from) };
    if (is('try')) return parseTry();
    if (is('static_assert')) return parseAssert();
    if ((is('struct') || is('class')) && peek(1).kind === 'id') return parseClass('');

    if (accept('if')) {
      const isConstexpr = accept('constexpr') || undefined;
      const { test, init, made } = parseHead();
      const yes = parseStmt();
      const no = accept('else') ? parseStmt() : undefined;
      return { k: 'if', test, yes, no, init, made, isConstexpr, ...node(from) };
    }
    if (is('else')) {
      throw new CppError('syntax', from.line, t('This `else` has no `if`.', 'الـ `else` دي ملهاش `if`.'), {
        why: t(
          '`else` must come right after the `if` block. A stray `;` or a missing `{ }` cuts them apart.',
          '`else` لازم تيجي على طول بعد بلوك الـ `if`. غالبًا فيه `;` زيادة أو `{ }` ناقصة فصلتهم.',
        ),
      });
    }
    if (accept('while')) {
      const { test, init, made } = parseHead();
      if (init) {
        throw new CppError('syntax', from.line, t('A `while` has no place for a start.', 'الـ `while` ملهاش مكان للبداية.'), {
          fix: t('Put it on the line above, or use `for (start; condition; )`.', 'حطها في السطر اللي فوق، أو استخدم `for (البداية; الشرط; )`.'),
        });
      }
      return { k: 'while', test, made, body: parseStmt(), ...node(from) };
    }
    if (accept('do')) {
      const body = parseStmt();
      expect('while');
      const test = parseTest();
      expectSemicolon(prev());
      return { k: 'do', body, test, ...node(from) };
    }
    if (accept('for')) {
      const open = peek();
      expect('(');
      let init: Stmt | undefined;
      if (!accept(';')) {
        if (startsType()) {
          const type = parseType();
          if (is('[')) {
            const names = parseNames();
            expect(':');
            const over = parseValue();
            expect(')', open);
            return { k: 'each', type, name: names.join(', '), names, over, body: parseStmt(), ...node(from) };
          }
          const name = parseName('variable');
          if (accept(':')) {
            const over = parseValue();
            expect(')', open);
            return { k: 'each', type, name: name.text, over, body: parseStmt(), ...node(from) };
          }
          init = finishDecl(open, type, name);
        } else {
          const expr = parseExpr();
          expectSemicolon(prev());
          init = { k: 'expr', expr, ...node(open) };
        }
      }
      if (startsType()) {
        // `for (int i = 0; auto& x : items)`
        const each = attempt(() => {
          const type = parseType();
          const names = is('[') ? parseNames() : undefined;
          const name = names ? names.join(', ') : parseName('variable').text;
          return accept(':') ? { type, names, name } : undefined;
        });
        if (each) {
          const over = parseValue();
          expect(')', open);
          const loop = { k: 'each' as const, ...each, over, body: parseStmt(), ...node(from) };
          return { k: 'block', body: [...(init ? [init] : []), loop], endLine: prev().line, ...node(from) };
        }
      }
      const test = is(';') ? undefined : parseExpr();
      expect(';');
      const steps: Expr[] = [];
      if (!is(')')) do steps.push(parseExpr()); while (accept(','));
      expect(')', open);
      return { k: 'for', init, test, steps, body: parseStmt(), ...node(from) };
    }
    if (accept('switch')) {
      const { test: value, init } = parseHead();
      const open = peek();
      expect('{');
      const cases: Extract<Stmt, { k: 'switch' }>['cases'] = [];
      while (!is('}')) {
        const line = peek().line;
        let test: Expr | undefined;
        if (accept('case')) test = parseBinary(1);
        else if (!accept('default')) {
          expect('}', open);
        }
        expect(':');
        const body: Stmt[] = [];
        while (!is('case') && !is('default') && !is('}') && peek().kind !== 'eof') body.push(parseStmt());
        cases.push({ test, line, body });
      }
      next();
      return { k: 'switch', init, value, cases, ...node(from) };
    }
    if (accept('return')) {
      const value = is(';') ? undefined : parseValue();
      expectSemicolon(prev());
      return { k: 'return', value, ...node(from) };
    }
    if (accept('break')) {
      expectSemicolon(prev());
      return { k: 'break', ...node(from) };
    }
    if (accept('continue')) {
      expectSemicolon(prev());
      return { k: 'continue', ...node(from) };
    }
    if (is('using')) return parseUsing() ?? { k: 'empty', ...node(from) };
    if (is('enum')) return parseEnum('');
    if (is('namespace')) {
      throw new CppError('syntax', from.line, t('A namespace cannot start inside a function.', 'الـ namespace ماينفعش تبدأ جوه دالة.'), {
        fix: t('Move it outside, above the function.', 'انقلها بره، فوق الدالة.'),
      });
    }
    if (accept('static')) {
      const decl = parseDecl();
      if (decl.k === 'bind') throw unsupported(from, 'static auto []');
      return { ...decl, isStatic: true };
    }
    if (from.kind === 'kw' && (LATER.has(from.text) || (NOT_HERE.has(from.text) && from.text !== 'typename'))) throw unsupported(from);
    if (startsType() && !startsMake()) return parseDecl();
    if (from.text === 'std' && is('::', 1) && LATER_STD.has(peek(2).text) && !makers.has(`std::${peek(2).text}`)) {
      throw unsupported(from, `std::${peek(2).text}`);
    }
    // "Int x", "string name" without std::, "prnt x"
    if (from.kind === 'id' && peek(1).kind === 'id') throw unknownWord(from);

    const isOut = from.text === 'cout' || (from.text === 'std' && peek(2).text === 'cout');
    inCout = isOut;
    const expr = parseExpr();
    expectSemicolon(prev());
    inCout = false;
    return { k: 'expr', expr, ...node(from) };
  };

  const unknownWord = (tok: Token): CppError => {
    if (STD_TYPES.has(tok.text)) {
      return new CppError('type', tok.line, t(
        `\`${tok.text}\` needs \`std::\` in front of it.`,
        `\`${tok.text}\` لازم قبلها \`std::\`.`,
      ), {
        why: t('It lives in the standard library, whose name is `std`.', 'هي جزء من المكتبة الأساسية اللي اسمها `std`.'),
        fix: t(`Write \`std::${tok.text}\``, `اكتب \`std::${tok.text}\``),
      });
    }
    const guess = closest(tok.text, [...TYPE_WORDS, 'return', 'string', 'while', 'for', 'using', 'inline', 'namespace', ...types.keys()]);
    const right = guess === 'string' ? 'std::string' : guess;
    return new CppError('type', tok.line, t(`C++ does not know the word \`${tok.text}\`.`, `C++ مش عارفة كلمة \`${tok.text}\`.`), {
      why: right
        ? t('Spelling and capital letters both count: `Int` and `int` are different words.', 'الإملا والحروف الكبيرة بيفرقوا: `Int` غير `int`.')
        : undefined,
      fix: right
        ? t(`Did you mean \`${right}\`?`, `قصدك \`${right}\`؟`)
        : t('Check the spelling, or start the line with a type like `int`.', 'راجع الإملا، أو ابدأ السطر بنوع زي `int`.'),
    });
  };

  const parseUsing = (): Using | undefined => {
    const from = next();
    if (accept('namespace')) {
      const { name, length } = pathAt();
      p += length;
      expectSemicolon(prev());
      if (name === 'std') {
        usingStd = true;
        return undefined;
      }
      usings = [...usings, { from: name }];
      return { k: 'using', from: name, ...node(from) };
    }
    if (accept('enum')) {
      const { name, length } = pathAt();
      p += length;
      expectSemicolon(prev());
      usings = [...usings, { from: name }];
      return { k: 'using', from: name, ...node(from) };
    }
    if (peek().kind === 'id' && is('=', 1)) {
      const name = next().text;
      next();
      let means = parseType(true);
      if (startsFnPtr()) {
        const open = next();
        next();
        expect(')', open);
        means = { name: 'fn', item: means, params: parseTypes(), isConst: false, isRef: false };
      }
      expectSemicolon(prev());
      types.set(space ? `${space}::${name}` : name, { means });
      return undefined;
    }
    if (peek().kind !== 'id' || !is('::', 1)) throw unsupported(from);
    if (peek().text === 'std' && peek(2).text === 'literals') {
      while (!is(';')) next();
      next();
      return undefined;
    }
    const { name, length } = pathAt();
    p += length;
    expectSemicolon(prev());
    const alias = name.slice(name.lastIndexOf('::') + 2);
    if (name.startsWith('std::') && name.split('::').length > 2 && types.has(name)) {
      types.set(space ? `${space}::${alias}` : alias, types.get(name)!.means ? types.get(name)! : { means: { name, isConst: false, isRef: false } });
      return undefined;
    }
    if (name.startsWith('std::') && name.split('::').length === 2) {
      stdNames.add(alias);
      return undefined;
    }
    usings = [...usings, { from: name, alias }];
    return { k: 'using', from: name, alias, ...node(from) };
  };

  const parseEnum = (ns: string): EnumDecl => {
    const from = next();
    if (!accept('class') && !accept('struct')) {
      throw new CppError('unsupported', from.line, t(
        'The old kind of `enum`, without `class`, does not run here.',
        'الـ `enum` القديمة، اللي من غير `class`، مش شغالة هنا.',
      ), {
        why: t('Its names spill out everywhere and quietly turn into numbers.', 'أسماءها بتطلع بره في كل حتة، وبتتحول لأرقام من غير ما تقولك.'),
        fix: t('Write `enum class`.', 'اكتب `enum class`.'),
      });
    }
    const name = parseName('variable');
    if (accept(':')) parseType();
    const open = peek();
    expect('{');
    const values: EnumDecl['values'] = [];
    while (!is('}')) {
      const value = parseName('variable');
      values.push({ name: value.text, value: accept('=') ? parseBinary(1) : undefined, line: value.line });
      if (is(';')) {
        throw new CppError('syntax', peek().line, t('The names in an `enum class` are separated by `,`.', 'الأسماء جوه الـ `enum class` بيفصل بينهم `,`.'), {
          fix: t(`Write \`,\` after \`${value.text}\`.`, `اكتب \`,\` بعد \`${value.text}\`.`),
        });
      }
      if (!accept(',')) break;
    }
    expect('}', open);
    expectSemicolon(prev());
    const full = ns ? `${ns}::${name.text}` : name.text;
    types.set(full, {});
    return { k: 'enum', name: full, values, ...node(from) };
  };

  /* Functions and classes */

  /** Everything that may stand after the `)` of a function, up to and including its body. */
  const parseTail = (fn: FunctionDecl, name: Token) => {
    for (;;) {
      if (accept('const')) fn.keeps = true;
      else if (accept('noexcept')) {
        fn.isNoexcept = true;
        if (accept('(')) {
          fn.isNoexcept = is('true') || undefined;
          let depth = 1;
          while (depth && peek().kind !== 'eof') depth += { '(': 1, ')': -1 }[next().text] ?? 0;
        }
      } else if (accept('override')) fn.isOverride = true;
      else if (peek().kind === 'id' && peek().text === 'final') {
        next();
        fn.isFinal = true;
      } else if (accept('->')) fn.gives = parseType(true);
      else if (accept('requires')) fn.requires = parseBinary(1);
      else break;
    }
    if (fn.gives) fn.type = fn.gives;
    if (accept('=')) {
      const what = next();
      if (what.text === '0') fn.isPure = true;
      else if (what.text === 'default') fn.isDefault = true;
      else if (what.text === 'delete') fn.isDeleted = true;
      else throw new CppError('syntax', what.line, t('After `= ` here comes `0`, `default` or `delete`.', 'بعد `=` هنا ييجي `0` أو `default` أو `delete`.'));
      expectSemicolon(prev());
      return;
    }
    if (is(':')) {
      if (fn.what !== 'ctor') throw new CppError('syntax', peek().line, t('Only a constructor can have a `:` list.', 'الـ constructor بس هو اللي ينفع يبقى ليه قايمة بعد `:`.'));
      next();
      fn.inits = [];
      do {
        const at = peek();
        const type = startsType() ? parseType(true) : undefined;
        const member = type ? type.name : parseName('variable').text;
        const packed = { line: at.line, name: member, type };
        if (is('{')) fn.inits.push({ ...packed, list: parseList() });
        else {
          expect('(');
          fn.inits.push({ ...packed, args: parseArgs() });
        }
        if (accept('...')) throw unsupported(prev(), 'Bases(args)...');
      } while (accept(','));
      if (!is('{')) {
        throw new CppError('syntax', prev().line, t('The constructor still needs its `{ }`, even when it is empty.', 'الـ constructor لسه محتاج الـ `{ }` بتاعته، حتى لو فاضية.'), {
          fix: t('Write `{}` after the list.', 'اكتب `{}` بعد القايمة.'),
        });
      }
    }
    if (is(';') && peek(1).text === '{') {
      throw new CppError('syntax', peek().line, t(
        `Remove the \`;\` after \`${name.text}()\`.`,
        `شيل الـ \`;\` اللي بعد \`${name.text}()\`.`,
      ), {
        why: t('It cuts the function off from its own `{ }`.', 'هي بتفصل الدالة عن الـ `{ }` بتاعتها.'),
      });
    }
    if (!is(';') && !is('{')) {
      const last = prev();
      throw new CppError('syntax', last.line, t(
        `\`${name.text}(...)\` needs a \`;\` or a \`{\` after it.`,
        `\`${name.text}(...)\` لازم بعدها \`;\` أو \`{\`.`,
      ), {
        why: t('With `;` it only promises the function. With `{ }` it writes it.', 'مع `;` إنت بتوعد بالدالة بس. ومع `{ }` إنت بتكتبها.'),
        fix: t('In a header, that is almost always a missing `;`.', 'لو ده header، يبقى غالبًا ناقص `;`.'),
      });
    }
    fn.body = accept(';') ? undefined : parseBlock();
  };

  const NOTHING: TypeRef = { name: 'void', isConst: false, isRef: false };

  /** `<typename T, int N = 3>` */
  const parseTemplate = (inLambda = false): { template: TParam[]; requires?: Expr } => {
    if (!inLambda) next();
    const open = peek();
    expect('<');
    const template: TParam[] = [];
    while (!is('>') && !is('>>')) {
      let param: TParam;
      const start = pathAt();
      if (is('template')) throw unsupported(peek(), 'template <template>');
      if (is('typename') || is('class')) {
        next();
        const pack = accept('...') || undefined;
        param = { name: peek().kind === 'id' ? next().text : '', pack };
        if (accept('=')) param.fallback = { type: parseType(true) };
      } else if (peek().kind === 'id' && concepts.has(start.name)) {
        p += start.length;
        const args = is('<') ? parseTArgs() : [];
        const pack = accept('...') || undefined;
        param = { name: parseName('variable').text, pack, concept: { name: start.name, args } };
        if (accept('=')) param.fallback = { type: parseType(true) };
      } else {
        const value = parseType(true);
        const pack = accept('...') || undefined;
        param = { name: peek().kind === 'id' ? next().text : '', value, pack };
        if (accept('=')) param.fallback = { value: parseBinary(PRECEDENCE['+']) };
      }
      if (param.name && !param.value) types.set(param.name, { isParam: true });
      template.push(param);
      if (!accept(',')) break;
    }
    closeAngle(open);
    const requires = accept('requires') ? parseBinary(1) : undefined;
    return { template, requires };
  };

  /** One thing inside a class, or nothing when it was only a label. */
  const parseClass = (ns: string, template?: TParam[], requires?: Expr): ClassDecl => {
    const from = next();
    const name = parseName('variable');
    const full = ns ? `${ns}::${name.text}` : name.text;
    const special = is('<') ? parseTArgs() : undefined;
    const made: ClassDecl = {
      k: 'class', name: full, word: from.text as ClassDecl['word'], bases: [], fields: [], methods: [], aliases: [], inner: [], friends: [],
      template, requires, special, ...node(from),
    };
    if (!special) types.set(full, { isClass: true, template });
    if (accept(';')) return { ...made, isPromise: true };
    if (peek().kind === 'id' && peek().text === 'final') {
      next();
      made.isFinal = true;
    }
    const usual = (from.text === 'class' ? 'private' : 'public') as Access;
    if (accept(':')) {
      do {
        let access = usual;
        for (;;) {
          if (accept('virtual')) throw unsupported(prev(), 'virtual inheritance');
          if (is('public') || is('private') || is('protected')) access = next().text as Access;
          else break;
        }
        const type = parseType(true);
        if (accept('...')) type.pack = true;
        made.bases.push({ type, access });
      } while (accept(','));
    }
    const open = peek();
    if (!is('{')) {
      throw new CppError('syntax', prev().line, t(`\`${from.text} ${name.text}\` needs its parts between \`{ }\`.`, `\`${from.text} ${name.text}\` محتاجة محتوياتها جوه \`{ }\`.`));
    }
    next();
    const outer = { space, types: new Map(types), inCout };
    inCout = false;
    space = full;
    let access = usual as Access;
    while (!is('}')) {
      if (peek().kind === 'eof') expect('}', open);
      parseMember();
    }
    next();
    if (!is(';')) {
      throw new CppError('syntax', prev().line, t(`\`${from.text} ${name.text}\` is missing the \`;\` after its last \`}\`.`, `\`${from.text} ${name.text}\` ناقصها \`;\` بعد آخر \`}\`.`), {
        why: t('A function ends with `}`. A class ends with `};`.', 'الدالة بتخلص بـ `}`. الـ class بتخلص بـ `};`.'),
        fix: t('Write `};`', 'اكتب `};`'),
      });
    }
    next();
    space = outer.space;
    inCout = outer.inCout;
    // What was made inside stays reachable as `Player::Kind`.
    const inside = [...types].filter(([key]) => key.startsWith(`${full}::`));
    types = outer.types;
    for (const [key, value] of inside) types.set(key, value);
    return { ...made, end: prev().end };

    function parseMember() {
      const start = peek();
      if (accept(';')) return;
      if ((is('public') || is('private') || is('protected'))) {
        access = next().text as Access;
        if (!accept(':')) {
          throw new CppError('syntax', start.line, t(`\`${start.text}\` needs a \`:\` after it.`, `\`${start.text}\` لازم بعدها \`:\`.`), {
            fix: t(`Write \`${start.text}:\` on a line of its own.`, `اكتب \`${start.text}:\` في سطر لوحدها.`),
          });
        }
        return;
      }
      if (is('static_assert')) {
        parseAssert();
        return;
      }
      if (is('using')) {
        if (!is('=', 2)) {
          // `using Base::Base;` takes over the constructors of the base.
          next();
          let { name: path, length } = pathAt();
          p += length;
          if (accept('::') && accept('operator')) {
            // `using Ts::operator()...;`
            while (!is(';') && !is('...')) next();
            length = 0;
            path += '::operator()';
          }
          if (accept('...')) path = '...';
          expectSemicolon(prev());
          made.aliases.push({ name: `using ${path}`, type: NOTHING });
          return;
        }
        const alias = peek(1).text;
        parseUsing();
        made.aliases.push({ name: alias, type: types.get(`${full}::${alias}`)!.means! });
        return;
      }
      if ((is('struct') || is('class')) && peek(1).kind === 'id' && (is('{', 2) || is(':', 2) || is(';', 2))) {
        made.inner.push(parseClass(full));
        return;
      }
      if (is('enum')) {
        made.inner.push(parseEnum(full));
        return;
      }
      if (accept('friend')) {
        if (accept('class') || accept('struct')) {
          made.friends.push(parseName('variable').text);
          expectSemicolon(prev());
          return;
        }
        const wasIn = space;
        space = outer.space;
        const type = parseType();
        const fnName = is('operator') ? { ...peek(), text: parseOperatorName() } : parseName('function');
        while (accept('::')) fnName.text = parseName('function').text;
        space = wasIn;
        made.methods.push(parseMethod(start, type, fnName, { isFriend: true }));
        return;
      }
      const outerTypes = types;
      const own = is('template') ? (types = new Map(types), parseTemplate()) : undefined;
      const flags: Partial<FunctionDecl> & { isMutable?: boolean } = { template: own?.template, requires: own?.requires };
      for (;;) {
        if (accept('static')) flags.isStatic = true;
        else if (accept('inline')) flags.isInline = true;
        else if (accept('virtual')) flags.isVirtual = true;
        else if (accept('explicit')) {
          flags.isExplicit = true;
          if (is('(')) throw unsupported(peek(), 'explicit(...)');
        } else if (accept('mutable')) flags.isMutable = true;
        else if (is('constexpr') && (peek(1).text === name.text || is('explicit', 1) || is('operator', 1) || is('static', 1))) {
          next();
          flags.isConstexpr = true;
        } else break;
      }
      const back = () => { if (own) types = outerTypes; };
      if (is('~')) {
        next();
        const last = parseName('function');
        if (last.text !== name.text) throw new CppError('syntax', last.line, t(`The destructor of \`${name.text}\` is called \`~${name.text}\`.`, `الـ destructor بتاع \`${name.text}\` اسمه \`~${name.text}\`.`));
        made.methods.push(parseMethod(start, NOTHING, { ...last, text: `~${last.text}` }, { ...flags, what: 'dtor' }));
        return back();
      }
      if (peek().kind === 'id' && peek().text === name.text && is('(', 1)) {
        made.methods.push(parseMethod(start, NOTHING, next(), { ...flags, what: 'ctor' }));
        return back();
      }
      if (peek().kind === 'id' && is('(', 1) && !startsType()) {
        const got = peek();
        throw new CppError('syntax', got.line, t(`\`${got.text}\` has no return type.`, `\`${got.text}\` ملهاش نوع بترجعه.`), {
          why: t(`Only constructors go without one, and those carry the name of the class: \`${name.text}\`.`, `الـ constructors بس هي اللي من غير نوع، ودي بتاخد اسم الـ class نفسه: \`${name.text}\`.`),
          fix: t(`Write \`void ${got.text}(...)\`, or fix the spelling of \`${name.text}\`.`, `اكتب \`void ${got.text}(...)\`، أو صلّح إملا \`${name.text}\`.`),
        });
      }
      if (is('operator')) {
        // `operator bool() const`
        const at = peek();
        const type = peek(1).kind === 'op' ? undefined : (next(), parseType(true));
        if (!type) throw new CppError('syntax', at.line, t('An operator needs the type it hands back in front of it.', 'الـ operator لازم قبله النوع اللي بيرجعه.'));
        made.methods.push(parseMethod(start, type, { ...at, text: 'operator T' }, flags));
        return back();
      }
      if (!startsType()) {
        if (start.kind === 'id' && peek(1).kind === 'id') throw unknownWord(start);
        throw new CppError('syntax', start.line, t(`\`${start.text}\` cannot stand directly inside a class.`, `\`${start.text}\` ماينفعش تبقى جوه الـ class على طول.`), {
          why: t('A class holds variables and functions. Instructions go inside its functions.', 'الـ class فيها متغيرات ودوال. الأوامر بتتكتب جوه الدوال.'),
        });
      }
      const isConstexpr = is('constexpr');
      if (isConstexpr) flags.isConstexpr = true;
      let type = parseType();
      if (is('operator')) {
        const at = peek();
        made.methods.push(parseMethod(start, type, { ...at, text: parseOperatorName() }, flags));
        return back();
      }
      let first: Token;
      if (startsFnPtr()) ({ type, name: first } = parseFnPtr(type));
      else first = parseName('variable');
      if (is('(')) {
        made.methods.push(parseMethod(start, type, first, flags));
        return back();
      }
      let base = type;
      while (base.name === '*') base = base.item!;
      for (let varName = first, varType = type; ;) {
        const field: FieldDecl = { type: varType, name: varName.text, access, line: varName.line, isStatic: flags.isStatic, isInline: flags.isInline || isConstexpr, isMutable: flags.isMutable };
        field.dims = parseDims();
        if (accept('=')) {
          if (is('{')) field.list = parseList();
          else field.init = parseExpr();
        } else if (is('{')) field.list = parseList();
        made.fields.push(field);
        if (!accept(',')) break;
        varType = base;
        while (is('*')) varType = parseStar(varType);
        varName = parseName('variable');
      }
      expectSemicolon(prev());
      back();
    }

    function parseMethod(start: Token, type: TypeRef, fnName: Token, flags: Partial<FunctionDecl>): FunctionDecl {
      const bracket = peek();
      expect('(');
      const params = parseParams(bracket);
      const template = freeTypes(params, flags.template);
      const fn: FunctionDecl = { k: 'function', type, name: fnName.text, params, access, ...flags, template, ...node(start) };
      if (template && flags.isVirtual) throw unsupported(start, 'template virtual');
      parseTail(fn, fnName);
      return { ...fn, end: prev().end };
    }
  };

  /** `Player::heal`, `Stack<T>::Stack`, `Player::~Player` or `Point::operator+`: the class, and what is being written of it. */
  const parsePath = (): { owner: string; name: Token; outside: string; what?: 'ctor' | 'dtor'; special?: TArg[] } => {
    let outside = '';
    for (;;) {
      if (is('operator')) {
        const at = peek();
        const name = { ...at, text: parseOperatorName() };
        return { owner: ownerOf(outside), name, outside };
      }
      if (accept('~')) {
        const name = parseName('function');
        return { owner: ownerOf(outside), name: { ...name, text: `~${name.text}` }, outside, what: 'dtor' };
      }
      const name = parseName('function');
      if (is('<') && typeNamed(outside ? `${outside}::${name.text}` : name.text)) parseTArgs();
      else if (is('<') && makers.has(name.text)) return { owner: '', name, outside, special: parseTArgs() };
      if (!accept('::')) {
        const owner = ownerOf(outside);
        return { owner, name, outside, what: owner && owner.slice(owner.lastIndexOf(':') + 1) === name.text ? 'ctor' : undefined };
      }
      outside += `${outside && '::'}${name.text}`;
    }
  };
  const ownerOf = (outside: string): string => {
    const full = outside && typeNamed(outside);
    return full && types.get(full)!.isClass ? full : '';
  };

  /* Top level */

  const items: Program['items'] = [];
  /** The namespaces that are open: where each one started, and what to go back to. */
  const open: { at: Token; space: string; usings: typeof usings }[] = [];
  while (peek().kind !== 'eof') {
    const from = peek();
    if (accept(';')) continue;
    if (is('using')) {
      const using = parseUsing();
      if (using) items.push({ ...using, ns: space });
      continue;
    }
    if (accept('namespace')) {
      if (is('{')) throw unsupported(from, 'namespace { }');
      const name = parseName('variable').text;
      p--;
      const { name: path, length } = pathAt();
      p += length;
      if (is('=')) throw unsupported(from, `namespace ${name} =`);
      open.push({ at: peek(), space, usings });
      expect('{');
      space = space ? `${space}::${path}` : path;
      continue;
    }
    if (open.length && accept('}')) {
      ({ space, usings } = open.pop()!);
      continue;
    }
    if (is('enum')) {
      items.push({ ...parseEnum(space), ns: space });
      continue;
    }
    if (is('static_assert')) {
      items.push({ ...parseAssert(), ns: space });
      continue;
    }
    let made: { template: TParam[]; requires?: Expr } | undefined;
    const outerTypes = types;
    if (is('template')) {
      types = new Map(types);
      made = parseTemplate();
      if (is('template')) throw unsupported(peek(), 'template template');
    }
    /** The names of a template's types end with it. What it made does not. */
    const leave = (full?: string) => {
      if (!made) return;
      const kept = [...types].filter(([key]) => full && (key === full || key.startsWith(`${full}::`)));
      types = outerTypes;
      for (const [key, value] of kept) types.set(key, value);
    };
    if ((is('struct') || is('class') || is('union')) && !(peek(1).kind === 'id' && peek(2).kind === 'id' && peek(2).text !== 'final')) {
      if (is('union')) throw unsupported(peek());
      const decl = parseClass(space, made?.template.length ? made.template : undefined, made?.requires);
      items.push({ ...decl, template: made?.template, ns: space });
      leave(decl.name);
      continue;
    }
    if (made && accept('concept')) {
      const name = parseName('variable').text;
      const full = space ? `${space}::${name}` : name;
      expect('=');
      const test = parseBinary(1);
      expectSemicolon(prev());
      concepts.add(full);
      concepts.add(name);
      makers.add(full);
      items.push({ k: 'concept', name: full, template: made.template, test, ns: space, ...node(from) });
      leave();
      continue;
    }
    if (made && is('using')) {
      // `template <typename T> using Grid = std::vector<std::vector<T>>;`
      const name = peek(1).text;
      const full = space ? `${space}::${name}` : name;
      parseUsing();
      types.get(full)!.template = made.template;
      leave(full);
      continue;
    }
    if (peek().kind === 'id' && is('(', 1) && types.get(typeNamed(peek().text) ?? '')?.template && look(() => { next(); parseParams(next()); return is('->') || undefined; })) {
      const name = typeNamed(next().text)!;
      const params = parseParams(next());
      next();
      const type = parseType(true);
      expectSemicolon(prev());
      items.push({ k: 'guide', name, template: made?.template, params, type, ns: space, ...node(from) });
      leave();
      continue;
    }
    if (made?.requires === undefined && made && is('requires')) made.requires = (next(), parseBinary(1));
    let isInline = accept('inline') || undefined;
    let isStatic = accept('static') || undefined;
    isInline ||= accept('inline') || undefined;
    isStatic ||= accept('static') || undefined;
    if (peek().kind === 'kw' && (LATER.has(peek().text) || (NOT_HERE.has(peek().text) && !is('typename')))) throw unsupported(peek());
    if (is('}')) {
      throw new CppError('syntax', from.line, t('There is one `}` too many.', 'فيه `}` زيادة.'), {
        why: t('It closes something that was already closed.', 'بتقفل حاجة اتقفلت قبل كده.'),
        fix: t('Delete it, or check whether an earlier `}` came too soon.', 'امسحها، أو شوف لو فيه `}` قبلها جت بدري.'),
      });
    }
    if (from.kind === 'id' && from.text === 'main' && is('(', 1)) {
      throw new CppError('syntax', from.line, t('`main` is missing its type.', '`main` ناقصها النوع.'), {
        why: t('`main` hands a whole number back when it ends, so it starts with `int`.', '`main` بترجع رقم صحيح لما تخلص، عشان كده بتبدأ بـ `int`.'),
        fix: t('Write `int main()`', 'اكتب `int main()`'),
      });
    }
    // `Player::Player(int hp) : hp(hp) {}` has no type in front.
    const bare = peek().kind === 'id' && !look(() => { parseType(true); return peek().kind === 'id' || is('operator') || is('('); })
      ? look(() => { const got = parsePath(); return is('(') && got.what ? got : undefined; })
      : undefined;
    if (!bare && !startsType()) {
      if (from.kind === 'id' && peek(1).kind === 'id') throw unknownWord(from);
      throw new CppError('syntax', from.line, t(
        `\`${from.text}\` is outside of \`main\`.`,
        `\`${from.text}\` مكتوبة بره \`main\`.`,
      ), {
        why: t(
          'Instructions only run inside a function, between its `{` and `}`.',
          'الأوامر بتتنفذ جوه الدالة بس، بين `{` و `}`.',
        ),
        fix: t('Move this line inside `int main() { ... }`.', 'انقل السطر ده جوه `int main() { ... }`.'),
      });
    }
    const type = bare ? NOTHING : parseType();
    if (startsFnPtr()) {
      const made = parseFnPtr(type);
      items.push({ ...finishDecl(from, made.type, made.name), isInline, isStatic, ns: space });
      continue;
    }
    // `int bank::add(int a) { ... }`
    const { owner, name: last, outside, what, special } = parsePath();
    const ns = [space, outside].filter(Boolean).join('::');
    const full = owner ? `${owner}::${last.text}` : ns ? `${ns}::${last.text}` : last.text;
    const a = peek(1);
    const b = peek(2).text;
    // `Player first("Nour");` is a variable: what follows is a value, not a type.
    const isValue = !bare && !owner && !made && type.name !== 'void' && is('(') && !last.text.startsWith('operator') && last.text !== 'main'
      && (['int', 'float', 'str', 'char'].includes(a.kind) || a.text === 'true' || a.text === 'false' || a.text === '{' || a.text === '-'
        || (a.kind === 'id' && [',', ')', '.', '(', '+', '[', '*', '-'].includes(b) && !look(() => { next(); return startsType() || undefined; }) && a.text !== 'std' && !(b === ',' || b === ')' ? /^[A-Z]/.test(a.text) : false)));
    if (!is('(') || isValue) {
      if (last.text === 'main') {
        throw new CppError('syntax', last.line, t('`main` needs `()` after it.', '`main` محتاجة `()` بعدها.'), {
          fix: t('Write `int main()`', 'اكتب `int main()`'),
        });
      }
      const decl = finishDecl(from, type, last);
      if (made && !owner && !type.isRef) {
        const [{ init, list }] = decl.vars;
        const value = init ?? list?.items[0];
        if (value) {
          const { end } = prev();
          const back = { k: 'return' as const, value, line: from.line, start: value.start, end: value.end };
          if (made.template.length) makers.add(full).add(last.text);
          values.add(full).add(last.text);
          leave();
          items.push({
            k: 'function', name: full, type: { ...type, isConst: false }, isConstexpr: true, params: [], requires: made.requires, body: { k: 'block', body: [back], line: from.line, endLine: from.line, start: value.start, end: value.end },
            ...(made.template.length ? { template: made.template } : { special: special ?? [] }), ns, line: from.line, start: from.start, end,
          });
          continue;
        }
      }
      for (const v of decl.vars) v.name = owner ? `${owner}::${v.name}` : ns ? `${ns}::${v.name}` : v.name;
      items.push({ ...decl, isInline, isStatic, ns });
      continue;
    }
    const bracket = next();
    const before = space;
    space = owner || ns;
    const params = parseParams(bracket);
    const template = freeTypes(params, made?.template);
    const fn: FunctionDecl = {
      k: 'function', type, name: owner ? last.text : full, owner: owner || undefined, what: owner ? what : undefined, outside: outside && !owner ? true : undefined,
      isInline, isStatic, isConstexpr: type.isFixed, params, requires: made?.requires, ...node(from),
      ...(made && !made.template.length && !owner ? { special: special ?? [] } : { template, special }),
    };
    if (template && !owner) {
      makers.add(full);
      makers.add(last.text);
    }
    parseTail(fn, last);
    space = before;
    leave();
    items.push({ ...fn, ns: owner ? space : ns, start: from.start, end: prev().end });
  }
  if (open.length) expect('}', open[open.length - 1].at);

  return { source, file: unit.file, includes, defines: unit.defines, usingStd, stdNames, items, isLibrary, known: { types, makers } };
}
