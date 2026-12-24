import type { Text } from './text.ts';

/**
 * syntax / type: a real compiler rejects this too.
 * link: every file is fine alone, but they do not fit together.
 * runtime: compiles, but goes wrong while running.
 * unsupported: valid C++ that this small engine does not cover.
 * warning: the program runs, but probably not the way its author meant.
 */
export type ErrorKind = 'syntax' | 'type' | 'link' | 'runtime' | 'unsupported' | 'warning';

export interface Diagnostic {
  kind: ErrorKind;
  line: number;
  /** Which file the line is in, when the program has several. */
  file?: string;
  message: Text;
  why?: Text;
  fix?: Text;
}

export class CppError extends Error {
  readonly diagnostic: Diagnostic;

  constructor(kind: ErrorKind, line: number, message: Text, more: { why?: Text; fix?: Text } = {}) {
    super(message.en);
    this.diagnostic = { kind, line, message, ...more };
  }
}

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

/** Closest known name to a misspelled one, or undefined when nothing is close. */
export function closest(name: string, known: Iterable<string>): string | undefined {
  let best: string | undefined;
  let bestScore = Infinity;
  for (const k of known) {
    if (k.toLowerCase() === name.toLowerCase()) return k;
    const d = distance(name.toLowerCase(), k.toLowerCase());
    if (d < bestScore) {
      best = k;
      bestScore = d;
    }
  }
  return bestScore <= Math.max(1, Math.floor(name.length / 3)) ? best : undefined;
}
