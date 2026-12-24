import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const staticMembers: Lesson = {
  id: 'c8-static',
  title: t('One for everybody', 'واحدة للكل'),
  shortTitle: 'static members',
  goal: t('Keep a value that belongs to the class itself, not to one object.', 'خزّن قيمة بتاعة الـ class نفسها، مش بتاعة object واحد.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The number on the ticket', 'الرقم اللي على التذكرة'),
      body: p(
        [
          'Every ticket gets its own number: 1, 2, 3… Who knows the next one? Not a single ticket, each knows only its own. The **ticket machine** knows, and there is only one of it.',
          'Members so far exist once **per object**. A `static` member exists once **for the whole class**, even before there is any object. All objects see the same one.',
        ],
        [
          'كل تذكرة بتاخد رقمها: 1، 2، 3… مين اللي عارف الرقم الجاي؟ مش أي تذكرة فيهم، كل واحدة عارفة رقمها هي بس. اللي عارفة هي **المكنة**، وفيه منها واحدة بس.',
          'الأعضاء لحد دلوقتي بيبقى فيه منهم واحد **لكل object**. العضو الـ `static` فيه منه واحد **للـ class كلها**، حتى قبل ما يبقى فيه أي object. وكل الـ objects شايفين نفس الواحد.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('One machine, many tickets', 'مكنة واحدة وتذاكر كتير'),
      body: t('Look where `next` lives in the memory panel: not inside the tickets.', 'بص `next` ساكنة فين في الذاكرة: مش جوه التذاكر.'),
      code: program(cpp`class Ticket {
 public:
  Ticket() : number{next} {
    next++;
  }
  int getNumber() const {
    return number;
  }

 private:
  int number;
  inline static int next = 1;
};`, cpp`Ticket a;
Ticket b;
Ticket c;
std::cout << a.getNumber() << b.getNumber() << c.getNumber();`),
      after: t('Nobody passed a number, and still no two tickets are the same.', 'محدش بعت رقم، ومع ذلك مفيش تذكرتين زي بعض.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('How to write and reach it', 'بتتكتب ويتوصلها إزاي'),
      body: t('Three spellings you will see.', '3 أشكال هتشوفهم.'),
      parts: [
        { code: 'inline static int next = 1;', name: t('In the class', 'جوه الـ class'), says: t('`inline` lets you give the value right here (since C++17).', '`inline` بتخليك تكتب القيمة هنا على طول (من أول ‎C++17‎).') },
        { code: 'static const int max = 100;', name: t('A constant', 'ثابت'), says: t('Whole-number constants may have their value here without `inline`. Even better: `static constexpr`, that works for every number.', 'الثوابت الصحيحة ينفع قيمتها تتكتب هنا من غير `inline`. والأحسن: `static constexpr`، دي شغالة مع أي رقم.') },
        { code: 'Ticket::max', name: t('Through the class', 'عن طريق الـ class'), says: t('No object needed. The `::` says whose it is.', 'مش محتاج object. الـ `::` بتقول هي بتاعة مين.') },
        { code: 'int Ticket::next = 1;', name: t('The old way', 'الطريقة القديمة'), says: t('Before C++17: only `static int next;` in the class, and this line once in a `.cpp` file. You will meet it in older code.', 'قبل ‎C++17‎: ‏`static int next;` بس جوه الـ class، والسطر ده مرة واحدة في ملف `.cpp`. هتقابلها في كود قديم.') },
      ],
    },
    {
      id: 'shared',
      kind: 'predict',
      title: t('Change it through one', 'غيّرها عن طريق واحد'),
      body: t('`a` changes the price. What does `b` say?', '`a` غيّرت السعر. ‏`b` هتقول إيه؟'),
      code: program(cpp`struct Bus {
  inline static int price = 5;
  int people = 0;
};`, cpp`Bus a;
Bus b;
a.price = 8;
a.people = 3;
std::cout << b.price << " " << b.people << " " << Bus::price;`),
      options: [
        { screen: '5 0 5', why: t('There is only one price. Changing it through `a` changes it for all.', 'فيه سعر واحد بس. ولما اتغير عن طريق `a` اتغير للكل.') },
        { screen: '8 0 8', why: t('One price for all buses, but each has its own people. Better write `Bus::price = 8;`, so nobody thinks it is only about `a`.', 'سعر واحد لكل الأتوبيسات، بس كل واحد له ناسه. والأحسن تكتب `Bus::price = 8;` عشان محدش يفتكر إنها بتاعة `a` بس.') },
        { screen: '8 3 8', why: t('`people` is a normal member. It belongs to one bus.', '`people` عضو عادي. بتاع أتوبيس واحد.') },
      ],
      answer: 1,
    },
    {
      id: 'function',
      kind: 'watch',
      title: t('Functions without an object', 'دوال من غير object'),
      body: t('A `static` function belongs to the class too. It is called with `::` and has **no** `this`. Good for questions about the class as a whole.', 'الدالة الـ `static` برضه بتاعة الـ class. بتتنادى بـ `::` ومعندهاش `this`. حلوة للأسئلة عن الـ class ككل.'),
      code: program(cpp`class Player {
 public:
  Player() {
    online++;
  }
  static int howMany() {
    return online;
  }

 private:
  inline static int online = 0;
};`, cpp`std::cout << Player::howMany() << "\n";
Player a;
Player b;
std::cout << Player::howMany() << "\n";`),
      after: t('The first question worked before any player existed.', 'أول سؤال اشتغل قبل ما يبقى فيه أي لاعب.'),
    },
    {
      id: 'no-this',
      kind: 'code',
      mode: 'fix',
      title: t('Whose name?', 'اسم مين؟'),
      body: t('`greet` is static, but it wants the `name` of… whom? Decide: does this function belong to the class or to one cat? It prints `Hi, Mishmish. Cats: 1`.', '`greet` دالة static، بس عايزة `name` بتاع… مين؟ قرّر: الدالة دي بتاعة الـ class ولا بتاعة قطة واحدة؟ الناتج `Hi, Mishmish. Cats: 1`.'),
      start: program(cpp`class Cat {
 public:
  Cat(std::string n) : name{n} {
    count++;
  }
  static void greet() {
    std::cout << "Hi, " << name << ". Cats: " << count;
  }

 private:
  std::string name;
  inline static int count = 0;
};`, cpp`Cat c{"Mishmish"};
c.greet();`, 'string'),
      solution: program(cpp`class Cat {
 public:
  Cat(std::string n) : name{n} {
    count++;
  }
  void greet() const {
    std::cout << "Hi, " << name << ". Cats: " << count;
  }

 private:
  std::string name;
  inline static int count = 0;
};`, cpp`Cat c{"Mishmish"};
c.greet();`, 'string'),
      hints: [t('A static function has no object, so it has no name to say.', 'الدالة الـ static معندهاش object، فمعندهاش اسم تقوله.'), t('Take `static` away from `greet`.', 'شيل `static` من `greet`.')],
      check: { cases: [{ output: 'Hi, Mishmish. Cats: 1' }] },
      done: t('The other way round is fine: a normal function may use static members.', 'العكس عادي: الدالة العادية تقدر تستخدم الأعضاء الـ static.'),
    },
    {
      id: 'factory',
      kind: 'code',
      mode: 'write',
      title: t('Constructors with a name', 'constructors ليها اسم'),
      body: t('Is `Temperature{30}` in Celsius or in Fahrenheit? A constructor cannot have a name, but a static function can, and it may use the **private** constructor.\n\nWrite `celsius(d)` and `fahrenheit(d)`. The class stores Celsius: `(f - 32) * 5 / 9`. Expected: `30 100`.', '`Temperature{30}` دي مئوي ولا فهرنهايت؟ الـ constructor مالوش اسم، بس الدالة الـ static ليها، وتقدر تستخدم الـ constructor الـ **private**.\n\nاكتب `celsius(d)` و`fahrenheit(d)`. الـ class بتخزّن مئوي: `(f - 32) * 5 / 9`. الناتج: `30 100`.'),
      start: program(cpp`class Temperature {
 public:
  // celsius and fahrenheit

  double inCelsius() const {
    return degrees;
  }

 private:
  explicit Temperature(double d) : degrees{d} {}
  double degrees;
};`, cpp`Temperature a = Temperature::celsius(30);
Temperature b = Temperature::fahrenheit(212);
std::cout << a.inCelsius() << " " << b.inCelsius();`),
      solution: program(cpp`class Temperature {
 public:
  static Temperature celsius(double d) {
    return Temperature{d};
  }
  static Temperature fahrenheit(double d) {
    return Temperature{(d - 32) * 5 / 9};
  }

  double inCelsius() const {
    return degrees;
  }

 private:
  explicit Temperature(double d) : degrees{d} {}
  double degrees;
};`, cpp`Temperature a = Temperature::celsius(30);
Temperature b = Temperature::fahrenheit(212);
std::cout << a.inCelsius() << " " << b.inCelsius();`),
      hints: [t('`static Temperature celsius(double d) { … }`', '`static Temperature celsius(double d) { … }`'), t('`return Temperature{d};`, and for Fahrenheit convert first.', '`return Temperature{d};` ومع الفهرنهايت حوّل الأول.')],
      check: { cases: [{ output: '30 100' }], calls: [{ code: 'std::cout << Temperature::fahrenheit(32).inCelsius() << " " << Temperature::celsius(-5).inCelsius() << " " << Temperature::fahrenheit(50).inCelsius();', prints: '0 -5 10' }] },
      done: t('Now nobody can create one without saying which unit. This is called a **factory function**.', 'كده محدش يقدر يعمل واحدة من غير ما يقول أنهي وحدة. ودي اسمها **factory function**.'),
    },
    {
      id: 'local-static',
      kind: 'predict',
      title: t('Another meaning: a function that remembers', 'معنى تاني: دالة بتفتكر'),
      body: t('`static` in front of a **local** variable: it is created at the first call and stays until the program ends.', '`static` قدام متغير **local**: بيتعمل أول مرة الدالة تتنادى، وبيفضل عايش لآخر البرنامج.'),
      code: program(cpp`int nextId() {
  static int id = 100;
  id++;
  return id;
}`, cpp`nextId();
nextId();
std::cout << nextId();`),
      options: [
        { screen: '101', why: t('Without `static` it would start again at 100 every time.', 'من غير `static` كان هيبدأ من 100 كل مرة.') },
        { screen: '103', why: t('The line with `= 100` runs only once. After that `id` keeps its value between the calls.', 'سطر `= 100` بيشتغل مرة واحدة بس. وبعدها `id` بيحتفظ بقيمته بين النداءات.') },
        { screen: '100', why: t('It is increased before it is returned.', 'بيزيد قبل ما يرجع.') },
      ],
      answer: 1,
    },
    {
      id: 'limits',
      kind: 'code',
      mode: 'write',
      title: t('A full bus', 'أتوبيس كامل العدد'),
      body: t('Write the class `Bus` with a public constant `seats = 3`, a function `enter()` that returns `false` when it is full, and a static `total()`: how many people entered **any** bus.\n\nExpected: `1 1 1 0`, then `4 of 6`.', 'اكتب الـ class ‏`Bus` فيها ثابت public ‏`seats = 3`، ودالة `enter()` بترجّع `false` لو مليان، و`total()` static: كام واحد ركب **أي** أتوبيس.\n\nالناتج: `1 1 1 0` وبعدها `4 of 6`.'),
      start: program(cpp`class Bus {

};`, cpp`Bus a;
Bus b;
for (int i = 0; i < 4; i++) {
  std::cout << a.enter() << " ";
}
b.enter();
std::cout << "\n" << Bus::total() << " of " << 2 * Bus::seats;`),
      solution: program(cpp`class Bus {
 public:
  static constexpr int seats = 3;

  bool enter() {
    if (people == seats) return false;
    people++;
    all++;
    return true;
  }
  static int total() {
    return all;
  }

 private:
  int people = 0;
  inline static int all = 0;
};`, cpp`Bus a;
Bus b;
for (int i = 0; i < 4; i++) {
  std::cout << a.enter() << " ";
}
b.enter();
std::cout << "\n" << Bus::total() << " of " << 2 * Bus::seats;`),
      hints: [t('Two counters: `int people = 0;` for one bus and `inline static int all = 0;` for all.', 'عدّادين: `int people = 0;` لأتوبيس واحد و`inline static int all = 0;` للكل.'), t('`static constexpr int seats = 3;` and `static int total() { return all; }`', '`static constexpr int seats = 3;` و`static int total() { return all; }`')],
      check: { cases: [{ output: '1 1 1 0\n4 of 6' }], calls: [{ code: 'std::cout << Bus::total(); Bus x, y; for (int i = 0; i < 9; i++) { x.enter(); y.enter(); } std::cout << Bus::total() << Bus::seats;', prints: '063' }] },
      done: t('Use shared values that change only rarely. They are global variables in a better suit: everybody can feel their changes.', 'القيم المشتركة اللي بتتغير استخدمها بالقطارة. دي global variables بس لابسة بدلة: أي تغيير فيها الكل بيحس بيه.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`inline static int next = 1;` exists once for the whole class.', '`inline static int next = 1;` فيه منها واحدة للـ class كلها.'),
        t('`Class::member` reaches it without an object.', '`Class::member` بتوصلها من غير object.'),
        t('A static function has no `this`.', 'الدالة الـ static معندهاش `this`.'),
        t('Static functions make good constructors with a name.', 'الدوال الـ static تنفع constructors ليها اسم.'),
      ],
      next: t('Next: teach your types `+`, `==` and `<<`.', 'اللي جاي: علّم أنواعك الـ `+` والـ `==` والـ `<<`.'),
    },
  ],
};
