import { CppError } from './errors.ts';
import { t, type Text } from './text.ts';

export type TokenKind = 'id' | 'kw' | 'int' | 'float' | 'str' | 'char' | 'op' | 'eof';

export interface Token {
  kind: TokenKind;
  /** Exact source text. */
  text: string;
  /** Decoded value for string and char literals. */
  value: string;
  line: number;
  /** Offsets into the source, used by the editor. */
  start: number;
  end: number;
}

/** A line that starts with `#`. */
export interface Directive {
  kind: 'include' | 'once' | 'define' | 'undef' | 'ifdef' | 'ifndef' | 'else' | 'endif';
  /** The file, library or name it is about. */
  name: string;
  /** `"file.h"` instead of `<library>`. */
  quoted?: boolean;
  /** What a `#define` stands for. */
  value?: Token[];
  /** How many tokens come before it. */
  at: number;
  line: number;
}

export interface LexResult {
  tokens: Token[];
  directives: Directive[];
  includes: { name: string; line: number }[];
  comments: { start: number; end: number }[];
}

export const KEYWORDS = new Set([
  'int', 'double', 'float', 'char', 'bool', 'void', 'long', 'short', 'unsigned', 'signed', 'auto',
  'const', 'constexpr', 'if', 'else', 'switch', 'case', 'default', 'for', 'while', 'do', 'break',
  'continue', 'return', 'true', 'false', 'using', 'namespace', 'static_cast', 'struct', 'class',
  'public', 'private', 'protected', 'virtual', 'override', 'new', 'delete', 'nullptr', 'template',
  'typename', 'inline', 'extern', 'try', 'catch', 'throw', 'static', 'enum', 'this', 'sizeof', 'operator', 'goto',
  'friend', 'explicit', 'mutable', 'noexcept', 'static_assert', 'dynamic_cast', 'const_cast', 'reinterpret_cast', 'decltype', 'concept', 'requires',
  'co_await', 'co_yield', 'co_return', 'thread_local', 'union',
]);

const OPERATORS = [
  '<<=', '>>=', '<=>', '...', '->*',
  '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=',
  '|=', '^=', '::', '->',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '&', '|', '^', '~', '?', ':', ';', ',', '.', '(', ')',
  '{', '}', '[', ']',
];

/** C++ also lets you spell these three as words. */
const WORD_OPERATORS = new Map([['and', '&&'], ['or', '||'], ['not', '!']]);

const ESCAPES: Record<string, string> = {
  n: '\n', t: '\t', r: '\r', '0': '\0', '\\': '\\', '"': '"', "'": "'", a: '\x07', b: '\b',
};

/** Characters people type by accident, mostly from an Arabic keyboard or a word processor. */
const LOOKALIKES: Record<string, { real: string; name: Text }> = {
  '؛': { real: ';', name: t('an Arabic semicolon', 'فاصلة منقوطة عربي') },
  '،': { real: ',', name: t('an Arabic comma', 'فاصلة عربي') },
  '“': { real: '"', name: t('a curly quote', 'علامة تنصيص مزخرفة') },
  '”': { real: '"', name: t('a curly quote', 'علامة تنصيص مزخرفة') },
  '‘': { real: "'", name: t('a curly quote', 'علامة تنصيص مزخرفة') },
  '’': { real: "'", name: t('a curly quote', 'علامة تنصيص مزخرفة') },
  '«': { real: '<<', name: t('an Arabic quote mark', 'علامة تنصيص عربي') },
  '»': { real: '>>', name: t('an Arabic quote mark', 'علامة تنصيص عربي') },
  '×': { real: '*', name: t('a multiplication sign', 'علامة ضرب') },
  '÷': { real: '/', name: t('a division sign', 'علامة قسمة') },
};

/** `2s`, `"text"s`: only when the program asks for these endings. */
const LITERALS = /\busing\s+(?:namespace\s+)?std\s*(?:;|::\s*(?:chrono|(?:\w+_)?literals))/;
const TIMES: Record<string, string> = { h: 'hours', min: 'minutes', s: 'seconds', ms: 'milliseconds', us: 'microseconds', ns: 'nanoseconds', y: 'year', d: 'day' };

/** Reads `source` from `from` up to `end`. The parts of a program with several files are read one by one. */
export function lex(source: string, from = 0, end = source.length, firstLine = 1): LexResult {
  const tokens: Token[] = [];
  const directives: Directive[] = [];
  const includes: LexResult['includes'] = [];
  const comments: LexResult['comments'] = [];
  let i = from;
  let line = firstLine;

  const push = (kind: TokenKind, start: number, end: number, value?: string) => {
    const text = source.slice(start, end);
    tokens.push({ kind, text, value: value ?? text, line, start, end });
  };

  /** `2s` is read as `std::chrono::seconds(2)`. */
  const wrap = (words: string[], inner: Token, end: number) => {
    const { start } = inner;
    const add = (text: string) => tokens.push({ kind: /\w/.test(text) ? 'id' : 'op', text, value: text, line, start, end });
    for (const word of [...words, '(']) add(word);
    tokens.push(inner);
    add(')');
  };

  const readEscape = (at: number): { ch: string; next: number } => {
    const code = source[at + 1];
    if (code !== undefined && code in ESCAPES) return { ch: ESCAPES[code], next: at + 2 };
    throw new CppError('syntax', line, t(`\`\\${code ?? ''}\` is not an escape code C++ knows.`, `\`\\${code ?? ''}\` مش رمز معروف في C++.`), {
      why: t(
        'Inside text, `\\` starts a special code, like `\\n` for a new line.',
        'العلامة `\\` جوه النص بتبدأ رمز خاص، زي `\\n` لسطر جديد.',
      ),
      fix: t('To print a real `\\`, type it twice: `\\\\`.', 'لو عايز تطبع `\\` نفسها اكتبها مرتين: `\\\\`.'),
    });
  };

  while (i < end) {
    const c = source[i];

    if (c === '\n') {
      line++;
      i++;
      continue;
    }
    if (/\s/.test(c) || c === '\u200f' || c === '\u200e' || c === '\ufeff') {
      i++;
      continue;
    }

    if (c === '/' && source[i + 1] === '/') {
      let j = i;
      while (j < end && source[j] !== '\n') j++;
      comments.push({ start: i, end: j });
      i = j;
      continue;
    }
    if (c === '/' && source[i + 1] === '*') {
      const close = source.indexOf('*/', i + 2);
      if (close === -1 || close >= end) {
        throw new CppError('syntax', line, t('A comment opens with `/*` but never closes.', 'فتحت تعليق بـ `/*` ومقفلتوش.'), {
          why: t(
            'Everything after `/*` is a comment until `*/`, so the rest of your program disappeared.',
            'كل اللي بعد `/*` بيتحسب تعليق لحد ما يلاقي `*/`، فباقي البرنامج كله اختفى.',
          ),
          fix: t('Add `*/` where the comment should end.', 'حط `*/` في آخر التعليق.'),
        });
      }
      comments.push({ start: i, end: close + 2 });
      line += source.slice(i, close).split('\n').length - 1;
      i = close + 2;
      continue;
    }

    if (c === '#') {
      let j = i;
      while (j < end && source[j] !== '\n') j++;
      const text = source.slice(i, j).replace(/\/\/.*$/, '').trim();
      const inc = text.match(/^#\s*include\s*(?:<\s*([\w./]+)\s*>|"([^"]+)")$/);
      if (!inc) {
        if (/^#\s*include/.test(text)) {
          throw new CppError('syntax', line, t('This `#include` line is not written correctly.', 'سطر `#include` مكتوب بشكل مش مظبوط.'), {
            why: t(
              'The library name goes between `<` and `>`, with no `;` at the end.',
              'اسم المكتبة لازم يبقى بين `<` و `>`، ومن غير `;` في الآخر.',
            ),
            fix: t('Write it like this: `#include <iostream>`', 'اكتبه كده: `#include <iostream>`'),
          });
        }
        const [, word, name, rest] = text.match(/^#\s*(\w*)\s*(\w*)(.*)$/)!;
        if (word === 'pragma' && name === 'once') {
          directives.push({ kind: 'once', name: '', at: tokens.length, line });
        } else if (['define', 'undef', 'ifdef', 'ifndef', 'else', 'endif'].includes(word)) {
          if (!name && word !== 'else' && word !== 'endif') {
            throw new CppError('syntax', line, t(`\`#${word}\` needs a name after it.`, `\`#${word}\` محتاجة اسم بعدها.`));
          }
          if (word === 'define' && rest.startsWith('(')) {
            throw new CppError('unsupported', line, t(
              'A `#define` that takes values is not supported here.',
              'الـ `#define` اللي بتاخد قيم مش مدعومة هنا.',
            ), { fix: t('Write a normal function. It is safer too.', 'اكتب دالة عادية. وكمان أأمن.') });
          }
          const at = source.indexOf(name, i + 1 + source.slice(i + 1).search(/\w/) + word.length) + name.length;
          const value = word === 'define' ? lex(source, at, Math.min(j, at + rest.length), line).tokens.slice(0, -1) : undefined;
          directives.push({ kind: word as Directive['kind'], name, value, at: tokens.length, line });
        } else if (['pragma', 'if', 'elif', 'error', 'warning', 'line'].includes(word)) {
          throw new CppError('unsupported', line, t(
            `\`#${word}\` is not supported here yet.`,
            `\`#${word}\` لسه مش مدعوم هنا.`,
          ));
        } else {
          throw new CppError('syntax', line, t(`\`${text.split(/\s/)[0]}\` is not a known command.`, `\`${text.split(/\s/)[0]}\` مش أمر معروف.`), {
            why: t(
              'Lines starting with `#` are a fixed set of commands. The usual one is `#include`.',
              'السطور اللي بتبدأ بـ `#` أوامر محددة، وأشهرها `#include`.',
            ),
            fix: t('Check the spelling: `#include <iostream>`', 'راجع الإملا: `#include <iostream>`'),
          });
        }
        i = j;
        continue;
      }
      includes.push({ name: inc[1] ?? inc[2], line });
      directives.push({ kind: 'include', name: inc[1] ?? inc[2], quoted: inc[2] !== undefined, at: tokens.length, line });
      i = j;
      continue;
    }

    // `R"(C:\new)"`: everything up to `)"` stays as it is.
    const raw = c === 'R' && source[i + 1] === '"' ? /^R"([^()\\\s]{0,16})\(/.exec(source.slice(i, i + 20)) : null;
    if (raw) {
      const from = i + raw[0].length;
      const close = source.indexOf(`)${raw[1]}"`, from);
      if (close >= 0 && close < end) {
        const value = source.slice(from, close);
        const j = close + raw[1].length + 2;
        push('str', i, j, value);
        line += value.split('\n').length - 1;
        i = j;
        continue;
      }
    }

    if (c === '"') {
      let j = i + 1;
      let value = '';
      while (j < end && source[j] !== '"' && source[j] !== '\n') {
        if (source[j] === '\\') {
          const esc = readEscape(j);
          value += esc.ch;
          j = esc.next;
        } else {
          value += source[j];
          j++;
        }
      }
      if (source[j] !== '"') {
        throw new CppError('syntax', line, t('This text opens with `"` but never closes.', 'فتحت علامة تنصيص `"` ومقفلتهاش.'), {
          why: t(
            'Text has to start and end with `"` on the same line, or C++ cannot tell where it stops.',
            'النص لازم يبدأ وينتهي بـ `"` في نفس السطر، عشان C++ تعرف النص بيخلص فين.',
          ),
          fix: t('Add `"` right after the last letter of the text.', 'حط `"` بعد آخر حرف في النص.'),
        });
      }
      push('str', i, j + 1, value);
      i = j + 1;
      // `"text"s` and `"text"sv` are the same as writing the type around it.
      const kind = /^sv?\b/.exec(source.slice(i, i + 3))?.[0];
      if (kind && LITERALS.test(source)) {
        const text = tokens.pop()!;
        wrap(kind === 's' ? ['std', '::', 'string'] : ['std', '::', 'string_view'], text, i + kind.length);
        i += kind.length;
      }
      continue;
    }

    if (c === "'") {
      let j = i + 1;
      let value = '';
      while (j < end && source[j] !== "'" && source[j] !== '\n') {
        if (source[j] === '\\') {
          const esc = readEscape(j);
          value += esc.ch;
          j = esc.next;
        } else {
          value += source[j];
          j++;
        }
      }
      if (source[j] !== "'") {
        throw new CppError('syntax', line, t("A `'` opens here but never closes.", "فتحت علامة `'` ومقفلتهاش."), {
          fix: t("A single character looks like this: `'A'`", "الحرف الواحد بيتكتب كده: `'A'`"),
        });
      }
      if (value.length !== 1) {
        throw new CppError(
          'syntax',
          line,
          value.length === 0
            ? t("`''` is empty.", "`''` فاضية.")
            : t(
                `\`${source.slice(i, j + 1)}\` holds more than one character.`,
                `\`${source.slice(i, j + 1)}\` فيها أكتر من حرف.`,
              ),
          {
            why: t(
              "Single quotes `'` are for exactly one character. Text uses double quotes `\"`.",
              "العلامة المفردة `'` لحرف واحد بس. النص بياخد علامة مزدوجة `\"`.",
            ),
            fix: value.length
              ? t(`Write it as \`"${value}"\``, `اكتبها كده: \`"${value}"\``)
              : t("Put one character inside, like `'A'`", "حط حرف جواها، زي `'A'`"),
          },
        );
      }
      push('char', i, j + 1, value);
      i = j + 1;
      continue;
    }

    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(source[i + 1] ?? ''))) {
      let j = i;
      const other = source.slice(i, i + 2).toLowerCase();
      const isBits = c === '0' && (other === '0x' || other === '0b');
      if (isBits) {
        j += 2;
        while (j < end && (other === '0x' ? /[0-9a-fA-F']/ : /[01']/).test(source[j])) j++;
      } else while (j < end && /[0-9']/.test(source[j])) j++;
      let isFloat = false;
      if (!isBits && source[j] === '.') {
        isFloat = true;
        j++;
        while (j < end && /[0-9]/.test(source[j])) j++;
      }
      if (!isBits && /[eE]/.test(source[j] ?? '') && /[0-9+-]/.test(source[j + 1] ?? '')) {
        isFloat = true;
        j += 2;
        while (j < end && /[0-9]/.test(source[j])) j++;
      }
      const numEnd = j;
      while (j < end && /[A-Za-z_0-9]/.test(source[j])) j++;
      const suffix = source.slice(numEnd, j);
      if (suffix in TIMES && LITERALS.test(source)) {
        const value: Token = { kind: isFloat ? 'float' : 'int', text: source.slice(i, numEnd), value: source.slice(i, numEnd).replace(/'/g, ''), line, start: i, end: numEnd };
        wrap(['std', '::', 'chrono', '::', isFloat ? `__f${TIMES[suffix]}` : TIMES[suffix]], value, j);
        i = j;
        continue;
      }
      if (suffix && !/^(f|F|u|U|l|L|ll|LL|ul|ull|UL|ULL)$/.test(suffix)) {
        throw new CppError('syntax', line, t(
          `\`${source.slice(i, j)}\` is neither a number nor a name.`,
          `\`${source.slice(i, j)}\` مش رقم ومش اسم.`,
        ), {
          why: t('Names in C++ cannot start with a digit.', 'الأسماء في C++ ماينفعش تبدأ برقم.'),
          fix: t(
            `If this is a variable name, start it with a letter: \`${suffix}${source.slice(i, numEnd)}\``,
            `لو ده اسم متغير، ابدأه بحرف: \`${suffix}${source.slice(i, numEnd)}\``,
          ),
        });
      }
      push(isFloat ? 'float' : 'int', i, j, source.slice(i, numEnd).replace(/'/g, ''));
      i = j;
      continue;
    }

    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < end && /[A-Za-z0-9_]/.test(source[j])) j++;
      const word = source.slice(i, j);
      const spelled = WORD_OPERATORS.get(word);
      if (spelled) tokens.push({ kind: 'op', text: spelled, value: spelled, line, start: i, end: j });
      else push(KEYWORDS.has(word) ? 'kw' : 'id', i, j);
      i = j;
      continue;
    }

    const op = OPERATORS.find((o) => source.startsWith(o, i));
    if (op) {
      push('op', i, i + op.length);
      i += op.length;
      continue;
    }

    const look = LOOKALIKES[c];
    if (look) {
      throw new CppError('syntax', line, t(
        `\`${c}\` is ${look.name.en}, and C++ does not recognise it.`,
        `العلامة \`${c}\` دي ${look.name.ar}، و C++ ما تعرفهاش.`,
      ), {
        why: t(
          'It looks close to the right symbol, but to the computer it is a completely different character.',
          'شكلها قريب من العلامة الصح، بس بالنسبة للكمبيوتر حرف مختلف تمامًا.',
        ),
        fix: t(
          `Switch to an English keyboard and type \`${look.real}\`.`,
          `حوّل الكيبورد لإنجليزي واكتب \`${look.real}\`.`,
        ),
      });
    }
    if (/[\u0600-\u06ff]/.test(c)) {
      throw new CppError('syntax', line, t('There is Arabic text outside of quotes.', 'فيه كلام عربي بره النص.'), {
        why: t(
          'Code itself is written in English letters. Arabic is fine inside `"..."` or after `//`.',
          'الكود نفسه لازم يتكتب بالإنجليزي. العربي مسموح جوه `"..."` أو في تعليق بعد `//`.',
        ),
        fix: t('If it is a note to yourself, put `//` before it.', 'لو ده شرح ليك، حط قبله `//`.'),
      });
    }
    throw new CppError('syntax', line, t(`\`${c}\` does not mean anything here.`, `\`${c}\` علامة مش مفهومة في المكان ده.`), {
      fix: t('Delete it, or check the line again.', 'امسحها أو راجع السطر.'),
    });
  }

  tokens.push({ kind: 'eof', text: '', value: '', line, start: end, end });
  return { tokens, directives, includes, comments };
}
