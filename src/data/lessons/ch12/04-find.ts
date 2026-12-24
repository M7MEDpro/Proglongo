import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

const ITEM = cpp`struct Item {
  std::string name;
  double price;
  int stock;
};`;
const SHOP = cpp`std::vector<Item> shop{{"pen", 2.5, 40}, {"bag", 30, 0}, {"lamp", 18, 3}};`;

export const findIf: Lesson = {
  id: 'c12-find',
  title: t('Ask your data a question', 'اسأل بياناتك سؤال'),
  shortTitle: 'find_if, count_if & all_of',
  goal: t('Search, count and check whole containers in one line.', 'دوّر وعدّ واتأكد في container كاملة بسطر واحد.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The same loop, every time', 'نفس الـ loop كل مرة'),
      body: p(
        [
          'How many loops have you written that look for something? They are all built the same way; only the **question** changes. So the standard library has written the loop for you, once and without mistakes. You only bring the question, as a lambda that returns `true` or `false`. Such a question is called a **predicate**.',
          'They all live in `<algorithm>`, and they all begin with the same two arguments: **from where** and **to where**.',
        ],
        [
          'كام loop كتبتها عشان تدوّر على حاجة؟ كلهم نفس التركيبة، و**السؤال** بس اللي بيتغير. فالمكتبة كتبت الـ loop مرة واحدة ومن غير غلطات. إنت بس بتجيب السؤال، على شكل lambda بترجّع `true` أو `false`. والسؤال ده اسمه **predicate**.',
          'كلهم في `<algorithm>`، وكلهم بيبدأوا بنفس الحاجتين: **من فين** و**لحد فين**.',
        ],
      ),
    },
    {
      id: 'find',
      kind: 'watch',
      title: t('find_if: the first one that fits', 'find_if: أول واحد يناسب'),
      body: t('It gives an **iterator** to the first match. It stops there and never looks at the rest.', 'بتديك **iterator** لأول واحد مطابق. وبتقف عنده ومابتبصش على الباقي.'),
      code: mainWith('algorithm', 'vector')`std::vector<int> temps{18, 21, 35, 24, 38};

auto it = std::find_if(temps.begin(), temps.end(), [](int x) { return x > 30; });

if (it != temps.end()) {
  std::cout << *it << " at " << it - temps.begin();
} else {
  std::cout << "never";
}`,
      after: t('Nothing found? Then you get `end()`, exactly as with `find`. **Always check** before `*it`. And `it - temps.begin()` turns the iterator into a position.', 'مالقتش؟ هتاخد `end()`، زي `find` بالظبط. **دايمًا اتأكد** قبل `*it`. و`it - temps.begin()` بتحوّل الـ iterator لرقم مكان.'),
    },
    {
      id: 'four',
      kind: 'watch',
      title: t('Four questions', 'أربع أسئلة'),
      body: t('How many? All? At least one? None?', 'كام واحد؟ كلهم؟ واحد على الأقل؟ ولا واحد؟'),
      code: mainWith('algorithm', 'vector')`std::vector<int> marks{80, 45, 92};
auto passed = [](int m) { return m >= 50; };

std::cout << std::count_if(marks.begin(), marks.end(), passed) << " ";
std::cout << std::all_of(marks.begin(), marks.end(), passed) << " ";
std::cout << std::any_of(marks.begin(), marks.end(), passed) << " ";
std::cout << std::none_of(marks.begin(), marks.end(), passed);`,
      after: t('The lambda with a good name makes the code read like English: "all of marks passed?"', 'الـ lambda اللي اسمها واضح بتخلي الكود يتقري كإنه جملة: "all of marks passed?"'),
    },
    {
      id: 'empty',
      kind: 'predict',
      title: t('The empty class', 'الفصل الفاضي'),
      body: t('Nobody is in this vector. What do the three say?', 'مفيش حد في الـ vector دي. التلاتة هيقولوا إيه؟'),
      code: mainWith('algorithm', 'vector')`std::vector<int> v;
auto big = [](int x) { return x > 100; };

std::cout << std::all_of(v.begin(), v.end(), big)
          << std::any_of(v.begin(), v.end(), big)
          << std::none_of(v.begin(), v.end(), big);`,
      options: [
        { screen: '000', why: t('For `all_of` it is enough that nobody breaks the rule.', '`all_of` يكفيها إن مفيش حد كسر القاعدة.') },
        { screen: '101', why: t('Nobody breaks the rule → `all_of` is true. Nobody fulfils it → `any_of` is false and `none_of` true.', 'محدش كسر القاعدة ← `all_of` بـ true. ومحدش حققها ← `any_of` بـ false و`none_of` بـ true.') },
        { screen: '001', why: t('`all_of` searches for somebody who breaks the rule. There is none.', '`all_of` بتدوّر على حد كسر القاعدة. ومفيش.') },
      ],
      answer: 1,
    },
    {
      id: 'cheap',
      kind: 'code',
      mode: 'write',
      title: t('Out of stock', 'خلص من المخزن'),
      body: t('Print how many items are out of stock (`stock == 0`), and then whether **all** cost less than 50. Expected: `1 1`.', 'اطبع كام حاجة خلصت (`stock == 0`)، وبعدها هل **كلهم** أرخص من 50. المتوقع: `1 1`.'),
      start: program(ITEM, `${SHOP}

std::cout << 0 << " ";
std::cout << 0;`, 'algorithm', 'string', 'vector'),
      solution: program(ITEM, `${SHOP}

std::cout << std::count_if(shop.begin(), shop.end(), [](const Item& i) { return i.stock == 0; }) << " ";
std::cout << std::all_of(shop.begin(), shop.end(), [](const Item& i) { return i.price < 50; });`, 'algorithm', 'string', 'vector'),
      hints: [t('The lambda gets an item: `[](const Item& i) { return i.stock == 0; }`', 'الـ lambda بتاخد Item: ‏`[](const Item& i) { return i.stock == 0; }`'), t('`std::count_if(…)` and `std::all_of(…)`.', '`std::count_if(…)` و`std::all_of(…)`.')],
      check: { cases: [{ output: '1 1' }], uses: [{ code: 'count_if', say: t('Count with `std::count_if`.', 'عدّ بـ `std::count_if`.') }, { code: ['all_of', 'none_of', 'any_of'], say: t('Ask with `std::all_of`.', 'اسأل بـ `std::all_of`.') }] },
      done: t('Two questions, no loop, no counter that somebody forgot to set to 0.', 'سؤالين، ومن غير loop، ومن غير عدّاد حد نسي يصفّره.'),
    },
    {
      id: 'price',
      kind: 'code',
      mode: 'write',
      title: t('How much is the…?', 'بكام الـ…؟'),
      body: t('Write `priceOf(shop, name)`: the price, or `-1` if there is no such item. Expected: `18 -1`.', 'اكتب `priceOf(shop, name)`: السعر، أو `-1` لو مفيش حاجة بالاسم ده. المتوقع: `18 -1`.'),
      start: program(`${ITEM}

double priceOf(const std::vector<Item>& shop, const std::string& name) {
  return 0;
}`, `${SHOP}
std::cout << priceOf(shop, "lamp") << " " << priceOf(shop, "car");`, 'algorithm', 'string', 'vector'),
      solution: program(`${ITEM}

double priceOf(const std::vector<Item>& shop, const std::string& name) {
  auto it = std::find_if(shop.begin(), shop.end(), [&](const Item& i) { return i.name == name; });
  if (it == shop.end()) return -1;
  return it->price;
}`, `${SHOP}
std::cout << priceOf(shop, "lamp") << " " << priceOf(shop, "car");`, 'algorithm', 'string', 'vector'),
      hints: [t('The lambda needs `name` from outside: `[&]`.', 'الـ lambda محتاجة `name` من بره: `[&]`.'), t('An iterator to an object: `it->price`.', 'الـ iterator لـ object: ‏`it->price`.')],
      check: { cases: [{ output: '18 -1' }], calls: [{ code: 'std::vector<Item> none; std::cout << priceOf(none, "x") << priceOf({{"a", 1, 1}, {"a", 2, 1}}, "a");', prints: '-11' }], uses: [{ code: 'find_if', say: t('Use `std::find_if`.', 'استخدم `std::find_if`.') }] },
      done: t('`[&]` is just right here: the lambda is used at once and thrown away.', '`[&]` هنا مظبوطة: الـ lambda بتتستخدم على طول وتترمي.'),
    },
    {
      id: 'max',
      kind: 'watch',
      title: t('The largest by your rule', 'الأكبر بقاعدتك'),
      body: t('`max_element` and `min_element` take the same kind of rule as `std::sort`: does `a` count as **smaller** than `b`?', '`max_element` و`min_element` بياخدوا نفس نوع قاعدة `std::sort`: هل `a` تتحسب **أصغر** من `b`؟'),
      code: program(ITEM, `${SHOP}
auto cheaper = [](const Item& a, const Item& b) { return a.price < b.price; };

std::cout << std::max_element(shop.begin(), shop.end(), cheaper)->name << " ";
std::cout << std::min_element(shop.begin(), shop.end(), cheaper)->name;`, 'algorithm', 'string', 'vector'),
      after: t('Both return an iterator, therefore `->name`. With an empty container it is `end()`. One rule, two answers.', 'الاتنين بيرجّعوا iterator، عشان كده `->name`. ولو الـ container فاضية هتاخد `end()`. قاعدة واحدة، وإجابتين.'),
    },
    {
      id: 'half',
      kind: 'code',
      mode: 'write',
      title: t('A good password', 'باسورد محترم'),
      body: t('These algorithms work on text as well. Write `strong(password)`: at least 8 characters, **at least one** digit, and **no** space. Expected: `0 1 0`.', 'الـ algorithms دي بتشتغل على النصوص برضه. اكتب `strong(password)`: ‏8 حروف على الأقل، فيها **رقم واحد على الأقل**، و**من غير** مسافات. المتوقع: `0 1 0`.'),
      start: program(cpp`bool strong(const std::string& password) {
  return password.size() >= 8;
}`, cpp`std::cout << strong("abcdefgh") << " " << strong("abc12345") << " " << strong("abc 12345");`, 'algorithm', 'cctype', 'string'),
      solution: program(cpp`bool strong(const std::string& password) {
  auto isDigit = [](unsigned char c) { return std::isdigit(c) != 0; };
  auto isSpace = [](char c) { return c == ' '; };
  return password.size() >= 8 &&
         std::any_of(password.begin(), password.end(), isDigit) &&
         std::none_of(password.begin(), password.end(), isSpace);
}`, cpp`std::cout << strong("abcdefgh") << " " << strong("abc12345") << " " << strong("abc 12345");`, 'algorithm', 'cctype', 'string'),
      hints: [t('"At least one" is `any_of`, "no" is `none_of`.', '"واحد على الأقل" هي `any_of`، و"من غير" هي `none_of`.'), t('Two small lambdas: `isDigit` and `isSpace`. A digit: `c >= \'0\' && c <= \'9\'`.', 'اتنين lambda صغيرين: `isDigit` و`isSpace`. والرقم: `c >= \'0\' && c <= \'9\'`.')],
      check: { cases: [{ output: '0 1 0' }], calls: [{ code: 'std::cout << strong("") << strong("12345678") << strong("1234567") << strong("password 1") << strong("password1");', prints: '01001' }] },
      done: t('Read the `return` aloud: long enough, any digit, no space. The code says what you mean.', 'اقرا الـ `return` بصوت عالي: طويل كفاية، فيه رقم، مفيش مسافات. الكود بيقول اللي إنت عايزه.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`find_if` → iterator to the first match, or `end()`.', '`find_if` ← iterator لأول واحد، أو `end()`.'),
        t('`count_if` → how many.', '`count_if` ← كام واحد.'),
        t('`all_of`, `any_of`, `none_of` → yes or no.', '`all_of` و`any_of` و`none_of` ← أيوه أو لأ.'),
        t('`max_element` with a rule → the best by your measure.', '`max_element` مع قاعدة ← الأحسن بمقياسك.'),
      ],
      next: t('Next: making new data from old.', 'اللي جاي: تعمل بيانات جديدة من القديمة.'),
    },
  ],
};
