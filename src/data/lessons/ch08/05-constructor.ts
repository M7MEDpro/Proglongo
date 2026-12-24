import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const HERO = cpp`class Hero {
 public:
  Hero(std::string heroName, int start) : name{heroName}, health{start} {
    if (health > 100) health = 100;
    std::cout << name << " is born\n";
  }
  void show() {
    std::cout << name << ": " << health << "\n";
  }

 private:
  std::string name;
  int health;
};`;

export const constructors: Lesson = {
  id: 'c8-constructor',
  title: t('Born the right way', 'يتولد صح من الأول'),
  shortTitle: 'Constructors',
  goal: t('Write the function that runs when an object is created, so none ever starts broken.', 'اكتب الدالة اللي بتشتغل وقت ما الـ object يتعمل، عشان مفيش واحد يبدأ بايظ.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('No name, no passport', 'مفيش باسبور من غير اسم'),
      body: p(
        [
          'With private data the braces `Hero h{"Nour", 80}` stop working: nobody outside may fill private members. Good, because then somebody has to be in charge.',
          'That is the **constructor**: a function with **the same name as the class and no return type**. It runs exactly once for every object, at the moment it is born. And if the constructor needs a name, there will never be a hero without one.',
        ],
        [
          'لما البيانات بقت private، الأقواس `Hero h{"Nour", 80}` بطّلت تشتغل: محدش من بره يملا أعضاء private. وده كويس، لأن كده لازم حد يبقى مسؤول.',
          'المسؤول ده هو الـ **constructor**: دالة **بنفس اسم الـ class ومن غير نوع رجوع**. بتشتغل مرة واحدة بالظبط لكل object، لحظة ما يتولد. ولو الـ constructor محتاج اسم، يبقى عمر ما هيكون فيه بطل من غير اسم.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Watch the birth', 'اتفرج على الولادة'),
      body: t('Step slowly over the lines that create the heroes. The function runs by itself, nobody calls it by name.', 'امشي بالراحة على السطور اللي بتعمل الأبطال. الدالة بتشتغل لوحدها، محدش بيناديها باسمها.'),
      code: program(HERO, cpp`Hero nour{"Nour", 80};
Hero ali{"Ali", 9000};
nour.show();
ali.show();`, 'string'),
      after: t('Ali asked for 9000 and got 100. The rule was already in place before anybody could use him.', 'علي طلب 9000 وخد 100. القاعدة اشتغلت قبل ما أي حد يلحق يستخدمه.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('The part after the colon', 'الحتة اللي بعد النقطتين'),
      body: t('The **member initializer list** gives every member its first value.', 'الـ **member initializer list** بتدي كل عضو أول قيمة ليه.'),
      parts: [
        { code: 'Hero(std::string heroName, int start)', name: t('Name and parameters', 'الاسم والـ parameters'), says: t('No `void`, no type in front. That is how the compiler knows it is a constructor.', 'مفيش `void` ولا أي نوع قبلها. وده اللي بيعرّف الـ compiler إنها constructor.') },
        { code: '  : name{heroName}, health{start}', name: t('Fill the boxes', 'املا الصناديق'), says: t('`member{value}`. This happens while the boxes are being made, **before** the body starts.', '`member{value}`. ده بيحصل والصناديق بتتعمل، **قبل** ما الجسم يبدأ.') },
        { code: '{ if (health > 100) health = 100; }', name: t('The body', 'الجسم'), says: t('Anything that is left to do or to check. Often it stays empty: `{}`.', 'أي حاجة فاضلة تتعمل أو تتأكد منها. وكتير بيفضل فاضي: `{}`.') },
      ],
    },
    {
      id: 'why-list',
      kind: 'idea',
      title: t('Why not simply use = in the body?', 'ليه مش بـ = جوه الجسم وخلاص؟'),
      body: p(
        [
          'In the body `name = heroName;` is a **second** step: an empty string has already been made, and now it is replaced. The list gives the right value right away.',
          'And some members leave you no choice. A `const` member and a reference must get their value while they are being born, later is too late.',
        ],
        [
          'جوه الجسم `name = heroName;` دي خطوة **تانية**: string فاضية اتعملت خلاص، ودلوقتي بتتبدّل. أما الـ list فبتدي القيمة الصح من الأول.',
          'وفيه أعضاء مش هتسيبلك اختيار. العضو الـ `const` والـ reference لازم ياخدوا قيمتهم وهما بيتولدوا، وبعد كده يبقى فات الأوان.',
        ],
      ),
      code: program(cpp`class Ticket {
 public:
  Ticket(int n) : number{n} {}
  const int number;
};`, cpp`Ticket t{42};
std::cout << t.number;`),
    },
    {
      id: 'const-member',
      kind: 'code',
      mode: 'fix',
      title: t('Too late for a const', 'فات الأوان على الـ const'),
      body: t('`id` never changes after birth, so it is `const`. But the body is already "after birth". Move both values to the right place. It prints `7 Nour`.', '`id` مش بيتغير بعد الولادة، فهو `const`. بس جسم الدالة يعتبر "بعد الولادة" خلاص. انقل القيمتين للمكان الصح. الناتج `7 Nour`.'),
      start: program(cpp`class User {
 public:
  User(int number, std::string userName) {
    id = number;
    name = userName;
  }
  void show() {
    std::cout << id << " " << name;
  }

 private:
  const int id;
  std::string name;
};`, cpp`User u{7, "Nour"};
u.show();`, 'string'),
      solution: program(cpp`class User {
 public:
  User(int number, std::string userName) : id{number}, name{userName} {}
  void show() {
    std::cout << id << " " << name;
  }

 private:
  const int id;
  std::string name;
};`, cpp`User u{7, "Nour"};
u.show();`, 'string'),
      hints: [t('A colon after the parentheses, then `id{number}`.', 'نقطتين بعد الأقواس وبعدها `id{number}`.'), t('`User(int number, std::string userName) : id{number}, name{userName} {}`', '`User(int number, std::string userName) : id{number}, name{userName} {}`')],
      check: { cases: [{ output: '7 Nour' }], uses: [{ code: 'const int id', say: t('Leave `id` as a `const`.', 'سيب `id` زي ما هي `const`.') }] },
      done: t('Write the list in the same order as the members. They are always filled in the order of the **class**, whatever order you type.', 'اكتب الـ list بنفس ترتيب الأعضاء. هما بيتملوا دايمًا بترتيبهم في الـ **class**، أيًا كان ترتيب كتابتك.'),
    },
    {
      id: 'none-left',
      kind: 'predict',
      title: t('An empty hero?', 'بطل فاضي؟'),
      body: t('`Hero` has one constructor, and it takes two values.', '`Hero` عندها constructor واحد، وبياخد قيمتين.'),
      code: program(HERO, cpp`Hero h;
h.show();`, 'string'),
      options: [
        { screen: ': 0\n', why: t('That would be a hero without a name, exactly what we wanted to prevent.', 'ده يبقى بطل من غير اسم، وده بالظبط اللي كنا عايزين نمنعه.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('As soon as you write any constructor, the free empty one is gone. Want it back? Write it, or ask for it with `Hero() = default;`.', 'أول ما تكتب أي constructor، الفاضي المجاني بيختفي. عايزه؟ اكتبه، أو اطلبه بـ `Hero() = default;`.') },
        { screen: ': 100\n', why: t('Nobody said where the 100 should come from.', 'محدش قال الـ 100 دي هتيجي منين.') },
      ],
      answer: 1,
    },
    {
      id: 'overload',
      kind: 'code',
      mode: 'write',
      title: t('Several ways to be born', 'أكتر من طريقة للولادة'),
      body: t('Constructors can be overloaded like other functions. Give `Time` three of them: nothing (`0:0`), only hours, and hours with minutes. Too many minutes roll over into hours.\n\nExpected: `0:0 8:0 9:15`.', 'الـ constructors ينفع يتعمل لهم overload زي أي دالة. ادّي `Time` تلاتة: من غير حاجة (`0:0`)، وساعات بس، وساعات ودقايق. والدقايق الزيادة تتحول لساعات.\n\nالناتج: `0:0 8:0 9:15`.'),
      start: program(cpp`class Time {
 public:
  // Three constructors

  void show() {
    std::cout << hours << ":" << minutes << " ";
  }

 private:
  int hours = 0;
  int minutes = 0;
};`, cpp`Time a;
Time b{8};
Time c{7, 135};
a.show();
b.show();
c.show();`),
      solution: program(cpp`class Time {
 public:
  Time() {}
  Time(int h) : hours{h} {}
  Time(int h, int m) : hours{h + m / 60}, minutes{m % 60} {}

  void show() {
    std::cout << hours << ":" << minutes << " ";
  }

 private:
  int hours = 0;
  int minutes = 0;
};`, cpp`Time a;
Time b{8};
Time c{7, 135};
a.show();
b.show();
c.show();`),
      hints: [t('`Time() {}` is enough for the first: the members have starting values.', '`Time() {}` كفاية للأول: الأعضاء ليها قيم بداية.'), t('Hours are `h + m / 60`, minutes are `m % 60`.', 'الساعات `h + m / 60` والدقايق `m % 60`.')],
      check: { cases: [{ output: '0:0 8:0 9:15' }], calls: [{ code: 'Time x{1, 59}; Time y{1, 60}; Time z{3}; x.show(); y.show(); z.show();', prints: '1:59 2:0 3:0' }] },
      done: t('What the list does not mention keeps the starting value written next to the member.', 'اللي الـ list مش بتذكره بيفضل على قيمة البداية المكتوبة جنب العضو.'),
    },
    {
      id: 'explicit',
      kind: 'watch',
      title: t('A surprise with one parameter', 'مفاجأة مع parameter واحد'),
      body: t('`wait` wants a `Time`, but gets the number 5. A constructor with one parameter also works as a silent conversion: 5 becomes a `Time`.', '`wait` عايزة `Time`، بس وصلها الرقم 5. الـ constructor اللي بياخد parameter واحد بيشتغل كمان تحويل في السر: الـ 5 بتبقى `Time`.'),
      code: program(cpp`struct Time {
  int hours = 0;
  Time(int h) : hours{h} {}
};

void wait(Time t) {
  std::cout << "Waiting " << t.hours << " hours\n";
}`, cpp`wait(Time{2});
wait(5);`),
      after: t('Did they mean 5 hours, or 5 minutes? Write `explicit Time(int h)` and `wait(5)` is refused. Put `explicit` in front of every constructor with one parameter, unless you really want the conversion.', 'كان قصدهم 5 ساعات ولا 5 دقايق؟ اكتب `explicit Time(int h)` و`wait(5)` هتترفض. حط `explicit` قدام أي constructor بـ parameter واحد، إلا لو إنت فعلًا عايز التحويل.'),
    },
    {
      id: 'vexing',
      kind: 'predict',
      title: t('Round brackets, empty', 'أقواس مدورة وفاضية'),
      body: t('`Lamp` has an empty constructor. Somebody writes round brackets to be sure.', '`Lamp` عندها constructor فاضي. واحد حب يطمن فكتب أقواس مدورة.'),
      code: program(cpp`struct Lamp {
  bool isOn = false;
  Lamp() {}
};`, cpp`Lamp desk();
desk.isOn = true;
std::cout << desk.isOn;`),
      options: [
        { screen: '1', why: t('It looks like it, but `Lamp desk();` does not create a lamp.', 'شكلها كده، بس `Lamp desk();` مش بتعمل لمبة.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('`Lamp desk();` reads as a promise: "there is a function `desk` without parameters that returns a `Lamp`". So famous that it has a name: the **most vexing parse**. Write `Lamp desk;` or `Lamp desk{};`.', '`Lamp desk();` بتتقري كوعد: "فيه دالة اسمها `desk` من غير parameters وبترجّع `Lamp`". مشهورة لدرجة إن ليها اسم: **most vexing parse**. اكتب `Lamp desk;` أو `Lamp desk{};`.') },
        { screen: '0', why: t('The value would be changed, if there were a lamp.', 'القيمة كانت هتتغير، لو كان فيه لمبة أصلًا.') },
      ],
      answer: 1,
    },
    {
      id: 'delegate',
      kind: 'code',
      mode: 'write',
      title: t('A circle that cannot be wrong', 'دايرة مستحيل تبقى غلط'),
      body: t('Write the class `Range` for numbers from `low` to `high`. If they arrive in the wrong order, the constructor swaps them. Add `size()` (how many whole numbers) and `has(n)`. Everything else is private.\n\nExpected: `6 1 0`.', 'اكتب الـ class ‏`Range` لأرقام من `low` لـ `high`. ولو وصلوا بالعكس الـ constructor يبدّلهم. وزوّد `size()` (كام رقم صحيح) و`has(n)`. والباقي كله private.\n\nالناتج: `6 1 0`.'),
      start: program(cpp`class Range {

};`, cpp`Range r{10, 5};
std::cout << r.size() << " " << r.has(5) << " " << r.has(11);`),
      solution: program(cpp`class Range {
 public:
  Range(int from, int to) : low{from}, high{to} {
    if (low > high) {
      int keep = low;
      low = high;
      high = keep;
    }
  }
  int size() {
    return high - low + 1;
  }
  bool has(int n) {
    return n >= low && n <= high;
  }

 private:
  int low;
  int high;
};`, cpp`Range r{10, 5};
std::cout << r.size() << " " << r.has(5) << " " << r.has(11);`),
      hints: [t('Fill both in the list, then compare and swap in the body.', 'املا الاتنين في الـ list، وبعدها قارن وبدّل جوه الجسم.'), t('5 to 10 are 6 numbers: `high - low + 1`.', 'من 5 لـ 10 دول 6 أرقام: `high - low + 1`.')],
      check: { cases: [{ output: '6 1 0' }], calls: [{ code: 'Range a{3, 3}; Range b{-2, 2}; std::cout << a.size() << a.has(3) << b.size() << b.has(-3) << b.has(0);', prints: '11501' }], uses: [{ code: 'private', say: t('Keep `low` and `high` private.', 'خلي `low` و`high` private.') }] },
      done: t('`size` never asks "what if `low` is bigger?". The constructor made that impossible.', '`size` مش محتاجة تسأل "طب لو `low` أكبر؟". الـ constructor خلّى ده مستحيل.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('The constructor has the name of the class and runs once per object.', 'الـ constructor اسمه نفس اسم الـ class، وبيشتغل مرة لكل object.'),
        t('Fill the members after the colon: `: name{n}, health{h}`.', 'املا الأعضاء بعد النقطتين: `: name{n}, health{h}`.'),
        t('Write one, and the free empty constructor is gone.', 'لو كتبت واحد، الفاضي المجاني بيختفي.'),
        t('`explicit` stops silent conversions.', '`explicit` بتمنع التحويل اللي بيحصل في السر.'),
      ],
      next: t('Next: how does a member function know which object it is on?', 'اللي جاي: الـ member function بتعرف منين هي شغالة على أنهي object؟'),
    },
  ],
};
