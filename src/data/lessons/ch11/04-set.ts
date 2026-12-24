import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const sets: Lesson = {
  id: 'c11-set',
  title: t('Each one only once', 'كل حاجة مرة واحدة'),
  shortTitle: 'set & unordered_set',
  goal: t('Remember what you have already seen, without duplicates.', 'افتكر اللي شفته قبل كده، من غير تكرار.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The guest list', 'قايمة المعازيم'),
      body: p(
        [
          'At the door only one question counts: **is this name on the list?** Nobody cares in which place, and nobody is on it twice.',
          'That is `std::set<T>`: a map without values. It sorts itself, ignores duplicates, and answers "is it there?" quickly even with a million names. And as with maps there is the faster one without any order: `std::unordered_set`.',
        ],
        [
          'على الباب فيه سؤال واحد بس مهم: **الاسم ده في القايمة؟** محدش فارق معاه مكانه، ومحدش مكتوب مرتين.',
          'ده `std::set<T>`: ‏map من غير قيم. بترتّب نفسها، وتتجاهل التكرار، وتجاوب على "موجود؟" بسرعة حتى مع مليون اسم. وزي الـ maps فيه الأسرع اللي من غير ترتيب: `std::unordered_set`.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Four in, three stay', '4 دخلوا و3 قعدوا'),
      body: t('Watch the order and the second 5.', 'بص على الترتيب وعلى الـ 5 التانية.'),
      code: program('', cpp`std::set<int> s;
s.insert(5);
s.insert(2);
s.insert(9);
s.insert(5);
std::cout << s.size() << " " << s.contains(9) << "\n";
for (int x : s) std::cout << x << " ";
s.erase(2);
std::cout << "| " << *s.begin();`, 'set'),
      after: t('`*s.begin()` is always the smallest and `*s.rbegin()` the biggest. There is no `s[0]`: a set has no numbers.', '`*s.begin()` دايمًا الأصغر، و`*s.rbegin()` الأكبر. ومفيش `s[0]`: الـ set مالهاش أرقام أماكن.'),
    },
    {
      id: 'new',
      kind: 'idea',
      title: t('insert tells you more', 'insert بتقولك أكتر'),
      body: p(
        [
          '`insert` returns a pair: an iterator to the item, and a `bool`: **was it new?** So "have I seen this before?" takes a single line.',
          'With `auto [it, isNew] = s.insert(x);` or just `s.insert(x).second`.',
        ],
        [
          '`insert` بترجّع pair: ‏iterator على العنصر، و`bool`: ‏**كان جديد؟** يعني "شفته قبل كده؟" بقت سطر واحد.',
          'بـ `auto [it, isNew] = s.insert(x);` أو `s.insert(x).second` وخلاص.',
        ],
      ),
      code: program('', cpp`std::set<std::string> seen;
for (std::string name : {"Ali", "Mona", "Ali"}) {
  auto [it, isNew] = seen.insert(name);
  std::cout << *it << (isNew ? " welcome\n" : " again?\n");
}`, 'set', 'string'),
    },
    {
      id: 'unique',
      kind: 'code',
      mode: 'write',
      title: t('How many different ones?', 'كام واحد مختلف؟'),
      body: t('Write `different(v)`: how many different numbers are in the vector? One line is enough, since a set can be built from two iterators. Expected: `3`.', 'اكتب `different(v)`: كام رقم مختلف في الـ vector؟ سطر واحد كفاية، لأن الـ set بتتعمل من اتنين iterators. المتوقع: `3`.'),
      start: program(cpp`int different(const std::vector<int>& v) {
  return static_cast<int>(v.size());
}`, 'std::cout << different({4, 4, 1, 4, 7, 1});', 'set', 'vector'),
      solution: program(cpp`int different(const std::vector<int>& v) {
  std::set<int> s(v.begin(), v.end());
  return static_cast<int>(s.size());
}`, 'std::cout << different({4, 4, 1, 4, 7, 1});', 'set', 'vector'),
      hints: [t('`std::set<int> s(v.begin(), v.end());` with round brackets.', '`std::set<int> s(v.begin(), v.end());` بأقواس دايرة.'), t('Then `s.size()`.', 'وبعدها `s.size()`.')],
      check: { cases: [{ output: '3' }], calls: [{ code: 'std::cout << different({}) << different({1}) << different({3, 2, 1}) << different({0, 0});', prints: '0131' }] },
      done: t('Every container can be filled from two iterators. This is how you change from one kind to another.', 'أي container بيتملي من اتنين iterators. وكده بتحوّل من نوع لنوع.'),
    },
    {
      id: 'first-twice',
      kind: 'code',
      mode: 'write',
      title: t('The first one that repeats', 'أول واحد يتكرر'),
      body: t('Write `firstRepeat(v)`: the first number that has been there before, or `-1`. Walk through **once**. Expected: `2 -1`.', 'اكتب `firstRepeat(v)`: أول رقم كان جه قبل كده، أو `-1`. وعدّي عليهم **مرة واحدة**. المتوقع: `2 -1`.'),
      start: program(cpp`int firstRepeat(const std::vector<int>& v) {
  return -1;
}`, 'std::cout << firstRepeat({5, 2, 8, 2, 5}) << " " << firstRepeat({1, 2, 3});', 'unordered_set', 'vector'),
      solution: program(cpp`int firstRepeat(const std::vector<int>& v) {
  std::unordered_set<int> seen;
  for (int x : v) {
    if (!seen.insert(x).second) return x;
  }
  return -1;
}`, 'std::cout << firstRepeat({5, 2, 8, 2, 5}) << " " << firstRepeat({1, 2, 3});', 'unordered_set', 'vector'),
      hints: [t('Keep a set `seen`.', 'خلي معاك set اسمها `seen`.'), t('`if (!seen.insert(x).second) return x;`', '`if (!seen.insert(x).second) return x;`')],
      check: { cases: [{ output: '2 -1' }], calls: [{ code: 'std::cout << firstRepeat({}) << firstRepeat({7, 7}) << firstRepeat({1, 2, 2, 1});', prints: '-172' }] },
      done: t('With two nested loops this would be a hundred times slower for 1000 numbers. A classic interview question, by the way.', 'باتنين loops جوه بعض كان هيبقى أبطأ مئات المرات مع 1000 رقم. وعلى فكرة ده سؤال انترفيو كلاسيكي.'),
    },
    {
      id: 'own',
      kind: 'code',
      mode: 'fix',
      title: t('Your own type in a set', 'نوعك إنت جوه set'),
      body: t('The error speaks of a missing `<`. The set has to know who comes first. Give `Card` an `operator<`: by `value`, and if equal by `suit`. Expected: `3D 3H 9H `.', 'الـ error بيتكلم عن `<` ناقصة. الـ set لازم تعرف مين الأول. ادّي `Card` ‏`operator<`: بالـ `value`، ولو متساويين بالـ `suit`. المتوقع: `3D 3H 9H `.'),
      start: program(cpp`struct Card {
  int value;
  char suit;
};`, cpp`std::set<Card> hand{{9, 'H'}, {3, 'H'}, {3, 'D'}, {9, 'H'}};
for (const Card& c : hand) std::cout << c.value << c.suit << " ";`, 'set', 'tuple'),
      solution: program(cpp`struct Card {
  int value;
  char suit;
  bool operator<(const Card& o) const {
    if (value != o.value) return value < o.value;
    return suit < o.suit;
  }
};`, cpp`std::set<Card> hand{{9, 'H'}, {3, 'H'}, {3, 'D'}, {9, 'H'}};
for (const Card& c : hand) std::cout << c.value << c.suit << " ";`, 'set', 'tuple'),
      hints: [t('`bool operator<(const Card& o) const`', '`bool operator<(const Card& o) const`'), t('Different values? Then `value < o.value`. Otherwise `suit < o.suit`.', 'القيم مختلفة؟ يبقى `value < o.value`. غير كده `suit < o.suit`.')],
      check: { cases: [{ output: '3D 3H 9H' }], calls: [{ code: "Card a{1, 'A'}, b{1, 'B'}; std::cout << (a < b) << (b < a) << (a < a); std::set<Card> s{a, b, a}; std::cout << s.size();", prints: '1002' }] },
      done: t('The set never asks for `==`. If neither is smaller, the two are the same to it. Short version: `return std::tie(value, suit) < std::tie(o.value, o.suit);`.', 'الـ set عمرها ما بتسأل عن `==`. لو مفيش واحد أصغر من التاني، يبقوا نفس الحاجة عندها. والنسخة القصيرة: `return std::tie(value, suit) < std::tie(o.value, o.suit);`.'),
    },
    {
      id: 'multi',
      kind: 'predict',
      title: t('With duplicates after all', 'ومع التكرار برضه'),
      body: t('`std::multiset` sorts like a set, but keeps duplicates.', '`std::multiset` بترتّب زي الـ set بس بتخلي التكرار.'),
      code: program('', cpp`std::multiset<int> m{3, 1, 3, 3};
std::set<int> s{3, 1, 3, 3};
std::cout << m.count(3) << s.count(3);
m.erase(3);
std::cout << m.size();`, 'set'),
      options: [
        { screen: '313', why: t('`erase(value)` takes away **all** of the same value.', '`erase(value)` بتشيل **كل** اللي ليهم نفس القيمة.') },
        { screen: '311', why: t('Three 3s in the multiset, one in the set, and `erase(3)` removes all three. To remove only one: `m.erase(m.find(3));`.', '3 تلاتات في الـ multiset وواحدة في الـ set، و`erase(3)` شالت التلاتة. عشان تشيل واحدة بس: `m.erase(m.find(3));`.') },
        { screen: '331', why: t('A set cannot hold the same thing three times.', 'الـ set ماتقدرش تشيل نفس الحاجة 3 مرات.') },
      ],
      answer: 1,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`set`: no duplicates, always sorted.', '`set`: من غير تكرار ومترتبة دايمًا.'),
        t('`s.insert(x).second` says whether it was new.', '`s.insert(x).second` بتقول كان جديد ولا لأ.'),
        t('Your own types need `operator<`.', 'أنواعك إنت محتاجة `operator<`.'),
        t('`unordered_set` when the order does not matter.', '`unordered_set` لما الترتيب مش مهم.'),
      ],
      next: t('Next: containers that only let you in through one door.', 'اللي جاي: containers ليها باب واحد بس.'),
    },
  ],
};
