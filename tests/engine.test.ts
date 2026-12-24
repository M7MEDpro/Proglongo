import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { runCpp } from '../src/engine/cpp/run.ts';
import { gpp, hasGpp, parallel } from './gpp.ts';

const main = (body: string, extra = '') =>
  `#include <iostream>\n#include <iomanip>\n#include <cmath>\n#include <string>\n${extra}\nint main() {\n${body}\n}\n`;

/** Programs that must print exactly what real C++ prints. */
const SAME: [name: string, source: string, input?: string][] = [
  ['division', main('std::cout << 7/2 << " " << -7/2 << " " << 7%3 << " " << -7%3 << " " << 7.0/2 << " " << 7/2.0f;')],
  ['precedence', main('std::cout << 2+3*4 << (2+3)*4 << 10-4-3 << 20/2/5 << -3*-2 << 1+2 << "x";')],
  ['doubles', main('std::cout << 3.0 << " " << 0.1+0.2 << " " << 1e6 << " " << 1234567.0 << " " << 0.0001 << " " << 0.00001 << " " << 100000.0 << " " << 1.0/3 << " " << 123456.789 << " " << -0.5 << " " << 2.50;')],
  ['fixed', main('std::cout << std::fixed << std::setprecision(2) << 3.14159 << " " << 0.125 << " " << 2.675 << " " << 1.005 << " " << 0.375 << " " << 10.0 << " " << 99.995 << " " << -0.125 << " " << std::setprecision(0) << 2.5 << " " << 3.5;')],
  ['precision', main('std::cout << std::setprecision(3) << 3.14159 << " " << 1234.5 << " " << 0.00012345;')],
  ['float', main('float a = 0.1f; float b = 0.2f; std::cout << a + b << " " << a * 3 << " " << (a + b == 0.3f);')],
  ['bool and char', main("bool b = true; char c = 'A'; std::cout << b << !b << c << c + 1 << static_cast<char>(c + 1) << (5 > 3) << std::boolalpha << b << (1 == 2);")],
  ['char arithmetic', main("char c = 'a'; c++; c += 2; std::cout << c << int(c) << static_cast<int>('0') << ('z' > 'a');")],
  ['assignment chain', main('int a, b; a = b = 5; a += b *= 2; std::cout << a << " " << b;')],
  ['increments', main('int i = 5; std::cout << i++ << i << ++i << i-- << --i; int j = i++ + 2; std::cout << j;')],
  ['narrowing', main('int x = 3.99; int y = -3.99; double d = 7/2; bool b = 5; int z = true; std::cout << x << y << d << b << z;')],
  ['unsigned', main('unsigned int u = 0; u = u - 1; std::cout << u << " " << (u > 0) << " " << 5u - 3;')],
  ['long long', main('long long big = 3000000000; big *= 2; long long f = 2147483647LL + 1; std::cout << big << " " << f << " " << 1000000LL * 1000000;')],
  ['escapes', main(String.raw`std::cout << "a\tb\n\"q\" \\ 'x'" << '\n' << "end" << std::endl << '\'';`)],
  ['text joins', main('std::string a = "Hi"; std::string b = a + ", " + "Sam" + \'!\'; b += " ok"; b += \'?\'; std::cout << b << b.size() << b.length() << b[0] << b.at(1) << b.back() << (a == "Hi") << (a < b) << a.empty();')],
  ['string edits', main('std::string s = "hello"; s[0] = \'J\'; s.push_back(\'!\'); std::cout << s << s.substr(1, 3) << s.substr(2) << s.find("l") << (s.find("z") == std::string::npos); s.pop_back(); s.clear(); std::cout << s.size();')],
  ['utf-8', main('std::string s = "أحمد"; std::cout << s << s.size();')],
  ['if chains', main('int g = 75; if (g >= 90) std::cout << "A"; else if (g >= 70) { std::cout << "B"; } else std::cout << "C"; if (g > 0 && !(g > 80) || false) std::cout << "ok";')],
  ['dangling else', main('int a = 1, b = 0; if (a) if (b) std::cout << "x"; else std::cout << "y";')],
  ['switch', main("for (int i = 0; i < 5; ++i) switch (i) { case 0: std::cout << 'z'; case 1: std::cout << 'o'; break; case 3: std::cout << 't'; break; default: std::cout << 'd'; }")],
  ['loops', main('int n = 0; while (n < 3) { n++; if (n == 2) continue; std::cout << n; } do { n--; } while (n > 0); std::cout << n; for (int i = 10; i > 0; i -= 3) { if (i == 4) break; std::cout << i << ","; } for (int i = 0, j = 5; i < 2; i++) std::cout << i + j;')],
  ['nested loops', main('for (int r = 1; r <= 3; ++r) { for (int c = 0; c < r; ++c) std::cout << "*"; std::cout << "\\n"; }')],
  ['shadowing', main('int x = 1; { int x = 2; std::cout << x; x = 9; } std::cout << x; for (int x = 5; x < 6; ++x) std::cout << x; std::cout << x;')],
  ['functions', main('int a = 3; add(a); std::cout << a << sq(a) << fact(10) << half(5); hi();', 'void add(int& x) { x += 4; }\nint sq(int x) { x = x * x; return x; }\nint fact(int n) { if (n <= 1) return 1; return n * fact(n - 1); }\ndouble half(int n) { return n / 2.0; }\nvoid hi() { std::cout << "hi"; return; }')],
  ['prototypes and globals', main('std::cout << twice(limit) << limit;', 'const int limit = 7;\nint twice(int);\n').replace('int twice(int);', 'int twice(int n);') + 'int twice(int n) { return n * 2; }\n'],
  ['const ref', main('std::string n = "Bo"; greet(n); greet("Al"); const std::string& r = n; n = "Cy"; std::cout << r;', 'void greet(const std::string& s) { std::cout << "Hi " << s << s.size(); }')],
  ['references', main('int a = 1; int& r = a; r = 8; a++; std::cout << a << r;')],
  ['maths', main('std::cout << std::sqrt(2.0) << " " << std::pow(2, 10) << " " << std::round(2.5) << std::floor(-1.5) << std::ceil(1.2) << " " << std::abs(-4) << std::abs(-4.5) << std::max(3, 9) << std::min(2.5, 1.5);', '#include <algorithm>')],
  ['conversions', main('std::cout << std::to_string(42) + "!" << std::to_string(1.5) << std::stoi("12") + 1 << std::stod("2.5") * 2;')],
  ['swap', main('int a = 1, b = 2; std::swap(a, b); std::cout << a << b;', '#include <utility>')],
  ['ternary', main('int a = 5; std::cout << (a > 3 ? "big" : "small") << (a > 9 ? 1 : 2.5);')],
  ['short circuit', main('int d = 0; if (d != 0 && 10 / d > 1) std::cout << "x"; else std::cout << "safe";')],
  ['auto and braces', main('auto a = 5; auto b = 5.0; auto c = \'c\'; auto s = std::string("t"); int z{}; int w{4}; int v(6); std::cout << a / 2 << b / 2 << c << s << z << w << v;')],
  ['using namespace', '#include <iostream>\nusing namespace std;\nint main() { string s = "a"; int n = 2; cout << s << n << endl; }'],
  ['cin numbers', main('int a; double b; std::cin >> a >> b; std::cout << a + b;'), '3\n 4.5\n'],
  ['cin words', main('std::string a, b; char c; std::cin >> a >> c >> b; std::cout << b << c << a;'), 'one  two\nthree'],
  ['getline', main('int n; std::string line; std::cin >> n; std::getline(std::cin >> std::ws, line); std::cout << n << "[" << line << "]";'), '5\nhello big world\n'],
  ['getline trap', main('int n; std::string line; std::cin >> n; std::getline(std::cin, line); std::cout << n << "[" << line << "]";'), '5\nhello\n'],
  ['cin fails', main('int n = 7; int m = 8; std::cin >> n; std::cin >> m; std::cout << n << m;'), 'abc 4'],
  ['cin decimal into int', main('int n; std::cin >> n; std::cout << n;'), '4.7'],
  ['read until end', main('int x, sum = 0; while (std::cin >> x) sum += x; std::cout << sum;'), '1 2 3 4'],
  ['cin repaired', main('int n = 0; std::cin >> n; if (std::cin.fail()) { std::cout << "bad"; std::cin.clear(); std::cin.ignore(1000, \'\\n\'); } std::cin >> n; std::cout << n << std::cin.good();'), 'ten 5\n7 8\n'],
  ['ask until valid', main('int n = 0; while (!(std::cin >> n) || n < 1 || n > 5) { std::cin.clear(); std::cin.ignore(1000, \'\\n\'); std::cout << "again "; } std::cout << n;'), 'x\n9\n0 3\n4\n'],
  ['clear without ignore', main('int n = 0; char c = 0; std::cin >> n; std::cin.clear(); std::cin >> c; std::cin.ignore(); std::cin >> n; std::cout << c << n;'), 'ab12'],
  ['word operators', main('int a = 3; if (a > 1 and not (a == 5) or a == 9) std::cout << "yes"; std::cout << (not true);')],
  ['two counters', main('for (int i = 0, j = 6; i < j; ++i, --j) std::cout << i << j << " "; for (;;) break;')],
  ['comments', main('// one\n/* two\nthree */ std::cout << "a"; // << "b"\nstd::cout /* mid */ << 1;')],
  ['adjacent text', main('std::cout << "ab" "cd";')],
  ['no return', '#include <iostream>\nint main() { std::cout << "x"; }'],
  ['nameless parameter', '#include <iostream>\nint twice(int);\nint zero(int) { return 0; }\nint main() { std::cout << twice(4) << zero(3); }\nint twice(int n) { return n * 2; }\n'],
  ['overloads', main('p(1); p(1.5); p(2.5f); p("a"); p(\'c\'); p(true); p(1, 2); std::string s = "s"; p(s); std::cout << area(3) << area(3, 4);', 'void p(int) { std::cout << "int "; }\nvoid p(double) { std::cout << "double "; }\nvoid p(const std::string& s) { std::cout << "text" << s << " "; }\nvoid p(int a, int b) { std::cout << a + b << " "; }\nint area(int s) { return s * s; }\nint area(int w, int h) { return w * h; }')],
  ['defaults', main('std::cout << power(5) << " " << power(2, 5) << " "; line(); line(3); line(2, \'*\');', 'const int width = 4;\nint power(int b, int e = 2);\nint power(int b, int e) { int r = 1; for (int i = 0; i < e; i++) r *= b; return r; }\nvoid line(int n = width + 1, char c = \'-\') { for (int i = 0; i < n; i++) std::cout << c; std::cout << "\\n"; }')],
  ['static local', main('next(); next(); std::cout << next() << other() << other();', 'int next() { static int n = 0; n++; return n; }\nint other() { static int n = 10, step = 5; n += step; return n; }')],
  ['static in recursion', main('dig(4); dig(2);', 'void dig(int n) { static int calls = 0; calls++; if (n > 0) dig(n - 1); std::cout << n << calls << " "; }')],
  ['mutual recursion', main('std::cout << even(10) << odd(7) << even(3);', 'bool odd(int n);\nbool even(int n) { return n == 0 ? true : odd(n - 1); }\nbool odd(int n) { return n == 0 ? false : even(n - 1); }')],
  ['recursion', main('std::cout << fib(12) << " " << rev("stressed") << " " << gcd(84, 36) << " "; bits(10);', 'int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }\nstd::string rev(const std::string& s) { if (s.empty()) return ""; return rev(s.substr(1)) + s[0]; }\nint gcd(int a, int b) { if (b == 0) return a; return gcd(b, a % b); }\nvoid bits(int n) { if (n > 1) bits(n / 2); std::cout << n % 2; }')],
  ['letters', main('std::string s = "aZ 9!m"; for (std::size_t i = 0; i < s.size(); i++) { char c = s[i]; std::cout << static_cast<char>(std::toupper(c)) << static_cast<char>(std::tolower(c)) << (std::isdigit(c) != 0) << (std::isalpha(c) != 0) << (std::isspace(c) != 0) << (std::isupper(c) != 0) << (std::islower(c) != 0) << (std::isalnum(c) != 0) << (std::ispunct(c) != 0) << " "; } s[0] = std::toupper(s[0]); std::cout << s << std::toupper(\'a\');', '#include <cctype>')],
  ['reference edits text', main('std::string s = "hi"; loud(s); int a = 1, b = 2; order(b, a); std::cout << s << a << b;', 'void loud(std::string& s) { for (std::size_t i = 0; i < s.size(); i++) { s[i] = static_cast<char>(s[i] - 32); } s += "!"; }\nvoid order(int& x, int& y) { if (x > y) { int t = x; x = y; y = t; } }')],
  ['same name as a std function', main('int max = std::max(2, 3); std::cout << max << biggest(1, 5, 2);', '#include <algorithm>\nint biggest(int a, int b, int c) { return std::max(a, std::max(b, c)); }')],
  ['early return', main('std::cout << "a"; return 0; std::cout << "b";')],
];

describe('same output as g++', { concurrency: parallel, skip: !hasGpp && 'g++ not installed' }, () => {
for (const [name, source, input] of SAME) {
  test(name, async () => {
    const real = await gpp(source, input);
    assert.ok(real.compiled, `test program does not compile:\n${real.messages}`);
    const ours = runCpp(source, input);
    assert.equal(ours.error, undefined, JSON.stringify(ours.error));
    assert.equal(ours.output, real.output);
  });
}
});

/** Programs a real compiler rejects. We must reject them too, on the right line. */
const REJECTED: [name: string, body: string, line: number, says: RegExp][] = [
  ['missing semicolon', 'std::cout << "a"\nreturn 0;', 1, /missing a `;`/],
  ['missing semicolon after declaration', 'int x = 5\nstd::cout << x;', 1, /missing a `;`/],
  ['wrong arrows out', 'std::cout >> "a";', 1, /wrong way/],
  ['wrong arrows in', 'int x;\nstd::cin << x;', 2, /wrong way/],
  ['typo', 'int score = 1;\nstd::cout << scroe;', 2, /does not know/],
  ['wrong case', 'int Score = 1;\nstd::cout << score;', 2, /does not know/],
  ['no quotes', 'std::cout << Hello;', 1, /does not know/],
  ['no std', 'cout << 1;', 1, /needs `std::`/],
  ['capital type', 'Int x = 5;', 1, /does not know the word/],
  ['string without std', 'string x = "a";', 1, /needs `std::`/],
  ['redeclared', 'int x = 1;\nint x = 2;', 2, /already created/],
  ['const changed', 'const int x = 1;\nx = 2;', 2, /is `const`/],
  ['const incremented', 'const int x = 1;\nx++;', 2, /is `const`/],
  ['const empty', 'const int x;', 1, /needs its value/],
  ['auto empty', 'auto x;', 1, /cannot work out/],
  ['text in int', 'int x = "5";', 1, /is text/],
  ['number in string', 'std::string s = 5;', 1, /whole number/],
  ['name starts with digit', 'int 2nd = 5;', 1, /neither a number nor a name/],
  ['keyword as name', 'int return = 5;', 1, /cannot be used as a name/],
  ['space in name', 'int my age = 5;', 1, /cannot contain spaces|missing/],
  ['unclosed text', 'std::cout << "abc;\nreturn 0;', 1, /never closes/],
  ['unclosed bracket', 'std::cout << (1 + 2;', 1, /never closed/],
  ['extra bracket', 'std::cout << 1 + 2);', 1, /extra/],
  ['missing arrow', 'int x = 1;\nstd::cout << "a" x;', 2, /missing before/],
  ['narrowing braces', 'int x{3.5};', 1, /refuses/],
  ['modulo double', 'std::cout << 5.5 % 2;', 1, /whole numbers/],
  ['compare in cout', 'int a = 1;\nstd::cout << a == 1;', 2, /before this comparison/],
  ['text plus text', 'std::cout << "a" + "b";', 1, /cannot be joined/],
  ['else without if', 'if (1); std::cout << 1; else std::cout << 2;', 1, /has no `if`/],
  ['assign to literal', '5 = 6;', 1, /not a variable/],
  ['repeat type', 'int a = 1;\nstd::cout << int a;', 2, /does not belong/],
  ['missing value', 'int x = ;', 1, /value is missing/],
  ['Arabic semicolon', 'std::cout << 1؛', 1, /Arabic semicolon/],
  ['curly quotes', 'std::cout << “a”;', 1, /curly quote/],
  ['unclosed block', 'if (true) { std::cout << 1;', 0, /never closed/],
  ['getline into int', 'int x;\nstd::getline(std::cin, x);', 2, /std::getline/],
];

/** The same, for whole files. Line 1 is the first line below the includes. */
const REJECTED_FILES: [name: string, code: string, line: number, says: RegExp][] = [
  ['used too early', 'int main() { return twice(4); }\nint twice(int n) { return n * 2; }', 1, /only written further down/],
  ['never written', 'int twice(int n);\nint main() {\n  return twice(4);\n}', 3, /not written anywhere/],
  ['written with other types', 'int twice(int n);\nint main() { return twice(4); }\nint twice(double n) { return 2; }', 2, /not written anywhere/],
  ['too few values', 'int add(int a, int b) { return a + b; }\nint main() { return add(2); }', 2, /takes 2 value/],
  ['too many values', 'int add(int a, int b = 1) { return a + b; }\nint main() { return add(2, 3, 4); }', 2, /takes 1-2 value/],
  ['text for a number', 'int sq(int a) { return a * a; }\nint main() { return sq("hi"); }', 2, /is text/],
  ['printing void', 'void hi() { }\nint main() { std::cout << hi(); }', 2, /no value to print/],
  ['storing void', 'void hi() { }\nint main() { int x = hi(); }', 2, /no value to store/],
  ['value from void', 'void f() { return 5; }\nint main() { f(); }', 1, /is `void`/],
  ['return without a value', 'int f() { return; }\nint main() { f(); }', 1, /needs a value/],
  ['function in a function', 'int main() {\n  int f() { return 1; }\n}', 2, /inside another one/],
  ['types in the call', 'int add(int a, int b) { return a + b; }\nint main() { int x = add(int a, int b); }', 2, /does not belong/],
  ['parameter without a type', 'int add(int a, b) { return a + b; }\nint main() { }', 1, /needs a type/],
  ['same function twice', 'int f() { return 1; }\nint f() { return 2; }\nint main() { }', 2, /takes the same types/],
  ['only the return differs', 'int f(int a) { return a; }\ndouble f(int a) { return a; }\nint main() { }', 2, /takes the same types/],
  ['ambiguous', 'void p(int a, double b) { }\nvoid p(double a, int b) { }\nint main() { p(1, 1); }', 3, /cannot choose/],
  ['default in the middle', 'int f(int a = 1, int b) { return a + b; }\nint main() { }', 1, /needs one too/],
  ['default twice', 'int f(int a = 1);\nint f(int a = 1) { return a; }\nint main() { }', 2, /written twice/],
  ['local of another function', 'void f() { int secret = 1; }\nint main() { f(); std::cout << secret; }', 2, /does not exist here/],
  ['reference to a literal', 'void up(int& x) { x += 1; }\nint main() { up(5); }', 2, /not a variable/],
  ['reference to a const', 'void up(int& x) { x += 1; }\nint main() { const int a = 1; up(a); }', 2, /const/],
  ['reference to another type', 'void up(int& x) { x += 1; }\nint main() { double a = 1; up(a); }', 2, /needs a `int` variable/],
  ['changing a const reference', 'void f(const std::string& s) { s += "a"; }\nint main() { f("hi"); }', 1, /is `const`/],
  ['hidden by a variable', 'int area(int a) { return a; }\nint main() { int area = area(3); }', 2, /cannot be called/],
];

describe('rejected like g++', { concurrency: parallel }, () => {
const files = [
  ...REJECTED.map(([name, body, line, says]) => [name, `int main() {\n${body}\n}`, line && line + 1, says] as const),
  ...REJECTED_FILES,
];
for (const [name, code, line, says] of files) {
  test(name, async () => {
    const source = `#include <iostream>\n#include <string>\n${code}\n`;
    const ours = runCpp(source);
    assert.ok(ours.error, `accepted, printed ${JSON.stringify(ours.output)}`);
    assert.equal(ours.output, '', 'compile errors must appear before anything runs');
    assert.match(ours.error.message.en, says);
    if (line) assert.equal(ours.error.line, line + 2);
    assert.match(ours.error.message.ar, /[\u0600-\u06ff]/);
    if (hasGpp) assert.equal((await gpp(source)).compiled, false, 'g++ accepts this');
  });
}
});

test('structure mistakes are explained', () => {
  const says = (source: string) => runCpp(source).error?.message.en ?? '';
  assert.match(says('std::cout << "a";'), /outside of `main`/);
  assert.match(says('#include <iostream>\nmain() {}'), /missing its type/);
  assert.match(says('#include <iostream>\nvoid main() {}'), /must be `int main/);
  assert.match(says('#include <iostream>\n'), /no `main`/);
  assert.match(says('#include <iostream>\nint main();\n{ }'), /Remove the `;`/);
  assert.match(says('int main() { std::cout << 1; }'), /needs `#include <iostream>`/);
  assert.match(says('#include iostream\nint main() {}'), /not written correctly/);
  assert.match(says('#include <iostream>\nint main() { f(); }\nvoid f() {}'), /further down/);
  assert.match(says('#include <iostream>\nint main() { } }'), /one `}` too many/);
});

test('runtime trouble is explained, and earlier output is kept', () => {
  const run = (body: string, input = '') => runCpp(main(body), input);
  const zero = run('int d = 0; std::cout << "a"; std::cout << 5 / d;');
  assert.equal(zero.output, 'a');
  assert.match(zero.error!.message.en, /divides by zero/);
  assert.match(run('int x; std::cout << x;').error!.message.en, /never given a value/);
  assert.match(run('int x = 2147483647; x++;').error!.message.en, /too big/);
  assert.match(run('while (true) { }').error!.message.en, /never ends/);
  assert.match(run('int x; std::cin >> x;').error!.message.en, /waiting for you/);
  assert.match(run('std::string s = "abc"; std::cout << s[3];').error!.message.en, /does not exist/);
  assert.match(runCpp(main('f(1);', 'int f(int n) { return f(n + 1); }')).error!.message.en, /keeps calling itself/);
});

test('likely mistakes give a warning but still run', () => {
  const warns = (body: string) => {
    const r = runCpp(main(body));
    assert.equal(r.error, undefined);
    return r.warnings.map((w) => w.message.en).join(' | ');
  };
  assert.match(warns('int x = 1; if (x = 5) std::cout << x;'), /stores a value instead of comparing/);
  assert.match(warns('double d = 5 / 2;'), /decimals are gone/);
  assert.match(warns('int x = 2.5;'), /cut off/);
  assert.match(warns('int x = 1; x == 2;'), /only asks a question/);
  assert.match(warns('int x = 1; if (x > 5); std::cout << 1;'), /controls nothing/);
  assert.equal(warns('int a = 5; double d = static_cast<double>(a) / 2; std::cout << d;'), '');
});

test('the trace shows every line, value and calculation', () => {
  const r = runCpp('#include <iostream>\nint main() {\n  int x = 5;\n  x = 12;\n  std::cout << x + 3;\n  return 0;\n}');
  assert.deepEqual(r.steps.map((s) => s.line), [3, 4, 5, 6]);
  assert.match(r.steps[1].event.en, /was 5. Now it is 12/);
  assert.deepEqual(r.steps[2].calc, ['x + 3', '12 + 3', '15']);
  assert.equal(r.steps[2].output, '15');
  assert.deepEqual(r.steps[1].frames[0].vars.map((v) => [v.name, v.value, v.changed]), [['x', '12', true]]);
  assert.equal(r.steps[2].frames[0].vars[0].changed, false);
});

test('calls show the answers they got back', () => {
  const r = runCpp(main('int x = 10; x += add(add(1, 2), 4); add(1, 1); hi(); std::cout << x;', 'int add(int a, int b) { return a + b; }\nvoid hi() { }'));
  const at = (re: RegExp) => r.steps.find((s) => re.test(s.event.en));
  assert.deepEqual(at(/^`x` was/)!.calc, ['x + add(add(1, 2), 4)', '10 + add(add(1, 2), 4)', '10 + 7', '17']);
  assert.ok(at(/`add` handed back 2, but nothing here uses it/));
  assert.ok(at(/`hi` is done/));
  const f = runCpp(main('std::cout << fib(4);', 'int fib(int n) {\n  if (n < 2) return n;\n  return fib(n - 1) + fib(n - 2);\n}'));
  const calcs = f.steps.filter((s) => s.calc && /hands back/.test(s.event.en)).map((s) => s.calc!.slice(-2).join(' = '));
  assert.ok(calcs.includes('2 + 1 = 3'), calcs.join(', '));
});

test('a very long run still ends on its real last step', () => {
  const r = runCpp(main('int n = 0; while (n < 5000) n++; std::cout << n;'));
  assert.ok(r.steps.length < 2000);
  const last = r.steps[r.steps.length - 1];
  assert.equal(last.output, '5000');
  assert.equal(last.frames[0].vars[0].value, '5000');
});

test('side effects happen once', () => {
  assert.equal(runCpp(main('int i = 1; std::cout << (i = i + 1) << i++;')).output, '22');
});

test('unsupported C++ is named as such, never as a mistake', () => {
  for (const body of ['std::regex r("a");', 'int x = 1; void* p = &x;', 'std::valarray<int> v;']) {
    assert.equal(runCpp(main(body)).error?.kind, 'unsupported', body);
  }
});
