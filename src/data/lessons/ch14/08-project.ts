import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const join = (...x: string[]) => x.join('\n\n');
const DATA = `  T* data_ = nullptr;
  int size_ = 0;
  int room_ = 0;`;
const LIST = (pub: string[], priv: string[] = []) => `template <typename T>\nclass List {\n public:\n${pub.join('\n')}\n\n private:\n${[...priv, DATA].join('\n\n')}\n};`;
const INT_LIST = cpp`class List {
 public:
  List() = default;
  ~List() { delete[] data_; }
  List(const List&) = delete;
  List& operator=(const List&) = delete;

  int size() const { return size_; }
  int& operator[](int i) { return data_[i]; }
  const int& operator[](int i) const { return data_[i]; }
  void push(int x) {
    if (size_ == room_) grow();
    data_[size_++] = x;
  }

 private:
  void grow() {
    int room = room_ == 0 ? 2 : room_ * 2;
    int* bigger = new int[room]{};
    for (int i = 0; i < size_; i++) bigger[i] = data_[i];
    delete[] data_;
    data_ = bigger;
    room_ = room;
  }

  int* data_ = nullptr;
  int size_ = 0;
  int room_ = 0;
};`;
const BASE = `  List() = default;
  ~List() { delete[] data_; }`;
const NO_COPY = `  List(const List&) = delete;
  List& operator=(const List&) = delete;`;
const COPY = `  List(std::initializer_list<T> items) {
    for (const T& x : items) push(x);
  }
  List(const List& other) {
    for (const T& x : other) push(x);
  }
  List(List&& other) noexcept { swap(other); }
  List& operator=(List other) noexcept {
    swap(other);
    return *this;
  }
  void swap(List& other) noexcept {
    std::swap(data_, other.data_);
    std::swap(size_, other.size_);
    std::swap(room_, other.room_);
  }`;
const COPY_START = `  // List(std::initializer_list<T> items)
  // List(const List& other)
  // List(List&& other) noexcept
  // List& operator=(List other) noexcept`;
const BEGIN = `
  T* begin() { return data_; }
  T* end() { return data_ + size_; }
  const T* begin() const { return data_; }
  const T* end() const { return data_ + size_; }`;
const USE = `
  int size() const { return size_; }
  T& operator[](int i) { return data_[i]; }
  const T& operator[](int i) const { return data_[i]; }
  void push(T x) {
    if (size_ == room_) grow();
    data_[size_++] = std::move(x);
  }`;
const POP = `  T pop() {
    if (size_ == 0) throw std::out_of_range("the list is empty");
    return std::move(data_[--size_]);
  }`;
const POP_START = `  T pop() {
    return data_[0];
  }`;
const GROW = `  void grow() {
    int room = room_ == 0 ? 2 : room_ * 2;
    T* bigger = new T[room]{};
    for (int i = 0; i < size_; i++) bigger[i] = std::move(data_[i]);
    delete[] data_;
    data_ = bigger;
    room_ = room;
  }`;
const V1 = LIST([BASE, NO_COPY, USE], [GROW]);
const V2S = LIST([BASE, COPY_START, BEGIN, USE], [GROW]);
const V2 = LIST([BASE, COPY, BEGIN, USE], [GROW]);
const V3S = LIST([BASE, COPY, BEGIN, USE, POP_START], [GROW]);
const V3 = LIST([BASE, COPY, BEGIN, USE, POP], [GROW]);
const M1 = cpp`List<std::string> names;
names.push("Mona");
names.push("Ali");
names.push("Sara");
List<double> prices;
prices.push(2.5);

std::cout << names.size() << names[2] << " " << prices[0];`;
const M2 = cpp`List<std::string> a{"x", "y"};
List<std::string> b = a;
b[0] = "changed";
b.push("z");
List<std::string> c = std::move(b);
a = c;

for (const std::string& s : a) std::cout << s << " ";
std::cout << b.size();`;
const STACK = cpp`template <typename T, typename Items = List<T>>
class Stack {
 public:
  void push(T x) { items.push(std::move(x)); }
  T pop() { return items.pop(); }
  const T& top() const {
    if (empty()) throw std::out_of_range("the stack is empty");
    return items[items.size() - 1];
  }
  bool empty() const { return items.size() == 0; }

 private:
  Items items;
};`;
const M3 = cpp`Stack<std::string> undo;
undo.push("type");
undo.push("paste");
std::cout << undo.top() << " ";
while (!undo.empty()) std::cout << undo.pop() << " ";
try {
  undo.pop();
} catch (const std::out_of_range& e) {
  std::cout << "| " << e.what();
}`;
const FOLD = cpp`template <typename L>
concept Listing = requires(const L& list) {
  list.begin();
  list.end();
  { list.size() } -> std::convertible_to<int>;
};

template <typename T, typename... Rest>
List<T> listOf(T first, Rest... rest) {
  List<T> out;
  out.push(std::move(first));
  (out.push(std::move(rest)), ...);
  return out;
}

template <Listing L, typename F, typename R>
R fold(const L& list, R start, F step) {
  for (const auto& x : list) start = step(start, x);
  return start;
}`;
const M4 = cpp`auto nums = listOf(3, 4, 5);
std::cout << fold(nums, 0, [](int a, int b) { return a + b; }) << " ";

List<std::string> words{"a", "bc", "def"};
std::cout << fold(words, 0, [](int n, const std::string& s) { return n + static_cast<int>(s.size()); }) << " ";
std::cout << Listing<List<int>> << Listing<int>;`;
const H = ['concepts', 'initializer_list', 'stdexcept', 'string', 'utility'];

export const stackProject: Lesson = {
  id: 'c14-project',
  title: t('Project: a list for every type', 'مشروع: قايمة لكل الأنواع'),
  shortTitle: 'Project: your own stack',
  goal: t('Turn `IntList` from chapter 9 into a real container, and build a stack on it.', 'حوّل `IntList` بتاعة فصل 9 لـ container حقيقي، وابني عليها stack.'),
  xp: 130,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('The promise from chapter 9', 'وعد فصل 9'),
      body: p(
        [
          'Your own vector could only do `int`. With what you know now, one evening is enough to turn it into something that could be in the library:',
          '1. `List<T>` instead of `IntList`\n2. Copy, move, `{ }` and range `for`, in far fewer lines than before\n3. `pop` and on top of it `Stack<T>`\n4. `listOf(…)`, a concept and `fold`',
          'The way to go, which professionals use too: first make it work for one type, then replace the type by `T`.',
        ],
        [
          'الـ vector بتاعتك كانت بتعرف `int` بس. وباللي إنت عارفه دلوقتي، سهرة واحدة كفاية تحوّلها لحاجة تنفع تبقى في المكتبة:',
          '1. `List<T>` بدل `IntList`\n2. ‏copy وmove و`{ }` وrange `for`، وبسطور أقل بكتير من قبل كده\n3. `pop` وفوقها `Stack<T>`\n4. `listOf(…)` و concept و`fold`',
          'والطريقة اللي المحترفين بيمشوا بيها: الأول خليها تشتغل لنوع واحد، وبعدها بدّل النوع بـ `T`.',
        ],
      ),
    },
    {
      id: 'list',
      kind: 'code',
      mode: 'build',
      title: t('1. int becomes T', '1. الـ int بقت T'),
      body: t('Turn the class into a template. Careful: `size_`, `room_` and the index stay `int`! Only the **items** become `T`. And since a `T` can be big: `push` takes it by value and moves it on. Expected: `3Sara 2.5`.', 'حوّل الـ class لـ template. خد بالك: `size_` و`room_` والـ index يفضلوا `int`! **العناصر** بس هي اللي تبقى `T`. ولأن الـ `T` ممكن تبقى كبيرة: `push` تاخدها by value وتعملها move. المتوقع: `3Sara 2.5`.'),
      start: program(INT_LIST, M1, ...H),
      solution: program(V1, M1, ...H),
      hints: [
        t('`template <typename T>` above it. Then `T* data_`, `T& operator[]`, `new T[room]{}`.', '`template <typename T>` فوقها. وبعدها `T* data_` و`T& operator[]` و`new T[room]{}`.'),
        t('In `push(T x)`: `data_[size_++] = std::move(x);`, and in `grow` move as well.', 'في `push(T x)`: ‏`data_[size_++] = std::move(x);`، وفي `grow` كمان move.'),
      ],
      check: { cases: [{ output: '3Sara 2.5' }], calls: [{ code: "List<char> c; for (char x = 'a'; x < 'k'; x++) c.push(x); std::cout << c.size() << c[0] << c[9]; List<std::string> s; std::string big(3, 'q'); s.push(big); std::cout << big << s[0];", prints: '10ajqqqqqq' }] },
      done: t('`{}` behind `new T[room]` starts every item properly, also for `int`.', 'الـ `{}` بعد `new T[room]` بتبدأ كل عنصر صح، حتى مع `int`.'),
    },
    {
      id: 'copy',
      kind: 'code',
      mode: 'build',
      title: t('2. Copy and move', '2. ‏copy وmove'),
      body: t('Write the four functions from the comments, with `swap(other)` as a helper: exchange the three values. The trick: `operator=(List other)` takes its parameter **by value**. So the copy (or the move) is already done, you only swap. One function for both cases!\n\nExpected: `changed y z 0`.', 'اكتب الأربع دوال اللي في الـ comments، ومعاهم `swap(other)` كمساعد: بدّل التلات قيم. والحيلة: ‏`operator=(List other)` بتاخد الـ parameter ‏**by value**. يعني الـ copy (أو الـ move) حصل خلاص، وإنت بتبدّل بس. دالة واحدة للحالتين!\n\nالمتوقع: `changed y z 0`.'),
      start: program(V2S, M2, ...H),
      solution: program(V2, M2, ...H),
      hints: [
        t('`List(List&& other) noexcept { swap(other); }`: you are empty, afterwards the other one is.', '`List(List&& other) noexcept { swap(other); }`: إنت فاضي، وبعدها التاني هو اللي فاضي.'),
        t('Copy: `for (const T& x : other) push(x);`', 'الـ copy: ‏`for (const T& x : other) push(x);`'),
        t('`List& operator=(List other) noexcept { swap(other); return *this; }`', '`List& operator=(List other) noexcept { swap(other); return *this; }`'),
      ],
      check: { cases: [{ output: 'changed y z 0' }], calls: [{ code: 'List<int> a{1, 2, 3}; List<int> b; b = a; b[0] = 9; a = a; std::cout << a[0] << b[0] << a.size(); a = List<int>{7}; std::cout << a.size() << a[0]; List<int> e; List<int> f = e; std::cout << f.size();', prints: '193170' }] },
      done: t('"Copy and swap": short, also right for `a = a`, and after an error the old list is still there. All or nothing, as in chapter 13.', '"Copy and swap": قصيرة، وصح مع `a = a` كمان، ولو حصلت غلطة القايمة القديمة لسه موجودة. يا كله يا بلاش، زي فصل 13.'),
    },
    {
      id: 'stack',
      kind: 'code',
      mode: 'build',
      title: t('3. A stack on top', '3. ‏stack فوقيها'),
      body: t('First repair `pop()` in `List`: take the last one out, and if it is empty, `std::out_of_range("the list is empty")`.\n\nThen write `Stack<T>` with a `List<T>` inside: `push`, `pop`, `top` and `empty`. `top` of an empty stack throws `std::out_of_range` as well.\n\nExpected: `paste paste type | the list is empty`.', 'الأول صلّح `pop()` في `List`: طلّع الأخير، ولو فاضية `std::out_of_range("the list is empty")`.\n\nوبعدها اكتب `Stack<T>` وجواها `List<T>`: ‏`push` و`pop` و`top` و`empty`. و`top` على stack فاضية ترمي `std::out_of_range` برضه.\n\nالمتوقع: `paste paste type | the list is empty`.'),
      start: program(V3S, M3, ...H),
      solution: program(join(V3, STACK), M3, ...H),
      hints: [
        t('`return std::move(data_[--size_]);`', '`return std::move(data_[--size_]);`'),
        t('The stack does almost nothing itself: `void push(T x) { items.push(std::move(x)); }`', 'الـ stack نفسها مابتعملش حاجة تقريبًا: `void push(T x) { items.push(std::move(x)); }`'),
        t('`top` looks at `items[items.size() - 1]`.', '`top` بتبص على `items[items.size() - 1]`.'),
      ],
      check: { cases: [{ output: 'paste paste type | the list is empty' }], calls: [{ code: 'Stack<int> s; std::cout << s.empty(); for (int i = 0; i < 5; i++) s.push(i); int x = s.pop(); std::cout << x << s.top() << s.empty(); const Stack<int> c = s; std::cout << c.top(); Stack<double> e; try { e.top(); } catch (const std::out_of_range&) { std::cout << "!"; }', prints: '14303!' }] },
      done: t('A thin shell that only allows what a stack may do. `std::stack` is built the same way, on a `std::deque`.', 'غلاف رفيع بيسمح باللي الـ stack مسموحلها بيه وبس. و`std::stack` معمولة بنفس الشكل، فوق `std::deque`.'),
    },
    {
      id: 'fold',
      kind: 'code',
      mode: 'build',
      title: t('4. For every list', '4. لأي قايمة'),
      body: t('- `listOf(a, b, …)`: a `List` with any number of values (at least one)\n- the concept `Listing`: has `begin()`, `end()` and a `size()` that fits into `int`\n- `fold(list, start, step)` for every `Listing`: `start = step(start, x)` for each item\n\nExpected: `12 6 10`.', '- `listOf(a, b, …)`: ‏`List` فيها أي عدد قيم (واحدة على الأقل)\n- الـ concept ‏`Listing`: عندها `begin()` و`end()` و`size()` تنفع `int`\n- `fold(list, start, step)` لأي `Listing`: ‏`start = step(start, x)` مع كل عنصر\n\nالمتوقع: `12 6 10`.'),
      start: program(V3, M4, ...H),
      solution: program(join(V3, FOLD), M4, ...H),
      hints: [
        t('`template <typename T, typename... Rest> List<T> listOf(T first, Rest... rest)`, and inside `(out.push(std::move(rest)), ...);`', '`template <typename T, typename... Rest> List<T> listOf(T first, Rest... rest)`، وجواها `(out.push(std::move(rest)), ...);`'),
        t('`{ list.size() } -> std::convertible_to<int>;`', '`{ list.size() } -> std::convertible_to<int>;`'),
        t('`template <Listing L, typename F, typename R> R fold(const L& list, R start, F step)`', '`template <Listing L, typename F, typename R> R fold(const L& list, R start, F step)`'),
      ],
      check: { cases: [{ output: '12 6 10' }], calls: [{ code: 'std::cout << listOf(std::string("x")).size() << fold(listOf(1, 2, 3, 4), 1, [](int a, int b) { return a * b; }) << fold(std::string("abc"), std::string(), [](std::string s, char c) { return c + s; });', prints: '124cba' }] },
      done: t('Your `fold` even works with a `std::string`: it has everything the sign on the door asks for.', 'الـ `fold` بتاعتك شغالة حتى مع `std::string`: عندها كل اللي اليافطة طالباه.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 14 done', 'خلّصت فصل 14'),
      points: [
        t('Write it for one type first, then replace that type by `T`.', 'اكتبها لنوع واحد الأول، وبعدها بدّله بـ `T`.'),
        t('Copy and swap: one `operator=` for everything.', 'الـ copy and swap: ‏`operator=` واحدة لكل حاجة.'),
        t('A concept describes what is needed, no matter where it comes from.', 'الـ concept بيوصف المطلوب، أيًا كان جاي منين.'),
      ],
      next: t('Chapter 15: the comforts of modern C++.', 'فصل 15: راحة ‎C++‎ الحديثة.'),
    },
  ],
};
