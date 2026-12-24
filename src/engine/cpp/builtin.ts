import { CppError } from './errors.ts';
import { t, type Text } from './text.ts';
import { isFloat, itemType, List, Obj, pointee, Ptr, showPtr, showValue, type Shape, type Ty, type Val } from './values.ts';

/* What the library in C++ leaves to the engine. */

/** The sizes a real hash table grows through, so that walking over one gives the same order. */
export const PRIMES = [
  1, 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 103, 109, 113, 127, 137, 139, 149, 157, 167, 179, 193, 199, 211, 227, 241, 257, 277, 293, 313, 337, 359, 383, 409, 439, 467, 503, 541, 577, 619, 661, 709, 761, 823, 887, 953, 1031, 1109, 1193, 1289, 1381, 1493, 1613, 1741, 1879, 2029, 2179, 2357, 2549, 2753, 2971, 3209, 3469, 3739, 4027, 4349, 4703, 5087, 5503, 5953, 6427, 6949, 7517, 8123, 8783, 9497, 10273, 11113, 12011, 12983, 14033, 15173, 16411, 17749, 19183, 20753, 22447, 24281, 26267, 28411, 30727, 33223, 35933, 38873, 42043, 45481, 49201, 53201, 57557, 62233, 67307, 72817, 78779, 85229, 92203, 99733, 107897, 116731, 126271, 136607, 147793, 159871, 172933, 187091, 202409, 218971, 236897, 256279, 277261, 299951, 324503, 351061, 379787, 410857,
].map(BigInt);

const M = 0xc6a4a7935bd1e995n;
const cut = (v: bigint) => BigInt.asUintN(64, v);
const mix = (v: bigint) => v ^ (v >> 47n);
/** The hash that g++ uses for text and decimals. */
function hashBytes(bytes: number[]): bigint {
  let hash = 0xc70f6907n ^ cut(BigInt(bytes.length) * M);
  const read = (at: number, n: number) => bytes.slice(at, at + n).reduceRight((sum, b) => (sum << 8n) | BigInt(b), 0n);
  const whole = bytes.length & ~7;
  for (let at = 0; at < whole; at += 8) hash = cut((hash ^ cut(mix(cut(read(at, 8) * M)) * M)) * M);
  if (bytes.length & 7) hash = cut((hash ^ read(whole, bytes.length & 7)) * M);
  return mix(cut(mix(hash) * M));
}

export function hashOf(v: Val, type: Ty): bigint {
  if (typeof v === 'string') return hashBytes([...v].map((c) => c.charCodeAt(0) & 255));
  if (typeof v === 'number') {
    if (v === 0) return 0n;
    const view = new DataView(new ArrayBuffer(8));
    if (type === 'float') view.setFloat32(0, v, true);
    else view.setFloat64(0, v, true);
    return isFloat(type) ? hashBytes(Array.from({ length: type === 'float' ? 4 : 8 }, (_, i) => view.getUint8(i))) : 0n;
  }
  return typeof v === 'bigint' ? cut(v) : 0n;
}

const STOPS: Record<string, { message: Text; why?: Text; fix?: Text }> = {
  unique_ptr: {
    message: t('This `unique_ptr` is empty, so there is nothing to follow.', 'الـ `unique_ptr` ده فاضي، فمفيش حاجة تروحلها.'),
    why: t('It was never filled, or `std::move` or `reset()` took what it had. The real program would crash.', 'يا إما ماتملاش أصلًا، يا إما `std::move` أو `reset()` خدوا اللي فيه. البرنامج الحقيقي هيقع.'),
    fix: t('Ask first: `if (ptr) ...`', 'اسأل الأول: `if (ptr) ...`'),
  },
  shared_ptr: {
    message: t('This `shared_ptr` is empty, so there is nothing to follow.', 'الـ `shared_ptr` ده فاضي، فمفيش حاجة تروحلها.'),
    why: t('It owns nothing. The real program would crash.', 'مش مالك حاجة. البرنامج الحقيقي هيقع.'),
    fix: t('Ask first: `if (ptr) ...`', 'اسأل الأول: `if (ptr) ...`'),
  },
  optional: {
    message: t('This `optional` is empty: it has no value to give.', 'الـ `optional` ده فاضي: مفيش قيمة يديهالك.'),
    why: t('`*` does not check. Real C++ would hand you garbage.', '`*` مش بتتأكد. ‎C++‎ الحقيقي هيديك أي كلام.'),
    fix: t('Ask with `if (box)`, or use `box.value_or(...)`.', 'اسأل بـ `if (box)`، أو استخدم `box.value_or(...)`.'),
  },
  empty: {
    message: t('This container is empty, so there is nothing to look at or take out.', 'الـ container ده فاضي، فمفيش حاجة تتشاف أو تتشال.'),
    why: t('Real C++ does not check. Anything could happen here.', '‎C++‎ الحقيقي مش بيتأكد. ممكن يحصل أي حاجة هنا.'),
    fix: t('Ask first: `if (!box.empty()) ...`', 'اسأل الأول: `if (!box.empty()) ...`'),
  },
  joinable: {
    message: t('This thread object ends while nobody has waited for its thread.', 'الـ thread ده خلص عمره ومحدش استنى الشغل بتاعه.'),
    why: t('C++ does not guess what you want, so it stops the whole program (`std::terminate`).', '‎C++‎ مابتخمنش إنت عايز إيه، فبتوقف البرنامج كله (`std::terminate`).'),
    fix: t('Call `join()` before, or use `std::jthread`, which does it by itself.', 'نادي `join()` قبلها، أو استخدم `std::jthread` اللي بتعمل كده لوحدها.'),
  },
  joined: {
    message: t('There is no thread here to wait for any more.', 'مفيش thread هنا تستناه أصلًا.'),
    why: t('It was already joined, moved away, or never started.', 'يا إما اتعمله `join` قبل كده، يا إما اتنقل، يا إما مابدأش.'),
    fix: t('Ask first: `if (t.joinable()) t.join();`', 'اسأل الأول: `if (t.joinable()) t.join();`'),
  },
  escaped: {
    message: t('An exception left a thread, and nobody in that thread caught it.', 'exception خرجت من thread، ومحدش جوه الـ thread ده مسكها.'),
    why: t('A `catch` in `main` cannot see it: every thread has its own way out. The whole program stops.', 'الـ `catch` اللي في `main` مش شايفاها: كل thread ليه طريق خروج لوحده. والبرنامج كله بيقف.'),
    fix: t('Catch it inside the thread, or use `std::async`: its `get()` throws it where you are.', 'امسكها جوه الـ thread، أو استخدم `std::async`: ‏`get()` بتاعتها بترميها عندك.'),
  },
  locked: {
    message: t('This waits for a lock that is still held, and nobody will release it.', 'ده مستني قفل لسه ممسوك، ومحدش هيسيبه.'),
    why: t('That is a deadlock: the program hangs forever. Here in the practice box, threads run one after the other, so a lock must also not be held while a new thread starts.', 'ده deadlock: البرنامج بيعلق للأبد. وهنا في صندوق التدريب الـ threads بتشتغل واحد ورا التاني، فكمان ماينفعش تبقى ماسك القفل وإنت بتبدأ thread جديد.'),
    fix: t('Put the lock into a smaller `{ }`, so that it is released earlier.', 'حط القفل جوه `{ }` أصغر، عشان يتساب بدري.'),
  },
  unlocked: {
    message: t('This mutex is not locked right now.', 'الـ mutex ده مش مقفول دلوقتي.'),
    fix: t('Leave locking and unlocking to `std::lock_guard`.', 'سيب القفل والفتح لـ `std::lock_guard`.'),
  },
  asleep: {
    message: t('This waits, and nobody is left who could wake it up.', 'ده مستني، ومفيش حد فاضل يصحّيه.'),
    why: t('Here in the practice box, threads run one after the other: whoever delivers has to be started before whoever waits.', 'هنا في صندوق التدريب الـ threads بتشتغل واحد ورا التاني: اللي بيسلّم لازم يبدأ قبل اللي بيستنى.'),
    fix: t('Start the producing thread first, and check the condition.', 'ابدأ الـ thread اللي بينتج الأول، وراجع الشرط.'),
  },
  never: {
    message: t('Nobody has put a value into this `future`, so `get()` would wait forever.', 'محدش حط قيمة في الـ `future` دي، فـ `get()` هتستنى للأبد.'),
    fix: t('Call `set_value(...)` on the promise first.', 'نادي `set_value(...)` على الـ promise الأول.'),
  },
  taken: {
    message: t('This `future` has nothing to give any more.', 'الـ `future` دي مابقاش عندها حاجة تديها.'),
    why: t('`get()` works only once: it hands the value over.', '`get()` بتشتغل مرة واحدة بس: بتسلّم القيمة.'),
    fix: t('Store the result in a variable.', 'خزّن الناتج في متغير.'),
  },
  twice: {
    message: t('This `promise` was already kept: it takes only one value.', 'الـ `promise` ده اتوفى خلاص: بياخد قيمة واحدة بس.'),
  },
  view: {
    message: t('This reaches outside of what the view shows.', 'ده وصل بره الجزء اللي الـ view شايفاه.'),
    why: t('Real C++ does not check. It would read whatever lies next to it in memory.', '‎C++‎ الحقيقي مش بيتأكد. هيقرا أي حاجة جنبها في الذاكرة.'),
    fix: t('Compare with `.size()` first.', 'قارن بـ `.size()` الأول.'),
  },
  end: {
    message: t('This iterator is `end()`, so there is no item under it.', 'الـ iterator ده هو `end()`، فمفيش عنصر تحته.'),
    why: t('`find` gives back `end()` when it finds nothing. The real program would crash or print garbage.', '`find` بترجّع `end()` لما مابتلاقيش حاجة. البرنامج الحقيقي هيقع أو يطبع أي كلام.'),
    fix: t('Compare first: `if (it != box.end()) ...`', 'قارن الأول: `if (it != box.end()) ...`'),
  },
  past: {
    message: t('This iterator walked past the edge of its container.', 'الـ iterator ده عدّى حدود الـ container بتاعه.'),
    fix: t('Stop when it reaches `end()`.', 'اقف لما يوصل `end()`.'),
  },
};

/** The library noticed something that real C++ would let through. */
export function stopped(kind: string, line: number): CppError {
  const { message, why, fix } = STOPS[kind];
  return new CppError('runtime', line, message, { why, fix });
}

/* ---------- How the library's objects look from outside ---------- */

type Look = Pick<Shape, 'show' | 'boxes' | 'points' | 'loose'>;

/** One hidden part of a library object, with its type. */
const part = (o: Obj, name: string): { v: Val | undefined; type: Ty } => {
  for (const [field, loc] of o.fields) {
    const { name: own, type } = field as { name: string; type: Ty };
    if (own === name) return { v: loc.get(), type };
  }
  return { v: undefined, type: 'int' };
};
const shown = (o: Obj, name: string) => {
  const { v, type } = part(o, name);
  return showValue(v, type);
};
const target = (v: Val | undefined): Obj | undefined => {
  if (!(v instanceof Ptr) || !v.place || v.place.gone()) return undefined;
  const at = v.place.box(v.at).get();
  return at instanceof Obj ? at : undefined;
};
/** `"a" → 2` for a map, just the value for a set. */
const entry = (node: Obj): string => {
  const { v, type } = part(node, 'value');
  return v instanceof Obj && type.startsWith('class std::pair<const ') ? `${shown(v, 'first')} → ${shown(v, 'second')}` : showValue(v, type);
};
/** More than this is never drawn. */
const ENOUGH = 60;
const row = (boxes: (o: Obj) => string[], loose = true): Look => ({
  boxes,
  loose: loose || undefined,
  show: (o) => {
    const all = boxes(o);
    return `{${all.slice(0, 12).join(', ')}${all.length > 12 ? ', …' : ''}}`;
  },
});
const list = (o: Obj, name: string): string[] => {
  const { v, type } = part(o, name);
  if (v instanceof Obj) return list(v, '__v');
  return v instanceof List ? v.items.slice(0, ENOUGH).map((x) => showValue(x, itemType(type))) : [];
};
const nodes = row((o) => {
  const { v } = part(o, '__all');
  return v instanceof List ? v.items.slice(0, ENOUGH).map((x) => { const n = target(x); return n ? entry(n) : '?'; }) : [];
});
const chain = row((o) => {
  const out: string[] = [];
  for (let n = target(part(o, '__first').v); n && out.length < ENOUGH; n = target(part(n, 'next').v)) out.push(entry(n));
  return out;
});
const owner = (more: (o: Obj) => string): Look => ({
  show: (o) => {
    const { v } = part(o, '__p');
    return v instanceof Ptr && v.place ? `${showPtr(v)}${more(o)}` : 'empty';
  },
  points: (o) => {
    const { v } = part(o, '__p');
    return v instanceof Ptr && v.place && !v.place.gone() ? showPtr(v).replace(/^&/, '') : undefined;
  },
});
const owners = (o: Obj) => target(part(o, '__c').v);
const said: Look = { show: (o) => (part(o, '__what').v === undefined ? 'an exception' : shown(o, '__what')) };
const rule: Look = { show: () => 'a rule' };
const place: Look = { show: (o) => { const n = target(part(o, '__at').v); return n ? `at ${entry(n)}` : 'end()'; } };

/** What a stream has not read yet. */
const rest = (o: Obj) => showValue((part(o, '__text').v as string).slice(Number(part(o, '__at').v)), 'std::string');

/** What a view looks at, as long as that is still there. */
const seen = (o: Obj): Val | undefined => {
  const { v } = part(o, '__p');
  return v instanceof Ptr && v.place ? (v.place.gone() ? undefined : v.place.box(v.at).get()) : undefined;
};
const view: Look = {
  show: (o) => {
    const own = part(o, '__p').v;
    const text = own instanceof Ptr && own.place ? seen(o) : part(o, '__own').v;
    if (typeof text !== 'string') return 'its text is gone';
    const at = Number(part(o, '__at').v);
    return showValue(text.slice(at, at + Number(part(o, '__n').v)), 'std::string');
  },
};
const UNITS: Record<string, string> = { '1, 1': 's', '60, 1': 'min', '3600, 1': 'h', '86400, 1': 'd', '1, 1000': 'ms', '1, 1000000': 'us', '1, 1000000000': 'ns' };
const time: Look = {
  show: (o) => {
    const two = (name: string) => (part(part(o, name).v as Obj, '__v').v as bigint).toString().padStart(2, '0');
    if (part(o, '__r').v !== undefined) return `${shown(o, '__r')}${UNITS[/ratio<([^>]*)>/.exec((o.cls as { name: string }).name)?.[1] ?? ''] ?? ''}`;
    if (part(o, '__y').v && part(o, '__d').v) return `${two('__y')}-${two('__m')}-${two('__d')}`;
    return part(o, '__v').v === undefined ? 'a moment' : shown(o, '__v');
  },
};

const LOOKS: Record<string, Look> = {
  string_view: view, span: { show: (o) => { const n = Number(part(o, '__n').v); const { v, type } = part(o, '__p');
    if (!n) return '{}';
    if (!(v instanceof Ptr) || !v.place || v.place.gone()) return 'its values are gone';
    const at = v.place;
    const all = Array.from({ length: Math.min(n, 12) }, (_, i) => showValue(at.box(v.at + i).get(), pointee(type).type));
    return `{${all.join(', ')}${n > 12 ? ', …' : ''}}`; } },
  thread: { show: (o) => (shown(o, '__on') === 'true' ? 'has worked, waits for join()' : 'no thread') }, jthread: { show: () => 'joins by itself' },
  mutex: { show: (o) => (shown(o, '__held') === 'true' ? 'locked' : 'open') }, recursive_mutex: { show: (o) => (shown(o, '__held') === '0' ? 'open' : 'locked') },
  lock_guard: { show: () => 'holds a lock' }, scoped_lock: { show: () => 'holds its locks' }, unique_lock: { show: (o) => (shown(o, '__on') === 'true' ? 'holds a lock' : 'holds nothing') },
  condition_variable: { show: () => 'a bell' }, atomic: { show: (o) => shown(o, '__v') },
  future: { show: (o) => (target(part(o, '__s').v) || part(o, '__s').v instanceof Obj ? 'a result on its way' : 'nothing left') }, promise: { show: () => 'a promise' },
  chrono: time, ranges: { show: () => 'a view, nothing calculated yet' },
  tuple: row((o) => [...o.fields].map(([field, loc]) => showValue(loc.get(), (field as { type: Ty }).type)), false),
  map: nodes, multimap: nodes, set: nodes, multiset: nodes, __tree: nodes,
  unordered_map: chain, unordered_set: chain, unordered_multimap: chain, unordered_multiset: chain, __table: chain,
  deque: row((o) => list(o, '__v'), false), list: chain,
  stack: row((o) => list(o, '__c')), queue: row((o) => list(o, '__c')), priority_queue: row((o) => list(o, '__c')),
  unique_ptr: owner(() => ''),
  shared_ptr: owner((o) => { const n = owners(o); return n ? ` (${shown(n, 'uses')} owner${shown(n, 'uses') === '1' ? '' : 's'})` : ''; }),
  weak_ptr: { show: (o) => { const n = owners(o); return n && shown(n, 'uses') !== '0' ? `watching ${showPtr(part(o, '__p').v as Ptr)}` : 'nothing to watch'; } },
  variant: { show: (o) => { const x = part(o, `_${shown(o, '__i')}`); return showValue((x.v as List).items[0], itemType(x.type)); } }, monostate: { show: () => 'empty' },
  optional: { show: (o) => list(o, '__v')[0] ?? 'empty' },
  ostringstream: { show: (o) => shown(o, '__text') }, stringstream: { show: rest }, istringstream: { show: rest },
  ofstream: { show: (o) => (shown(o, '__open') === 'true' ? `writes ${shown(o, '__name')}` : 'closed') },
  ifstream: { show: (o) => (shown(o, '__open') === 'true' ? `reads ${shown(o, '__name')}, left: ${rest(o)}` : 'closed') },
  fstream: { show: (o) => (shown(o, '__open') === 'true' ? `uses ${shown(o, '__name')}` : 'closed') },
  nullopt_t: { show: () => 'nothing' },
  __walker: place,
  reverse_iterator: { show: (o) => `before ${shown(o, '__at')}` },
  less: rule, greater: rule, hash: rule, less_equal: rule, greater_equal: rule, plus: rule, minus: rule, multiplies: rule,
};
for (const name of ['strong_ordering', 'weak_ordering', 'partial_ordering']) {
  LOOKS[name] = { show: (o) => ({ '-1': 'less', 0: 'equal', 1: 'greater', 2: 'unordered' })[shown(o, '__v')] ?? '?' };
}
for (const name of ['exception', 'logic_error', 'runtime_error', 'invalid_argument', 'domain_error', 'length_error', 'out_of_range', 'range_error', 'overflow_error', 'underflow_error']) LOOKS[name] = said;

/** `std::map<int, int, ...>` is drawn as its boxes, not as the machinery behind them. */
export const looksOf = (name: string): Look => LOOKS[/^std::(\w+)/.exec(name)?.[1] ?? ''] ?? {};
