import { fromBytes, printValue, type Ty, type Val, isFloat, INTS, isChar } from './values.ts';

/* `std::format`: reading "{:>8.2f}" and putting one value into it. */

export interface Spec {
  fill: string;
  align?: '<' | '>' | '^';
  sign?: '+' | ' ';
  alt?: boolean;
  zero?: boolean;
  width?: number | { arg: number };
  precision?: number | { arg: number };
  type: string;
}
export type Piece = string | { arg: number; spec: Spec };
/** What is wrong with the text, in a word. */
export type Wrong = 'open' | 'close' | 'spec' | 'mixed';

export function readFormat(s: string): Piece[] | Wrong {
  const out: Piece[] = [];
  let text = '';
  let next = 0;
  let counted: boolean | undefined;
  const argAt = (digits: string): number | undefined => {
    const own = digits === '';
    if (counted !== undefined && counted !== own) return undefined;
    counted = own;
    return own ? next++ : Number(digits);
  };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if ((c === '{' || c === '}') && s[i + 1] === c) {
      text += c;
      i++;
      continue;
    }
    if (c === '}') return 'close';
    if (c !== '{') {
      text += c;
      continue;
    }
    const m = /^\{(\d*)(?::((?:[^{}]|\{\d*\})*))?\}/.exec(s.slice(i));
    if (!m) return 'open';
    const arg = argAt(m[1]);
    if (arg === undefined) return 'mixed';
    const x = /^(?:(.)(?=[<>^]))?([<>^])?([+\- ])?(#)?(0)?(\d+|\{\d*\})?(?:\.(\d+|\{\d*\}))?L?([a-zA-Z?])?$/su.exec(m[2] ?? '');
    if (!x) return 'spec';
    const size = (y: string | undefined) => {
      if (y === undefined) return undefined;
      if (y[0] !== '{') return Number(y);
      const at = argAt(y.slice(1, -1));
      return at === undefined ? undefined : { arg: at };
    };
    const spec: Spec = { fill: x[1] ?? ' ', align: x[2] as Spec['align'], sign: x[3] === '-' ? undefined : x[3] as Spec['sign'], alt: Boolean(x[4]), zero: Boolean(x[5]) && !x[2], width: size(x[6]), precision: size(x[7]), type: x[8] ?? '' };
    if (text) out.push(text);
    text = '';
    out.push({ arg, spec });
    i += m[0].length - 1;
  }
  if (text) out.push(text);
  return out;
}

/** Which letters a kind of value understands. */
export function allowed(ty: Ty): string {
  if (ty === 'bool') return 'sdxXbBo';
  if (isChar(ty)) return 'cdxXbBo?';
  if (isFloat(ty)) return 'fFeEgGaA';
  if (INTS[ty]) return 'dxXbBoc';
  return 's?';
}

/** The shortest text that still means exactly this number. */
function shortest(v: number, ty: Ty): string {
  if (Number.isNaN(v)) return 'nan';
  if (!Number.isFinite(v)) return v < 0 ? '-inf' : 'inf';
  let exact = Math.abs(v).toExponential();
  if (ty === 'float') {
    for (let p = 0; p < 9; p++) {
      exact = Math.abs(v).toExponential(p);
      if (Math.fround(Number(exact)) === Math.fround(Math.abs(v))) break;
    }
  }
  const [mantissa, e] = exact.split('e');
  const digits = mantissa.replace('.', '');
  const at = Number(e);
  const sci = `${mantissa}e${at < 0 ? '-' : '+'}${String(Math.abs(at)).padStart(2, '0')}`;
  const plain = at < 0 ? `0.${'0'.repeat(-at - 1)}${digits}` : digits.length <= at + 1 ? digits.padEnd(at + 1, '0') : `${digits.slice(0, at + 1)}.${digits.slice(at + 1)}`;
  return (v < 0 || Object.is(v, -0) ? '-' : '') + (plain.length <= sci.length ? plain : sci);
}

const BASES: Record<string, [base: number, prefix: string]> = { x: [16, '0x'], X: [16, '0X'], b: [2, '0b'], B: [2, '0B'], o: [8, '0'] };

/** One value the way its spec asks for. `width` and `precision` are already numbers. */
export function formatOne(v: Val | string, ty: Ty, spec: Spec, width = 0, precision?: number): string {
  let body: string;
  let sign = '';
  let isNum = true;
  const kind = spec.type;
  if (typeof v === 'string') {
    body = precision === undefined ? v : v.slice(0, precision);
    isNum = false;
  } else if (typeof v === 'number') {
    const how = kind.toLowerCase();
    if (!Number.isFinite(v) || (!how && precision === undefined)) body = shortest(v, ty);
    else if (how === 'f') body = v.toFixed(precision ?? 6);
    else if (how === 'e') body = v.toExponential(precision ?? 6).replace(/e([+-])(\d)$/, 'e$10$2');
    else body = printValue(v, 'double', { precision: precision || (precision === 0 ? 1 : 6), fixed: false, boolalpha: false });
    if (/^-/.test(body)) {
      sign = '-';
      body = body.slice(1);
    }
    if (kind && kind !== how) body = body.toUpperCase();
  } else if (ty === 'bool' && (!kind || kind === 's')) {
    body = v ? 'true' : 'false';
    isNum = false;
  } else if (kind === 'c' || (isChar(ty) && !kind)) {
    body = String.fromCharCode(Number(BigInt.asUintN(8, v as bigint)));
    isNum = false;
  } else {
    let n = v as bigint;
    if (n < 0n) {
      sign = '-';
      n = -n;
    }
    const [base, prefix] = BASES[kind] ?? [10, ''];
    body = n.toString(base);
    if (kind === 'X') body = body.toUpperCase();
    if (spec.alt && base !== 10 && !(base === 8 && n === 0n)) sign += prefix;
  }
  if (isNum && spec.sign && !sign.startsWith('-')) sign = spec.sign + sign;
  if (isNum && spec.zero) return sign + body.padStart(width - sign.length, '0');
  const all = sign + body;
  const missing = Math.max(0, width - [...fromBytes(all)].length);
  const align = spec.align ?? (isNum ? '>' : '<');
  const before = align === '>' ? missing : align === '^' ? Math.floor(missing / 2) : 0;
  return spec.fill.repeat(before) + all + spec.fill.repeat(missing - before);
}
