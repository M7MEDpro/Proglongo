import { CppError, closest } from './errors.ts';
import { hasFiles, splitFiles } from './files.ts';
import { lex, type LexResult, type Token } from './lexer.ts';
import { t } from './text.ts';

/** One `.cpp` file with everything it includes already pasted in: what the compiler really reads. */
export interface Unit {
  file?: string;
  tokens: Token[];
  /** Libraries, no matter which file asked for them. */
  includes: LexResult['includes'];
  /** Names made with `#define`. */
  defines: Set<string>;
}

const MAX_NESTED = 30;

export function preprocess(source: string): Unit[] {
  if (!hasFiles(source)) {
    const whole = { name: '', start: 0, text: source, firstLine: 1 };
    return [paste(source, [whole], whole.name)];
  }
  const files = splitFiles(source);
  return files.filter((f) => f.name.endsWith('.cpp')).map((f) => ({ ...paste(source, files, f.name), file: f.name }));
}

function paste(source: string, files: ReturnType<typeof splitFiles>, entry: string): Unit {
  const tokens: Token[] = [];
  const includes: Unit['includes'] = [];
  const macros = new Map<string, Token[]>();
  const once = new Set<string>();
  let end: Token | undefined;

  const add = (tok: Token, using: string[] = []) => {
    const macro = tok.kind === 'id' && !using.includes(tok.text) ? macros.get(tok.text) : undefined;
    if (!macro) tokens.push(tok);
    // The pieces of a macro sit where its name was written, so messages point there.
    else for (const x of macro) add({ ...x, line: tok.line, start: tok.start, end: tok.end }, [...using, tok.text]);
  };

  const visit = (name: string, depth: number, from: number) => {
    const file = files.find((f) => f.name === name)!;
    if (once.has(name)) return;
    if (depth > MAX_NESTED) {
      throw new CppError('syntax', from, t(
        `\`${name}\` ends up including itself, again and again.`,
        `\`${name}\` بتعمل include لنفسها، ومش بتخلص.`,
      ), {
        why: t('`#include` pastes the file right here, and the pasted text includes it once more.', '`#include` بتلزق الملف هنا، والكلام اللي اتلزق بيعمل include تاني.'),
        fix: t('Put `#pragma once` on the first line of every header.', 'حط `#pragma once` في أول سطر من كل header.'),
      });
    }
    const { tokens: own, directives } = lex(source, file.start, file.start + file.text.length, file.firstLine);
    /** One entry for each open `#ifdef`: is this part being read? */
    const open: { line: number; on: boolean }[] = [];
    const on = () => open.every((x) => x.on);
    let next = 0;
    for (const [i, tok] of own.entries()) {
      while (directives[next]?.at === i) {
        const d = directives[next++];
        if (d.kind === 'ifdef' || d.kind === 'ifndef') {
          open.push({ line: d.line, on: macros.has(d.name) === (d.kind === 'ifdef') });
        } else if (d.kind === 'else' || d.kind === 'endif') {
          const last = open[open.length - 1];
          if (!last) {
            throw new CppError('syntax', d.line, t(`This \`#${d.kind}\` has no \`#ifndef\` before it.`, `الـ \`#${d.kind}\` دي ملهاش \`#ifndef\` قبلها.`));
          }
          if (d.kind === 'else') last.on = !last.on;
          else open.pop();
        } else if (!on()) {
          continue;
        } else if (d.kind === 'once') {
          once.add(name);
        } else if (d.kind === 'define') {
          macros.set(d.name, d.value ?? []);
        } else if (d.kind === 'undef') {
          macros.delete(d.name);
        } else if (files.some((f) => f.name === d.name) && entry) {
          if (!d.quoted) {
            throw new CppError('syntax', d.line, t(
              `\`<${d.name}>\` looks for a library, and \`${d.name}\` is your own file.`,
              `\`<${d.name}>\` بتدوّر على مكتبة، و\`${d.name}\` ده ملف بتاعك.`,
            ), {
              why: t('`< >` searches where the libraries are installed. `" "` searches your project first.', '`< >` بتدوّر في مكان المكتبات المتسطبة. و`" "` بتدوّر في مشروعك الأول.'),
              fix: t(`Write \`#include "${d.name}"\``, `اكتب \`#include "${d.name}"\``),
            });
          }
          visit(d.name, depth + 1, d.line);
        } else if (d.quoted && /\.(h|hpp|cpp)$/.test(d.name)) {
          const guess = closest(d.name, files.map((f) => f.name).filter(Boolean));
          throw new CppError('syntax', d.line, t(`There is no file called \`${d.name}\`.`, `مفيش ملف اسمه \`${d.name}\`.`), {
            why: t('The name has to match the file exactly, letter by letter.', 'الاسم لازم يطابق اسم الملف بالحرف.'),
            fix: guess ? t(`Did you mean \`"${guess}"\`?`, `قصدك \`"${guess}"\`؟`) : undefined,
          });
        } else {
          includes.push({ name: d.name, line: d.line });
        }
      }
      if (tok.kind === 'eof') end = tok;
      else if (on()) add(tok);
    }
    if (open.length) {
      throw new CppError('syntax', open[0].line, t('This block is never closed with `#endif`.', 'الجزء ده مقفلش بـ `#endif`.'), {
        fix: t('Add `#endif` as the last line of the file.', 'حط `#endif` في آخر سطر في الملف.'),
      });
    }
  };

  visit(entry, 0, 1);
  return { tokens: [...tokens, end!], includes, defines: new Set(macros.keys()) };
}
