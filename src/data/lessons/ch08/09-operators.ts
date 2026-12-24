import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const MONEY = cpp`struct Money {
  int pounds = 0;
  int piasters = 0;
};`;

export const operators: Lesson = {
  id: 'c8-operators',
  title: t('Teach your types + and ==', 'علّم أنواعك الـ + والـ =='),
  shortTitle: 'Operator overloading',
  goal: t('Make your own types add, compare and print like the built-in ones.', 'خلي أنواعك تتجمع وتتقارن وتتطبع زي الأنواع الجاهزة.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('An operator is a function', 'الـ operator دالة'),
      body: p(
        [
          '`"Ali" + text` glues, `2 + 3` adds. The same sign does different things for different types. For your own types it does nothing yet, because nobody has said what it should mean.',
          'The name of the function is `operator` and the sign: `operator+`, `operator==`, `operator<<`. When the compiler sees `a + b`, it looks for `operator+(a, b)`. That is the whole trick.',
        ],
        [
          '`"Ali" + text` بتلزق، و`2 + 3` بتجمع. نفس العلامة بتعمل حاجات مختلفة حسب النوع. وبالنسبة لأنواعك لسه مش بتعمل حاجة، لأن محدش قال معناها إيه.',
          'اسم الدالة هو `operator` وبعدها العلامة: `operator+` و`operator==` و`operator<<`. لما الـ compiler يشوف `a + b` بيدوّر على `operator+(a, b)`. وهي دي الحكاية كلها.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Adding two points', 'اجمع نقطتين'),
      body: t('Step into `a + b`: it really is a function call.', 'ادخل جوه `a + b`: هي فعلًا نداء دالة.'),
      code: program(cpp`struct Point {
  int x = 0;
  int y = 0;
};

Point operator+(const Point& a, const Point& b) {
  return {a.x + b.x, a.y + b.y};
}`, cpp`Point start{1, 2};
Point step{10, 0};
Point end = start + step + step;
std::cout << end.x << "," << end.y;`),
      after: t('`start + step + step` runs from left to right. The answer of the first is the left side of the second.', '`start + step + step` بتشتغل من الشمال لليمين. وإجابة الأولى بتبقى الناحية الشمال للتانية.'),
    },
    {
      id: 'plus',
      kind: 'code',
      mode: 'write',
      title: t('Add money', 'اجمع فلوس'),
      body: t('100 piasters make one pound. Write `operator+` for `Money` so the piasters never reach 100. Expected: `4 pounds 20`.', 'كل 100 قرش بجنيه. اكتب `operator+` لـ `Money` بحيث القروش عمرها ما توصل 100. الناتج: `4 pounds 20`.'),
      start: program(cpp`${MONEY}

// Write operator+ here`, cpp`Money tea{1, 50};
Money cake{2, 70};
Money sum = tea + cake;
std::cout << sum.pounds << " pounds " << sum.piasters;`),
      solution: program(cpp`${MONEY}

Money operator+(const Money& a, const Money& b) {
  int all = a.piasters + b.piasters;
  return {a.pounds + b.pounds + all / 100, all % 100};
}`, cpp`Money tea{1, 50};
Money cake{2, 70};
Money sum = tea + cake;
std::cout << sum.pounds << " pounds " << sum.piasters;`),
      hints: [t('`Money operator+(const Money& a, const Money& b)`', '`Money operator+(const Money& a, const Money& b)`'), t('Add the piasters first. `/ 100` goes to the pounds, `% 100` stays.', 'اجمع القروش الأول. الـ `/ 100` تروح للجنيهات والـ `% 100` يفضل.')],
      check: { cases: [{ output: '4 pounds 20' }], calls: [{ code: 'Money a{0, 99}, b{0, 1}; Money c = a + b; Money d = a + a + a; std::cout << c.pounds << " " << c.piasters << " " << d.pounds << " " << d.piasters;', prints: '1 0 2 97' }] },
      done: t('`tea + cake` reads like a sentence. And the 100-piaster rule is hidden inside it.', '`tea + cake` بتتقري زي جملة. وقاعدة الـ 100 قرش مستخبية جواها.'),
    },
    {
      id: 'equal',
      kind: 'idea',
      title: t('== for free', '== ببلاش'),
      body: p(
        [
          'Most of the time two objects are equal when **all their members** are equal. Since C++20 you can order exactly that in one line: `= default`. You get `!=` with it.',
          'The first parameter is missing? As a **member** function the left side is already `this`. That is why `==` inside a class has only one parameter, and as a free function it has two.',
        ],
        [
          'في أغلب الأحيان الاتنين متساويين لو **كل أعضاءهم** متساويين. ومن أول ‎C++20‎ تقدر تطلب ده بسطر واحد: `= default`. وبتاخد معاها `!=` هدية.',
          'فين أول parameter؟ لما الدالة تبقى **member** الناحية الشمال هي `this` أصلًا. عشان كده `==` جوه الـ class ليها parameter واحد، ولو بره كدالة عادية بيبقوا اتنين.',
        ],
      ),
      code: program(cpp`struct Point {
  int x = 0;
  int y = 0;
  bool operator==(const Point& other) const = default;
};`, cpp`Point a{1, 2};
Point b{1, 2};
Point c{1, 3};
std::cout << (a == b) << (a == c) << (a != c);`),
    },
    {
      id: 'less',
      kind: 'code',
      mode: 'write',
      title: t('Now std::sort understands it', 'دلوقتي std::sort فاهمة'),
      body: t('`std::sort` without a rule uses `<`. Write `operator<` for `Money`: first the pounds decide, and only if they are equal, the piasters. Expected: `1.05 1.50 3.00 `.', '`std::sort` من غير قاعدة بتستخدم `<`. اكتب `operator<` لـ `Money`: الجنيهات بتحكم الأول، ولو متساويين القروش هي اللي تحكم. الناتج: `1.05 1.50 3.00 `.'),
      start: program(cpp`${MONEY}

// Write operator< here`, cpp`std::vector<Money> prices = {{3, 0}, {1, 50}, {1, 5}};
std::sort(prices.begin(), prices.end());
for (const Money& m : prices) {
  std::cout << m.pounds << (m.piasters < 10 ? ".0" : ".") << m.piasters << " ";
}`, 'vector', 'algorithm'),
      solution: program(cpp`${MONEY}

bool operator<(const Money& a, const Money& b) {
  if (a.pounds != b.pounds) return a.pounds < b.pounds;
  return a.piasters < b.piasters;
}`, cpp`std::vector<Money> prices = {{3, 0}, {1, 50}, {1, 5}};
std::sort(prices.begin(), prices.end());
for (const Money& m : prices) {
  std::cout << m.pounds << (m.piasters < 10 ? ".0" : ".") << m.piasters << " ";
}`, 'vector', 'algorithm'),
      hints: [t('`if (a.pounds != b.pounds) return a.pounds < b.pounds;`', '`if (a.pounds != b.pounds) return a.pounds < b.pounds;`'), t('Then compare the piasters.', 'وبعدها قارن القروش.')],
      check: { cases: [{ output: '1.05 1.50 3.00' }], calls: [{ code: 'Money a{1, 50}, b{2, 10}; std::cout << (a < b) << (b < a) << (a < a);', prints: '100' }] },
      done: t('In C++20 there is one operator for all four comparisons at once: `<=>`. It gets a lesson in chapter 15.', 'في ‎C++20‎ فيه operator واحد للأربع مقارنات مرة واحدة: `<=>`. ليه درس في فصل 15.'),
    },
    {
      id: 'print',
      kind: 'anatomy',
      stacked: true,
      title: t('Printing with <<', 'الطباعة بـ <<'),
      body: t('Here the left side is `std::cout`, not your type. So it has to be a free function.', 'هنا الناحية الشمال هي `std::cout` مش نوعك. فلازم تبقى دالة بره الـ class.'),
      parts: [
        { code: 'std::ostream&', name: t('Give the stream back', 'رجّع الـ stream'), says: t('So that the next `<<` can go on, like `*this` in a chain.', 'عشان الـ `<<` اللي بعدها تكمّل، زي `*this` في السلسلة.') },
        { code: ' operator<<(std::ostream& out,', name: t('Where to', 'على فين'), says: t('`std::ostream` is "something you can write into": the screen, and later a file. No copy allowed, so `&`.', '`std::ostream` يعني "حاجة تتكتب فيها": الشاشة، وبعدين ملف كمان. وممنوع تتنسخ، فلازم `&`.') },
        { code: ' const Money& m) {', name: t('What', 'إيه'), says: t('The thing to print, only for looking.', 'الحاجة اللي هتتطبع، للفرجة بس.') },
        { code: '  return out << m.pounds << " EGP"; }', name: t('How', 'إزاي'), says: t('Write into `out`, **not** into `std::cout`. Then it works for files too.', 'اكتب في `out` **مش** في `std::cout`. ساعتها هتشتغل مع الملفات كمان.') },
      ],
    },
    {
      id: 'print-it',
      kind: 'code',
      mode: 'write',
      title: t('Print a fraction', 'اطبع كسر'),
      body: t('Write `operator<<` and `operator*` for `Fraction`. (Multiply top by top and bottom by bottom, no simplifying.) Expected: `1/2 x 3/4 = 3/8`.', 'اكتب `operator<<` و`operator*` لـ `Fraction`. (اضرب البسط في البسط والمقام في المقام، من غير تبسيط.) الناتج: `1/2 x 3/4 = 3/8`.'),
      start: program(cpp`struct Fraction {
  int top = 0;
  int bottom = 1;
};

// Write both operators here`, cpp`Fraction a{1, 2};
Fraction b{3, 4};
std::cout << a << " x " << b << " = " << a * b;`),
      solution: program(cpp`struct Fraction {
  int top = 0;
  int bottom = 1;
};

Fraction operator*(const Fraction& a, const Fraction& b) {
  return {a.top * b.top, a.bottom * b.bottom};
}

std::ostream& operator<<(std::ostream& out, const Fraction& f) {
  return out << f.top << "/" << f.bottom;
}`, cpp`Fraction a{1, 2};
Fraction b{3, 4};
std::cout << a << " x " << b << " = " << a * b;`),
      hints: [t('`std::ostream& operator<<(std::ostream& out, const Fraction& f)`', '`std::ostream& operator<<(std::ostream& out, const Fraction& f)`'), t('`return out << f.top << "/" << f.bottom;`', '`return out << f.top << "/" << f.bottom;`')],
      check: { cases: [{ output: '1/2 x 3/4 = 3/8' }], calls: [{ code: 'Fraction h{5, 3}; std::cout << h * h * h << "\\n" << Fraction{};', prints: '125/27\n0/1' }] },
      done: t('`Fraction` can now be used everywhere `<<` is used, even in the tests of chapter 6.', '`Fraction` بقى ينفع في أي مكان فيه `<<`، حتى في الاختبارات بتاعة فصل 6.'),
    },
    {
      id: 'friend',
      kind: 'watch',
      title: t('A friend may look inside', 'الصاحب مسموح له يبص جوه'),
      body: t('`operator<<` stands outside, so private members are closed to it. With `friend` the class itself says: this one function is trusted.', '`operator<<` واقفة بره، فالأعضاء الـ private مقفولة في وشها. بـ `friend` الـ class نفسها بتقول: الدالة دي بالذات موثوق فيها.'),
      code: program(cpp`class Password {
 public:
  explicit Password(std::string s) : text{s} {}

  friend std::ostream& operator<<(std::ostream& out, const Password& p) {
    return out << std::string(p.text.size(), '*');
  }

 private:
  std::string text;
};`, cpp`Password p{"hello"};
std::cout << "Password: " << p;`, 'string'),
      after: t('Only the class can make friends. Nobody can declare themselves one from outside.', 'الـ class بس هي اللي بتختار أصحابها. محدش يقدر يعيّن نفسه صاحبها من بره.'),
    },
    {
      id: 'plus-equals',
      kind: 'code',
      mode: 'write',
      title: t('+= and []', '+= و []'),
      body: t('These two change or open the object itself, so they are members. Write for `Score`:\n\n`operator+=` adds points and returns `*this` as a reference.\n\n`operator[]` gives the points of round `i` as a reference, so one may write into it.\n\nExpected: `15 3 | 10 99 3`.', 'الاتنين دول بيغيّروا الـ object نفسه أو بيفتحوه، فهما members. اكتب لـ `Score`:\n\n`operator+=` بتزوّد نقط جولة وترجّع `*this` كـ reference.\n\n`operator[]` بتدي نقط الجولة `i` كـ reference، عشان الواحد يقدر يكتب فيها.\n\nالناتج: `15 3 | 10 99 3`.'),
      start: program(cpp`class Score {
 public:
  // operator+= and operator[]

  int total() const {
    int sum = 0;
    for (int r : rounds) sum += r;
    return sum;
  }
  int count() const {
    return static_cast<int>(rounds.size());
  }

 private:
  std::vector<int> rounds;
};`, cpp`Score s;
s += 10;
(s += 2) += 3;
std::cout << s.total() << " " << s.count() << " |";
s[1] = 99;
for (int i = 0; i < s.count(); i++) {
  std::cout << " " << s[i];
}`, 'vector'),
      solution: program(cpp`class Score {
 public:
  Score& operator+=(int points) {
    rounds.push_back(points);
    return *this;
  }
  int& operator[](int i) {
    return rounds[i];
  }

  int total() const {
    int sum = 0;
    for (int r : rounds) sum += r;
    return sum;
  }
  int count() const {
    return static_cast<int>(rounds.size());
  }

 private:
  std::vector<int> rounds;
};`, cpp`Score s;
s += 10;
(s += 2) += 3;
std::cout << s.total() << " " << s.count() << " |";
s[1] = 99;
for (int i = 0; i < s.count(); i++) {
  std::cout << " " << s[i];
}`, 'vector'),
      hints: [t('`Score& operator+=(int points)` pushes into `rounds` and ends with `return *this;`', '`Score& operator+=(int points)` بتضيف في `rounds` وتخلص بـ `return *this;`'), t('`int& operator[](int i) { return rounds[i]; }`. The `&` is what makes `s[1] = 99` possible.', '`int& operator[](int i) { return rounds[i]; }`. والـ `&` هي اللي بتخلي `s[1] = 99` ممكنة.')],
      check: { cases: [{ output: '15 3 | 10 99 3' }], calls: [{ code: 'Score a; a += 1; a += 2; a[0] += 5; std::cout << a.total() << a[0] << a.count();', prints: '862' }] },
      done: t('That is how `std::vector` gets its brackets, and `std::string` its `+=`.', 'وهي دي الطريقة اللي `std::vector` خد بيها أقواسه، و`std::string` خدت بيها الـ `+=`.'),
    },
    {
      id: 'taste',
      kind: 'idea',
      title: t('Only when nobody has to ask', 'بس لما محدش يحتاج يسأل'),
      body: p(
        [
          '`money + money`: clear. `hero + sword`: does he pick it up, or does he become stronger? If a reader has to look it up, write a function with a name: `hero.pickUp(sword)`.',
          'Keep the habits of the numbers: `+` changes neither side, `==` gives `bool`, `+=` gives the object back. A few signs stay as they are: you cannot invent new ones, and `.`, `::` and `?:` cannot be overloaded.',
        ],
        [
          '`money + money`: واضحة. ‏`hero + sword`: خدها ولا بقى أقوى؟ لو اللي بيقرا محتاج يدوّر على المعنى، اكتب دالة باسم: `hero.pickUp(sword)`.',
          'وامشي على عادات الأرقام: الـ `+` مش بتغيّر أي ناحية، والـ `==` بترجّع `bool`، والـ `+=` بترجّع الـ object. وفيه حاجات ثابتة: مش هتقدر تخترع علامات جديدة، و`.` و`::` و`?:` مالهمش overload.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`a + b` calls `operator+(a, b)`.', '`a + b` بتنادي `operator+(a, b)`.'),
        t('`bool operator==(const T&) const = default;` compares all members.', '`bool operator==(const T&) const = default;` بتقارن كل الأعضاء.'),
        t('`operator<<` takes and returns a `std::ostream&`.', '`operator<<` بتاخد وترجّع `std::ostream&`.'),
        t('`friend` lets one function see the private part.', '`friend` بتخلي دالة معينة تشوف الجزء الـ private.'),
      ],
      next: t('Next: your class moves into its own files.', 'اللي جاي: الـ class بتاعتك هتنقل لملفاتها الخاصة.'),
    },
  ],
};
