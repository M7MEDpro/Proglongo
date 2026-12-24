import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LESSONS } from '../src/data/lessons/index.ts';
import { explainAt } from '../src/engine/cpp/explain.ts';
import { explainLine } from '../src/engine/cpp/explainLine.ts';
import { hasFiles, isCode, splitFiles } from '../src/engine/cpp/files.ts';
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

const line = (code: string, n: number) => explainLine(code, n)?.says.en;

test('says what a whole line does', () => {
  const code = `#include <iostream>
#include <vector>

// adds up
int total(const std::vector<int>& list) {
  int sum = 0;
  for (int x : list) sum += x;
  return sum;
}

int main() {
  std::vector<int> prices = {3, 4};
  prices.push_back(5);
  if (total(prices) > 10) {
    std::cout << "Sum: " << total(prices) << "\\n";
  }
}`;
  assert.match(line(code, 1)!, /library for printing/);
  assert.equal(line(code, 3), undefined);
  assert.match(line(code, 4)!, /computer skips it/);
  assert.equal(line(code, 5), 'Makes the function `total`. It takes `list` (a list of whole numbers), and gives back a whole number.');
  assert.equal(line(code, 6), 'Creates `sum`: a whole number, and puts `0` in it.');
  assert.match(line(code, 7)!, /Each round: adds `x` to `sum`/);
  assert.equal(line(code, 8), 'Leaves the function and gives back `sum`.');
  assert.equal(line(code, 11), 'The program starts here.');
  assert.equal(line(code, 13), 'Adds `5` at the end of `prices`.');
  assert.equal(line(code, 14), 'If `total(prices)` is bigger than `10`, the block runs. If not, it is skipped.');
  assert.equal(line(code, 15), 'Prints `"Sum: "`, then what `total(prices)` gives back, and goes to a new line.');
  assert.match(line(code, 16)!, /line 14/);
  assert.match(line(code, 17)!, /program is over/);
});

test('a line still being typed gets an answer too', () => {
  assert.equal(line('int main() {\n  int x = 5\n  x++;\n}', 2), 'Creates `x`: a whole number, and puts `5` in it.');
  assert.equal(line('int main() {\n  int x = 5\n  x++;\n}', 3), 'Adds 1 to `x`.');
  assert.match(line('int main() {\n  if (x > 5); {\n  }\n}', 2)!, /nothing belongs to it/);
  for (const half of ['if (', 'else if (', 'for (int i = 0; i', 'std::cout <<', 'std::vector<', 'template <', '"', '}', ')', '#']) {
    assert.ok(line(`int main() {\n  ${half}\n}`, 2), half);
  }
});

test('a name of your own is not mistaken for a library word', () => {
  const code = 'void clear(int list[], int size) {\n  list[0] = size;\n}\nstruct Clock {\n  void reset() { t = 0; }\n  int t = 5;\n};\nint main() {\n  Clock c;\n  c.reset();\n  std::vector<int> v;\n  v.clear();\n}';
  assert.match(explainAt(code, code.indexOf('clear'))!.says.en, /Your own function.*line 1/);
  assert.match(explainAt(code, code.indexOf('size;'))!.says.en, /Your variable.*line 1/);
  assert.match(explainAt(code, code.lastIndexOf('clear'))!.says.en, /empties it/);
  assert.equal(line(code, 10), 'Calls `reset()` of `c`.');
  assert.equal(line(code, 12), 'Empties `v`.');
});

test('every line of every lesson program is explained', () => {
  const missing = new Set<string>();
  let vague = 0;
  let total = 0;
  for (const l of LESSONS) {
    for (const s of l.steps) {
      const programs = s.kind === 'code' ? [s.start, s.solution] : 'code' in s && s.code ? [s.code] : [];
      for (const p of programs) {
        for (const f of hasFiles(p) ? splitFiles(p).filter((x) => isCode(x.name)) : [{ text: p }]) {
          f.text.split('\n').forEach((row, i) => {
            if (!row.trim()) return;
            total++;
            const x = explainLine(f.text, i + 1, p);
            if (!x) missing.add(`${l.id}/${s.id}: ${row}`);
            else if (!x.exact) vague++;
            else assert.ok(!/undefined|``/.test(x.says.en + x.says.ar), `${l.id}/${s.id}: ${row} => ${x.says.en}`);
          });
        }
      }
    }
  }
  assert.deepEqual([...missing], []);
  assert.ok(vague / total < 0.002, `${vague} of ${total} lines have only a general answer`);
});
