import { baseAccess, blank, classOf, endVal, findIn, isKindOf } from './classes.ts';
import { CppError } from './errors.ts';
import { Cell, fnType, labelOf, LIBRARY_LINE, placeOf, type Block, type Ex, type FnInfo, type Frame, type Loc } from './model.ts';
import type { Expr } from './parser.ts';
import type { Compiler } from './run.ts';
import { t, type Text } from './text.ts';
import {
  bytes, convert, Fun, INTS, isClass, isFloat, isFnPtr, isInt, isOpenArray, isPlainArray, isPtr, itemType, List, NULL, Obj,
  pointee, Ptr, ptrTo, untouched, wrap, written, zero,
  type Ty, type Val,
} from './values.ts';

/* Pointers, `new` and `delete`, sizes and single bits. */

interface Base {
  src: string;
  line: number;
}

/** The value of a pointer to `loc`. Every storage a program can name knows its place. */
export function pointAt(loc: Loc): Ptr {
  const { place, at } = loc.place!();
  return new Ptr(place, at);
}

/** Checks that there is a box where `p` points, and gives it. */
export function follow(c: Compiler, p: Ptr, name: string, line: number): Loc {
  const src = name.startsWith('__p') ? 'view' : name;
  const { place, at } = p;
  if (!place) {
    throw new CppError('runtime', line, t(`\`${src}\` is \`nullptr\`. It points at nothing.`, `\`${src}\` فيها \`nullptr\`. يعني مش بتشاور على حاجة.`), {
      why: t('There is no box to open. The real program would crash here.', 'مفيش صندوق يتفتح. البرنامج الحقيقي هيقع هنا.'),
      fix: t(`Ask first: \`if (${src} != nullptr)\``, `اسأل الأول: \`if (${src} != nullptr)\``),
    });
  }
  const gone = place.gone();
  if (gone) {
    const name = place.name(at);
    throw new CppError('runtime', line, gone === 'deleted'
      ? t(`\`${src}\` points at memory that was already deleted.`, `\`${src}\` بتشاور على ذاكرة اتعملها delete خلاص.`)
      : gone === 'moved'
        ? t(`\`${src}\` still points at the old place of a vector that has moved.`, `\`${src}\` لسه بتشاور على المكان القديم بتاع vector اتنقل.`)
        : t(`\`${src}\` points at \`${name}\`, which no longer exists.`, `\`${src}\` بتشاور على \`${name}\`، ودي مبقتش موجودة.`), {
      why: gone === 'moved'
        ? t('When a vector outgrows its memory, it takes a bigger piece and gives the old one back.', 'الـ vector لما بيكبر عن مكانه بياخد حتة أكبر، ويرجّع القديمة.')
        : t('This is a dangling pointer. Real C++ would not warn you: it would read whatever is there now.', 'ده اسمه dangling pointer. C++ الحقيقي مش هينبهك: هيقرا أي حاجة موجودة هناك دلوقتي.'),
      fix: gone === 'scope'
        ? t('Return the value itself, or keep the variable alive for as long as the pointer.', 'رجّع القيمة نفسها، أو خلي المتغير عايش طول ما الـ pointer محتاجه.')
        : gone === 'moved'
          ? t('Take the address again after adding items, or keep the position number instead.', 'خد العنوان تاني بعد ما تضيف عناصر، أو احتفظ برقم المكان بداله.')
          : t(`Set it to \`nullptr\` right after \`delete\`, and do not use it again.`, 'خليها `nullptr` بعد الـ `delete` على طول، وماتستخدمهاش تاني.'),
    });
  }
  const n = place.size();
  if (at < 0 || at >= n) {
    throw new CppError('runtime', line, t(
      n === 1 ? `\`${src}\` has walked past \`${place.name(0)}\`.` : `\`${src}\` points ${at < 0 ? 'before the first' : 'past the last'} of ${n} boxes.`,
      n === 1 ? `\`${src}\` عدّت \`${place.name(0)}\`.` : `\`${src}\` بتشاور ${at < 0 ? 'قبل أول' : 'بعد آخر'} صندوق، وهما ${n} بس.`,
    ), {
      why: t('That memory belongs to something else. Real C++ would read or damage it without a word.', 'الذاكرة دي بتاعة حاجة تانية. C++ الحقيقي هيقراها أو يخرّبها من غير ولا كلمة.'),
      fix: t('Stop when the pointer reaches the end.', 'اقف لما الـ pointer يوصل للآخر.'),
    });
  }
  if (place.row) c.rt.use(place.row, at);
  return place.box(at);
}

/** Moves a pointer along its row. One step past the last box is allowed, but only to stop there. */
function walk(p: Ptr, by: number, src: string, line: number): Ptr {
  const at = p.at + by;
  if (p.place && at >= 0 && at <= p.place.size()) return new Ptr(p.place, at);
  if (!p.place && !by) return p;
  throw new CppError('runtime', line, p.place
    ? t(`\`${src}\` walks out of \`${p.place.name(0).replace(/\[0\]$/, '')}\`.`, `\`${src}\` بتخرج بره \`${p.place.name(0).replace(/\[0\]$/, '')}\`.`)
    : t(`\`${src}\` starts from \`nullptr\`, so there is nowhere to go.`, `\`${src}\` بادئة من \`nullptr\`، فمفيش مكان تروحه.`), {
    why: p.place ? t(`It has ${p.place.size()} box(es). A pointer may go from the first one to just past the last one.`, `فيها ${p.place.size()} صندوق. الـ pointer ينفع يمشي من الأول لحد بعد الأخير بخطوة واحدة.`) : undefined,
  });
}

/** An array used as a value becomes a pointer to its first box. */
export function decay(e: Ex): Ex {
  if (!isPlainArray(e.type) || !e.loc) return e;
  const { loc } = e;
  return {
    ...e,
    type: ptrTo(itemType(e.type), e.isConst),
    loc: undefined,
    isConst: false,
    ev: (f) => {
      const home = loc(f);
      return new Ptr(placeOf(home.get() as List, labelOf(e, home)));
    },
  };
}

/** `&Player::age` is used as "give me the age of this one", so it becomes a small function that does it. */
const readers = new WeakMap<Expr, Expr>();
function memberReader(c: Compiler, e: Extract<Expr, { k: 'unary' }>): Expr | undefined {
  const { arg } = e;
  if (arg.k !== 'name') return undefined;
  const cut = arg.name.lastIndexOf('::');
  if (!arg.of && cut < 0) return undefined;
  const type = arg.of ? c.typeOf(arg.of, e.line) : undefined;
  const info = type ? classOf(type) : c.classNamed(arg.name.slice(0, cut));
  if (!info) return undefined;
  const name = arg.name.slice(cut + 1 && cut + 2);
  const field = info.all.find((x) => x.name === name);
  const method = findIn(info, name)?.fns;
  if (!field && (!method?.length || method[0].isStatic)) return undefined;
  const known = readers.get(e);
  if (known) return known;
  const at = { line: e.line, start: e.start, end: e.end };
  const it: Expr = { k: 'member', object: { k: 'name', name: '__it', std: false, ...at }, name, ...at };
  const value: Expr = field ? { k: 'group', inner: it, ...at } as unknown as Expr : { k: 'call', fn: it, args: [], ...at };
  const made: Expr = {
    k: 'lambda', captures: [], ...at,
    params: [{ name: '__it', line: e.line, type: { name: `=${info.name.startsWith('class ') ? '' : 'class '}${info.name}`, isConst: true, isRef: true } }],
    ret: field ? { name: 'auto', isConst: true, isRef: true } : undefined,
    body: { k: 'block', body: [{ k: 'return', value, ...at }], ...at } as never,
  };
  readers.set(e, made);
  return made;
}

/** `&x` */
export function addressOf(c: Compiler, e: Extract<Expr, { k: 'unary' }>, base: Base): Ex {
  const reader = memberReader(c, e);
  if (reader) return { ...c.expr(reader), ...base };
  const arg = c.expr(e.arg);
  if (arg.type === 'function' && arg.fns) return { ...arg, ...base };
  if (!arg.loc) {
    throw new CppError('type', e.line, t(`\`${arg.src}\` has no address.`, `\`${arg.src}\` ملهاش عنوان.`), {
      why: t('Only something that is kept in a box has a place in memory. This is just a value passing by.', 'اللي ليه مكان في الذاكرة هو اللي متخزن في صندوق. دي مجرد قيمة معدّية.'),
      fix: t('Store it in a variable first.', 'خزنها في متغير الأول.'),
    });
  }
  if (isPlainArray(arg.type) || !arg.loc) {
    throw new CppError('unsupported', e.line, t(`A pointer to a whole array is not supported here.`, 'pointer لـ array كاملة مش مدعوم هنا.'), {
      fix: t(`The array's name already gives its start: \`${arg.src}\` or \`&${arg.src}[0]\``, `اسم الـ array لوحده بيديك بدايتها: \`${arg.src}\` أو \`&${arg.src}[0]\``),
    });
  }
  const { loc } = arg;
  c.pointers = true;
  return {
    ...base,
    type: ptrTo(arg.type, arg.isConst),
    ev: (f) => {
      const at = loc(f);
      if (!at.place) throw c.notYet(base.src, e.line);
      return pointAt(at);
    },
    show: () => base.src,
  };
}

/** `*p` */
export function deref(c: Compiler, arg: Ex, base: Base): Ex {
  if (isFnPtr(arg.type)) return { ...arg, ...base };
  if (arg.type === 'text') {
    const ev = (f: Frame) => BigInt((String(arg.ev(f)).charCodeAt(0) << 24) >> 24);
    return { ...base, type: 'char', isConst: true, ev, show: () => base.src };
  }
  const p = decay(arg);
  if (!isPtr(p.type)) {
    throw new CppError('type', base.line, t(`\`${arg.src}\` is not a pointer, so \`*\` has nothing to follow.`, `\`${arg.src}\` مش pointer، فـ \`*\` مش هتلاقي حاجة تروحلها.`), {
      why: t(`It holds a \`${written(arg.type)}\` directly.`, `هي شايلة \`${written(arg.type)}\` على طول.`),
      fix: t(`Use \`${arg.src}\` without the \`*\`.`, `استخدم \`${arg.src}\` من غير \`*\`.`),
    });
  }
  const { type, isConst } = pointee(p.type);
  const loc = (f: Frame) => follow(c, p.ev(f) as Ptr, arg.src, base.line);
  return {
    ...base,
    type,
    isConst,
    loc,
    busy: arg.busy || Boolean(arg.calls) || undefined,
    ev: (f) => {
      const at = loc(f);
      const v = at.get();
      if (v !== undefined) return v;
      throw new CppError('runtime', base.line, t(`The box \`${arg.src}\` points at was never given a value.`, `الصندوق اللي \`${arg.src}\` بتشاور عليه لسه ماخدش أي قيمة.`), {
        why: t('It holds whatever was left in memory. Real C++ would use that random leftover.', 'فيه أي حاجة كانت متسابة في الذاكرة. C++ الحقيقي هيستخدم الرقم العشوائي ده.'),
        fix: t('Give it a value when you make it: `new int(0)` or `new int[n]{}`.', 'إديه قيمة وإنت بتعمله: `new int(0)` أو `new int[n]{}`.'),
      });
    },
    show: () => base.src,
  };
}

/** `p[i]` */
export function pointerItem(c: Compiler, object: Ex, index: Ex, base: Base): Ex {
  const moved: Ex = {
    ...object,
    loc: undefined,
    ev: (f) => {
      const p = object.ev(f) as Ptr;
      return new Ptr(p.place, p.at + Number(index.ev(f)));
    },
  };
  return { ...deref(c, { ...moved, src: base.src }, base), show: (f) => `${object.src}[${index.show(f)}]` };
}

/** `p + 2`, `p - q`, `p == q` and the other questions about pointers. */
export function pointerMath(c: Compiler, op: string, a: Ex, b: Ex, base: Base & { show: (f: Frame) => string }): Ex {
  const { line } = base;
  if (a.type === 'text' && isInt(b.type) && op === '+') {
    return { ...base, type: 'text', ev: (f) => later(String(a.ev(f)), Number(b.ev(f)), base.src, line) };
  }
  let [left, right] = [decay(a), decay(b)];
  if (right.fns && isFnPtr(left.type)) right = toPointer(c, right, left.type, line)!;
  if (left.fns && isFnPtr(right.type)) left = toPointer(c, left, right.type, line)!;
  if (isPtr(left.type) && isInt(right.type) && (op === '+' || op === '-')) {
    return { ...base, type: left.type, ev: (f) => walk(left.ev(f) as Ptr, Number(right.ev(f)) * (op === '+' ? 1 : -1), base.src, line) };
  }
  if (isInt(left.type) && isPtr(right.type) && op === '+') {
    return { ...base, type: right.type, ev: (f) => walk(right.ev(f) as Ptr, Number(left.ev(f)), base.src, line) };
  }
  const plain = (ty: Ty) => (isPtr(ty) ? pointee(ty).type : ty);
  const fits = left.type === 'nullptr' || right.type === 'nullptr' || plain(left.type) === plain(right.type);
  const compare = ['==', '!=', '<', '>', '<=', '>='].includes(op);
  if (fits && isPtr(left.type) && isPtr(right.type) && op === '-') {
    return {
      ...base,
      type: 'long long',
      ev: (f) => {
        const [p, q] = [left.ev(f) as Ptr, right.ev(f) as Ptr];
        if (p.place?.id !== q.place?.id) {
          throw new CppError('runtime', line, t('These two pointers are not in the same row.', 'الاتنين دول مش في نفس الصف.'), {
            why: t('The distance only means something inside one array.', 'المسافة ليها معنى جوه array واحدة بس.'),
          });
        }
        return BigInt(p.at - q.at);
      },
    };
  }
  if (fits && compare) {
    if ((op === '==' || op === '!=')) {
      return {
        ...base,
        type: 'bool',
        ev: (f) => {
          const [p, q] = [left.ev(f), right.ev(f)];
          const same = p instanceof Fun || q instanceof Fun ? (p as Fun).info === (q as Fun).info : (p as Ptr).same(q as Ptr);
          return same === (op === '==') ? 1n : 0n;
        },
      };
    }
    const type = plain(left.type);
    return {
      ...base,
      type: 'bool',
      ev: (f) => c.compare(op, c.rt.addressIn(left.ev(f) as Ptr, type), c.rt.addressIn(right.ev(f) as Ptr, type)),
    };
  }
  const [p, other] = isPtr(left.type) || isFnPtr(left.type) ? [left, right] : [right, left];
  throw new CppError('type', line, t(
    `\`${op}\` does not work between \`${written(left.type)}\` and \`${written(right.type)}\`.`,
    `\`${op}\` ماينفعش بين \`${written(left.type)}\` و\`${written(right.type)}\`.`,
  ), {
    why: t(`\`${p.src}\` holds an address, not the value at that address.`, `\`${p.src}\` شايلة عنوان، مش القيمة اللي في العنوان.`),
    fix: isPtr(p.type) && plain(p.type) === other.type ? t(`Follow it with a star: \`*${p.src}\``, `امشي وراها بنجمة: \`*${p.src}\``) : undefined,
  });
}

/** `p++`, `--p`, `p += 2` */
/** `const char*` is kept as the characters from where it stands, so moving it on drops some. */
function later(text: string, by: number, src: string, line: number): string {
  if (by >= 0 && by <= text.length) return text.slice(by);
  throw new CppError('runtime', line, t(`\`${src}\` walks out of the text.`, `\`${src}\` بيخرج برّه النص.`), {
    why: t('The text ends at its `\'\\0\'`. What comes after it belongs to somebody else.', 'النص بينتهي عند الـ `\'\\0\'` بتاعته. واللي بعدها بتاع حد تاني.'),
  });
}

export function movePointer(c: Compiler, target: Ex, op: string, by: Ex | undefined, prefix: boolean, base: Base): Ex {
  const loc = c.writable(target, base.line, t('You cannot move', 'ماينفعش تحرّك'));
  if (by && !isInt(by.type)) c.coerce(by, 'long long', base.line);
  if (op !== '+' && op !== '-') {
    throw new CppError('type', base.line, t(`\`${op}=\` means nothing for a pointer.`, `\`${op}=\` ملهاش معنى مع pointer.`));
  }
  return {
    ...base,
    type: target.type,
    loc: prefix ? loc : undefined,
    ev: (f) => {
      const at = loc(f);
      const old = (at.get() ?? target.ev(f)) as Ptr;
      const steps = (by ? Number(by.ev(f)) : 1) * (op === '+' ? 1 : -1);
      const now = target.type === 'text' ? later(String(old), steps, base.src, base.line) : walk(old, steps, base.src, base.line);
      c.store(at, now, target.type);
      return prefix ? now : old;
    },
    show: () => base.src,
  };
}

/** Turns `e` into a pointer or a function pointer, when C++ would. */
export function toPointer(c: Compiler, given: Ex, to: Ty, line: number): Ex | undefined {
  if (given.type === 'nullptr') return { ...given, type: to };
  if (isFnPtr(to)) {
    if (!given.fns) return undefined;
    const fn = given.fns.find((x) => fnType(x) === to);
    if (!fn) {
      throw new CppError('type', line, t(`\`${given.src}\` does not have the shape \`${written(to)}\`.`, `\`${given.src}\` مش على شكل \`${written(to)}\`.`), {
        why: t(`It is \`${given.fns.map((x) => written(fnType(x))).join('`, `')}\`. What it takes and what it gives back must match exactly.`, `هي \`${given.fns.map((x) => written(fnType(x))).join('`، `')}\`. لازم اللي بتاخده واللي بترجعه يبقوا مطابقين بالظبط.`),
      });
    }
    return functionValue(c, given, fn, line);
  }
  const e = decay(given);
  if (e.type === to) return e;
  if (e.literal && isInt(e.type) && e.src === '0') {
    c.warn(line, t('0 works here, but `nullptr` says what you mean.', 'الـ 0 شغالة هنا، بس `nullptr` بتقول قصدك بوضوح.'));
    return { ...e, type: to, ev: () => NULL };
  }
  const want = pointee(to);
  if (isPtr(e.type)) {
    const got = pointee(e.type);
    if (got.type === want.type && want.isConst) return { ...e, type: to, loc: undefined };
    const [from, base] = [classOf(got.type), classOf(want.type)];
    if (from && base && isKindOf(from, base) && from !== base && (want.isConst || !got.isConst)) {
      const way = baseAccess(from, base);
      if (way !== 'public' && !(c.self && isKindOf(c.self, from))) {
        throw new CppError('type', line, t(`\`${written(got.type)}\` keeps to itself that it is a \`${written(want.type)}\`.`, `\`${written(got.type)}\` مخبية إنها \`${written(want.type)}\`.`), {
          fix: t(`Write \`: public ${written(want.type)}\``, `اكتب \`: public ${written(want.type)}\``),
        });
      }
      return { ...e, type: to, loc: undefined };
    }
    if (got.type === want.type) {
      throw new CppError('type', line, t(
        `\`${e.src}\` may only look, so it cannot become a \`${written(to)}\`.`,
        `\`${e.src}\` مسموحلها تبص بس، فماينفعش تبقى \`${written(to)}\`.`,
      ), {
        why: t('That would let someone change a `const` value through the back door.', 'كده حد هيقدر يغير قيمة `const` من الباب الوراني.'),
        fix: t(`Use \`const ${written(to)}\`.`, `استخدم \`const ${written(to)}\`.`),
      });
    }
  }
  throw new CppError('type', line, t(
    `\`${e.src}\` is \`${written(e.type)}\`, but \`${written(to)}\` holds the address of a \`${written(want.type)}\`.`,
    `\`${e.src}\` نوعها \`${written(e.type)}\`، بس \`${written(to)}\` بتشيل عنوان \`${written(want.type)}\`.`,
  ), {
    fix: e.type === want.type
      ? given.loc
        ? t(`Take its address: \`&${e.src}\``, `خد عنوانها: \`&${e.src}\``)
        : t('Put it in a variable, and take the address of that.', 'حطها في متغير، وخد عنوانه.')
      : undefined,
  });
}

export function functionValue(c: Compiler, e: Ex, fn: FnInfo, line: number): Ex {
  if (!c.called.has(fn)) c.called.set(fn, line);
  return { ...e, type: fnType(fn), fns: undefined, loc: undefined, ev: () => new Fun(fn.name, fn.real ?? fn), show: () => e.src };
}

/* The heap */

export function makeNew(c: Compiler, e: Extract<Expr, { k: 'new' }>, base: Base): Ex {
  const { line } = e;
  const type = c.typeOf(e.type, line);
  const isLibrary = line >= LIBRARY_LINE;
  if (!isLibrary) c.pointers = true;
  // The nodes of a map and the counters of a shared_ptr are nobody's business.
  const hidden = isLibrary && /^class std::__/.test(type) ? true : undefined;
  const keep = (cell: Cell, isArray: boolean): Block => {
    const block: Block = { name: cell.name, cell, isArray, line: isLibrary ? c.rt.at : line, hidden, isOwned: isLibrary };
    c.rt.heap.push(block);
    c.rt.blocks.set(isArray ? (cell.value as List).buffer : cell, block);
    c.rt.addressOf(cell, cell.type);
    return block;
  };
  const name = () => (hidden ? 'node' : `heap #${++c.rt.made}`);
  if (e.count) {
    const count = c.coerce(c.expr(e.count), 'long long', line, 'pass');
    const fresh = isClass(type) && !e.list?.items.length ? blank(c, type, false, line, base.src) : undefined;
    const items = e.list?.items.map((x) => c.own(c.coerce(c.expr(x), type, line), type));
    return {
      ...base,
      type: ptrTo(type),
      ev: (f) => {
        const n = c.howMany(count.ev(f), line);
        const given = items?.map((x) => x.ev(f)) ?? [];
        const list = new List(Array.from({ length: n }, (_, i) => given[i] ?? (fresh ? fresh(f) : items ? zero(type) : untouched(type))));
        const cell = new Cell(name(), `${type}[${n}]`, false);
        cell.value = list;
        keep(cell, true);
        return new Ptr(placeOf(list, cell.name));
      },
      show: () => base.src,
    };
  }
  const value = c.initial(type, e.list, e.args, base);
  return {
    ...base,
    type: ptrTo(type),
    ev: (f) => {
      const cell = new Cell(name(), type, false);
      if (value?.into) value.into(f, cell);
      else cell.value = value ? value.ev(f) : untouched(type);
      keep(cell, false);
      return pointAt(cell);
    },
    show: () => base.src,
  };
}

export function doDelete(c: Compiler, e: Extract<Expr, { k: 'delete' }>, base: Base): Ex {
  const { line, many } = e;
  const p = c.expr(e.arg);
  if (!isPtr(p.type)) {
    throw new CppError('type', line, t(`\`delete\` takes a pointer, and \`${p.src}\` is a \`${written(p.type)}\`.`, `\`delete\` بتاخد pointer، و\`${p.src}\` نوعها \`${written(p.type)}\`.`), {
      why: t('Ordinary variables are cleaned up by themselves.', 'المتغيرات العادية بتتنضف لوحدها.'),
    });
  }
  let told: Text;
  return {
    ...base,
    type: 'void',
    ev: (f) => {
      const v = p.ev(f) as Ptr;
      if (!v.place) {
        told = t(`\`${p.src}\` is \`nullptr\`, so \`delete\` does nothing.`, `\`${p.src}\` فيها \`nullptr\`، فـ \`delete\` مش هتعمل حاجة.`);
        return 0n;
      }
      const block = c.rt.blocks.get(v.place.id);
      const wrong = (message: Text, more: { why?: Text; fix?: Text }) => new CppError('runtime', line, message, more);
      if (!block) {
        throw wrong(t(`\`${p.src}\` points at \`${v.place.name(v.at)}\`, which did not come from \`new\`.`, `\`${p.src}\` بتشاور على \`${v.place.name(v.at)}\`، ودي مش جاية من \`new\`.`), {
          why: t('Only what `new` gave you can be given back. The real program would crash.', 'اللي ينفع ترجعه هو اللي `new` إدتهولك بس. البرنامج الحقيقي هيقع.'),
          fix: t('Delete nothing you did not make with `new`.', 'ماتعملش `delete` لحاجة معملتهاش بـ `new`.'),
        });
      }
      if (v.place.gone()) {
        throw wrong(t(`\`${p.src}\` was already deleted.`, `\`${p.src}\` اتعملها delete قبل كده.`), {
          why: t('Giving the same memory back twice breaks the heap. The real program would crash, now or later.', 'لما ترجّع نفس الذاكرة مرتين الـ heap بيخرب. البرنامج الحقيقي هيقع، دلوقتي أو بعدين.'),
          fix: t('Delete once, then set the pointer to `nullptr`. Deleting `nullptr` is harmless.', 'اعمل `delete` مرة واحدة، وبعدها خلي الـ pointer بـ `nullptr`. مسح `nullptr` مش بيضر.'),
        });
      }
      if (v.at) {
        throw wrong(t(`\`${p.src}\` has moved away from the start of its memory.`, `\`${p.src}\` اتحركت من بداية الذاكرة بتاعتها.`), {
          why: t('`delete[]` needs exactly the address that `new` gave.', '`delete[]` محتاجة نفس العنوان اللي `new` إدته بالظبط.'),
          fix: t('Keep the first address in a pointer that never moves.', 'احتفظ بأول عنوان في pointer مش بيتحرك.'),
        });
      }
      if (block.isArray !== many) {
        throw wrong(many
          ? t(`\`${p.src}\` is a single value, so it needs \`delete\` without \`[]\`.`, `\`${p.src}\` قيمة واحدة، فمحتاجة \`delete\` من غير \`[]\`.`)
          : t(`\`${p.src}\` was made with \`new[]\`, so it needs \`delete[]\`.`, `\`${p.src}\` معمولة بـ \`new[]\`، فمحتاجة \`delete[]\`.`), {
          why: t('The two pairs must match. Mixing them has no defined result.', 'كل واحدة ليها اللي يناسبها. لو خلطتهم C++ مش ضامنة إيه اللي هيحصل.'),
        });
      }
      const type = block.isArray ? block.cell.type : pointee(p.type).type;
      const held = block.cell.value;
      const cls = classOf(type);
      if (cls && held instanceof Obj && held.cls !== cls && !cls.table.has('~')) {
        c.rt.warn({
          kind: 'warning', line,
          message: t(`This deletes a \`${written(held.cls.name)}\` as if it were only a \`${written(cls.name)}\`.`, `كده بتمسح \`${written(held.cls.name)}\` كأنها \`${written(cls.name)}\` بس.`),
          why: t('The destructor of the base is not `virtual`, so the derived one never runs. C++ promises nothing here.', 'الـ destructor بتاع الـ base مش `virtual`، فبتاع الـ derived مش هيشتغل. وC++ مش ضامنة أي حاجة هنا.'),
          fix: t(`Write \`virtual ~${written(cls.name)}() = default;\` in the base.`, `اكتب \`virtual ~${written(cls.name)}() = default;\` في الـ base.`),
        });
      }
      endVal(c, type, held, block.cell);
      c.rt.release(block, line);
      told = t(`Give \`${block.name}\` back. \`${p.src}\` still holds the old address.`, `رجّعنا \`${block.name}\`. و\`${p.src}\` لسه شايلة العنوان القديم.`);
      return 0n;
    },
    tells: () => told,
    show: () => base.src,
  };
}

/* Sizes and limits */

export function sizeOf(c: Compiler, e: Extract<Expr, { k: 'sizeof' }>, base: Base): Ex {
  let size: number;
  if (e.type) size = bytes(c.typeOf(e.type, e.line));
  else {
    const arg = c.expr(e.arg!);
    if (isOpenArray(arg.type)) {
      c.warn(e.line, t(`\`${arg.src}\` is only an address here, so this is the size of a pointer.`, `\`${arg.src}\` هنا مجرد عنوان، فده حجم pointer بس.`), {
        why: t('An array forgets its size when it is handed to a function.', 'الـ array بتنسى عددها لما تتبعت لدالة.'),
      });
    }
    size = arg.type === 'text' && arg.literal ? (arg.ev({ fn: '', slots: [], live: [] }) as string).length + 1 : isOpenArray(arg.type) ? 8 : bytes(arg.type);
  }
  return { ...base, type: 'unsigned long long', ev: () => BigInt(size), show: () => base.src };
}

export const LIMITS = {
  max: (ty: Ty) => {
    const info = INTS[ty];
    if (ty === 'bool') return 1n;
    if (info) return 2n ** BigInt(info.bits - (info.signed ? 1 : 0)) - 1n;
    return ty === 'float' ? Math.fround(3.4028234663852886e38) : Number.MAX_VALUE;
  },
  min: (ty: Ty) => {
    const info = INTS[ty];
    if (info) return info.signed ? -(2n ** BigInt(info.bits - 1)) : 0n;
    return ty === 'float' ? 1.1754943508222875e-38 : 2.2250738585072014e-308;
  },
  lowest: (ty: Ty): bigint | number => (isFloat(ty) ? -LIMITS.max(ty) : LIMITS.min(ty)),
  epsilon: (ty: Ty) => (ty === 'float' ? 2 ** -23 : isFloat(ty) ? Number.EPSILON : 0n),
  infinity: (ty: Ty) => (isFloat(ty) ? Infinity : 0n),
};

export function limits(c: Compiler, e: Extract<Expr, { k: 'limits' }>, base: Base): Ex {
  c.needs('limits', 'std::numeric_limits', e.line);
  const type = c.typeOf(e.type, e.line);
  const find = LIMITS[e.what as keyof typeof LIMITS] as ((ty: Ty) => Val) | undefined;
  if (!find || !(isInt(type) || isFloat(type))) throw c.notYet(base.src, e.line);
  const v = find(type);
  return { ...base, type, ev: () => v, show: () => base.src };
}

/** The older names for the same numbers, from <climits>. */
export const CLIMITS: Record<string, [Ty, bigint | number]> = {
  INT_MAX: ['int', 2147483647n], INT_MIN: ['int', -2147483648n], UINT_MAX: ['unsigned int', 4294967295n],
  LLONG_MAX: ['long long', 2n ** 63n - 1n], LLONG_MIN: ['long long', -(2n ** 63n)], ULLONG_MAX: ['unsigned long long', 2n ** 64n - 1n],
  CHAR_BIT: ['int', 8n], SHRT_MAX: ['int', 32767n], SHRT_MIN: ['int', -32768n],
};

/* Bits */

export const BIT_OPS = ['&', '|', '^', '<<', '>>'];

export function bitMath(op: string, a: bigint, b: bigint, type: Ty, src: string, line: number): bigint {
  if (op === '&') return wrap(a & b, type);
  if (op === '|') return wrap(a | b, type);
  if (op === '^') return wrap(a ^ b, type);
  const { bits } = INTS[type]!;
  if (b < 0n || b >= BigInt(bits)) {
    throw new CppError('runtime', line, t(`\`${src}\` moves the bits ${b} places, but \`${written(type)}\` only has ${bits}.`, `\`${src}\` بتحرك الـ bits ‏${b} مكان، بس \`${written(type)}\` فيه ${bits} بس.`), {
      why: t('C++ does not say what happens then.', 'C++ مش بتقول إيه اللي هيحصل ساعتها.'),
    });
  }
  return wrap(op === '<<' ? a << b : a >> b, type);
}

/** A number, or text made of 0 and 1, as a `std::bitset`. */
export function toBits(c: Compiler, e: Ex, to: Ty, line: number): Ex {
  const n = Number(to.slice(12, -1));
  c.needs('bitset', 'std::bitset', line);
  if (isInt(e.type)) {
    return { ...e, type: to, loc: undefined, ev: (f) => BigInt.asUintN(n, e.ev(f) as bigint).toString(2).padStart(n, '0') };
  }
  const text = c.coerce(e, 'std::string', line);
  return {
    ...text,
    type: to,
    loc: undefined,
    ev: (f) => {
      const s = text.ev(f) as string;
      if (/^[01]*$/.test(s)) return s.slice(0, n).padStart(n, '0');
      throw new CppError('runtime', line, t('A `std::bitset` can only read 0s and 1s.', 'الـ `std::bitset` بتقرا 0 و1 بس.'));
    },
  };
}

export function bitsMethod(c: Compiler, name: string, object: Ex, args: Ex[], base: Base & { show: (f: Frame) => string }): Ex {
  const { line } = base;
  const n = Number(object.type.slice(12, -1));
  const bits = (f: Frame) => object.ev(f) as string;
  const need = (k: number) => c.arity(`.${name}`, args.length, k, line);
  const size: Ty = 'unsigned long long';
  switch (name) {
    case 'to_string':
      need(0);
      return { ...base, type: 'std::string', ev: bits };
    case 'count':
      need(0);
      return { ...base, type: size, ev: (f) => BigInt(bits(f).replace(/0/g, '').length) };
    case 'size':
      need(0);
      return { ...base, type: size, ev: () => BigInt(n) };
    case 'to_ulong':
    case 'to_ullong':
      need(0);
      return { ...base, type: size, ev: (f) => BigInt(`0b${bits(f)}`) };
    case 'any':
    case 'none':
    case 'all':
      need(0);
      return { ...base, type: 'bool', ev: (f) => ((name === 'any' ? bits(f).includes('1') : name === 'none' ? !bits(f).includes('1') : !bits(f).includes('0')) ? 1n : 0n) };
    case 'test':
      need(1);
      return bitAt(c, object, args[0], base);
    case 'set':
    case 'reset':
    case 'flip': {
      const loc = c.writable(object, line, t('You cannot change', 'ماينفعش تغير'));
      const at = args[0] && c.coerce(args[0], 'long long', line, 'pass');
      const on = args[1] && c.condition(args[1]);
      let now = '';
      return {
        ...base,
        type: 'void',
        ev: (f) => {
          const old = bits(f);
          const i = at && place(n, Number(at.ev(f)), line);
          const put = (bit: string) => (name === 'flip' ? (bit === '1' ? '0' : '1') : name === 'reset' || (on && !on.ev(f)) ? '0' : '1');
          now = Array.from(old, (bit, k) => (i === undefined || k === i ? put(bit) : bit)).join('');
          loc(f).set(now);
          return 0n;
        },
        tells: () => t(`\`${object.src}\` is now ${now}.`, `\`${object.src}\` بقت ${now}.`),
      };
    }
    default:
      throw c.notYet(`.${name}()`, line);
  }
}

/** Bit 0 is the one on the right. */
const place = (n: number, i: number, line: number) => {
  if (i >= 0 && i < n) return n - 1 - i;
  throw new CppError('runtime', line, t(`There is no bit ${i}. They go from 0 to ${n - 1}.`, `مفيش bit رقمه ${i}. هما من 0 لـ ${n - 1}.`));
};

export function bitAt(c: Compiler, object: Ex, index: Ex, base: Base & { show: (f: Frame) => string }): Ex {
  const n = Number(object.type.slice(12, -1));
  const i = c.coerce(index, 'long long', base.line, 'pass');
  const at = (f: Frame) => place(n, Number(i.ev(f)), base.line);
  const { loc } = object;
  return {
    ...base,
    type: 'bool',
    isConst: object.isConst,
    loc: loc && ((f) => {
      const home = loc(f);
      const k = at(f);
      return {
        label: base.src,
        get: () => BigInt((home.get() as string)[k]),
        set: (v) => {
          const old = home.get() as string;
          home.set(old.slice(0, k) + (convert(v, 'bool') ? '1' : '0') + old.slice(k + 1));
        },
      };
    }),
    ev: (f) => BigInt((object.ev(f) as string)[at(f)]),
  };
}
