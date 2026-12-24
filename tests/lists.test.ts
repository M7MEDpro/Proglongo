import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { runCpp } from '../src/engine/cpp/run.ts';
import { gpp, hasGpp, parallel } from './gpp.ts';

const HEADERS = ['iostream', 'iomanip', 'string', 'vector', 'array', 'algorithm'].map((h) => `#include <${h}>`).join('\n');
const main = (body: string, extra = '') => `${HEADERS}\n${extra}\nint main() {\n${body}\n}\n`;

/** Programs that must print exactly what real C++ prints. */
const SAME: [name: string, source: string, input?: string][] = [
  ['plain array', main('int a[3] = {10, 20, 30}; a[1] = 5; a[0] += a[2]; a[2]++; std::cout << a[0] << " " << a[1] << " " << a[2] << " " << std::size(a);')],
  ['counted size', main('int a[] = {4, 5, 6, 7}; double b[] = {1, 2.5}; std::cout << std::size(a) << b[0] + b[1];')],
  ['missing values are zero', main('int a[5] = {1, 2}; int z[3] = {}; bool b[2]{}; std::string s[2]; for (int i = 0; i < 5; i++) std::cout << a[i]; std::cout << z[2] << b[1] << s[0] << "|";')],
  ['const sizes', main('const int N = 2; constexpr int M = N * 2 + 1; int a[M] = {}; std::array<int, N + 1> b = {7, 8, 9}; a[M - 1] = 3; std::cout << std::size(a) << a[4] << b.size() << b[2];')],
  ['globals start at zero', `${HEADERS}\nint total;\nint seen[3];\nstd::string word;\nconst int DAYS[] = {31, 28};\nint next() { static int n; static int all[2]; all[0]++; return ++n + all[0]; }\nint main() { std::cout << total << seen[0] << seen[2] << word << DAYS[1]; next(); std::cout << next(); }`],
  ['index expressions', main('int a[] = {5, 6, 7, 8}; int i = 0; std::cout << a[i++] << a[i++] << i << a[i + 1] << a[a[0] - 4]; a[i++] = 1; std::cout << i << a[2]; a[--i] += 4; std::cout << i << a[2];')],
  ['function as an index', main('int a[] = {0, 0, 0}; a[where()] = 5; a[where()] += 2; std::cout << a[1] << a[2];', 'int where() { static int n = 0; std::cout << "w"; return ++n; }')],
  ['arrays into functions', main('int a[] = {1, 2, 3}; twice(a, 3); std::cout << sum(a, 3) << sum(a, 2); const int c[] = {4, 4}; std::cout << sum(c, 2);', 'void twice(int a[], int n) { for (int i = 0; i < n; i++) a[i] *= 2; }\nint sum(const int a[], int n) { int s = 0; for (int i = 0; i < n; ++i) s += a[i]; return s; }')],
  ['sized array parameter', main('int a[] = {1, 2}; f(a); std::cout << a[0];', 'void g(int a[]) { a[0]++; }\nvoid f(int a[50]) { a[0] = 9; g(a); }')],
  ['std::array', main('std::array<int, 3> a = {3, 1, 2}; std::array<int, 3> b = a; b[0] = 9; std::cout << a[0] << b[0] << a.size() << a.front() << a.back() << a.at(1) << (a == b) << (a != b) << a.empty(); a = b; std::cout << (a == b); a.fill(7); std::cout << a[2];')],
  ['std::array braces', main('std::array<int, 3> a{{1, 2, 3}}; std::array<int, 2> b{}; std::array<std::array<int, 2>, 2> g = {{ {1, 2}, {3, 4} }}; std::cout << a[1] << b[1] << g[1][0];')],
  ['vector grows', main('std::vector<int> v; std::cout << v.empty() << v.size(); v.push_back(5); v.push_back(6); v.push_back(v[0] + v[1]); std::cout << v.size() << v.back() << v.front() << v[1]; v.pop_back(); std::cout << v.size() << v.back(); v.clear(); std::cout << v.empty();')],
  ['vector constructors', main('std::vector<int> a(3); std::vector<int> b(3, 7); std::vector<int> c{3, 7}; std::vector<std::string> d(2, "hi"); std::vector<int> e(b); std::vector<int> f = {}; std::cout << a.size() << a[2] << b.size() << b[2] << c.size() << c[1] << d[1] << e[0] << f.size(); b = {1, 2}; std::cout << b.size() << b[1]; b = std::vector<int>(4, 9); std::cout << b.size() << b[3]; auto g = std::vector<double>{1.5, 2}; std::cout << g[0] + g[1];')],
  ['vectors are copied', main('std::vector<int> a = {1, 2, 3}; std::vector<int> b = a; auto c = a; const std::vector<int>& r = a; b[0] = 100; a.push_back(4); std::cout << a[0] << b[0] << b.size() << c.size() << r.size() << (b == a) << (c == std::vector<int>{1, 2, 3});')],
  ['vectors and functions', main('std::vector<int> v = {5, 12, 8}; change(v); std::cout << v[0]; really(v); std::cout << v[0] << v.size(); std::vector<int> big = above(v, 9); for (int x : big) std::cout << x << ","; std::cout << total(v) << total({1, 2, 3}) << above({1, 20, 3}, 2).size() << above({30}, 1)[0];', 'void change(std::vector<int> v) { v[0] = 99; }\nvoid really(std::vector<int>& v) { v[0] = 99; v.push_back(1); }\nstd::vector<int> above(const std::vector<int>& v, int limit) { std::vector<int> out; for (int x : v) if (x > limit) out.push_back(x); return out; }\nint total(const std::vector<int>& v) { int s = 0; for (int x : v) s += x; return s; }')],
  ['returning braces', main('std::cout << pair(3)[1] << none().size() << pair(1).at(0);', 'std::vector<int> pair(int a) { return {a, a * 2}; }\nstd::vector<int> none() { return {}; }')],
  ['overloads by list', main('std::vector<int> v = {1}; std::vector<std::string> w = {"a", "b"}; show(v); show(w); show(3); show("x");', 'void show(const std::vector<int>& v) { std::cout << "ints" << v.size(); }\nvoid show(const std::vector<std::string>& v) { std::cout << "words" << v.size(); }\nvoid show(int x) { std::cout << x; }\nvoid show(const std::string& s) { std::cout << s; }')],
  ['insert and erase', main('std::vector<int> v = {1, 2, 3, 4, 5}; v.insert(v.begin(), 0); v.insert(v.begin() + 3, 77); v.insert(v.end(), 6); v.erase(v.begin() + 1); v.erase(v.end() - 1); v.erase(v.begin(), v.begin() + 2); for (int x : v) std::cout << x << " "; v.resize(6); std::cout << v[5]; v.resize(1); v.resize(2, 8); std::cout << v.size() << v[1];')],
  ['range-for', main('std::vector<int> v = {1, 2, 3}; for (int x : v) { x = 0; } for (int& x : v) x *= 10; for (const int& x : v) std::cout << x; for (auto x : v) std::cout << x + 1; for (auto& x : v) ++x; for (double d : v) std::cout << d / 2 << " "; int a[] = {7, 8}; for (int x : a) std::cout << x; for (int x : {4, 5}) std::cout << x; for (int x : std::vector<int>(2, 3)) std::cout << x;')],
  ['range-for control', main('for (int x : {1, 2, 3, 4, 5}) { if (x == 2) continue; if (x == 4) break; std::cout << x; } std::cout << find({4, 5, 6}, 5);', 'int find(const std::vector<int>& v, int want) { int i = 0; for (int x : v) { if (x == want) return i; i++; } return -1; }')],
  ['range-for text', main('std::string s = "abc"; for (char c : s) std::cout << c << "."; for (char& c : s) c = static_cast<char>(c - 32); std::cout << s; std::vector<std::string> w = {"hi", "yo"}; for (std::string& x : w) x += "!"; for (const std::string& x : w) std::cout << x; for (const auto& x : w) std::cout << x.size(); for (char c : w[1]) std::cout << c;')],
  ['plain grid', main('int g[2][3] = { {1, 2, 3}, {4, 5, 6} }; g[1][0] = 9; for (int r = 0; r < 2; r++) { for (int c = 0; c < 3; c++) std::cout << g[r][c]; std::cout << "\\n"; } int z[2][2] = {}; int h[][2] = { {1}, {2, 3} }; std::cout << z[1][1] << h[0][1] << std::size(h) << std::size(h[0]);')],
  ['vector grid', main("std::vector<std::vector<char>> g(2, std::vector<char>(3, '.')); g[1][2] = 'X'; g[0][0]++; for (const auto& row : g) { for (char c : row) std::cout << c; std::cout << '\\n'; } std::vector<std::vector<int>> j = { {1}, {2, 3} }; j.push_back({4, 5, 6}); j[0].push_back(7); std::cout << j.size() << j[2].size() << j[0][1]; std::vector<int> row = j[1]; row[0] = 0; std::cout << j[1][0];")],
  ['grid of text', main('std::vector<std::string> map = {"#..", "..#"}; map[0][1] = \'@\'; std::cout << map[0] << map[1][2] << map[1].size() << map.size(); map[1] = "new"; std::cout << map[1];')],
  ['grid into a function', main('int g[2][3] = { {1, 2, 3}, {4, 5, 6} }; std::cout << sum(g, 2); std::vector<std::vector<int>> v = { {1, 2}, {3} }; clear(v); std::cout << v[0][0] << v[1][0];', 'int sum(const int g[][3], int rows) { int s = 0; for (int r = 0; r < rows; r++) for (int c = 0; c < 3; c++) s += g[r][c]; return s; }\nvoid clear(std::vector<std::vector<int>>& g) { for (auto& row : g) for (int& x : row) x = 0; }')],
  ['swap', main('int a[] = {1, 2, 3}; std::swap(a[0], a[2]); std::cout << a[0] << a[2]; std::vector<int> x = {1}, y = {2, 3}; std::swap(x, y); std::cout << x.size() << y[0]; std::vector<std::string> w = {"a", "b"}; std::swap(w[0], w[1]); std::cout << w[0]; std::string s = "ab"; std::swap(s[0], s[1]); std::cout << s;')],
  ['algorithms', main('std::vector<int> v = {5, 2, 9, 2}; std::sort(v.begin(), v.end()); for (int x : v) std::cout << x; std::reverse(v.begin(), v.end()); for (int x : v) std::cout << x; std::cout << std::count(v.begin(), v.end(), 2) << (std::find(v.begin(), v.end(), 9) != v.end()) << (std::find(v.begin(), v.end(), 4) == v.end()) << (std::find(v.begin(), v.end(), 5) - v.begin()); std::string s = "hello"; std::sort(s.begin(), s.end()); std::cout << s; std::reverse(s.begin(), s.end()); std::cout << s << std::count(s.begin(), s.end(), \'l\'); std::string back(s.begin() + 1, s.end()); std::cout << back; std::sort(v.begin() + 1, v.end()); std::cout << v[1];')],
  ['sorting words', main('std::vector<std::string> w = {"pear", "Fig", "apple", "app"}; std::sort(w.begin(), w.end()); for (const std::string& x : w) std::cout << x << " "; std::array<double, 3> d = {2.5, -1, 0}; std::sort(d.begin(), d.end()); std::cout << d[0] << d[2];')],
  ['max of many', main('int a = 4; std::cout << std::max({a, 9, 2}) << std::min({2.5, 1.5}) << std::max({std::string("b"), std::string("c")});')],
  ['text editing', main('std::string s = "hello world"; s.replace(0, 5, "HELLO"); s.insert(5, ","); s.erase(6, 1); s.erase(9); std::cout << s << "|" << s.find("L", 3) << s.rfind(\'L\') << (s.find("zz") == std::string::npos) << s.starts_with("HE") << s.ends_with(\'r\') << s.size(); s.append("!").append("?"); std::cout << s;'.replace('s.append("!").append("?");', 's.append("!");'))],
  ['find in a loop', main('std::string s = "a,bb,,c"; std::size_t from = 0; std::vector<std::string> parts; while (true) { std::size_t at = s.find(\',\', from); if (at == std::string::npos) { parts.push_back(s.substr(from)); break; } parts.push_back(s.substr(from, at - from)); from = at + 1; } for (const auto& x : parts) std::cout << "[" << x << "]"; std::string line(5, \'-\'); std::cout << line << std::string(3, \'*\');')],
  ['old C text', main('char w[] = "hi"; w[0] = \'H\'; std::cout << w << std::size(w) << (w[2] == \'\\0\'); std::string s = w; s += "!"; std::cout << s; char big[10] = "yes"; std::cout << big << std::size(big);')],
  ['reading into a list', main('std::vector<int> v; int x; while (std::cin >> x) v.push_back(x); int a[2] = {}; std::cout << v.size() << v.back() << a[0];'), '4 5 6 7'],
  ['reading into boxes', main('int a[3]; for (int i = 0; i < 3; i++) std::cin >> a[i]; std::vector<std::string> w(2); int i = 0; std::cin >> w[i++]; std::getline(std::cin >> std::ws, w[i]); std::cout << a[0] + a[1] + a[2] << w[0] << w[1] << i;'), '1 2 3\nred\ndark green'],
  ['columns', main('std::cout << std::setw(5) << 42 << "|" << std::left << std::setw(6) << "ab" << "|" << std::right << std::setw(3) << 1234 << std::setfill(\'0\') << std::setw(4) << 7 << 8 << std::setw(4) << std::fixed << std::setprecision(1) << 2.55;')],
  ['references into a list', main('std::vector<int> v = {1, 2, 3}; int& mid = v[1]; mid = 50; auto& row = v; row[0] = 7; std::cout << v[1] << v[0]; int copy = v[2]; copy = 0; std::cout << v[2]; int a[] = {1, 2}; auto& r = a; r[1] = 9; std::cout << a[1];')],
  ['chains and mixes', main('int a[2] = {}; a[0] = a[1] = 4; a[0] = a[1]++ + a[0]; std::cout << a[0] << a[1]; std::vector<bool> on(3, false); on[1] = true; std::cout << on[0] << on[1]; std::vector<int> v(3); v[0] = v.size(); std::cout << v[0] << (v[0] > 2 ? "y" : "n");')],
  ['using namespace std', '#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() { vector<int> v = {1, 2}; vector<vector<int>> g(2, vector<int>(2, 1)); for (int x : v) cout << x; cout << g[1][1]; vector<string> w; w.push_back("q"); cout << w[0]; }'],
  ['tail comma and types', main('std::vector<double> d = {1, 2, 3,}; std::vector<char> c = {\'a\', 98}; std::vector<std::size_t> z = {1}; long long big[2] = {3000000000, 1}; std::cout << d.size() << c[1] << z[0] << big[0]; const std::vector<int> k = {1, 2}; std::cout << k[1] << k.at(0) << k.size();')],
  ['shadow and scope', main('for (int i = 0; i < 2; i++) { int a[2] = {}; a[0]++; std::vector<int> v; v.push_back(i); std::cout << a[0] << v.size(); }')],
];

describe('lists print the same as g++', { concurrency: parallel }, () => {
  for (const [name, source, input] of SAME) {
    test(name, async () => {
      const ours = runCpp(source, input);
      assert.equal(ours.error, undefined, JSON.stringify(ours.error));
      if (!hasGpp) return;
      const real = await gpp(source, input);
      assert.ok(real.compiled, real.messages);
      assert.equal(ours.output, real.output);
    });
  }
});

const REJECTED: [name: string, body: string, says: RegExp, extra?: string][] = [
  ['too many values', 'int a[2] = {1, 2, 3};', /3 values here, but only 2/],
  ['too many in std::array', 'std::array<int, 2> a = {1, 2, 3};', /3 values here/],
  ['no size', 'int a[];', /no size/],
  ['copying a plain array', 'int a[2] = {1, 2}; int b[2] = a;', /cannot be copied/],
  ['assigning a plain array', 'int a[2] = {1, 2}; int b[2]; b = a;', /cannot be filled/],
  ['assigning braces to a plain array', 'int a[2]; a = {1, 2};', /cannot be filled/],
  ['array from a number', 'int a[2] = 5;', /inside `\{ \}`/],
  ['brackets after the type', 'int[] a = {1, 2};', /goes after the name/],
  ['size after the type', 'int[2] a = {1, 2};', /goes after the name/],
  ['.size of a plain array', 'int a[2] = {}; std::cout << a.size();', /plain array, which has no/],
  ['size inside a function', 'int a[2] = {}; f(a);', /no longer knows/, 'void f(int a[]) { std::cout << std::size(a); }'],
  ['range-for inside a function', 'int a[2] = {}; f(a);', /no longer knows/, 'void f(int a[]) { for (int x : a) std::cout << x; }'],
  ['vector for a plain array', 'std::vector<int> v = {1}; f(v);', /takes a plain array/, 'void f(int a[]) { a[0] = 1; }'],
  ['changing a const array', 'const int a[2] = {1, 2}; a[0] = 5;', /is `const`/],
  ['const vector', 'const std::vector<int> v = {1, 2}; v.push_back(3);', /is `const`/],
  ['const vector parameter', 'f({1, 2});', /is `const`/, 'void f(const std::vector<int>& v) { v[0] = 1; }'],
  ['const array into a changer', 'const int a[] = {1}; f(a);', /is `const`/, 'void f(int a[]) { a[0] = 1; }'],
  ['printing a vector', 'std::vector<int> v = {1, 2}; std::cout << v;', /cannot print all/],
  ['text in a number list', 'std::vector<int> v = {1, "two"};', /is text/],
  ['number in a text list', 'std::vector<std::string> v; v.push_back(5);', /whole number/],
  ['decimal in braces', 'std::vector<int> v = {1.5};', /refuses to squeeze/],
  ['vector from a number', 'std::vector<int> v = 5;', /holds a list/],
  ['a list for a number', 'std::vector<int> v = {1}; int x = v;', /is a list of/],
  ['different lists', 'std::vector<int> v = {1}; std::vector<double> d = v;', /a list of `int`/],
  ['push_back on std::array', 'std::array<int, 2> a = {1, 2}; a.push_back(3);', /never changes/],
  ['misspelled action', 'std::vector<int> v; v.push(3);', /no `.push\(\)`/],
  ['length of a vector', 'std::vector<int> v; std::cout << v.length();', /no `.length\(\)`/],
  ['erase by number', 'std::vector<int> v = {1, 2}; v.erase(1);', /plain number as the position/],
  ['std::array size from a variable', 'int n = 3; std::array<int, n> a;', /not known before/],
  ['std::array without a size', 'std::array<int> a;', /also needs its size/],
  ['const items', 'const std::vector<int> v = {1}; for (int& x : v) x = 2;', /must be `const` too/],
  ['reference of another type', 'std::vector<int> v = {1}; for (double& x : v) x = 2;', /items are `int`/],
  ['range-for over a number', 'int n = 3; for (int x : n) std::cout << x;', /nothing to go through/],
  ['loop variable afterwards', 'std::vector<int> v = {1}; for (int x : v) { } std::cout << x;', /does not exist here/],
  ['auto with braces', 'auto v = {1, 2}; std::cout << v.at(0);', /holds one value/],
  ['two values for one', 'int x = {1, 2};', /holds one value/],
  ['swap of two types', 'int a = 1; double b = 2; std::swap(a, b);', /same type/],
  ['sort the list itself', 'std::vector<int> v = {2, 1}; std::sort(v);', /where to start/],
  ['two dots of text into a char', 'std::string s = "ab"; s[0] = "J";', /is text/],
  ['char array too small', 'char w[2] = "hi";', /needs 3 boxes/],
  ['array of arrays braces', 'std::array<std::array<int, 2>, 2> g = { {1, 2}, {3, 4} };', /one more pair/],
];

describe('list mistakes are rejected like g++', { concurrency: parallel }, () => {
  for (const [name, body, says, extra = ''] of REJECTED) {
    test(name, async () => {
      const source = main(body, extra);
      const ours = runCpp(source);
      assert.ok(ours.error, `accepted, printed ${JSON.stringify(ours.output)}`);
      assert.equal(ours.output, '', 'compile errors must appear before anything runs');
      assert.match(ours.error.message.en, says);
      assert.match(ours.error.message.ar, /[\u0600-\u06ff]/);
      if (hasGpp) assert.equal((await gpp(source)).compiled, false, 'g++ accepts this');
    });
  }
});

test('missing libraries are named', () => {
  const says = (code: string) => runCpp(`#include <iostream>\nint main() { ${code} }`).error?.message.en ?? 'fine';
  assert.match(says('std::vector<int> v;'), /needs `#include <vector>`/);
  assert.match(says('std::array<int, 2> a = {};'), /needs `#include <array>`/);
  assert.match(says('std::cout << std::max({1, 2});'), /needs `#include <algorithm>`/);
  assert.equal(says('int a[2] = {1, 2}; std::cout << a[0];'), 'fine');
});

test('going outside a list stops with an explanation', () => {
  const says = (body: string, extra = '') => runCpp(main(body, extra)).error!;
  const past = says('int a[3] = {1, 2, 3}; for (int i = 0; i <= 3; i++) std::cout << a[i];');
  assert.match(past.message.en, /`a\[3\]` does not exist. The last one is `a\[2\]`/);
  assert.match(past.fix!.en, /not `<=`/);
  assert.match(says('std::vector<int> v = {1}; std::cout << v[-1];').message.en, /does not exist/);
  assert.match(says('std::vector<int> v = {1}; std::cout << v.at(5);').why!.en, /would stop here too/);
  assert.match(says('std::vector<int> v; v[0] = 5;').message.en, /is empty/);
  assert.match(says('std::vector<int> v; v.pop_back();').message.en, /nothing to take/);
  assert.match(says('std::vector<int> v; std::cout << v.back();').message.en, /nothing to take/);
  assert.match(says('int a[3]; std::cout << a[1];').message.en, /`a\[1\]` was never given a value/);
  assert.match(says('std::vector<int> v = {1, 2}; for (int x : v) v.push_back(x);').message.en, /changed its size/);
  assert.match(says('std::vector<int> v = {1}; for (std::size_t i = 0; i <= v.size() - 2; i++) std::cout << v[i];').message.en, /does not exist/);
  assert.match(says('std::string s = "abc"; s.erase(s.find("z"));').message.en, /not found/);
  assert.match(says('std::vector<int> v(-1);').message.en, /not a size/);
  assert.match(says('int n = 3; int a[n];').message.en, /not known before/);
  assert.match(says("char w[2] = {'h', 'i'}; std::cout << w;").message.en, /no `'\\0'`/);
});

test('the trace draws every box', () => {
  const r = runCpp(main('  int a[3] = {1, 2, 3};\n  int i = 1;\n  a[i] = a[0] + 9;\n  std::vector<int> v;\n  v.push_back(a[1] * 2);\n  for (int& x : v) x++;'));
  const at = (re: RegExp) => r.steps.find((s) => re.test(s.event.en))!;
  const put = at(/^`a\[1\]` was 2. Now it is 10/);
  assert.equal(put.calc!.at(-1), '10');
  const row = put.frames[0].vars.find((v) => v.name === 'a')!;
  assert.deepEqual(row.items!.map((x) => [x.value, x.changed, x.used]), [['1', false, true], ['10', true, true], ['3', false, false]]);
  assert.match(at(/^Add 20 at the end/).event.en, /`v` now has 1/);
  assert.deepEqual(at(/^Round 1/).frames[0].vars.find((v) => v.name === 'x')!.refTo, 'v[0]');
  assert.ok(at(/No more items/));
  const text = runCpp(main('std::string s = "abc"; std::cout << s[1];')).steps[1];
  assert.deepEqual(text.frames[0].vars[0].used, [1]);
});

test('a list seen through two names changes in both', () => {
  const r = runCpp(main('  std::vector<int> v = {1, 2};\n  f(v);', 'void f(std::vector<int>& list) {\n  list[0] = 5;\n}'));
  const step = r.steps.find((s) => /was 1. Now it is 5/.test(s.event.en))!;
  assert.equal(step.frames.length, 2);
  for (const f of step.frames) assert.deepEqual(f.vars[0].items!.map((x) => x.changed), [true, false], f.fn);
});

test('big lists stay quick', () => {
  const began = performance.now();
  const r = runCpp(main('std::vector<int> v; for (int i = 0; i < 2000; i++) v.push_back((i * 7919) % 2003); std::sort(v.begin(), v.end()); long long s = 0; for (int x : v) s += x; std::cout << s;'));
  assert.equal(r.error, undefined);
  assert.ok(performance.now() - began < 3000);
});
