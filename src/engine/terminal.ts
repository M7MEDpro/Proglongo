import type { Command } from '../data/lessons/types.ts';
import { closest } from './cpp/errors.ts';
import { t, type Text } from './cpp/text.ts';

const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');

const KNOWN = new Set(['ls', 'cd', 'cat', 'mkdir', 'rm', 'mv', 'cp', 'pwd', 'echo', 'clear', 'g++', 'git', 'cmake', 'gdb']);

type Reply = { ok: true; prints: string } | { ok: false; prints: string; say: Text };

/** What a practice terminal says to one typed line. `all` is every command of the step, for telling "later" from "never". */
export function answer(command: Command, line: string, all: Command[]): Reply {
  const typed = tidy(line);
  const want = tidy(command.run);
  const match = command.also ? typed.match(new RegExp(`^(?:${command.also})$`)) : null;
  if (typed === want || match) {
    // Words the learner chose, like a commit message, show up in the answer.
    return { ok: true, prints: match ? command.prints.replace(/\{(\d)\}/g, (_, n) => match[Number(n)] ?? '') : fill(command) };
  }

  const [name, ...rest] = typed.split(' ');
  const [right, ...parts] = want.split(' ');
  if (command.gdb) {
    return {
      ok: false,
      prints: name === right ? '' : `Undefined command: "${name}".  Try "help".`,
      say: t('Not that one. You are talking to the debugger now, and it has its own short commands.', 'مش دي. إنت دلوقتي بتكلم الـ debugger، وليه أوامره القصيرة.'),
    };
  }
  if (name === right) {
    const missing = parts.filter((x) => !rest.includes(x));
    const extra = rest.filter((x) => !parts.includes(x));
    const list = (all: string[]) => all.map((x) => `\`${x}\``).join(', ');
    return {
      ok: false,
      prints: '',
      say: missing.length
        ? t(`Right program. Something is missing after \`${name}\`${extra.length ? `, and ${list(extra)} does not belong` : ''}. Read the task again.`, `البرنامج صح. بس فيه حاجة ناقصة بعد \`${name}\`${extra.length ? `، و${list(extra)} مش مكانها` : ''}. اقرا المطلوب تاني.`)
        : extra.length
          ? t(`Almost. ${list(extra)} is not needed here.`, `قربت. ${list(extra)} مش محتاجينها هنا.`)
          : t('Every word is right, but the order is not.', 'كل الكلمات صح، بس الترتيب لأ.'),
    };
  }
  if (right === `./${name}`) {
    return {
      ok: false,
      prints: `bash: ${name}: command not found`,
      say: t('The terminal only looks for programs in the places where they are installed. `./` means "right here, in this folder".', 'الـ terminal بيدوّر على البرامج في أماكن التسطيب بس. و`./` يعني "هنا، في الفولدر ده".'),
    };
  }
  if (KNOWN.has(name) || all.some((c) => c.run.split(' ')[0] === name)) {
    return { ok: false, prints: '', say: t(`\`${name}\` is a real command, but not the one this step needs.`, `\`${name}\` أمر حقيقي، بس مش اللي الخطوة دي محتاجاه.`) };
  }
  const guess = closest(name, [right, ...KNOWN]);
  return {
    ok: false,
    prints: name.startsWith('./') ? `bash: ${name}: No such file or directory` : `bash: ${name}: command not found`,
    say: guess
      ? t(`Did you mean \`${guess}\`? One wrong letter is a different command.`, `قصدك \`${guess}\`؟ حرف واحد غلط يبقى أمر تاني.`)
      : t('There is no program with that name. Read the task again, or look at the command.', 'مفيش برنامج بالاسم ده. اقرا المطلوب تاني، أو بص على الأمر.'),
  };
}

/** The printed text with the words of the example command in it. */
export function fill(command: Command): string {
  const match = command.also ? tidy(command.run).match(new RegExp(`^(?:${command.also})$`)) : null;
  return match ? command.prints.replace(/\{(\d)\}/g, (_, n) => match[Number(n)] ?? '') : command.prints;
}
