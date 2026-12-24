import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const thisPointer: Lesson = {
  id: 'c8-this',
  title: t('The object talks about itself', 'الـ object بيتكلم عن نفسه'),
  shortTitle: 'The this pointer',
  goal: t('Meet the hidden parameter of every member function.', 'اتعرف على الـ parameter المستخبي في كل member function.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The hidden parameter', 'الـ parameter المستخبي'),
      body: p(
        [
          'There is only one copy of the function `press` in the whole program, for a thousand lamps. So how does it find the right `isOn`?',
          'The compiler passes something along that you do not see: **the address of the object before the dot**. Inside the function it is called `this`. `desk.press()` is really something like `press(&desk)`, and `isOn` is short for `this->isOn`.',
        ],
        [
          'فيه نسخة واحدة بس من الدالة `press` في البرنامج كله، حتى لو عندك ألف لمبة. طب بتلاقي `isOn` الصح إزاي؟',
          'الـ compiler بيبعت معاها حاجة إنت مش شايفها: **عنوان الـ object اللي قبل النقطة**. وجوه الدالة اسمه `this`. يعني `desk.press()` في الحقيقة حاجة زي `press(&desk)`، و`isOn` اختصار لـ `this->isOn`.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Proof', 'الدليل'),
      body: t('Is the address inside the function the same as the one outside? Compare.', 'العنوان اللي جوه الدالة هو هو اللي بره؟ قارن.'),
      code: program(cpp`struct Lamp {
  bool isOn = false;
  void press() {
    this->isOn = !this->isOn;
  }
  bool isMe(const Lamp* other) {
    return this == other;
  }
};`, cpp`Lamp desk;
Lamp hall;
desk.press();
std::cout << desk.isOn << hall.isOn << "\n";
std::cout << desk.isMe(&desk) << desk.isMe(&hall);`),
      after: t('`this->isOn` and `isOn` are the same thing. Usually people write the short one.', '`this->isOn` و`isOn` نفس الحاجة. والناس عادةً بتكتب القصيرة.'),
    },
    {
      id: 'same-name',
      kind: 'predict',
      title: t('Two with the same name', 'اتنين بنفس الاسم'),
      body: t('The parameter and the member are both called `age`.', 'الـ parameter والعضو الاتنين اسمهم `age`.'),
      code: program(cpp`struct Person {
  int age = 0;
  void setAge(int age) {
    age = age;
  }
};`, cpp`Person p;
p.setAge(30);
std::cout << p.age;`),
      options: [
        { screen: '30', why: t('It was meant that way. But the nearest name wins, and that is the parameter.', 'كان ده القصد. بس الاسم الأقرب بيكسب، وده الـ parameter.') },
        { screen: '0', why: t('Both sides mean the parameter: it is put into itself. The member never hears about it.', 'الناحيتين معناهم الـ parameter: بيتحط في نفسه. والعضو ماسمعش عن الموضوع أصلًا.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('It does, at best with a warning.', 'بيـ compile، وبالكتير هيديك warning.') },
      ],
      answer: 1,
    },
    {
      id: 'fix-name',
      kind: 'code',
      mode: 'fix',
      title: t('Say which one you mean', 'قول قصدك أنهي واحد'),
      body: t('Now `this` is useful. Fix `setAge` without renaming anything. It prints `30`.', 'هنا `this` ليها لازمة. صلّح `setAge` من غير ما تغيّر أي اسم. الناتج `30`.'),
      start: program(cpp`struct Person {
  int age = 0;
  void setAge(int age) {
    age = age;
  }
};`, cpp`Person p;
p.setAge(30);
std::cout << p.age;`),
      solution: program(cpp`struct Person {
  int age = 0;
  void setAge(int age) {
    this->age = age;
  }
};`, cpp`Person p;
p.setAge(30);
std::cout << p.age;`),
      hints: [t('The left side has to mean the member.', 'الناحية الشمال لازم تقصد العضو.'), t('`this->age = age;`', '`this->age = age;`')],
      check: { cases: [{ output: '30' }], uses: [{ code: 'this', say: t('Use `this->`.', 'استخدم `this->`.') }] },
      done: t('Many teams avoid the question and give private members an ending: `age_`. In the constructor list there is no problem at all: `: age{age}` is clear.', 'فرق كتير بتتجنب الموضوع وتحط علامة في آخر أسامي الأعضاء الـ private: ‏`age_`. وفي الـ constructor list مفيش مشكلة أصلًا: `: age{age}` واضحة.'),
    },
    {
      id: 'chain',
      kind: 'watch',
      title: t('Give yourself back', 'رجّع نفسك'),
      body: t('`this` is the address, so `*this` is the object itself. A function that returns `*this` as a reference can be called again right away, like a chain.', '`this` هي العنوان، يبقى `*this` هو الـ object نفسه. ولو الدالة رجّعت `*this` كـ reference، ينفع تناديها تاني على طول زي السلسلة.'),
      code: program(cpp`class Pizza {
 public:
  Pizza& add(const std::string& what) {
    toppings += what + " ";
    price += 10;
    return *this;
  }
  void show() {
    std::cout << toppings << price;
  }

 private:
  std::string toppings;
  int price = 80;
};`, cpp`Pizza p;
p.add("cheese").add("olives").add("corn");
p.show();`, 'string'),
      after: t('You have used this for months: `std::cout << a << b` works because `<<` gives `std::cout` back.', 'إنت بتستخدم ده بقالك كتير: `std::cout << a << b` شغالة لأن `<<` بترجّع `std::cout`.'),
    },
    {
      id: 'forgot-ref',
      kind: 'predict',
      title: t('One missing character', 'حرف واحد ناقص'),
      body: t('The `&` after `Counter` is gone. What does the chain do now?', 'الـ `&` اللي بعد `Counter` اختفت. السلسلة هتعمل إيه دلوقتي؟'),
      code: program(cpp`struct Counter {
  int value = 0;
  Counter add(int n) {
    value += n;
    return *this;
  }
};`, cpp`Counter c;
c.add(1).add(10).add(100);
std::cout << c.value;`),
      options: [
        { screen: '111', why: t('With `Counter&` it would be. Now every call returns a copy.', 'مع `Counter&` كانت هتبقى كده. دلوقتي كل نداء بيرجّع نسخة.') },
        { screen: '1', why: t('Only the first `add` works on `c`. The 10 and the 100 go to copies that vanish at the semicolon.', 'أول `add` بس هي اللي اشتغلت على `c`. والـ 10 والـ 100 راحوا لنسخ بتختفي عند الـ semicolon.') },
        { screen: '100', why: t('The copies are never written back to `c`.', 'النسخ مش بترجع تتكتب في `c`.') },
      ],
      answer: 1,
    },
    {
      id: 'builder',
      kind: 'code',
      mode: 'write',
      title: t('Orders for a robot', 'أوامر لروبوت'),
      body: t('Write `Robot` with a private `x` and `y`, both 0. `right(n)`, `up(n)` and `say()` can all be chained. `say` prints like `(3,2)`.\n\nExpected: `(3,2)(3,1)`.', 'اكتب `Robot` فيه `x` و`y` private والاتنين 0. و`right(n)` و`up(n)` و`say()` كلهم ينفع يتربطوا سلسلة. و`say` بتطبع بالشكل ده `(3,2)`.\n\nالناتج: `(3,2)(3,1)`.'),
      start: program(cpp`class Robot {
 public:

 private:
  int x = 0;
  int y = 0;
};`, cpp`Robot r;
r.right(3).up(2).say().up(-1).say();`),
      solution: program(cpp`class Robot {
 public:
  Robot& right(int n) {
    x += n;
    return *this;
  }
  Robot& up(int n) {
    y += n;
    return *this;
  }
  Robot& say() {
    std::cout << "(" << x << "," << y << ")";
    return *this;
  }

 private:
  int x = 0;
  int y = 0;
};`, cpp`Robot r;
r.right(3).up(2).say().up(-1).say();`),
      hints: [t('All three return `Robot&`.', 'التلاتة بيرجّعوا `Robot&`.'), t('The last line of each: `return *this;`', 'آخر سطر في كل واحدة: `return *this;`')],
      check: { cases: [{ output: '(3,2)(3,1)' }], calls: [{ code: 'Robot a; a.right(1); a.right(1).say(); a.up(5).right(-2); a.say();', prints: '(2,0)(0,5)' }] },
      done: t('This style is called a **fluent interface**. Many libraries for settings and queries look like that.', 'الأسلوب ده اسمه **fluent interface**. ومكتبات كتير للإعدادات والـ queries شكلها كده.'),
    },
    {
      id: 'self',
      kind: 'code',
      mode: 'write',
      title: t('Do not give to yourself', 'ماتحوّلش لنفسك'),
      body: t('`giveAll(other)` moves all coins to another wallet. If somebody gives to **the same wallet**, the coins are lost: first added, then set to 0. Compare addresses to catch it. Expected: `0 15 15`.', '`giveAll(other)` بتنقل كل الفلوس لمحفظة تانية. بس لو حد حوّل **لنفس المحفظة** الفلوس بتضيع: بتتجمع الأول وبعدها تتصفّر. قارن العناوين عشان تمسكها. الناتج: `0 15 15`.'),
      start: program(cpp`struct Wallet {
  int coins = 0;
  void giveAll(Wallet& other) {
    other.coins += coins;
    coins = 0;
  }
};`, cpp`Wallet a{10};
Wallet b{5};
a.giveAll(b);
std::cout << a.coins << " " << b.coins << " ";
b.giveAll(b);
std::cout << b.coins;`),
      solution: program(cpp`struct Wallet {
  int coins = 0;
  void giveAll(Wallet& other) {
    if (this == &other) return;
    other.coins += coins;
    coins = 0;
  }
};`, cpp`Wallet a{10};
Wallet b{5};
a.giveAll(b);
std::cout << a.coins << " " << b.coins << " ";
b.giveAll(b);
std::cout << b.coins;`),
      hints: [t('The same address means the same object.', 'نفس العنوان يعني نفس الـ object.'), t('`if (this == &other) return;`', '`if (this == &other) return;`')],
      check: { cases: [{ output: '0 15 15' }], calls: [{ code: 'Wallet a{7}, b{7}; a.giveAll(b); std::cout << a.coins << b.coins;', prints: '014' }] },
      done: t('Two wallets with the same amount are still two wallets. Only the address tells who is who. You will meet this very line again in chapter 9.', 'محفظتين بنفس المبلغ لسه محفظتين. العنوان بس اللي بيقول مين هو مين. والسطر ده بالذات هتقابله تاني في فصل 9.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`this` is the address of the object before the dot.', '`this` هي عنوان الـ object اللي قبل النقطة.'),
        t('`this->age = age;` when a parameter hides a member.', '`this->age = age;` لما الـ parameter يغطي على العضو.'),
        t('`return *this;` with a `Type&` makes calls chainable.', '`return *this;` مع `Type&` بتخلي النداءات سلسلة.'),
        t('`this == &other` asks: is that me?', '`this == &other` بتسأل: هو ده أنا؟'),
      ],
      next: t('Next: functions that promise not to change anything.', 'اللي جاي: دوال بتوعد إنها مش هتغيّر حاجة.'),
    },
  ],
};
