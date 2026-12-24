import { joinFiles } from '../../engine/cpp/files.ts';
import { t, type Text } from '../../engine/cpp/text.ts';

export { t };

/** Several paragraphs. */
export const p = (en: string[], ar: string[]): Text => t(en.join('\n\n'), ar.join('\n\n'));

const indent = (body: string) =>
  body.replace(/^\n|\n\s*$/g, '').split('\n').map((l) => (l ? `  ${l}` : l)).join('\n');

const wrap = (body: string, headers: string[]) =>
  `${['iostream', ...headers].map((h) => `#include <${h}>`).join('\n')}\n\nint main() {\n${indent(body)}\n  return 0;\n}\n`;

/** A full program around some lines, written exactly as C++ (so \n stays \n). */
export const main = (s: TemplateStringsArray, ...v: string[]) => wrap(String.raw(s, ...v), []);
export const mainWith = (...headers: string[]) => (s: TemplateStringsArray, ...v: string[]) => wrap(String.raw(s, ...v), headers);
export const cpp = String.raw;

/** A program in several files. The first one is open when the step starts. */
export const files = (all: Record<string, string>) =>
  joinFiles(Object.entries(all).map(([name, text]) => ({ name, text: text.trim() })));

/** A full program with functions of its own above `main`. */
export const program = (functions: string, body: string, ...headers: string[]) =>
  wrap(body, headers).replace('int main', () => `${functions.trim()}\n\nint main`);
