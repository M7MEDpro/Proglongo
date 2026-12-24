import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const protectedMembers: Lesson = {
  id: 'c10-protected',
  title: t('Born in layers', 'بيتولد على طبقات'),
  shortTitle: 'protected & constructors',
  goal: t('Hand values up to the base, and open a door only for the family.', 'سلّم القيم للـ base، وافتح باب للعيلة بس.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('First the ground floor', 'الدور الأرضي الأول'),
      body: p(
        [
          'You cannot build the second floor before the first. When a `Cat` is created, its `Animal` part is built **first**, then what `Cat` adds. When it ends, it goes the other way round: the top floor first.',
          'If the base has a constructor that needs values, the derived class has to pass them up. The place for that is the initializer list, right at the start.',
        ],
        [
          'مش هتبني الدور التاني قبل الأول. لما `Cat` تتعمل، الجزء اللي هو `Animal` بيتبني **الأول**، وبعدها إضافات `Cat`. ولما تخلص بيحصل العكس: الدور اللي فوق الأول.',
          'ولو الـ base ليها constructor محتاج قيم، الـ derived class لازم تسلّمهاله. ومكان ده الـ initializer list، في أولها.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Up and down the stairs', 'طالع نازل على السلم'),
      body: t('Follow the order of the four messages.', 'تابع ترتيب الأربع رسايل.'),
      code: program(cpp`class Animal {
 public:
  explicit Animal(const std::string& n) : name{n} {
    std::cout << "animal " << name << "\n";
  }
  ~Animal() { std::cout << "animal ends\n"; }

 private:
  std::string name;
};

class Cat : public Animal {
 public:
  explicit Cat(const std::string& n) : Animal{n}, lives{9} {
    std::cout << "cat with " << lives << " lives\n";
  }
  ~Cat() { std::cout << "cat ends\n"; }

 private:
  int lives;
};`, cpp`Cat c{"Mishmish"};
std::cout << "---\n";`, 'string'),
      after: t('`Animal{n}` in the list calls the constructor of the base. Exactly like a member, only with the name of the class.', '`Animal{n}` في الـ list بتنادي constructor الـ base. زي أي عضو بالظبط، بس باسم الـ class.'),
    },
    {
      id: 'missing',
      kind: 'code',
      mode: 'fix',
      title: t('The base is waiting', 'الـ base مستنية'),
      body: t('`Vehicle` cannot be built without a number of wheels, and `Bike` says nothing about it. A bike has 2. Expected: `2 wheels, bell: 1`.', '`Vehicle` ماينفعش تتبني من غير عدد عجل، و`Bike` ساكتة. العجلة ليها 2. المتوقع: `2 wheels, bell: 1`.'),
      start: program(cpp`class Vehicle {
 public:
  explicit Vehicle(int w) : wheels{w} {}
  int getWheels() const { return wheels; }

 private:
  int wheels;
};

class Bike : public Vehicle {
 public:
  explicit Bike(bool b) : bell{b} {}
  bool hasBell() const { return bell; }

 private:
  bool bell;
};`, cpp`Bike b{true};
std::cout << b.getWheels() << " wheels, bell: " << b.hasBell();`),
      solution: program(cpp`class Vehicle {
 public:
  explicit Vehicle(int w) : wheels{w} {}
  int getWheels() const { return wheels; }

 private:
  int wheels;
};

class Bike : public Vehicle {
 public:
  explicit Bike(bool b) : Vehicle{2}, bell{b} {}
  bool hasBell() const { return bell; }

 private:
  bool bell;
};`, cpp`Bike b{true};
std::cout << b.getWheels() << " wheels, bell: " << b.hasBell();`),
      hints: [t('The base comes first in the initializer list.', 'الـ base بتيجي الأول في الـ initializer list.'), t('`: Vehicle{2}, bell{b}`', '`: Vehicle{2}, bell{b}`')],
      check: { cases: [{ output: '2 wheels, bell: 1' }], calls: [{ code: 'Bike x{false}; std::cout << x.getWheels() << x.hasBell();', prints: '20' }] },
      done: t('If the base has a constructor without parameters, C++ calls that one by itself.', 'لو الـ base ليها constructor من غير parameters، ‎C++‎ بتناديه لوحدها.'),
    },
    {
      id: 'protected',
      kind: 'anatomy',
      stacked: true,
      title: t('The third word', 'الكلمة التالتة'),
      body: t('Between "everybody" and "only me" there is "the family".', 'بين "الكل" و"أنا بس" فيه "العيلة".'),
      parts: [
        { code: 'public:', name: t('Everybody', 'الكل'), says: t('The street may come in.', 'الشارع كله يدخل.') },
        { code: 'protected:', name: t('The family', 'العيلة'), says: t('This class and everything derived from it. Closed for `main`.', 'الـ class دي وكل اللي وارث منها. ومقفولة على `main`.') },
        { code: 'private:', name: t('Only me', 'أنا بس'), says: t('Not even my children.', 'ولا حتى ولادي.') },
      ],
    },
    {
      id: 'who',
      kind: 'predict',
      title: t('Who may do that?', 'مين مسموح له؟'),
      body: t('`fuel` is protected. One of the two lines breaks the rules.', '`fuel` ‏protected. واحد من السطرين بيكسر القواعد.'),
      code: program(cpp`class Car {
 protected:
  int fuel = 10;
};
class Taxi : public Car {
 public:
  void drive() { fuel--; }
};`, cpp`Taxi t;
t.drive();
t.fuel = 99;
std::cout << "ok";`),
      options: [
        { screen: 'ok', why: t('`drive` may do it, `main` may not.', '`drive` مسموح لها، `main` لأ.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('`t.fuel = 99;` stands in `main`, and `main` is not family. `drive()` is fine: `Taxi` is derived from `Car`.', '`t.fuel = 99;` واقفة في `main`، و`main` مش من العيلة. أما `drive()` فتمام: ‏`Taxi` وارثة من `Car`.') },
        { screen: '99', why: t('Nothing prints the fuel here.', 'مفيش حاجة هنا بتطبع الـ fuel.') },
      ],
      answer: 1,
    },
    {
      id: 'advice',
      kind: 'idea',
      title: t('Functions yes, data rather not', 'دوال آه، بيانات بلاش'),
      body: p(
        [
          'A protected **number** has the old problem again: twenty derived classes may write into it, and your invariant depends on all of them.',
          'Better: keep the data private and offer the family a protected **function** with a rule. Then the promise is still kept in one place.',
        ],
        [
          'لو **رقم** بقى protected رجعت نفس المشكلة القديمة: عشرين class وارثة ممكن تكتب فيه، والـ invariant بتاعك بقى معتمد عليهم كلهم.',
          'الأحسن: خلي البيانات private، وقدّم للعيلة **دالة** protected ليها قاعدة. كده الوعد لسه محفوظ في مكان واحد.',
        ],
      ),
      code: program(cpp`class Creature {
 public:
  int getHealth() const { return health; }

 protected:
  void changeHealth(int by) {
    health += by;
    if (health < 0) health = 0;
    if (health > 100) health = 100;
  }

 private:
  int health = 100;
};

class Troll : public Creature {
 public:
  void hitBy(int n) { changeHealth(-n / 2); }
  void sleep() { changeHealth(1000); }
};`, cpp`Troll t;
t.hitBy(60);
std::cout << t.getHealth() << " ";
t.sleep();
std::cout << t.getHealth();`),
    },
    {
      id: 'employee',
      kind: 'code',
      mode: 'write',
      title: t('A boss is an employee', 'المدير موظف برضه'),
      body: t('Write `Boss`, derived from `Employee`. It is created with a name, a salary and a bonus. `total()` is salary plus bonus. Call the function of the family, `getSalary()`.\n\nExpected: `Mona 1500`.', 'اكتب `Boss` وارثة من `Employee`. بتتعمل باسم ومرتب وbonus. و`total()` المرتب زائد الـ bonus. نادي دالة العيلة `getSalary()`.\n\nالمتوقع: `Mona 1500`.'),
      start: program(cpp`class Employee {
 public:
  Employee(const std::string& n, int s) : name{n}, salary{s} {}
  const std::string& getName() const { return name; }

 protected:
  int getSalary() const { return salary; }

 private:
  std::string name;
  int salary;
};

// Write Boss here`, cpp`Boss b{"Mona", 1200, 300};
std::cout << b.getName() << " " << b.total();`, 'string'),
      solution: program(cpp`class Employee {
 public:
  Employee(const std::string& n, int s) : name{n}, salary{s} {}
  const std::string& getName() const { return name; }

 protected:
  int getSalary() const { return salary; }

 private:
  std::string name;
  int salary;
};

class Boss : public Employee {
 public:
  Boss(const std::string& n, int s, int b) : Employee{n, s}, bonus{b} {}
  int total() const {
    return getSalary() + bonus;
  }

 private:
  int bonus;
};`, cpp`Boss b{"Mona", 1200, 300};
std::cout << b.getName() << " " << b.total();`, 'string'),
      hints: [t('`Boss(const std::string& n, int s, int b) : Employee{n, s}, bonus{b} {}`', '`Boss(const std::string& n, int s, int b) : Employee{n, s}, bonus{b} {}`'), t('`return getSalary() + bonus;`', '`return getSalary() + bonus;`')],
      check: { cases: [{ output: 'Mona 1500' }], calls: [{ code: 'const Boss x{"A", 1, 2}; Employee e{"B", 5}; std::cout << x.total() << x.getName() << e.getName();', prints: '3AB' }] },
      done: t('Two of the three values go up, one stays. Everybody fills only their own boxes.', 'قيمتين طلعوا لفوق وواحدة فضلت. كل واحد بيملا صناديقه هو بس.'),
    },
    {
      id: 'using',
      kind: 'watch',
      title: t('Take the constructors along', 'خد الـ constructors معاك'),
      body: t('If the derived class adds no data, you do not want to retype every constructor. `using Base::Base;` inherits them all.', 'لو الـ derived مش بتزوّد بيانات، مش هتحب تكتب كل الـ constructors تاني. ‏`using Base::Base;` بتورثهم كلهم.'),
      code: program(cpp`class Box {
 public:
  Box(int w, int h) : width{w}, height{h} {}
  explicit Box(int side) : Box{side, side} {}
  int area() const { return width * height; }

 private:
  int width;
  int height;
};

class RedBox : public Box {
 public:
  using Box::Box;
};`, cpp`RedBox a{3, 4};
RedBox b{5};
std::cout << a.area() << " " << b.area();`),
      after: t('And look at the second constructor of `Box`: it calls the first one. That is called **delegating**, and it saves you from writing the same thing twice.', 'وبص على الـ constructor التاني بتاع `Box`: بينادي الأول. ده اسمه **delegating**، وبيوفّر عليك تكتب نفس الحاجة مرتين.'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('Three floors', '3 أدوار'),
      body: t('`C` is derived from `B`, `B` from `A`.', '`C` وارثة من `B`، و`B` من `A`.'),
      code: program(cpp`struct A {
  A() { std::cout << "a"; }
  ~A() { std::cout << "A"; }
};
struct B : A {
  B() { std::cout << "b"; }
  ~B() { std::cout << "B"; }
};
struct C : B {
  C() { std::cout << "c"; }
  ~C() { std::cout << "C"; }
};`, cpp`C one;
std::cout << "-";`),
      options: [
        { screen: 'cba-ABC', why: t('The ground floor comes first.', 'الدور الأرضي بيتبني الأول.') },
        { screen: 'abc-CBA', why: t('Up from the ground, and down from the roof. Always a mirror.', 'من الأرض لفوق، ومن السطح لتحت. دايمًا مراية.') },
        { screen: 'abc-ABC', why: t('Taking away the ground floor first? The upper ones would fall.', 'تشيل الدور الأرضي الأول؟ اللي فوق هيقعوا.') },
      ],
      answer: 1,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`: Base{values}, member{value}` builds from the ground up.', '`: Base{values}, member{value}` بتبني من تحت لفوق.'),
        t('It ends the other way round.', 'والنهاية بالعكس.'),
        t('`protected` is open for derived classes only.', '`protected` مفتوحة للـ derived classes بس.'),
        t('Protected functions with rules are better than protected data.', 'دوال protected بقواعد أحسن من بيانات protected.'),
      ],
      next: t('Next: every animal makes its own sound.', 'اللي جاي: كل حيوان بصوته.'),
    },
  ],
};
