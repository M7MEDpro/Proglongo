import { crash, main, same, wrong } from './same.ts';

same('modern types', [
  ['string_view', `#include <iostream>
#include <string>
#include <string_view>
#include <vector>
#include <map>
using namespace std::string_view_literals;
std::size_t vowels(std::string_view s) { std::size_t n = 0; for (char c : s) if ("aeiou"sv.find(c) != std::string_view::npos) n++; return n; }
std::string_view trim(std::string_view s) { while (s.starts_with(' ')) s.remove_prefix(1); while (s.ends_with(' ')) s.remove_suffix(1); return s; }
std::vector<std::string_view> split(std::string_view s, char by) { std::vector<std::string_view> out; while (true) { auto at = s.find(by); out.push_back(s.substr(0, at)); if (at == std::string_view::npos) return out; s.remove_prefix(at + 1); } }
int main() {
  std::string name = "Mona Ali";
  std::string_view v = name;
  std::cout << vowels(name) << vowels("banana") << vowels(v.substr(5)) << "\\n";
  std::cout << "[" << trim("  hi there ") << "]" << v.size() << v[0] << v.front() << v.back() << "\\n";
  for (auto p : split("a,bc,,d", ',')) std::cout << "<" << p << ">";
  std::cout << (v == "Mona Ali") << (v == name) << (name == v) << ("x" < v) << (v < "Z") << v.empty() << "\\n";
  std::string copy(v.substr(0, 4)); copy += "!"; std::string c2{v}; std::cout << copy << c2;
  name[0] = 'L'; std::cout << v << "\\n";
  constexpr std::string_view k = "key"; std::cout << k << k.length() << k.ends_with("ey") << k.find("y") << "\\n";
  std::map<std::string_view, int> m{{"b", 2}, {"a", 1}}; std::cout << m["a"] << m.begin()->first;
  std::string s = "x"; s += v; std::cout << s << std::string(v).size();
}`],
  ['span', `#include <iostream>
#include <span>
#include <vector>
#include <array>
#include <numeric>
double average(std::span<const int> v) { if (v.empty()) return 0; int s = 0; for (int x : v) s += x; return 1.0 * s / v.size(); }
void twice(std::span<int> v) { for (int& x : v) x *= 2; }
int main() {
  int a[]{1, 2, 3, 4}; std::vector<int> v{5, 6}; std::array<int, 3> r{7, 8, 9};
  std::cout << average(a) << " " << average(v) << " " << average(r) << " " << average({}) << "\\n";
  twice(v); twice(std::span<int>(a).first(2)); std::cout << v[0] << v[1] << a[0] << a[1] << a[2] << "\\n";
  std::span s(v); s[0] = 1; std::cout << v[0] << s.size() << s.front() << s.back() << "\\n";
  std::span<int> t = a; auto u = t.subspan(1, 2); std::cout << u.size() << u[0] << u[1] << t.last(1)[0] << t.size_bytes();
  std::cout << std::accumulate(t.begin(), t.end(), 0);
}`],
  ['span of const', `#include <iostream>
#include <span>
#include <vector>
int sum(std::span<const int> row) { int t = 0; for (int x : row) t += x; return t; }
int main() {
  std::vector<int> v{1, 2, 9};
  std::span<const int> days = v;
  std::span<const int> best = days.first(1);
  std::span<const int> now = days.subspan(1, 2);
  best = now;
  std::cout << best.size() << best[1];
  if (sum(now) > sum(best)) best = now;
}`],
  ['format', `#include <iostream>
#include <format>
#include <string>
#include <string_view>
int main() {
  std::string n = "Mona"; int a = 7; double d = 3.14159; bool b = true; char c = 'x'; float f = 0.1f;
  std::cout << std::format("{} is {}\\n", n, a) << std::format("[{:>6}][{:<6}][{:^6}][{:*^9}]\\n", a, a, a, n);
  std::cout << std::format("{:.2f} {:8.3f} {:e} {:g} {}\\n", d, d, 12345.678, 0.0001, d);
  std::cout << std::format("{:05} {:+} {:x} {:#X} {:b} {:#o} {:#010b}\\n", 42, 42, 255, 255, 5, 8, 5);
  std::cout << std::format("{} {} {:d} {} {:.2}\\n", b, c, c, "lit", "truncate");
  std::cout << std::format("{1} {0} {1}\\n", "a", "b") << std::format("{{}} {:{}}|{:.{}f}\\n", 5, 4, d, 1);
  std::cout << std::format("{} {} {} {} {} {} {}\\n", 1.0, 0.5, 1e6, 123456.0, 1e-5, 1e21, f) << std::format("{:6}|{:6}|{:<6}|\\n", "ab", 12, 1.5);
  std::cout << std::format("{:010.3f} {:-} {: }\\n", -d, 3, 3) << std::format("{}", std::string_view("sv")).size();
}`],
  ['chrono', `#include <iostream>
#include <chrono>
#include <thread>
#include <format>
using namespace std::chrono_literals;
void wait(std::chrono::milliseconds ms) { std::cout << ms.count() << " "; }
int main() {
  wait(2s); wait(1min); wait(1500ms); wait(std::chrono::seconds(3));
  std::chrono::seconds t = 1h + 30min + 5s; std::cout << t.count() << "\\n";
  auto m = std::chrono::duration_cast<std::chrono::minutes>(t); std::cout << m.count() << " " << (t - m).count() << " " << (t % 1min).count() << "\\n";
  std::cout << (1min == 60s) << (1h > 59min) << (90s < 1min) << " " << 90s << " " << 1.5s << " " << m << " " << std::chrono::duration<double, std::milli>(2s).count() << "\\n";
  auto a = std::chrono::steady_clock::now(); std::this_thread::sleep_for(20ms); auto b = std::chrono::steady_clock::now();
  std::cout << (b - a >= 20ms) << (std::chrono::duration<double>(b - a).count() < 5) << "\\n";
  using namespace std::chrono;
  year_month_day d{2026y, December, 24d}; year_month_day e = 2027y / 1 / 1;
  std::cout << d << " " << (sys_days(e) - sys_days(d)).count() << " " << weekday(sys_days(d)) << " " << d.ok() << (2025y / 2 / 29).ok() << "\\n";
  year_month_day later = sys_days(d) + days(100); std::cout << later << " " << int(later.year()) << " " << unsigned(later.month()) << " " << later.month() << (weekday(sys_days(d)) == Thursday) << (d < e);
  std::cout << std::format("{} {}", 5s, d);
  for (auto s = 3s; s > 0s; --s) std::cout << s.count(); 
  std::cout << floor<days>(system_clock::now()).time_since_epoch().count() / 100000;
}`],
  ['names from chrono', `#include <iostream>
#include <chrono>
using std::chrono::sys_days;
using namespace std::chrono_literals;
int main() {
  std::chrono::year_month_day today{2026y, std::chrono::February, 26d};
  auto x = sys_days(today);
  std::cout << today << (x == sys_days(2026y / 2 / 26));
}`],
  ['temporary texts as views', `#include <iostream>
#include <string>
#include <string_view>
int count(std::string_view t) { return t.size() + (t[0] == 'a'); }
int main() {
  std::string a = "ab";
  std::cout << count(a + "cd") << count(std::string("xyz"));
}`],
]);

same('loops that make their variable', [
  ['optional, pointer and number', main('int n = 3; auto next = [&]() -> std::optional<int> { if (n == 0) return std::nullopt; return n--; }; while (auto x = next()) { if (*x == 2) continue; std::cout << *x; } int k = 4; while (int left = --k) { std::cout << "-" << left; if (left == 2) break; } struct N { int v; N* to; }; N b{2, nullptr}, a{1, &b}; N* at = &a; while (N* now = at) { std::cout << now->v; at = now->to; }')],
  ['a new object every round', main('int n = 2; while (T t = T(n--)) std::cout << "in "; std::cout << n;', 'struct T { int v; T(int v) : v(v) { std::cout << "+" << v << " "; } T(const T&) = delete; ~T() { std::cout << "-" << v << " "; } explicit operator bool() const { return v > 0; } };')],
  ['views into a list of texts', main('std::string s = "one two"; std::string_view v = s; std::vector<std::string> w; w.emplace_back(v.substr(0, 3)); w.emplace_back(v.substr(4)); w.emplace_back("lit"); w.emplace_back(2, \'x\'); for (auto& x : w) std::cout << x << "."; std::string r; r.reserve(50); r += "ok"; std::cout << r << r.size();').replace('#include', '#include <string_view>\n#include')],
]);

same('ranges', [
  ['views and algorithms', `#include <iostream>
#include <ranges>
#include <algorithm>
#include <vector>
#include <map>
#include <string>
struct P { std::string name; int age; };
int main() {
  std::vector<int> v{5, 2, 8, 1, 9, 4};
  namespace views = std::views;
  for (int x : v | views::filter([](int x) { return x % 2 == 0; }) | views::transform([](int x) { return x * x; })) std::cout << x << " ";
  for (int x : views::iota(1) | views::filter([](int x) { return x % 7 == 0; }) | views::take(3)) std::cout << x << " ";
  for (int x : views::iota(1, 5)) std::cout << x; for (int x : v | views::reverse | views::drop(2)) std::cout << x; for (int x : v | views::take(2)) std::cout << x;
  std::cout << "\\n";
  std::ranges::sort(v); for (int x : v) std::cout << x; std::ranges::sort(v, std::ranges::greater{}); for (int x : v) std::cout << x; std::ranges::sort(v, std::greater{}); std::cout << v[0] << "\\n";
  std::vector<P> p{{"Mona", 30}, {"Ali", 25}, {"Sara", 28}};
  std::ranges::sort(p, {}, &P::age); for (auto& x : p) std::cout << x.name << " ";
  std::ranges::sort(p, std::ranges::greater{}, &P::name); std::cout << p[0].name << std::ranges::max_element(p, {}, &P::age)->name << std::ranges::max(v) << std::ranges::min(v) << "\\n";
  for (const auto& n : p | views::transform(&P::name) | views::take(2)) std::cout << n << ",";
  std::map<std::string, int> m{{"a", 1}, {"b", 2}}; for (auto& k : m | views::keys) std::cout << k; for (int x : m | views::values) std::cout << x;
  std::cout << std::ranges::count_if(v, [](int x) { return x > 4; }) << std::ranges::any_of(p, [](int a) { return a > 29; }, &P::age) << (std::ranges::find(v, 8) != v.end()) << (std::ranges::find(p, "Ali", &P::name)->age) << "\\n";
  for (int x : v | views::take_while([](int x) { return x > 4; })) std::cout << x; for (int x : v | views::drop_while([](int x) { return x > 4; })) std::cout << x;
  auto lazy = v | views::transform([](int x) { std::cout << "t"; return x; }) | views::filter([](int x) { std::cout << "f"; return x > 5; }); std::cout << "made ";
  for (int x : lazy) std::cout << x; std::cout << "\\n";
  auto sq = v | views::transform([](int x) { return x + 1; }); std::vector<int> out(sq.begin(), sq.end()); std::cout << out.size() << out[0] << sq.size() << sq[1] << sq.front();
  std::string s = "hello"; for (char c : s | views::reverse) std::cout << c; std::vector<int> cp; std::ranges::copy(v | views::take(2), std::back_inserter(cp)); std::cout << cp.size();
  for (int& x : v | views::filter([](int x) { return x < 3; })) x = 0; std::cout << v.back(); std::ranges::reverse(v); std::cout << v[0];
}`],
  ['views of plain vectors', `#include <iostream>
#include <vector>
#include <ranges>
#include <memory>
int main() { std::vector<int> v{1,2,3}; auto a = v | std::views::take(2); for (int x : a) std::cout << x; }`],
  ['longer pipelines', `#include <iostream>
#include <vector>
#include <ranges>
#include <memory>
int main() { std::vector<int> v{1,2,3}; auto a = v | std::views::filter([](int x) { return x > 1; }); for (int x : a) std::cout << x; }`],
  ['views of const containers', `#include <iostream>
#include <ranges>
#include <string>
#include <map>
int f(const std::map<std::string, int>& m) { int n = 0;
  for (const auto& entry : m | std::views::filter([](const auto& e) { return e.second >= 5; })) n += entry.second;
  return n; }
int main() {
  std::map<std::string, int> m{{"a", 1}, {"b", 5}};
  std::cout << f(m);
  std::cout << f({});
}`],
  ['sorting pairs', `#include <iostream>
#include <algorithm>
#include <functional>
#include <ranges>
#include <string>
#include <utility>
#include <vector>
#include <map>
int main() {
  std::map<std::string, int> m{{"a", 1}, {"b", 5}};
  std::vector<std::pair<std::string, int>> all;
  for (const auto& entry : m) all.push_back(entry);
  std::cout << all.size();
  for (const auto& entry : m | std::views::filter([](const auto& e) { return e.second >= 5; })) all.push_back(entry);
  std::cout << all.size();
  std::ranges::sort(all, std::greater{}, [](const auto& e) { return e.second; });
  std::cout << all[0].first;
}`],
]);

same('names that keep const', [
  ['through aliases', `#include <iostream>
#include <vector>
#include <type_traits>
template <typename C> struct Hold { C* p; explicit Hold(C& c) : p(&c) {} int n() const { return p->size(); } };
template <typename C> int f(C&& c) { std::cout << std::is_const_v<std::remove_reference_t<C>>; Hold<std::remove_reference_t<C>> h(c); return h.n(); }
int g(const std::vector<int>& v) { return f(v); }
int main() { std::vector<int> v{1,2}; std::cout << g(v) << f(v); }`],
  ['and if constexpr', `#include <iostream>
#include <vector>
#include <type_traits>
template <typename C> struct Hold { C* p; explicit Hold(C& c) : p(&c) {} int n() const { return p->size(); } };
template <typename C> int f(C&& c) { return Hold<std::remove_reference_t<C>>(c).n(); }
template <typename C> auto k(C&& c) { if constexpr (std::is_lvalue_reference_v<C>) return Hold<std::remove_reference_t<C>>(c); else return 5; }
template <typename C> int w(C&& c) { return k(c).n(); }
int g(const std::vector<int>& v) { return f(v) + k(v).n() + w(v); }
int main() { std::vector<int> v{1,2}; std::cout << g(v); }`],
  ['typename inside aliases', `#include <iostream>
#include <vector>
#include <type_traits>
template <typename C> concept A = requires { typename C::foo; };
template <typename C> concept B = requires { typename std::remove_cvref_t<C>::foo; };
template <typename C> concept D = requires { typename std::remove_cvref<C>::type::foo; };
struct X { using foo = int; };
int main() { std::cout << A<int> << A<X> << B<std::vector<int>> << B<X> << D<int> << D<const X&>; }`],
]);

same('threads', [
  ['threads, locks and atomics', `#include <iostream>
#include <thread>
#include <mutex>
#include <atomic>
#include <vector>
#include <string>
#include <functional>
#include <chrono>
using namespace std::chrono_literals;
std::mutex m;
void add(int& total, int n) { std::lock_guard lock(m); total += n; }
void hello(std::string name, int n) { std::lock_guard<std::mutex> lock(m); std::cout << name << n << "\\n"; }
struct Worker { int done = 0; void run(int n) { done += n; } };
int main() {
  int total = 0;
  std::thread a(add, std::ref(total), 5);
  a.join();
  std::string s = "Mona";
  std::thread b(hello, s, 3); b.join();
  std::cout << total << a.joinable() << "\\n";
  std::vector<std::thread> all;
  for (int i = 0; i < 4; i++) all.emplace_back([&, i] { add(total, i); });
  for (std::thread& t : all) t.join();
  std::cout << total << "\\n";
  std::atomic<int> n = 0;
  { std::vector<std::jthread> js; for (int i = 0; i < 3; i++) js.emplace_back([&n] { for (int k = 0; k < 10; k++) n++; }); }
  std::cout << n << " " << n.load() + 1 << "\\n";
  n = 7; n += 2; n.fetch_add(1); std::cout << n << n.exchange(3) << n << "\\n";
  Worker w; std::jthread j([&w] { w.run(4); }); j.join(); std::cout << w.done << "\\n";
  std::mutex x, y; { std::scoped_lock both(x, y); std::cout << "both\\n"; }
  std::unique_lock u(x); std::cout << u.owns_lock() << x.try_lock(); u.unlock(); std::cout << u.owns_lock() << "\\n";
  auto start = std::chrono::steady_clock::now();
  std::thread p([] { std::this_thread::sleep_for(500ms); }), q([] { std::this_thread::sleep_for(600ms); });
  p.join(); q.join();
  auto took = std::chrono::steady_clock::now() - start;
  std::cout << (took >= 600ms) << (took < 1050ms);
}`],
  ['futures and waiting', `#include <iostream>
#include <future>
#include <stdexcept>
#include <string>
#include <vector>
#include <condition_variable>
#include <queue>
#include <mutex>
#include <thread>
int slow(int x) { if (x < 0) throw std::runtime_error("negative"); return x * x; }
int main() {
  std::future<int> f = std::async(slow, 5);
  auto g = std::async(std::launch::async, [](std::string s) { return s + "!"; }, "hey");
  std::cout << f.get() << g.get() << f.valid() << "\\n";
  auto bad = std::async(slow, -1);
  try { bad.get(); } catch (const std::exception& e) { std::cout << e.what() << "\\n"; }
  auto v = std::async(std::launch::async, [] { }); v.get();
  std::vector<std::future<int>> all;
  for (int i = 1; i <= 3; i++) all.push_back(std::async(std::launch::async, slow, i));
  int sum = 0; for (auto& x : all) sum += x.get();
  std::cout << sum << "\\n";
  std::promise<int> p; std::future<int> r = p.get_future();
  std::thread t([&p] { p.set_value(42); });
  std::cout << r.get() << "\\n"; t.join();
  std::mutex m; std::condition_variable bell; std::queue<int> q; bool closed = false;
  std::thread kitchen([&] { for (int i = 1; i <= 3; i++) { { std::lock_guard lock(m); q.push(i); } bell.notify_one(); } { std::lock_guard lock(m); closed = true; } bell.notify_one(); });
  while (true) { std::unique_lock lock(m); bell.wait(lock, [&] { return !q.empty() || closed; }); if (q.empty()) break; std::cout << q.front(); q.pop(); }
  kitchen.join();
}`],
  ['locks in classes', `#include <iostream>
#include <atomic>
#include <thread>
#include <mutex>
#include <future>
#include <vector>
#include <numeric>
std::atomic<bool> done{false};
std::atomic<long long> hits;
class Account {
public:
  void deposit(int n) { std::lock_guard lock(m); money += n; }
  int balance() const { std::lock_guard lock(m); return money; }
private:
  mutable std::mutex m;
  int money = 0;
};
void move(int& a, int& b, std::mutex& ma, std::mutex& mb) { std::scoped_lock l(ma, mb); a--; b++; }
int sum(const std::vector<int>& v, std::size_t from, std::size_t to) { int s = 0; for (; from < to; from++) s += v[from]; return s; }
int main() {
  if (!done) std::cout << "no ";
  done = true; if (done) std::cout << "yes\\n";
  hits = 5; hits++; std::cout << hits * 2 << (hits == 6) << "\\n"; long long x = hits; std::cout << x << "\\n";
  Account a; { std::vector<std::jthread> t; for (int i = 0; i < 5; i++) t.emplace_back([&a] { for (int k = 0; k < 10; k++) a.deposit(1); }); }
  std::cout << a.balance() << "\\n";
  int p = 5, q = 5; std::mutex mp, mq;
  std::thread t1(move, std::ref(p), std::ref(q), std::ref(mp), std::ref(mq)); t1.join(); std::cout << p << q << "\\n";
  std::vector<int> v(100); std::iota(v.begin(), v.end(), 1);
  auto left = std::async(std::launch::async, sum, std::cref(v), 0, 50);
  int right = sum(v, 50, 100);
  std::cout << left.get() + right << "\\n";
  int seen = 0; std::atomic<int> best = 3; int want = 9; int old = best; while (want > old && !best.compare_exchange_weak(old, want)) seen++; std::cout << best << "\\n";
}`],
]);

wrong('modern types', [
  ['a unit is missing', '#include <chrono>\nint main() { std::chrono::seconds s = 5; }', /seconds/],
  ['milliseconds into seconds', '#include <chrono>\nusing namespace std::chrono_literals;\nint main() { std::chrono::seconds s = 1500ms; }', /seconds/],
  ['format with too few values', '#include <format>\nint main() { auto s = std::format("{} {}", 1); }', /./],
]);

wrong('threads', [
  ['a copy for a reference', '#include <thread>\nvoid add(int& t) { t++; }\nint main() { int t = 0; std::thread a(add, t); a.join(); }', /temporary/],
]);

crash('modern C++', [
  ['view of a text that is gone', main('std::string_view v = make(); std::cout << v;', 'std::string make() { return "hello"; }').replace('#include', '#include <string_view>\n#include'), /no longer exists/],
  ['span too far', main('std::vector<int> v{1, 2}; std::span<int> s = v; std::cout << s[2];').replace('#include', '#include <span>\n#include'), /outside/],
  ['nobody joins', '#include <iostream>\n#include <thread>\nint main() { std::thread a([] { std::cout << "hi"; }); }', /waited/],
  ['locked twice', '#include <mutex>\nint main() { std::mutex m; std::lock_guard a(m); std::lock_guard b(m); }', /lock/],
  ['get twice', '#include <future>\nint main() { auto f = std::async([] { return 1; }); f.get(); f.get(); }', /any more/],
  ['an exception leaves a thread', '#include <thread>\nint main() { std::thread a([] { throw 1; }); a.join(); }', /exception/],
]);
