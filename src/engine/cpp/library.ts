import { LIBRARY_LINE } from './model.ts';
import { parse, type Program } from './parser.ts';
import { preprocess } from './preprocess.ts';

/**
 * The part of the standard library that is written in C++ itself.
 * It runs like the learner's own code, only out of sight.
 * Every piece starts with the headers that bring it, the most fitting one first.
 */
const PARTS: [headers: string, code: string][] = [];
const part = (headers: string, code: string) => PARTS.push([headers, code]);

part('compare', `
struct strong_ordering {
  int __v;
  explicit strong_ordering(int v) : __v(v) {}
  bool operator==(int) const { return __v == 0; }
  bool operator!=(int) const { return __v != 0; }
  bool operator<(int) const { return __v < 0; }
  bool operator>(int) const { return __v > 0; }
  bool operator<=(int) const { return __v <= 0; }
  bool operator>=(int) const { return __v >= 0; }
  bool operator==(const strong_ordering& o) const { return __v == o.__v; }
  static const strong_ordering less, equal, equivalent, greater;
};
inline const strong_ordering strong_ordering::less = strong_ordering(-1);
inline const strong_ordering strong_ordering::equal = strong_ordering(0);
inline const strong_ordering strong_ordering::equivalent = strong_ordering(0);
inline const strong_ordering strong_ordering::greater = strong_ordering(1);
struct weak_ordering {
  int __v;
  explicit weak_ordering(int v) : __v(v) {}
  weak_ordering(const strong_ordering& o) : __v(o.__v) {}
  bool operator==(int) const { return __v == 0; }
  bool operator!=(int) const { return __v != 0; }
  bool operator<(int) const { return __v < 0; }
  bool operator>(int) const { return __v > 0; }
  bool operator<=(int) const { return __v <= 0; }
  bool operator>=(int) const { return __v >= 0; }
  static const weak_ordering less, equivalent, greater;
};
inline const weak_ordering weak_ordering::less = weak_ordering(-1);
inline const weak_ordering weak_ordering::equivalent = weak_ordering(0);
inline const weak_ordering weak_ordering::greater = weak_ordering(1);
struct partial_ordering {
  int __v;
  explicit partial_ordering(int v) : __v(v) {}
  partial_ordering(const strong_ordering& o) : __v(o.__v) {}
  partial_ordering(const weak_ordering& o) : __v(o.__v) {}
  bool operator==(int) const { return __v == 0; }
  bool operator!=(int) const { return __v != 0; }
  bool operator<(int) const { return __v < 0; }
  bool operator>(int) const { return __v == 1; }
  bool operator<=(int) const { return __v <= 0; }
  bool operator>=(int) const { return __v == 0 || __v == 1; }
  bool operator==(const partial_ordering& o) const { return __v == o.__v; }
  static const partial_ordering less, equivalent, greater, unordered;
};
inline const partial_ordering partial_ordering::less = partial_ordering(-1);
inline const partial_ordering partial_ordering::equivalent = partial_ordering(0);
inline const partial_ordering partial_ordering::greater = partial_ordering(1);
inline const partial_ordering partial_ordering::unordered = partial_ordering(2);
inline bool is_eq(const partial_ordering& c) { return c == 0; }
inline bool is_neq(const partial_ordering& c) { return c != 0; }
inline bool is_lt(const partial_ordering& c) { return c < 0; }
inline bool is_gt(const partial_ordering& c) { return c > 0; }
inline bool is_lteq(const partial_ordering& c) { return c <= 0; }
inline bool is_gteq(const partial_ordering& c) { return c >= 0; }
`);

part('concepts|type_traits', `
template <typename A, typename B> concept same_as = std::is_same_v<A, B>;
template <typename T> concept integral = std::is_integral_v<T>;
template <typename T> concept floating_point = std::is_floating_point_v<T>;
template <typename T> concept signed_integral = std::is_integral_v<T> && std::is_signed_v<T>;
template <typename T> concept unsigned_integral = std::is_integral_v<T> && !std::is_signed_v<T>;
template <typename A, typename B> concept convertible_to = std::is_convertible_v<A, B>;
template <typename D, typename B> concept derived_from = std::is_base_of_v<B, D>;
template <typename T> concept equality_comparable = requires(const T& a, const T& b) { a == b; a != b; };
template <typename T> concept totally_ordered = requires(const T& a, const T& b) { a == b; a < b; a > b; a <= b; a >= b; };
template <typename T> concept copyable = std::is_copy_constructible_v<T>;
template <typename T> concept movable = std::is_move_constructible_v<T>;
template <typename T> concept default_initializable = std::is_default_constructible_v<T>;
template <typename F, typename... A> concept invocable = requires(F f, A... a) { f(a...); };
template <typename F, typename... A> concept predicate = requires(F f, A... a) { { f(a...) } -> std::convertible_to<bool>; };
`);

part('type_traits|utility|variant|vector|string|functional', `
template <typename T, T v> struct integral_constant { static constexpr T value = v; };
using true_type = integral_constant<bool, true>;
using false_type = integral_constant<bool, false>;
template <typename T> struct remove_reference { using type = T; };
template <typename T> struct remove_reference<T&> { using type = T; };
template <typename T> using remove_reference_t = typename remove_reference<T>::type;
template <typename T> struct remove_const { using type = T; };
template <typename T> struct remove_const<const T> { using type = T; };
template <typename T> using remove_const_t = typename remove_const<T>::type;
template <typename T> using remove_cv_t = typename remove_const<T>::type;
template <typename T> struct remove_cvref { using type = typename remove_const<typename remove_reference<T>::type>::type; };
template <typename T> using remove_cvref_t = typename remove_cvref<T>::type;
template <typename T> struct decay { using type = typename remove_cvref<T>::type; };
template <typename T> using decay_t = typename decay<T>::type;
template <typename T> struct remove_pointer { using type = T; };
template <typename T> struct remove_pointer<T*> { using type = T; };
template <typename T> using remove_pointer_t = typename remove_pointer<T>::type;
template <bool B, typename T, typename F> struct conditional { using type = T; };
template <typename T, typename F> struct conditional<false, T, F> { using type = F; };
template <bool B, typename T, typename F> using conditional_t = typename conditional<B, T, F>::type;
template <bool B, typename T = void> struct enable_if {};
template <typename T> struct enable_if<true, T> { using type = T; };
template <bool B, typename T = void> using enable_if_t = typename enable_if<B, T>::type;
template <typename A, typename B> using common_type_t = decltype(true ? A{} : B{});
`);

part('exception|stdexcept|iostream|string|vector|memory|new|typeinfo|functional|optional|variant', `
class exception {
public:
  exception() noexcept {}
  exception(const exception&) = default;
  exception& operator=(const exception&) = default;
  virtual ~exception() {}
  virtual const char* what() const noexcept { return "std::exception"; }
};
struct bad_alloc : public exception { const char* what() const noexcept override { return "std::bad_alloc"; } };
struct bad_cast : public exception { const char* what() const noexcept override { return "std::bad_cast"; } };
struct bad_function_call : public exception { const char* what() const noexcept override { return "bad_function_call"; } };
struct bad_optional_access : public exception { const char* what() const noexcept override { return "bad optional access"; } };
struct bad_variant_access : public exception {
  const char* __why = "bad variant access";
  bad_variant_access() {}
  bad_variant_access(const char* why) : __why(why) {}
  const char* what() const noexcept override { return __why; }
};
struct bad_weak_ptr : public exception { const char* what() const noexcept override { return "bad_weak_ptr"; } };
`);
part('stdexcept|iostream|string|vector|array|map|unordered_map|deque|bitset|optional|functional', `
class logic_error : public exception {
  std::string __what;
public:
  explicit logic_error(const std::string& what) : __what(what) {}
  const char* what() const noexcept override { return __what.c_str(); }
};
class runtime_error : public exception {
  std::string __what;
public:
  explicit runtime_error(const std::string& what) : __what(what) {}
  const char* what() const noexcept override { return __what.c_str(); }
};
class invalid_argument : public logic_error { public: explicit invalid_argument(const std::string& what) : logic_error(what) {} };
class domain_error : public logic_error { public: explicit domain_error(const std::string& what) : logic_error(what) {} };
class length_error : public logic_error { public: explicit length_error(const std::string& what) : logic_error(what) {} };
class out_of_range : public logic_error { public: explicit out_of_range(const std::string& what) : logic_error(what) {} };
class range_error : public runtime_error { public: explicit range_error(const std::string& what) : runtime_error(what) {} };
class overflow_error : public runtime_error { public: explicit overflow_error(const std::string& what) : runtime_error(what) {} };
class underflow_error : public runtime_error { public: explicit underflow_error(const std::string& what) : runtime_error(what) {} };
`);

part('utility|map|unordered_map|vector|algorithm|tuple|set|unordered_set|iostream|string|memory|functional', `
template <typename A, typename B> struct pair {
  using first_type = A;
  using second_type = B;
  A first{};
  B second{};
  pair() {}
  pair(const A& a, const B& b) : first(a), second(b) {}
  template <typename U, typename V> requires (std::is_convertible_v<U, A> && std::is_convertible_v<V, B>) pair(U&& a, V&& b) : first(std::forward<U>(a)), second(std::forward<V>(b)) {}
  template <typename U, typename V> pair(const pair<U, V>& o) : first(o.first), second(o.second) {}
  pair(const pair& o) = default;
  pair(pair&& o) = default;
  pair& operator=(const pair& o) = default;
  pair& operator=(pair&& o) = default;
  bool operator==(const pair& o) const { return first == o.first && second == o.second; }
  bool operator!=(const pair& o) const { return !(*this == o); }
  bool operator<(const pair& o) const { return first < o.first || (!(o.first < first) && second < o.second); }
  bool operator>(const pair& o) const { return o < *this; }
  bool operator<=(const pair& o) const { return !(o < *this); }
  bool operator>=(const pair& o) const { return !(*this < o); }
  void swap(pair& o) { std::swap(first, o.first); std::swap(second, o.second); }
};
template <typename A, typename B> pair<A, B> make_pair(A a, B b) { return pair<A, B>(std::move(a), std::move(b)); }
`);

const NAMES = ['A', 'B', 'C', 'D', 'E', 'F'];
part('tuple|functional|memory', [
  'template <typename... T> struct tuple { bool operator==(const tuple&) const { return true; } };',
  ...NAMES.map((_, i) => {
    const all = NAMES.slice(0, i + 1);
    const join = (f: (x: string, i: number) => string, by = ', ') => all.map(f).join(by);
    return `template <${join((x) => `typename ${x}`)}> struct tuple<${all.join(', ')}> {
  ${join((x, n) => `${x} _${n}{};`, ' ')}
  tuple() {}
  ${i ? '' : 'explicit '}tuple(${join((x, n) => `const ${x}& v${n}`)}) : ${join((_x, n) => `_${n}(v${n})`)} {}
  template <${join((x) => `typename ${x}2`)}> requires (${join((x) => `std::is_convertible_v<${x}2, ${x}>`, ' && ')}${i ? '' : ' && !std::is_class_v<A2>'}) tuple(${join((x, n) => `${x}2&& v${n}`)}) : ${join((x, n) => `_${n}(std::forward<${x}2>(v${n}))`)} {}
  template <${join((x) => `typename ${x}2`)}> tuple(const tuple<${join((x) => `${x}2`)}>& o) : ${join((_x, n) => `_${n}(o._${n})`)} {}
  tuple(const tuple&) = default;
  tuple(tuple&&) = default;
  tuple& operator=(const tuple&) = default;
  tuple& operator=(tuple&&) = default;
  bool operator==(const tuple& o) const { return ${join((_x, n) => `_${n} == o._${n}`, ' && ')}; }
  bool operator!=(const tuple& o) const { return !(*this == o); }
  bool operator<(const tuple& o) const { ${join((_x, n) => `if (_${n} < o._${n}) return true; if (o._${n} < _${n}) return false;`, ' ')} return false; }
  bool operator>(const tuple& o) const { return o < *this; }
  bool operator<=(const tuple& o) const { return !(o < *this); }
  bool operator>=(const tuple& o) const { return !(*this < o); }
};
template <${join((x) => `typename ${x}`)}> tuple<${all.join(', ')}> make_tuple(${join((x, n) => `${x} v${n}`)}) { return tuple<${all.join(', ')}>(${join((_x, n) => `std::move(v${n})`)}); }
template <${join((x) => `typename ${x}`)}> struct __ties${i + 1} {
  ${join((x, n) => `${x}& _${n};`, ' ')}
  template <${join((x) => `typename ${x}2`)}> void operator=(const tuple<${join((x) => `${x}2`)}>& o) { ${join((_x, n) => `_${n} = o._${n};`, ' ')} }
  ${i === 1 ? 'template <typename A2, typename B2> void operator=(const pair<A2, B2>& o) { _0 = o.first; _1 = o.second; }' : ''}
  bool operator==(const __ties${i + 1}& o) const { return ${join((_x, n) => `_${n} == o._${n}`, ' && ')}; }
  bool operator<(const __ties${i + 1}& o) const { ${join((_x, n) => `if (_${n} < o._${n}) return true; if (o._${n} < _${n}) return false;`, ' ')} return false; }
  bool operator>(const __ties${i + 1}& o) const { return o < *this; }
};
template <${join((x) => `typename ${x}`)}> __ties${i + 1}<${all.join(', ')}> tie(${join((x, n) => `${x}& v${n}`)}) { return {${join((_x, n) => `v${n}`)}}; }`;
  }),
].join('\n'));

part('variant', [
  `struct monostate { bool operator==(const monostate&) const { return true; } };
template <typename... T> class variant { public: int __i = 0; };`,
  ...NAMES.map((_, i) => {
    const all = NAMES.slice(0, i + 1);
    const each = (f: (x: string, n: number) => string, by = ' ') => all.map(f).join(by);
    const type = `variant<${all.join(', ')}>`;
    const head = each((x) => `typename ${x}`, ', ');
    const visit = (how: string, v: string) => `template <typename F0, ${head}> auto visit(F0&& f, ${how}) { ${each((_x, n) => (n === i ? `return f(${v}._${n}[0]);` : `if (${v}.__i == ${n}) return f(${v}._${n}[0]);`))} }`;
    return `template <${head}> class ${type} {
public:
  ${each((x, n) => `std::vector<${x}> _${n};`)}
  int __i = 0;
  variant() { _0.push_back(A{}); }
  ${each((x, n) => `variant(${x} v) : __i(${n}) { _${n}.push_back(std::move(v)); }`)}
  ${each((x, n) => `template <typename U> requires (std::is_convertible_v<U, ${x}> && !std::is_same_v<U, ${x}> && !std::is_arithmetic_v<${x}> && !std::is_same_v<U, variant>) variant(U v) : __i(${n}) { _${n}.push_back(${x}(v)); }`)}
  void __clear() { ${each((_x, n) => `_${n}.clear();`)} }
  ${each((x, n) => `variant& operator=(${x} v) { __clear(); __i = ${n}; _${n}.push_back(std::move(v)); return *this; }`)}
  std::size_t index() const { return __i; }
  bool valueless_by_exception() const { return false; }
  ${each((x, n) => `${x}& __get${n}() { if (__i != ${n}) throw bad_variant_access(); return _${n}[0]; } const ${x}& __get${n}() const { if (__i != ${n}) throw bad_variant_access(); return _${n}[0]; } ${x}* __if${n}() { return __i == ${n} ? &_${n}[0] : nullptr; } const ${x}* __if${n}() const { return __i == ${n} ? &_${n}[0] : nullptr; }`)}
  bool operator==(const variant& o) const { return __i == o.__i && ${each((_x, n) => `_${n} == o._${n}`, ' && ')}; }
  bool operator!=(const variant& o) const { return !(*this == o); }
};
${visit(`${type}& v`, 'v')}
${visit(`const ${type}& v`, 'v')}`;
  }),
].join('\n'));

part('iomanip', `
inline std::string quoted(const std::string& s) { std::string r = "\\""; for (char c : s) { if (c == '"' || c == '\\\\') r += '\\\\'; r += c; } return r + '"'; }
`);

part('functional|algorithm|map|set|memory|string|queue', `
template <typename T = void> struct less { template <typename A, typename B> bool operator()(const A& a, const B& b) const { return a < b; } };
template <typename T = void> struct greater { template <typename A, typename B> bool operator()(const A& a, const B& b) const { return a > b; } };
template <typename T = void> struct less_equal { template <typename A, typename B> bool operator()(const A& a, const B& b) const { return a <= b; } };
template <typename T = void> struct greater_equal { template <typename A, typename B> bool operator()(const A& a, const B& b) const { return a >= b; } };
template <typename T = void> struct equal_to { template <typename A, typename B> bool operator()(const A& a, const B& b) const { return a == b; } };
template <typename T = void> struct not_equal_to { template <typename A, typename B> bool operator()(const A& a, const B& b) const { return a != b; } };
template <typename T = void> struct plus { template <typename A, typename B> auto operator()(const A& a, const B& b) const { return a + b; } };
template <typename T = void> struct minus { template <typename A, typename B> auto operator()(const A& a, const B& b) const { return a - b; } };
template <typename T = void> struct multiplies { template <typename A, typename B> auto operator()(const A& a, const B& b) const { return a * b; } };
template <typename T = void> struct divides { template <typename A, typename B> auto operator()(const A& a, const B& b) const { return a / b; } };
template <typename T = void> struct modulus { template <typename A, typename B> auto operator()(const A& a, const B& b) const { return a % b; } };
template <typename T = void> struct negate { template <typename A> auto operator()(const A& a) const { return -a; } };
template <typename T> struct hash { std::size_t operator()(const T& x) const { return std::__hash(x); } };
template <typename F, typename... A> decltype(auto) invoke(F&& f, A&&... a) { return f(std::forward<A>(a)...); }
`);

part('memory', `
template <typename T> struct default_delete { void operator()(T* p) const { delete p; } };
template <typename T> struct default_delete<T[]> { void operator()(T* p) const { delete[] p; } };
template <typename T, typename D = default_delete<T>> class unique_ptr {
public:
  using element_type = T;
  T* __p = nullptr;
  D __d{};
  unique_ptr() noexcept {}
  unique_ptr(std::nullptr_t) noexcept {}
  explicit unique_ptr(T* p) noexcept : __p(p) {}
  unique_ptr(T* p, D d) noexcept : __p(p), __d(d) {}
  unique_ptr(const unique_ptr&) = delete;
  unique_ptr& operator=(const unique_ptr&) = delete;
  unique_ptr(unique_ptr&& o) noexcept : __p(o.release()), __d(o.__d) {}
  template <typename U> requires std::is_convertible_v<U*, T*> unique_ptr(unique_ptr<U>&& o) noexcept : __p(o.release()) {}
  unique_ptr& operator=(unique_ptr&& o) noexcept { if (this != &o) { reset(o.release()); __d = o.__d; } return *this; }
  template <typename U> requires std::is_convertible_v<U*, T*> unique_ptr& operator=(unique_ptr<U>&& o) noexcept { reset(o.release()); return *this; }
  unique_ptr& operator=(std::nullptr_t) noexcept { reset(); return *this; }
  ~unique_ptr() { if (__p) __d(__p); }
  T& operator*() const { if (!__p) std::__stop("unique_ptr"); return *__p; }
  T* operator->() const { if (!__p) std::__stop("unique_ptr"); return __p; }
  T* get() const noexcept { return __p; }
  D& get_deleter() { return __d; }
  explicit operator bool() const noexcept { return __p != nullptr; }
  T* release() noexcept { T* old = __p; __p = nullptr; return old; }
  void reset(T* p = nullptr) noexcept { T* old = __p; __p = p; if (old) __d(old); }
  void swap(unique_ptr& o) noexcept { T* t = __p; __p = o.__p; o.__p = t; }
  bool operator==(std::nullptr_t) const { return !__p; }
  bool operator==(const unique_ptr& o) const { return __p == o.__p; }
};
template <typename T> class unique_ptr<T[], default_delete<T[]>> {
public:
  T* __p = nullptr;
  unique_ptr() noexcept {}
  explicit unique_ptr(T* p) noexcept : __p(p) {}
  unique_ptr(const unique_ptr&) = delete;
  unique_ptr& operator=(const unique_ptr&) = delete;
  unique_ptr(unique_ptr&& o) noexcept : __p(o.release()) {}
  unique_ptr& operator=(unique_ptr&& o) noexcept { if (this != &o) reset(o.release()); return *this; }
  ~unique_ptr() { if (__p) delete[] __p; }
  T& operator[](std::size_t i) const { if (!__p) std::__stop("unique_ptr"); return __p[i]; }
  T* get() const noexcept { return __p; }
  explicit operator bool() const noexcept { return __p != nullptr; }
  T* release() noexcept { T* old = __p; __p = nullptr; return old; }
  void reset(T* p = nullptr) noexcept { T* old = __p; __p = p; if (old) delete[] old; }
};
template <typename T, typename... A> requires (!std::__is_row<T>) unique_ptr<T> make_unique(A&&... a) { return unique_ptr<T>(new T(std::forward<A>(a)...)); }
template <typename T> struct __each {};
template <typename T> struct __each<T[]> { using type = T; };
template <typename T> requires std::__is_row<T> unique_ptr<T> make_unique(std::size_t n) { return unique_ptr<T>(new typename __each<T>::type[n]{}); }

struct __owners { int uses = 1; int watchers = 0; };
template <typename T> class weak_ptr;
template <typename T> class shared_ptr {
public:
  using element_type = T;
  T* __p = nullptr;
  __owners* __c = nullptr;
  std::function<void()> __d;
  shared_ptr() noexcept {}
  shared_ptr(std::nullptr_t) noexcept {}
  template <typename U> requires std::is_convertible_v<U*, T*> explicit shared_ptr(U* p) : __p(p), __c(new __owners()), __d([p] { delete p; }) { if constexpr (requires { p->__me; }) p->__me = *this; }
  template <typename U, typename D> requires std::is_convertible_v<U*, T*> shared_ptr(U* p, D d) : __p(p), __c(new __owners()), __d([p, d] { d(p); }) {}
  shared_ptr(T* p, __owners* c, const std::function<void()>& d) : __p(p), __c(c), __d(d) { if (__c) __c->uses++; }
  shared_ptr(const shared_ptr& o) noexcept : __p(o.__p), __c(o.__c), __d(o.__d) { if (__c) __c->uses++; }
  shared_ptr(shared_ptr&& o) noexcept : __p(o.__p), __c(o.__c), __d(o.__d) { o.__p = nullptr; o.__c = nullptr; }
  template <typename U> requires std::is_convertible_v<U*, T*> shared_ptr(const shared_ptr<U>& o) noexcept : __p(o.__p), __c(o.__c), __d(o.__d) { if (__c) __c->uses++; }
  template <typename U> requires std::is_convertible_v<U*, T*> shared_ptr(shared_ptr<U>&& o) noexcept : __p(o.__p), __c(o.__c), __d(o.__d) { o.__p = nullptr; o.__c = nullptr; }
  template <typename U> requires std::is_convertible_v<U*, T*> shared_ptr(unique_ptr<U>&& o) : shared_ptr(o.release()) {}
  explicit shared_ptr(const weak_ptr<T>& o);
  shared_ptr& operator=(const shared_ptr& o) noexcept { shared_ptr t(o); swap(t); return *this; }
  shared_ptr& operator=(shared_ptr&& o) noexcept { shared_ptr t(std::move(o)); swap(t); return *this; }
  template <typename U> requires std::is_convertible_v<U*, T*> shared_ptr& operator=(const shared_ptr<U>& o) noexcept { shared_ptr t(o); swap(t); return *this; }
  template <typename U> requires std::is_convertible_v<U*, T*> shared_ptr& operator=(unique_ptr<U>&& o) { shared_ptr t(std::move(o)); swap(t); return *this; }
  shared_ptr& operator=(std::nullptr_t) noexcept { reset(); return *this; }
  ~shared_ptr() { __drop(); }
  void __drop() {
    if (!__c) return;
    __owners* c = __c;
    __c = nullptr;
    __p = nullptr;
    if (--c->uses == 0) {
      c->watchers++;
      __d();
      if (--c->watchers == 0) delete c;
    }
  }
  T& operator*() const { if (!__p) std::__stop("shared_ptr"); return *__p; }
  T* operator->() const { if (!__p) std::__stop("shared_ptr"); return __p; }
  T* get() const noexcept { return __p; }
  long use_count() const noexcept { return __c ? __c->uses : 0; }
  explicit operator bool() const noexcept { return __p != nullptr; }
  void reset() noexcept { __drop(); }
  template <typename U> void reset(U* p) { shared_ptr t(p); swap(t); }
  void swap(shared_ptr& o) noexcept { T* p = __p; __p = o.__p; o.__p = p; __owners* c = __c; __c = o.__c; o.__c = c; std::function<void()> d = __d; __d = o.__d; o.__d = d; }
  bool operator==(std::nullptr_t) const { return !__p; }
  template <typename U> bool operator==(const shared_ptr<U>& o) const { return __p == o.__p; }
  bool operator<(const shared_ptr& o) const { return __p < o.__p; }
};
template <typename T> class weak_ptr {
public:
  T* __p = nullptr;
  __owners* __c = nullptr;
  std::function<void()> __d;
  weak_ptr() noexcept {}
  weak_ptr(const weak_ptr& o) noexcept : __p(o.__p), __c(o.__c), __d(o.__d) { if (__c) __c->watchers++; }
  template <typename U> requires std::is_convertible_v<U*, T*> weak_ptr(const shared_ptr<U>& o) noexcept : __p(o.__p), __c(o.__c), __d(o.__d) { if (__c) __c->watchers++; }
  weak_ptr& operator=(const weak_ptr& o) noexcept { weak_ptr t(o); swap(t); return *this; }
  template <typename U> requires std::is_convertible_v<U*, T*> weak_ptr& operator=(const shared_ptr<U>& o) noexcept { weak_ptr t(o); swap(t); return *this; }
  ~weak_ptr() { reset(); }
  void reset() noexcept { if (__c && --__c->watchers == 0 && __c->uses == 0) delete __c; __c = nullptr; __p = nullptr; }
  void swap(weak_ptr& o) noexcept { T* p = __p; __p = o.__p; o.__p = p; __owners* c = __c; __c = o.__c; o.__c = c; std::function<void()> d = __d; __d = o.__d; o.__d = d; }
  long use_count() const noexcept { return __c ? __c->uses : 0; }
  bool expired() const noexcept { return use_count() == 0; }
  shared_ptr<T> lock() const noexcept { if (expired()) return shared_ptr<T>(); return shared_ptr<T>(__p, __c, __d); }
};
template <typename T> shared_ptr<T>::shared_ptr(const weak_ptr<T>& o) : __p(o.__p), __c(o.__c), __d(o.__d) { if (o.expired()) throw bad_weak_ptr(); __c->uses++; }
template <typename T> class enable_shared_from_this {
public:
  weak_ptr<T> __me;
  shared_ptr<T> shared_from_this() { return shared_ptr<T>(__me); }
  weak_ptr<T> weak_from_this() const { return __me; }
};
template <typename T, typename... A> shared_ptr<T> make_shared(A&&... a) { return shared_ptr<T>(new T(std::forward<A>(a)...)); }
template <typename T, typename U> shared_ptr<T> static_pointer_cast(const shared_ptr<U>& o) { return shared_ptr<T>(static_cast<T*>(o.__p), o.__c, o.__d); }
template <typename T, typename U> shared_ptr<T> dynamic_pointer_cast(const shared_ptr<U>& o) { T* p = dynamic_cast<T*>(o.__p); if (!p) return shared_ptr<T>(); return shared_ptr<T>(p, o.__c, o.__d); }
`);

part('optional', `
struct nullopt_t {};
template <typename T> class optional {
public:
  using value_type = T;
  std::vector<T> __v;
  optional() noexcept {}
  optional(nullopt_t) noexcept {}
  optional(const optional& o) : __v(o.__v) {}
  optional(optional&& o) noexcept { if (o.__v.size()) __v.push_back(std::move(o.__v[0])); }
  template <typename U> requires (std::is_convertible_v<U, T> && !std::is_same_v<U, optional<T>>) optional(U&& x) { __v.push_back(std::forward<U>(x)); }
  optional& operator=(nullopt_t) noexcept { __v.clear(); return *this; }
  optional& operator=(const optional& o) { if (this != &o) { if (__v.size() && o.__v.size()) __v[0] = o.__v[0]; else __v = o.__v; } return *this; }
  optional& operator=(optional&& o) noexcept { if (!o.__v.size()) __v.clear(); else if (__v.size()) __v[0] = std::move(o.__v[0]); else __v.push_back(std::move(o.__v[0])); return *this; }
  bool has_value() const noexcept { return __v.size() > 0; }
  explicit operator bool() const noexcept { return __v.size() > 0; }
  T& value() { if (!__v.size()) throw bad_optional_access(); return __v[0]; }
  const T& value() const { if (!__v.size()) throw bad_optional_access(); return __v[0]; }
  T& operator*() { if (!__v.size()) std::__stop("optional"); return __v[0]; }
  const T& operator*() const { if (!__v.size()) std::__stop("optional"); return __v[0]; }
  T* operator->() { if (!__v.size()) std::__stop("optional"); return &__v[0]; }
  const T* operator->() const { if (!__v.size()) std::__stop("optional"); return &__v[0]; }
  template <typename U> T value_or(U&& other) const { if (__v.size()) return __v[0]; return static_cast<T>(std::forward<U>(other)); }
  void reset() noexcept { __v.clear(); }
  template <typename... A> T& emplace(A&&... a) { __v.clear(); __v.emplace_back(std::forward<A>(a)...); return __v[0]; }
  bool operator==(nullopt_t) const { return !__v.size(); }
  bool operator==(const optional& o) const { return __v == o.__v; }
  template <typename U> requires (std::is_convertible_v<U, T> && !std::is_same_v<U, optional<T>>) bool operator==(const U& x) const { return __v.size() && __v[0] == x; }
  template <typename U> requires (std::is_convertible_v<U, T> && !std::is_same_v<U, optional<T>>) bool operator<(const U& x) const { return !__v.size() || __v[0] < x; }
  template <typename U> requires (std::is_convertible_v<U, T> && !std::is_same_v<U, optional<T>>) bool operator>(const U& x) const { return __v.size() && __v[0] > x; }
};
template <typename T> optional<T> make_optional(T x) { return optional<T>(std::move(x)); }
`);

/* ---------- Containers ---------- */

part('iterator|vector|string|map|set|list|deque|array', `
template <typename I> struct iterator_traits { using value_type = typename I::value_type; using difference_type = long long; };
template <typename T> struct iterator_traits<T*> { using value_type = T; using difference_type = long long; };
template <typename I> class reverse_iterator {
public:
  using value_type = typename I::value_type;
  I __at;
  reverse_iterator() {}
  explicit reverse_iterator(I at) : __at(at) {}
  I base() const { return __at; }
  auto& operator*() const { I t = __at; --t; return *t; }
  auto operator->() const { I t = __at; --t; return &*t; }
  reverse_iterator& operator++() { --__at; return *this; }
  reverse_iterator operator++(int) { reverse_iterator old = *this; --__at; return old; }
  reverse_iterator& operator--() { ++__at; return *this; }
  reverse_iterator operator--(int) { reverse_iterator old = *this; ++__at; return old; }
  reverse_iterator operator+(long long n) const { return reverse_iterator(__at - n); }
  reverse_iterator operator-(long long n) const { return reverse_iterator(__at + n); }
  reverse_iterator& operator+=(long long n) { __at -= n; return *this; }
  long long operator-(const reverse_iterator& o) const { return o.__at - __at; }
  bool operator==(const reverse_iterator& o) const { return __at == o.__at; }
  bool operator!=(const reverse_iterator& o) const { return __at != o.__at; }
  bool operator<(const reverse_iterator& o) const { return o.__at < __at; }
};
template <typename C> class __back_inserter {
public:
  C* __c;
  explicit __back_inserter(C& c) : __c(&c) {}
  __back_inserter& operator*() { return *this; }
  __back_inserter& operator++() { return *this; }
  __back_inserter operator++(int) { return *this; }
  template <typename U> __back_inserter& operator=(U&& x) { __c->push_back(std::forward<U>(x)); return *this; }
};
template <typename C> __back_inserter<C> back_inserter(C& c) { return __back_inserter<C>(c); }
template <typename C> class __inserter {
public:
  C* __c;
  explicit __inserter(C& c) : __c(&c) {}
  __inserter& operator*() { return *this; }
  __inserter& operator++() { return *this; }
  __inserter operator++(int) { return *this; }
  template <typename U> __inserter& operator=(U&& x) { __c->insert(std::forward<U>(x)); return *this; }
};
template <typename C, typename I> __inserter<C> inserter(C& c, I) { return __inserter<C>(c); }
template <typename T> class ostream_iterator {
public:
  std::ostream* __o;
  std::string __by;
  explicit ostream_iterator(std::ostream& o, const std::string& by = "") : __o(&o), __by(by) {}
  ostream_iterator& operator*() { return *this; }
  ostream_iterator& operator++() { return *this; }
  ostream_iterator operator++(int) { return *this; }
  ostream_iterator& operator=(const T& x) { *__o << x << __by; return *this; }
};
template <typename I> requires requires(I a) { a + 1; } I next(I at, long long n = 1) { return at + n; }
template <typename I> I next(I at, long long n = 1) { for (; n > 0; n--) ++at; for (; n < 0; n++) --at; return at; }
template <typename I> requires requires(I a) { a - 1; } I prev(I at, long long n = 1) { return at - n; }
template <typename I> I prev(I at, long long n = 1) { for (; n > 0; n--) --at; return at; }
template <typename I> requires requires(I a) { a += 1; } void advance(I& at, long long n) { at += n; }
template <typename I> void advance(I& at, long long n) { for (; n > 0; n--) ++at; for (; n < 0; n++) --at; }
template <typename I> requires requires(I a) { a - a; } long long distance(I a, I b) { return b - a; }
template <typename I> long long distance(I a, I b) { long long n = 0; for (; a != b; ++a) n++; return n; }
template <typename C> auto rbegin(C& c) { return c.rbegin(); }
template <typename C> auto rend(C& c) { return c.rend(); }
template <typename C> auto cbegin(const C& c) { return c.begin(); }
template <typename C> auto cend(const C& c) { return c.end(); }
template <typename C> bool empty(const C& c) { return c.empty(); }
template <typename C> long long ssize(const C& c) { return static_cast<long long>(c.size()); }
`);

const ROW = (name: string, extra: string) => `
template <typename T> class ${name} {
public:
  using value_type = T;
  using size_type = std::size_t;
  using iterator = typename std::vector<T>::iterator;
  using const_iterator = typename std::vector<T>::const_iterator;
  std::vector<T> __v;
  ${name}() {}
  explicit ${name}(std::size_t n) : __v(n) {}
  ${name}(std::size_t n, const T& x) : __v(n, x) {}
  ${name}(std::initializer_list<T> all) : __v(all) {}
  template <typename I> requires (!std::is_integral_v<I>) ${name}(I a, I b) : __v(a, b) {}
  std::size_t size() const { return __v.size(); }
  bool empty() const { return __v.empty(); }
  void clear() { __v.clear(); }
  T& front() { if (__v.empty()) std::__stop("empty"); return __v.front(); }
  const T& front() const { if (__v.empty()) std::__stop("empty"); return __v.front(); }
  T& back() { if (__v.empty()) std::__stop("empty"); return __v.back(); }
  const T& back() const { if (__v.empty()) std::__stop("empty"); return __v.back(); }
  void push_back(const T& x) { __v.push_back(x); }
  void push_back(T&& x) { __v.push_back(std::move(x)); }
  void push_front(const T& x) { __v.insert(__v.begin(), x); }
  void push_front(T&& x) { __v.insert(__v.begin(), std::move(x)); }
  template <typename... A> T& emplace_back(A&&... a) { return __v.emplace_back(std::forward<A>(a)...); }
  template <typename... A> T& emplace_front(A&&... a) { __v.insert(__v.begin(), T(std::forward<A>(a)...)); return __v.front(); }
  void pop_back() { if (__v.empty()) std::__stop("empty"); __v.pop_back(); }
  void pop_front() { if (__v.empty()) std::__stop("empty"); __v.erase(__v.begin()); }
  void resize(std::size_t n) { __v.resize(n); }
  iterator begin() { return __v.begin(); }
  iterator end() { return __v.end(); }
  const_iterator begin() const { return __v.begin(); }
  const_iterator end() const { return __v.end(); }
  auto rbegin() { return __v.rbegin(); }
  auto rend() { return __v.rend(); }
  iterator insert(iterator at, const T& x) { return __v.insert(at, x); }
  iterator erase(iterator at) { return __v.erase(at); }
  iterator erase(iterator a, iterator b) { return __v.erase(a, b); }
  void swap(${name}& o) { __v.swap(o.__v); }
  bool operator==(const ${name}& o) const { return __v == o.__v; }
  ${extra}
};`;
part('deque|queue|stack', ROW('deque', `
  T& operator[](std::size_t i) { return __v[i]; }
  const T& operator[](std::size_t i) const { return __v[i]; }
  T& at(std::size_t i) { if (i >= size()) throw out_of_range("deque::_M_range_check: __n (which is " + std::to_string(i) + ")>= this->size() (which is " + std::to_string(size()) + ")"); return __v[i]; }`));
part('sstream|fstream', `
struct ios {
  static constexpr int app = 1;
  static constexpr int ate = 2;
  static constexpr int binary = 4;
  static constexpr int in = 8;
  static constexpr int out = 16;
  static constexpr int trunc = 32;
};
class __stream {
public:
  std::string __text;
  std::size_t __at = 0;
  bool __bad = false;
  bool __eof = false;
  std::string __name;
  bool __open = false;
  __stream() {}
  __stream(const __stream&) = delete;
  __stream& operator=(const __stream&) = delete;
  __stream(__stream&& o) : __text(o.__text), __at(o.__at), __bad(o.__bad), __eof(o.__eof), __name(o.__name), __open(o.__open) { o.__open = false; }
  __stream& operator=(__stream&& o) { __text = o.__text; __at = o.__at; __bad = o.__bad; __eof = o.__eof; __name = o.__name; __open = o.__open; o.__open = false; return *this; }
  bool good() const { return !__bad && !__eof; }
  bool fail() const { return __bad; }
  bool bad() const { return false; }
  bool eof() const { return __eof; }
  void clear() { __bad = false; __eof = false; }
  std::string rdbuf() { std::string rest = __text.substr(__at); __at = __text.size(); return rest; }
  explicit operator bool() const { return !__bad; }
  bool operator!() const { return __bad; }
};
class __strings : public __stream {
public:
  std::string str() const { return __text; }
  void str(const std::string& s) { __text = s; __at = 0; }
};
class __files : public __stream {
public:
  bool is_open() const { return __open; }
  void close() { if (!__open) __bad = true; __open = false; }
  void __start(const std::string& name, int mode) {
    __name = name;
    if (mode & ios::out) {
      __open = std::__disk(2, name);
      if (__open && !(mode & ios::app) && !(mode & ios::in)) std::__save(name, "");
      if (__open && !std::__disk(0, name)) { if (mode & ios::in && !(mode & ios::app)) __open = false; else std::__save(name, ""); }
    } else __open = std::__disk(0, name);
    __bad = !__open;
    __eof = false;
    __at = 0;
    if (__open && (mode & ios::in)) __text = std::__load(0, name);
  }
};
class ostringstream : public __strings { public: ostringstream() {} explicit ostringstream(const std::string& s) { __text = s; } };
class istringstream : public __strings { public: istringstream() {} explicit istringstream(const std::string& s) { __text = s; } };
class stringstream : public __strings { public: stringstream() {} explicit stringstream(const std::string& s) { __text = s; } };
class ofstream : public __files {
public:
  ofstream() {}
  explicit ofstream(const std::string& name, int mode = ios::out) { __start(name, mode | ios::out); }
  template <typename P> requires requires(P p) { p.__s; } explicit ofstream(const P& name, int mode = ios::out) { __start(name.__s, mode | ios::out); }
  void open(const std::string& name, int mode = ios::out) { __start(name, mode | ios::out); }
};
class ifstream : public __files {
public:
  ifstream() {}
  explicit ifstream(const std::string& name, int mode = ios::in) { __start(name, mode | ios::in); }
  template <typename P> requires requires(P p) { p.__s; } explicit ifstream(const P& name, int mode = ios::in) { __start(name.__s, mode | ios::in); }
  void open(const std::string& name, int mode = ios::in) { __start(name, mode | ios::in); }
};
class fstream : public __files {
public:
  fstream() {}
  explicit fstream(const std::string& name, int mode = ios::in | ios::out) { __start(name, mode); }
  void open(const std::string& name, int mode = ios::in | ios::out) { __start(name, mode); }
};
`);
part('filesystem', `
namespace filesystem {
class path {
public:
  std::string __s;
  path() {}
  path(const std::string& s) : __s(s) {}
  path(const char* s) : __s(s) {}
  std::string string() const { return __s; }
  std::string generic_string() const { return __s; }
  const char* c_str() const { return __s.c_str(); }
  bool empty() const { return __s.empty(); }
  path filename() const { std::size_t at = __s.rfind('/'); return at == std::string::npos ? path(__s) : path(__s.substr(at + 1)); }
  path parent_path() const { std::size_t at = __s.rfind('/'); return at == std::string::npos ? path() : path(__s.substr(0, at)); }
  path extension() const { std::string n = filename().__s; std::size_t at = n.rfind('.'); return at == std::string::npos || at == 0 ? path() : path(n.substr(at)); }
  path stem() const { std::string n = filename().__s; std::size_t at = n.rfind('.'); return at == std::string::npos || at == 0 ? path(n) : path(n.substr(0, at)); }
  path& replace_extension(const path& e) { std::string x = e.__s; std::string old = extension().__s; __s = __s.substr(0, __s.size() - old.size()); if (!x.empty() && x[0] != '.') x = "." + x; __s += x; return *this; }
  path& replace_filename(const path& n) { std::size_t at = __s.rfind('/'); __s = (at == std::string::npos ? std::string() : __s.substr(0, at + 1)) + n.__s; return *this; }
  bool has_extension() const { return !extension().__s.empty(); }
  bool has_parent_path() const { return !parent_path().__s.empty(); }
  bool is_absolute() const { return !__s.empty() && __s[0] == '/'; }
  bool is_relative() const { return !is_absolute(); }
  path& operator/=(const path& o) { if (!__s.empty() && __s.back() != '/') __s += "/"; __s += o.__s; return *this; }
  friend path operator/(const path& a, const path& b) { path c = a; c /= b; return c; }
  friend bool operator==(const path& a, const path& b) { return a.__s == b.__s; }
  friend bool operator<(const path& a, const path& b) { return a.__s < b.__s; }
  friend std::ostream& operator<<(std::ostream& o, const path& p) { return o << '"' << p.__s << '"'; }
};
class filesystem_error : public std::runtime_error {
public:
  path __p;
  filesystem_error(const std::string& what, const path& p) : std::runtime_error("filesystem error: " + what + ": No such file or directory [" + p.__s + "]"), __p(p) {}
  const path& path1() const { return __p; }
};
inline bool is_regular_file(const path& p) { return std::__disk(0, p.__s); }
inline bool is_directory(const path& p) { return std::__disk(1, p.__s); }
inline bool exists(const path& p) { return std::__disk(0, p.__s) || std::__disk(1, p.__s); }
inline unsigned long long file_size(const path& p) { if (!std::__disk(0, p.__s)) throw filesystem_error("cannot get file size", p); return std::__load(0, p.__s).size(); }
inline bool create_directory(const path& p) { return std::__disk(4, p.__s); }
inline bool create_directories(const path& p) { if (p.has_parent_path() && !exists(p.parent_path())) create_directories(p.parent_path()); return create_directory(p); }
inline std::vector<path> __inside(const path& p) {
  if (!is_directory(p)) throw filesystem_error("directory iterator cannot open directory", p);
  std::string all = std::__load(1, p.__s);
  std::vector<path> v;
  std::size_t from = 0;
  while (from < all.size()) {
    std::size_t to = all.find('\\n', from);
    if (to == std::string::npos) to = all.size();
    v.push_back((p.__s == "." ? "./" : "") + all.substr(from, to - from));
    from = to + 1;
  }
  return v;
}
inline bool is_empty(const path& p) { return is_directory(p) ? __inside(p).empty() : file_size(p) == 0; }
inline bool remove(const path& p) { if (is_directory(p) && !__inside(p).empty()) throw filesystem_error("cannot remove", p); return std::__disk(3, p.__s); }
inline unsigned long long remove_all(const path& p) {
  unsigned long long n = 0;
  if (is_directory(p)) for (const path& x : __inside(p)) n += remove_all(x);
  return n + (std::__disk(3, p.__s) ? 1 : 0);
}
inline void rename(const path& a, const path& b) {
  if (is_directory(a)) { create_directory(b); for (const path& x : __inside(a)) rename(x, b / x.filename()); std::__disk(3, a.__s); return; }
  if (!exists(a)) throw filesystem_error("cannot rename", a);
  std::__save(b.__s, std::__load(0, a.__s));
  std::__disk(3, a.__s);
}
inline bool copy_file(const path& a, const path& b) {
  if (!is_regular_file(a)) throw filesystem_error("cannot copy file", a);
  std::__save(b.__s, std::__load(0, a.__s));
  return true;
}
inline void copy(const path& a, const path& b) { copy_file(a, is_directory(b) ? b / a.filename() : b); }
class directory_entry {
public:
  filesystem::path __p;
  directory_entry() {}
  explicit directory_entry(const filesystem::path& p) : __p(p) {}
  const filesystem::path& path() const { return __p; }
  bool is_directory() const { return filesystem::is_directory(__p); }
  bool is_regular_file() const { return filesystem::is_regular_file(__p); }
  unsigned long long file_size() const { return filesystem::file_size(__p); }
};
class directory_iterator {
public:
  std::vector<directory_entry> __v;
  directory_iterator() {}
  explicit directory_iterator(const path& p) { for (const path& x : __inside(p)) __v.push_back(directory_entry(x)); }
  auto begin() const { return __v.begin(); }
  auto end() const { return __v.end(); }
};
class recursive_directory_iterator {
public:
  std::vector<directory_entry> __v;
  void __walk(const path& p) { for (const path& x : __inside(p)) { __v.push_back(directory_entry(x)); if (filesystem::is_directory(x)) __walk(x); } }
  recursive_directory_iterator() {}
  explicit recursive_directory_iterator(const path& p) { __walk(p); }
  auto begin() const { return __v.begin(); }
  auto end() const { return __v.end(); }
};
}
`);
part('stack', `
template <typename T, typename C = deque<T>> class stack {
public:
  using value_type = T;
  C __c;
  stack() {}
  explicit stack(const C& c) : __c(c) {}
  bool empty() const { return __c.empty(); }
  std::size_t size() const { return __c.size(); }
  T& top() { if (__c.empty()) std::__stop("empty"); return __c.back(); }
  const T& top() const { if (__c.empty()) std::__stop("empty"); return __c.back(); }
  void push(const T& x) { __c.push_back(x); }
  void push(T&& x) { __c.push_back(std::move(x)); }
  template <typename... A> void emplace(A&&... a) { __c.emplace_back(std::forward<A>(a)...); }
  void pop() { if (__c.empty()) std::__stop("empty"); __c.pop_back(); }
  void swap(stack& o) { __c.swap(o.__c); }
};`);
part('queue', `
template <typename T, typename C = deque<T>> class queue {
public:
  using value_type = T;
  C __c;
  queue() {}
  explicit queue(const C& c) : __c(c) {}
  bool empty() const { return __c.empty(); }
  std::size_t size() const { return __c.size(); }
  T& front() { if (__c.empty()) std::__stop("empty"); return __c.front(); }
  T& back() { if (__c.empty()) std::__stop("empty"); return __c.back(); }
  void push(const T& x) { __c.push_back(x); }
  void push(T&& x) { __c.push_back(std::move(x)); }
  template <typename... A> void emplace(A&&... a) { __c.emplace_back(std::forward<A>(a)...); }
  void pop() { if (__c.empty()) std::__stop("empty"); __c.pop_front(); }
  void swap(queue& o) { __c.swap(o.__c); }
};
template <typename T, typename C = std::vector<T>, typename L = less<T>> class priority_queue {
public:
  using value_type = T;
  C __c;
  L __less;
  priority_queue() {}
  explicit priority_queue(const L& less) : __less(less) {}
  template <typename I> priority_queue(I a, I b) { for (; a != b; ++a) push(*a); }
  bool empty() const { return __c.empty(); }
  std::size_t size() const { return __c.size(); }
  const T& top() const { if (__c.empty()) std::__stop("empty"); return __c.front(); }
  void push(const T& x) { __c.push_back(x); __up(__c.size() - 1); }
  void push(T&& x) { __c.push_back(std::move(x)); __up(__c.size() - 1); }
  template <typename... A> void emplace(A&&... a) { __c.emplace_back(std::forward<A>(a)...); __up(__c.size() - 1); }
  void pop() {
    if (__c.empty()) std::__stop("empty");
    int n = __c.size() - 1;
    std::swap(__c[0], __c[n]);
    __c.pop_back();
    int at = 0;
    while (2 * at + 1 < n) {
      int kid = 2 * at + 2;
      if (kid >= n || __less(__c[kid], __c[kid - 1])) kid--;
      std::swap(__c[at], __c[kid]);
      at = kid;
    }
    if (n) __up(at);
  }
  void __up(int at) {
    while (at > 0) {
      int parent = (at - 1) / 2;
      if (!__less(__c[parent], __c[at])) break;
      std::swap(__c[parent], __c[at]);
      at = parent;
    }
  }
};`);

part('map|set|unordered_map|unordered_set|list', `
template <typename V> struct __node {
  V value;
  __node* prev = nullptr;
  __node* next = nullptr;
  std::size_t code = 0;
  template <typename... A> explicit __node(int, A&&... a) : value(std::forward<A>(a)...) {}
};
// The last number tells a list from a set, for the name on the screen.
template <typename V, typename R, int Kind = 0> class __walker {
public:
  using value_type = V;
  __node<V>* __at = nullptr;
  __node<V>** __last = nullptr;
  __walker() {}
  __walker(__node<V>* at, __node<V>** last) : __at(at), __last(last) {}
  template <typename S> __walker(const __walker<V, S, Kind>& o) : __at(o.__at), __last(o.__last) {}
  R& operator*() const { if (!__at) std::__stop("end"); return __at->value; }
  R* operator->() const { if (!__at) std::__stop("end"); return &__at->value; }
  __walker& operator++() { if (!__at) std::__stop("past"); __at = __at->next; return *this; }
  __walker operator++(int) { __walker old = *this; ++*this; return old; }
  __walker& operator--() { __at = __at ? __at->prev : *__last; if (!__at) std::__stop("past"); return *this; }
  __walker operator--(int) { __walker old = *this; --*this; return old; }
  bool operator==(const __walker& o) const { return __at == o.__at; }
  bool operator!=(const __walker& o) const { return __at != o.__at; }
};
`);
part('list', `
template <typename T> class list {
public:
  using value_type = T;
  using size_type = std::size_t;
  using iterator = __walker<T, T, 1>;
  using const_iterator = __walker<T, const T, 1>;
  __node<T>* __first = nullptr;
  __node<T>* __last = nullptr;
  std::size_t __n = 0;
  list() {}
  explicit list(std::size_t n) { for (; n > 0; n--) push_back(T()); }
  list(std::size_t n, const T& x) { for (; n > 0; n--) push_back(x); }
  list(std::initializer_list<T> all) { for (const T& x : all) push_back(x); }
  template <typename I> requires (!std::is_integral_v<I>) list(I a, I b) { for (; a != b; ++a) push_back(*a); }
  list(const list& o) { for (const T& x : o) push_back(x); }
  list(list&& o) noexcept { swap(o); }
  list& operator=(const list& o) { if (this != &o) { clear(); for (const T& x : o) push_back(x); } return *this; }
  list& operator=(list&& o) noexcept { if (this != &o) { clear(); swap(o); } return *this; }
  ~list() { clear(); }
  iterator __link(__node<T>* at, __node<T>* n) {
    n->next = at;
    n->prev = at ? at->prev : __last;
    if (n->prev) n->prev->next = n; else __first = n;
    if (at) at->prev = n; else __last = n;
    __n++;
    return iterator(n, &__last);
  }
  void __free(__node<T>* n) {
    if (n->prev) n->prev->next = n->next; else __first = n->next;
    if (n->next) n->next->prev = n->prev; else __last = n->prev;
    __n--;
  }
  std::size_t size() const { return __n; }
  bool empty() const { return __n == 0; }
  void clear() { while (__first) { __node<T>* n = __first; __free(n); delete n; } }
  T& front() { if (!__first) std::__stop("empty"); return __first->value; }
  const T& front() const { if (!__first) std::__stop("empty"); return __first->value; }
  T& back() { if (!__last) std::__stop("empty"); return __last->value; }
  const T& back() const { if (!__last) std::__stop("empty"); return __last->value; }
  void push_back(const T& x) { __link(nullptr, new __node<T>(0, x)); }
  void push_back(T&& x) { __link(nullptr, new __node<T>(0, std::move(x))); }
  void push_front(const T& x) { __link(__first, new __node<T>(0, x)); }
  void push_front(T&& x) { __link(__first, new __node<T>(0, std::move(x))); }
  template <typename... A> T& emplace_back(A&&... a) { __link(nullptr, new __node<T>(0, std::forward<A>(a)...)); return __last->value; }
  template <typename... A> T& emplace_front(A&&... a) { __link(__first, new __node<T>(0, std::forward<A>(a)...)); return __first->value; }
  void pop_back() { if (!__last) std::__stop("empty"); __node<T>* n = __last; __free(n); delete n; }
  void pop_front() { if (!__first) std::__stop("empty"); __node<T>* n = __first; __free(n); delete n; }
  void resize(std::size_t n) { while (__n > n) pop_back(); while (__n < n) push_back(T()); }
  iterator begin() { return iterator(__first, &__last); }
  iterator end() { return iterator(nullptr, &__last); }
  const_iterator begin() const { return const_iterator(__first, const_cast<__node<T>**>(&__last)); }
  const_iterator end() const { return const_iterator(nullptr, const_cast<__node<T>**>(&__last)); }
  const_iterator cbegin() const { return begin(); }
  const_iterator cend() const { return end(); }
  auto rbegin() { return reverse_iterator<iterator>(end()); }
  auto rend() { return reverse_iterator<iterator>(begin()); }
  auto rbegin() const { return reverse_iterator<const_iterator>(end()); }
  auto rend() const { return reverse_iterator<const_iterator>(begin()); }
  iterator insert(iterator at, const T& x) { return __link(at.__at, new __node<T>(0, x)); }
  template <typename... A> iterator emplace(iterator at, A&&... a) { return __link(at.__at, new __node<T>(0, std::forward<A>(a)...)); }
  iterator erase(iterator at) { if (!at.__at) std::__stop("end"); __node<T>* n = at.__at; __node<T>* next = n->next; __free(n); delete n; return iterator(next, &__last); }
  iterator erase(iterator a, iterator b) { while (a != b) a = erase(a); return a; }
  void splice(iterator at, list& o) { while (o.__first) { __node<T>* n = o.__first; o.__free(n); __link(at.__at, n); } }
  void splice(iterator at, list& o, iterator it) { __node<T>* n = it.__at; if (n == at.__at) return; o.__free(n); __link(at.__at, n); }
  void swap(list& o) { std::swap(__first, o.__first); std::swap(__last, o.__last); std::swap(__n, o.__n); }
  std::size_t remove(const T& x) { std::size_t old = __n; for (auto it = begin(); it != end();) { if (*it == x) it = erase(it); else ++it; } return old - __n; }
  template <typename P> std::size_t remove_if(P p) { std::size_t old = __n; for (auto it = begin(); it != end();) { if (p(*it)) it = erase(it); else ++it; } return old - __n; }
  template <typename P> void sort(P p) {
    std::vector<__node<T>*> all;
    for (__node<T>* n = __first; n; n = n->next) all.push_back(n);
    std::stable_sort(all.begin(), all.end(), [&](__node<T>* a, __node<T>* b) { return p(a->value, b->value); });
    __first = nullptr; __last = nullptr; __n = 0;
    for (__node<T>* n : all) __link(nullptr, n);
  }
  void sort() { sort([](const T& a, const T& b) { return a < b; }); }
  void reverse() { __node<T>* n = __first; std::swap(__first, __last); while (n) { std::swap(n->prev, n->next); n = n->prev; } }
  void unique() { for (__node<T>* n = __first; n && n->next;) { if (n->value == n->next->value) erase(iterator(n->next, &__last)); else n = n->next; } }
  bool operator==(const list& o) const { if (__n != o.__n) return false; auto b = o.begin(); for (const T& x : *this) { if (!(x == *b)) return false; ++b; } return true; }
};
`);
part('map|set|unordered_map|unordered_set', `
template <typename V, typename K, typename L, bool Many> class __tree {
public:
  using value_type = V;
  using key_type = K;
  using size_type = std::size_t;
  using iterator = __walker<V, V>;
  using const_iterator = __walker<V, const V>;
  std::vector<__node<V>*> __all;
  __node<V>* __last = nullptr;
  L __less;
  __tree() {}
  explicit __tree(const L& less) : __less(less) {}
  __tree(const __tree& o) : __less(o.__less) { for (__node<V>* n : o.__all) __put(__all.size(), new __node<V>(0, n->value)); }
  __tree(__tree&& o) noexcept : __all(std::move(o.__all)), __last(o.__last), __less(o.__less) { o.__all.clear(); o.__last = nullptr; }
  __tree& operator=(const __tree& o) { if (this != &o) { clear(); for (__node<V>* n : o.__all) __put(__all.size(), new __node<V>(0, n->value)); } return *this; }
  __tree& operator=(__tree&& o) noexcept { if (this != &o) { clear(); __all = std::move(o.__all); __last = o.__last; o.__all.clear(); o.__last = nullptr; } return *this; }
  ~__tree() { clear(); }
  static const K& __key(const V& v) { if constexpr (std::is_same_v<V, K>) return v; else return v.first; }
  std::size_t size() const noexcept { return __all.size(); }
  bool empty() const noexcept { return __all.empty(); }
  void clear() noexcept { for (__node<V>* n : __all) delete n; __all.clear(); __last = nullptr; }
  iterator begin() { return iterator(__all.empty() ? nullptr : __all[0], &__last); }
  iterator end() { return iterator(nullptr, &__last); }
  const_iterator begin() const { return const_iterator(__all.empty() ? nullptr : __all[0], const_cast<__node<V>**>(&__last)); }
  const_iterator end() const { return const_iterator(nullptr, const_cast<__node<V>**>(&__last)); }
  const_iterator cbegin() const { return begin(); }
  const_iterator cend() const { return end(); }
  auto rbegin() { return reverse_iterator<iterator>(end()); }
  auto rend() { return reverse_iterator<iterator>(begin()); }
  auto rbegin() const { return reverse_iterator<const_iterator>(end()); }
  auto rend() const { return reverse_iterator<const_iterator>(begin()); }
  int __low(const K& k) const { int a = 0, b = __all.size(); while (a < b) { int m = (a + b) / 2; if (__less(__key(__all[m]->value), k)) a = m + 1; else b = m; } return a; }
  int __high(const K& k) const { int a = 0, b = __all.size(); while (a < b) { int m = (a + b) / 2; if (__less(k, __key(__all[m]->value))) b = m; else a = m + 1; } return a; }
  bool __is(int at, const K& k) const { return at < static_cast<int>(__all.size()) && !__less(k, __key(__all[at]->value)); }
  __node<V>* __get(int at) const { return at < static_cast<int>(__all.size()) ? __all[at] : nullptr; }
  void __put(int at, __node<V>* n) {
    n->prev = at ? __all[at - 1] : nullptr;
    n->next = __get(at);
    if (n->prev) n->prev->next = n;
    if (n->next) n->next->prev = n; else __last = n;
    __all.insert(__all.begin() + at, n);
  }
  void __cut(int at) {
    __node<V>* n = __all[at];
    if (n->prev) n->prev->next = n->next;
    if (n->next) n->next->prev = n->prev; else __last = n->prev;
    __all.erase(__all.begin() + at);
    delete n;
  }
  auto __add(__node<V>* n) {
    const K& k = __key(n->value);
    if constexpr (Many) { __put(__high(k), n); return iterator(n, &__last); }
    else {
      int at = __low(k);
      if (__is(at, k)) { delete n; return pair<iterator, bool>(iterator(__all[at], &__last), false); }
      __put(at, n);
      return pair<iterator, bool>(iterator(n, &__last), true);
    }
  }
  auto insert(const V& v) { return __add(new __node<V>(0, v)); }
  auto insert(V&& v) { return __add(new __node<V>(0, std::move(v))); }
  template <typename I> requires (!std::is_convertible_v<I, V>) void insert(I a, I b) { for (; a != b; ++a) insert(*a); }
  void insert(std::initializer_list<V> all) { for (const V& v : all) insert(v); }
  template <typename... A> auto emplace(A&&... a) { return __add(new __node<V>(0, std::forward<A>(a)...)); }
  iterator find(const K& k) { int at = __low(k); return iterator(__is(at, k) ? __all[at] : nullptr, &__last); }
  const_iterator find(const K& k) const { int at = __low(k); return const_iterator(__is(at, k) ? __all[at] : nullptr, const_cast<__node<V>**>(&__last)); }
  std::size_t count(const K& k) const { return __high(k) - __low(k); }
  bool contains(const K& k) const { return __is(__low(k), k); }
  iterator lower_bound(const K& k) { return iterator(__get(__low(k)), &__last); }
  iterator upper_bound(const K& k) { return iterator(__get(__high(k)), &__last); }
  const_iterator lower_bound(const K& k) const { return const_iterator(__get(__low(k)), const_cast<__node<V>**>(&__last)); }
  const_iterator upper_bound(const K& k) const { return const_iterator(__get(__high(k)), const_cast<__node<V>**>(&__last)); }
  auto equal_range(const K& k) { return pair<iterator, iterator>(lower_bound(k), upper_bound(k)); }
  std::size_t erase(const K& k) { int n = 0, at = __low(k); while (__is(at, k)) { __cut(at); n++; } return n; }
  iterator erase(iterator it) { if (!it.__at) std::__stop("end"); __node<V>* next = it.__at->next; int at = __low(__key(it.__at->value)); while (__all[at] != it.__at) at++; __cut(at); return iterator(next, &__last); }
  iterator erase(iterator a, iterator b) { while (a != b) a = erase(a); return a; }
  void swap(__tree& o) { std::swap(__all, o.__all); std::swap(__last, o.__last); }
  bool operator==(const __tree& o) const { if (size() != o.size()) return false; for (int i = 0; i < static_cast<int>(size()); i++) if (!(__all[i]->value == o.__all[i]->value)) return false; return true; }
};
template <typename V, typename K, typename H, bool Many> class __table {
public:
  using value_type = V;
  using key_type = K;
  using size_type = std::size_t;
  using iterator = __walker<V, V>;
  using const_iterator = __walker<V, const V>;
  std::vector<__node<V>*> __rows = std::vector<__node<V>*>(1);
  __node<V>* __first = nullptr;
  __node<V>* __last = nullptr;
  std::size_t __n = 0;
  std::size_t __limit = 0;
  H __h;
  __table() {}
  __table(const __table& o) : __rows(o.__rows.size()), __limit(o.__limit), __h(o.__h) { __copy(o); }
  __table(__table&& o) noexcept : __rows(std::move(o.__rows)), __first(o.__first), __last(o.__last), __n(o.__n), __limit(o.__limit), __h(o.__h) { o.__leave(); }
  __table& operator=(const __table& o) { if (this != &o) { clear(); __rows.assign(o.__rows.size(), nullptr); __limit = o.__limit; __copy(o); } return *this; }
  __table& operator=(__table&& o) noexcept { if (this != &o) { clear(); __rows = std::move(o.__rows); __first = o.__first; __last = o.__last; __n = o.__n; __limit = o.__limit; o.__leave(); } return *this; }
  ~__table() { clear(); }
  void __leave() { __rows.assign(1, nullptr); __first = nullptr; __last = nullptr; __n = 0; __limit = 0; }
  void __copy(const __table& o) { for (__node<V>* n = o.__first; n; n = n->next) { __node<V>* m = new __node<V>(0, n->value); m->code = n->code; m->prev = __last; if (__last) __last->next = m; else __first = m; __last = m; std::size_t b = m->code % __rows.size(); if (!__rows[b]) __rows[b] = m; __n++; } }
  static const K& __key(const V& v) { if constexpr (std::is_same_v<V, K>) return v; else return v.first; }
  std::size_t size() const noexcept { return __n; }
  bool empty() const noexcept { return __n == 0; }
  std::size_t bucket_count() const noexcept { return __rows.size(); }
  double load_factor() const noexcept { return static_cast<double>(__n) / __rows.size(); }
  void clear() noexcept { __node<V>* n = __first; while (n) { __node<V>* next = n->next; delete n; n = next; } for (std::size_t i = 0; i < __rows.size(); i++) __rows[i] = nullptr; __first = nullptr; __last = nullptr; __n = 0; }
  iterator begin() { return iterator(__first, &__last); }
  iterator end() { return iterator(nullptr, &__last); }
  const_iterator begin() const { return const_iterator(__first, const_cast<__node<V>**>(&__last)); }
  const_iterator end() const { return const_iterator(nullptr, const_cast<__node<V>**>(&__last)); }
  void __link(__node<V>* n) {
    std::size_t b = n->code % __rows.size();
    __node<V>* at = __rows[b] ? __rows[b] : __first;
    n->next = at;
    n->prev = at ? at->prev : nullptr;
    if (n->prev) n->prev->next = n; else __first = n;
    if (at) at->prev = n; else __last = n;
    __rows[b] = n;
  }
  void __grow(std::size_t rows) {
    __limit = rows;
    __node<V>* n = __first;
    __rows.assign(rows, nullptr);
    __first = nullptr;
    __last = nullptr;
    while (n) { __node<V>* next = n->next; __link(n); n = next; }
  }
  void reserve(std::size_t n) { if (n > __rows.size()) __grow(std::__prime(n)); }
  __node<V>* __seek(const K& k, std::size_t code) const {
    std::size_t b = code % __rows.size();
    for (__node<V>* n = __rows[b]; n && n->code % __rows.size() == b; n = n->next) if (n->code == code && __key(n->value) == k) return n;
    return nullptr;
  }
  auto __add(__node<V>* n) {
    n->code = __h(__key(n->value));
    __node<V>* old = __seek(__key(n->value), n->code);
    if constexpr (!Many) if (old) { delete n; return pair<iterator, bool>(iterator(old, &__last), false); }
    if (__n + 1 > __limit) {
      std::size_t least = std::max(__n + 1, static_cast<std::size_t>(__limit ? 0 : 11));
      if (least >= __rows.size()) __grow(std::__prime(std::max(least + 1, __rows.size() * 2)));
      else __limit = __rows.size();
      if constexpr (Many) old = __seek(__key(n->value), n->code);
    }
    if constexpr (Many) {
      if (old) { n->prev = old; n->next = old->next; if (old->next) old->next->prev = n; else __last = n; old->next = n; }
      else __link(n);
      __n++;
      return iterator(n, &__last);
    } else {
      __link(n);
      __n++;
      return pair<iterator, bool>(iterator(n, &__last), true);
    }
  }
  auto insert(const V& v) { return __add(new __node<V>(0, v)); }
  auto insert(V&& v) { return __add(new __node<V>(0, std::move(v))); }
  template <typename I> requires (!std::is_convertible_v<I, V>) void insert(I a, I b) { for (; a != b; ++a) insert(*a); }
  void insert(std::initializer_list<V> all) { for (const V& v : all) insert(v); }
  template <typename... A> auto emplace(A&&... a) { return __add(new __node<V>(0, std::forward<A>(a)...)); }
  iterator find(const K& k) { return iterator(__seek(k, __h(k)), &__last); }
  const_iterator find(const K& k) const { return const_iterator(__seek(k, __h(k)), const_cast<__node<V>**>(&__last)); }
  std::size_t count(const K& k) const { std::size_t n = 0; for (__node<V>* at = __seek(k, __h(k)); at && __key(at->value) == k; at = at->next) n++; return n; }
  bool contains(const K& k) const { return __seek(k, __h(k)) != nullptr; }
  void __cut(__node<V>* n) {
    std::size_t b = n->code % __rows.size();
    if (__rows[b] == n) __rows[b] = n->next && n->next->code % __rows.size() == b ? n->next : nullptr;
    if (n->prev) n->prev->next = n->next; else __first = n->next;
    if (n->next) n->next->prev = n->prev; else __last = n->prev;
    __n--;
    delete n;
  }
  std::size_t erase(const K& k) { std::size_t n = 0; std::size_t code = __h(k); for (__node<V>* at = __seek(k, code); at; at = __seek(k, code)) { __cut(at); n++; } return n; }
  iterator erase(iterator it) { if (!it.__at) std::__stop("end"); __node<V>* next = it.__at->next; __cut(it.__at); return iterator(next, &__last); }
  iterator erase(iterator a, iterator b) { while (a != b) a = erase(a); return a; }
  void swap(__table& o) { __table t = std::move(o); o = std::move(*this); *this = std::move(t); }
  bool operator==(const __table& o) const { if (__n != o.__n) return false; for (__node<V>* n = __first; n; n = n->next) { __node<V>* m = o.__seek(__key(n->value), n->code); if (!m || !(m->value == n->value)) return false; } return true; }
};`);

const BASE = { map: (t: string, many: boolean) => `__tree<pair<const K, T>, K, ${t}, ${many}>`, hash: (t: string, many: boolean) => `__table<pair<const K, T>, K, ${t}, ${many}>` };
const mapLike = (name: string, base: string, tag: string, fallback: string, many: boolean) => `
template <typename K, typename T, typename ${tag} = ${fallback}> class ${name} : public ${base} {
public:
  using __up = ${base};
  using value_type = pair<const K, T>;
  using key_type = K;
  using mapped_type = T;
  using iterator = __walker<pair<const K, T>, pair<const K, T>>;
  using const_iterator = __walker<pair<const K, T>, const pair<const K, T>>;
  ${name}() {}
  ${tag === 'L' ? `explicit ${name}(const L& less) : __up(less) {}` : ''}
  ${name}(std::initializer_list<pair<const K, T>> all) { ${tag === 'H' ? 'if (all.size()) this->__grow(std::__prime(all.size()));' : ''} for (const auto& v : all) this->insert(v); }
  template <typename I> requires (!std::is_integral_v<I>) ${name}(I a, I b) { ${tag === 'H' ? 'if (a != b) this->__grow(std::__prime(std::distance(a, b)));' : ''} for (; a != b; ++a) this->insert(*a); }
  ${many ? '' : `
  T& operator[](const K& k) { auto it = this->find(k); if (it != this->end()) return it->second; return this->emplace(k, T{}).first->second; }
  T& at(const K& k) { auto it = this->find(k); if (it == this->end()) throw out_of_range("${tag === 'L' ? 'map::at' : 'unordered_map::at'}"); return it->second; }
  const T& at(const K& k) const { auto it = this->find(k); if (it == this->end()) throw out_of_range("${tag === 'L' ? 'map::at' : 'unordered_map::at'}"); return it->second; }
  template <typename U> auto insert_or_assign(const K& k, U&& x) { auto it = this->find(k); if (it != this->end()) { it->second = std::forward<U>(x); return pair<iterator, bool>(it, false); } return this->emplace(k, std::forward<U>(x)); }
  template <typename... A> auto try_emplace(const K& k, A&&... a) { auto it = this->find(k); if (it != this->end()) return pair<iterator, bool>(it, false); return this->emplace(k, T(std::forward<A>(a)...)); }`}
};`;
const setLike = (name: string, base: string, tag: string, fallback: string) => `
template <typename K, typename ${tag} = ${fallback}> class ${name} : public ${base} {
public:
  using __up = ${base};
  using value_type = K;
  using key_type = K;
  using iterator = __walker<K, K>;
  using const_iterator = __walker<K, const K>;
  ${name}() {}
  ${tag === 'L' ? `explicit ${name}(const L& less) : __up(less) {}` : ''}
  ${name}(std::initializer_list<K> all) { ${tag === 'H' ? 'if (all.size()) this->__grow(std::__prime(all.size()));' : ''} for (const K& v : all) this->insert(v); }
  template <typename I> requires (!std::is_integral_v<I>) ${name}(I a, I b) { ${tag === 'H' ? 'if (a != b) this->__grow(std::__prime(std::distance(a, b)));' : ''} for (; a != b; ++a) this->insert(*a); }
};`;
part('map', mapLike('map', BASE.map('L', false), 'L', 'less<K>', false) + mapLike('multimap', BASE.map('L', true), 'L', 'less<K>', true));
part('set', setLike('set', '__tree<K, K, L, false>', 'L', 'less<K>') + setLike('multiset', '__tree<K, K, L, true>', 'L', 'less<K>'));
part('unordered_map', mapLike('unordered_map', BASE.hash('H', false), 'H', 'hash<K>', false) + mapLike('unordered_multimap', BASE.hash('H', true), 'H', 'hash<K>', true));
part('unordered_set', setLike('unordered_set', '__table<K, K, H, false>', 'H', 'hash<K>') + setLike('unordered_multiset', '__table<K, K, H, true>', 'H', 'hash<K>'));

part('vector|map|set|unordered_map|unordered_set|string|deque|list', `
template <typename C, typename P> requires requires(C c) { c.begin()->second; } std::size_t erase_if(C& c, P p) { std::size_t n = 0; for (auto it = c.begin(); it != c.end();) { if (p(*it)) { it = c.erase(it); n++; } else ++it; } return n; }
template <typename C, typename P> std::size_t erase_if(C& c, P p) { std::size_t n = 0; for (auto it = c.begin(); it != c.end();) { if (p(*it)) { it = c.erase(it); n++; } else ++it; } return n; }
template <typename C, typename U> std::size_t erase(C& c, const U& x) { std::size_t n = 0; for (auto it = c.begin(); it != c.end();) { if (*it == x) { it = c.erase(it); n++; } else ++it; } return n; }
`);

/* ---------- Algorithms ---------- */

part('string_view', `
class string_view {
public:
  using value_type = char;
  using iterator = std::string::const_iterator;
  static constexpr std::size_t npos = std::string::npos;
  const std::string* __p = nullptr;
  std::string __own;
  std::size_t __at = 0;
  std::size_t __n = 0;
  string_view() noexcept {}
  string_view(const std::string& s) : __p(&s), __n(s.size()) {}
  string_view(const char* s) : __own(s) { __n = __own.size(); }
  string_view(const char* s, std::size_t n) : __own(s), __n(n) {}
  const std::string& __all() const { return __p ? *__p : __own; }
  std::string __text() const { return __all().substr(__at, __n); }
  explicit operator std::string() const { return __text(); }
  std::size_t size() const { return __n; }
  std::size_t length() const { return __n; }
  bool empty() const { return __n == 0; }
  iterator begin() const { return __all().begin() + __at; }
  iterator end() const { return __all().begin() + __at + __n; }
  const char& operator[](std::size_t i) const { if (i >= __n) std::__stop("view"); return __all()[__at + i]; }
  const char& at(std::size_t i) const { if (i >= __n) throw out_of_range("basic_string_view::at: __pos (which is " + std::to_string(i) + ") >= this->size() (which is " + std::to_string(__n) + ")"); return __all()[__at + i]; }
  const char& front() const { if (!__n) std::__stop("view"); return __all()[__at]; }
  const char& back() const { if (!__n) std::__stop("view"); return __all()[__at + __n - 1]; }
  void remove_prefix(std::size_t n) { if (n > __n) std::__stop("view"); __at += n; __n -= n; }
  void remove_suffix(std::size_t n) { if (n > __n) std::__stop("view"); __n -= n; }
  string_view substr(std::size_t from = 0, std::size_t n = std::string::npos) const {
    if (from > __n) throw out_of_range("basic_string_view::substr: __pos (which is " + std::to_string(from) + ") > this->size() (which is " + std::to_string(__n) + ")");
    string_view r = *this; r.__at += from; r.__n -= from; if (n < r.__n) r.__n = n; return r;
  }
  std::size_t find(char c, std::size_t from = 0) const { return __text().find(c, from); }
  std::size_t find(string_view s, std::size_t from = 0) const { return __text().find(s.__text(), from); }
  std::size_t rfind(char c) const { return __text().rfind(c); }
  std::size_t rfind(string_view s) const { return __text().rfind(s.__text()); }
  std::size_t find_first_of(string_view s, std::size_t from = 0) const { return __text().find_first_of(s.__text(), from); }
  std::size_t find_first_not_of(string_view s, std::size_t from = 0) const { return __text().find_first_not_of(s.__text(), from); }
  std::size_t find_last_not_of(string_view s) const { return __text().find_last_not_of(s.__text()); }
  bool starts_with(char c) const { return __n && front() == c; }
  bool starts_with(string_view s) const { return s.__n <= __n && substr(0, s.__n).__text() == s.__text(); }
  bool ends_with(char c) const { return __n && back() == c; }
  bool ends_with(string_view s) const { return s.__n <= __n && substr(__n - s.__n).__text() == s.__text(); }
  int compare(string_view o) const { return __text().compare(o.__text()); }
  bool operator==(string_view o) const { return __n == o.__n && __text() == o.__text(); }
  auto operator<=>(string_view o) const { return __text() <=> o.__text(); }
};
inline std::ostream& operator<<(std::ostream& out, const string_view& s) { return out << s.__text(); }
`);

part('span', `
template <typename T> class span {
public:
  using value_type = std::remove_const_t<T>;
  T* __p = nullptr;
  std::size_t __n = 0;
  span() noexcept {}
  span(T* p, std::size_t n) : __p(p), __n(n) {}
  template <typename C> requires (!std::is_integral_v<C> && !std::is_same_v<std::remove_cvref_t<C>, span<T>>) span(C& c) : __n(std::size(c)) { if (__n) __p = &*std::begin(c); }
  T* begin() const { return __p; }
  T* end() const { return __p + __n; }
  T* data() const { return __p; }
  std::size_t size() const { return __n; }
  std::size_t size_bytes() const { return __n * sizeof(T); }
  bool empty() const { return __n == 0; }
  T& operator[](std::size_t i) const { if (i >= __n) std::__stop("view"); return __p[i]; }
  T& front() const { if (!__n) std::__stop("view"); return __p[0]; }
  T& back() const { if (!__n) std::__stop("view"); return __p[__n - 1]; }
  span first(std::size_t n) const { if (n > __n) std::__stop("view"); return span(__p, n); }
  span last(std::size_t n) const { if (n > __n) std::__stop("view"); return span(__p + (__n - n), n); }
  span subspan(std::size_t from, std::size_t n = std::string::npos) const { if (from > __n) std::__stop("view"); return span(__p + from, n < __n - from ? n : __n - from); }
};
template <typename C> span(C& c) -> span<std::remove_reference_t<decltype(*std::begin(c))>>;
`);

part('chrono', `
template <long long N, long long D = 1> struct ratio { static constexpr long long num = N; static constexpr long long den = D; };
using nano = ratio<1, 1000000000>;
using micro = ratio<1, 1000000>;
using milli = ratio<1, 1000>;
using kilo = ratio<1000>;
namespace chrono {
template <typename R, typename P = std::ratio<1>> class duration {
public:
  using rep = R;
  using period = P;
  R __r{};
  duration() {}
  template <typename U> requires (std::is_floating_point_v<R> ? std::is_arithmetic_v<U> : std::is_integral_v<U>) explicit duration(const U& r) : __r(static_cast<R>(r)) {}
  template <typename R2, typename P2> requires (std::is_floating_point_v<R> || (!std::is_floating_point_v<R2> && (P2::num * P::den) % (P2::den * P::num) == 0)) duration(const duration<R2, P2>& o) : __r(static_cast<R>(o.__r) * (P2::num * P::den) / (P2::den * P::num)) {}
  R count() const { return __r; }
  duration operator-() const { return duration(-__r); }
  duration operator+() const { return *this; }
  duration& operator+=(const duration& o) { __r += o.__r; return *this; }
  duration& operator-=(const duration& o) { __r -= o.__r; return *this; }
  duration& operator*=(R n) { __r *= n; return *this; }
  duration& operator/=(R n) { __r /= n; return *this; }
  duration& operator++() { ++__r; return *this; }
  duration operator++(int) { duration old = *this; ++__r; return old; }
  duration& operator--() { --__r; return *this; }
  static duration zero() { return duration(R{}); }
};
using nanoseconds = duration<long long, std::nano>;
using microseconds = duration<long long, std::micro>;
using milliseconds = duration<long long, std::milli>;
using seconds = duration<long long>;
using minutes = duration<long long, std::ratio<60>>;
using hours = duration<long long, std::ratio<3600>>;
using days = duration<long long, std::ratio<86400>>;
using weeks = duration<long long, std::ratio<604800>>;
using __fseconds = duration<double>;
using __fmilliseconds = duration<double, std::milli>;
using __fmicroseconds = duration<double, std::micro>;
using __fminutes = duration<double, std::ratio<60>>;
using __fhours = duration<double, std::ratio<3600>>;
template <typename A, typename B> struct __common { using type = duration<std::conditional_t<(std::is_floating_point_v<typename A::rep> || std::is_floating_point_v<typename B::rep>), double, long long>, std::conditional_t<(A::period::num * B::period::den < B::period::num * A::period::den), typename A::period, typename B::period>>; };
template <typename R1, typename P1, typename R2, typename P2> auto operator+(const duration<R1, P1>& a, const duration<R2, P2>& b) { using C = typename __common<duration<R1, P1>, duration<R2, P2>>::type; return C(C(a).__r + C(b).__r); }
template <typename R1, typename P1, typename R2, typename P2> auto operator-(const duration<R1, P1>& a, const duration<R2, P2>& b) { using C = typename __common<duration<R1, P1>, duration<R2, P2>>::type; return C(C(a).__r - C(b).__r); }
template <typename R1, typename P1, typename R2, typename P2> auto operator%(const duration<R1, P1>& a, const duration<R2, P2>& b) { using C = typename __common<duration<R1, P1>, duration<R2, P2>>::type; return C(C(a).__r % C(b).__r); }
template <typename R1, typename P1, typename R2, typename P2> auto operator/(const duration<R1, P1>& a, const duration<R2, P2>& b) { using C = typename __common<duration<R1, P1>, duration<R2, P2>>::type; return C(a).__r / C(b).__r; }
template <typename R, typename P, typename N> requires std::is_arithmetic_v<N> auto operator*(const duration<R, P>& a, N n) { return duration<decltype(a.__r * n), P>(a.__r * n); }
template <typename R, typename P, typename N> requires std::is_arithmetic_v<N> auto operator*(N n, const duration<R, P>& a) { return duration<decltype(a.__r * n), P>(a.__r * n); }
template <typename R, typename P, typename N> requires std::is_arithmetic_v<N> auto operator/(const duration<R, P>& a, N n) { return duration<decltype(a.__r / n), P>(a.__r / n); }
template <typename R1, typename P1, typename R2, typename P2> bool operator==(const duration<R1, P1>& a, const duration<R2, P2>& b) { using C = typename __common<duration<R1, P1>, duration<R2, P2>>::type; return C(a).__r == C(b).__r; }
template <typename R1, typename P1, typename R2, typename P2> auto operator<=>(const duration<R1, P1>& a, const duration<R2, P2>& b) { using C = typename __common<duration<R1, P1>, duration<R2, P2>>::type; return C(a).__r <=> C(b).__r; }
template <typename To, typename R, typename P> To duration_cast(const duration<R, P>& d) {
  using C = std::conditional_t<(std::is_floating_point_v<typename To::rep> || std::is_floating_point_v<R>), double, long long>;
  return To(static_cast<typename To::rep>(static_cast<C>(d.__r) * (P::num * To::period::den) / (P::den * To::period::num)));
}
template <typename To, typename R, typename P> To floor(const duration<R, P>& d) { To t = duration_cast<To>(d); if (t > d) --t; return t; }
template <typename To, typename R, typename P> To round(const duration<R, P>& d) { To t = floor<To>(d); To u = t; ++u; auto x = d - t; auto y = u - d; return x < y ? t : y < x ? u : t.count() % 2 == 0 ? t : u; }
template <typename Clock, typename D> class time_point {
public:
  using duration = D;
  D __d{};
  time_point() {}
  explicit time_point(const D& d) : __d(d) {}
  template <typename D2> requires (!std::is_same_v<D, D2> && std::is_convertible_v<D2, D>) time_point(const time_point<Clock, D2>& o) : __d(o.__d) {}
  template <typename X> requires requires(const X& x) { x.__days(); } time_point(const X& x) : __d(x.__days().__d) {}
  D time_since_epoch() const { return __d; }
  time_point& operator+=(const D& d) { __d += d; return *this; }
  time_point& operator-=(const D& d) { __d -= d; return *this; }
  time_point& operator++() { ++__d; return *this; }
};
template <typename C, typename D1, typename D2> auto operator-(const time_point<C, D1>& a, const time_point<C, D2>& b) { return a.__d - b.__d; }
template <typename C, typename D, typename R, typename P> auto operator+(const time_point<C, D>& a, const duration<R, P>& b) { return time_point<C, decltype(a.__d + b)>(a.__d + b); }
template <typename C, typename D, typename R, typename P> auto operator-(const time_point<C, D>& a, const duration<R, P>& b) { return time_point<C, decltype(a.__d - b)>(a.__d - b); }
template <typename C, typename D1, typename D2> bool operator==(const time_point<C, D1>& a, const time_point<C, D2>& b) { return a.__d == b.__d; }
template <typename C, typename D1, typename D2> auto operator<=>(const time_point<C, D1>& a, const time_point<C, D2>& b) { return a.__d <=> b.__d; }
template <typename To, typename C, typename D> auto floor(const time_point<C, D>& t) { return time_point<C, To>(floor<To>(t.__d)); }
template <typename To, typename C, typename D> auto time_point_cast(const time_point<C, D>& t) { return time_point<C, To>(duration_cast<To>(t.__d)); }
struct steady_clock { using duration = nanoseconds; using time_point = chrono::time_point<steady_clock, nanoseconds>; static constexpr bool is_steady = true; static time_point now() { return time_point(nanoseconds(std::__now())); } };
struct system_clock { using duration = nanoseconds; using time_point = chrono::time_point<system_clock, nanoseconds>; static constexpr bool is_steady = false; static time_point now() { return time_point(nanoseconds(std::__wall())); } };
using high_resolution_clock = system_clock;
template <typename D> using sys_time = time_point<system_clock, D>;
using sys_days = time_point<system_clock, days>;
using sys_seconds = time_point<system_clock, seconds>;
class year {
public:
  int __v = 0;
  year() {}
  explicit constexpr year(int v) : __v(v) {}
  explicit operator int() const { return __v; }
  bool is_leap() const { return (__v % 4 == 0 && __v % 100 != 0) || __v % 400 == 0; }
  auto operator<=>(const year&) const = default;
};
class month {
public:
  unsigned __v = 0;
  month() {}
  explicit constexpr month(unsigned v) : __v(v) {}
  explicit operator unsigned() const { return __v; }
  auto operator<=>(const month&) const = default;
};
class day {
public:
  unsigned __v = 0;
  day() {}
  explicit constexpr day(unsigned v) : __v(v) {}
  explicit operator unsigned() const { return __v; }
  auto operator<=>(const day&) const = default;
};
class year_month_day {
public:
  chrono::year __y;
  chrono::month __m;
  chrono::day __d;
  year_month_day() {}
  year_month_day(chrono::year y, chrono::month m, chrono::day d) : __y(y), __m(m), __d(d) {}
  year_month_day(const sys_days& at) {
    long long z = at.__d.__r + 719468;
    long long era = (z >= 0 ? z : z - 146096) / 146097;
    long long doe = z - era * 146097;
    long long yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    long long doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    long long mp = (5 * doy + 2) / 153;
    __d = chrono::day(static_cast<unsigned>(doy - (153 * mp + 2) / 5 + 1));
    __m = chrono::month(static_cast<unsigned>(mp < 10 ? mp + 3 : mp - 9));
    __y = chrono::year(static_cast<int>(yoe + era * 400 + (mp >= 10 ? 1 : 0)));
  }
  chrono::year year() const { return __y; }
  chrono::month month() const { return __m; }
  chrono::day day() const { return __d; }
  unsigned __last() const { return __m.__v == 2 ? (__y.is_leap() ? 29u : 28u) : (__m.__v == 4 || __m.__v == 6 || __m.__v == 9 || __m.__v == 11) ? 30u : 31u; }
  bool ok() const { return __m.__v >= 1 && __m.__v <= 12 && __d.__v >= 1 && __d.__v <= __last(); }
  sys_days __days() const {
    long long y = __y.__v - (__m.__v <= 2 ? 1 : 0);
    long long era = (y >= 0 ? y : y - 399) / 400;
    long long yoe = y - era * 400;
    long long m = __m.__v;
    long long doy = (153 * (m > 2 ? m - 3 : m + 9) + 2) / 5 + __d.__v - 1;
    long long doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    return sys_days(days(era * 146097 + doe - 719468));
  }
  auto operator<=>(const year_month_day&) const = default;
};
struct year_month { chrono::year __y; chrono::month __m; };
struct month_day { chrono::month __m; chrono::day __d; };
inline year_month operator/(const year& y, const month& m) { return year_month{y, m}; }
inline year_month operator/(const year& y, int m) { return year_month{y, month(static_cast<unsigned>(m))}; }
inline year_month_day operator/(const year_month& a, const day& d) { return year_month_day(a.__y, a.__m, d); }
inline year_month_day operator/(const year_month& a, int d) { return year_month_day(a.__y, a.__m, day(static_cast<unsigned>(d))); }
inline month_day operator/(const month& m, int d) { return month_day{m, day(static_cast<unsigned>(d))}; }
inline month_day operator/(const month& m, const day& d) { return month_day{m, d}; }
inline month_day operator/(const day& d, const month& m) { return month_day{m, d}; }
inline year_month_day operator/(const month_day& a, int y) { return year_month_day(chrono::year(y), a.__m, a.__d); }
inline year_month_day operator/(const month_day& a, const year& y) { return year_month_day(y, a.__m, a.__d); }
class weekday {
public:
  unsigned __v = 0;
  weekday() {}
  explicit constexpr weekday(unsigned v) : __v(v == 7 ? 0 : v) {}
  weekday(const sys_days& at) : __v(static_cast<unsigned>(((at.__d.__r + 4) % 7 + 7) % 7)) {}
  unsigned c_encoding() const { return __v; }
  unsigned iso_encoding() const { return __v == 0 ? 7u : __v; }
  bool operator==(const weekday&) const = default;
};
${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((x, i) => `inline constexpr weekday ${x}(${i});`).join('\n')}
${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((x, i) => `inline constexpr month ${x}(${i + 1});`).join('\n')}
template <typename P> std::string __unit() {
  if constexpr (P::den == 1) {
    if (P::num == 1) return "s";
    if (P::num == 60) return "min";
    if (P::num == 3600) return "h";
    if (P::num == 86400) return "d";
    return "[" + std::to_string(P::num) + "]s";
  } else {
    if (P::den == 1000) return "ms";
    if (P::den == 1000000) return "us";
    if (P::den == 1000000000) return "ns";
    return "[" + std::to_string(P::num) + "/" + std::to_string(P::den) + "]s";
  }
}
inline std::string __two(unsigned n) { return n < 10 ? "0" + std::to_string(n) : std::to_string(n); }
inline std::string __pick(const std::string& all, unsigned i) { return all.substr(i * 3, 3); }
template <typename R, typename P> std::string __say(const duration<R, P>& d) { std::ostringstream o; o << d.__r; return o.str() + __unit<P>(); }
inline std::string __say(const year& y) { return std::to_string(y.__v); }
inline std::string __say(const month& m) { return __pick("JanFebMarAprMayJunJulAugSepOctNovDec", m.__v - 1); }
inline std::string __say(const day& d) { return __two(d.__v); }
inline std::string __say(const weekday& d) { return __pick("SunMonTueWedThuFriSat", d.__v); }
inline std::string __say(const year_month_day& d) { return std::to_string(d.__y.__v) + "-" + __two(d.__m.__v) + "-" + __two(d.__d.__v) + (d.ok() ? "" : " is not a valid date"); }
template <typename R, typename P> std::ostream& operator<<(std::ostream& o, const duration<R, P>& d) { return o << __say(d); }
inline std::ostream& operator<<(std::ostream& o, const year& d) { return o << __say(d); }
inline std::ostream& operator<<(std::ostream& o, const month& d) { return o << __say(d); }
inline std::ostream& operator<<(std::ostream& o, const day& d) { return o << __say(d); }
inline std::ostream& operator<<(std::ostream& o, const weekday& d) { return o << __say(d); }
inline std::ostream& operator<<(std::ostream& o, const year_month_day& d) { return o << __say(d); }
}
namespace chrono_literals { struct __on {}; }
namespace literals { struct __on {}; namespace chrono_literals { struct __on {}; } namespace string_literals { struct __on {}; } namespace string_view_literals { struct __on {}; } }
`);

part('string|string_view', `
namespace string_literals { struct __on {}; }
namespace string_view_literals { struct __on {}; }
`);

part('ranges|algorithm', `
namespace ranges {
struct less { template <typename A, typename B> bool operator()(const A& a, const B& b) const { return a < b; } };
struct greater { template <typename A, typename B> bool operator()(const A& a, const B& b) const { return b < a; } };
struct equal_to { template <typename A, typename B> bool operator()(const A& a, const B& b) const { return a == b; } };
struct __same { template <typename A> const A& operator()(const A& a) const { return a; } };
template <typename C> class __all {
public:
  using __is_view = int;
  C* __c;
  explicit __all(C& c) : __c(&c) {}
  auto begin() const { return std::begin(*__c); }
  auto end() const { return std::end(*__c); }
  std::size_t size() const { return std::size(*__c); }
  bool empty() const { return std::size(*__c) == 0; }
  auto& operator[](long long i) const { return *(std::begin(*__c) + i); }
};
template <typename C> class __kept {
public:
  using __is_view = int;
  std::shared_ptr<C> __c;
  explicit __kept(C c) : __c(std::make_shared<C>(std::move(c))) {}
  auto begin() const { return __c->begin(); }
  auto end() const { return __c->end(); }
  std::size_t size() const { return __c->size(); }
};
template <typename C> concept __view = requires { typename std::remove_cvref_t<C>::__is_view; };
template <typename C> auto __take(C&& c) {
  if constexpr (__view<C>) return c;
  else if constexpr (std::is_lvalue_reference_v<C>) return __all<std::remove_reference_t<C>>(c);
  else return __kept<std::remove_cvref_t<C>>(std::move(c));
}
template <typename V, typename I> class __base {
public:
  using __is_view = int;
  using iterator = I;
  using value_type = typename I::value_type;
};
template <typename T> class iota_view {
public:
  using __is_view = int;
  using value_type = T;
  struct iterator {
    using value_type = T;
    T __x{};
    bool __last = false;
    T operator*() const { return __x; }
    iterator& operator++() { ++__x; return *this; }
    iterator operator++(int) { iterator old = *this; ++__x; return old; }
    iterator& operator--() { --__x; return *this; }
    bool operator==(const iterator& o) const { return __last == o.__last && __x == o.__x; }
    iterator operator+(long long n) const { return iterator{static_cast<T>(__x + n), __last}; }
    iterator operator-(long long n) const { return iterator{static_cast<T>(__x - n), __last}; }
    long long operator-(const iterator& o) const { return static_cast<long long>(__x) - static_cast<long long>(o.__x); }
  };
  T __a{};
  T __b{};
  bool __endless = false;
  iota_view(T a, T b) : __a(a), __b(b) {}
  explicit iota_view(T a) : __a(a), __endless(true) {}
  iterator begin() const { return iterator{__a, false}; }
  iterator end() const { return iterator{__b, __endless}; }
  std::size_t size() const { return static_cast<std::size_t>(__b - __a); }
  bool empty() const { return !__endless && __a == __b; }
  T operator[](long long i) const { return static_cast<T>(__a + i); }
};
template <typename V, typename F, typename I> class filter_view {
public:
  using __is_view = int;
  V __v;
  F __f;
  filter_view(V v, F f) : __v(v), __f(f) {}
  struct iterator {
    using value_type = typename std::iterator_traits<I>::value_type;
    I __at;
    const filter_view* __on = nullptr;
    void __seek() { I end = __on->__v.end(); while (__at != end && !std::invoke(__on->__f, *__at)) ++__at; }
    decltype(auto) operator*() const { return *__at; }
    auto operator->() const { return &*__at; }
    iterator& operator++() { ++__at; __seek(); return *this; }
    iterator operator++(int) { iterator old = *this; ++*this; return old; }
    iterator& operator--() { do { --__at; } while (!std::invoke(__on->__f, *__at)); return *this; }
    bool operator==(const iterator& o) const { return __at == o.__at; }
  };
  iterator begin() const { iterator i{__v.begin(), this}; i.__seek(); return i; }
  iterator end() const { return iterator{__v.end(), this}; }
  bool empty() const { return begin() == end(); }
  decltype(auto) front() const { return *begin(); }
};
template <typename V, typename F, typename I, typename T> class transform_view {
public:
  using __is_view = int;
  V __v;
  F __f;
  transform_view(V v, F f) : __v(v), __f(f) {}
  struct iterator {
    using value_type = std::remove_cvref_t<T>;
    I __at;
    const transform_view* __on = nullptr;
    decltype(auto) operator*() const { return std::invoke(__on->__f, *__at); }
    iterator& operator++() { ++__at; return *this; }
    iterator operator++(int) { iterator old = *this; ++__at; return old; }
    iterator& operator--() { --__at; return *this; }
    bool operator==(const iterator& o) const { return __at == o.__at; }
    iterator operator+(long long n) const { return iterator{__at + n, __on}; }
    long long operator-(const iterator& o) const { return __at - o.__at; }
  };
  iterator begin() const { return iterator{__v.begin(), this}; }
  iterator end() const { return iterator{__v.end(), this}; }
  std::size_t size() const { return __v.size(); }
  bool empty() const { return begin() == end(); }
  decltype(auto) front() const { return *begin(); }
  decltype(auto) operator[](long long i) const { return *(begin() + i); }
};
template <typename V, typename I> class take_view {
public:
  using __is_view = int;
  V __v;
  long long __n;
  take_view(V v, long long n) : __v(v), __n(n) {}
  struct iterator {
    using value_type = typename std::iterator_traits<I>::value_type;
    I __at;
    long long __left = 0;
    I __stop;
    decltype(auto) operator*() const { return *__at; }
    iterator& operator++() { --__left; if (__left > 0 || !__cheap()) ++__at; return *this; }
    static constexpr bool __cheap() { return requires(I a) { a + 1; }; }
    iterator operator++(int) { iterator old = *this; ++*this; return old; }
    iterator& operator--() { --__at; ++__left; return *this; }
    bool operator==(const iterator& o) const { return __left == o.__left || (__at == __stop && o.__left == 0) || (o.__at == __stop && __left == 0); }
  };
  iterator begin() const { return iterator{__v.begin(), __n, __v.end()}; }
  iterator end() const {
    if constexpr (requires(I a) { a - 1; }) { I b = __v.begin(); I e = __v.end(); if constexpr (requires { __v.size(); }) { long long all = static_cast<long long>(__v.size()); long long k = all < __n && all >= 0 ? all : __n; return iterator{b + k, __n - k, e}; } }
    return iterator{__v.end(), 0, __v.end()};
  }
  std::size_t size() const { std::size_t all = __v.size(); return all < static_cast<std::size_t>(__n) ? all : static_cast<std::size_t>(__n); }
  bool empty() const { return begin() == end(); }
  decltype(auto) front() const { return *begin(); }
};
template <typename V, typename F, typename I> class take_while_view {
public:
  using __is_view = int;
  V __v;
  F __f;
  take_while_view(V v, F f) : __v(v), __f(f) {}
  struct iterator {
    using value_type = typename std::iterator_traits<I>::value_type;
    I __at;
    const take_while_view* __on = nullptr;
    bool __last = false;
    decltype(auto) operator*() const { return *__at; }
    iterator& operator++() { ++__at; return *this; }
    bool __over() const { return __last || __at == __on->__v.end() || !std::invoke(__on->__f, *__at); }
    bool operator==(const iterator& o) const { return o.__last ? __over() : __last ? o.__over() : __at == o.__at; }
  };
  iterator begin() const { return iterator{__v.begin(), this}; }
  iterator end() const { return iterator{__v.end(), this, true}; }
};
template <typename V, typename I> class __some {
public:
  using __is_view = int;
  V __v;
  I __a;
  I __b;
  __some(V v, I a, I b) : __v(v), __a(a), __b(b) {}
  I begin() const { return __a; }
  I end() const { return __b; }
  std::size_t size() const { return static_cast<std::size_t>(std::distance(__a, __b)); }
  bool empty() const { return __a == __b; }
  decltype(auto) front() const { return *__a; }
  decltype(auto) operator[](long long i) const { return *(__a + i); }
};
template <typename V> class drop_view {
public:
  using __is_view = int;
  V __v;
  long long __n;
  drop_view(V v, long long n) : __v(v), __n(n) {}
  auto begin() const { auto at = __v.begin(); auto e = __v.end(); for (long long i = 0; i < __n && at != e; i++) ++at; return at; }
  auto end() const { return __v.end(); }
  std::size_t size() const { long long all = static_cast<long long>(__v.size()); return static_cast<std::size_t>(all < __n ? 0 : all - __n); }
  bool empty() const { return begin() == end(); }
  decltype(auto) front() const { return *begin(); }
  decltype(auto) operator[](long long i) const { return *(begin() + i); }
};
template <typename V, typename F> class drop_while_view {
public:
  using __is_view = int;
  V __v;
  F __f;
  drop_while_view(V v, F f) : __v(v), __f(f) {}
  auto begin() const { auto at = __v.begin(); auto e = __v.end(); while (at != e && std::invoke(__f, *at)) ++at; return at; }
  auto end() const { return __v.end(); }
  bool empty() const { return begin() == end(); }
};
template <typename V, typename I> class reverse_view {
public:
  using __is_view = int;
  V __v;
  explicit reverse_view(V v) : __v(v) {}
  struct iterator {
    using value_type = typename std::iterator_traits<I>::value_type;
    I __at;
    decltype(auto) operator*() const { I t = __at; --t; return *t; }
    iterator& operator++() { --__at; return *this; }
    iterator operator++(int) { iterator old = *this; --__at; return old; }
    iterator& operator--() { ++__at; return *this; }
    bool operator==(const iterator& o) const { return __at == o.__at; }
    iterator operator+(long long n) const { return iterator{__at - n}; }
  };
  iterator begin() const { return iterator{__v.end()}; }
  iterator end() const { return iterator{__v.begin()}; }
  std::size_t size() const { return __v.size(); }
  bool empty() const { return begin() == end(); }
  decltype(auto) front() const { return *begin(); }
};
struct __first { template <typename P> const auto& operator()(const P& p) const { return p.first; } };
struct __second { template <typename P> const auto& operator()(const P& p) const { return p.second; } };
template <typename F> struct __by_filter { F __f; };
template <typename F> struct __by_transform { F __f; };
template <typename F> struct __by_take_while { F __f; };
template <typename F> struct __by_drop_while { F __f; };
struct __by_take { long long __n; };
struct __by_drop { long long __n; };
struct __by_reverse {};
template <typename V, typename F> auto __filter(V v, F f) { return filter_view<V, F, decltype(v.begin())>(v, f); }
template <typename V, typename F> auto __transform(V v, F f) { return transform_view<V, F, decltype(v.begin()), std::remove_cvref_t<decltype(std::invoke(f, *v.begin()))>>(v, f); }
template <typename V, typename F> auto __take_while(V v, F f) { return take_while_view<V, F, decltype(v.begin())>(v, f); }
template <typename V> auto __first_n(V v, long long n) { return take_view<V, decltype(v.begin())>(v, n); }
template <typename V> auto __back(V v) { return reverse_view<V, decltype(v.begin())>(v); }
template <typename R, typename F> auto operator|(R&& r, __by_filter<F> by) { return __filter(__take(std::forward<R>(r)), by.__f); }
template <typename R, typename F> auto operator|(R&& r, __by_transform<F> by) { return __transform(__take(std::forward<R>(r)), by.__f); }
template <typename R, typename F> auto operator|(R&& r, __by_take_while<F> by) { return __take_while(__take(std::forward<R>(r)), by.__f); }
template <typename R, typename F> auto operator|(R&& r, __by_drop_while<F> by) { auto v = __take(std::forward<R>(r)); return drop_while_view<decltype(v), F>(v, by.__f); }
template <typename R> auto operator|(R&& r, __by_take by) { return __first_n(__take(std::forward<R>(r)), by.__n); }
template <typename R> auto operator|(R&& r, __by_drop by) { auto v = __take(std::forward<R>(r)); return drop_view<decltype(v)>(v, by.__n); }
template <typename R> auto operator|(R&& r, __by_reverse) { return __back(__take(std::forward<R>(r))); }
namespace views {
struct __filter_fn { template <typename F> auto operator()(F f) const { return __by_filter<F>{f}; } template <typename R, typename F> auto operator()(R&& r, F f) const { return ranges::__filter(__take(std::forward<R>(r)), f); } };
struct __transform_fn { template <typename F> auto operator()(F f) const { return __by_transform<F>{f}; } template <typename R, typename F> auto operator()(R&& r, F f) const { return ranges::__transform(__take(std::forward<R>(r)), f); } };
struct __take_while_fn { template <typename F> auto operator()(F f) const { return __by_take_while<F>{f}; } };
struct __drop_while_fn { template <typename F> auto operator()(F f) const { return __by_drop_while<F>{f}; } };
struct __take_fn { auto operator()(long long n) const { return __by_take{n}; } template <typename R> auto operator()(R&& r, long long n) const { return std::forward<R>(r) | __by_take{n}; } };
struct __drop_fn { auto operator()(long long n) const { return __by_drop{n}; } template <typename R> auto operator()(R&& r, long long n) const { return std::forward<R>(r) | __by_drop{n}; } };
struct __iota_fn { template <typename T> auto operator()(T a) const { return iota_view<T>(a); } template <typename T, typename U> auto operator()(T a, U b) const { return iota_view<T>(a, static_cast<T>(b)); } };
inline constexpr __filter_fn filter{};
inline constexpr __transform_fn transform{};
inline constexpr __take_while_fn take_while{};
inline constexpr __drop_while_fn drop_while{};
inline constexpr __take_fn take{};
inline constexpr __drop_fn drop{};
inline constexpr __iota_fn iota{};
inline constexpr __by_reverse reverse{};
inline constexpr __by_transform<__first> keys{};
inline constexpr __by_transform<__second> values{};
}
template <typename R, typename C = less, typename P = __same> auto sort(R&& r, C c = {}, P p = {}) { std::sort(std::begin(r), std::end(r), [&](const auto& a, const auto& b) { return std::invoke(c, std::invoke(p, a), std::invoke(p, b)); }); return std::end(r); }
template <typename R, typename C = less, typename P = __same> auto stable_sort(R&& r, C c = {}, P p = {}) { std::stable_sort(std::begin(r), std::end(r), [&](const auto& a, const auto& b) { return std::invoke(c, std::invoke(p, a), std::invoke(p, b)); }); return std::end(r); }
template <typename R, typename C = less, typename P = __same> bool is_sorted(R&& r, C c = {}, P p = {}) { return std::is_sorted(std::begin(r), std::end(r), [&](const auto& a, const auto& b) { return std::invoke(c, std::invoke(p, a), std::invoke(p, b)); }); }
template <typename R, typename C = less, typename P = __same> auto max_element(R&& r, C c = {}, P p = {}) { auto e = std::end(r); auto best = std::begin(r); if (best == e) return best; for (auto i = std::next(best); i != e; ++i) if (std::invoke(c, std::invoke(p, *best), std::invoke(p, *i))) best = i; return best; }
template <typename R, typename C = less, typename P = __same> auto min_element(R&& r, C c = {}, P p = {}) { auto e = std::end(r); auto best = std::begin(r); if (best == e) return best; for (auto i = std::next(best); i != e; ++i) if (std::invoke(c, std::invoke(p, *i), std::invoke(p, *best))) best = i; return best; }
template <typename R, typename C = less, typename P = __same> auto max(R&& r, C c = {}, P p = {}) { auto i = std::begin(r); auto e = std::end(r); auto best = *i; for (++i; i != e; ++i) { auto x = *i; if (std::invoke(c, std::invoke(p, best), std::invoke(p, x))) best = x; } return best; }
template <typename R, typename C = less, typename P = __same> auto min(R&& r, C c = {}, P p = {}) { auto i = std::begin(r); auto e = std::end(r); auto best = *i; for (++i; i != e; ++i) { auto x = *i; if (std::invoke(c, std::invoke(p, x), std::invoke(p, best))) best = x; } return best; }
template <typename R, typename T, typename P = __same> auto find(R&& r, const T& x, P p = {}) { auto i = std::begin(r); auto e = std::end(r); for (; i != e; ++i) if (std::invoke(p, *i) == x) break; return i; }
template <typename R, typename F, typename P = __same> auto find_if(R&& r, F f, P p = {}) { auto i = std::begin(r); auto e = std::end(r); for (; i != e; ++i) if (std::invoke(f, std::invoke(p, *i))) break; return i; }
template <typename R, typename T, typename P = __same> long long count(R&& r, const T& x, P p = {}) { long long n = 0; for (auto&& y : r) if (std::invoke(p, y) == x) n++; return n; }
template <typename R, typename F, typename P = __same> long long count_if(R&& r, F f, P p = {}) { long long n = 0; for (auto&& y : r) if (std::invoke(f, std::invoke(p, y))) n++; return n; }
template <typename R, typename F, typename P = __same> bool all_of(R&& r, F f, P p = {}) { for (auto&& y : r) if (!std::invoke(f, std::invoke(p, y))) return false; return true; }
template <typename R, typename F, typename P = __same> bool any_of(R&& r, F f, P p = {}) { for (auto&& y : r) if (std::invoke(f, std::invoke(p, y))) return true; return false; }
template <typename R, typename F, typename P = __same> bool none_of(R&& r, F f, P p = {}) { for (auto&& y : r) if (std::invoke(f, std::invoke(p, y))) return false; return true; }
template <typename R, typename F> void for_each(R&& r, F f) { for (auto&& y : r) std::invoke(f, y); }
template <typename R, typename O> void copy(R&& r, O o) { for (auto&& y : r) { *o = y; ++o; } }
template <typename R, typename O, typename F> void copy_if(R&& r, O o, F f) { for (auto&& y : r) if (std::invoke(f, y)) { *o = y; ++o; } }
template <typename R, typename O, typename F> void transform(R&& r, O o, F f) { for (auto&& y : r) { *o = std::invoke(f, y); ++o; } }
template <typename R> void reverse(R&& r) { std::reverse(std::begin(r), std::end(r)); }
template <typename R, typename T> void fill(R&& r, const T& x) { for (auto& y : r) y = x; }
template <typename R, typename T, typename U> void replace(R&& r, const T& x, const U& y) { for (auto& z : r) if (z == x) z = y; }
template <typename R, typename S> bool equal(R&& r, S&& s) { return std::equal(std::begin(r), std::end(r), std::begin(s), std::end(s)); }
template <typename R, typename T> bool binary_search(R&& r, const T& x) { return std::binary_search(std::begin(r), std::end(r), x); }
template <typename R, typename T> auto lower_bound(R&& r, const T& x) { return std::lower_bound(std::begin(r), std::end(r), x); }
template <typename R> long long distance(R&& r) { long long n = 0; auto e = std::end(r); for (auto i = std::begin(r); i != e; ++i) n++; return n; }
}
`);

part('bit', `
template <typename T> constexpr int popcount(T x) { int n = 0; while (x) { n += static_cast<int>(x & 1); x >>= 1; } return n; }
template <typename T> constexpr bool has_single_bit(T x) { return x != 0 && (x & (x - 1)) == 0; }
template <typename T> constexpr int bit_width(T x) { int n = 0; while (x) { n++; x >>= 1; } return n; }
template <typename T> constexpr T bit_ceil(T x) { T n = 1; while (n < x) n <<= 1; return n; }
template <typename T> constexpr T bit_floor(T x) { if (!x) return 0; T n = 1; while (x >>= 1) n <<= 1; return n; }
template <typename T> constexpr int countl_zero(T x) { return static_cast<int>(sizeof(T) * 8) - std::bit_width(x); }
template <typename T> constexpr int countr_zero(T x) { if (!x) return sizeof(T) * 8; int n = 0; while (!(x & 1)) { n++; x >>= 1; } return n; }
`);

part('thread', `
namespace this_thread {
template <typename R, typename P> void sleep_for(const chrono::duration<R, P>& d) { std::__nap(chrono::duration_cast<chrono::nanoseconds>(d).count()); }
inline void yield() {}
}
class thread {
public:
  bool __on = false;
  long long __end = 0;
  thread() noexcept {}
  template <typename F, typename... A> requires (!std::is_same_v<std::remove_cvref_t<F>, thread>) explicit thread(F&& f, A&&... a) : __on(true) {
    long long before = std::__clock(-1);
    try { std::invoke(std::forward<F>(f), std::forward<A>(a)...); } catch (...) { std::__stop("escaped"); }
    __end = std::__clock(before);
  }
  thread(const thread&) = delete;
  thread& operator=(const thread&) = delete;
  thread(thread&& o) noexcept : __on(o.__on), __end(o.__end) { o.__on = false; }
  thread& operator=(thread&& o) noexcept { if (__on) std::__stop("joinable"); __on = o.__on; __end = o.__end; o.__on = false; return *this; }
  ~thread() { if (__on) std::__stop("joinable"); }
  bool joinable() const { return __on; }
  void join() { if (!__on) std::__stop("joined"); __on = false; std::__wake(__end); }
  void detach() { if (!__on) std::__stop("joined"); __on = false; }
  static unsigned hardware_concurrency() { return 8; }
};
class jthread {
public:
  thread __t;
  jthread() noexcept {}
  template <typename F, typename... A> requires (!std::is_same_v<std::remove_cvref_t<F>, jthread>) explicit jthread(F&& f, A&&... a) : __t(std::forward<F>(f), std::forward<A>(a)...) {}
  jthread(jthread&& o) noexcept : __t(std::move(o.__t)) {}
  jthread& operator=(jthread&& o) noexcept { if (__t.joinable()) __t.join(); __t = std::move(o.__t); return *this; }
  ~jthread() { if (__t.joinable()) __t.join(); }
  bool joinable() const { return __t.joinable(); }
  void join() { __t.join(); }
};
`);

part('mutex', `
class mutex {
public:
  bool __held = false;
  mutex() {}
  mutex(const mutex&) = delete;
  mutex& operator=(const mutex&) = delete;
  void lock() { if (__held) std::__stop("locked"); __held = true; }
  bool try_lock() { if (__held) return false; __held = true; return true; }
  void unlock() { if (!__held) std::__stop("unlocked"); __held = false; }
};
class recursive_mutex {
public:
  int __held = 0;
  recursive_mutex() {}
  recursive_mutex(const recursive_mutex&) = delete;
  void lock() { __held++; }
  bool try_lock() { __held++; return true; }
  void unlock() { if (!__held) std::__stop("unlocked"); __held--; }
};
template <typename M> class lock_guard {
public:
  M& __m;
  explicit lock_guard(M& m) : __m(m) { __m.lock(); }
  lock_guard(const lock_guard&) = delete;
  ~lock_guard() { __m.unlock(); }
};
template <typename M> lock_guard(M& m) -> lock_guard<M>;
template <typename... M> class scoped_lock {
public:
  std::vector<std::function<void()>> __off;
  explicit scoped_lock(M&... m) { (__take(m), ...); }
  template <typename X> void __take(X& x) { x.lock(); __off.push_back([&x] { x.unlock(); }); }
  scoped_lock(const scoped_lock&) = delete;
  ~scoped_lock() { for (auto& f : __off) f(); }
};
template <typename... M> scoped_lock(M&... m) -> scoped_lock<M...>;
template <typename M> class unique_lock {
public:
  M* __m = nullptr;
  bool __on = false;
  unique_lock() noexcept {}
  explicit unique_lock(M& m) : __m(&m), __on(true) { m.lock(); }
  unique_lock(const unique_lock&) = delete;
  unique_lock(unique_lock&& o) noexcept : __m(o.__m), __on(o.__on) { o.__m = nullptr; o.__on = false; }
  ~unique_lock() { if (__on) __m->unlock(); }
  void lock() { __m->lock(); __on = true; }
  void unlock() { __m->unlock(); __on = false; }
  bool owns_lock() const { return __on; }
  explicit operator bool() const { return __on; }
};
template <typename M> unique_lock(M& m) -> unique_lock<M>;
`);

part('condition_variable', `
class condition_variable {
public:
  condition_variable() {}
  condition_variable(const condition_variable&) = delete;
  void notify_one() noexcept {}
  void notify_all() noexcept {}
  template <typename L, typename P> void wait(L& lock, P ready) { if (!lock.owns_lock()) std::__stop("unlocked"); if (!ready()) std::__stop("asleep"); }
};
`);

part('atomic', `
template <typename T> class atomic {
public:
  using value_type = T;
  T __v{};
  atomic() noexcept {}
  atomic(T v) noexcept : __v(v) {}
  atomic(const atomic&) = delete;
  atomic& operator=(const atomic&) = delete;
  T operator=(T v) noexcept { __v = v; return v; }
  operator T() const noexcept { return __v; }
  T load() const noexcept { return __v; }
  void store(T v) noexcept { __v = v; }
  T exchange(T v) noexcept { T old = __v; __v = v; return old; }
  bool compare_exchange_strong(T& expected, T wanted) noexcept { if (__v == expected) { __v = wanted; return true; } expected = __v; return false; }
  bool compare_exchange_weak(T& expected, T wanted) noexcept { return compare_exchange_strong(expected, wanted); }
  T fetch_add(T n) noexcept { T old = __v; __v += n; return old; }
  T fetch_sub(T n) noexcept { T old = __v; __v -= n; return old; }
  T operator++() noexcept { return ++__v; }
  T operator++(int) noexcept { return __v++; }
  T operator--() noexcept { return --__v; }
  T operator--(int) noexcept { return __v--; }
  T operator+=(T n) noexcept { return __v += n; }
  T operator-=(T n) noexcept { return __v -= n; }
  bool is_lock_free() const noexcept { return true; }
};
using atomic_int = atomic<int>;
using atomic_bool = atomic<bool>;
`);

part('future', `
enum class launch { async = 1, deferred = 2 };
template <typename T> struct __later { std::vector<T> v; bool done = false; long long error = -1; long long end = 0; };
template <typename T> class future {
public:
  using __box = std::conditional_t<std::is_void_v<T>, char, T>;
  std::shared_ptr<__later<__box>> __s;
  future() noexcept {}
  explicit future(std::shared_ptr<__later<__box>> s) : __s(s) {}
  future(const future&) = delete;
  future(future&& o) noexcept : __s(std::move(o.__s)) {}
  future& operator=(future&& o) noexcept { __s = std::move(o.__s); return *this; }
  bool valid() const { return __s != nullptr; }
  void wait() const { if (!__s) std::__stop("taken"); if (!__s->done) std::__stop("never"); std::__wake(__s->end); }
  T get() {
    wait();
    std::shared_ptr<__later<__box>> s = std::move(__s);
    if (s->error >= 0) std::__again(s->error);
    if constexpr (!std::is_void_v<T>) return std::move(s->v[0]);
  }
};
template <typename T> class promise {
public:
  using __box = std::conditional_t<std::is_void_v<T>, char, T>;
  std::shared_ptr<__later<__box>> __s = std::make_shared<__later<__box>>();
  promise() {}
  promise(const promise&) = delete;
  promise(promise&& o) noexcept : __s(std::move(o.__s)) {}
  future<T> get_future() { return future<T>(__s); }
  template <typename... V> void set_value(V... v) { if (__s->done) std::__stop("twice"); if constexpr (sizeof...(V) > 0) (__s->v.push_back(v), ...); __s->done = true; __s->end = std::__clock(-1); }
};
template <typename F, typename... A> auto __start(F&& f, A&&... a) {
  using T = std::remove_cvref_t<decltype(std::invoke(std::forward<F>(f), std::forward<A>(a)...))>;
  using B = std::conditional_t<std::is_void_v<T>, char, T>;
  std::shared_ptr<__later<B>> s = std::make_shared<__later<B>>();
  long long before = std::__clock(-1);
  try {
    if constexpr (std::is_void_v<T>) std::invoke(std::forward<F>(f), std::forward<A>(a)...);
    else s->v.push_back(std::invoke(std::forward<F>(f), std::forward<A>(a)...));
  } catch (...) { s->error = std::__caught(); }
  s->end = std::__clock(before);
  s->done = true;
  return future<T>(s);
}
template <typename F, typename... A> requires (!std::is_same_v<std::remove_cvref_t<F>, launch>) auto async(F&& f, A&&... a) { return std::__start(std::forward<F>(f), std::forward<A>(a)...); }
template <typename F, typename... A> auto async(launch, F&& f, A&&... a) { return std::__start(std::forward<F>(f), std::forward<A>(a)...); }
`);

part('algorithm', `
template <typename I, typename T> I find(I a, I b, const T& x) { for (; a != b; ++a) if (*a == x) break; return a; }
template <typename I, typename P> I find_if(I a, I b, P p) { for (; a != b; ++a) if (p(*a)) break; return a; }
template <typename I, typename P> I find_if_not(I a, I b, P p) { for (; a != b; ++a) if (!p(*a)) break; return a; }
template <typename I, typename T> long long count(I a, I b, const T& x) { long long n = 0; for (; a != b; ++a) if (*a == x) n++; return n; }
template <typename I, typename P> long long count_if(I a, I b, P p) { long long n = 0; for (; a != b; ++a) if (p(*a)) n++; return n; }
template <typename I, typename P> bool all_of(I a, I b, P p) { for (; a != b; ++a) if (!p(*a)) return false; return true; }
template <typename I, typename P> bool any_of(I a, I b, P p) { for (; a != b; ++a) if (p(*a)) return true; return false; }
template <typename I, typename P> bool none_of(I a, I b, P p) { for (; a != b; ++a) if (p(*a)) return false; return true; }
template <typename I, typename F> F for_each(I a, I b, F f) { for (; a != b; ++a) f(*a); return f; }
template <typename I, typename O> O copy(I a, I b, O o) { for (; a != b; ++a) { *o = *a; ++o; } return o; }
template <typename I, typename O> O copy_n(I a, long long n, O o) { for (; n > 0; n--) { *o = *a; ++o; ++a; } return o; }
template <typename I, typename O, typename P> O copy_if(I a, I b, O o, P p) { for (; a != b; ++a) if (p(*a)) { *o = *a; ++o; } return o; }
template <typename I, typename O> O copy_backward(I a, I b, O o) { while (a != b) { --b; --o; *o = *b; } return o; }
template <typename I, typename O, typename F> O transform(I a, I b, O o, F f) { for (; a != b; ++a) { *o = f(*a); ++o; } return o; }
template <typename I, typename J, typename O, typename F> O transform(I a, I b, J c, O o, F f) { for (; a != b; ++a) { *o = f(*a, *c); ++o; ++c; } return o; }
template <typename I, typename T> I remove(I a, I b, const T& x) { I o = a; for (; a != b; ++a) if (!(*a == x)) { if (o != a) *o = std::move(*a); ++o; } return o; }
template <typename I, typename P> I remove_if(I a, I b, P p) { I o = a; for (; a != b; ++a) if (!p(*a)) { if (o != a) *o = std::move(*a); ++o; } return o; }
template <typename I, typename T> void replace(I a, I b, const T& x, const T& y) { for (; a != b; ++a) if (*a == x) *a = y; }
template <typename I, typename P, typename T> void replace_if(I a, I b, P p, const T& y) { for (; a != b; ++a) if (p(*a)) *a = y; }
template <typename I> I unique(I a, I b) { if (a == b) return b; I o = a; for (++a; a != b; ++a) if (!(*o == *a)) { ++o; if (o != a) *o = std::move(*a); } return ++o; }
template <typename I, typename P> I unique(I a, I b, P p) { if (a == b) return b; I o = a; for (++a; a != b; ++a) if (!p(*o, *a)) { ++o; if (o != a) *o = std::move(*a); } return ++o; }
template <typename I> void iter_swap(I a, I b) { std::swap(*a, *b); }
template <typename I> void reverse(I a, I b) { while (a != b) { --b; if (a == b) break; std::swap(*a, *b); ++a; } }
template <typename I> I rotate(I a, I m, I b) { long long left = std::distance(m, b); long long n = std::distance(a, m); I end = a; for (long long i = 0; i < n; i++) { auto x = std::move(*a); I at = a; I next = a; ++next; while (next != b) { *at = std::move(*next); at = next; ++next; } *at = std::move(x); } for (long long i = 0; i < left; i++) ++end; return end; }
template <typename I, typename T> void fill(I a, I b, const T& x) { for (; a != b; ++a) *a = x; }
template <typename I, typename T> I fill_n(I a, long long n, const T& x) { for (; n > 0; n--) { *a = x; ++a; } return a; }
template <typename I, typename F> void generate(I a, I b, F f) { for (; a != b; ++a) *a = f(); }
template <typename I, typename F> I generate_n(I a, long long n, F f) { for (; n > 0; n--) { *a = f(); ++a; } return a; }
template <typename I> I max_element(I a, I b) { I best = a; if (a == b) return b; for (++a; a != b; ++a) if (*best < *a) best = a; return best; }
template <typename I, typename P> I max_element(I a, I b, P p) { I best = a; if (a == b) return b; for (++a; a != b; ++a) if (p(*best, *a)) best = a; return best; }
template <typename I> I min_element(I a, I b) { I best = a; if (a == b) return b; for (++a; a != b; ++a) if (*a < *best) best = a; return best; }
template <typename I, typename P> I min_element(I a, I b, P p) { I best = a; if (a == b) return b; for (++a; a != b; ++a) if (p(*a, *best)) best = a; return best; }
template <typename I> pair<I, I> minmax_element(I a, I b) { I low = a, high = a; if (a == b) return pair<I, I>(b, b); for (++a; a != b; ++a) { if (*a < *low) low = a; if (!(*a < *high)) high = a; } return pair<I, I>(low, high); }
template <typename T> pair<T, T> minmax(const T& a, const T& b) { return b < a ? pair<T, T>(b, a) : pair<T, T>(a, b); }
template <typename T> T max(std::initializer_list<T> all) { return *std::max_element(all.begin(), all.end()); }
template <typename T> T min(std::initializer_list<T> all) { return *std::min_element(all.begin(), all.end()); }
template <typename T> const T& max(const T& a, const T& b) { return a < b ? b : a; }
template <typename T> const T& min(const T& a, const T& b) { return b < a ? b : a; }
template <typename T, typename P> const T& max(const T& a, const T& b, P p) { return p(a, b) ? b : a; }
template <typename T, typename P> const T& min(const T& a, const T& b, P p) { return p(b, a) ? b : a; }
template <typename T> const T& clamp(const T& x, const T& low, const T& high) { return x < low ? low : high < x ? high : x; }
template <typename I, typename T> I lower_bound(I a, I b, const T& x) { long long n = std::distance(a, b); while (n > 0) { long long half = n / 2; I m = std::next(a, half); if (*m < x) { a = ++m; n -= half + 1; } else n = half; } return a; }
template <typename I, typename T, typename P> I lower_bound(I a, I b, const T& x, P p) { long long n = std::distance(a, b); while (n > 0) { long long half = n / 2; I m = std::next(a, half); if (p(*m, x)) { a = ++m; n -= half + 1; } else n = half; } return a; }
template <typename I, typename T> I upper_bound(I a, I b, const T& x) { long long n = std::distance(a, b); while (n > 0) { long long half = n / 2; I m = std::next(a, half); if (!(x < *m)) { a = ++m; n -= half + 1; } else n = half; } return a; }
template <typename I, typename T, typename P> I upper_bound(I a, I b, const T& x, P p) { long long n = std::distance(a, b); while (n > 0) { long long half = n / 2; I m = std::next(a, half); if (!p(x, *m)) { a = ++m; n -= half + 1; } else n = half; } return a; }
template <typename I, typename T> bool binary_search(I a, I b, const T& x) { I at = std::lower_bound(a, b, x); return at != b && !(x < *at); }
template <typename I, typename T, typename P> bool binary_search(I a, I b, const T& x, P p) { I at = std::lower_bound(a, b, x, p); return at != b && !p(x, *at); }
template <typename I, typename T> pair<I, I> equal_range(I a, I b, const T& x) { return pair<I, I>(std::lower_bound(a, b, x), std::upper_bound(a, b, x)); }
template <typename I> bool is_sorted(I a, I b) { if (a == b) return true; I next = a; for (++next; next != b; ++next) { if (*next < *a) return false; a = next; } return true; }
template <typename I, typename P> bool is_sorted(I a, I b, P p) { if (a == b) return true; I next = a; for (++next; next != b; ++next) { if (p(*next, *a)) return false; a = next; } return true; }
template <typename I, typename J> bool equal(I a, I b, J c) { for (; a != b; ++a) { if (!(*a == *c)) return false; ++c; } return true; }
template <typename I, typename J> requires (!std::is_integral_v<J>) bool equal(I a, I b, J c, J d) { for (; a != b && c != d; ++a) { if (!(*a == *c)) return false; ++c; } return a == b && c == d; }
template <typename I> I adjacent_find(I a, I b) { if (a == b) return b; I next = a; for (++next; next != b; ++next) { if (*a == *next) return a; a = next; } return b; }
template <typename I, typename P> I partition(I a, I b, P p) { while (true) { while (true) { if (a == b) return a; if (p(*a)) ++a; else break; } --b; while (true) { if (a == b) return a; if (!p(*b)) --b; else break; } std::swap(*a, *b); ++a; } }
template <typename I> void sort(I a, I b) { std::vector<typename I::value_type> v; for (I i = a; i != b; ++i) v.push_back(*i); std::sort(v.begin(), v.end()); for (auto& x : v) { *a = x; ++a; } }
template <typename I, typename P> void sort(I a, I b, P p) { std::vector<typename I::value_type> v; for (I i = a; i != b; ++i) v.push_back(*i); std::sort(v.begin(), v.end(), p); for (auto& x : v) { *a = x; ++a; } }
template <typename I> void stable_sort(I a, I b) { std::sort(a, b); }
template <typename I, typename P> void stable_sort(I a, I b, P p) { std::sort(a, b, p); }
template <typename I, typename P> void partial_sort(I a, I, I b, P p) { std::sort(a, b, p); }
template <typename I> void partial_sort(I a, I, I b) { std::sort(a, b); }
template <typename I> void nth_element(I a, I, I b) { std::sort(a, b); }
template <typename I, typename J, typename O> O merge(I a, I b, J c, J d, O o) { while (a != b && c != d) { if (*c < *a) { *o = *c; ++c; } else { *o = *a; ++a; } ++o; } for (; a != b; ++a) { *o = *a; ++o; } for (; c != d; ++c) { *o = *c; ++o; } return o; }
template <typename I, typename J, typename O> O set_intersection(I a, I b, J c, J d, O o) { while (a != b && c != d) { if (*a < *c) ++a; else if (*c < *a) ++c; else { *o = *a; ++o; ++a; ++c; } } return o; }
template <typename I, typename J, typename O> O set_union(I a, I b, J c, J d, O o) { while (a != b && c != d) { if (*a < *c) { *o = *a; ++a; } else if (*c < *a) { *o = *c; ++c; } else { *o = *a; ++a; ++c; } ++o; } for (; a != b; ++a) { *o = *a; ++o; } for (; c != d; ++c) { *o = *c; ++o; } return o; }
template <typename I, typename J, typename O> O set_difference(I a, I b, J c, J d, O o) { while (a != b) { if (c == d || *a < *c) { *o = *a; ++o; ++a; } else if (*c < *a) ++c; else { ++a; ++c; } } return o; }
template <typename I, typename J> bool includes(I a, I b, J c, J d) { while (c != d) { if (a == b || *c < *a) return false; if (!(*a < *c)) ++c; ++a; } return true; }
template <typename I> bool next_permutation(I a, I b) { if (a == b) return false; I i = b; --i; if (a == i) return false; while (true) { I ii = i; --i; if (*i < *ii) { I j = b; --j; while (!(*i < *j)) --j; std::swap(*i, *j); std::reverse(ii, b); return true; } if (i == a) { std::reverse(a, b); return false; } } }
template <typename I> bool prev_permutation(I a, I b) { if (a == b) return false; I i = b; --i; if (a == i) return false; while (true) { I ii = i; --i; if (*ii < *i) { I j = b; --j; while (!(*j < *i)) --j; std::swap(*i, *j); std::reverse(ii, b); return true; } if (i == a) { std::reverse(a, b); return false; } } }
template <typename I, typename J> I search(I a, I b, J c, J d) { for (; a != b; ++a) { I x = a; J y = c; while (y != d && x != b && *x == *y) { ++x; ++y; } if (y == d) return a; } return b; }
`);
part('utility|algorithm|vector|string|map|set|memory|iostream', `
template <typename T> void swap(T& a, T& b) { T t = std::move(a); a = std::move(b); b = std::move(t); }
template <typename T, typename U> T exchange(T& x, U&& next) { T old = std::move(x); x = std::forward<U>(next); return old; }
`);
part('numeric', `
template <typename I, typename T> T accumulate(I a, I b, T sum) { for (; a != b; ++a) sum = std::move(sum) + *a; return sum; }
template <typename I, typename T, typename F> T accumulate(I a, I b, T sum, F f) { for (; a != b; ++a) sum = f(std::move(sum), *a); return sum; }
template <typename I> auto reduce(I a, I b) { auto sum = *a; ++a; for (; a != b; ++a) sum = sum + *a; return sum; }
template <typename I, typename T> T reduce(I a, I b, T sum) { for (; a != b; ++a) sum = sum + *a; return sum; }
template <typename I, typename J, typename T> T inner_product(I a, I b, J c, T sum) { for (; a != b; ++a) { sum = sum + *a * *c; ++c; } return sum; }
template <typename I, typename O> O partial_sum(I a, I b, O o) { if (a == b) return o; auto sum = *a; *o = sum; ++o; for (++a; a != b; ++a) { sum = sum + *a; *o = sum; ++o; } return o; }
template <typename I, typename T> void iota(I a, I b, T x) { for (; a != b; ++a) { *a = x; ++x; } }
template <typename T, typename U> auto gcd(T a, U b) { auto x = a < 0 ? -a : a; auto y = b < 0 ? -b : b; while (y) { auto t = x % y; x = y; y = t; } return x; }
template <typename T, typename U> auto lcm(T a, U b) { return a && b ? a / std::gcd(a, b) * b : 0; }
template <typename T> T midpoint(T a, T b) { return a + (b - a) / 2; }
`);

export interface Library {
  program: Program;
  /** Which header each line belongs to. */
  headerOf(line: number): string;
  /** The same by full name: `std::map` lives in `map`. */
  headers: Map<string, string>;
}

const starts: { line: number; header: string }[] = [];
const write = () => {
  let source = 'namespace std {\n';
  let line = 2;
  for (const [header, code] of PARTS) {
    starts.push({ line, header });
    const text = `${code.trim()}\n`;
    source += text;
    line += text.split('\n').length - 1;
  }
  return `${source}}\n`;
};
const source = write();
/** The same line, for messages about the library itself. */
export const inLibrary = (line: number) => source.split('\n')[line - LIBRARY_LINE - 1];

let made: Library | undefined;
/** Reads the library once. Every run starts from this. */
export function library(): Library {
  if (made) return made;
  const [unit] = preprocess(source);
  const program = parse(source, { ...unit, tokens: unit.tokens.map((tok) => ({ ...tok, line: tok.line + LIBRARY_LINE })) }, undefined, true);
  const headerOf = (at: number) => [...starts].reverse().find((x) => x.line <= at - LIBRARY_LINE)?.header ?? '';
  const headers = new Map<string, string>();
  headers.set('std::nullopt', 'optional');
  for (const item of program.items) for (const name of namesOf(item)) if (!headers.has(name)) headers.set(name, headerOf(item.line));
  for (const [name, type] of program.known.types) if (type.means && !headers.has(name) && /^std::[a-z_]+$/.test(name)) headers.set(name, 'type_traits');
  made = { program, headerOf, headers };
  return made;
}

const namesOf = (item: Program['items'][number]): string[] => {
  const x = item as { name?: string; vars?: { name: string }[] };
  return [...(x.name ? [x.name] : []), ...(x.vars ?? []).map((v) => v.name)].map((n) => (n.startsWith('std::') ? n : `std::${n}`));
};

let words: RegExp | undefined;
/** Most small programs need none of this, so they do not have to wait for it. */
export function usesLibrary(source: string): boolean {
  if (!words) {
    const names = [...library().headers.keys()].map((x) => x.slice(5)).filter((x) => !BUILT_IN.includes(x));
    // Without `std::`, everyday words like `next` are more often the learner's own.
    const rare = names.filter((x) => !EVERYDAY.includes(x));
    words = new RegExp(`\\bstd::(?:${names.join('|')})\\b|\\b(?:${rare.join('|')}|struct|class|template|catch|concept|chrono|c?r(?:begin|end))\\b|<=>|\\]\\s*[({]|\\bnamespace\\s+\\w+\\s*=|using namespace std[^]*\\b(?:${names.join('|')})\\b`);
  }
  return words.test(source);
}
const BUILT_IN = ['swap', 'max', 'min', 'find', 'count', 'reverse'];
const EVERYDAY = ['next', 'prev', 'less', 'greater', 'plus', 'minus', 'empty', 'size', 'copy', 'remove', 'replace', 'fill', 'search', 'equal', 'merge', 'rotate', 'unique', 'erase', 'list', 'stack', 'queue', 'map', 'set', 'pair', 'hash', 'distance', 'advance', 'exchange', 'partition', 'generate', 'reduce', 'transform', 'gcd', 'lcm', 'clamp', 'includes', 'exception', 'integral', 'predicate', 'movable', 'copyable', 'negate', 'modulus', 'divides', 'tie', 'invoke', 'midpoint', 'iota', 'optional'];
