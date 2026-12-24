import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const spaceshipLesson: Lesson = {
  id: 'c15-spaceship',
  title: t('The spaceship', 'سفينة الفضاء'),
  shortTitle: 'operator<=>',
  goal: t('Get all six comparisons from one line, and fill structs by name.', 'خد الست مقارنات من سطر واحد، واملا الـ structs بالاسم.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Which one is heavier?', 'مين أتقل؟'),
      body: p(
        [
          'In chapter 8 you wrote `==` and `<` for your class. But there are six: `==`, `!=`, `<`, `>`, `<=`, `>=`.',
          'An old pair of scales answers all of them with one look: left goes down, right goes down, or balanced. That is `a <=> b`. Because of its shape it is called the **spaceship operator**.',
          '- `(a <=> b) < 0`: `a` is smaller\n- `(a <=> b) == 0`: the same\n- `(a <=> b) > 0`: `a` is bigger',
          'And the best thing: C++ can write it for you.',
        ],
        [
          'في فصل 8 كتبت `==` و`<` للـ class بتاعتك. بس هم ستة: `==` و`!=` و`<` و`>` و`<=` و`>=`.',
          'الميزان أبو كفتين بيجاوب على كلهم بنظرة: الشمال نزل، أو اليمين نزل، أو متساويين. هو ده `a <=> b`. وعشان شكله اسمه **spaceship operator**.',
          '- `(a <=> b) < 0`: ‏`a` أصغر\n- `(a <=> b) == 0`: زي بعض\n- `(a <=> b) > 0`: ‏`a` أكبر',
          'وأحلى حاجة: ‎C++‎ تقدر تكتبه مكانك.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('One line, six operators', 'سطر واحد، ست operators'),
      body: t('`= default` compares the members one by one, from top to bottom. The first difference decides.', '`= default` بتقارن القيم واحدة واحدة من فوق لتحت. وأول اختلاف هو اللي بيحكم.'),
      code: program(cpp`struct Version {
  int major, minor, patch;
  auto operator<=>(const Version&) const = default;
};`, cpp`Version a{1, 9, 5}, b{2, 0, 0};
std::cout << (a < b) << (a > b) << (a <= b) << (a >= b) << (a == b) << (a != b) << "\n";

std::vector<Version> all{{2, 0, 0}, {1, 10, 0}, {1, 9, 5}};
std::ranges::sort(all);
for (const auto& [x, y, z] : all) std::cout << x << "." << y << "." << z << " ";`, 'algorithm', 'compare', 'vector'),
      after: t('That is exactly how versions are compared: 1.10 is newer than 1.9.', 'وده بالظبط ترتيب الإصدارات: ‏1.10 أجدد من 1.9.'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('The order of the members counts', 'ترتيب القيم بيفرق'),
      body: t('First the name, then the age. Who comes first?', 'الأول الاسم، وبعده السن. مين الأول؟'),
      code: program(cpp`struct Person {
  std::string name;
  int age;
  auto operator<=>(const Person&) const = default;
};`, cpp`Person a{"Ziad", 5}, b{"Ali", 80};
std::cout << (a < b ? a.name : b.name);`, 'compare', 'string'),
      options: [
        { screen: 'Ali', why: t('The name stands first, so it decides. "Ali" comes before "Ziad", the age is not even looked at.', 'الاسم مكتوب الأول فهو اللي بيحكم. "Ali" قبل "Ziad"، والسن محدش بص عليه أصلًا.') },
        { screen: 'Ziad', why: t('Only if `age` stood first in the struct.', 'ده لو `age` هي اللي مكتوبة الأول في الـ struct.') },
      ],
      answer: 0,
    },
    {
      id: 'own',
      kind: 'watch',
      title: t('Your own order', 'ترتيبك إنت'),
      body: t('You want age first, then name? Then write it: compare, and as soon as there is a difference, return it. `==` you still get with `default`.', 'عايز السن الأول وبعده الاسم؟ اكتبه: قارن، وأول ما يبقى فيه اختلاف رجّعه. والـ `==` برضه بتاخدها بـ `default`.'),
      code: program(cpp`struct Person {
  std::string name;
  int age;

  std::strong_ordering operator<=>(const Person& other) const {
    if (auto order = age <=> other.age; order != 0) return order;
    return name <=> other.name;
  }
  bool operator==(const Person&) const = default;
};`, cpp`std::vector<Person> all{{"Ziad", 30}, {"Mona", 12}, {"Ali", 30}};
std::ranges::sort(all);
for (const Person& p : all) std::cout << p.name << " " << p.age << "\n";
std::cout << (all[0] == Person{"Mona", 12});`, 'algorithm', 'compare', 'string', 'vector'),
      after: t('If you write `<=>` yourself, you do not get `==` as a gift. That is why it has its own line.', 'لو كتبت `<=>` بنفسك مش هتاخد `==` هدية. عشان كده ليها سطر لوحدها.'),
    },
    {
      id: 'kinds',
      kind: 'idea',
      title: t('Three kinds of result', 'تلات أنواع للنتيجة'),
      body: p(
        [
          '- `std::strong_ordering`: equal means really the same. Whole numbers, texts.\n- `std::weak_ordering`: equal, but still distinguishable. `"Ali"` and `"ALI"` when you ignore upper case.\n- `std::partial_ordering`: some things cannot be compared at all. `double`, because of `nan`.',
          'With `auto` and `= default` C++ picks the right one. As soon as a `double` is among the members, it becomes `partial_ordering`.',
        ],
        [
          '- `std::strong_ordering`: متساويين يعني نفس الحاجة بجد. الأرقام الصحيحة والنصوص.\n- `std::weak_ordering`: متساويين بس تقدر تفرّقهم. زي `"Ali"` و`"ALI"` لو بتتجاهل الحروف الكبيرة.\n- `std::partial_ordering`: فيه حاجات ماتتقارنش أصلًا. زي `double`، بسبب `nan`.',
          'مع `auto` و`= default` ‏‎C++‎ بتختار الصح. وأول ما يبقى فيه `double` جوه القيم، بتبقى `partial_ordering`.',
        ],
      ),
    },
    {
      id: 'designated',
      kind: 'watch',
      title: t('A small gift from C++20: fill by name', 'هدية صغيرة من ‎C++20‎: املا بالاسم'),
      body: t('`Window{800, 600, true, false}`: what was the third one? With `.name = value` everybody can read it.', '`Window{800, 600, true, false}`: التالتة دي كانت إيه؟ مع `.name = value` أي حد يقراها.'),
      code: program(cpp`struct Window {
  int width = 800;
  int height = 600;
  bool fullscreen = false;
  bool sound = true;
};

void open(const Window& w) {
  std::cout << w.width << "x" << w.height << " full:" << w.fullscreen << " sound:" << w.sound << "\n";
}`, cpp`open({.width = 1920, .height = 1080, .fullscreen = true});
open({.sound = false});`),
      after: t('Whatever you leave out keeps its default. The order must be the same as in the struct.', 'اللي ماتكتبهوش بيفضل على الـ default بتاعه. بس الترتيب لازم يبقى زي الـ struct.'),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Cards', 'كوتشينة'),
      body: t('Give `Card` its comparisons: first the `value` decides, and with the same value the `suit`. Do not change the order of the members, somebody else needs it that way. Expected: `2D 9A 9C`.', 'ادي `Card` المقارنات: الأول الـ `value` بتحكم، ولو زي بعض الـ `suit`. وماتغيّرش ترتيب القيم، فيه حد تاني محتاجها كده. المتوقع: `2D 9A 9C`.'),
      start: program(cpp`struct Card {
  char suit;
  int value;
};`, cpp`std::vector<Card> hand{{'C', 9}, {'D', 2}, {'A', 9}};
std::ranges::sort(hand);
for (const Card& c : hand) std::cout << c.value << c.suit << " ";`, 'algorithm', 'compare', 'vector'),
      solution: program(cpp`struct Card {
  char suit;
  int value;

  auto operator<=>(const Card& other) const {
    if (auto order = value <=> other.value; order != 0) return order;
    return suit <=> other.suit;
  }
  bool operator==(const Card&) const = default;
};`, cpp`std::vector<Card> hand{{'C', 9}, {'D', 2}, {'A', 9}};
std::ranges::sort(hand);
for (const Card& c : hand) std::cout << c.value << c.suit << " ";`, 'algorithm', 'compare', 'vector'),
      hints: [t('`if (auto order = value <=> other.value; order != 0) return order;`', '`if (auto order = value <=> other.value; order != 0) return order;`'), t('And `bool operator==(const Card&) const = default;`, `sort` in ranges insists on it.', 'و`bool operator==(const Card&) const = default;`، لأن `sort` بتاعة ranges بتصمم عليها.')],
      check: { cases: [{ output: '2D 9A 9C ' }], calls: [{ code: "std::cout << (Card{'Z', 1} < Card{'A', 2}) << (Card{'A', 5} == Card{'A', 5}) << (Card{'B', 5} >= Card{'A', 5}) << (Card{'A', 1} != Card{'A', 1});", prints: '1110' }] },
      done: t('Two lines, and your cards can be sorted, searched and used as keys of a map.', 'سطرين، والكوتشينة بقت تترتب ويتدوّر فيها وتبقى keys في map.'),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('Appointments', 'مواعيد'),
      body: t('Write a struct `Time` with `hour` and `minute` (both with default `0`) and all comparisons, and a function `free(from, to, busy)`: `true` if `busy` (a `std::vector<Time>`) contains no time with `from <= t < to`. Expected: `0 1`.', 'اكتب struct ‏`Time` فيه `hour` و`minute` (الاتنين الـ default بتاعهم `0`) وكل المقارنات، ودالة `free(from, to, busy)`: ‏`true` لو `busy` (‏`std::vector<Time>`) مافيهاش وقت `from <= t < to`. المتوقع: `0 1`.'),
      start: program('', cpp`std::vector<Time> busy{{9, 30}, {14, 0}};
std::cout << free({.hour = 9}, {.hour = 10}, busy) << " " << free({.hour = 13}, {.hour = 14}, busy);`, 'algorithm', 'compare', 'vector'),
      solution: program(cpp`struct Time {
  int hour = 0;
  int minute = 0;
  auto operator<=>(const Time&) const = default;
};

bool free(Time from, Time to, const std::vector<Time>& busy) {
  return std::ranges::none_of(busy, [&](const Time& t) { return from <= t && t < to; });
}`, cpp`std::vector<Time> busy{{9, 30}, {14, 0}};
std::cout << free({.hour = 9}, {.hour = 10}, busy) << " " << free({.hour = 13}, {.hour = 14}, busy);`, 'algorithm', 'compare', 'vector'),
      hints: [t('`auto operator<=>(const Time&) const = default;` with `hour` first.', '`auto operator<=>(const Time&) const = default;` و`hour` الأول.'), t('`std::ranges::none_of(busy, [&](const Time& t) { return from <= t && t < to; })`', '`std::ranges::none_of(busy, [&](const Time& t) { return from <= t && t < to; })`')],
      check: { cases: [{ output: '0 1' }], calls: [{ code: 'std::cout << (Time{8, 59} < Time{9, 0}) << (Time{} == Time{0, 0}) << free({}, {24, 0}, {}) << free({9, 31}, {14, 1}, {{9, 30}, {14, 0}});', prints: '1110' }] },
      done: t('Hour before minute: the order of the members **is** the rule.', 'الساعة قبل الدقيقة: ترتيب القيم **هو** القاعدة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`auto operator<=>(const T&) const = default;` gives all six.', '`auto operator<=>(const T&) const = default;` بتدي الستة.'),
        t('Compared from the first member to the last.', 'المقارنة من أول قيمة لآخر واحدة.'),
        t('Your own `<=>` → add `==` with `= default`.', 'كتبت `<=>` بنفسك ← ضيف `==` بـ `= default`.'),
        t('`{.width = 1920}` fills a struct by name.', '`{.width = 1920}` بتملا struct بالاسم.'),
      ],
      next: t('Next: life after `#include`.', 'اللي جاي: الحياة بعد `#include`.'),
    },
  ],
};
