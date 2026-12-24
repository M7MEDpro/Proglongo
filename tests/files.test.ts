import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { joinFiles, splitFiles } from '../src/engine/cpp/files.ts';
import { runCpp } from '../src/engine/cpp/run.ts';
import { contains, withMain } from '../src/engine/judge.ts';
import { gpp, hasGpp, parallel } from './gpp.ts';

const files = (all: Record<string, string>) => joinFiles(Object.entries(all).map(([name, text]) => ({ name, text })));
const main = (body: string, ...headers: string[]) =>
  `${['iostream', ...headers].map((h) => (h.endsWith('.h') ? `#include "${h}"` : `#include <${h}>`)).join('\n')}\nint main() {\n${body}\n}`;

/** Programs that must print exactly what real C++ prints. */
const SAME: Record<string, string> = {
  'a function in another file': files({
    'main.cpp': main('std::cout << add(2, 3) << twice(4.5);', 'math.h'),
    'math.h': '#pragma once\nint add(int a, int b);\ndouble twice(double);',
    'math.cpp': '#include "math.h"\nint add(int a, int b) { return a + b; }\ndouble twice(double x) { return x * 2; }',
  }),
  'include guards, pasted twice': files({
    'main.cpp': main('std::cout << area(SIDE) << SIDE;', 'square.h', 'size.h'),
    'size.h': '#ifndef SIZE_H\n#define SIZE_H\nconst int SIDE = 4;\nenum class Unit { Cm, M };\n#endif // SIZE_H',
    'square.h': '#pragma once\n#include "size.h"\nint area(int side = SIDE);\ninline int twice(int x) { return x * 2; }',
    'square.cpp': '#include "square.h"\nint area(int side) { return twice(side * side); }',
  }),
  'defaults, references, statics and globals across files': files({
    'main.cpp': main('int x = 1;\nbump(x);\nbump(x, 5);\nstd::cout << x << next() << next() << total();', 'c.h'),
    'c.h': '#pragma once\nvoid bump(int& n, int by = 2);\nint next();\nint total();',
    'c.cpp': '#include "c.h"\nstatic int calls = 0;\nstatic int helper() { return ++calls; }\nvoid bump(int& n, int by) { n += by; helper(); }\nint next() { static int id = 100; id++; return id; }\nint total() { return calls; }',
    'd.cpp': 'static int helper() { return 7; }\nint unused() { return helper(); }',
  }),
  'functions that call each other across files': files({
    'main.cpp': '#include <iostream>\n#include "e.h"\nbool isOdd(int n) { return n == 0 ? false : isEven(n - 1); }\nint main() { std::cout << isEven(10) << isEven(7); }',
    'e.h': '#pragma once\nbool isEven(int n);\nbool isOdd(int n);',
    'e.cpp': '#include "e.h"\nbool isEven(int n) { return n == 0 ? true : isOdd(n - 1); }',
  }),
  'a namespace over a header and a source file': files({
    'main.cpp': main('std::cout << bank::add(1, 2) << bank::MAX << bank::deep::zero();\nusing bank::add;\nstd::cout << add(3, 4);', 'bank.h'),
    'bank.h': '#pragma once\nnamespace bank {\ninline constexpr int MAX = 9;\nint add(int a, int b);\nnamespace deep { int zero(); }\n}',
    'bank.cpp': '#include "bank.h"\nint bank::add(int a, int b) { return a + b + deep::zero(); }\nnamespace bank::deep { int zero() { return 0; } }',
  }),
  'nearest name wins': 'namespace a { int x() { return 1; }\nint y() { return x(); }\nnamespace b { int x() { return 2; }\nint z() { return x() + y() + a::x(); } } }\nint x() { return 3; }\n#include <iostream>\nint main() { std::cout << a::y() << a::b::z() << x() << ::x(); }',
  'using namespace adds overloads': '#include <iostream>\nnamespace p { void show(int) { std::cout << "int"; } }\nvoid show(double) { std::cout << "double"; }\nusing namespace p;\nint main() { show(1); show(1.5); { using p::show; show(2.5); } }',
  'using one std name': '#include <iostream>\n#include <string>\n#include <vector>\nusing std::cout;\nusing std::string;\nusing std::vector;\nint main() { string s = "hi"; vector<string> v = {s, s}; cout << v.size() << s; }',
  'a short name for a type': '#include <iostream>\n#include <vector>\nusing Grid = std::vector<std::vector<int>>;\nnamespace g { using Score = double; Score half(Score s) { return s / 2; } }\nint sum(const Grid& g) { int t = 0; for (const auto& r : g) for (int x : r) t += x; return t; }\nint main() { Grid g(2, std::vector<int>(3, 4)); g::Score s = 5; std::cout << sum(g) << g::half(s); }',
  'enum class': '#include <iostream>\n#include <string>\n#include <vector>\nenum class Color { Red, Green = 5, Blue };\nstd::string name(Color c) {\n  switch (c) {\n    case Color::Red: return "red";\n    case Color::Green: return "green";\n    case Color::Blue: return "blue";\n  }\n  return "?";\n}\nColor next(Color c = Color::Red) { return c == Color::Red ? Color::Green : Color::Blue; }\nint main() {\n  Color c = Color::Blue;\n  Color d{};\n  std::cout << name(c) << name(next()) << (c == Color::Blue) << (c != d) << (d < c);\n  std::cout << static_cast<int>(c) << name(static_cast<Color>(5)) << name(Color{0});\n  std::vector<Color> all = {Color::Red, Color::Blue};\n  all.push_back(Color::Green);\n  for (Color x : all) std::cout << name(x) << " ";\n  c = Color::Red;\n  std::cout << name(c);\n}',
  'an enum in a namespace and in a function': '#include <iostream>\nnamespace game { enum class State { On, Off }; bool on(State s) { return s == State::On; } }\nint main() { game::State s = game::State::Off; enum class Way { Up, Down }; Way w = Way::Down; using game::State; State k = State::On; std::cout << game::on(s) << (w == Way::Down) << on(k); }',
  'random numbers with a seed': '#include <iostream>\n#include <random>\n#include <vector>\n#include <algorithm>\nint roll(std::mt19937& gen, int sides = 6) { std::uniform_int_distribution<int> die(1, sides); return die(gen); }\nint copied(std::mt19937 gen) { return gen() % 100; }\nint main() {\n  std::mt19937 gen(2024);\n  std::mt19937 other{7};\n  std::mt19937 plain;\n  for (int i = 0; i < 20; i++) std::cout << roll(gen) << roll(gen, 100) << " ";\n  std::cout << copied(gen) << copied(gen) << other() << " " << plain() << " ";\n  std::vector<int> v = {1, 2, 3, 4, 5, 6, 7};\n  std::shuffle(v.begin(), v.end(), other);\n  for (int x : v) std::cout << x;\n  std::uniform_real_distribution<double> r(1.5, 3.5);\n  std::cout << " " << r(gen) << " " << r(gen) << " " << gen() % 6 + 1;\n  std::uniform_int_distribution<> d{-3, 3};\n  for (int i = 0; i < 9; i++) std::cout << d(gen);\n}',
  'a static generator': '#include <iostream>\n#include <random>\nint roll() { static std::mt19937 gen(5); static std::uniform_int_distribution<int> die(1, 6); return die(gen); }\nint main() { for (int i = 0; i < 9; i++) std::cout << roll(); }',
  'a real surprise stays in range': '#include <iostream>\n#include <random>\nint main() { std::random_device rd; std::mt19937 gen(rd()); std::mt19937 two{std::random_device{}()}; std::uniform_int_distribution<int> d(1, 6); bool ok = true; for (int i = 0; i < 100; i++) { int x = d(gen); int y = d(two); if (x < 1 || x > 6 || y < 1 || y > 6) ok = false; } std::cout << ok; }',
  'assert that holds': '#include <iostream>\n#include <cassert>\n#include <vector>\nint twice(int x) { return x * 2; }\nint main() { assert(twice(2) == 4); assert((std::vector<int>{1, 2}.size() == 2)); std::cout << "ok"; }',
  'assert switched off': '#define NDEBUG\n#include <iostream>\n#include <cassert>\nint main() { assert(1 == 2); std::cout << "still here"; }',
  'a macro': '#include <iostream>\n#define LIMIT 3 // three\n#define NAME "Nour"\nint main() { for (int i = 0; i < LIMIT; i++) std::cout << NAME; }',
};

describe('several files, namespaces, enums, random numbers and assert match g++', { concurrency: parallel }, () => {
  for (const [name, source] of Object.entries(SAME)) {
    test(name, async () => {
      const ours = runCpp(source);
      assert.equal(ours.error, undefined, JSON.stringify(ours.error));
      if (!hasGpp) return;
      const real = await gpp(source);
      assert.ok(real.compiled, real.messages);
      assert.equal(ours.output, real.output);
    });
  }
});

/** Programs that must fail, with where and what. All of them fail in real C++ too. */
const BAD: [string, string, string | undefined, number, 'syntax' | 'type' | 'link', RegExp][] = [
  ['forgot the header', files({ 'main.cpp': main('std::cout << add(1, 2);'), 'math.h': 'int add(int a, int b);', 'math.cpp': 'int add(int a, int b) { return a + b; }' }), 'main.cpp', 3, 'type', /main\.cpp.* does not know.*#include "math\.h"/],
  ['promised only', files({ 'main.cpp': main('std::cout << add(1, 2);', 'math.h'), 'math.h': '\nint add(int a, int b);' }), 'main.cpp', 4, 'link', /line 2 of `math\.h`.*not written anywhere/],
  ['promised with other types', files({ 'main.cpp': main('std::cout << add(1, 2);', 'math.h'), 'math.h': 'int add(int a, int b);', 'math.cpp': 'int add(int a, double b) { return a + b; }' }), 'main.cpp', 4, 'link', /line 1 of `math\.cpp`.*different function/],
  ['a whole function in a header', files({ 'main.cpp': main('std::cout << add(1, 2);', 'math.h'), 'math.h': '#pragma once\nint add(int a, int b) { return a + b; }', 'other.cpp': '#include "math.h"\nint three() { return add(1, 2); }' }), 'math.h', 2, 'link', /more than one file/],
  ['two functions with one name', files({ 'main.cpp': 'int f() { return 1; }\nint main() { return f(); }', 'b.cpp': '\n\nint f() { return 2; }' }), 'b.cpp', 3, 'link', /here and on line 1 of `main\.cpp`/],
  ['a changing global in a header', files({ 'main.cpp': '#include "g.h"\nint main() { return score; }', 'g.h': '#pragma once\nint score = 0;', 'b.cpp': '#include "g.h"' }), 'g.h', 2, 'link', /more than one file/],
  ['no pragma once', files({ 'main.cpp': '#include "a.h"\n#include "b.h"\nint main() { return 0; }', 'a.h': '#include "b.h"', 'b.h': 'enum class Move { Up };' }), 'b.h', 1, 'type', /pasted in twice.*#pragma once/],
  ['a header that includes itself', files({ 'main.cpp': '#include "a.h"\nint main() { return 0; }', 'a.h': '#include "a.h"' }), 'a.h', 1, 'syntax', /including itself/],
  ['a wrong file name', files({ 'main.cpp': '#include "maths.h"\nint main() { return 0; }', 'math.h': '' }), 'main.cpp', 1, 'syntax', /no file called.*Did you mean `"math\.h"`/],
  ['a missing ; in a header', files({ 'main.cpp': '#include "u.h"\nint main() { return 0; }', 'u.h': '\nint add(int a, int b)' }), 'u.h', 2, 'syntax', /./],
  ['two mains', files({ 'main.cpp': 'int main() { return 0; }', 'b.cpp': 'int main() { return 1; }' }), 'b.cpp', 1, 'link', /`main` is written twice/],
  ['forgot the namespace', main('std::cout << add(1, 2);').replace('int main', 'namespace bank { int add(int a, int b) { return a + b; } }\nint main'), undefined, 4, 'type', /`bank::add`/],
  ['two of one name', '#include <iostream>\nnamespace a { int size() { return 1; } }\nnamespace b { int size() { return 2; } }\nusing namespace a;\nusing namespace b;\nint main() {\n  std::cout << size();\n}', undefined, 7, 'type', /cannot choose/],
  ['two variables of one name', '#include <iostream>\nnamespace a { int n = 1; }\nnamespace b { int n = 2; }\nusing namespace a;\nusing namespace b;\nint main() {\n  std::cout << n;\n}', undefined, 7, 'type', /could be `a::n` or `b::n`/],
  ['written outside without a promise', 'namespace bank { int add(int a, int b); }\nint bank::ad(int a, int b) { return a + b; }\nint main() { return 0; }', undefined, 2, 'type', /never promised/],
  ['an enum name without its enum', 'enum class Color { Red };\nint main() {\n  Color c = Red;\n}', undefined, 3, 'type', /`Color::Red`/],
  ['a misspelled enum name', 'enum class Color { Red };\nint main() {\n  Color c = Color::Rad;\n}', undefined, 3, 'type', /Did you mean `Color::Red`/],
  ['an enum is not a number', 'enum class Color { Red };\nint main() {\n  int c = Color::Red;\n}', undefined, 3, 'type', /static_cast<int>/],
  ['a number is not an enum', 'enum class Color { Red };\nint main() {\n  Color c = 0;\n}', undefined, 3, 'type', /Color::Red/],
  ['comparing an enum with a number', '#include <iostream>\nenum class Color { Red };\nint main() {\n  std::cout << (Color::Red == 0);\n}', undefined, 4, 'type', /static_cast<int>/],
  ['two different enums', '#include <iostream>\nenum class A { X };\nenum class B { X };\nint main() {\n  std::cout << (A::X == B::X);\n}', undefined, 5, 'type', /./],
  ['printing an enum', '#include <iostream>\nenum class Color { Red };\nint main() {\n  std::cout << Color::Red;\n}', undefined, 4, 'type', /does not know how to print a `Color`/],
  ['changing a const generator', '#include <random>\nint roll(const std::mt19937& gen) {\n  std::uniform_int_distribution<int> d(1, 6);\n  return d(gen);\n}\nint main() { return 0; }', undefined, 4, 'type', /./],
  ['a distribution without a generator', '#include <random>\nint main() {\n  std::uniform_int_distribution<int> d(1, 6);\n  return d();\n}', undefined, 4, 'type', /needs a generator/],
  ['assert with a comma', '#include <cassert>\n#include <vector>\nint main() {\n  std::vector<int> v;\n  assert(v == std::vector<int>{1, 2});\n}', undefined, 5, 'type', /./],
];

describe('mistakes are found where they are', { concurrency: parallel }, () => {
  for (const [name, source, file, line, kind, says] of BAD) {
    test(name, async () => {
      const { error } = runCpp(source);
      assert.ok(error, 'no error');
      const all = [error.message.en, error.why?.en, error.fix?.en].join(' ');
      assert.match(all, says);
      assert.deepEqual([error.file, error.line, error.kind], [file, line, kind], all);
      assert.match(error.message.ar, /[\u0600-\u06ff]/);
      if (!hasGpp || name === 'a missing ; in a header') return;
      assert.equal((await gpp(source)).compiled, false, 'g++ accepts this');
    });
  }
});

test('a failed assert says what the two sides were', () => {
  const { error, output, steps } = runCpp('#include <iostream>\n#include <cassert>\nint half(int x) { return x / 2; }\nint main() {\n  std::cout << "a";\n  assert(half(9) == 5);\n  std::cout << "b";\n}');
  assert.equal(output, 'a');
  assert.equal(error?.kind, 'runtime');
  assert.match(error!.message.en, /half\(9\) == 5/);
  assert.match(error!.why!.en, /`4 == 5`/);
  assert.deepEqual(steps[steps.length - 1].calc, ['half(9) == 5', '4 == 5', 'false']);
});

test('the trace says which file each line is in, and shows names, not numbers', () => {
  const { steps } = runCpp(files({
    'main.cpp': main('Dir d = turn(Dir::Up);\nstd::cout << "line 2";', 'dir.h'),
    'dir.h': '#pragma once\nenum class Dir { Up, Down };\nDir turn(Dir d);',
    'dir.cpp': '#include "dir.h"\n\nDir turn(Dir d) { return Dir::Down; }',
  }));
  assert.deepEqual(steps.slice(0, 3).map((s) => [s.file, s.line]), [['dir.cpp', 3], ['dir.cpp', 3], ['main.cpp', 4]]);
  const d = steps[2].frames[0].vars[0];
  assert.deepEqual([d.type, d.value], ['Dir', 'Dir::Down']);
  assert.match(steps[3].event.en, /"line 2"/);
});

test('a constant from a header is shown once', () => {
  const { steps } = runCpp(files({ 'main.cpp': '#include "k.h"\nint main() { return f(); }', 'k.h': '#pragma once\nconst int K = 3;\nint f();', 'k.cpp': '#include "k.h"\nint f() { return K - 3; }' }));
  assert.equal(steps.filter((s) => s.file === 'k.h').length, 1);
  assert.equal(steps[steps.length - 1].frames.filter((f) => f.vars.some((v) => v.name === 'K')).length, 1);
});

test('a switch that forgets a name gets a warning', () => {
  const { warnings } = runCpp('enum class C { A, B };\nint main() {\n  C c = C::A;\n  switch (c) {\n    case C::A: return 0;\n  }\n}');
  assert.match(warnings[0].message.en, /forgets `C::B`/);
});

test('files survive being joined and split, and checks can look inside one', () => {
  const all = files({ 'main.cpp': main('return 0;\n', 'a.h'), 'a.h': '#pragma once\n\nint f();\n', 'empty.h': '' });
  assert.equal(joinFiles(splitFiles(all)), all);
  assert.deepEqual(splitFiles(all).map((f) => f.name), ['main.cpp', 'a.h', 'empty.h']);
  assert.ok(contains(all, 'a.h: int f()') && !contains(all, 'main.cpp: int f()'));
  assert.ok(contains(all, 'a.h: #pragma once') && contains(all, '#include "a.h"') && !contains(all, '#include "b.h"'));
  const changed = withMain(files({ 'main.cpp': main('std::cout << f();', 'a.h'), 'a.h': 'int f();', 'a.cpp': 'int f() { return 1; }' }), 'std::cout << f() + 1;');
  assert.equal(runCpp(changed).output, '2');
});
