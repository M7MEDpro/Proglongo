import { meaningOf } from './explain.ts';
import { t, type Text } from './text.ts';

/*
 * What one whole line does, in plain words. It works on the text alone, so it also has an answer
 * while the learner is still typing and the program cannot be parsed yet.
 */

/** Words that go in the middle of a sentence. */
const join = (en: string[], ar: string[]): Text => t(en.filter(Boolean).join(' '), ar.filter(Boolean).join(' '));
const code = (s: string) => {
  const one = s.trim().replace(/\s+/g, ' ').replace(/`/g, "'");
  return `\`${one.length > 60 ? `${one.slice(0, 58)}…` : one}\``;
};
const a = (s: string) => `${/^[aeiou]/i.test(s.trim()) ? 'an' : 'a'} ${code(s)}`;
const lower = (s: string) => s.replace(/^[A-Z](?=[a-z ])/, (c) => c.toLowerCase());

/** The code with everything inside quotes and comments blanked out, at the same length. */
function bare(source: string): string {
  return source.replace(/\/\/.*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])'|'\\?[^'\n]?'/g, (m) =>
    m[0] === '/' ? m.replace(/[^\n]/g, ' ') : m[0] + m.slice(1, -1).replace(/[^\n]/g, '_') + (m.length > 1 ? m[m.length - 1] : ''));
}

/** Cuts at a separator, but not inside brackets, quotes or `< >` of a type. */
function cut(s: string, by: string, plain = bare(s)): string[] {
  const out: string[] = [];
  let depth = 0, from = 0;
  for (let i = 0; i < s.length; i++) {
    const c = plain[i];
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (by === ',' && c === '<' && /[\w]$/.test(plain.slice(0, i)) && /^<[\w:<>,*&\s[\]()]*>/.test(plain.slice(i))) depth++;
    else if (by === ',' && c === '>' && depth > 0 && /<[^<>()]*$/.test(plain.slice(from, i))) depth--;
    if (depth === 0 && plain.startsWith(by, i) && !(by === '=' && (/[=!<>+\-*/%&|^]/.test(plain[i - 1] ?? '') || plain[i + 1] === '='))) {
      out.push(s.slice(from, i).trim());
      from = i + by.length;
      i = from - 1;
    }
  }
  out.push(s.slice(from).trim());
  return out;
}

/** The end of the bracket that opens at `at`, or -1. */
function closing(plain: string, at: number): number {
  let depth = 0;
  for (let i = at; i < plain.length; i++) {
    if ('([{'.includes(plain[i])) depth++;
    else if (')]}'.includes(plain[i]) && --depth === 0) return i;
  }
  return -1;
}

type Noun = { one: Text; many: Text };
const noun = (en: string, ar: string, ens: string, ars: string): Noun => ({ one: t(en, ar), many: t(ens, ars) });
const WHOLE = noun('a whole number', 'رقم صحيح', 'whole numbers', 'أرقام صحيحة');
const BROKEN = noun('a number with decimals', 'رقم بكسور', 'numbers with decimals', 'أرقام بكسور');

/** `std::vector<int>` as "a list of whole numbers". */
function kind(type: string): Noun {
  const s = type.replace(/\b(const|constexpr|static|inline|mutable|volatile|typename)\b/g, '').replace(/\s+/g, ' ').trim();
  if (/&&$/.test(s)) return noun(`something that may be taken over: ${code(s)}`, `حاجة مسموح ناخد اللي جواها: ${code(s)}`, `${code(s)} items`, `عناصر ${code(s)}`);
  if (/&$/.test(s)) return kind(s.slice(0, -1));
  if (/\*$/.test(s)) {
    const to = s.replace(/\s*\*$/, '');
    return noun(`a pointer (the address of ${a(to)})`, `‏pointer (عنوان ${code(to)})`, `pointers to ${code(to)}`, `‏pointers على ${code(to)}`);
  }
  if (/^(unsigned |signed )?(int|long|short|long long|unsigned|long long int|(std::)?(size_t|u?int\d+_t|streamsize))$/.test(s)) return WHOLE;
  if (/^(double|float|long double)$/.test(s)) return BROKEN;
  if (s === 'char') return noun('one character', 'حرف واحد', 'characters', 'حروف');
  if (s === 'bool') return noun('a yes-or-no value', 'قيمة آه أو لأ', 'yes-or-no values', 'قيم آه أو لأ');
  if (/^(std::)?string$/.test(s)) return noun('a text', 'نص', 'texts', 'نصوص');
  if (/^(std::)?string_view$/.test(s)) return noun('a look at a text, without copying it', 'بصة على نص من غير نسخ', 'looks at texts', 'بصات على نصوص');
  const [, box, inside] = s.match(/^(?:std::)?(\w+)<(.*)>$/) ?? [];
  if (box) {
    const [first, b] = cut(inside, ',');
    const x = kind(first);
    switch (box) {
      case 'vector': return noun(`a list of ${x.many.en}`, `قايمة ${x.many.ar}`, `lists of ${x.many.en}`, `قوايم ${x.many.ar}`);
      case 'array': return noun(`a row of ${b ?? ''} ${x.many.en}`, `صف فيه ${b ?? ''} ${x.many.ar}`, `rows of ${x.many.en}`, `صفوف ${x.many.ar}`);
      case 'list': case 'deque': return noun(`a ${code(box)} of ${x.many.en}`, `‏${code(box)} فيها ${x.many.ar}`, code(s), code(s));
      case 'span': return noun(`a look at a row of ${x.many.en}`, `بصة على صف ${x.many.ar}`, code(s), code(s));
      case 'map': case 'unordered_map': return noun(`a dictionary: from ${x.one.en} to ${b ? kind(b).one.en : 'a value'}`, `قاموس: من ${x.one.ar} لـ ${b ? kind(b).one.ar : 'قيمة'}`, 'dictionaries', 'قواميس');
      case 'set': case 'unordered_set': return noun(`a set of ${x.many.en}, each one only once`, `مجموعة ${x.many.ar} من غير تكرار`, 'sets', 'مجموعات');
      case 'unique_ptr': return noun(`the only owner of ${code(first)}`, `المالك الوحيد لـ ${code(first)}`, `owners of ${code(first)}`, `ملّاك ${code(first)}`);
      case 'shared_ptr': return noun(`one of the owners of ${code(first)}`, `واحد من ملّاك ${code(first)}`, `shared owners of ${code(first)}`, `ملّاك مشتركين في ${code(first)}`);
      case 'optional': return noun(`maybe ${x.one.en}, maybe nothing`, `يمكن ${x.one.ar}، ويمكن مفيش`, code(s), code(s));
      case 'variant': return noun(`one of these: ${cut(inside, ',').map(code).join(', ')}`, `واحد من دول: ${cut(inside, ',').map(code).join('، ')}`, code(s), code(s));
      case 'pair': return noun(`a pair: ${x.one.en} and ${b ? kind(b).one.en : 'one more'}`, `اتنين مع بعض: ${x.one.ar} و${b ? kind(b).one.ar : 'واحد كمان'}`, 'pairs', 'أزواج');
      case 'function': return noun('something you can call like a function', 'حاجة تتنادى زي الدالة', 'callable things', 'حاجات تتنادى');
      case 'atomic': return noun(`${x.one.en} that several threads may change`, `${x.one.ar} كذا thread يغيّروه بأمان`, code(s), code(s));
      case 'future': return noun(`a ticket for ${x.one.en} that comes later`, `تذكرة بـ ${x.one.ar} هييجي بعدين`, 'tickets', 'تذاكر');
      case 'stack': return noun(`a pile of ${x.many.en}`, `كومة ${x.many.ar}`, code(s), code(s));
      case 'queue': case 'priority_queue': return noun(`a queue of ${x.many.en}`, `طابور ${x.many.ar}`, code(s), code(s));
    }
  }
  return noun(a(s), code(s), `${code(s)} items`, `عناصر ${code(s)}`);
}

const SIGNS: [string, Text][] = [
  ['==', t('is equal to', 'بيساوي')], ['!=', t('is not equal to', 'مش بيساوي')],
  ['>=', t('is at least', 'على الأقل')], ['<=', t('is at most', 'بالكتير')],
  ['>', t('is bigger than', 'أكبر من')], ['<', t('is smaller than', 'أصغر من')],
];

/** `x > 5 && y` as "`x` is bigger than `5`, and `y`". */
function condition(s: string): Text {
  const test = s.trim();
  for (const [sign, en, ar] of [['||', ', or ', '، أو '], ['&&', ', and ', '، و']] as const) {
    const parts = cut(test, sign);
    if (parts.length > 1 && parts.length <= 3) {
      const all = parts.map(condition);
      return t(all.map((x) => x.en).join(en), all.map((x) => x.ar).join(ar));
    }
    if (parts.length > 3) return t(`${code(test)} is true`, `${code(test)} صح`);
  }
  if (/std::cin|\bgetline\b/.test(test) && !/^!/.test(test)) return t('reading worked', 'القراية نجحت');
  const empty = test.match(/^(!?)\s*([\w.>\-[\]]+?)\.empty\(\)$/);
  if (empty) return empty[1] ? t(`${code(empty[2])} is not empty`, `${code(empty[2])} مش فاضية`) : t(`${code(empty[2])} is empty`, `${code(empty[2])} فاضية`);
  const half = test.match(/^(.+?)\s*%\s*(\w+)\s*([=!]=)\s*0$/);
  if (half && !/[()]/.test(half[1])) {
    return half[3] === '=='
      ? t(`${code(half[1])} can be divided by ${code(half[2])}`, `${code(half[1])} بيقبل القسمة على ${code(half[2])}`)
      : t(`${code(half[1])} cannot be divided by ${code(half[2])}`, `${code(half[1])} مش بيقبل القسمة على ${code(half[2])}`);
  }
  const plain = bare(test).replace(/\b[A-Za-z_]\w*<[\w:,\s*&<>]+>(?=\s*(?:\(|::|\{|\)|$))/g, (m) => '_'.repeat(m.length));
  for (const [sign, says] of SIGNS) {
    const parts = cut(test, sign, plain);
    if (parts.length === 2 && parts[0] && parts[1] && !/<<|>>|->$/.test(plain) && !/^[=]/.test(parts[1]) && !/[<>-]$/.test(parts[0]) && !/<=>/.test(plain)) {
      return t(`${code(parts[0])} ${says.en} ${code(parts[1])}`, `${code(parts[0])} ${says.ar} ${code(parts[1])}`);
    }
  }
  if (test === 'true') return t('always', 'دايمًا');
  if (/^!/.test(test) && !/[&|]/.test(plain)) return t(`${code(test.slice(1))} is not true`, `${code(test.slice(1))} مش صح`);
  return t(`${code(test)} is true`, `${code(test)} صح`);
}

const HEADERS: Record<string, Text> = {
  iostream: t('printing and reading: `std::cout`, `std::cin`', 'الطباعة والقراية: `std::cout` و`std::cin`'), string: t('texts: `std::string`', 'النصوص: `std::string`'),
  vector: t('lists that grow: `std::vector`', 'القوايم اللي بتكبر: `std::vector`'), array: t('rows of a fixed size: `std::array`', 'الصفوف الثابتة: `std::array`'),
  algorithm: t('ready-made tools like `std::sort`', 'أدوات جاهزة زي `std::sort`'), numeric: t('sums and number rows: `std::accumulate`, `std::iota`', 'الجمع وصفوف الأرقام: `std::accumulate` و`std::iota`'),
  iomanip: t('how output looks: `std::setw`, `std::setprecision`', 'شكل المطبوع: `std::setw` و`std::setprecision`'), cmath: t('maths: roots, powers, rounding', 'الرياضيات: جذور وأسس وتقريب'),
  map: t('dictionaries: `std::map`', 'القواميس: `std::map`'), unordered_map: t('fast dictionaries: `std::unordered_map`', 'القواميس السريعة: `std::unordered_map`'),
  set: t('sets without doubles: `std::set`', 'المجموعات من غير تكرار: `std::set`'), unordered_set: t('fast sets: `std::unordered_set`', 'المجموعات السريعة: `std::unordered_set`'),
  memory: t('pointers that clean up: `std::unique_ptr`, `std::shared_ptr`', 'الـ pointers اللي بتنضّف وراها: `std::unique_ptr` و`std::shared_ptr`'), utility: t('`std::move`, `std::swap` and `std::pair`', '`std::move` و`std::swap` و`std::pair`'),
  random: t('random numbers', 'الأرقام العشوائية'), cassert: t('checks: `assert`', 'الفحص: `assert`'), cctype: t('questions about characters: letter? digit?', 'أسئلة عن الحروف: حرف؟ رقم؟'),
  fstream: t('files: reading and writing', 'الملفات: قراية وكتابة'), sstream: t('texts that work like the screen or the keyboard', 'نصوص بتشتغل زي الشاشة أو الكيبورد'),
  stdexcept: t('ready-made errors like `std::runtime_error`', 'أخطاء جاهزة زي `std::runtime_error`'), functional: t('`std::function` and `std::ref`', '`std::function` و`std::ref`'),
  optional: t('maybe a value: `std::optional`', 'يمكن فيه قيمة: `std::optional`'), variant: t('one of several types: `std::variant`', 'واحد من كذا نوع: `std::variant`'),
  thread: t('work at the same time: `std::thread`', 'شغل في نفس الوقت: `std::thread`'), mutex: t('locks: `std::mutex`', 'الأقفال: `std::mutex`'), atomic: t('values several threads may change: `std::atomic`', 'قيم كذا thread يغيّروها: `std::atomic`'),
  future: t('results that come later: `std::async`', 'نتايج بتيجي بعدين: `std::async`'), condition_variable: t('waiting for a signal', 'استنى لحد ما الجرس يرن'), chrono: t('time and dates', 'الوقت والتواريخ'),
  format: t('finished texts: `std::format`', 'نصوص متنسقة: `std::format`'), print: t('printing with `std::print`', 'الطباعة بـ `std::print`'), ranges: t('pipelines: `std::views`', 'المواسير: `std::views`'), span: t('looks at rows: `std::span`', 'بصات على صفوف: `std::span`'),
  string_view: t('looks at texts: `std::string_view`', 'بصات على نصوص: `std::string_view`'), limits: t('the largest and smallest numbers', 'أكبر وأصغر الأرقام'), bitset: t('numbers as rows of 0 and 1', 'الأرقام كصفوف 0 و1'), bit: t('ready-made bit tools', 'أدوات bits جاهزة'),
  concepts: t('ready-made rules for types', 'شروط جاهزة للأنواع'), type_traits: t('questions about types', 'أسئلة عن الأنواع'), compare: t('the `<=>` operator', 'علامة `<=>`'), tuple: t('several values in one: `std::tuple`', 'كذا قيمة في واحدة: `std::tuple`'),
  stack: t('piles: `std::stack`', 'الكومة: `std::stack`'), queue: t('queues: `std::queue`', 'الطابور: `std::queue`'), deque: t('lists that grow on both ends', 'قوايم بتكبر من الناحيتين'), list: t('chained lists: `std::list`', 'القوايم المتسلسلة: `std::list`'),
  filesystem: t('folders and paths', 'الفولدرات والمسارات'), cstdint: t('numbers with a fixed size, like `std::uint8_t`', 'أرقام بحجم ثابت زي `std::uint8_t`'), iterator: t('tools for walking through lists', 'أدوات للمشي في القوايم'), exception: t('the parent of all errors', 'أبو كل الأخطاء'), generator: t('values made one by one: `std::generator`', 'قيم بتتعمل واحدة واحدة: `std::generator`'),
  coroutine: t('functions that can pause', 'دوال بتعرف تقف وتكمّل'), expected: t('a value or an error: `std::expected`', 'قيمة أو غلطة: `std::expected`'), ratio: t('fractions for units of time', 'كسور لوحدات الوقت'), cstring: t('tools for old C texts', 'أدوات نصوص C القديمة'), cstdlib: t('general tools from C', 'أدوات عامة من C'), new: t('how `new` works', 'الـ `new` بتشتغل إزاي'), typeinfo: t('the names of types', 'أسامي الأنواع'), initializer_list: t('lists in `{ }`', 'القوايم اللي بين `{ }`'), system_error: t('errors from the computer', 'أخطاء من الجهاز'), ctime: t('the old clock from C', 'الساعة القديمة من C'), cstdio: t('printing the C way', 'الطباعة بطريقة C'), climits: t('the limits of numbers', 'حدود الأرقام'),
};

/** Methods the program writes itself: those do whatever the learner made them do. */
let own = new Set<string>();
let ownOf = '';

/** What `list.push_back(x)` and friends do. `o` is the thing before the dot, `a` what is in the brackets. */
const METHODS: Record<string, (o: string, a: string[]) => Text> = {
  push_back: (o, a) => t(`Adds ${a[0]} at the end of ${o}.`, `بتزوّد ${a[0]} في آخر ${o}.`),
  emplace_back: (o, a) => t(`Makes a new item right at the end of ${o}${a.length ? ` from ${a.join(', ')}` : ''}.`, `بتعمل عنصر جديد في آخر ${o} على طول${a.length ? ` من ${a.join('، ')}` : ''}.`),
  push_front: (o, a) => t(`Adds ${a[0]} at the front of ${o}.`, `بتزوّد ${a[0]} في أول ${o}.`),
  pop_front: (o) => t(`Removes the first item of ${o}.`, `بتشيل أول عنصر من ${o}.`),
  pop_back: (o) => t(`Removes the last item of ${o}.`, `بتشيل آخر عنصر من ${o}.`),
  push: (o, a) => t(`Puts ${a[0]} into ${o}.`, `بتحط ${a[0]} في ${o}.`),
  pop: (o) => t(`Takes the next one out of ${o} and throws it away.`, `بتشيل اللي عليه الدور من ${o}.`),
  insert: (o, a) => t(`Puts ${a[a.length - 1]} into ${o}${a.length > 1 ? `, at ${a[0]}` : ''}.`, `بتحط ${a[a.length - 1]} في ${o}${a.length > 1 ? ` عند ${a[0]}` : ''}.`),
  erase: (o, a) => t(`Removes ${a.join(' to ')} from ${o}.`, `بتشيل ${a.join(' لحد ')} من ${o}.`),
  clear: (o) => t(`Empties ${o}.`, `بتفضّي ${o}.`),
  resize: (o, a) => t(`Makes ${o} exactly ${a[0]} items long.`, `بتخلي ${o} طولها ${a[0]} بالظبط.`),
  reserve: (o, a) => t(`Makes room in ${o} for ${a[0]} items, without adding any.`, `بتحجز مكان في ${o} لـ ${a[0]} عنصر، من غير ما تزوّد حاجة.`),
  fill: (o, a) => t(`Puts ${a[0]} in every place of ${o}.`, `بتحط ${a[0]} في كل مكان في ${o}.`),
  append: (o, a) => t(`Sticks ${a[0]} onto the end of ${o}.`, `بتلزق ${a[0]} في آخر ${o}.`),
  reset: (o, a) => t(`Lets go of what ${o} holds${a[0] ? ` and takes ${a[0]} instead` : ''}.`, `بتسيب اللي ${o} ماسكه${a[0] ? ` وتمسك ${a[0]} بداله` : ''}.`),
  swap: (o, a) => t(`Swaps ${o} and ${a[0]}.`, `بتبدّل ${o} و${a[0]} ببعض.`),
  join: (o) => t(`Waits until the thread ${o} is done.`, `بتستنى الـ thread ‏${o} لحد ما يخلص.`),
  detach: (o) => t(`Lets the thread ${o} run on alone.`, `بتسيب الـ thread ‏${o} يكمّل لوحده.`),
  lock: (o) => t(`Takes the key ${o}. If somebody else has it, waits.`, `بتاخد المفتاح ${o}. ولو مع حد تاني تستنى.`),
  unlock: (o) => t(`Gives the key ${o} back.`, `بترجّع المفتاح ${o}.`),
  notify_one: (o) => t(`Rings the bell ${o}: wakes one thread that is waiting.`, `بترن الجرس ${o}: بتصحّي thread واحد مستني.`),
  notify_all: (o) => t(`Rings the bell ${o}: wakes everybody who is waiting.`, `بترن الجرس ${o}: بتصحّي كل المستنيين.`),
  wait: (o, a) => t(`Sleeps until ${o} rings${a[1] ? ' and the condition is true' : ''}.`, `بينام لحد ما ${o} يرن${a[1] ? ' والشرط يبقى صح' : ''}.`),
  open: (o, a) => t(`Opens the file ${a[0]} with ${o}.`, `بتفتح الملف ${a[0]} بـ ${o}.`),
  close: (o) => t(`Closes ${o}.`, `بتقفل ${o}.`),
  ignore: (o) => t(`Throws away what is still waiting in ${o}.`, `بترمي اللي لسه مستني في ${o}.`),
  set_value: (o, a) => t(`Hands ${a[0]} over to whoever holds the ticket of ${o}.`, `بتسلّم ${a[0]} للي معاه التذكرة بتاعة ${o}.`),
  remove_prefix: (o, a) => t(`Cuts ${a[0]} characters off the front of ${o}.`, `بتقص ${a[0]} حرف من أول ${o}.`),
  remove_suffix: (o, a) => t(`Cuts ${a[0]} characters off the end of ${o}.`, `بتقص ${a[0]} حرف من آخر ${o}.`),
};

/** `v.begin(), v.end()` is just `v`. */
const rowOf = (a: string[]) => a[0]?.replace(/\.c?r?begin\(\)$/, '').replace(/^std::r?begin\((\w+)\)$/, '$1') ?? '';
const RULE = t(', by your own rule', '، بالقاعدة بتاعتك');
const ruled = (yes: unknown): Text => (yes ? RULE : t('', ''));
const FUNCTIONS: Record<string, (a: string[]) => Text> = {
  sort: (a) => t(`Sorts ${code(rowOf(a))}${ruled(a[2] ?? (a[1] && !/end\(\)/.test(a[1]) ? a[1] : 0)).en || ', small to big'}.`, `بترتّب ${code(rowOf(a))}${ruled(a[2] ?? (a[1] && !/end\(\)/.test(a[1]) ? a[1] : 0)).ar || ' من الصغير للكبير'}.`),
  stable_sort: (a) => t(`Sorts ${code(rowOf(a))} and leaves equal ones in their order.`, `بترتّب ${code(rowOf(a))} وتسيب المتساويين بترتيبهم.`),
  reverse: (a) => t(`Turns ${code(rowOf(a))} around: the last becomes the first.`, `بتقلب ${code(rowOf(a))}: الأخير يبقى الأول.`),
  shuffle: (a) => t(`Mixes up the order of ${code(rowOf(a))}.`, `بتلخبط ترتيب ${code(rowOf(a))}.`),
  swap: (a) => t(`Swaps ${code(a[0] ?? '')} and ${code(a[1] ?? '')}: each gets the value of the other.`, `بتبدّل ${code(a[0] ?? '')} و${code(a[1] ?? '')}: كل واحد ياخد قيمة التاني.`),
  getline: (a) => (/cin/.test(a[0] ?? '')
    ? t(`Reads a whole line from the keyboard into ${code(a[1] ?? '')}, spaces included.`, `بتقرا سطر كامل من الكيبورد وتحطه في ${code(a[1] ?? '')}، بالمسافات.`)
    : t(`Reads the next line of ${code(a[0] ?? '')} into ${code(a[1] ?? '')}.`, `بتقرا السطر اللي عليه الدور من ${code(a[0] ?? '')} وتحطه في ${code(a[1] ?? '')}.`)),
  fill: (a) => t(`Puts ${code(a[a.length - 1] ?? '')} everywhere in ${code(rowOf(a))}.`, `بتحط ${code(a[a.length - 1] ?? '')} في كل ${code(rowOf(a))}.`),
  iota: (a) => t(`Fills ${code(rowOf(a))} with ${code(a[2] ?? '0')}, and then one more each time.`, `بتملا ${code(rowOf(a))} من ${code(a[2] ?? '0')}، وكل مرة واحد زيادة.`),
  assert: (a) => t(`Makes sure that ${condition(a.join(', ')).en}. If not, the program stops here.`, `بتتأكد إن ${condition(a.join(', ')).ar}. ولو لأ البرنامج بيقف هنا.`),
  sleep_for: (a) => t(`This thread sleeps for ${code(a[0] ?? '')}.`, `الـ thread ده بينام ${code(a[0] ?? '')}.`),
  srand: () => t('Sets where the random numbers start.', 'بتحدد الأرقام العشوائية تبدأ منين.'),
};

/** What a value is, when more can be said than just showing it. */
function value(s: string): Text {
  const v = s.trim();
  const same = t(code(v), code(v));
  const made = v.match(/^std::make_(unique|shared)<(.+?)>\((.*)\)$/s);
  if (made) return t(`a new ${code(made[2])}${made[3] ? ` made from ${code(made[3])}` : ''}`, `‏${code(made[2])} جديد${made[3] ? ` من ${code(made[3])}` : ''}`);
  const fresh = v.match(/^new\s+([\w:<>, ]+?)\s*(\[.*\]|[({].*)?$/s);
  if (fresh) return t(`the address of a new ${code(fresh[1] + (fresh[2]?.startsWith('[') ? fresh[2] : ''))} on the heap`, `عنوان ${code(fresh[1] + (fresh[2]?.startsWith('[') ? fresh[2] : ''))} جديد على الـ heap`);
  const moved = v.match(/^std::move\((.+)\)$/);
  if (moved) return t(`everything that was inside ${code(moved[1])} (it is empty afterwards)`, `كل اللي كان جوه ${code(moved[1])} (وبعدها بيفضى)`);
  if (/^\[[^\]]*\]\s*(<[^>]*>)?\s*[({]/.test(v)) return t('a small function without a name (a lambda)', 'دالة صغيرة من غير اسم (‏lambda)');
  const nth = v.match(/^std::get<(\d+)>\((.+)\)$/);
  if (nth) return t(`value number ${nth[1]} of ${code(nth[2])} (counting from 0)`, `القيمة رقم ${nth[1]} في ${code(nth[2])} (والعد من 0)`);
  const cast = v.match(/^static_cast<([^<>]+)>\((.+)\)$/s);
  if (cast) return t(`${code(cast[2])}, turned into ${code(cast[1])}`, `${code(cast[2])} بعد ما بقت ${code(cast[1])}`);
  const address = v.match(/^&(\w[\w.[\]]*)$/);
  if (address) return t(`the address of ${code(address[1])}`, `عنوان ${code(address[1])}`);
  const choose = cut(v, '?');
  if (choose.length === 2 && !bare(v).includes('std::cout')) {
    const [yes, no] = [cut(choose[1], ' : ')[0], cut(choose[1], ' : ').slice(1).join(' : ')];
    if (no) { const c = condition(choose[0].replace(/^\((.*)\)$/s, '$1')); return t(`${code(yes)} if ${c.en}, otherwise ${code(no)}`, `${code(yes)} لو ${c.ar}، وغير كده ${code(no)}`); }
  }
  const call = v.match(/^((?:\w+::)*\w+(?:\[\w+\])?(?:(?:\.|->)\w+)*)(?:<[^()]*>)?\((.*)\)$/s);
  if (call && closing(bare(v), v.indexOf('(')) === v.length - 1 && !/^(int|double|char|bool|T|std::string|std::vector.*)$/.test(call[1]) && !/^[A-Z]/.test(call[1])) return t(`what ${code(v)} gives back`, `اللي ${code(v)} بترجّعه`);
  if (/[+\-*/%]/.test(bare(v).replace(/^-|->/g, '')) && !/[{}"]/.test(v)) return t(`the result of ${code(v)}`, `ناتج ${code(v)}`);
  return same;
}

/** Everything after `<<`, as a sentence. */
function printed(parts: string[], onto: Text): Text {
  const shows: Text[] = [];
  let ends = false, looks = false;
  for (const p of parts.map((x) => x.trim()).filter(Boolean)) {
    if (/^(std::)?endl$|^"\\n"$|^'\\n'$/.test(p)) { ends = true; shows.push(t('a new line', 'سطر جديد')); continue; }
    if (/^std::(fixed|setprecision|setw|left|right|setfill|boolalpha|noboolalpha|hex|dec|oct|uppercase|showpos|scientific|defaultfloat|quoted|flush|ws)\b/.test(p) && !/^std::quoted/.test(p)) { looks = true; continue; }
    shows.push(value(p));
  }
  const last = ends && /new line/.test(shows[shows.length - 1]?.en ?? '');
  if (last) shows.pop();
  const more = shows.length > 5;
  const list = more ? [...shows.slice(0, 4), t(`${shows.length - 4} more things`, `${shows.length - 4} حاجات كمان`)] : shows;
  const en = list.map((x) => x.en).join(', then '), ar = list.map((x) => x.ar).join('، وبعدها ');
  if (!list.length) return last ? t(`Goes to a new line${onto.en}.`, `بتنزل سطر جديد${onto.ar}.`) : t(`Sets how the next values look${onto.en}.`, `بتظبط شكل القيم اللي جاية${onto.ar}.`);
  return t(`Prints ${en}${onto.en}${last ? ', and goes to a new line' : ''}.${looks ? ' The rest sets how it looks.' : ''}`, `بتطبع ${ar}${onto.ar}${last ? '، وتنزل سطر جديد' : ''}.${looks ? ' والباقي بيظبط الشكل.' : ''}`);
}

const NOT_TYPES = /^(return|delete|throw|else|new|case|goto|using|typename|co_yield|co_return|co_await|if|for|while|do|switch|not|break|continue|public|private|protected|import|export|module|default|template|operator|namespace|requires|sizeof)$/;
const WORD = String.raw`(?:unsigned|signed|long|short|int|double|float|char|bool|void|auto)`;
const BEFORE = String.raw`(?:(?:static|inline|constexpr|consteval|constinit|const|mutable|virtual|explicit|friend|extern|volatile|typename|\[\[\w+\]\])\s+)*`;
const TYPE = String.raw`(?:${WORD}(?:\s+${WORD})*|(?:::)?[A-Za-z_]\w*(?:::[A-Za-z_]\w*)*(?:<(?:[^<>;]|<(?:[^<>;]|<[^<>;]*>)*>)*>)?(?:::\w+)*)(?:\s+const)?`;
const DECLARED = new RegExp(String.raw`^(${BEFORE})(${TYPE})(\s*(?:\*(?:\s*const)?|&&?|\.\.\.)[\s*&]*|\s+)((?:\w+::)*operator\s*(?:\(\)|\[\]|[^\s(\w]+|\w[\w ]*)|(?:\w+::)*~?[A-Za-z_]\w*(?:<[^()]*?>)?(?:::~?\w+)*)\s*(?=$|[=({;,:[])`);

interface Block { head: string; line: number; kind: 'class' | 'enum' | 'space' | 'function' | 'flow' | 'values'; name: string }

const typeName = (head: string) => head.replace(/alignas\([^)]*\)/, '').match(/\b(?:struct|class|enum(?:\s+(?:class|struct))?|union)\s+(\w+)/)?.[1] ?? '';

/** The blocks that are open where `line` (from 0) starts, from the outside in. */
function blocksAt(plain: string, source: string, end: number): Block[] {
  const open: Block[] = [];
  let from = 0, round = 0;
  for (let i = 0; i < end; i++) {
    const c = plain[i];
    if (c === '(') round++;
    else if (c === ')') round = Math.max(0, round - 1);
    else if (c === ';' && !round) from = i + 1;
    else if (c === '{') {
      const head = source.slice(from, i).replace(/^\s*#.*$/gm, '').replace(/\/\/.*/g, '').trim().replace(/^(?:public|private|protected)\s*:\s*/, '');
      const text = head.replace(/^template\s*<[^{]*?>\s*(?=struct|class)/, '');
      const kind: Block['kind'] = /^(?:\w+\s+)*enum\b/.test(text) ? 'enum'
        : /^(?:typedef\s+)?(?:struct|class|union)\b/.test(text) && !/\)\s*(const)?$/.test(text) ? 'class'
        : /^(?:inline\s+)?namespace\b/.test(text) ? 'space'
        : /^(?:if|else|for|while|do|switch|try|catch|case|default)\b|^$/.test(text) && !round ? 'flow'
        : /\]\s*(?:\(.*\))?\s*(?:mutable)?\s*(?:->\s*[\w:<>]+\s*)?$/s.test(text) && text.includes('[') ? 'function'
        : /\)\s*(?:(?:const|noexcept|override|final|&&?)\s*)*(?:->\s*[\w:<>*&, ]+|:(?!:)[^]*)?$/.test(text) && !/=[^=]*$/.test(text.replace(/operator\s*[^\s(]+/, '').replace(/\(.*\)/s, '')) ? (/:[^]*[\w>]$/.test(text.slice(text.lastIndexOf(')') + 1)) && !/->/.test(text) ? 'values' : 'function')
        : /^\w+\s*$/.test(text) && !text ? 'flow' : 'values';
      open.push({ head, line: source.slice(0, i).split('\n').length, kind, name: kind === 'class' || kind === 'enum' ? typeName(head) : '' });
      Object.assign(open[open.length - 1], { round, from });
      from = i + 1;
      round = 0;
    } else if (c === '}') {
      const was = open.pop() as (Block & { round: number; from: number }) | undefined;
      round = was?.round ?? 0;
      if (was?.kind === 'values') from = was.from;
      else if (!round) from = i + 1;
    }
  }
  return open;
}

function params(list: string): Text {
  const all = cut(list, ',').filter((x) => x && x !== 'void');
  if (!all.length) return t('It needs nothing', 'مش محتاجة حاجة');
  const each = all.map((x) => {
    const [first, given] = cut(x, '=');
    const row = first.match(/^(.*?)\s*(\w+)\s*\[[^\]]*\]/s);
    if (row) return t(`${code(row[2])} (a row of ${kind(row[1]).many.en})`, `${code(row[2])} (صف ${kind(row[1]).many.ar})`);
    const m = first.match(/^(.*?)([A-Za-z_]\w*)$/s);
    const [type, name] = m && m[1].trim() && !/::$/.test(m[1]) ? [m[1].trim(), m[2]] : [first, ''];
    const shared = /&$/.test(type) && !/&&$/.test(type);
    const k = kind(type).one;
    const extra = given ? t(` (${code(given)} if you leave it out)`, ` (‏${code(given)} لو ماكتبتهاش)`) : t('', '');
    if (!name) return t(`${k.en}${extra.en}`, `${k.ar}${extra.ar}`);
    if (/^(const\s+)?auto/.test(type)) return t(`${code(name)} (of any type)`, `${code(name)} (من أي نوع)`);
    if (shared && !/\bconst\b/.test(type)) return t(`${code(name)} (${k.en}, and it may change it)`, `${code(name)} (${k.ar}، وتقدر تغيّره)`);
    return t(`${code(name)} (${k.en})${extra.en}`, `${code(name)} (${k.ar})${extra.ar}`);
  });
  return t(`It takes ${each.map((x) => x.en).join(' and ')}`, `بتاخد ${each.map((x) => x.ar).join(' و')}`);
}

/** The first line of a function. */
function func(before: string, type: string, name: string, args: string, rest: string, inside: Block | undefined): Text {
  const takes = params(args);
  const own = name.includes('::') ? name.slice(0, name.lastIndexOf('::')).replace(/<.*>/, '') : inside?.kind === 'class' ? inside.name : '';
  const short = name.slice(name.lastIndexOf('::') + 2 - (name.includes('::') ? 0 : 1));
  const ends = rest.trim();
  const later = ends.startsWith(';');
  const of = own ? t(` of ${code(own)}`, ` بتاعة ${code(own)}`) : t('', '');
  if (/^=\s*delete/.test(ends)) return t(`Forbids ${code(`${short}(${args})`)}${of.en}: using it is an error.`, `بتمنع ${code(`${short}(${args})`)}${of.ar}: اللي يستخدمها يطلعله خطأ.`);
  if (short.startsWith('~')) return t(`The destructor of ${code(own || short.slice(1))}: runs by itself when the object disappears.`, `الـ destructor بتاع ${code(own || short.slice(1))}: بيشتغل لوحده لما الـ object يختفي.`);
  if (/^=\s*default/.test(ends)) return t(`Lets C++ write ${code(`${short}(${args})`)}${of.en} by itself.`, `بتسيب C++ تكتب ${code(`${short}(${args})`)}${of.ar} لوحدها.`);
  if (short === 'main') return t('The program starts here.', 'البرنامج بيبدأ من هنا.');
  if (own && short === own.replace(/.*::/, '')) return t(`The constructor of ${code(own)}: runs when a new one is made. ${takes.en}.`, `الـ constructor بتاع ${code(own)}: بيشتغل لما واحد جديد يتعمل. ${takes.ar}.`);
  const back = ends.match(/->\s*([\w:<>*&, ]+?)\s*(?:\{|;|$)/)?.[1] ?? type;
  const gives = /^\s*void\s*$/.test(back) ? t('gives nothing back', 'مابترجّعش حاجة')
    : /^auto|^decltype/.test(back) ? t('gives something back; C++ works out the type', 'بترجّع قيمة، و C++ بتعرف نوعها لوحدها') : t(`gives back ${kind(back).one.en}`, `بترجّع ${kind(back).one.ar}`);
  const sign = short.match(/^operator\s*(.+)$/)?.[1];
  const what = sign
    ? t(`Says what ${code(sign)} means for ${own ? code(own) : 'your type'}.`, `بتقول ${code(sign)} معناها إيه مع ${own ? code(own) : 'النوع بتاعك'}.`)
    : later
      ? t(`Announces the function ${code(short)}${of.en}: it is written somewhere else.`, `بتعلن عن الدالة ${code(short)}${of.ar}: وهي مكتوبة في مكان تاني.`)
      : t(`Makes the function ${code(short)}${of.en}.`, `بتعمل الدالة ${code(short)}${of.ar}.`);
  const notes: Text[] = [];
  if (/=\s*0/.test(ends)) return t(`Every child must write its own ${code(short)}. ${takes.en}, and ${gives.en}.`, `كل ابن لازم يكتب ${code(short)} بتاعته. ${takes.ar}، و${gives.ar}.`);
  if (/\boverride\b/.test(ends)) notes.push(t('Replaces the one of the parent.', 'بتبدّل بتاعة الأب.'));
  else if (/\bvirtual\b/.test(before)) notes.push(t('Children may replace it.', 'الولاد يقدروا يبدّلوها.'));
  if (/^\s*const\b/.test(ends) && own) notes.push(t('It promises not to change the object.', 'وبتوعد ماتغيّرش الـ object.'));
  if (/\bstatic\b/.test(before) && own) notes.push(t('It belongs to the class, not to one object.', 'وتبع الـ class نفسها مش object معين.'));
  if (/\bconst(expr|eval)\b/.test(before)) notes.push(t('It can run while the program is being built.', 'وتقدر تتحسب والبرنامج لسه بيتبني.'));
  return join([what.en, `${takes.en}, and ${gives.en}.`, ...notes.map((n) => n.en)], [what.ar, `${takes.ar}، و${gives.ar}.`, ...notes.map((n) => n.ar)]);
}

/** `int x = 5;` and its many cousins. */
function made(before: string, type: string, mark: string, name: string, rest: string, inside: Block | undefined): Text {
  const fixed = /\bconst(expr)?\b/.test(before) || /\bconst$/.test(type) ? t(' It never changes.', ' وقيمته مابتتغيرش.') : t('', '');
  const end = rest.replace(/;\s*$/, '').replace(/\s*=?\s*(?<!\)\s*)\{$/, '').trim();
  const member = inside?.kind === 'class';
  const size = end.match(/^\[([^\]]*)\]/);
  if (size) {
    const items = kind(type).many;
    const init = end.slice(size[0].length).replace(/^\s*=?\s*/, '');
    return t(`Makes a row of ${size[1] ? `${code(size[1])} ` : ''}${items.en} called ${code(name)}${init ? `, filled with ${code(init)}` : ''}.${fixed.en}`, `بتعمل صف ${items.ar}${size[1] ? ` من ${code(size[1])}` : ''} اسمه ${code(name)}${init ? `، ومليان بـ ${code(init)}` : ''}.${fixed.ar}`);
  }
  const init = end.startsWith('=') ? end.slice(1).trim() : /^[({]/.test(end) && closing(bare(end), 0) === end.length - 1 ? end.slice(1, -1).trim() : '';
  const more = cut(`${name}${rest.replace(/;\s*$/, '')}`, ',');
  if (more.length > 1 && !init.startsWith('[')) {
    const k = kind(`${type}${mark}`).many;
    return t(`Creates ${k.en}: ${more.map(code).join(', ')}.${fixed.en}`, `بتعمل ${k.ar}: ${more.map(code).join('، ')}.${fixed.ar}`);
  }
  if (/&\s*$/.test(mark) && !/&&/.test(mark)) {
    if (!init) return t(`${code(name)} is another name for ${kind(type).one.en} that lives elsewhere.`, `${code(name)} اسم تاني لـ ${kind(type).one.ar} عايش في مكان تاني.`);
    return t(`${code(name)} becomes another name for ${code(init)}, without a copy.${/const/.test(before) ? ' Only for looking, not for changing.' : ''}`, `${code(name)} بقت اسم تاني لـ ${code(init)}، من غير نسخ.${/const/.test(before) ? ' للفرجة بس، مش للتغيير.' : ''}`);
  }
  const k = kind(`${type}${mark}`).one;
  const auto = /^auto$/.test(type.trim()) || /^decltype/.test(type);
  if (/^std::(lock_guard|scoped_lock|unique_lock)\b/.test(type)) return t(`Locks ${code(init)} here, and opens it again by itself at the ${code('}')}.`, `بتقفل ${code(init)} هنا، وبتفتحه لوحدها عند ${code('}')}.`);
  if (/^std::j?thread$/.test(type)) return t(`Starts the thread ${code(name)}${init ? `. It runs ${value(cut(init, ',')[0]).en}${cut(init, ',').length > 1 ? ` with ${cut(init, ',').slice(1).map(code).join(', ')}` : ''}` : ''}.`, `بتبدأ thread اسمه ${code(name)}${init ? `. بيشغّل ${value(cut(init, ',')[0]).ar}${cut(init, ',').length > 1 ? ` ومعاه ${cut(init, ',').slice(1).map(code).join('، ')}` : ''}` : ''}.`);
  if (/^std::(o|i)fstream$/.test(type) && init) return /ofstream/.test(type) ? t(`Opens the file ${code(init)} for writing. Its name in here is ${code(name)}.`, `بتفتح الملف ${code(init)} للكتابة. واسمه هنا ${code(name)}.`) : t(`Opens the file ${code(init)} for reading. Its name in here is ${code(name)}.`, `بتفتح الملف ${code(init)} للقراية. واسمه هنا ${code(name)}.`);
  if (/^\[[^\]]*\]\s*(<[^>]*>)?\s*[({]/.test(init)) {
    const list = init.match(/^\[([^\]]*)\]\s*(?:<[^>]*>)?\s*(?:\(([^]*?)\)(?=\s*(?:\{|->|mutable|const|noexcept|$)))?/);
    const takes = params(list?.[2] ?? '');
    const grabs = list?.[1] ? t(` It may use ${/^[&=]$/.test(list[1]) ? 'the variables around it' : code(list[1])}.`, ` وتقدر تستخدم ${/^[&=]$/.test(list[1]) ? 'المتغيرات اللي حواليها' : code(list[1])}.`) : t('', '');
    return t(`Makes a small function and calls it ${code(name)}. ${takes.en}.${grabs.en}`, `بتعمل دالة صغيرة وتسميها ${code(name)}. ${takes.ar}.${grabs.ar}`);
  }
  if (member) {
    const shared = /\bstatic\b/.test(before);
    const who = shared ? t(`All ${code(inside!.name)} objects share one ${code(name)}`, `كل الـ ${code(inside!.name)} مشتركين في ${code(name)} واحدة`) : t(`Every ${code(inside!.name)} has its own ${code(name)}`, `كل ${code(inside!.name)} ليه ${code(name)} بتاعته`);
    const starts = init ? t(` It starts as ${code(init)}.`, ` وبتبدأ بـ ${code(init)}.`) : t('', '');
    return t(`${who.en}: ${auto ? 'C++ works out the type' : k.en}.${starts.en}${shared ? fixed.en : ''}`, `${who.ar}: ${auto ? '‏C++ بتعرف نوعها' : k.ar}.${starts.ar}${shared ? fixed.ar : ''}`);
  }
  const keep = /\bstatic\b/.test(before) && inside ? t(' It keeps its value between calls.', ' وبيحتفظ بقيمته بين النداءات.') : t('', '');
  if (auto && !init) return t(`Creates ${code(name)} without a value, so C++ cannot work out the type.`, `بتعمل ${code(name)} من غير قيمة، فـ C++ مش هتعرف نوعها.`);
  if (auto) return t(`Creates ${code(name)} and puts ${value(init).en} in it. C++ works out the type.${fixed.en}`, `بتعمل ${code(name)} وتحط فيه ${value(init).ar}. و C++ بتعرف النوع لوحدها.${fixed.ar}`);
  const list = init.startsWith('{') && closing(bare(init), 0) === init.length - 1 ? init.slice(1, -1).trim() : /^\{/.test(end) || end.startsWith('=') && init.startsWith('{') ? init : undefined;
  const basic = k === WHOLE.one || k === BROKEN.one || mark.includes('*') || /^(char|bool|std::string|string)$/.test(type.trim());
  const start = init === '' || list === ''
    ? /[{=]/.test(end) || !basic || /string/.test(type) ? (basic ? t(', empty for now', '، ولسه فاضي') : t('', '')) : t('. Nothing is in it yet', '. ولسه مفيهوش قيمة')
    : basic && list === undefined ? t(`, and puts ${value(init).en} in it`, `، وتحط فيه ${value(init).ar}`)
    : /^std::(vector|array|set|map|list|deque|unordered_\w+)\b/.test(type) && list ? t(`, with ${code(list)} in it`, `، وجواها ${code(list)}`)
    : t(`, made from ${value(list ?? init).en}`, `، من ${value(list ?? init).ar}`);
  return t(`Creates ${code(name)}: ${k.en}${start.en}.${fixed.en}${keep.en}`, `بتعمل ${code(name)}: ${k.ar}${start.ar}.${fixed.ar}${keep.ar}`);
}

/** One whole instruction, without what comes after it. */
function statement(s0: string, inside: Block | undefined, blocks: Block[]): Text | undefined {
  const s = s0.trim();
  const plain = bare(s);
  if (s === '{') return t('And a block opens.', 'وبيتفتح بلوك.');
  if (!s || s === ';') return t('An empty instruction: does nothing.', 'أمر فاضي: مابيعملش حاجة.');
  const word = s.match(/^[a-z_]\w*/)?.[0] ?? '';
  const inFunction = blocks.some((b) => b.kind === 'function');
  const body = () => { const at = plain.indexOf('('); const end = closing(plain, at); return at < 0 || end < 0 ? undefined : { head: s.slice(at + 1, end), rest: s.slice(end + 1).trim() }; };
  /** `if (…);` and `for (…);`: the `;` is the whole body. */
  const nothing = t(` But the ${code(';')} ends it right here, so nothing belongs to it.`, ` بس الـ ${code(';')} قفلتها هنا، فمفيش حاجة تبعها.`);
  /** What happens in every round, for a loop on one line. */
  const round = (rest: string): Text => {
    if (rest === ';') return nothing;
    const does = then(rest);
    return does.en ? t(` Each round: ${lower(does.en.trim())}`, ` وكل لفة:${does.ar}`) : does;
  };
  /** The instruction after `if (…)` on the same line. */
  const then = (rest: string): Text => {
    const one = rest.replace(/^\{\s*/, '').replace(/\s*\}\s*;?$/, '');
    if (!one || one === ';') return t('', '');
    const does = several(one, inside, blocks);
    return does ? t(` ${does.en}`, ` ${does.ar}`) : t('', '');
  };

  if (/^else\b/.test(s)) {
    const rest = s.slice(4).trim();
    if (/^if\b/.test(rest)) {
      const x = statement(rest, inside, blocks);
      if (!x) return undefined;
      return t(`Otherwise, ${lower(x.en)}`, `غير كده، ${x.ar}`);
    }
    return t(`Otherwise: runs when the ${code('if')} above was not true.${then(rest).en}`, `غير كده: بيشتغل لو الـ ${code('if')} اللي فوق مش صح.${then(rest).ar}`);
  }
  if (word === 'if') {
    const b = body();
    if (!b) return undefined;
    const now = /^if\s+constexpr/.test(s) ? t(' This is decided while building.', ' ودي بتتحدد وقت البناء.') : t('', '');
    const parts = cut(b.head, ';');
    const d = parts[parts.length - 1].match(DECLARED);
    const first = parts.length > 1 ? statement(`${parts[0]};`, undefined, blocks) : undefined;
    const c = d && cut(parts[parts.length - 1], '=').length > 1 && !/^(return)$/.test(d[2]) ? t(`${code(d[4])} got something from ${code(cut(parts[parts.length - 1], '=')[1])}`, `${code(d[4])} لقى حاجة في ${code(cut(parts[parts.length - 1], '=')[1])}`) : condition(parts[parts.length - 1]);
    if (b.rest === ';') return t(`Asks if ${c.en}.${nothing.en}`, `بتسأل: ${c.ar}؟${nothing.ar}`);
    const does = then(b.rest);
    const lead = first ? t(`${first.en} Then: `, `${first.ar} وبعدها: `) : t('', '');
    return does.en
      ? t(`${lead.en}If ${c.en}: ${lower(does.en.trim())}${now.en}`, `${lead.ar}لو ${c.ar}:${does.ar}${now.ar}`)
      : t(`${lead.en}If ${c.en}, the block runs. If not, it is skipped.${now.en}`, `${lead.ar}لو ${c.ar}، البلوك بيشتغل. ولو لأ، بيعدّيه.${now.ar}`);
  }
  if (word === 'while') {
    const b = body();
    if (!b) return undefined;
    const c = condition(b.head);
    if (inside === undefined && b.rest === ';') return t(`Goes around again as long as ${c.en}.`, `بتلف تاني طول ما ${c.ar}.`);
    return b.head.trim() === 'true'
      ? t(`Repeats forever, until a ${code('break')} or ${code('return')} stops it.${round(b.rest).en}`, `بتلف على طول، لحد ما ${code('break')} أو ${code('return')} توقفها.${round(b.rest).ar}`)
      : t(`Repeats as long as ${c.en}.${round(b.rest).en}`, `بتلف طول ما ${c.ar}.${round(b.rest).ar}`);
  }
  if (word === 'do') return t(`Runs the block once, and only then asks the ${code('while')} below whether to repeat.`, `بتشغّل البلوك مرة الأول، وبعدها تسأل الـ ${code('while')} اللي تحت تلف تاني ولا لأ.`);
  if (word === 'for') {
    const b = body();
    if (!b) return undefined;
    const does = round(b.rest);
    const parts = cut(b.head, ';');
    const each = cut(parts[parts.length - 1], ' : ').length > 1 ? cut(parts[parts.length - 1], ' : ') : cut(parts[parts.length - 1], ':');
    if (parts.length < 3 && each.length >= 2 && !/\?/.test(parts[parts.length - 1])) {
      const names = each[0].match(/\[(.+)\]\s*$/)?.[1];
      const name = names ? cut(names, ',').map(code).join(' and ') : code(each[0].match(/(\w+)\s*$/)?.[1] ?? each[0]);
      const over = each.slice(1).join(':');
      const how = /&/.test(each[0]) ? (/const/.test(each[0]) ? t('without a copy', 'من غير نسخ') : t('and may change it there', 'وتقدر تغيّره في مكانه')) : t('as a copy', 'كنسخة');
      return t(`Goes through ${code(over)} from the first item to the last. Each time the item is called ${name}, ${how.en}.${does.en}`, `بتمشي على ${code(over)} عنصر عنصر. وكل مرة العنصر اسمه ${name.replace(/ and /g, ' و')}، ${how.ar}.${does.ar}`);
    }
    const [init, test, step] = parts;
    if (!init && !test && !step) return t(`Repeats forever, until something stops it.${does.en}`, `بتلف على طول، لحد ما حاجة توقفها.${does.ar}`);
    const v = init?.match(/(\w+)\s*(?:=|\{)\s*([^,]+?)\}?$/);
    const s1 = v && !cut(init, ',')[1] ? t(`${code(v[1])} starts at ${code(v[2])}`, `${code(v[1])} بيبدأ من ${code(v[2])}`) : init ? t(`starts with ${code(init)}`, `بتبدأ بـ ${code(init)}`) : t('', '');
    const s2 = test ? t(`goes on as long as ${condition(test).en}`, `بتكمّل طول ما ${condition(test).ar}`) : t('has no end of its own', 'ملهاش نهاية لوحدها');
    const up = step?.match(/^(?:\+\+(\w+)|(\w+)\+\+)$/), down = step?.match(/^(?:--(\w+)|(\w+)--)$/);
    const s3 = up ? t(`adds 1 to ${code(up[1] ?? up[2])} after each round`, `وبعد كل لفة ${code(up[1] ?? up[2])} يزيد 1`) : down ? t(`takes 1 from ${code(down[1] ?? down[2])} after each round`, `وبعد كل لفة ${code(down[1] ?? down[2])} ينقص 1`) : step ? t(`does ${code(step)} after each round`, `وبعد كل لفة ${code(step)}`) : t('', '');
    return t(`Repeats: ${[s1.en, s2.en, s3.en].filter(Boolean).join(', ')}.${does.en}`, `بتلف: ${[s1.ar, s2.ar, s3.ar].filter(Boolean).join('، ')}.${does.ar}`);
  }
  if (word === 'switch') {
    const b = body();
    return b && t(`Looks at ${code(b.head)} and jumps to the ${code('case')} that fits.`, `بتبص على ${code(b.head)} وتنط للـ ${code('case')} المناسبة.`);
  }
  const chosen = s.match(/^case\s+(.+?)\s*:(?!:)\s*(.*)$/s) ?? s.match(/^(default)\s*:(?!:)\s*(.*)$/s);
  if (chosen) {
    const does = then(chosen[2]);
    return chosen[1] === 'default'
      ? t(`If no ${code('case')} fits, it lands here.${does.en}`, `لو مفيش ${code('case')} مناسبة، بتيجي هنا.${does.ar}`)
      : t(`If it is ${code(chosen[1])}:${does.en || ' starts here.'}`, `لو طلع ${code(chosen[1])}:${does.ar || ' ابدأ من هنا.'}`);
  }
  if (word === 'break') return inside?.head.startsWith('switch') || [...blocks].reverse().find((b) => /^(switch|for|while|do)\b/.test(b.head))?.head.startsWith('switch') ? t('Leaves the `switch`.', 'بتخرج من الـ `switch`.') : t('Leaves the loop right away.', 'بتخرج من الـ loop على طول.');
  if (word === 'continue') return t('Skips the rest of this round and starts the next one.', 'بتفوّت باقي اللفة دي وتبدأ اللي بعدها.');
  if (word === 'return') {
    const v = s.slice(6).replace(/;\s*$/, '').trim();
    if (!v) return t('Leaves the function here.', 'بتخرج من الدالة هنا.');
    const fn = [...blocks].reverse().find((b) => b.kind === 'function');
    if (fn && /\bmain\s*\(/.test(fn.head)) return v === '0' ? t('Ends the program. `0` means: everything went well.', 'بتنهي البرنامج. و`0` معناها: كله تمام.') : t(`Ends the program with the code ${code(v)}.`, `بتنهي البرنامج بالكود ${code(v)}.`);
    const c = /&&|\|\||[=!<>]=|\s[<>]\s/.test(bare(v)) && !/[?{<]\w|<</.test(bare(v)) ? condition(v) : undefined;
    return c ? t(`Leaves the function and answers the question: is it true that ${c.en}?`, `بتخرج من الدالة وتجاوب على السؤال: ${c.ar}؟`) : t(`Leaves the function and gives back ${value(v).en}.`, `بتخرج من الدالة وترجّع ${value(v).ar}.`);
  }
  if (word === 'throw') { const v = s.slice(5).replace(/;\s*$/, '').trim(); return v ? t(`Something went wrong: throws ${code(v)} to whoever called.`, `فيه حاجة غلط: بترمي ${code(v)} للي نادى.`) : t('Throws the same error on to the next one.', 'بترمي نفس الغلطة للي بعده.'); }
  if (word === 'try') return t(`Tries this block. If something is thrown inside, it goes on in the ${code('catch')} below.${then(s.slice(3).trim()).en}`, `بتجرّب البلوك ده. ولو حاجة اترمت جواه، تكمّل في الـ ${code('catch')} اللي تحت.${then(s.slice(3).trim()).ar}`);
  if (word === 'catch') { const b = body(); return b && (b.head.trim() === '...' ? t(`Catches everything that was thrown.${then(b.rest).en}`, `بتمسك أي حاجة اترمت.${then(b.rest).ar}`) : t(`Catches it if ${code(b.head.replace(/^const\s+/, '').replace(/\s*&?\s*\w*$/, '') || b.head)} was thrown.${then(b.rest).en}`, `بتمسكها لو اللي اترمى ${code(b.head.replace(/^const\s+/, '').replace(/\s*&?\s*\w*$/, '') || b.head)}.${then(b.rest).ar}`)); }
  if (word === 'delete') { const v = s.replace(/^delete\s*(\[\])?\s*/, '').replace(/;$/, ''); return t(`Gives the memory behind ${code(v)} back.`, `بترجّع الذاكرة اللي ${code(v)} بيشاور عليها.`); }
  if (word === 'co_yield') return t(`Hands out ${code(s.slice(8).replace(/;$/, ''))} and pauses here until somebody asks for the next one.`, `بتسلّم ${code(s.slice(8).replace(/;$/, ''))} وتقف هنا لحد ما حد يطلب اللي بعدها.`);
  if (word === 'co_return') return t('Ends this coroutine.', 'بتنهي الـ coroutine دي.');
  if (word === 'static_assert') { const b = body(); return b && t(`Checks while building that ${condition(cut(b.head, ',')[0]).en}. If not, there is no program.`, `بتتأكد وقت البناء إن ${condition(cut(b.head, ',')[0]).ar}. ولو لأ مفيش برنامج.`); }
  if (/^(public|private|protected)\s*:/.test(s)) {
    const rest = s.replace(/^\w+\s*:\s*/, '');
    const says = meaningOf(word)!;
    const more = rest ? statement(rest, inside, blocks) : undefined;
    return more ? t(`${says.en} ${more.en}`, `${says.ar} ${more.ar}`) : says;
  }
  const unit = s.match(/^(export\s+module|module|import)\s+([\w.:]+)\s*;?$/);
  if (unit) return unit[1] === 'import' ? t(`Brings in the module ${code(unit[2])}.`, `بتجيب الـ module ‏${code(unit[2])}.`) : t(`This file is the module ${code(unit[2])}.`, `الملف ده هو الـ module ‏${code(unit[2])}.`);
  if (/^export\s/.test(s)) {
    const x = statement(s.slice(7), inside, blocks);
    return x && t(`${x.en} Files that import this module may use it.`, `${x.ar} واللي يعمل import للـ module يقدر يستخدمها.`);
  }
  if (s[0] === '{' && s.endsWith('}')) {
    const x = several(s.slice(1, -1), inside, blocks);
    return x && t(`A block of its own: what is made in it disappears at its ${code('}')}. ${x.en}`, `بلوك لوحده: اللي يتعمل جواه بيختفي عند ${code('}')}. ${x.ar}`);
  }
  if (/^using\s+namespace\b/.test(s)) return t(`From here on you may leave out ${code(`${s.replace(/^using\s+namespace\s+/, '').replace(/;$/, '')}::`)}.`, `من هنا تقدر ماتكتبش ${code(`${s.replace(/^using\s+namespace\s+/, '').replace(/;$/, '')}::`)}.`);
  const alias = s.match(/^using\s+(\w+)\s*=\s*([^]+?);?$/);
  if (alias) return t(`${code(alias[1])} becomes a short name for ${code(alias[2])}.`, `${code(alias[1])} بقى اسم مختصر لـ ${code(alias[2])}.`);
  if (word === 'using') { const v = s.replace(/^using\s+(enum\s+)?/, '').replace(/;$/, ''); return /^using\s+enum/.test(s) ? t(`The names of ${code(v)} may now be written alone.`, `أسماء ${code(v)} تقدر تتكتب لوحدها.`) : /::\w+$/.test(v) && inside?.kind === 'class' ? t(`Takes over ${code(v)} from the parent.`, `بتاخد ${code(v)} من الأب.`) : t(`${code(v)} may now be written without what is in front of it.`, `${code(v)} تقدر تتكتب من غير اللي قبلها.`); }
  if (/^(inline\s+)?namespace\b/.test(s)) { const v = s.match(/namespace\s+([\w:]+)/)?.[1]; return v ? t(`Everything in this block gets the last name ${code(v)}.`, `كل اللي في البلوك ده اسم عيلته ${code(v)}.`) : t('Everything in this block is only for this file.', 'كل اللي في البلوك ده للملف ده بس.'); }

  const plan = s.match(/^template\s*<([^]*?)>\s*(?=$|\n|requires|struct|class|\w)/) && plain.startsWith('template') ? template(s) : undefined;
  if (plan) {
    const blanks = plan.list ? cut(plan.list, ',').map((x) => code(x.split('=')[0].match(/(\w+)\s*$/)?.[1] ?? x)) : [];
    const intro = blanks.length ? t(`A recipe with ${blanks.length > 1 ? 'blanks' : 'a blank'}: ${blanks.join(', ')}. C++ fills ${blanks.length > 1 ? 'them' : 'it'} in when you use it.`, `وصفة فيها ${blanks.length > 1 ? 'فراغات' : 'فراغ'}: ${blanks.join('، ')}. و C++ بتملا${blanks.length > 1 ? 'هم' : 'ه'} لما تستخدمها.`) : t('A special version for one type.', 'نسخة خاصة لنوع معين.');
    const rest = plan.rest ? statement(plan.rest, inside, blocks) : undefined;
    return rest ? t(`${intro.en} ${rest.en}`, `${intro.ar} ${rest.ar}`) : intro;
  }
  const rule = s.match(/^concept\s+(\w+)\s*=\s*([^]*)/);
  if (rule) return t(`Gives a rule for types the name ${code(rule[1])}: ${code(rule[2].replace(/;$/, ''))}.`, `بتدي شرط للأنواع اسم ${code(rule[1])}: ${code(rule[2].replace(/;$/, ''))}.`);
  if (word === 'requires' && !/^requires\s*\(/.test(s)) return t(`Only for types where ${code(s.slice(8))} is true.`, `بس للأنواع اللي ${code(s.slice(8))} صح معاها.`);

  const type = /^(?:typedef\s+)?(struct|class|union|enum(?:\s+(?:class|struct))?)\s+(\w+)(?:<[^{]*>)?\s*(?:final\s*)?(?::\s*([^{]+?))?\s*(\{[^]*|;|$)/.exec(s);
  if (type) {
    const [, what, name, from, rest] = type;
    if (what.startsWith('enum')) {
      const names = rest.match(/^\{([^}]*)\}/)?.[1];
      return t(`Makes your own type ${code(name)}. Its values are names${names?.trim() ? `: ${cut(names, ',').filter(Boolean).map(code).join(', ')}` : ' from the list below'}.`, `بتعمل نوع بتاعك اسمه ${code(name)}. وقيمه أسماء${names?.trim() ? `: ${cut(names, ',').filter(Boolean).map(code).join('، ')}` : ' من القايمة اللي تحت'}.`);
    }
    if (rest === ';') return t(`Says that a type called ${code(name)} exists. It comes later.`, `بتقول إن فيه نوع اسمه ${code(name)}. وهييجي بعدين.`);
    const base = from ? t(` It gets everything ${cut(from, ',').map((x) => code(x.replace(/^(public|private|protected|virtual)\s+/, ''))).join(' and ')} has.`, ` وبياخد كل اللي عند ${cut(from, ',').map((x) => code(x.replace(/^(public|private|protected|virtual)\s+/, ''))).join(' و')}.`) : t('', '');
    const inner = rest.length > 1 && rest.endsWith('};') ? rest.slice(1, -2).trim() : '';
    return t(`Makes your own type, ${code(name)}.${base.en}${inner ? ` Inside: ${code(inner)}` : ''}`, `بتعمل نوع بتاعك اسمه ${code(name)}.${base.ar}${inner ? ` وجواه: ${code(inner)}` : ''}`);
  }

  // `std::cout << a << b;`
  const stream = cut(s.replace(/;\s*$/, ''), '<<');
  if (stream.length > 1 && !/=\s*$|=[^=]/.test(bare(stream[0])) && !NOT_TYPES.test(word)) {
    const to = stream[0].trim();
    if (/^std::cout$|^cout$/.test(to)) return printed(stream.slice(1), t('', ''));
    if (/^std::cerr$/.test(to)) return printed(stream.slice(1), t(' as an error message', ' كرسالة خطأ'));
    if (/^\w+$/.test(to)) return printed(stream.slice(1), t(` into ${code(to)}`, ` جوه ${code(to)}`));
  }
  const file = stream.length > 1 && stream[0].match(/^std::ofstream\((.+)\)$/);
  if (file) return t(`Makes the file ${code(file[1])} and writes ${stream.slice(1).map(code).join(', then ')} in it.`, `بتعمل الملف ${code(file[1])} وتكتب فيه ${stream.slice(1).map(code).join('، وبعدها ')}.`);
  const read = cut(s.replace(/;\s*$/, ''), '>>');
  if (read.length > 1 && /^(std::cin|cin|\w+)$/.test(read[0].trim())) {
    const into = read.slice(1).filter((x) => x !== 'std::ws').map(code);
    return /cin$/.test(read[0].trim())
      ? t(`Waits for the keyboard and puts what is typed into ${into.join(', then ')}.`, `بتستنى الكيبورد وتحط اللي يتكتب في ${into.join('، وبعدها ')}.`)
      : t(`Reads the next piece from ${code(read[0])} into ${into.join(', then ')}.`, `بتقرا الحتة اللي عليها الدور من ${code(read[0])} وتحطها في ${into.join('، وبعدها ')}.`);
  }

  // `Dog(std::string name) : name(name) {}`
  const maker = inside?.kind === 'class' ? s.match(/^((?:(?:explicit|constexpr|inline|virtual)\s+)*)(~?\w+)\s*\(/) : s.match(/^((?:(?:explicit|constexpr|inline)\s+)*)(\w+(?:<[^()]*>)?::~?\w+)\s*\(/);
  if (maker && (inside?.kind === 'class' ? maker[2].replace('~', '') === inside.name : !inFunction)) {
    const at = plain.indexOf('('), end = closing(plain, at);
    if (end > 0) {
      const rest = s.slice(end + 1).trim();
      const x = func(maker[1], '', maker[2], s.slice(at + 1, end), rest, inside);
      const one = maker[1].includes('explicit') ? t(' No silent conversions.', ' من غير تحويل في السكوت.') : t('', '');
      const list = rest.match(/^(?:noexcept\s*)?:\s*([^]*)/)?.[1];
      const starts = list ? startsWith(list) : t('', '');
      return t(`${x.en}${one.en}${starts.en}`, `${x.ar}${one.ar}${starts.ar}`);
    }
  }
  const turns = s.match(/^((?:(?:explicit|constexpr|inline|virtual)\s+)*)operator\s+([\w:<>*& ]+?)\s*\(\s*\)/);
  if (turns) return t(`Lets the object turn into ${kind(turns[2]).one.en}.${/explicit/.test(turns[1]) ? ' Only when you ask for it.' : ''}`, `بتخلي الـ object يتحول لـ ${kind(turns[2]).one.ar}.${/explicit/.test(turns[1]) ? ' بس لما تطلب.' : ''}`);

  const bind = s.match(/^(?:static\s+)?(const\s+)?auto\s*(&{0,2})\s*\[([^\]]+)\]\s*=?\s*([^]*?);?$/);
  if (bind) return t(`Takes ${code(bind[4])} apart into ${cut(bind[3], ',').map(code).join(' and ')}.`, `بتفك ${code(bind[4])} لـ ${cut(bind[3], ',').map(code).join(' و')}.`);

  const d = DECLARED.exec(s);
  if (d && !NOT_TYPES.test(d[2].split(/\s/)[0]) && !/^(std::cout|std::cin)$/.test(d[2])) {
    const [whole, before, type0, mark, name] = d;
    const rest = s.slice(whole.length).trim();
    if (rest.startsWith('(')) {
      const end = closing(bare(rest), 0);
      const args = end < 0 ? rest.slice(1) : rest.slice(1, end);
      const after = end < 0 ? '' : rest.slice(end + 1).trim();
      const listed = cut(args, ',').filter(Boolean);
      const looks = listed.length === 0 ? !inFunction || after.startsWith('{') : listed.every((x) => /^(const\s+)?[\w:]+(<[^]*>)?[\s*&.]+\w*(\s*=.*)?$/.test(x) || /^(int|double|char|bool|std::\w+(<[^]*>)?|const [\w:<>]+&?|[A-Z]\w*(&&?|\*)?|\w+&&?)$/.test(x) || /\(\*?\w*\)\(/.test(x));
      if (after.startsWith('{') || /^(const|noexcept|override|->|=\s*(0|default|delete)|requires|final)\b/.test(after) || (looks && !inFunction) || /^(?:\w+::)*operator/.test(name)) {
        const f = func(before, `${type0}${mark}`, name, args, after || ';', inside);
        const inner = after.match(/\{\s*([^]+?)\s*\}\s*;?$/)?.[1];
        const does = inner && !inner.includes('\n') ? several(inner, { head: s, line: 0, kind: 'function', name: '' }, [...blocks, { head: s, line: 0, kind: 'function', name: '' }]) : undefined;
        return does && inner!.length < 70 ? t(`${f.en} Inside: ${lower(does.en)}`, `${f.ar} وجواها: ${does.ar}`) : f;
      }
    }
    if (!/^(?:\w+::)*operator/.test(name)) return made(before, type0, mark, name, rest, inside);
  }

  const fnPointer = s.match(/^([\w:<>]+[\s*&]*)\(\*(\w+)\)\s*\(([^)]*)\)\s*(?:=\s*([^;]+))?/);
  if (fnPointer) return t(`${code(fnPointer[2])} can point at a function${fnPointer[4] ? `, and now points at ${code(fnPointer[4])}` : ''}.`, `${code(fnPointer[2])} بيشاور على دالة${fnPointer[4] ? `، ودلوقتي بيشاور على ${code(fnPointer[4])}` : ''}.`);

  const step = s.match(/^(?:(\+\+|--)\s*([^;]+)|([^;=]+?)\s*(\+\+|--))\s*;?$/);
  if (step) { const x = code(step[2] ?? step[3]); return (step[1] ?? step[4]) === '++' ? t(`Adds 1 to ${x}.`, `بتزوّد ${x} واحد.`) : t(`Takes 1 away from ${x}.`, `بتنقّص ${x} واحد.`); }

  const change = plain.match(/^([^=]*?[^=!<>+\-*/%&|^\s])\s*(\+|-|\*|\/|%|&|\||\^|<<|>>)?=(?!=)/);
  if (change && !/[({]$/.test(change[1])) {
    const to = s.slice(0, change[1].length), v = s.slice(change[0].length).replace(/;\s*$/, '').trim();
    const x = value(v);
    switch (change[2]) {
      case '+': return /^"|string/.test(v) ? t(`Sticks ${x.en} onto the end of ${code(to)}.`, `بتلزق ${x.ar} في آخر ${code(to)}.`) : t(`Adds ${x.en} to ${code(to)}.`, `بتزوّد ${x.ar} على ${code(to)}.`);
      case '-': return t(`Takes ${x.en} away from ${code(to)}.`, `بتنقّص ${x.ar} من ${code(to)}.`);
      case '*': return t(`Multiplies ${code(to)} by ${x.en}.`, `بتضرب ${code(to)} في ${x.ar}.`);
      case '/': return t(`Divides ${code(to)} by ${x.en}.`, `بتقسم ${code(to)} على ${x.ar}.`);
      case '%': return t(`Keeps only the rest of ${code(to)} divided by ${x.en}.`, `بتسيب بس باقي قسمة ${code(to)} على ${x.ar}.`);
      case undefined: {
        if (/^std::cout/.test(to)) return undefined;
        const star = to.trim().match(/^\*(\w+)$/);
        return star ? t(`Goes to where ${code(star[1])} points and puts ${x.en} there.`, `بتروح للمكان اللي ${code(star[1])} بيشاور عليه وتحط فيه ${x.ar}.`)
          : cut(v, ' = ').length > 1 ? t(`Puts the same value in several places: ${code(s.replace(/;$/, ''))}.`, `بتحط نفس القيمة في كذا مكان: ${code(s.replace(/;$/, ''))}.`)
          : t(`Puts ${x.en} into ${code(to)}. What was there before is gone.`, `بتحط ${x.ar} في ${code(to)}. واللي كان فيه راح.`);
      }
      default: return t(`Changes the bits of ${code(to)}: ${code(s.replace(/;$/, ''))}.`, `بتغيّر الـ bits بتاعة ${code(to)}: ${code(s.replace(/;$/, ''))}.`);
    }
  }

  // Calls: `list.push_back(4);`, `std::sort(…);`, `greet("Ali");`
  const calls = plain.replace(/;\s*$/, '');
  if (/\)$/.test(calls)) {
    let at = calls.length - 1, depth = 0;
    for (; at >= 0; at--) { if (')]}'.includes(calls[at])) depth++; else if ('([{'.includes(calls[at]) && --depth === 0) break; }
    const args = cut(s.slice(at + 1, calls.length - 1), ',').filter(Boolean);
    const callee = s.slice(0, at).trim();
    if (!callee) {
      const each = args[args.length - 1] === '...' ? args[0].replace(/^\((.*)\)$/s, '$1') : '';
      return each ? t(`Does ${code(each)} once for every value that was passed in, from left to right.`, `بتعمل ${code(each)} مرة لكل قيمة اتبعتت، من الشمال لليمين.`) : undefined;
    }
    const m = callee.match(/^([^]*?)(\.|->)(?:template\s+)?(\w+)(?:<[^]*>)?$/);
    if (m && m[1] && !/[({]$/.test(m[1])) {
      const known = own.has(m[3]) ? undefined : METHODS[m[3]];
      if (known) return known(code(m[1]), args.length ? args.map((a) => value(a).en === code(a) ? code(a) : code(a)) : []);
      const base = m[1] === 'this' ? t('this object', 'الـ object ده') : t(code(m[1]), code(m[1]));
      return t(`Calls ${code(`${m[3]}()`)} of ${base.en}${args.length ? ` with ${args.map(code).join(', ')}` : ''}.`, `بتنادي ${code(`${m[3]}()`)} بتاعة ${base.ar}${args.length ? ` وتديها ${args.map(code).join('، ')}` : ''}.`);
    }
    const name = callee.replace(/<[^]*>$/, '');
    const short = name.replace(/^.*::/, '');
    if (/^std::|^assert$/.test(name) && FUNCTIONS[short]) return FUNCTIONS[short](args);
    if (/^std::(print|println)$/.test(name)) return t(`Prints ${code(args[0] ?? '')}${args.length > 1 ? `, with ${args.slice(1).map(code).join(', ')} in place of the ${code('{}')}` : ''}.`, `بتطبع ${code(args[0] ?? '')}${args.length > 1 ? `، وتحط ${args.slice(1).map(code).join('، ')} مكان ${code('{}')}` : ''}.`);
    const says = name.startsWith('std::') ? meaningOf(name) : undefined;
    if (says) return t(`${says.en}${args.length ? ` Here with ${args.map(code).join(', ')}.` : ''}`, `${says.ar}${args.length ? ` وهنا مع ${args.map(code).join('، ')}.` : ''}`);
    if (/^[\w:]+$/.test(name)) return t(`Calls the function ${code(name)}${args.length ? ` and hands it ${args.map(code).join(', ')}` : ''}.`, `بتنادي الدالة ${code(name)}${args.length ? ` وتديها ${args.map(code).join('، ')}` : ''}.`);
    return t(`Runs ${code(callee)}${args.length ? ` with ${args.map(code).join(', ')}` : ''}.`, `بتشغّل ${code(callee)}${args.length ? ` مع ${args.map(code).join('، ')}` : ''}.`);
  }
  return undefined;
}

function template(s: string): { list: string; rest: string } | undefined {
  const at = s.indexOf('<');
  let depth = 0;
  for (let i = at; i < s.length; i++) {
    if (s[i] === '<') depth++;
    else if (s[i] === '>' && --depth === 0) return { list: s.slice(at + 1, i).trim(), rest: s.slice(i + 1).trim() };
  }
}

/** `: name(n), age(a)` in front of a constructor's body. */
function startsWith(list: string): Text {
  const all: string[] = [];
  const plain = bare(list);
  const each = /([\w:<>]+)\s*([({])/g;
  for (let m = each.exec(plain); m; m = each.exec(plain)) {
    const end = closing(plain, m.index + m[0].length - 1);
    if (end < 0) break;
    all.push(`${list.slice(m.index, end + 1)}`);
    each.lastIndex = end + 1;
    if (!/^\s*,/.test(plain.slice(end + 1))) break;
  }
  if (!all.length) return t('', '');
  return t(` First it fills in: ${all.map(code).join(', ')}.`, ` والأول بيملا: ${all.map(code).join('، ')}.`);
}

/** `a(); b();` as two sentences. */
function several(s: string, inside: Block | undefined, blocks: Block[]): Text | undefined {
  const parts: string[] = [];
  const plain = bare(s);
  let depth = 0, from = 0;
  for (let i = 0; i < s.length; i++) {
    if ('([{'.includes(plain[i])) depth++;
    else if (')]}'.includes(plain[i])) depth--;
    const ends = depth === 0 && (plain[i] === ';' || (plain[i] === '}' && !/^\s*[;,.)(]|^\s*(else|while|catch)\b/.test(plain.slice(i + 1)) && /\)\s*(const|noexcept|override)?\s*\{|\belse\s*\{|\bdo\s*\{|\btry\s*\{/.test(plain.slice(from, i))));
    if (ends) { parts.push(s.slice(from, i + 1)); from = i + 1; }
  }
  if (s.slice(from).trim()) parts.push(s.slice(from));
  const says = parts.filter((x) => x.trim() && x.trim() !== ';').map((x) => statement(x, inside, blocks));
  if (says.some((x) => !x)) return undefined;
  return t(says.map((x) => x!.en).join(' '), says.map((x) => x!.ar).join(' '));
}

const NOTE = t('A note for people. The computer skips it.', 'ملاحظة للبني آدمين. الكمبيوتر بيعدّيها.');

export interface LineMeaning { says: Text; /** Something specific was found to say. */ exact: boolean }

/** What line number `n` (from 1) does, or undefined when there is nothing on it. */
export function explainLine(source: string, n: number, whole = source): LineMeaning | undefined {
  if (ownOf !== whole) {
    ownOf = whole;
    // Indented, after a `{`, or with `Name::` in front: a function of a class, not one on its own.
    own = new Set(whole.split('\n').map((l) => l.match(/^(?:\s+|.*\{\s*)(?!return\b|else\b)[\w:<>,*& ]*[\w>*&]\s+[*&]?(\w+)\s*\([^=]*\)[^=]*[{;]|\w::(\w+)\s*\([^=]*\)[^;=]*\{/)).map((m) => m?.[1] ?? m?.[2] ?? '').filter((x) => x in METHODS));
  }
  const lines = source.split('\n');
  const raw = lines[n - 1];
  if (raw === undefined || !raw.trim()) return undefined;
  const line = raw.trim();
  const plainAll = bare(source);
  const plainLines = plainAll.split('\n');
  const here = plainLines[n - 1].trim();
  const exact = (says: Text): LineMeaning => ({ says, exact: true });
  if (!here) return exact(NOTE);

  if (line.startsWith('#')) {
    const lib = line.match(/^#\s*include\s*<([\w.]+)>/)?.[1];
    if (lib) return exact(HEADERS[lib] ? t(`Brings in the library for ${HEADERS[lib].en}.`, `بتجيب مكتبة ${HEADERS[lib].ar}.`) : t(`Brings in the library ${code(lib)}.`, `بتجيب مكتبة ${code(lib)}.`));
    const file = line.match(/^#\s*include\s*"([^"]+)"/)?.[1];
    if (file) return exact(t(`Pastes your own file ${code(file)} in here.`, `بتلزق ملفك ${code(file)} هنا.`));
    const says = meaningOf(line.match(/^#\s*(\w+)/)?.[0].replace(/\s/g, '') ?? '');
    return exact(says ?? t('A command that runs before the program is built.', 'أمر بيتنفذ قبل ما البرنامج يتبني.'));
  }

  const begins = lines.slice(0, n - 1).reduce((sum, l) => sum + l.length + 1, 0) + raw.length - raw.trimStart().length;
  const blocks = blocksAt(plainAll, source, begins);
  const inside = blocks[blocks.length - 1];

  // `}`, `};`, `} else {`, `});`
  const closes = here.match(/^\}+\s*([;),]*)\s*(.*)$/);
  if (closes) {
    const from = inside;
    const rest = line.slice(line.length - closes[2].length).trim();
    const head = from?.head.replace(/\s+/g, ' ').replace(/^template\s*<.*?>\s*(?=\w)/, '') ?? '';
    const short = head.length > 46 ? `${head.slice(0, 45)}…` : head;
    const loop = /^(for|while|do)\b/.test(head);
    const end = !from ? t('Closes the block.', 'بتقفل البلوك.')
      : /\bmain\s*\(/.test(head) && from.kind === 'function' ? t('The end of `main`: the program is over.', 'نهاية `main`: البرنامج خلص.')
      : from.kind === 'class' ? t(`The end of the type ${code(from.name)}.`, `نهاية النوع ${code(from.name)}.`)
      : from.kind === 'enum' ? t(`The end of the names in ${code(from.name)}.`, `نهاية أسماء ${code(from.name)}.`)
      : from.kind === 'values' ? t(`The end of the list that starts on line ${from.line}.`, `نهاية القايمة اللي بدأت في سطر ${from.line}.`)
      : from.kind === 'space' ? t('The end of the namespace.', 'نهاية الـ namespace.')
      : loop ? t(`The end of the loop ${code(short)}. From here it goes back up for the next round.`, `نهاية الـ loop ‏${code(short)}. ومن هنا بترجع فوق للفة اللي بعدها.`)
      : short ? t(`The end of ${code(short)} from line ${from.line}. Variables made inside disappear here.`, `نهاية ${code(short)} اللي في سطر ${from.line}. والمتغيرات اللي جواها بتختفي هنا.`)
      : t('Closes the block. Variables made inside disappear here.', 'بتقفل البلوك. والمتغيرات اللي جواه بتختفي هنا.');
    if (!rest || /^[;),]*$/.test(rest)) return exact(end);
    const now = rest.match(/^\((.*)\)[;,)]*$/);
    if (now) return exact(t(`${end.en} The function is called right here${now[1] ? ` with ${code(now[1])}` : ''}.`, `${end.ar} والدالة بتتنادى هنا على طول${now[1] ? ` ومعاها ${code(now[1])}` : ''}.`));
    const more = several(rest, blocks[blocks.length - 2], blocks.slice(0, -1));
    return more && /^(else|while|catch)\b/.test(rest) ? exact(/^else|^catch/.test(rest) ? more : t(more.en, more.ar)) : more ? exact(t(`${end.en} ${more.en}`, `${end.ar} ${more.ar}`)) : exact(end);
  }
  if (here === '{') return exact(t('Opens the block. Everything up to the matching `}` belongs together.', 'بتفتح البلوك. وكل حاجة لحد `}` بتاعتها تبع بعض.'));

  if (inside?.kind === 'enum') return exact(t(`Names in ${code(inside.name)}: ${cut(line.replace(/\/\/.*/, '').replace(/\s*\};?$/, ''), ',').filter(Boolean).map(code).join(', ')}.`, `أسماء في ${code(inside.name)}: ${cut(line.replace(/\/\/.*/, '').replace(/\s*\};?$/, ''), ',').filter(Boolean).map(code).join('، ')}.`));

  // Where the instruction this line belongs to starts, and where it ends.
  const open: number[] = [];
  for (const p of plainLines) {
    let depth = open[open.length - 1] ?? 0;
    for (const c of p) { if ('(['.includes(c)) depth++; else if (')]'.includes(c)) depth--; }
    open.push(/[;{}]\s*$/.test(p) ? 0 : Math.max(0, depth));
  }
  const nextCode = (i: number) => plainLines.slice(i + 1).find((p) => p.trim())?.trim() ?? '';
  const forgotten = (i: number) => open[i] === 0 && /[\w)\]"'+-]\s*$/.test(plainLines[i]) && /^(std::|[A-Za-z_}])/.test(nextCode(i))
    && !/^(requires|const|override|noexcept|final|and|or)\b/.test(nextCode(i)) && !/^\s*(struct|class|enum|template|requires|return\s*$|else)\b|^\s*[\w:<>*&]+\s*$/.test(plainLines[i]);
  const ended = (i: number) => forgotten(i) || /(^|[;{}]|[^:]:)\s*$/.test(plainLines[i].trimEnd()) || plainLines[i].trim().startsWith('#')
    || /^(?:\}\s*)?(?:else\s+)?(?:if|for|while)\b.*\)\s*$/.test(plainLines[i].trim()) || /^\s*(?:\}\s*)?else\s*$/.test(plainLines[i]) || /^template\s*<.*>\s*$/.test(plainLines[i].trim());
  let first = n - 1;
  if (!(inside && inside.kind === 'values')) while (first > 0 && !(ended(first - 1) && !(/\{\s*$/.test(plainLines[first - 1]) && inside?.kind === 'values'))) first--;
  while (first < n - 1 && !plainLines[first].trim()) first++;
  let last = first, text = '';
  let depth = 0;
  for (; last < lines.length; last++) {
    const p = plainLines[last];
    const kept = p.trim() ? [...p].map((c, i) => (c === ' ' && lines[last][i] !== ' ' ? '' : lines[last][i])).join('') : '';
    text += (text ? '\n' : '') + kept.trimEnd();
    for (const c of p) { if ('(['.includes(c)) depth++; else if (')]'.includes(c)) depth--; }
    if (depth <= 0 && (/[;{}]\s*$/.test(p) || last - first > 14)) break;
    if (depth <= 0 && ended(last) && last > first - 1 && p.trim()) break;
  }

  if (inside?.kind === 'values') {
    const named = line.match(/^\.(\w+)\s*=\s*(.*?),?\s*$/);
    if (named) return exact(t(`Puts ${value(named[2]).en} in the part ${code(named[1])}.`, `بتحط ${value(named[2]).ar} في ${code(named[1])}.`));
    return exact(t(`Values for ${code(inside.head.replace(/\s*=?\s*$/, '').slice(0, 50))}, which starts on line ${inside.line}.`, `قيم لـ ${code(inside.head.replace(/\s*=?\s*$/, '').slice(0, 50))} اللي بدأت في سطر ${inside.line}.`));
  }

  const clean = text.trim();
  if (first < n - 1) {
    if (/^:/.test(here)) { const x = startsWith(line.slice(1)); if (x.en) return exact(t(x.en.trim(), x.ar.trim())); }
    if (/^<</.test(here)) {
      const x = printed(cut(line.replace(/\/\/.*/, '').replace(/;\s*$/, '').replace(/^<</, ''), '<<'), t('', ''));
      return exact(t(`Still the same instruction as line ${first + 1}. ${x.en}`, `لسه نفس الأمر بتاع سطر ${first + 1}. ${x.ar}`));
    }
    const small = here.match(/^\[[^\]]*\]\s*(?=\()/);
    if (small) {
      const at = small[0].length, end = closing(here, at);
      const takes = params(end < 0 ? '' : line.slice(at + 1, end));
      const body = line.slice(0, here.length).match(/\{\s*([^]+?)\s*\}[\s;,)]*$/)?.[1];
      const does = body ? several(body, { head: '', line: n, kind: 'function', name: '' }, [...blocks, { head: '', line: n, kind: 'function', name: '' }]) : undefined;
      return exact(t(`A small function (a lambda), handed to the instruction on line ${first + 1}. ${takes.en}.${does ? ` Inside: ${lower(does.en)}` : ''}`, `دالة صغيرة (‏lambda) رايحة للأمر اللي في سطر ${first + 1}. ${takes.ar}.${does ? ` وجواها: ${does.ar}` : ''}`));
    }
    const x = several(clean, inside, blocks);
    return x ? exact(t(`Part of line ${first + 1}: ${x.en}`, `جزء من سطر ${first + 1}: ${x.ar}`)) : { exact: false, says: t(`Goes on with the instruction that starts on line ${first + 1}.`, `تكملة للأمر اللي بدأ في سطر ${first + 1}.`) };
  }
  const x = several(clean, inside, blocks);
  if (x) return exact(x);
  return { exact: false, says: t('One instruction. Point at its words to see what each one means.', 'أمر واحد. حط الماوس على كلماته تعرف كل واحدة معناها إيه.') };
}
