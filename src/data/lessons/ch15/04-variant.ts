import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const OVER = cpp`template <typename... Fs>
struct overloaded : Fs... {
  using Fs::operator()...;
};`;
const SHAPES = cpp`struct Circle { double radius; };
struct Rect { double w, h; };
using Shape = std::variant<Circle, Rect>;`;

export const variantLesson: Lesson = {
  id: 'c15-variant',
  title: t('One of these, and I know which', 'واحد من دول، وعارف أنهي'),
  shortTitle: 'std::variant & visit',
  goal: t('Store one of several types safely, and handle every case.', 'خزّن نوع من كذا نوع بأمان، واتعامل مع كل الحالات.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The lunch box', 'علبة الغدا'),
      body: p(
        [
          'In the lunch box there is a sandwich **or** a banana **or** a yoghurt. Exactly one, never two, and before you put a spoon in, you want to know which.',
          '`std::variant<Sandwich, Banana, Yoghurt> lunch;`',
          'It always holds **exactly one** of the listed types and remembers which. Unlike `std::optional` (something or nothing) and unlike inheritance: all types are known from the start, there is no `new` and no pointers.',
        ],
        [
          'في علبة الغدا ساندوتش **أو** موزة **أو** زبادي. واحد بالظبط، مش اتنين، وقبل ما تحط المعلقة عايز تعرف أنهي.',
          '`std::variant<Sandwich, Banana, Yoghurt> lunch;`',
          'دايمًا جواها **واحد بالظبط** من الأنواع المكتوبة، وفاكرة أنهي. مش زي `std::optional` (حاجة أو مفيش)، ومش زي الـ inheritance: كل الأنواع معروفة من الأول، ومن غير `new` ولا pointers.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Fill, ask, take', 'املا واسأل وخد'),
      body: t('Assigning a new type throws the old value away.', 'لما تحط نوع جديد القيمة القديمة بتترمي.'),
      code: program('', cpp`std::variant<int, std::string> id = 42;
std::cout << id.index() << " " << std::get<int>(id) << "\n";

id = std::string("guest");
if (std::holds_alternative<std::string>(id)) {
  std::cout << id.index() << " " << std::get<std::string>(id) << "\n";
}

if (int* n = std::get_if<int>(&id)) {
  std::cout << "a number: " << *n;
} else {
  std::cout << "not a number";
}`, 'string', 'variant'),
      after: t('`index()`: which number in the list. `holds_alternative<T>`: is it a `T`? `get_if<T>`: a pointer to it, or `nullptr`.', '`index()`: رقم كام في القايمة. `holds_alternative<T>`: هي `T`؟ و`get_if<T>`: ‏pointer عليها، أو `nullptr`.'),
    },
    {
      id: 'wrong',
      kind: 'predict',
      title: t('Asked for the wrong one', 'طلبت الغلط'),
      body: t('There is a text inside, but the program wants an `int`.', 'جواها نص، بس البرنامج عايز `int`.'),
      code: program('', cpp`std::variant<int, std::string> v = std::string("7");
try {
  std::cout << std::get<int>(v);
} catch (const std::bad_variant_access&) {
  std::cout << "no int in here";
}`, 'string', 'variant'),
      options: [
        { screen: 'no int in here', why: t('`std::get` checks and throws. No garbage as with the old `union` from C.', '`std::get` بتتأكد وبترمي. ومفيش زبالة زي الـ `union` القديمة بتاعة C.') },
        { screen: '7', why: t('It does not convert, it only hands out what is there.', 'هي مابتحوّلش، بتدي اللي موجود بس.') },
        { screen: '0', why: t('It would rather throw than invent a value.', 'ترمي أحسن ما تخترع قيمة.') },
      ],
      answer: 0,
    },
    {
      id: 'visit',
      kind: 'watch',
      title: t('visit: one answer for each type', 'visit: إجابة لكل نوع'),
      body: t('`std::visit` calls your function with whatever is inside. With `if constexpr` or overloads you give each type its own answer.', '`std::visit` بتنادي الدالة بتاعتك باللي جواها أيًا كان. وبـ `if constexpr` أو overloads بتدي كل نوع إجابته.'),
      code: program(cpp`${SHAPES}

struct Area {
  double operator()(const Circle& c) const { return 3.14 * c.radius * c.radius; }
  double operator()(const Rect& r) const { return r.w * r.h; }
};`, cpp`std::vector<Shape> shapes{Circle{2}, Rect{3, 4}};
for (const Shape& s : shapes) {
  std::cout << std::visit(Area{}, s) << "\n";
}`, 'variant', 'vector'),
      after: t('Forget one type, and it does not compile! With an `if` chain nobody would tell you.', 'انسى نوع، ومش هيعمل compile! ومع سلسلة `if` محدش كان هيقولك.'),
    },
    {
      id: 'overloaded',
      kind: 'watch',
      title: t('The famous three lines', 'التلات سطور المشهورة'),
      body: t('A struct for every visit is a lot of writing. With `overloaded` you glue several lambdas into one object. You know every part of it from chapter 14: a pack, and it inherits from all of them.', 'struct لكل visit كتابة كتير. بـ `overloaded` بتلزق كذا lambda في object واحد. وإنت عارف كل حتة فيها من فصل 14: ‏pack، وبتورث منهم كلهم.'),
      code: program(cpp`${OVER}

using Value = std::variant<int, double, std::string>;`, cpp`for (Value v : {Value(5), Value(2.5), Value(std::string("hi"))}) {
  std::visit(overloaded{
    [](int n) { std::cout << "whole number " << n << "\n"; },
    [](double d) { std::cout << "decimal " << d << "\n"; },
    [](const std::string& s) { std::cout << "text of " << s.size() << "\n"; },
  }, v);
}`, 'string', 'variant'),
      after: t('Copy these lines into your toolbox, everybody does. A lambda with `(const auto&)` at the end means "all the rest".', 'انسخ السطور دي في عدّتك، كله بيعمل كده. و lambda فيها `(const auto&)` في الآخر معناها "أي حاجة تانية".'),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Payments', 'الدفع'),
      body: t('Write `describe(payment)` with `std::visit` and `overloaded`: `cash 50`, `card *1234`, `free`. Expected: `cash 50, card *1234, free`.', 'اكتب `describe(payment)` بـ `std::visit` و`overloaded`: ‏`cash 50` و`card *1234` و`free`. المتوقع: `cash 50, card *1234, free`.'),
      start: program(cpp`${OVER}

struct Cash { int amount; };
struct Card { std::string lastDigits; };
struct Free {};
using Payment = std::variant<Cash, Card, Free>;

std::string describe(const Payment& p) {
  return "";
}`, cpp`std::cout << describe(Cash{50}) << ", " << describe(Card{"1234"}) << ", " << describe(Free{});`, 'string', 'variant'),
      solution: program(cpp`${OVER}

struct Cash { int amount; };
struct Card { std::string lastDigits; };
struct Free {};
using Payment = std::variant<Cash, Card, Free>;

std::string describe(const Payment& p) {
  return std::visit(overloaded{
    [](const Cash& c) { return "cash " + std::to_string(c.amount); },
    [](const Card& c) { return "card *" + c.lastDigits; },
    [](const Free&) { return std::string("free"); },
  }, p);
}`, cpp`std::cout << describe(Cash{50}) << ", " << describe(Card{"1234"}) << ", " << describe(Free{});`, 'string', 'variant'),
      hints: [t('`return std::visit(overloaded{ [](const Cash& c) { … }, … }, p);`', '`return std::visit(overloaded{ [](const Cash& c) { … }, … }, p);`'), t('All lambdas must return the **same** type: `std::string("free")`, not just `"free"`.', 'كل الـ lambdas لازم ترجّع **نفس** النوع: `std::string("free")` مش `"free"` بس.')],
      check: { cases: [{ output: 'cash 50, card *1234, free' }], calls: [{ code: 'Payment p = Card{"9"}; std::cout << describe(p); p = Cash{7}; std::cout << describe(p);', prints: 'card *9cash 7' }], uses: [{ code: 'std::visit', say: t('Use `std::visit`.', 'استخدم `std::visit`.') }] },
      done: t('If somebody adds a `Voucher` later, the compiler lists every place that still has to learn it.', 'لو حد ضاف `Voucher` بعدين، الـ compiler هيعددلك كل مكان لسه محتاج يعرفه.'),
    },
    {
      id: 'which',
      kind: 'idea',
      title: t('variant or virtual?', 'variant ولا virtual؟'),
      body: p(
        [
          'Both solve "different kinds of things in one list".',
          '- **variant**: the kinds are fixed, the **operations** keep growing (area, draw, save…). Everything lies side by side in memory, that is fast.\n- **virtual** (chapter 10): the operations are fixed, the **kinds** keep growing, also from other people\'s code.',
          'And if "nothing yet" shall be possible: put `std::monostate` first, or take a `std::optional`.',
        ],
        [
          'الاتنين بيحلوا "أنواع مختلفة في قايمة واحدة".',
          '- **variant**: الأنواع ثابتة، و**العمليات** بتزيد (المساحة والرسم والحفظ…). وكله جنب بعضه في الذاكرة، وده سريع.\n- **virtual** (فصل 10): العمليات ثابتة، و**الأنواع** بتزيد، حتى من كود ناس تانية.',
          'ولو ممكن يبقى "لسه مفيش": حط `std::monostate` في الأول، أو خد `std::optional`.',
        ],
      ),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('A calculator that explains', 'آلة حاسبة بتشرح'),
      body: t('Write `divide(a, b)`: returns a `std::variant<int, std::string>`: the result or a reason (`"by zero"`). And `show(result)`: `= 4` or `error: by zero`. And `errors(results)`: how many went wrong. Expected: `= 4 | error: by zero | 1`.', 'اكتب `divide(a, b)`: بترجّع `std::variant<int, std::string>`: الناتج أو السبب (`"by zero"`). و`show(result)`: ‏`= 4` أو `error: by zero`. و`errors(results)`: كام واحدة غلطت. المتوقع: `= 4 | error: by zero | 1`.'),
      start: program(cpp`using Result = std::variant<int, std::string>;`, cpp`std::vector<Result> all{divide(8, 2), divide(1, 0)};
std::cout << show(all[0]) << " | " << show(all[1]) << " | " << errors(all);`, 'string', 'variant', 'vector'),
      solution: program(cpp`using Result = std::variant<int, std::string>;

Result divide(int a, int b) {
  if (b == 0) return std::string("by zero");
  return a / b;
}

std::string show(const Result& r) {
  if (const int* n = std::get_if<int>(&r)) return "= " + std::to_string(*n);
  return "error: " + std::get<std::string>(r);
}

int errors(const std::vector<Result>& all) {
  int n = 0;
  for (const Result& r : all) {
    if (std::holds_alternative<std::string>(r)) n++;
  }
  return n;
}`, cpp`std::vector<Result> all{divide(8, 2), divide(1, 0)};
std::cout << show(all[0]) << " | " << show(all[1]) << " | " << errors(all);`, 'string', 'variant', 'vector'),
      hints: [t('`if (b == 0) return std::string("by zero");` and else simply `return a / b;`', '`if (b == 0) return std::string("by zero");` وغير كده `return a / b;` وخلاص'), t('For two types `std::get_if` is shorter than `visit`.', 'لنوعين `std::get_if` أقصر من `visit`.')],
      check: { cases: [{ output: '= 4 | error: by zero | 1' }], calls: [{ code: 'std::cout << show(divide(-9, 3)) << show(Result(std::string("x"))) << errors({}) << errors({divide(0, 0), divide(0, 1), divide(5, 0)});', prints: '= -3error: x02' }] },
      done: t('Result **or** reason: C++23 has a ready type for this, `std::expected<int, std::string>`.', 'الناتج **أو** السبب: ‎C++23‎ عندها نوع جاهز لده: `std::expected<int, std::string>`.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::variant<A, B>` holds exactly one of them.', '`std::variant<A, B>` جواها واحد منهم بالظبط.'),
        t('`get` throws, `get_if` gives a pointer, `holds_alternative` asks.', '`get` بترمي، و`get_if` بتدي pointer، و`holds_alternative` بتسأل.'),
        t('`std::visit(overloaded{…}, v)` forces you to handle all of them.', '`std::visit(overloaded{…}, v)` بتجبرك تتعامل معاهم كلهم.'),
      ],
      next: t('Next: beautiful text without a chain of `<<`.', 'اللي جاي: نص شكله حلو من غير سلسلة `<<`.'),
    },
  ],
};
