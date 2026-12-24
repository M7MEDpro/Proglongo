import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { LESSONS } from '../src/data/lessons/index.ts';
import type { Step } from '../src/data/lessons/types.ts';
import { answer, fill } from '../src/engine/terminal.ts';
import { hasGpp, parallel } from './gpp.ts';

type TerminalStep = Extract<Step, { kind: 'terminal' }>;
/** `CHAPTER=c8,c9` checks only those chapters. */
const only = process.env.CHAPTER?.split(',');
const STEPS = LESSONS.filter((l) => !only || only.includes(l.id.split('-')[0])).flatMap((l) => l.steps.filter((s): s is TerminalStep & { id: string; title: Step['title'] } => s.kind === 'terminal').map((s) => ({ s, name: `${l.id}/${s.id}` })));

const bash = ['C:/Program Files/Git/bin/bash.exe', '/bin/bash'].find(existsSync);

/** What differs between computers and says nothing about the lesson. */
const same = (s: string) =>
  s
    .replace(/\r/g, '')
    .replace(/^.*\/ld(?:\.exe)?: (?:.*[\\/])?(?:\w+)?(main)?.*?(?=main\.cpp:\()/gm, 'ld: ')
    .replace(/0x[0-9a-f]+/g, '0x0')
    .replace(/\.exe\b/g, '')
    .replace(/\.obj\b/g, '.o')
    .replace(/\b[0-9a-f]{7}\b/g, 'HASH')
    .replace(/^\[(?:New )?Thread.*\n?/gm, '')
    .replace(/^\s*[~^]+[ ]*$/gm, (l) => l.trimEnd())
    .replace(/^-- Building for: .*$/gm, '')
    .replace(/process \d+/g, 'process 1')
    .replace(/^(Starting program: ).*$/gm, '$1app')
    .replace(/^Thread \d+ hit /gm, '')
    .replace(/GNU \d[\d.]*/g, 'GNU 1')
    .replace(/(Initialized empty Git repository in ).*/g, '$1here')
    .replace(/\((\d+\.\d+)s\)/g, '(0s)')
    .replace(/(Build files have been written to: ).*/g, '$1here')
    .replace(/(Check for working \w+ compiler: ).*?( - |$)/gm, '$1c$2')
    .split('\n').map((l) => l.trimEnd()).filter(Boolean).join('\n');

/** Types every command of a step into a real shell and returns what each one printed. */
async function real(step: TerminalStep): Promise<string[]> {
  const home = mkdtempSync(join(tmpdir(), 'proglongo-term-'));
  const work = join(home, 'work');
  const put = (dir: string, name: string, text: string) => {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  };
  mkdirSync(work);
  for (const [name, text] of Object.entries(step.files ?? {})) put(work, name, text);
  const root = work.replace(/\\/g, '/');
  // The compiler's own libraries first: Git brings along older ones with the same names.
  const lines = [`cd '${root}'`, ...(step.commands.some((c) => /c\+\+23|-pthread/.test(c.run)) ? ['export PATH="$(dirname "$(command -v g++)"):$PATH"'] : [])];
  for (let i = 0; i < step.commands.length; i++) {
    const c = step.commands[i];
    if (c.edit) {
      put(join(home, `edit${i}`), c.edit.file, c.edit.text);
      lines.push(`cp '${home.replace(/\\/g, '/')}/edit${i}/${c.edit.file}' '${root}/${c.edit.file}' && touch -d '3 seconds' '${root}/${c.edit.file}'`);
    }
    // The marker must not change what `$?` says about the command before it.
    lines.push(c.run.includes('$?') ? `last=$?; echo '@@@${i}'; (exit $last)` : `echo '@@@${i}'`);
    if (c.run.startsWith('gdb ')) {
      // Everything up to the next ordinary command is typed into the debugger.
      const inside = [];
      while (step.commands[i + 1]?.gdb) inside.push(step.commands[++i].run);
      const script = inside.map((x, n) => `echo @@@${i - inside.length + 1 + n}\\n\n${x}`).join('\n');
      put(home, `gdb${i}`, `set confirm off\nset style enabled off\nset print thread-events off\nset pagination off\n${script}\nquit\n`);
      lines.push(`${c.run.replace('gdb ', 'gdb -q ')} < '${home.replace(/\\/g, '/')}/gdb${i}' | sed 's/(gdb) //g'`);
    } else lines.push(c.run);
  }
  const env = {
    ...process.env, LC_ALL: 'C', GIT_CONFIG_GLOBAL: join(home, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1', CMAKE_GENERATOR: process.platform === 'win32' ? 'MinGW Makefiles' : 'Unix Makefiles',
  };
  writeFileSync(env.GIT_CONFIG_GLOBAL, '[user]\n\tname = Nour\n\temail = nour@example.com\n[init]\n\tdefaultBranch = main\n[core]\n\tautocrlf = false\n\tpager = cat\n');
  const out = await new Promise<string>((done) => {
    const run = spawn(bash!, ['-c', `exec 2>&1\n${lines.join('\n')}`], { env });
    let text = '';
    run.stdout.on('data', (d) => (text += d));
    run.stdin.end();
    run.on('close', () => done(text));
  });
  try {
    rmSync(home, { recursive: true, force: true, maxRetries: 3 });
  } catch { /* The system clears its temporary folder. */ }
  const printed: string[] = [];
  for (const part of out.split('@@@').slice(1)) printed[Number(part.match(/^\d+/)![0])] = part.replace(/^\d+\r?\n?/, '');
  return printed;
}

describe('practice terminals print what the real tools print', { concurrency: Math.min(4, Number(parallel) || 4), skip: !hasGpp || !bash }, () => {
  for (const { s, name } of STEPS) {
    test(name, async () => {
      const printed = await real(s);
      s.commands.forEach((c, i) => {
        // The tools draw a different picture under the line on some versions, so blank edges are ignored.
        assert.equal(same(fill(c)), same(printed[i] ?? ''), `${c.run}\n--- real ---\n${printed[i]}`);
      });
    });
  }
});

test('every practice command is accepted, and also its other spellings', () => {
  for (const { s, name } of STEPS) {
    for (const c of s.commands) {
      assert.ok(answer(c, c.run, s.commands).ok, `${name}: ${c.run}`);
      if (c.also) assert.doesNotThrow(() => new RegExp(c.also!), name);
      assert.ok(!answer(c, `${c.run} extra`, s.commands).ok || c.also, name);
      assert.ok(!answer(c, 'nonsense', s.commands).ok, name);
    }
  }
});
