import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const ANIMAL = cpp`class Animal {
 public:
  void eat(int n) {
    weight += n;
  }
  void show() const {
    std::cout << name << ": " << weight << " kg\n";
  }

  std::string name;
  int weight = 1;
};`;
const CAT = cpp`class Cat : public Animal {
 public:
  void meow() const {
    std::cout << name << " says meow\n";
  }
};`;

export const inheritance: Lesson = {
  id: 'c10-base',
  title: t('One type on top of another', 'نوع مبني على نوع'),
  shortTitle: 'Base & derived classes',
  goal: t('Build a new class out of an existing one, without repeating a line.', 'اعمل class جديدة من واحدة موجودة، من غير ما تعيد ولا سطر.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A cat is an animal', 'القطة حيوان'),
      body: p(
        [
          'You write a class `Cat` with a name, a weight and `eat`. Then a class `Dog` with a name, a weight and `eat`. Then a `Horse`… Three times the same, and the first bug has to be fixed in three places.',
          'What they share goes into one class, `Animal`: the **base class**. `Cat` is then written as "an `Animal`, plus something": a **derived class**. The sentence to test it with is: *a cat **is an** animal*. If that sounds right, inheritance may fit.',
        ],
        [
          'هتكتب class ‏`Cat` فيها اسم ووزن و`eat`. وبعدها `Dog` فيها اسم ووزن و`eat`. وبعدها `Horse`… نفس الكلام 3 مرات، وأول bug هتصلّحه في 3 أماكن.',
          'اللي مشترك بينهم بيروح في class واحدة، `Animal`: ودي الـ **base class**. وبعدها `Cat` بتتكتب "`Animal` وزيادة": ودي الـ **derived class**. والجملة اللي تختبر بيها: *القطة **هي** حيوان*. لو ظبطت، يبقى الوراثة ممكن تنفع.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Inherited, not written', 'ورثها، ماكتبهاش'),
      body: t('`Cat` has only one function of its own. Look at everything `mishmish` can do and store.', '`Cat` عندها دالة واحدة بس من عندها. بص على كل اللي `mishmish` بتعرف تعمله وتخزّنه.'),
      code: program(`${ANIMAL}\n${CAT}`, cpp`Cat mishmish;
mishmish.name = "Mishmish";
mishmish.eat(3);
mishmish.show();
mishmish.meow();`, 'string'),
      after: t('In memory a `Cat` is a whole `Animal`, with its own additions behind it.', 'في الذاكرة الـ `Cat` هي `Animal` كاملة، وبعدها الإضافات بتاعتها.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('The line that connects them', 'السطر اللي بيربطهم'),
      body: t('Three pieces make the relationship.', '3 حتت بيعملوا العلاقة.'),
      parts: [
        { code: 'class Cat', name: t('The new type', 'النوع الجديد'), says: t('The derived class, or subclass.', 'الـ derived class، أو subclass.') },
        { code: ' : public', name: t('Openly', 'على المكشوف'), says: t('What was public in `Animal` stays public in `Cat`. Without the word, a `class` inherits **privately** and nobody could call `eat`. You practically always want `public`.', 'اللي كان public في `Animal` بيفضل public في `Cat`. ومن غير الكلمة، الـ `class` بتورث **private** ومحدش هيعرف ينادي `eat`. عمليًا إنت دايمًا عايز `public`.') },
        { code: ' Animal {', name: t('The base', 'الأساس'), says: t('Has to be written above. One base is the normal case; C++ allows several.', 'لازم تكون مكتوبة فوق. وbase واحدة هي العادي، مع إن ‎C++‎ بتسمح بأكتر.') },
      ],
    },
    {
      id: 'both-ways',
      kind: 'predict',
      title: t('Does it work both ways?', 'شغالة في الاتجاهين؟'),
      body: t('Every cat is an animal. And the other way round?', 'كل قطة حيوان. طب والعكس؟'),
      code: program(`${ANIMAL}\n${CAT}`, cpp`Animal a;
a.name = "Something";
a.meow();`, 'string'),
      options: [
        { screen: 'Something says meow\n', why: t('Not every animal can meow. The base knows nothing about its children.', 'مش كل حيوان بينوّنو. الـ base مايعرفش حاجة عن ولاده.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('`Animal` has no member `meow`. You inherit downwards only.', '`Animal` معندهاش `meow`. الوراثة نازلة لتحت بس.') },
        { screen: '', why: t('Calling something that does not exist is never ignored silently.', 'لما تنادي حاجة مش موجودة، ده عمره ما بيتفوّت في السر.') },
      ],
      answer: 1,
    },
    {
      id: 'dog',
      kind: 'code',
      mode: 'write',
      title: t('A dog', 'كلب'),
      body: t('Write `Dog`, derived from `Animal`, with a counter `tricks` (starts at 0) and `learn()`, which adds one trick and lets him **eat** 1 as a reward.\n\nExpected: `Rex: 3 kg`, then `2`.', 'اكتب `Dog` مشتقة من `Animal`، فيها عدّاد `tricks` (بيبدأ من 0) و`learn()` بتزوّد حركة وتخليه **ياكل** 1 مكافأة.\n\nالمتوقع: `Rex: 3 kg` وبعدها `2`.'),
      start: program(`${ANIMAL}\n\n// Write Dog here`, cpp`Dog rex;
rex.name = "Rex";
rex.learn();
rex.learn();
rex.show();
std::cout << rex.tricks;`, 'string'),
      solution: program(`${ANIMAL}\n${cpp`class Dog : public Animal {
 public:
  void learn() {
    tricks++;
    eat(1);
  }

  int tricks = 0;
};`}`, cpp`Dog rex;
rex.name = "Rex";
rex.learn();
rex.learn();
rex.show();
std::cout << rex.tricks;`, 'string'),
      hints: [t('`class Dog : public Animal {`', '`class Dog : public Animal {`'), t('Inside `learn` you may call `eat(1);` as if it stood in `Dog`.', 'جوه `learn` ناديلها `eat(1);` كأنها مكتوبة في `Dog`.')],
      check: { cases: [{ output: 'Rex: 3 kg\n2' }], calls: [{ code: 'Dog d; d.name = "D"; std::cout << d.tricks; d.eat(4); d.learn(); d.show();', prints: '0D: 6 kg' }] },
      done: t('If `eat` gets a new rule tomorrow, cats and dogs follow it on the same day.', 'لو `eat` خدت قاعدة جديدة بكرة، القطط والكلاب هيمشوا عليها في نفس اليوم.'),
    },
    {
      id: 'as-base',
      kind: 'watch',
      title: t('A function for all of them', 'دالة ليهم كلهم'),
      body: t('`feed` wants an `Animal&`. A cat is an animal, so she may come in. This is where inheritance pays off.', '`feed` عايزة `Animal&`. والقطة حيوان، فمسموح لها تدخل. وهنا بقى فايدة الوراثة.'),
      code: program(`${ANIMAL}\n${CAT}\n${cpp`class Horse : public Animal {};

void feed(Animal& a) {
  a.eat(2);
  a.show();
}`}`, cpp`Cat c;
c.name = "Mishmish";
Horse h;
h.name = "Antar";
h.weight = 400;
feed(c);
feed(h);`, 'string'),
      after: t('`feed` was written before anybody thought of horses. It works for every animal that will ever be derived.', '`feed` اتكتبت قبل ما حد يفكر في الأحصنة. وشغالة مع أي حيوان هيتورث في المستقبل.'),
    },
    {
      id: 'hide',
      kind: 'predict',
      title: t('The same name again', 'نفس الاسم تاني'),
      body: t('`Robot` writes a `greet` of its own.', '`Robot` كتبت `greet` بتاعتها.'),
      code: program(cpp`struct Person {
  void greet() const { std::cout << "Hello"; }
};
struct Robot : Person {
  void greet() const {
    Person::greet();
    std::cout << " beep";
  }
};`, cpp`Robot r;
r.greet();`),
      options: [
        { screen: 'Hello', why: t('The nearest one wins: that of `Robot`.', 'الأقرب بيكسب: بتاعة `Robot`.') },
        { screen: ' beep', why: t('It would, without the first line. `Person::greet()` calls the one of the base on purpose.', 'كانت هتبقى كده من غير أول سطر. ‏`Person::greet()` بتنادي بتاعة الـ base بالقصد.') },
        { screen: 'Hello beep', why: t('First what the base does, then something of its own. A `struct` inherits publicly by itself, by the way.', 'الأول اللي الـ base بتعمله، وبعدها حاجة من عندها. وعلى فكرة الـ `struct` بتورث public لوحدها.') },
      ],
      answer: 2,
    },
    {
      id: 'account',
      kind: 'code',
      mode: 'write',
      title: t('A savings account', 'حساب توفير'),
      body: t('`Account` is finished and must not be changed. Write `Savings`: an account with a `rate` in percent (5) and `addInterest()`, which **deposits** the interest. Expected: `210`.', '`Account` خلصانة وممنوع تتغير. اكتب `Savings`: حساب ليه `rate` في المية (5) و`addInterest()` اللي **بتودع** الفايدة. المتوقع: `210`.'),
      start: program(cpp`class Account {
 public:
  void deposit(int n) {
    if (n > 0) balance += n;
  }
  int getBalance() const {
    return balance;
  }

 private:
  int balance = 0;
};

// Write Savings here`, cpp`Savings s;
s.deposit(200);
s.addInterest();
std::cout << s.getBalance();`),
      solution: program(cpp`class Account {
 public:
  void deposit(int n) {
    if (n > 0) balance += n;
  }
  int getBalance() const {
    return balance;
  }

 private:
  int balance = 0;
};

class Savings : public Account {
 public:
  void addInterest() {
    deposit(getBalance() * rate / 100);
  }

  int rate = 5;
};`, cpp`Savings s;
s.deposit(200);
s.addInterest();
std::cout << s.getBalance();`),
      hints: [t('`balance` is private, even for `Savings`. Use what everybody may use.', '`balance` ‏private، حتى على `Savings`. استخدم اللي متاح للكل.'), t('`deposit(getBalance() * rate / 100);`', '`deposit(getBalance() * rate / 100);`')],
      check: { cases: [{ output: '210' }], calls: [{ code: 'Savings s; s.rate = 10; s.addInterest(); std::cout << s.getBalance(); s.deposit(50); s.addInterest(); s.addInterest(); std::cout << " " << s.getBalance();', prints: '0 60' }] },
      done: t('Private stays private, even for the children. The promise of `Account` holds without exceptions.', 'الـ private بيفضل private حتى على الولاد. ووعد `Account` ثابت من غير استثناءات.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`class Cat : public Animal` gets everything from `Animal`.', '`class Cat : public Animal` بتاخد كل حاجة من `Animal`.'),
        t('Test it with "is a".', 'اختبرها بـ "هي".'),
        t('An `Animal&` accepts every derived class.', 'الـ `Animal&` بيقبل أي class مشتقة.'),
        t('Private members of the base stay closed.', 'الأعضاء الـ private بتاعة الـ base بتفضل مقفولة.'),
      ],
      next: t('Next: how a cat is born when part of it is an animal.', 'اللي جاي: القطة بتتولد إزاي لما حتة منها حيوان.'),
    },
  ],
};
