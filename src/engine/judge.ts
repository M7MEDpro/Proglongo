import type { Check, Step } from '../data/lessons/types.ts';
import { lex } from './cpp/lexer.ts';
import { hasFiles, isCode, splitFiles } from './cpp/files.ts';
import { read, runCpp, type RunResult } from './cpp/run.ts';
import type { Text } from './cpp/text.ts';

export type Verdict =
  | { kind: 'pass'; run: RunResult }
  | { kind: 'error'; run: RunResult; input: string }
  /** It ran, but the screen is not what this case needs. */
  | { kind: 'wrong'; run: RunResult; input: string; expected: string; got: string; hidden: boolean }
  /** `main` works, but the function itself fails when we call it with other values. */
  | { kind: 'call'; run: RunResult; call: string; expected: string; got: string; error?: RunResult['error'] }
  /** Right screen, but the piece being practised is missing. */
  | { kind: 'unused'; run: RunResult; say: Text }
  /** An open step where nothing new was printed. */
  | { kind: 'same'; run: RunResult };

/** Spaces at line ends and blank lines at the end are invisible, so they never count. */
export const tidy = (screen: string) => screen.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');

/** The full program for an "arrange" step with the pieces in the given order. */
export const assemble = (s: Extract<Step, { kind: 'arrange' }>, pieces: string[]) =>
  s.before + pieces.map((x) => (s.lines && s.before ? `  ${x}` : x)).join(s.lines ? '\n' : ' ') + s.after;

/** Every line that starts with `#`, with single spaces. */
const commands = (code: string) => (code.match(/^[ \t]*#.*$/gm) ?? []).map((l) => l.trim().replace(/\s+/g, ' '));

const words = (code: string) => lex(code).tokens.slice(0, -1).map((k) => k.text);

/** Is this piece of C++ in the program? `math.h: int add` looks only in that file. */
export function contains(source: string, piece: string): boolean {
  const [, home, rest] = piece.match(/^([\w.]+\.(?:h|cpp)): ([\s\S]+)$/) ?? [];
  if (home) return hasFiles(source) && splitFiles(source).some((f) => f.name === home && contains(f.text, rest));
  if (piece.startsWith('#')) return commands(source).includes(piece);
  const code = hasFiles(source) ? splitFiles(source).filter((f) => isCode(f.name)).map((f) => f.text).join('\n') : source;
  const [all, want] = [words(code), words(piece)];
  return all.some((_, i) => want.every((w, j) => all[i + j] === w));
}

/** The same program with other lines inside `main`. */
export function withMain(source: string, body: string): string {
  const main = read(source).flatMap((x) => x.items).find((x) => x.k === 'function' && x.name === 'main');
  if (!main) return source;
  return `${source.slice(0, main.start)}int main() {\n  ${body}\n}${source.slice(main.end)}`;
}

export function judge(source: string, check: Check, typed = ''): Verdict {
  const run = runCpp(source, typed);
  const cases = check.cases ?? [];
  if (run.error && (!run.readsInput || !cases.length || typed.trim() || run.error.kind !== 'runtime')) {
    return { kind: 'error', run, input: typed };
  }

  for (const c of cases) {
    const input = c.input ?? '';
    const r = runCpp(source, input);
    // Tell the learner when the failing input is one they did not type themselves.
    const hidden = c.input !== undefined && c.input.trim() !== typed.trim();
    if (r.error) return { kind: 'error', run: r, input };
    if (tidy(r.output) !== tidy(c.output)) {
      return { kind: 'wrong', run: r, input, expected: tidy(c.output), got: tidy(r.output), hidden };
    }
  }

  for (const { code, prints } of check.calls ?? []) {
    const r = runCpp(withMain(source, code));
    if (r.error || tidy(r.output) !== tidy(prints)) {
      return { kind: 'call', run, call: code, expected: tidy(prints), got: tidy(r.output), error: r.error };
    }
  }

  if (check.differentFrom !== undefined) {
    const now = tidy(run.output);
    if (!now || now === tidy(check.differentFrom)) return { kind: 'same', run };
  }

  for (const use of check.uses ?? []) {
    const options = Array.isArray(use.code) ? use.code : [use.code];
    if (!options.some((o) => contains(source, o))) return { kind: 'unused', run, say: use.say };
  }
  return { kind: 'pass', run };
}
