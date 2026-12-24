import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const S1 = cpp`  int size() const { return used; }
  int capacity() const { return room; }
  int& operator[](int i) { return data[i]; }
  const int& operator[](int i) const { return data[i]; }`;
const PUSH = cpp`  void push(int value) {
    if (used == room) grow();
    data[used] = value;
    used++;
  }`;
const DTOR = cpp`  ~IntList() { delete[] data; }`;
const COPY = cpp`  IntList(const IntList& other) : data{new int[other.room]{}}, used{other.used}, room{other.room} {
    for (int i = 0; i < used; i++) data[i] = other.data[i];
  }`;
const MOVE = cpp`  IntList(IntList&& other) noexcept
      : data{std::exchange(other.data, nullptr)},
        used{std::exchange(other.used, 0)},
        room{std::exchange(other.room, 0)} {}
  IntList& operator=(IntList other) noexcept {
    std::swap(data, other.data);
    std::swap(used, other.used);
    std::swap(room, other.room);
    return *this;
  }`;
const POP = cpp`  void pop() { used--; }
  void remove(int at) {
    for (int i = at; i + 1 < used; i++) data[i] = data[i + 1];
    used--;
  }`;
const ITER = cpp`  int* begin() { return data; }
  int* end() { return data + used; }
  const int* begin() const { return data; }
  const int* end() const { return data + used; }`;
const LIST = cpp`  IntList(std::initializer_list<int> values) {
    for (int v : values) push(v);
  }`;
const GROW = cpp`  void grow() {
    int bigger = room == 0 ? 1 : room * 2;
    int* fresh = new int[bigger]{};
    for (int i = 0; i < used; i++) fresh[i] = data[i];
    delete[] data;
    data = fresh;
    room = bigger;
  }`;
const DATA = cpp`  int* data = nullptr;
  int used = 0;
  int room = 0;`;
const cls = (pub: string[], priv: string[]) => `class IntList {\n public:\n${pub.join('\n')}\n\n private:\n${priv.join('\n\n')}\n};`;

const V1 = cls(['  IntList() = default;', DTOR, S1, PUSH], [GROW, DATA]);
const V2 = cls(['  IntList() = default;', DTOR, COPY, S1, PUSH], [GROW, DATA]);
const V3 = cls(['  IntList() = default;', DTOR, COPY, MOVE, S1, PUSH], [GROW, DATA]);
const V4 = cls(['  IntList() = default;', LIST, DTOR, COPY, MOVE, S1, PUSH, POP, ITER], [GROW, DATA]);

const MAIN1 = cpp`IntList v;
for (int i = 1; i <= 5; i++) v.push(i * 10);
v[0] = 7;
for (int i = 0; i < v.size(); i++) std::cout << v[i] << " ";
std::cout << "| " << v.size() << " of " << v.capacity();`;
const MAIN2 = cpp`IntList a;
a.push(1);
a.push(2);
IntList b = a;
b[0] = 99;
b.push(3);
std::cout << a[0] << a.size() << " " << b[0] << b.size();`;
const MAIN3 = cpp`IntList a;
a.push(1);
a.push(2);
IntList b = std::move(a);
std::cout << a.size() << b.size() << " ";
a = b;
a.push(5);
a = a;
std::cout << a.size() << b.size() << a[2];`;
const MAIN4 = cpp`IntList v{5, 6, 7, 8};
v.remove(1);
v.pop();
int sum = 0;
for (int x : v) {
  std::cout << x << " ";
  sum += x;
}
std::cout << "= " << sum;`;

const H = ['utility'];
const H4 = ['initializer_list', 'utility'];

export const ownVector: Lesson = {
  id: 'c9-project',
  title: t('Project: write your own vector', 'مشروع: اكتب الـ vector بتاعك'),
  shortTitle: 'Project: own vector',
  goal: t('Turn the growing list of chapter 7 into a real class that nobody can break.', 'حوّل القايمة اللي بتكبر من فصل 7 لـ class بجد محدش يعرف يبوّظها.'),
  xp: 130,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('Loose functions grow up', 'الدوال السايبة كبرت'),
      body: p(
        [
          'In chapter 7 you had `row`, `size` and `room` lying around in `main`, five functions to go with them, and a `delete[]` you had to remember. It worked, as long as everybody was careful.',
          'Now they become one class, `IntList`. The three values turn private, the functions become members, and the rule of five takes care of the memory. At the end this works: `for (int x : IntList{5, 6, 7})`.',
          'One step at a time: grow, copy, move, comfort.',
        ],
        [
          'في فصل 7 كان عندك `row` و`size` و`room` مرميين في `main`، ومعاهم 5 دوال، و`delete[]` لازم تفتكرها. كانت شغالة، طول ما كله واخد باله.',
          'دلوقتي هيبقوا class واحدة اسمها `IntList`. التلات قيم يبقوا private، والدوال تبقى members، وقاعدة الخمسة تاخد بالها من الذاكرة. وفي الآخر ده هيشتغل: `for (int x : IntList{5, 6, 7})`.',
          'خطوة خطوة: كبّر، انسخ، انقل، ريّح.',
        ],
      ),
    },
    {
      id: 'grow',
      kind: 'code',
      mode: 'build',
      title: t('1. It grows and cleans up', '1. بتكبر وبتنضّف'),
      body: t('The easy parts are ready. Write:\n\n- the destructor\n- `push(value)`: when it is full, call `grow()` first\n- `grow()`, private: from 0 to 1 box, otherwise double. New row, copy over, delete the old one.\n\nExpected: `7 20 30 40 50 | 5 of 8`.', 'الحتت السهلة جاهزة. اكتب:\n\n- الـ destructor\n- `push(value)`: لو مليانة نادي `grow()` الأول\n- `grow()` وهي private: من 0 لصندوق واحد، غير كده الضعف. صف جديد، انقل، وامسح القديم.\n\nالمتوقع: `7 20 30 40 50 | 5 of 8`.'),
      start: program(cls(['  IntList() = default;', '  // destructor and push', S1], ['  void grow() {\n\n  }', DATA]), MAIN1, ...H),
      solution: program(V1, MAIN1, ...H),
      hints: [
        t('`~IntList() { delete[] data; }`. An empty list deletes `nullptr`, that is fine.', '`~IntList() { delete[] data; }`. القايمة الفاضية هتمسح `nullptr` وده عادي.'),
        t('`int bigger = room == 0 ? 1 : room * 2;`', '`int bigger = room == 0 ? 1 : room * 2;`'),
        t('In `grow`: `int* fresh = new int[bigger]{};`, copy `used` items, `delete[] data;`, then `data = fresh; room = bigger;`', 'في `grow`: ‏`int* fresh = new int[bigger]{};` وانقل `used` عناصر، وبعدها `delete[] data;` وبعدها `data = fresh; room = bigger;`'),
      ],
      check: { cases: [{ output: '7 20 30 40 50 | 5 of 8' }], calls: [{ code: 'IntList v; std::cout << v.size() << v.capacity(); v.push(4); std::cout << v.size() << v.capacity() << v[0]; v.push(5); v.push(6); std::cout << v.capacity() << v[0] << v[1] << v[2];', prints: '001144456' }] },
      done: t('Nobody outside knows the word `room`. And nobody has to write `delete[]` any more.', 'محدش بره يعرف كلمة `room`. ومحدش محتاج يكتب `delete[]` تاني.'),
    },
    {
      id: 'copy',
      kind: 'code',
      mode: 'build',
      title: t('2. A real copy', '2. نسخة بجد'),
      body: t('Run it first: the free copy makes both lists use the same memory. Write the copy constructor. The copy gets its own row, just as big. Expected: `12 993`.', 'شغّله الأول: النسخة المجانية بتخلي القايمتين على نفس الذاكرة. اكتب الـ copy constructor. النسخة تاخد صف خاص بيها وبنفس الحجم. المتوقع: `12 993`.'),
      start: program(V1, MAIN2, ...H),
      solution: program(V2, MAIN2, ...H),
      hints: [
        t('`IntList(const IntList& other) : data{new int[other.room]{}}, used{other.used}, room{other.room}`', '`IntList(const IntList& other) : data{new int[other.room]{}}, used{other.used}, room{other.room}`'),
        t('In the body copy the `used` items one by one.', 'في الجسم انسخ الـ `used` عناصر واحد واحد.'),
      ],
      check: { cases: [{ output: '12 993' }], calls: [{ code: 'IntList a; IntList b = a; b.push(3); a.push(1); a.push(2); IntList c{a}; a[1] = 0; std::cout << a.size() << b.size() << b[0] << c[1] << c.size();', prints: '21322' }] },
      done: t('Rule of three says: destructor and copy constructor are there, so the assignment is still missing. It comes now, together with moving.', 'قاعدة التلاتة بتقول: الـ destructor والـ copy constructor موجودين، يبقى فاضل الـ assignment. جاي دلوقتي مع النقل.'),
    },
    {
      id: 'move',
      kind: 'code',
      mode: 'build',
      title: t('3. Move and assign', '3. النقل والـ assignment'),
      body: t('Write the move constructor (take all three, leave zeros behind) and **one** `operator=` with copy and swap. Expected: `02 325`.', 'اكتب الـ move constructor (خد التلاتة وسيب أصفار) و**`operator=` واحدة** بطريقة copy and swap. المتوقع: `02 325`.'),
      start: program(V2, MAIN3, ...H),
      solution: program(V3, MAIN3, ...H),
      hints: [
        t('`data{std::exchange(other.data, nullptr)}` takes the value and leaves `nullptr`.', '`data{std::exchange(other.data, nullptr)}` بتاخد القيمة وتسيب `nullptr`.'),
        t('`IntList& operator=(IntList other) noexcept`: by value. Then three times `std::swap`.', '`IntList& operator=(IntList other) noexcept`: بالقيمة. وبعدها `std::swap` تلات مرات.'),
        t('Do not forget `return *this;`', 'ماتنساش `return *this;`'),
      ],
      check: { cases: [{ output: '02 325' }], calls: [{ code: 'IntList a; a.push(1); IntList b; b.push(8); b.push(9); a = std::move(b); std::cout << a.size() << a[1]; IntList c; c = a; c[0] = 0; std::cout << a[0] << c[0]; a = IntList{}; std::cout << a.size() << a.capacity();', prints: '298000' }] },
      done: t('All five are there. `a = a` works, assigning from a temporary moves, and no line of it can leak.', 'الخمسة موجودين. ‏`a = a` شغالة، والـ assignment من حاجة مؤقتة بينقل، ومفيش سطر ممكن يعمل leak.'),
    },
    {
      id: 'think',
      kind: 'predict',
      title: t('How does the range-for know?', 'الـ range-for عارفة منين؟'),
      body: t('`for (int x : v)` is only short for a loop with `v.begin()` and `v.end()`. What does this class print?', '`for (int x : v)` اختصار لـ loop بـ `v.begin()` و`v.end()`. الـ class دي هتطبع إيه؟'),
      code: program(cpp`struct Three {
  int data[3] = {1, 2, 3};
  int* begin() { return data + 1; }
  int* end() { return data + 3; }
};`, cpp`Three t;
for (int x : t) std::cout << x;`),
      options: [
        { screen: '123', why: t('It would, if `begin` returned `data`. The loop believes whatever `begin` says.', 'كان هيبقى كده لو `begin` رجّعت `data`. الـ loop بتصدّق أي حاجة `begin` تقولها.') },
        { screen: '23', why: t('It starts where `begin()` points and stops before `end()`. Two small functions, and any class works in a range-for.', 'بتبدأ من مكان ما `begin()` بتشاور وتقف قبل `end()`. دالتين صغيرين، وأي class تشتغل في range-for.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('A pointer can do everything the loop needs: `!=`, `++` and `*`.', 'الـ pointer بيعرف كل اللي الـ loop محتاجاه: `!=` و`++` و`*`.') },
      ],
      answer: 1,
    },
    {
      id: 'comfort',
      kind: 'code',
      mode: 'build',
      title: t('4. Comfort', '4. الراحة'),
      body: t('Now it should feel like `std::vector`:\n\n- a constructor for `{5, 6, 7, 8}`: it takes a `std::initializer_list<int>`, over which you can loop\n- `pop()` and `remove(at)`\n- `begin()` and `end()`, also as `const` versions\n\nExpected: `5 7 = 12`.', 'دلوقتي عايزينها تحس إنها `std::vector`:\n\n- ‏constructor لـ `{5, 6, 7, 8}`: بياخد `std::initializer_list<int>` وتقدر تلف عليها\n- `pop()` و`remove(at)`\n- `begin()` و`end()`، ومعاهم نسخ `const`\n\nالمتوقع: `5 7 = 12`.'),
      start: program(V3, MAIN4, ...H4),
      solution: program(V4, MAIN4, ...H4),
      hints: [
        t('`IntList(std::initializer_list<int> values) { for (int v : values) push(v); }`', '`IntList(std::initializer_list<int> values) { for (int v : values) push(v); }`'),
        t('`remove`: move everything behind `at` one to the left, then `used--;`', '`remove`: قدّم كل اللي بعد `at` خطوة لورا، وبعدها `used--;`'),
        t('`int* begin() { return data; }` and `const int* begin() const { return data; }`, the same for `end` with `data + used`.', '`int* begin() { return data; }` و`const int* begin() const { return data; }`، ونفس الكلام لـ `end` مع `data + used`.'),
      ],
      check: { cases: [{ output: '5 7 = 12' }], calls: [{ code: 'IntList v{1, 2, 3}; v.remove(2); v.remove(0); const IntList& c = v; for (int x : c) std::cout << x; std::cout << c.size(); v.pop(); std::cout << v.size(); for (int x : v) std::cout << x; v.push(6); for (int& x : v) x++; std::cout << v[0];', prints: '2107' }] },
      done: t('It even works with `std::sort(v.begin(), v.end())`. The standard library accepts your class as one of its own.', 'وهتشتغل كمان مع `std::sort(v.begin(), v.end())`. المكتبة القياسية بقت بتعامل الـ class بتاعتك كأنها منها.'),
    },
    {
      id: 'more',
      kind: 'idea',
      title: t('What the real one does better', 'الأصلي أحسن في إيه'),
      body: p(
        [
          '- It works for **every type**, not only `int`. That needs a template, and in chapter 14 you will turn this class into one.\n- `at()` checks the position, `insert`, `reserve`, `shrink_to_fit`…\n- It creates items only when they are needed. Yours creates `room` numbers in advance.',
          'And after today? Use `std::vector`. But you know what happens at every `push_back`, why pointers into it go bad, why `std::move` is cheap, and what "the rule of five" really is. Few people who write C++ can say that.',
        ],
        [
          '- بيشتغل مع **أي نوع** مش `int` بس. وده محتاج template، وفي فصل 14 هتحوّل الـ class دي لواحدة.\n- ‏`at()` بتتأكد من المكان، و`insert` و`reserve` و`shrink_to_fit`…\n- بيعمل العناصر بس وقت ما يحتاجها. إنما بتاعتك بتعمل `room` أرقام مقدمًا.',
          'وبعد النهاردة؟ استخدم `std::vector`. بس إنت بقيت عارف إيه اللي بيحصل مع كل `push_back`، وليه الـ pointers اللي جواه بتبوظ، وليه `std::move` رخيصة، و"قاعدة الخمسة" دي إيه بجد. وقليل من اللي بيكتبوا ‎C++‎ يقدر يقول كده.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 9 done', 'خلّصت فصل 9'),
      points: [
        t('Constructor takes, destructor returns: RAII.', 'الـ constructor بياخد والـ destructor بيرجّع: RAII.'),
        t('Copying means its own memory, moving means handing over.', 'النسخ يعني ذاكرة خاصة، والنقل يعني تسليم.'),
        t('Rule of zero wherever possible, five where necessary.', 'قاعدة الصفر كل ما ينفع، والخمسة عند اللزوم.'),
        t('Smart pointers say who owns what.', 'الـ smart pointers بتقول مين مالك إيه.'),
      ],
      next: t('Chapter 10: one interface, many shapes.', 'فصل 10: interface واحد وأشكال كتير.'),
    },
  ],
};
