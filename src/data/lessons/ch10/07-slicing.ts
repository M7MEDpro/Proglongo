import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const ZOO = cpp`struct Animal {
  std::string name = "?";
  virtual ~Animal() = default;
  virtual std::string sound() const { return "..."; }
};
struct Cat : Animal {
  int lives = 9;
  std::string sound() const override { return "Meow"; }
};`;

export const slicing: Lesson = {
  id: 'c10-slicing',
  title: t('The sliced cat', 'القطة المقصوصة'),
  shortTitle: 'Object slicing',
  goal: t('Spot the moment when a derived object is cut down to its base.', 'امسك اللحظة اللي الـ object المشتق بيتقص فيها على مقاس الـ base.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A box that is too small', 'صندوق صغير عليها'),
      body: p(
        [
          'A variable of type `Animal` is a box with room for exactly one `Animal`. Now you put a `Cat` into it. She does not fit. C++ does not complain, it takes the `Animal` part, copies it, and cuts off the rest.',
          'This is **slicing**. What comes out is not a cat in disguise, but a real plain animal: no `lives`, no `Meow`.',
        ],
        [
          'متغير نوعه `Animal` ده صندوق على مقاس `Animal` واحدة بالظبط. وإنت بتحط فيه `Cat`. مش هتدخل. و‎C++‎ مش بيشتكي، ده بياخد الجزء الـ `Animal` وينسخه ويقص الباقي.',
          'ده اسمه **slicing**. واللي بيطلع مش قطة متنكرة، ده حيوان عادي بجد: لا `lives` ولا `Meow`.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Watch her shrink', 'اتفرج عليها وهي بتصغر'),
      body: t('Compare the three boxes in memory: `mimi`, `copy` and `same`.', 'قارن التلات صناديق في الذاكرة: `mimi` و`copy` و`same`.'),
      code: program(ZOO, cpp`Cat mimi;
mimi.name = "Mimi";
Animal copy = mimi;
Animal& same = mimi;
std::cout << copy.name << " " << copy.sound() << "\n";
std::cout << same.name << " " << same.sound() << "\n";`, 'string'),
      after: t('One `&` more and it stays a cat, because nothing is copied.', '`&` واحدة زيادة وفضلت قطة، لأن مفيش حاجة اتنسخت.'),
    },
    {
      id: 'param',
      kind: 'predict',
      title: t('The forgotten ampersand', 'الـ & المنسية'),
      body: t('One of the two functions takes the animal by value.', 'واحدة من الدالتين بتاخد الحيوان بالقيمة.'),
      code: program(`${ZOO}\n${cpp`void a(Animal x) { std::cout << x.sound() << " "; }
void b(const Animal& x) { std::cout << x.sound() << " "; }`}`, cpp`Cat c;
a(c);
b(c);`, 'string'),
      options: [
        { screen: 'Meow Meow ', why: t('In `a` the parameter is a new box of type `Animal`.', 'في `a` الـ parameter صندوق جديد نوعه `Animal`.') },
        { screen: '... Meow ', why: t('`virtual` was there and still did not help: in `a` there simply is no cat any more. This is why base classes are always handed over by reference.', '`virtual` كانت موجودة وبرضه مانفعتش: في `a` مابقاش فيه قطة أصلًا. وعشان كده الـ base classes دايمًا بتتبعت بـ reference.') },
        { screen: '... ... ', why: t('`b` works on the original.', '`b` شغالة على الأصلي.') },
      ],
      answer: 1,
    },
    {
      id: 'vector',
      kind: 'code',
      mode: 'fix',
      title: t('A vector full of slices', 'vector كله مقصوص'),
      body: t('The vector has boxes for `Animal`, so everybody in it gets cut. Turn it into a vector of owners. Expected: `Meow Woof `.', 'الـ vector صناديقه على مقاس `Animal`، فكل اللي جواه بيتقص. حوّله لـ vector من المالكين. المتوقع: `Meow Woof `.'),
      start: program(`${ZOO}\n${cpp`struct Dog : Animal {
  std::string sound() const override { return "Woof"; }
};`}`, cpp`std::vector<Animal> zoo;
zoo.push_back(Cat{});
zoo.push_back(Dog{});
for (const auto& a : zoo) {
  std::cout << a.sound() << " ";
}`, 'memory', 'string', 'vector'),
      solution: program(`${ZOO}\n${cpp`struct Dog : Animal {
  std::string sound() const override { return "Woof"; }
};`}`, cpp`std::vector<std::unique_ptr<Animal>> zoo;
zoo.push_back(std::make_unique<Cat>());
zoo.push_back(std::make_unique<Dog>());
for (const auto& a : zoo) {
  std::cout << a->sound() << " ";
}`, 'memory', 'string', 'vector'),
      hints: [t('`std::vector<std::unique_ptr<Animal>> zoo;`', '`std::vector<std::unique_ptr<Animal>> zoo;`'), t('`std::make_unique<Cat>()`, and `a->sound()` with an arrow.', '`std::make_unique<Cat>()`، و`a->sound()` بالسهم.')],
      check: { cases: [{ output: 'Meow Woof' }] },
      done: t('All addresses have the same size, whatever stands at the other end. That is why this fits.', 'كل العناوين نفس المقاس، أيًا كان اللي واقف في الناحية التانية. عشان كده كله بيدخل.'),
    },
    {
      id: 'prevent',
      kind: 'idea',
      title: t('Make it impossible', 'خليها مستحيلة'),
      body: p(
        [
          'Two ways to never be sliced again:',
          '- An **abstract** base. Nobody can create an `Animal`, so nobody can copy a cat into one. One more reason for `= 0`.\n- Forbid copying in the base: `Animal(const Animal&) = delete;`.',
          'Want a real copy of something you only know as an `Animal&`? Then the object has to do it itself, with a virtual function, usually called `clone()`.',
        ],
        [
          'طريقتين عشان ماتتقصش تاني أبدًا:',
          '- ‏base تبقى **abstract**. محدش يقدر يعمل `Animal`، فمحدش يقدر ينسخ قطة جواها. وده سبب كمان لـ `= 0`.\n- امنع النسخ في الـ base: `Animal(const Animal&) = delete;`.',
          'طب عايز نسخة بجد من حاجة إنت عارفها كـ `Animal&` بس؟ يبقى الـ object نفسه لازم يعملها، بـ virtual function اسمها عادةً `clone()`.',
        ],
      ),
    },
    {
      id: 'clone',
      kind: 'code',
      mode: 'write',
      title: t('Clone it', 'استنسخها'),
      body: t('Give `Circle` and `Square` a `clone()` that returns a `std::unique_ptr<Shape>` holding a copy of themselves. Expected: `circle 5 square 2`.', 'ادّي `Circle` و`Square` دالة `clone()` بترجّع `std::unique_ptr<Shape>` جواه نسخة من نفسهم. المتوقع: `circle 5 square 2`.'),
      start: program(cpp`struct Shape {
  virtual ~Shape() = default;
  virtual void show() const = 0;
  virtual std::unique_ptr<Shape> clone() const = 0;
};
struct Circle : Shape {
  int r;
  explicit Circle(int n) : r{n} {}
  void show() const override { std::cout << "circle " << r << " "; }

};
struct Square : Shape {
  int side;
  explicit Square(int n) : side{n} {}
  void show() const override { std::cout << "square " << side << " "; }

};`, cpp`Circle c{5};
Square s{2};
const Shape* all[2] = {&c, &s};
for (const Shape* x : all) {
  std::unique_ptr<Shape> copy = x->clone();
  copy->show();
}`, 'memory'),
      solution: program(cpp`struct Shape {
  virtual ~Shape() = default;
  virtual void show() const = 0;
  virtual std::unique_ptr<Shape> clone() const = 0;
};
struct Circle : Shape {
  int r;
  explicit Circle(int n) : r{n} {}
  void show() const override { std::cout << "circle " << r << " "; }
  std::unique_ptr<Shape> clone() const override {
    return std::make_unique<Circle>(*this);
  }
};
struct Square : Shape {
  int side;
  explicit Square(int n) : side{n} {}
  void show() const override { std::cout << "square " << side << " "; }
  std::unique_ptr<Shape> clone() const override {
    return std::make_unique<Square>(*this);
  }
};`, cpp`Circle c{5};
Square s{2};
const Shape* all[2] = {&c, &s};
for (const Shape* x : all) {
  std::unique_ptr<Shape> copy = x->clone();
  copy->show();
}`, 'memory'),
      hints: [t('`*this` is the whole object, and the copy constructor does the rest.', '`*this` هو الـ object كله، والـ copy constructor بيكمّل.'), t('`return std::make_unique<Circle>(*this);`', '`return std::make_unique<Circle>(*this);`')],
      check: { cases: [{ output: 'circle 5 square 2' }], calls: [{ code: 'Circle c{1}; auto d = c.clone(); c.r = 9; d->show(); d->clone()->show();', prints: 'circle 1 circle 1' }] },
      done: t('Each one knows its own type, so each can copy itself completely.', 'كل واحد عارف نوعه، فكل واحد يقدر ينسخ نفسه كاملة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`Animal a = cat;` copies only the base part.', '`Animal a = cat;` بتنسخ الجزء بتاع الـ base بس.'),
        t('Hand over by `Base&`, collect as `unique_ptr<Base>`.', 'سلّم بـ `Base&`، واجمع كـ `unique_ptr<Base>`.'),
        t('Abstract bases cannot be sliced into.', 'الـ base الـ abstract مستحيل يحصل فيها slicing.'),
        t('For real copies there is `clone()`.', 'وللنسخ الحقيقي فيه `clone()`.'),
      ],
      next: t('Next: and if you really need to know who it is?', 'اللي جاي: طب ولو فعلًا محتاج تعرف ده مين؟'),
    },
  ],
};
