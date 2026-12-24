import { classOf } from './classes.ts';
import type { Ex } from './model.ts';
import type { Compiler } from './run.ts';
import { type In, Obj, Out, type Val } from './values.ts';

/** The library's own streams, and which way the text can go. */
const OUT = ['ofstream', 'ostringstream', 'stringstream', 'fstream'];
const IN = ['ifstream', 'istringstream', 'stringstream', 'fstream'];

/** The one place that knows how the C++ side of a stream keeps its text. */
const part = (o: Obj, name: string) => {
  for (const [field, loc] of o.fields) if ((field as { name: string }).name === name) return loc;
  throw new Error(`no ${name}`);
};
const views = new WeakMap<Obj, { in: In; out?: Out }>();

const viewOf = (o: Obj): { in: In; out?: Out } => {
  const known = views.get(o);
  if (known) return known;
  const flag = (name: string) => ({ get: () => part(o, name).get() === 1n, set: (v: boolean) => part(o, name).set(v ? 1n : 0n) });
  const [bad, end] = [flag('__bad'), flag('__eof')];
  const made = {
    in: {
      isIn: true as const,
      name: 'stream',
      get text() { return part(o, '__text').get() as string; },
      get pos() { return Number(part(o, '__at').get()); },
      set pos(v: number) { part(o, '__at').set(BigInt(v)); },
      get failed() { return bad.get(); },
      set failed(v: boolean) { bad.set(v); },
      get eof() { return end.get(); },
      set eof(v: boolean) { end.set(v); },
    },
  };
  views.set(o, made);
  return made;
};

/** Plain names: `./a.txt` and `a.txt` are the same file. */
export const tidyPath = (name: string) => name.replace(/\\/g, '/').replace(/\/+/g, '/').replace(/^(\.\/)+/, '').replace(/(.)\/$/, '$1');

/** A file or a string stream, seen as the plain `std::ostream` or `std::istream` it is built on. */
export function streamView(c: Compiler, e: Ex, want: 'ostream' | 'istream'): Ex | undefined {
  const cls = classOf(e.type);
  if (!cls) return undefined;
  const fits = (want === 'ostream' ? OUT : IN).some((name) => cls.name === `std::${name}` || cls.bases.some((b) => b.cls.name === `std::${name}`));
  if (!fits) return undefined;
  const at = (v: Val | undefined): Val => {
    const o = v as Obj;
    const view = viewOf(o);
    if (want === 'istream') return view.in;
    view.out ??= new Out((text) => {
      const { rt } = c;
      if (view.in.failed) return;
      const file = part(o, '__name').get() as string;
      if (file && part(o, '__open').get() !== 1n) {
        view.in.failed = true;
        return;
      }
      rt.said += text;
      if (file) rt.save(file, (rt.files.get(file) ?? '') + text);
      else part(o, '__text').set((part(o, '__text').get() as string) + text);
    });
    return view.out;
  };
  const ev = (f: Parameters<Ex['ev']>[0]) => at(e.loc ? e.loc(f).get() : e.ev(f));
  return {
    src: e.src,
    line: e.line,
    type: want,
    isConst: e.isConst,
    parts: want === 'ostream' ? [] : undefined,
    show: () => e.src,
    ev,
    loc: (f) => {
      const v = ev(f);
      return c.streamLoc(e.src, () => v);
    },
  };
}
