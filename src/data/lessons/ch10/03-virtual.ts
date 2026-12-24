import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const zoo = (word: string) => cpp`class Animal {
 public:
  ${word}void speak() const {
    std::cout << "...\n";
  }
};
class Cat : public Animal {
 public:
  void speak() const {
    std::cout << "Meow\n";
  }
};
class Dog : public Animal {
 public:
  void speak() const {
    std::cout << "Woof\n";
  }
};

void listen(const Animal& a) {
  a.speak();
}`;

export const virtualFunctions: Lesson = {
  id: 'c10-virtual',
  title: t('Same call, different answer', 'نفس النداء ورد مختلف'),
  shortTitle: 'virtual functions',
  goal: t('Let the object decide which function runs, not the type of the variable.', 'خلي الـ object هو اللي يقرر أنهي دالة تشتغل، مش نوع المتغير.'),
  xp: 60,
  steps: [
    {
      id: 'surprise',
      kind: 'predict',
      title: t('A quiet zoo', 'جنينة حيوانات ساكتة'),
      body: t('`listen` gets an animal and lets it speak. What do we hear from the cat?', '`listen` بتاخد حيوان وتخليه يتكلم. هنسمع إيه من القطة؟'),
      code: program(zoo(''), cpp`Cat c;
listen(c);`),
      options: [
        { screen: 'Meow\n', why: t('You would expect that. But `listen` only knows: this is an `Animal&`.', 'ده المتوقع. بس كل اللي `listen` تعرفه: ده `Animal&`.') },
        { screen: '...\n', why: t('The compiler decided it long before the program ran, by the type of `a`: `Animal`. That is fast, but here it is wrong.', 'الـ compiler قرر الموضوع قبل ما البرنامج يشتغل أصلًا، حسب نوع `a`: ‏`Animal`. ده سريع، بس هنا غلط.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('A cat is an animal, so she may be handed over.', 'القطة حيوان، فينفع تتبعت.') },
      ],
      answer: 1,
    },
    {
      id: 'idea',
      kind: 'idea',
      title: t('Ask the object', 'اسأل الـ object نفسه'),
      body: p(
        [
          'One word in the base class changes it: `virtual`. It says: "do not decide by the type of the variable. **Look at what is really standing there** and take its version."',
          'That is **polymorphism**, "many shapes": the same line `a.speak();` meows, barks or roars. The line does not have to know about it.',
        ],
        [
          'كلمة واحدة في الـ base class بتغيّر ده: `virtual`. معناها: "ماتقررش من نوع المتغير. **بص على اللي واقف هناك بجد** وخد نسخته هو."',
          'وده الـ **polymorphism**، يعني "أشكال كتير": نفس السطر `a.speak();` بينوّنو أو يهوهو أو يزأر. والسطر نفسه مش محتاج يعرف.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('One word later', 'بعد كلمة واحدة'),
      body: t('The same program with `virtual`. Follow where `a.speak()` jumps to.', 'نفس البرنامج بس مع `virtual`. تابع `a.speak()` بتنط على فين.'),
      code: program(zoo('virtual '), cpp`Cat c;
Dog d;
listen(c);
listen(d);`),
      after: t('One line in `listen`, two different places it goes to. The decision is made while the program runs.', 'سطر واحد في `listen` وبيروح مكانين مختلفين. القرار بيتاخد والبرنامج شغال.'),
    },
    {
      id: 'how',
      kind: 'anatomy',
      stacked: true,
      title: t('How does it know?', 'بيعرف منين؟'),
      body: t('No magic, a pointer.', 'مفيش سحر، ده pointer.'),
      parts: [
        { code: 'vtable', name: t('A list per class', 'قايمة لكل class'), says: t('The compiler writes one small table for each class with virtual functions: "`speak` → `Cat::speak`".', 'الـ compiler بيكتب جدول صغير لكل class فيها virtual functions: ‏"`speak` ← `Cat::speak`".') },
        { code: 'vptr', name: t('A pointer per object', 'pointer لكل object'), says: t('Every such object carries one hidden pointer to the table of its real class. That costs 8 bytes.', 'كل object من دول شايل pointer مستخبي لجدول الـ class الحقيقية بتاعته. وده بيكلّف 8 bytes.') },
        { code: 'a.speak()', name: t('The call', 'النداء'), says: t('Go to the object, follow the pointer, look into the table, jump. One step more than a normal call, a few nanoseconds.', 'روح للـ object، امشي ورا الـ pointer، بص في الجدول، ونط. خطوة زيادة عن النداء العادي، كام نانو ثانية.') },
      ],
    },
    {
      id: 'needs-ref',
      kind: 'idea',
      title: t('Only through a reference or a pointer', 'بس عن طريق reference أو pointer'),
      body: p(
        [
          'The variable `Cat c;` is a cat, there is nothing to decide. It gets interesting when the variable says "some animal": `Animal&` or `Animal*`.',
          'And the way to keep many different animals in one list is a vector of pointers. Owning ones, of course: `std::vector<std::unique_ptr<Animal>>`. This is the most common use of `unique_ptr` there is.',
        ],
        [
          'المتغير `Cat c;` قطة وخلاص، مفيش حاجة تتقرر. الموضوع بيبقى مهم لما المتغير يقول "حيوان ما": `Animal&` أو `Animal*`.',
          'ولو عايز حيوانات مختلفة في قايمة واحدة، استخدم vector من pointers. ومالكين طبعًا: `std::vector<std::unique_ptr<Animal>>`. وده أشهر استخدام لـ `unique_ptr`.',
        ],
      ),
      code: program(cpp`struct Animal {
  virtual void speak() const { std::cout << "... "; }
  virtual ~Animal() = default;
};
struct Cat : Animal {
  void speak() const override { std::cout << "Meow "; }
};
struct Dog : Animal {
  void speak() const override { std::cout << "Woof "; }
};`, cpp`std::vector<std::unique_ptr<Animal>> zoo;
zoo.push_back(std::make_unique<Cat>());
zoo.push_back(std::make_unique<Dog>());
zoo.push_back(std::make_unique<Animal>());
for (const auto& a : zoo) a->speak();`, 'memory', 'vector'),
      after: t('`override` and the virtual destructor get their own lessons in a moment.', '`override` والـ virtual destructor ليهم دروسهم بعد شوية.'),
    },
    {
      id: 'make-virtual',
      kind: 'code',
      mode: 'fix',
      title: t('Everyone gets the same price', 'الكل بنفس السعر'),
      body: t('The till charges everyone the full price. Add one word. Expected: `100 50 0`.', 'الكاشير بيحاسب الكل بالسعر الكامل. زوّد كلمة واحدة. المتوقع: `100 50 0`.'),
      start: program(cpp`struct Visitor {
  int price() const { return 100; }
};
struct Student : Visitor {
  int price() const { return 50; }
};
struct Child : Visitor {
  int price() const { return 0; }
};

void pay(const Visitor& v) {
  std::cout << v.price() << " ";
}`, cpp`pay(Visitor{});
pay(Student{});
pay(Child{});`),
      solution: program(cpp`struct Visitor {
  virtual int price() const { return 100; }
};
struct Student : Visitor {
  int price() const { return 50; }
};
struct Child : Visitor {
  int price() const { return 0; }
};

void pay(const Visitor& v) {
  std::cout << v.price() << " ";
}`, cpp`pay(Visitor{});
pay(Student{});
pay(Child{});`),
      hints: [t('In the **base**, in front of `int price()`.', 'في الـ **base**، قبل `int price()`.'), t('`virtual int price() const { return 100; }`', '`virtual int price() const { return 100; }`')],
      check: { cases: [{ output: '100 50 0' }] },
      done: t('Once virtual, always virtual: the versions in the derived classes are virtual by themselves.', 'طالما بقت virtual مرة، يبقى على طول: النسخ اللي في الـ derived classes بتبقى virtual لوحدها.'),
    },
    {
      id: 'inner',
      kind: 'predict',
      title: t('The base calls its children', 'الـ base بتنادي ولادها'),
      body: t('`introduce` stands only in the base. Which `job` does it call?', '`introduce` مكتوبة في الـ base بس. هتنادي أنهي `job`؟'),
      code: program(cpp`struct Person {
  void introduce() const { std::cout << "I am " << job(); }
  virtual std::string job() const { return "nobody"; }
};
struct Doctor : Person {
  std::string job() const { return "a doctor"; }
};`, cpp`Doctor d;
d.introduce();`, 'string'),
      options: [
        { screen: 'I am nobody', why: t('That would be right without `virtual`.', 'دي صح لو من غير `virtual`.') },
        { screen: 'I am a doctor', why: t('Inside `introduce` the call is `this->job()`, and `this` is a `Person*` that points at a doctor. So the base can call code that did not exist when it was written.', 'جوه `introduce` النداء هو `this->job()`، و`this` عبارة عن `Person*` بيشاور على دكتور. يعني الـ base بتنادي كود ماكانش موجود وقت ما اتكتبت.') },
        { screen: 'I am ', why: t('One of the two versions always runs.', 'واحدة من النسختين بتشتغل أكيد.') },
      ],
      answer: 1,
    },
    {
      id: 'game',
      kind: 'code',
      mode: 'write',
      title: t('Weapons', 'أسلحة'),
      body: t('`Weapon` has a virtual `damage()` that returns 1 (bare hands). Write `Sword` (10) and `Bow` (as much as it has arrows, at most 6, given in the constructor). `attack` must stay unchanged.\n\nExpected: `1 10 4 6`.', '`Weapon` فيها `damage()` ‏virtual بترجّع 1 (بإيدك). اكتب `Sword` (‏10) و`Bow` (قد عدد السهام اللي معاه وبحد أقصى 6، وبتاخد العدد في الـ constructor). و`attack` ماتتغيرش.\n\nالمتوقع: `1 10 4 6`.'),
      start: program(cpp`class Weapon {
 public:
  virtual int damage() const { return 1; }
};

// Write Sword and Bow here

void attack(const Weapon& w) {
  std::cout << w.damage() << " ";
}`, cpp`attack(Weapon{});
attack(Sword{});
attack(Bow{4});
attack(Bow{50});`),
      solution: program(cpp`class Weapon {
 public:
  virtual int damage() const { return 1; }
};

class Sword : public Weapon {
 public:
  int damage() const { return 10; }
};

class Bow : public Weapon {
 public:
  explicit Bow(int n) : arrows{n} {}
  int damage() const {
    return arrows > 6 ? 6 : arrows;
  }

 private:
  int arrows;
};

void attack(const Weapon& w) {
  std::cout << w.damage() << " ";
}`, cpp`attack(Weapon{});
attack(Sword{});
attack(Bow{4});
attack(Bow{50});`),
      hints: [t('`class Sword : public Weapon` with its own `int damage() const`.', '`class Sword : public Weapon` وفيها `int damage() const` بتاعتها.'), t('In `Bow`: `return arrows > 6 ? 6 : arrows;`', 'في `Bow`: ‏`return arrows > 6 ? 6 : arrows;`')],
      check: { cases: [{ output: '1 10 4 6' }], calls: [{ code: 'attack(Bow{0}); attack(Bow{6}); Sword s; const Weapon* w = &s; std::cout << w->damage();', prints: '0 6 10' }] },
      done: t('A laser tomorrow? One new class, and `attack` does not change by a single letter.', 'بكرة عايز ليزر؟ class واحدة جديدة، و`attack` مش هتتغير فيها ولا حرف.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Without `virtual` the type of the variable decides, with it the object.', 'من غير `virtual` نوع المتغير هو اللي بيقرر، وبيها الـ object هو اللي بيقرر.'),
        t('It works through `Base&` and `Base*`.', 'بتشتغل عن طريق `Base&` و`Base*`.'),
        t('Different objects in one list: `std::vector<std::unique_ptr<Base>>`.', 'أشكال مختلفة في قايمة واحدة: `std::vector<std::unique_ptr<Base>>`.'),
        t('New classes fit into old code.', 'الـ classes الجديدة بتدخل في الكود القديم.'),
      ],
      next: t('Next: one tiny difference, and it does not work any more.', 'اللي جاي: فرق صغنن، وكل ده يبطّل يشتغل.'),
    },
  ],
};
