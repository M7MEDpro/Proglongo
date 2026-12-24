import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const classTemplates: Lesson = {
  id: 'c14-classes',
  title: t('A box for anything', 'علبة لأي حاجة'),
  shortTitle: 'Class templates',
  goal: t('Write classes like `std::vector<T>` that work with every type.', 'اكتب classes زي `std::vector<T>` بتشتغل مع أي نوع.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Now you know what the < > are', 'دلوقتي هتعرف الـ < > دي إيه'),
      body: p(
        [
          'You have been writing `std::vector<int>` since chapter 5. The `<int>` was never magic: `vector` is a **class template**, and you fill its hole.',
          'Your own ones look like that too: `template <typename T>` above the class, and inside you use `T` like any type.',
          '`Box<int>` and `Box<std::string>` are then **two completely different classes**, made from one recipe. You cannot assign one to the other.',
        ],
        [
          'إنت بتكتب `std::vector<int>` من فصل 5. والـ `<int>` عمرها ما كانت سحر: ‏`vector` ‏**class template**، وإنت بتملا المكان الفاضي فيها.',
          'وبتاعتك هتبقى كده برضه: `template <typename T>` فوق الـ class، وجواها بتستخدم `T` زي أي نوع.',
          'و`Box<int>` و`Box<std::string>` ساعتها **اتنين classes مختلفين تمامًا**، من وصفة واحدة. وماينفعش تحط واحدة في التانية.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Remember the best', 'افتكر الأحسن'),
      body: t('One class, two uses.', 'class واحدة واستخدامين.'),
      code: program(cpp`template <typename T>
class Best {
 public:
  explicit Best(const T& first) : best(first) {}
  void offer(const T& x) {
    if (x > best) best = x;
  }
  const T& get() const { return best; }

 private:
  T best;
};`, cpp`Best<int> score(10);
score.offer(25);
score.offer(7);

Best<std::string> name("Ali");
name.offer("Zain");

std::cout << score.get() << " " << name.get();`, 'string'),
      after: t('In memory you see `Best<int>` and `Best<std::string>`: different names, different sizes.', 'في الذاكرة بتشوف `Best<int>` و`Best<std::string>`: اسمين مختلفين وحجمين مختلفين.'),
    },
    {
      id: 'guess',
      kind: 'predict',
      title: t('Leaving out the < >', 'من غير الـ < >'),
      body: t('Since C++17 you may leave the type out if the constructor gives it away. What is in `b`?', 'من ‎C++17‎ ممكن تسيب النوع لو الـ constructor بيبيّنه. إيه اللي في `b`؟'),
      code: program(cpp`template <typename T>
struct Box {
  T value;
  Box(T v) : value(v) {}
};`, cpp`Box a(7);
Box b(7.9);
b.value = a.value + 0.5;
std::cout << b.value;`),
      options: [
        { screen: '7.5', why: t('From `7.9` it follows: `Box<double>`. This is called class template argument deduction (CTAD).', 'من `7.9` بيستنتج: `Box<double>`. وده اسمه class template argument deduction ‏(CTAD).') },
        { screen: '7', why: t('That would be a `Box<int>`, but 7.9 is a `double`.', 'دي كانت هتبقى `Box<int>`، بس 7.9 نوعها `double`.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('It did before C++17. Now it is the reason why `std::vector v{1, 2}` works.', 'ده كان قبل ‎C++17‎. ودلوقتي ده السبب إن `std::vector v{1, 2}` بتشتغل.') },
      ],
      answer: 0,
    },
    {
      id: 'pair',
      kind: 'code',
      mode: 'write',
      title: t('Two of a kind, or not', 'اتنين زي بعض، أو لأ'),
      body: t('Write `Pair<A, B>` with the public values `first` and `second`, and `swapped()`, which returns a `Pair<B, A>`. Expected: `7 seven seven 7`.', 'اكتب `Pair<A, B>` فيها القيم الـ public ‏`first` و`second`، و`swapped()` اللي بترجّع `Pair<B, A>`. المتوقع: `7 seven seven 7`.'),
      start: program('', cpp`Pair<int, std::string> p{7, "seven"};
Pair<std::string, int> q = p.swapped();
std::cout << p.first << " " << p.second << " " << q.first << " " << q.second;`, 'string'),
      solution: program(cpp`template <typename A, typename B>
struct Pair {
  A first;
  B second;
  Pair<B, A> swapped() const { return {second, first}; }
};`, cpp`Pair<int, std::string> p{7, "seven"};
Pair<std::string, int> q = p.swapped();
std::cout << p.first << " " << p.second << " " << q.first << " " << q.second;`, 'string'),
      hints: [t('`template <typename A, typename B>` above `struct Pair`.', '`template <typename A, typename B>` فوق `struct Pair`.'), t('`Pair<B, A> swapped() const { return {second, first}; }`', '`Pair<B, A> swapped() const { return {second, first}; }`')],
      check: { cases: [{ output: '7 seven seven 7' }], calls: [{ code: "Pair<char, double> p{'x', 1.5}; std::cout << p.swapped().first << p.swapped().swapped().first;", prints: '1.5x' }] },
      done: t('That is almost the whole of `std::pair`.', 'دي تقريبًا `std::pair` كلها.'),
    },
    {
      id: 'numbers',
      kind: 'watch',
      title: t('A number in the hole', 'رقم في المكان الفاضي'),
      body: t('The hole can also stand for a **number** that is fixed at compile time.', 'المكان الفاضي ممكن يبقى **رقم** ثابت وقت الـ compile كمان.'),
      code: program(cpp`template <typename T, int Size>
class Last {
 public:
  void add(const T& x) {
    items[count % Size] = x;
    count++;
  }
  void print() const {
    for (const T& x : items) std::cout << x << " ";
  }

 private:
  T items[Size]{};
  int count = 0;
};`, cpp`Last<int, 3> last;
for (int i = 1; i <= 5; i++) last.add(i * 10);
last.print();`),
      after: t('`std::array<int, 3>` works like this. The size is part of the type, and no heap is needed. Such a "ring buffer" keeps the last 3 values.', '`std::array<int, 3>` شغالة كده. الحجم جزء من النوع، ومفيش heap. والـ "ring buffer" دي بتحتفظ بآخر 3 قيم.'),
    },
    {
      id: 'outside',
      kind: 'watch',
      title: t('Bodies outside', 'الجسم بره'),
      body: t('If a function is written below the class, the recipe line comes again, and the class is called `Counter<T>` in full.', 'لو الدالة مكتوبة تحت الـ class، سطر الوصفة بيتكرر، واسم الـ class بيبقى `Counter<T>` كامل.'),
      code: program(cpp`template <typename T>
class Counter {
 public:
  void add(const T& x);
  int of(const T& x) const;

 private:
  std::map<T, int> counts;
};

template <typename T>
void Counter<T>::add(const T& x) {
  counts[x]++;
}

template <typename T>
int Counter<T>::of(const T& x) const {
  auto it = counts.find(x);
  return it == counts.end() ? 0 : it->second;
}`, cpp`Counter<char> letters;
for (char c : std::string("banana")) letters.add(c);
std::cout << letters.of('a') << letters.of('n') << letters.of('z');`, 'map', 'string'),
      after: t('Inside the class you may simply write `Counter`; it means the version you are in.', 'جوه الـ class ممكن تكتب `Counter` بس، ومعناها النسخة اللي إنت فيها.'),
    },
    {
      id: 'queue',
      kind: 'code',
      mode: 'build',
      title: t('A history with a limit', 'History ليها حد'),
      body: t('Write `History<T>`: `History(limit)`, `add(x)` (if it gets too long, the oldest goes), `size()`, and `back(n)`: the entry `n` steps back, `back(0)` is the newest. If there is none: `std::out_of_range`. Expected: `2 c b`.', 'اكتب `History<T>`: ‏`History(limit)` و`add(x)` (لو طولت زيادة الأقدم يمشي) و`size()` و`back(n)`: العنصر اللي قبل `n` خطوات، و`back(0)` هو الأحدث. ولو مش موجود: `std::out_of_range`. المتوقع: `2 c b`.'),
      start: program('', cpp`History<std::string> h(2);
h.add("a");
h.add("b");
h.add("c");
std::cout << h.size() << " " << h.back(0) << " " << h.back(1);`, 'deque', 'stdexcept', 'string'),
      solution: program(cpp`template <typename T>
class History {
 public:
  explicit History(int limit) : limit(limit) {}
  void add(const T& x) {
    items.push_front(x);
    if (size() > limit) items.pop_back();
  }
  int size() const { return static_cast<int>(items.size()); }
  const T& back(int n) const {
    if (n < 0 || n >= size()) throw std::out_of_range("not that far back");
    return items[n];
  }

 private:
  std::deque<T> items;
  int limit;
};`, cpp`History<std::string> h(2);
h.add("a");
h.add("b");
h.add("c");
std::cout << h.size() << " " << h.back(0) << " " << h.back(1);`, 'deque', 'stdexcept', 'string'),
      hints: [t('A `std::deque<T>` inside: `push_front` for new ones, `pop_back` for the oldest.', '`std::deque<T>` جواها: ‏`push_front` للجديد و`pop_back` للأقدم.'), t('Then `back(n)` is simply `items[n]`, after checking.', 'وساعتها `back(n)` هي `items[n]` بعد ما تتأكد.')],
      check: { cases: [{ output: '2 c b' }], calls: [{ code: 'History<int> h(3); std::cout << h.size(); for (int i = 0; i < 9; i++) h.add(i); std::cout << h.size() << h.back(2); try { h.back(3); } catch (const std::out_of_range&) { std::cout << "x"; } try { h.back(-1); } catch (const std::out_of_range&) { std::cout << "y"; }', prints: '036xy' }] },
      done: t('Undo in an editor, "back" in a browser: this class fits them all.', 'الـ undo في editor، و"رجوع" في browser: الـ class دي تنفع لكله.'),
    },
    {
      id: 'default',
      kind: 'watch',
      title: t('Preset holes and short names', 'أماكن مملية وأسماء قصيرة'),
      body: t('A hole can have a default, and with `using` a long type gets a short name, holes included.', 'المكان الفاضي ممكن يبقى ليه قيمة افتراضية، وبـ `using` النوع الطويل بياخد اسم قصير، حتى لو فيه أماكن فاضية.'),
      code: program(cpp`template <typename T = int>
struct Box {
  T value{};
};

template <typename T>
using Grid = std::vector<std::vector<T>>;`, cpp`Box<> b;
Grid<char> board(2, std::vector<char>(3, '.'));
board[1][2] = 'X';

std::cout << b.value << "\n";
for (const auto& row : board) {
  for (char c : row) std::cout << c;
  std::cout << "\n";
}`, 'vector'),
      after: t('`T value{};` is important: it starts every type at its zero value, also an `int`.', '`T value{};` مهمة: بتبدأ أي نوع من الصفر بتاعه، حتى الـ `int`.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`template <typename T> class Box` makes one class per type.', '`template <typename T> class Box` بتعمل class لكل نوع.'),
        t('Numbers fit in too: `Last<int, 3>`.', 'الأرقام تنفع كمان: `Last<int, 3>`.'),
        t('Outside the class: `template <typename T> void Box<T>::f()`.', 'بره الـ class: ‏`template <typename T> void Box<T>::f()`.'),
        t('Defaults with `= int`, short names with `using`.', 'قيم افتراضية بـ `= int`، وأسماء قصيرة بـ `using`.'),
      ],
      next: t('Next: a mean linker error, and why it happens.', 'اللي جاي: غلطة linker رخمة، وليه بتحصل.'),
    },
  ],
};
