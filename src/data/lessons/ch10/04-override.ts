import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const overrideFinal: Lesson = {
  id: 'c10-override',
  title: t('override: check me, please', 'override: راجع ورايا'),
  shortTitle: 'override & final',
  goal: t('Let the compiler catch functions that only almost match.', 'خلي الـ compiler يمسك الدوال اللي شبه بعض بس مش زي بعض.'),
  xp: 55,
  steps: [
    {
      id: 'almost',
      kind: 'predict',
      title: t('Almost the same', 'تقريبًا نفسها'),
      body: t('Compare the two `speak` lines closely.', 'قارن سطرين `speak` كويس.'),
      code: program(cpp`struct Animal {
  virtual void speak() const { std::cout << "..."; }
};
struct Cat : Animal {
  void speak() { std::cout << "Meow"; }
};`, cpp`Cat c;
const Animal& a = c;
a.speak();`),
      options: [
        { screen: 'Meow', why: t('Look at the ends of the lines: `const` is missing in `Cat`.', 'بص على آخر السطرين: `const` ناقصة في `Cat`.') },
        { screen: '...', why: t('Without `const` it is a **different** function with the same name. It replaces nothing. No error, no crash, just a silent cat.', 'من غير `const` دي دالة **تانية** بنفس الاسم. ومش بتبدّل حاجة. لا error ولا crash، قطة ساكتة وخلاص.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('Unfortunately it does. That is what makes this bug so nasty.', 'للأسف بيـ compile. وده اللي بيخلي الـ bug ده رخم.') },
      ],
      answer: 1,
    },
    {
      id: 'idea',
      kind: 'idea',
      title: t('Say what you mean', 'قول قصدك إيه'),
      body: p(
        [
          'Write `override` at the end, and you tell the compiler: "I believe this replaces a virtual function of the base. **If not, stop me.**"',
          'It changes nothing about the program itself. It only turns a silent mistake into a loud one. So write it **every time**. Then `virtual` in front is not needed there any more.',
        ],
        [
          'اكتب `override` في الآخر، وكده بتقول للـ compiler: "أنا فاكر إن دي بتبدّل virtual function من الـ base. **لو لأ، وقّفني.**"',
          'مش بتغيّر أي حاجة في البرنامج نفسه. بتحوّل بس الغلطة الساكتة لغلطة بصوت عالي. فاكتبها **كل مرة**. وساعتها مش محتاج `virtual` في الأول هناك.',
        ],
      ),
    },
    {
      id: 'fix-const',
      kind: 'code',
      mode: 'fix',
      title: t('Now it speaks up', 'دلوقتي بيتكلم'),
      body: t('The same bug with `override`. Read the message, then make the line match. Expected: `Meow`.', 'نفس الـ bug بس مع `override`. اقرا الرسالة وخلي السطر يبقى زي التاني. المتوقع: `Meow`.'),
      start: program(cpp`struct Animal {
  virtual void speak() const { std::cout << "..."; }
};
struct Cat : Animal {
  void speak() override { std::cout << "Meow"; }
};`, cpp`Cat c;
const Animal& a = c;
a.speak();`),
      solution: program(cpp`struct Animal {
  virtual void speak() const { std::cout << "..."; }
};
struct Cat : Animal {
  void speak() const override { std::cout << "Meow"; }
};`, cpp`Cat c;
const Animal& a = c;
a.speak();`),
      hints: [t('Everything before the `{` must be the same: name, parameters, `const`.', 'كل اللي قبل `{` لازم يبقى زي بعض: الاسم والـ parameters و`const`.'), t('`void speak() const override`', '`void speak() const override`')],
      check: { cases: [{ output: 'Meow' }], uses: [{ code: 'override', say: t('Keep the word `override`.', 'سيب كلمة `override`.') }] },
      done: t('"marked override, but does not override": one of the friendliest errors in C++.', '"marked override, but does not override": من ألطف الـ errors في ‎C++‎.'),
    },
    {
      id: 'typo',
      kind: 'anatomy',
      stacked: true,
      title: t('What has to match', 'إيه اللي لازم يتطابق'),
      body: t('The base says `virtual int price(int amount) const;`. Which of these replace it?', 'الـ base بتقول `virtual int price(int amount) const;`. مين من دول بيبدّلها؟'),
      parts: [
        { code: 'int price(int n) const override', name: t('Yes', 'آه'), says: t('The name of a parameter does not matter.', 'اسم الـ parameter مش مهم.') },
        { code: 'int price(double n) const', name: t('No: parameter type', 'لأ: نوع الـ parameter'), says: t('A new function next to the old one.', 'دالة جديدة جنب القديمة.') },
        { code: 'int Price(int n) const', name: t('No: capital letter', 'لأ: حرف كبير'), says: t('A different name.', 'اسم تاني.') },
        { code: 'double price(int n) const', name: t('Error: return type', 'error: نوع الرجوع'), says: t('This one the compiler refuses even without `override`.', 'دي الـ compiler بيرفضها حتى من غير `override`.') },
      ],
    },
    {
      id: 'extend',
      kind: 'watch',
      title: t('Do more, not something else', 'زوّد، ماتغيّرش'),
      body: t('Often you want the old behaviour **and** a bit more. `Base::function()` calls the replaced version.', 'كتير بتبقى عايز السلوك القديم **وفوقه** حاجة. ‏`Base::function()` بتنادي النسخة اللي اتبدّلت.'),
      code: program(cpp`struct Order {
  virtual int price() const { return 100; }
  virtual ~Order() = default;
};
struct Express : Order {
  int price() const override { return Order::price() + 30; }
};
struct Gift : Express {
  int price() const override { return Express::price() + 15; }
};`, cpp`Gift g;
const Order& o = g;
std::cout << o.price();`),
      after: t('If the basic price goes up, both follow.', 'لو السعر الأساسي زاد، الاتنين هيمشوا وراه.'),
    },
    {
      id: 'final',
      kind: 'idea',
      title: t('final: the line ends here', 'final: السلسلة بتخلص هنا'),
      body: p(
        [
          '`class Cat final : public Animal`: nobody may derive from `Cat`. `void speak() const final`: nobody further down may replace this one.',
          'You need it rarely. It is useful when a class was never meant to be extended. As a bonus the compiler can call such functions directly, without the table.',
        ],
        [
          '`class Cat final : public Animal`: محدش يقدر يورث من `Cat`. و`void speak() const final`: محدش تحت يقدر يبدّل دي.',
          'مش هتحتاجها كتير. بتفيد لو الـ class مش معمولة عشان حد يورث منها. وكمان الـ compiler يقدر ينادي الدوال دي على طول من غير الجدول.',
        ],
      ),
      code: program(cpp`struct Shape {
  virtual int sides() const { return 0; }
  virtual ~Shape() = default;
};
struct Square final : Shape {
  int sides() const override { return 4; }
};`, cpp`Square s;
const Shape& any = s;
std::cout << any.sides();`),
    },
    {
      id: 'final-error',
      kind: 'predict',
      title: t('A cube from a square?', 'مكعب من مربع؟'),
      body: t('`Square` is `final`.', '`Square` عليها `final`.'),
      code: program(cpp`struct Shape {
  virtual int sides() const { return 0; }
};
struct Square final : Shape {
  int sides() const override { return 4; }
};
struct Cube : Square {
  int sides() const override { return 6; }
};`, cpp`Cube c;
std::cout << c.sides();`),
      options: [
        { screen: '6', why: t('It would be 6 without `final`.', 'كانت هتبقى 6 من غير `final`.') },
        { screen: '4', why: t('`final` does not turn anything off silently.', '`final` مش بتقفل حاجة في السر.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('Nobody may derive from a `final` class. (And a cube is not a square anyway.)', 'محدش يقدر يورث من `final` class. (والمكعب أصلًا مش مربع.)') },
      ],
      answer: 2,
    },
    {
      id: 'messages',
      kind: 'code',
      mode: 'write',
      title: t('Three notifications', '3 إشعارات'),
      body: t('Write `Email` and `Sms`, both from `Message`. `Email` puts `Mail: ` in front, `Sms` cuts everything after 5 characters. Use what the base gives you, and write `override`.\n\nExpected: `hello world`, `Mail: hello world`, `hello`.', 'اكتب `Email` و`Sms` والاتنين من `Message`. ‏`Email` بتحط `Mail: ` في الأول، و`Sms` بتقص كل اللي بعد 5 حروف. استخدم اللي الـ base مدياهولك، واكتب `override`.\n\nالمتوقع: `hello world` و`Mail: hello world` و`hello`.'),
      start: program(cpp`class Message {
 public:
  explicit Message(const std::string& t) : text{t} {}
  virtual ~Message() = default;
  virtual std::string show() const { return text; }

 private:
  std::string text;
};

// Write Email and Sms here

void print(const Message& m) {
  std::cout << m.show() << "\n";
}`, cpp`print(Message{"hello world"});
print(Email{"hello world"});
print(Sms{"hello world"});`, 'string'),
      solution: program(cpp`class Message {
 public:
  explicit Message(const std::string& t) : text{t} {}
  virtual ~Message() = default;
  virtual std::string show() const { return text; }

 private:
  std::string text;
};

class Email : public Message {
 public:
  using Message::Message;
  std::string show() const override {
    return "Mail: " + Message::show();
  }
};

class Sms : public Message {
 public:
  using Message::Message;
  std::string show() const override {
    return Message::show().substr(0, 5);
  }
};

void print(const Message& m) {
  std::cout << m.show() << "\n";
}`, cpp`print(Message{"hello world"});
print(Email{"hello world"});
print(Sms{"hello world"});`, 'string'),
      hints: [t('`using Message::Message;` brings the constructor along.', '`using Message::Message;` بتجيب الـ constructor معاها.'), t('`return "Mail: " + Message::show();`', '`return "Mail: " + Message::show();`'), t('`Message::show().substr(0, 5)`', '`Message::show().substr(0, 5)`')],
      check: { cases: [{ output: 'hello world\nMail: hello world\nhello' }], calls: [{ code: 'print(Sms{"hi"}); print(Email{"x"}); const Message& m = Sms{"abcdefg"}; std::cout << m.show();', prints: 'hi\nMail: x\nabcde' }], uses: [{ code: 'override', say: t('Mark both with `override`.', 'علّم على الاتنين بـ `override`.') }] },
      done: t('`text` is private, and the derived classes never needed it. `Message::show()` was enough.', '`text` ‏private، والـ derived classes ماحتاجوهاش أصلًا. ‏`Message::show()` كانت كفاية.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`override` at the end, every single time.', '`override` في الآخر، كل مرة من غير استثناء.'),
        t('Name, parameters and `const` have to match exactly.', 'الاسم والـ parameters و`const` لازم يتطابقوا بالظبط.'),
        t('`Base::function()` runs the replaced version.', '`Base::function()` بتشغّل النسخة اللي اتبدّلت.'),
        t('`final` ends the line.', '`final` بتقفل السلسلة.'),
      ],
      next: t('Next: what does "an animal" say, without being any particular one?', 'اللي جاي: "حيوان" كده وخلاص، من غير ما يبقى حيوان بعينه، صوته إيه؟'),
    },
  ],
};
