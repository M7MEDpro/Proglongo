import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const SHAPE = cpp`class Shape {
 public:
  virtual ~Shape() = default;
  virtual double area() const = 0;
};`;

export const abstractClasses: Lesson = {
  id: 'c10-abstract',
  title: t('Only a contract', 'مجرد عقد'),
  shortTitle: 'Abstract classes',
  goal: t('Say what every shape must be able to do, without saying how.', 'قول كل شكل لازم يعرف يعمل إيه، من غير ما تقول إزاي.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Draw me "a shape"', 'ارسملي "شكل"'),
      body: p(
        [
          'You can draw a circle or a square. But just "a shape"? And what is its area? There is no answer, and `return 0;` would be a lie that somebody adds up later.',
          'For that there is `= 0`: "every shape **has** an area, but I cannot tell you which. Whoever derives from me has to." Such a function is called **pure virtual**. A class with at least one of them is **abstract**: nobody can create an object of it.',
        ],
        [
          'تعرف ترسم دايرة أو مربع. طب "شكل" كده وخلاص؟ ومساحته كام؟ مفيش إجابة، و`return 0;` هتبقى كدبة حد هيجمعها بعدين.',
          'عشان كده فيه `= 0`: "كل شكل **ليه** مساحة، بس أنا ماقدرش أقولك كام. اللي هيورث مني لازم يقول." الدالة دي اسمها **pure virtual**. وأي class فيها واحدة منهم على الأقل بتبقى **abstract**: محدش يقدر يعمل منها object.',
        ],
      ),
      code: program(`${SHAPE}\n${cpp`class Square : public Shape {
 public:
  explicit Square(double s) : side{s} {}
  double area() const override { return side * side; }

 private:
  double side;
};`}`, cpp`Square s{3};
const Shape& any = s;
std::cout << any.area();`),
    },
    {
      id: 'create',
      kind: 'predict',
      title: t('Just a shape', 'شكل وخلاص'),
      body: t('What happens with an object of the abstract class?', 'إيه اللي هيحصل لو عملت object من الـ abstract class؟'),
      code: program(SHAPE, cpp`Shape s;
std::cout << s.area();`),
      options: [
        { screen: '0', why: t('`= 0` does not mean "returns 0". It means "there is no body".', '`= 0` مش معناها "بترجّع 0". معناها "مفيش جسم".') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('"cannot declare variable to be of abstract type". The question about the area can never reach a shape without an answer.', '"cannot declare variable to be of abstract type". يعني سؤال المساحة مستحيل يوصل لشكل معندوش إجابة.') },
        { screen: '', why: t('It never starts.', 'مش بيبدأ أصلًا.') },
      ],
      answer: 1,
    },
    {
      id: 'interface',
      kind: 'anatomy',
      stacked: true,
      title: t('A pure interface', 'interface صافي'),
      body: t('If a class consists **only** of such functions, it is an interface: a contract without any data.', 'لو الـ class **كلها** دوال من دول، تبقى interface: عقد من غير أي بيانات.'),
      parts: [
        { code: 'class Printer {', name: t('The contract', 'العقد'), says: t('Whoever signs it (derives from it) can be used wherever a printer is wanted.', 'اللي يمضيه (يورث منه) ينفع يتستخدم في أي مكان محتاج printer.') },
        { code: '  virtual ~Printer() = default;', name: t('Always there', 'دايمًا موجود'), says: t('The next lesson tells you why.', 'الدرس الجاي هيقولك ليه.') },
        { code: '  virtual void print(const std::string& s) = 0;', name: t('A duty', 'التزام'), says: t('Has to be fulfilled, or the derived class is abstract too.', 'لازم يتنفذ، وإلا الـ derived class تبقى abstract هي كمان.') },
        { code: '};', name: t('No data', 'مفيش بيانات'), says: t('So nobody inherits anything they do not need.', 'فمحدش بيورث حاجة مش محتاجها.') },
      ],
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('The report does not care', 'التقرير مش فارق معاه'),
      body: t('`report` only knows the contract. Once it goes to the screen, once into a list, which is very handy for tests.', '`report` عارفة العقد بس. مرة بيروح للشاشة ومرة لقايمة، وده مفيد جدًا في الاختبارات.'),
      code: program(cpp`struct Printer {
  virtual ~Printer() = default;
  virtual void print(const std::string& s) = 0;
};
struct Screen : Printer {
  void print(const std::string& s) override {
    std::cout << s << "\n";
  }
};
struct Memory : Printer {
  std::vector<std::string> lines;
  void print(const std::string& s) override {
    lines.push_back(s);
  }
};

void report(Printer& out, int sold) {
  out.print("sold: " + std::to_string(sold));
}`, cpp`Screen screen;
Memory memory;
report(screen, 3);
report(memory, 8);
std::cout << memory.lines[0].size();`, 'string', 'vector'),
      after: t('This is how large programs stay testable: the real thing outside, a stand-in inside the test.', 'كده البرامج الكبيرة بتفضل قابلة للاختبار: الحقيقي بره، وبديل ليه جوه الاختبار.'),
    },
    {
      id: 'forgot',
      kind: 'code',
      mode: 'fix',
      title: t('Contract not fulfilled', 'العقد ماتنفذش'),
      body: t('The compiler refuses to create a `Circle`. Read which duty is missing. (The perimeter of a circle: 2 × 3 × r will do here.) Expected: `12 12`.', 'الـ compiler رافض يعمل `Circle`. اقرا أنهي التزام ناقص. (محيط الدايرة هنا: 2 × 3 × r كفاية.) المتوقع: `12 12`.'),
      start: program(cpp`struct Shape {
  virtual ~Shape() = default;
  virtual int area() const = 0;
  virtual int perimeter() const = 0;
};
struct Circle : Shape {
  int r;
  explicit Circle(int radius) : r{radius} {}
  int area() const override { return 3 * r * r; }
};`, cpp`Circle c{2};
std::cout << c.area() << " " << c.perimeter();`),
      solution: program(cpp`struct Shape {
  virtual ~Shape() = default;
  virtual int area() const = 0;
  virtual int perimeter() const = 0;
};
struct Circle : Shape {
  int r;
  explicit Circle(int radius) : r{radius} {}
  int area() const override { return 3 * r * r; }
  int perimeter() const override { return 2 * 3 * r; }
};`, cpp`Circle c{2};
std::cout << c.area() << " " << c.perimeter();`),
      hints: [t('`perimeter` is still pure.', '`perimeter` لسه pure.'), t('`int perimeter() const override { return 2 * 3 * r; }`', '`int perimeter() const override { return 2 * 3 * r; }`')],
      check: { cases: [{ output: '12 12' }], calls: [{ code: 'Circle c{5}; const Shape& s = c; std::cout << s.perimeter();', prints: '30' }] },
      done: t('Add a duty to the contract, and the compiler lists every class that does not fulfil it yet. A free to-do list.', 'زوّد التزام في العقد، والـ compiler هيعدّلك كل class لسه مانفذتوش. قايمة مهام ببلاش.'),
    },
    {
      id: 'template-method',
      kind: 'idea',
      title: t('Half and half', 'نص ونص'),
      body: p(
        [
          'An abstract class may also have finished functions and data. A nice pattern: the base fixes the **order of the steps**, the children fill in the steps.',
          'You saw it with `introduce()` calling `job()`. It is called the **template method** (nothing to do with templates).',
        ],
        [
          'الـ abstract class ممكن يبقى فيها دوال جاهزة وبيانات كمان. وفيه نمط حلو: الـ base بتثبّت **ترتيب الخطوات**، والولاد بيملوا الخطوات نفسها.',
          'شفته مع `introduce()` وهي بتنادي `job()`. اسمه **template method** (ومالوش علاقة بالـ templates).',
        ],
      ),
      code: program(cpp`class Drink {
 public:
  virtual ~Drink() = default;
  void make() const {
    std::cout << "boil water, ";
    addMain();
    std::cout << ", pour\n";
  }

 private:
  virtual void addMain() const = 0;
};
class Tea : public Drink {
  void addMain() const override { std::cout << "tea bag"; }
};
class Coffee : public Drink {
  void addMain() const override { std::cout << "coffee"; }
};`, cpp`Tea{}.make();
Coffee{}.make();`),
      after: t('A private virtual function may be replaced, even though it cannot be called from outside.', 'الـ virtual function الـ private ينفع تتبدّل، مع إنها ماينفعش تتنادى من بره.'),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Payment methods', 'طرق الدفع'),
      body: t('Write the abstract class `Payment` with `pay(int amount)`, which returns `bool`. Then `Cash` with limited money (constructor): it pays while there is enough. And `Card`: it always pays, but nothing above 500.\n\nExpected: `1 0 1 0`.', 'اكتب الـ abstract class ‏`Payment` فيها `pay(int amount)` بترجّع `bool`. وبعدها `Cash` معاها فلوس محدودة (constructor): بتدفع طول ما فيه كفاية. و`Card`: بتدفع دايمًا، بس مش أكتر من 500.\n\nالمتوقع: `1 0 1 0`.'),
      start: program(cpp`// Write Payment, Cash and Card here

void buy(Payment& p, int price) {
  std::cout << p.pay(price) << " ";
}`, cpp`Cash wallet{100};
Card visa;
buy(wallet, 80);
buy(wallet, 80);
buy(visa, 500);
buy(visa, 501);`),
      solution: program(cpp`class Payment {
 public:
  virtual ~Payment() = default;
  virtual bool pay(int amount) = 0;
};

class Cash : public Payment {
 public:
  explicit Cash(int m) : money{m} {}
  bool pay(int amount) override {
    if (amount > money) return false;
    money -= amount;
    return true;
  }

 private:
  int money;
};

class Card : public Payment {
 public:
  bool pay(int amount) override {
    return amount <= 500;
  }
};

void buy(Payment& p, int price) {
  std::cout << p.pay(price) << " ";
}`, cpp`Cash wallet{100};
Card visa;
buy(wallet, 80);
buy(wallet, 80);
buy(visa, 500);
buy(visa, 501);`),
      hints: [t('`virtual bool pay(int amount) = 0;`, without `const`, because cash gets less.', '`virtual bool pay(int amount) = 0;` من غير `const`، لأن الكاش بينقص.'), t('Both derived classes write `bool pay(int amount) override`.', 'الاتنين الوارثين يكتبوا `bool pay(int amount) override`.')],
      check: { cases: [{ output: '1 0 1 0' }], calls: [{ code: 'Cash c{10}; Card d; Payment* all[2] = {&c, &d}; for (Payment* p : all) std::cout << p->pay(10) << p->pay(1);', prints: '1011' }], uses: [{ code: ['= 0 ;', '= 0;'], say: t('`pay` in `Payment` should be pure virtual: `= 0;`', '`pay` اللي في `Payment` تبقى pure virtual: ‏`= 0;`') }] },
      done: t('The shop works with every way of paying, even those that nobody has invented yet.', 'المحل شغال مع أي طريقة دفع، حتى اللي لسه محدش اخترعها.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`virtual … = 0;` is a duty without a body.', '`virtual … = 0;` التزام من غير جسم.'),
        t('With one of them the class is abstract: no objects.', 'بواحدة منهم الـ class بتبقى abstract: مفيش objects.'),
        t('A class made only of duties is an interface.', 'الـ class اللي كلها التزامات هي interface.'),
        t('Write functions against the contract, not against one class.', 'اكتب دوالك على العقد، مش على class بعينها.'),
      ],
      next: t('Next: why that destructor is always there.', 'اللي جاي: ليه الـ destructor ده دايمًا موجود.'),
    },
  ],
};
