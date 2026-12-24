import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const structuredBindings: Lesson = {
  id: 'c15-bindings',
  title: t('Unpack the bag', 'فضّي الشنطة'),
  shortTitle: 'Structured bindings',
  goal: t('Take a pair, a struct or an array apart into named pieces in one line.', 'فكّ pair أو struct أو array لحتت ليها أسامي في سطر واحد.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('.first and .second say nothing', '.first و .second مابيقولوش حاجة'),
      body: p(
        [
          'You loop through a map of prices and write `x.first` and `x.second`. Three weeks later: which one was the price again?',
          'Since C++17 you can **unpack**: `auto [name, price] = x;`. It is like emptying a shopping bag: every thing gets its own place and its own name.',
          'It works with `std::pair`, `std::tuple`, plain arrays, `std::array`, and with every `struct` whose values are public.',
        ],
        [
          'بتلف على map فيها أسعار وبتكتب `x.first` و`x.second`. وبعد تلات أسابيع: هو أنهي واحد فيهم كان السعر؟',
          'من ‎C++17‎ تقدر **تفضّي الشنطة**: `auto [name, price] = x;`. زي ما ترجع من السوق وتحط كل حاجة في مكانها وباسمها.',
          'وبتنفع مع `std::pair` و`std::tuple` والـ arrays العادية و`std::array`، ومع أي `struct` القيم بتاعته public.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Three bags', 'تلات شنط'),
      body: t('Watch the new names appear in memory.', 'بص على الأسامي الجديدة وهي بتظهر في الذاكرة.'),
      code: program(cpp`struct Player {
  std::string name;
  int hp;
};`, cpp`Player p{"Nour", 80};
auto [name, hp] = p;
std::cout << name << " " << hp << "\n";

int point[2] = {3, 4};
auto [x, y] = point;
std::cout << x * y << "\n";

std::map<std::string, int> prices{{"tea", 5}, {"cake", 20}};
for (const auto& [item, price] : prices) {
  std::cout << item << ": " << price << "\n";
}`, 'map', 'string'),
      after: t('You choose the names. Only the **number** and the **order** must fit the bag.', 'الأسامي من عندك. بس **العدد** و**الترتيب** لازم يمشوا مع اللي في الشنطة.'),
    },
    {
      id: 'copy',
      kind: 'predict',
      title: t('Copy or the real thing?', 'نسخة ولا الأصل؟'),
      body: t('Once without `&`, once with it.', 'مرة من غير `&` ومرة بيها.'),
      code: program(cpp`struct Box { int apples; int pears; };`, cpp`Box box{1, 1};
auto [a, b] = box;
a = 50;
auto& [c, d] = box;
d = 9;
std::cout << box.apples << " " << box.pears;`),
      options: [
        { screen: '1 9', why: t('`auto` copies the bag first. `auto&` gives new names to the real contents.', '`auto` بتنسخ الشنطة الأول. و`auto&` بتدي أسامي جديدة للحاجات الأصلية.') },
        { screen: '50 9', why: t('`a` belongs to a copy, the box never notices.', '`a` جوه نسخة، والـ box مش حاسة بحاجة.') },
        { screen: '1 1', why: t('With `auto&`, `d` **is** `box.pears`.', 'مع `auto&`، ‏`d` **هي** `box.pears`.') },
      ],
      answer: 0,
    },
    {
      id: 'forms',
      kind: 'anatomy',
      stacked: true,
      title: t('Which one do I take?', 'أستخدم أنهي واحدة؟'),
      body: t('The same three choices as with range `for`.', 'نفس التلات اختيارات بتوع range `for`.'),
      parts: [
        { code: 'auto [a, b] = f();', name: t('Take over', 'خد نسخة'), says: t('Own values. Good for what a function returns.', 'قيم بتاعتك. مناسبة للي دالة بترجعه.') },
        { code: 'const auto& [a, b] = x;', name: t('Only look', 'بص بس'), says: t('No copy, no changes. The normal choice in loops.', 'من غير نسخ ولا تغيير. الاختيار العادي في الـ loops.') },
        { code: 'auto& [a, b] = x;', name: t('Change', 'غيّر'), says: t('No copy, and changes reach the original.', 'من غير نسخ، والتغيير بيوصل للأصل.') },
      ],
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Two answers from one function', 'إجابتين من دالة واحدة'),
      body: t('Write `divide(a, b)`, which returns a `struct` with `whole` and `rest`. In `main` unpack it into `q` and `r`. Expected: `17 = 5 * 3 + 2`.', 'اكتب `divide(a, b)` بترجّع `struct` فيه `whole` و`rest`. وفي `main` فكّه لـ `q` و`r`. المتوقع: `17 = 5 * 3 + 2`.'),
      start: program('', cpp`std::cout << "17 = 5 * " << q << " + " << r;`),
      solution: program(cpp`struct Division {
  int whole;
  int rest;
};

Division divide(int a, int b) { return {a / b, a % b}; }`, cpp`auto [q, r] = divide(17, 5);
std::cout << "17 = 5 * " << q << " + " << r;`),
      hints: [t('`struct Division { int whole; int rest; };`, and the function does `return {a / b, a % b};`', '`struct Division { int whole; int rest; };` والدالة بتعمل `return {a / b, a % b};`'), t('`auto [q, r] = divide(17, 5);`', '`auto [q, r] = divide(17, 5);`')],
      check: { cases: [{ output: '17 = 5 * 3 + 2' }], calls: [{ code: 'auto d = divide(20, 6); std::cout << d.whole << d.rest;', prints: '32' }], uses: [{ code: 'auto [', say: t('Unpack with `auto [q, r]`.', 'فكّها بـ `auto [q, r]`.') }] },
      done: t('Several results from one function, and every one has a name. No reference parameters needed.', 'كذا نتيجة من دالة واحدة، وكل واحدة ليها اسم. ومن غير reference parameters.'),
    },
    {
      id: 'ignore',
      kind: 'predict',
      title: t('Too few names', 'أسامي أقل'),
      body: t('The struct has three values, you only want two.', 'الـ struct فيه تلات قيم، وإنت عايز اتنين بس.'),
      code: program(cpp`struct Date { int day, month, year; };`, cpp`Date d{24, 12, 2026};
auto [day, month] = d;
std::cout << day << "." << month;`),
      options: [
        { screen: '24.12', why: t('That would be convenient, but C++ wants all of them.', 'كان هيبقى مريح، بس ‎C++‎ عايزاهم كلهم.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('Every value needs a name. For the ones you do not need, people write `_`: `auto [day, month, _] = d;`', 'كل قيمة محتاجة اسم. واللي مش محتاجها الناس بتكتبلها `_`: ‏`auto [day, month, _] = d;`') },
      ],
      answer: 1,
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('A sale on everything', 'خصم على كل حاجة'),
      body: t('Write `sale(prices, percent)`, which lowers every price in the `std::map<std::string, int>` by that percentage (whole numbers), and `cheapest(prices)`, which returns the `std::pair` of name and price of the cheapest item. Use bindings in both loops. Expected: `cake 16, tea 4, cheapest: tea`.', 'اكتب `sale(prices, percent)` بتقلل كل سعر في الـ `std::map<std::string, int>` بالنسبة دي (أرقام صحيحة)، و`cheapest(prices)` بترجّع `std::pair` فيها اسم وسعر أرخص حاجة. واستخدم الـ bindings في الـ loops الاتنين. المتوقع: `cake 16, tea 4, cheapest: tea`.'),
      start: program('', cpp`std::map<std::string, int> prices{{"tea", 5}, {"cake", 20}};
sale(prices, 20);
for (const auto& [name, price] : prices) std::cout << name << " " << price << ", ";
auto [name, price] = cheapest(prices);
std::cout << "cheapest: " << name;`, 'map', 'string', 'utility'),
      solution: program(cpp`void sale(std::map<std::string, int>& prices, int percent) {
  for (auto& [name, price] : prices) price = price * (100 - percent) / 100;
}

std::pair<std::string, int> cheapest(const std::map<std::string, int>& prices) {
  std::pair<std::string, int> best = *prices.begin();
  for (const auto& [name, price] : prices) {
    if (price < best.second) best = {name, price};
  }
  return best;
}`, cpp`std::map<std::string, int> prices{{"tea", 5}, {"cake", 20}};
sale(prices, 20);
for (const auto& [name, price] : prices) std::cout << name << " " << price << ", ";
auto [name, price] = cheapest(prices);
std::cout << "cheapest: " << name;`, 'map', 'string', 'utility'),
      hints: [t('`for (auto& [name, price] : prices) price = price * (100 - percent) / 100;`', '`for (auto& [name, price] : prices) price = price * (100 - percent) / 100;`'), t('For the cheapest: start with `*prices.begin()` and compare.', 'للأرخص: ابدأ بـ `*prices.begin()` وقارن.')],
      check: { cases: [{ output: 'cake 16, tea 4, cheapest: tea' }], calls: [{ code: 'std::map<std::string, int> m{{"a", 100}, {"b", 30}, {"c", 70}}; sale(m, 50); auto [n, x] = cheapest(m); std::cout << n << x << m["a"];', prints: 'b1550' }] },
      done: t('No `.first`, no `.second`: the loop reads like a sentence.', 'لا `.first` ولا `.second`: الـ loop بتتقري زي جملة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`auto [a, b] = x;` gives every part a name.', '`auto [a, b] = x;` بتدي كل جزء اسم.'),
        t('Works with pairs, tuples, arrays and simple structs.', 'بتنفع مع pairs وtuples وarrays والـ structs البسيطة.'),
        t('`const auto&` to look, `auto&` to change.', '`const auto&` عشان تبص، و`auto&` عشان تغيّر.'),
        t('Return a small `struct` instead of reference parameters.', 'رجّع `struct` صغير بدل الـ reference parameters.'),
      ],
      next: t('Next: variables that live only as long as an `if`.', 'اللي جاي: متغيرات عمرها قد الـ `if` بس.'),
    },
  ],
};
