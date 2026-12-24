/**
 * A program made of several files is kept as one text, where a line like `//@file shapes.h` starts each file.
 * That way a draft, a solution or a check stays one string everywhere, and positions in it stay unique.
 */
export interface SourceFile {
  name: string;
  text: string;
  /** Where its text starts in the whole program. */
  start: number;
  /** The number of its first line in the whole program. */
  firstLine: number;
}

const MARK = /^\/\/@file (.+)\n/gm;

export const hasFiles = (source: string) => source.startsWith('//@file ');

export const joinFiles = (files: { name: string; text: string }[]) =>
  files.map((f) => `//@file ${f.name}\n${f.text}\n`).join('');

/** An earlier answer, plus the files that only the next step brings. */
export function carryOver(answer: string, start: string): string {
  if (!hasFiles(answer) || !hasFiles(start)) return answer;
  const old = splitFiles(answer);
  return joinFiles([...old, ...splitFiles(start).filter((f) => !old.some((o) => o.name === f.name))]);
}

export function splitFiles(source: string): SourceFile[] {
  const marks = [...source.matchAll(MARK)];
  let line = 1;
  let seen = 0;
  return marks.map((m, i) => {
    const start = m.index + m[0].length;
    line += source.slice(seen, start).split('\n').length - 1;
    seen = start;
    const text = source.slice(start, marks[i + 1]?.index ?? source.length).replace(/\n$/, '');
    return { name: m[1], text, start, firstLine: line };
  });
}

/** Everything that is not code is simply there on the disk when the program starts. */
export const isCode = (name: string) => /\.(cpp|h|hpp|cppm)$/.test(name);

/** Which file a line of the whole program is in, and its number there. */
export function locate(files: SourceFile[], line: number): { file: string; line: number } | undefined {
  for (let i = files.length - 1; i >= 0; i--) {
    if (line >= files[i].firstLine) return { file: files[i].name, line: line - files[i].firstLine + 1 };
  }
  return undefined;
}
