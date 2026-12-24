import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LESSONS } from '../src/data/lessons/index.ts';
import { explainAt } from '../src/engine/cpp/explain.ts';
import { runCpp } from '../src/engine/cpp/run.ts';

test('every visible character in the lesson programs can be explained', () => {
  const missing = new Set<string>();
  for (const l of LESSONS) {
    for (const s of l.steps) {
      const programs = s.kind === 'code' ? [s.start, s.solution] : 'code' in s && s.code ? [s.code] : [];
      for (const code of programs) {
        for (let i = 0; i < code.length; i++) {
          if (/\S/.test(code[i]) && !explainAt(code, i)) missing.add(`${l.id}/${s.id}: ${code.slice(i, i + 12)}`);
        }
      }
    }
  }
  assert.deepEqual([...missing], []);
});

test('explains the piece that was clicked', () => {
  const code = '#include <iostream>\n\nint main() {\n  int score = 10;\n  std::cout << score << "\\n";\n}\n';
  const at = (piece: string, n = 0) => explainAt(code, code.indexOf(piece) + n)!;
  assert.match(at('score <<').says.en, /Created on line 4 as `int`/);
  assert.equal(at('std::cout', 6).piece, 'std::cout');
  assert.match(at('"\\n"').says.en, /new line/);
  assert.match(at('<iostream').says.en, /wrap a name/);
});

test('a program that never ends stops quickly with a clear message', () => {
  const started = performance.now();
  const r = runCpp('#include <iostream>\nint main() {\n  while (true) { std::cout << "a"; }\n}\n');
  assert.equal(r.error?.kind, 'runtime');
  assert.ok(performance.now() - started < 2000);
});

test('list code is explained by where it stands', () => {
  const says = (code: string, piece: string, nth = 0) => {
    let at = -1;
    for (let i = 0; i <= nth; i++) at = code.indexOf(piece, at + 1);
    return explainAt(code, at)!.says.en;
  };
  const code = '#include <vector>\nint main() {\n  std::vector<int> v = {1, 2};\n  for (int x : v) {\n    v[0] = x;\n  }\n  int a[2]{};\n  if (v.size() < 3) { }\n}';
  assert.match(says(code, '<', 1), /type of the items/);
  assert.match(says(code, '>', 1), /type of the items/);
  assert.match(says(code, '{', 1), /list of values/);
  assert.match(says(code, '}', 0), /list of values/);
  assert.match(says(code, ':', 2), /each item/);
  assert.match(says(code, '{', 2), /group of instructions/);
  assert.match(says(code, '{', 0), /group of instructions/);
  assert.match(says(code, '< 3'), /smaller/);
  assert.match(says(code, 'v ='), /line 3 as `std::vector<int>`/);
  assert.match(says(code, '['), /starts at 0/);
});

const project = '//@file main.cpp\n#include "dir.h"\nint main() {\n  game::Dir way = game::Dir::Up;\n  std::mt19937 gen(42);\n  turn(way);\n}\n//@file dir.h\n#pragma once\nnamespace game {\nenum class Dir { Up, Down };\n}\nvoid turn(game::Dir d);\n';
for (const [word, nth, want] of [
  ['"dir.h"', 0, /Your own file/], ['#pragma', 0, /pasted in twice/], ['once', 0, /only once/], ['Dir', 0, /line 3 of `dir\.h`/], ['Up', 0, /names in `Dir`/],
  ['way', 1, /line 3 of `main\.cpp` as `game::Dir`/], ['gen', 0, /std::mt19937/], ['turn', 0, /function/], ['game', 0, /namespace/], ['Down', 0, /names in `Dir`/],
] as const) {
  test(`in several files, ${word} is explained`, async () => {
    const { splitFiles } = await import('../src/engine/cpp/files.ts');
    for (const f of splitFiles(project)) {
      let at = -1;
      for (let i = 0; i <= nth; i++) at = f.text.indexOf(word, at + 1);
      if (at >= 0) return assert.match(explainAt(f.text, at + 1, project)!.says.en, want);
    }
    assert.fail('not found');
  });
}
