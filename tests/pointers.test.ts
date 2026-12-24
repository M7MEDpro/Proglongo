import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { runCpp } from '../src/engine/cpp/run.ts';
import { gpp, hasGpp, parallel } from './gpp.ts';

const HEADERS = ['iostream', 'string', 'vector', 'array', 'limits', 'climits', 'cstdint', 'bitset', 'iomanip', 'algorithm'].map((h) => `#include <${h}>`).join('\n');
const main = (body: string, extra = '') => `${HEADERS}\n${extra}\nint main() {\n${body}\n}\n`;

/** Programs that must print exactly what real C++ prints. */
const SAME: [name: string, source: string, input?: string][] = [
  ['address and follow', main('int x = 5; int* p = &x; *p = 7; std::cout << x << *p; x++; std::cout << *p; *p += 2; (*p)++; std::cout << x; int y = *p * 2; std::cout << y << (p == &x) << (p != nullptr) << (&x == &y);')],
  ['pointer to pointer', main('int a = 1, b = 2; int* p = &a; int** q = &p; **q = 10; *q = &b; *p = 20; std::cout << a << b << **q << (*q == &b);')],
  ['stars belong to names', main('int a = 3; int* p = &a, x = 4, *q = &x; std::cout << *p + x + *q; int *r = p; *r = 9; std::cout << a;')],
  ['nullptr', main('int* p = nullptr; std::cout << (p == nullptr) << !p; if (p) std::cout << "set"; else std::cout << "empty"; int x = 1; p = &x; if (p && *p == 1) std::cout << "one"; int* z{}; std::cout << (z == nullptr) << (p ? "y" : "n");')],
  ['pointers as parameters', main('int a = 1, b = 2; swapThem(&a, &b); std::cout << a << b; int* m = bigger(&a, &b); *m = 100; std::cout << a << b; std::cout << find(nullptr);', 'void swapThem(int* a, int* b) { int t = *a; *a = *b; *b = t; }\nint* bigger(int* a, int* b) { return *a > *b ? a : b; }\nint find(const int* p) { if (p == nullptr) return -1; return *p; }')],
  ['pointers and arrays', main('int a[5] = {10, 20, 30, 40, 50}; int* p = a; std::cout << *p << *(p + 2) << p[1] << *(a + 3) << *a; p++; std::cout << *p; p += 2; std::cout << *p << p - a << (p > a) << *(p - 1); *p++ = 7; std::cout << a[3] << *p; std::cout << *--p << (&a[4] - &a[1]);')],
  ['walk with pointers', main('int a[] = {1, 2, 3, 4}; int sum = 0; for (int* p = a; p != a + 4; ++p) sum += *p; std::cout << sum; for (const int* p = std::begin(a); p < std::end(a); p++) std::cout << *p; std::cout << total(a, 4) << total(a + 1, 2) << total(&a[2], 2);', 'int total(const int* p, int n) { int s = 0; for (int i = 0; i < n; i++) s += p[i]; return s; }')],
  ['range by two pointers', main('int a[] = {4, 8, 15}; std::cout << sum(a, a + 3) << sum(a, a) << sum(a + 1, a + 2);', 'int sum(const int* from, const int* to) { int s = 0; while (from != to) s += *from++; return s; }')],
  ['const and pointers', main('int a = 1, b = 2; const int* p = &a; p = &b; std::cout << *p; int* const q = &a; *q = 5; std::cout << a; const int* const r = &a; std::cout << *r; const int c = 9; const int* s = &c; std::cout << *s; a = 6; std::cout << *r;')],
  ['pointers into a vector', main('std::vector<int> v = {1, 2, 3}; int* p = &v[1]; *p = 50; std::cout << v[1] << *(p + 1) << p[-1]; int* d = v.data(); d[0] = 9; std::cout << v[0]; std::vector<int*> many; int x = 1, y = 2; many.push_back(&x); many.push_back(&y); for (int* q : many) *q *= 10; std::cout << x << y << *many[1];')],
  ['array of pointers', main('int a = 1, b = 2, c = 3; int* all[3] = {&a, &b, &c}; for (int i = 0; i < 3; i++) *all[i] += 5; std::cout << a << b << c; int* none[2] = {}; std::cout << (none[1] == nullptr);')],
  ['pointer to text', main('std::string s = "hey"; std::string* p = &s; std::cout << *p << p->size() << (*p)[0]; *p += "!"; p->push_back(\'?\'); std::cout << s; std::vector<int> v = {3, 1}; std::vector<int>* w = &v; w->push_back(8); std::cout << w->size() << (*w)[2] << v.back();')],
  ['auto pointers', main('int x = 5; auto p = &x; auto* q = &x; *p = 6; std::cout << *q; int a[] = {7, 8}; auto r = a; std::cout << *(r + 1); const auto* c = &x; std::cout << *c;')],
  ['references to pointers', main('int a = 1, b = 2; int* p = &a; point(p, &b); std::cout << *p; int& r = *p; r = 9; std::cout << b; int*& again = p; again = &a; std::cout << *p;', 'void point(int*& p, int* to) { p = to; }')],
  ['function pointers', main('int (*op)(int, int) = add; std::cout << op(2, 3); op = &mul; std::cout << op(2, 3) << (*op)(4, 5) << apply(add, 7, 1) << apply(mul, 7, 2); auto f = add; std::cout << f(1, 1) << (f == add) << (op == add); std::cout << pick(true)(3, 3);', 'int add(int a, int b) { return a + b; }\nint mul(int a, int b) { return a * b; }\nint apply(int (*f)(int, int), int a, int b) { return f(a, b); }\nusing Op = int (*)(int, int);\nOp pick(bool plus) { return plus ? add : mul; }')],
  ['a table of functions', main('Op all[] = {add, mul}; for (Op f : all) std::cout << f(3, 4) << " "; std::vector<Op> v = {mul}; v.push_back(add); std::cout << v[1](5, 5); void (*say)(const std::string&) = hello; say("you"); say = nullptr; if (!say) std::cout << "none";', 'using Op = int (*)(int, int);\nint add(int a, int b) { return a + b; }\nint mul(int a, int b) { return a * b; }\nvoid hello(const std::string& s) { std::cout << "hi " << s; }')],
  ['new and delete', main('int* p = new int(5); std::cout << *p; *p += 1; std::cout << *p; delete p; p = nullptr; delete p; int* q = new int{}; std::cout << *q; delete q; std::string* s = new std::string("abc"); std::cout << s->size() << *s; delete s; double* d = new double; *d = 2.5; std::cout << *d; delete d;')],
  ['new arrays', main('int n = 4; int* a = new int[n]; for (int i = 0; i < n; i++) a[i] = i * i; for (int i = 0; i < n; i++) std::cout << a[i]; delete[] a; int* z = new int[3]{}; std::cout << z[2]; delete[] z; int* l = new int[4]{1, 2}; std::cout << l[1] << l[3]; delete[] l; std::string* w = new std::string[2]; w[0] = "a"; std::cout << w[0] << w[1].size(); delete[] w; int* o = new int[2](); std::cout << o[1]; delete[] o;')],
  ['growing by hand', main('int* a = new int[2]{1, 2}; int* b = new int[4]; for (int i = 0; i < 2; i++) b[i] = a[i]; delete[] a; a = b; a[2] = 3; std::cout << a[0] << a[1] << a[2]; delete[] a; int* made = make(8); std::cout << *made; delete made;', 'int* make(int v) { return new int(v); }')],
  ['grid of rows', main('int** g = new int*[2]; for (int r = 0; r < 2; r++) g[r] = new int[3]{}; g[1][2] = 7; std::cout << g[1][2] << g[0][0]; for (int r = 0; r < 2; r++) delete[] g[r]; delete[] g;')],
  ['returned references', main('std::vector<int> v = {1, 2, 3}; at(v, 1) = 20; std::cout << v[1]; at(v, 0)++; at(v, 2) += 5; int& r = at(v, 0); r = 9; int copy = at(v, 0); copy = 0; std::cout << v[0] << v[2] << first(v); std::cout << at(v, 1) + 1; std::swap(at(v, 0), at(v, 1)); std::cout << v[0]; counter() = 5; counter()++; std::cout << counter();', 'int& at(std::vector<int>& v, int i) { return v[i]; }\nconst int& first(const std::vector<int>& v) { return v[0]; }\nint& counter() { static int n = 0; return n; }')],
  ['sizeof', main('int a[5]; double d = 1; std::cout << sizeof(int) << sizeof(char) << sizeof(double) << sizeof(long long) << sizeof(bool) << sizeof(short) << sizeof(float) << sizeof a << sizeof(a) / sizeof(a[0]) << sizeof d << sizeof(int*) << sizeof("hi") << sizeof(std::string) << sizeof(std::vector<int>) << sizeof(std::array<int, 3>) << sizeof(d + 1) << sizeof(std::int8_t) << sizeof(std::uint64_t);')],
  ['limits', main('std::cout << std::numeric_limits<int>::max() << " " << std::numeric_limits<int>::min() << " " << std::numeric_limits<long long>::max() << " " << std::numeric_limits<unsigned int>::max() << " " << std::numeric_limits<double>::max() << " " << std::numeric_limits<double>::lowest() << " " << std::numeric_limits<short>::max() << " " << INT_MAX << " " << LLONG_MIN << " " << std::numeric_limits<double>::epsilon() << " " << CHAR_BIT << " " << std::numeric_limits<float>::max() << " " << std::numeric_limits<double>::infinity();')],
  ['unsigned wraps', main('unsigned int u = 0; u--; std::cout << u << " "; u++; std::cout << u << " "; unsigned char c = 250; c += 10; std::cout << static_cast<int>(c) << " "; std::uint8_t b = 200; b = b + 100; std::cout << int(b) << " " << (-1 < 1u) << " "; std::size_t n = 3; std::cout << n - 4 << " "; short s = static_cast<short>(40000); std::cout << s; std::int64_t big = 5000000000; std::cout << " " << big * 2;')],
  ['bases', main('int x = 0xFF; int y = 0b1010; int z = 0x1f; std::cout << x << " " << y << " " << z << " " << 1\'000\'000 << " " << std::hex << 255 << " " << std::showbase << 255 << " " << std::oct << 8 << " " << std::dec << 255 << " " << std::hex << std::noshowbase << -1 << " " << 3000000000 << std::dec << 0xFFFFFFFF << " " << 0x7FFFFFFFFF << true;')],
  ['bit operators', main('int a = 12, b = 10; std::cout << (a & b) << " " << (a | b) << " " << (a ^ b) << " " << ~a << " " << (a << 2) << " " << (a >> 1) << " " << (-8 >> 1) << " " << (1 << 10) << " " << (1u << 31) << " " << (1LL << 40) << " "; a &= 6; a |= 1; a ^= 7; a <<= 3; a >>= 1; std::cout << a; unsigned char c = 0b1111; c = ~c; std::cout << " " << int(c) << " " << (c >> 4);')],
  ['flags', main('const int BOLD = 1 << 0, ITALIC = 1 << 1, BIG = 1 << 2; int style = BOLD | BIG; std::cout << style << ((style & BIG) != 0) << ((style & ITALIC) != 0); style |= ITALIC; style &= ~BOLD; style ^= BIG; std::cout << style; int n = 45, ones = 0; while (n) { ones += n & 1; n >>= 1; } std::cout << ones; if (style & ITALIC) std::cout << "i";')],
  ['bitset', main('std::bitset<8> b(5); std::cout << b << " " << std::bitset<8>(200) << " " << b.count() << b.test(0) << b[1] << b.size() << " "; b.set(1); b.reset(0); b.flip(7); b[3] = 1; std::cout << b << " " << (b | std::bitset<8>(1)) << " " << ~b << " " << (b << 1) << " " << b.to_ulong() << " " << b.to_string() << " " << std::bitset<4>("0110") << std::bitset<16>(65535).all() << b.any() << b.none(); int x = 10; std::cout << std::bitset<4>(x) << (std::bitset<4>(3) == std::bitset<4>(3)); std::bitset<8> z; std::cout << z; std::cout << std::bitset<8>(-1);')],
  ['char pointers', main('const char* s = "hello"; std::cout << s << s[1]; char w[] = "abc"; char* p = w; *p = \'X\'; p++; std::cout << w << p << *p; int n = 0; while (*p) { n++; p++; } std::cout << n;')],
  ['walking over text', main('std::cout << len("hello") << len(""); const char* s = "abc"; s++; std::cout << s << *s << *(s + 1); s += 1; std::cout << s; const char* e = "xyz"; while (*e) std::cout << *e++;', "int len(const char* t) { int n = 0; while (*t != '\\0') { n++; t++; } return n; }")],
  ['vector capacity', main('std::vector<int> v; for (int i = 0; i < 9; i++) { v.push_back(i); std::cout << v.capacity() << " "; } v.reserve(50); std::cout << v.capacity() << v.size(); std::vector<int> w(3); w.push_back(1); std::cout << w.capacity(); w.clear(); std::cout << w.capacity() << w.size(); w.resize(20); std::cout << w.capacity();')],
  ['conditional boxes', main('int a = 1, b = 2; (a > b ? a : b) = 9; std::cout << a << b; int& m = a > b ? a : b; m++; std::cout << b;')],
  ['reading through a pointer', main('int x; int* p = &x; std::cin >> *p; std::cout << x + 1; int* q = new int; std::cin >> *q; std::cout << *q; delete q;'), '41 7'],
  ['linked by hand', main('int a[3] = {5, 6, 7}; int* p = a; int* end = a + 3; int best = *p; while (p != end) { if (*p > best) best = *p; ++p; } std::cout << best; bool has = false; for (int* q = a; q < end; q++) if (*q == 6) { has = true; break; } std::cout << has;')],
  ['comments of types', main('std::uint32_t a = 4294967295; a += 1; std::cout << a; std::int16_t s = 32767; std::cout << s + 1; long long big = 1LL * 2000000000 * 2; std::cout << big; signed char c = 65; std::cout << c << +c;')],
];

describe('pointers print the same as g++', { concurrency: parallel }, () => {
  for (const [name, source, input] of SAME) {
    test(name, async () => {
      const ours = runCpp(source, input);
      assert.equal(ours.error, undefined, JSON.stringify(ours.error));
      assert.deepEqual(ours.warnings.filter((w) => /never given back/.test(w.message.en)), []);
      if (!hasGpp) return;
      const real = await gpp(source, input);
      assert.ok(real.compiled, real.messages);
      assert.equal(ours.output, real.output);
    });
  }
});

/** Mistakes the compiler itself must reject. */
const REJECTED: [name: string, source: string, says: RegExp][] = [
  ['number into a pointer', main('int x = 5; int* p = x;'), /holds the address/],
  ['pointer into a number', main('int x = 5; int* p = &x; int y = p; y++;'), /address of an `int`/],
  ['address of a value', main('int* p = &5;'), /has no address/],
  ['star on a number', main('int x = 5; std::cout << *x;'), /not a pointer/],
  ['write through const', main('int x = 5; const int* p = &x; *p = 6;'), /const/],
  ['move a const pointer', main('int x = 5, y = 1; int* const p = &x; p = &y;'), /const/],
  ['const lost', main('const int x = 5; int* p = &x;'), /may only look/],
  ['wrong pointer type', main('double d = 1; int* p = &d;'), /holds the address/],
  ['dot on a pointer', main('std::string s; std::string* p = &s; p.size();'), /is a pointer/],
  ['delete a value', main('int x = 1; delete x;'), /takes a pointer/],
  ['wrong function shape', main('int (*f)(int) = add;', 'int add(int a, int b) { return a + b; }'), /does not have the shape/],
  ['multiply pointers', main('int x = 1; int* p = &x; std::cout << p * 2;'), /does not work/],
  ['auto pointer without one', main('int x = 1; auto* p = x;'), /needs a pointer/],
];

describe('wrong pointer code is rejected, like g++ does', { concurrency: parallel }, () => {
  for (const [name, source, says] of REJECTED) {
    test(name, async () => {
      const { error } = runCpp(source);
      assert.ok(error && error.kind === 'type', JSON.stringify(error));
      assert.match(error.message.en, says);
      if (hasGpp) assert.equal((await gpp(source)).compiled, false);
    });
  }
});

/** Programs real C++ compiles, and then breaks. Here they stop with a reason. */
const STOPPED: [name: string, source: string, says: RegExp][] = [
  ['null', main('int* p = nullptr; *p = 1;'), /points at nothing/],
  ['returned local', main('int* p = bad(); std::cout << *p;', 'int* bad() { int x = 5; int* p = &x; return p; }'), /no longer exists/],
  ['returned local reference', main('std::cout << bad();', 'int& bad() { int x = 5; int& r = x; return r; }'), /ended with the function/],
  ['ended block', main('int* p = nullptr; { int x = 5; p = &x; } std::cout << *p;'), /no longer exists/],
  ['after delete', main('int* p = new int(5); delete p; std::cout << *p;'), /already deleted/],
  ['delete twice', main('int* p = new int(5); delete p; delete p;'), /already deleted/],
  ['two owners', main('int* p = new int(5); int* q = p; delete p; *q = 1;'), /already deleted/],
  ['wrong delete', main('int* p = new int[3]{}; delete p;'), /needs `delete\[\]`/],
  ['delete the stack', main('int x = 1; int* p = &x; delete p;'), /did not come from `new`/],
  ['past the end', main('int a[2] = {1, 2}; int* p = a + 2; std::cout << *p;'), /past the last/],
  ['far past the end', main('int a[2] = {1, 2}; int* p = a; p += 5;'), /walks out/],
  ['moved vector', main('std::vector<int> v = {1}; int* p = &v[0]; v.push_back(2); std::cout << *p;'), /has moved/],
  ['never set', main('int* p; std::cout << *p;'), /never given a value/],
  ['never filled', main('int* p = new int; std::cout << *p; delete p;'), /never given a value/],
  ['empty function pointer', main('int (*f)(int) = nullptr; f(1);'), /holds no function/],
  ['shift too far', main('int n = 40; std::cout << (1 << n);'), /only has 32/],
];

describe('dangerous programs stop with a reason', () => {
  for (const [name, source, says] of STOPPED) {
    test(name, () => {
      const { error } = runCpp(source);
      assert.ok(error && error.kind === 'runtime', JSON.stringify(error));
      assert.match(error.message.en, says);
      assert.match(error.message.ar, /[\u0600-\u06ff]/);
    });
  }
});

test('a leak is a warning on the line of its `new`', () => {
  const { error, warnings } = runCpp('#include <iostream>\nint main() {\n  int* p = new int(5);\n  p = nullptr;\n  std::cout << (p == nullptr);\n}');
  assert.equal(error, undefined);
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0].line, 3);
});

test('the memory panel shows addresses, what pointers point at, and the heap', () => {
  const { steps } = runCpp('#include <iostream>\nint main() {\n  int a = 1;\n  int b = 2;\n  int* p = &a;\n  int* h = new int(9);\n  delete h;\n  std::cout << *p;\n}');
  const vars = steps[3].frames[0].vars;
  const [a, b, p, h] = vars;
  assert.equal(p.points, 'a');
  assert.equal(p.value, a.address);
  assert.equal(parseInt(a.address!, 16) - parseInt(b.address!, 16), 4);
  assert.equal(steps[3].heap![0].value, '9');
  assert.equal(h.value, steps[3].heap![0].address);
  assert.equal(h.points, 'heap #1');
  assert.equal(steps[4].heap, undefined);
  assert.equal(steps[4].frames[0].vars[3].points, 'deleted memory');
});

test('programs without pointers show no addresses', () => {
  const { steps } = runCpp('int main() { int a = 1; int b = a; }');
  assert.equal(steps[1].frames[0].vars[0].address, undefined);
});
