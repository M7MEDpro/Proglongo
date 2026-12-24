import { execFile, execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { hasFiles, isCode, splitFiles } from '../src/engine/cpp/files.ts';

const dir = join(tmpdir(), 'proglongo-gpp');
mkdirSync(dir, { recursive: true });

export const hasGpp = (() => {
  try {
    execFileSync('g++', ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
})();

/**
 * A precompiled <iostream>, so each program compiles in about half the time.
 * g++ ignores it by itself whenever it does not fit, so results never change.
 */
const headers = join(dir, 'headers');
if (hasGpp && !existsSync(join(headers, 'iostream.gch'))) {
  try {
    mkdirSync(headers, { recursive: true });
    const listed = execFileSync('g++', ['-std=c++20', '-M', '-x', 'c++', '-'], { input: '#include <iostream>\n' });
    const real = listed.toString().split(/\s+/).find((f) => /[\\/]iostream$/.test(f));
    const draft = join(dir, `iostream.${process.pid}.gch`);
    if (real) {
      execFileSync('g++', ['-std=c++20', '-static', '-x', 'c++-header', real, '-o', draft]);
      renameSync(draft, join(headers, 'iostream.gch'));
    }
  } catch {
    // Only a shortcut: without it everything still compiles.
  }
}

/** How many compilers to run side by side: half the machine. */
export const parallel = Math.max(1, Math.min(8, Math.floor(availableParallelism() / 2)));

interface Real {
  /** It ran out of time, so its output may be cut off. */
  killed?: boolean;
  compiled: boolean;
  output: string;
  messages: string;
}

/** Compiles and runs with the real g++: every `.cpp` of the program, together. Compile results are cached by source. */
export async function gpp(source: string, input = '', std = 'c++20'): Promise<Real> {
  const id = createHash('sha1').update(std === 'c++20' ? source : std + source).digest('hex').slice(0, 16);
  const [cpp, exe, bad] = ['cpp', 'exe', 'err'].map((ext) => join(dir, `${id}.${ext}`));
  if (existsSync(bad)) return { compiled: false, output: '', messages: readFileSync(bad, 'utf8') };
  if (!existsSync(exe)) {
    const parts = hasFiles(source) ? splitFiles(source) : [];
    const home = join(dir, id);
    if (parts.length) {
      mkdirSync(home, { recursive: true });
      for (const f of parts) writeFileSync(join(home, f.name), f.text);
    } else writeFileSync(cpp, source);
    const units = parts.length ? parts.filter((f) => f.name.endsWith('.cpp')).map((f) => join(home, f.name)) : [cpp];
    const messages = await new Promise<string | undefined>((done) =>
      execFile('g++', [`-std=${std}`, '-static', `-I${headers}`, '-o', exe, ...units], (err, _out, stderr) => done(err ? stderr || err.message : undefined)),
    );
    if (messages !== undefined) {
      writeFileSync(bad, messages);
      return { compiled: false, output: '', messages };
    }
  }
  // Windows may still be scanning a program that was written a moment ago.
  for (let i = 0; ; i++) {
    try {
      const real = await start(exe, input, source);
      if (!real.killed) return real;
      // Half an output must never count as the truth. On a busy machine the end of the input can arrive late.
      if (i >= 3) throw new Error(`The real program did not finish in time:\n${source}`);
      continue;
    } catch (e) {
      if (i === 20 || (e as NodeJS.ErrnoException).code !== 'EBUSY') throw e;
      await new Promise((r) => setTimeout(r, 100));
    }
  }
}

/** Programs that touch the disk get an empty folder of their own, with their data files in it. */
function start(exe: string, input: string, source: string): Promise<Real> {
  const data = hasFiles(source) ? splitFiles(source).filter((f) => !isCode(f.name)) : [];
  const home = data.length || /#include\s*<(fstream|filesystem)>/.test(source) ? mkdtempSync(join(dir, 'run-')) : undefined;
  for (const f of data) writeFileSync(join(home!, f.name), f.text && `${f.text}\n`);
  return new Promise<Real>((done, fail) => {
    const child = spawn(exe, { timeout: 5000, cwd: home });
    const chunks: Buffer[] = [];
    child.stdout.on('data', (c: Buffer) => chunks.push(c));
    child.on('error', fail);
    child.on('close', (_code, signal) =>
      done({ killed: signal === 'SIGTERM', compiled: true, output: Buffer.concat(chunks).toString('utf8').replace(/\r\n/g, '\n'), messages: '' }),
    );
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  }).finally(() => {
    if (home) rmSync(home, { recursive: true, force: true, maxRetries: 5 });
  });
}
