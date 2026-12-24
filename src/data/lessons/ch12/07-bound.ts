import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

export const sortedData: Lesson = {
  id: 'c12-bound',
  title: t('The power of order', 'قوة الترتيب'),
  shortTitle: 'lower_bound & sorted data',
  goal: t('Find a place in sorted data with a handful of questions.', 'لاقي مكان في بيانات مترتبة بكام سؤال بس.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Open the book in the middle', 'افتح الكتاب من النص'),
      body: p(
        [
          'You remember the binary search from chapter 5: look in the middle, throw half away, again. The library has it ready, and in a form that can do more than "is it there?":',
          '- `std::binary_search(a, b, x)` → is `x` there? Yes or no.\n- `std::lower_bound(a, b, x)` → iterator to the first item that is **not smaller** than `x`.\n- `std::upper_bound(a, b, x)` → iterator to the first item that is **greater** than `x`.',
          'All of them only work if the data is **sorted**. Otherwise you get nonsense, without any message.',
        ],
        [
          'فاكر الـ binary search من فصل 5: بص في النص، وارمي نص، وكرر. المكتبة عندها ده جاهز، وبشكل بيعمل أكتر من "موجود ولا لأ؟":',
          '- `std::binary_search(a, b, x)` ← هل `x` موجودة؟ أيوه أو لأ.\n- `std::lower_bound(a, b, x)` ← iterator لأول عنصر **مش أصغر** من `x`.\n- `std::upper_bound(a, b, x)` ← iterator لأول عنصر **أكبر** من `x`.',
          'وكلهم بيشتغلوا بس لو البيانات **مترتبة**. غير كده هتاخد كلام فاضي، ومن غير أي رسالة.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Two fences', 'سورين'),
      body: t('Where do the 5s begin, where do they end?', 'الـ 5 بتبدأ فين وبتخلص فين؟'),
      code: mainWith('algorithm', 'vector')`std::vector<int> v{1, 3, 5, 5, 5, 8};

auto low = std::lower_bound(v.begin(), v.end(), 5);
auto high = std::upper_bound(v.begin(), v.end(), 5);

std::cout << low - v.begin() << " " << high - v.begin() << " ";
std::cout << high - low << " times";`,
      after: t('`high - low` counts the 5s without looking at each one. If there were a million of them, it would still be about 40 comparisons.', '`high - low` بتعد الـ 5 من غير ما تبص على كل واحدة. ولو كانوا مليون، برضه حوالي 40 مقارنة.'),
    },
    {
      id: 'missing',
      kind: 'predict',
      title: t('And if it is not there?', 'طب لو مش موجودة؟'),
      body: t('There is no 4. Where do the two iterators point?', 'مفيش 4. الـ iterators هيشاوروا على فين؟'),
      code: mainWith('algorithm', 'vector')`std::vector<int> v{1, 3, 5, 8};
std::cout << std::lower_bound(v.begin(), v.end(), 4) - v.begin() << " ";
std::cout << std::upper_bound(v.begin(), v.end(), 4) - v.begin() << " ";
std::cout << std::lower_bound(v.begin(), v.end(), 9) - v.begin();`,
      options: [
        { screen: '2 2 4', why: t('Both point at the 5, the place where a 4 would belong. For 9 that is the end.', 'الاتنين على الـ 5، المكان اللي الـ 4 المفروض تقعد فيه. والـ 9 مكانها في الآخر.') },
        { screen: '1 2 4', why: t('3 is smaller than 4, so `lower_bound` moves past it.', 'الـ 3 أصغر من 4، فـ `lower_bound` بتعدّيها.') },
        { screen: '4 4 4', why: t('It is not "not found". It is "here it would belong".', 'دي مش "مالقتش". دي "مكانها هنا".') },
      ],
      answer: 0,
    },
    {
      id: 'insert',
      kind: 'code',
      mode: 'write',
      title: t('Stay sorted', 'خليها مترتبة'),
      body: t('Exactly that makes `lower_bound` so useful: it finds the place for something new. Write `add(v, x)`, so that `v` stays sorted, **without** calling `sort`. Expected: `2 4 6 9`.', 'وده بالظبط اللي بيخلي `lower_bound` مفيدة: بتلاقي مكان للحاجة الجديدة. اكتب `add(v, x)` بحيث `v` تفضل مترتبة، **من غير** ما تنادي `sort`. المتوقع: `2 4 6 9`.'),
      start: program(cpp`void add(std::vector<int>& v, int x) {
  v.push_back(x);
}`, cpp`std::vector<int> v;
for (int x : {6, 2, 9, 4}) add(v, x);
for (int x : v) std::cout << x << " ";`, 'algorithm', 'vector'),
      solution: program(cpp`void add(std::vector<int>& v, int x) {
  v.insert(std::lower_bound(v.begin(), v.end(), x), x);
}`, cpp`std::vector<int> v;
for (int x : {6, 2, 9, 4}) add(v, x);
for (int x : v) std::cout << x << " ";`, 'algorithm', 'vector'),
      hints: [t('`v.insert(where, x)` puts `x` in front of the iterator `where`.', '`v.insert(where, x)` بتحط `x` قبل الـ iterator ‏`where`.'), t('And `where` is `std::lower_bound(v.begin(), v.end(), x)`.', 'و`where` هي `std::lower_bound(v.begin(), v.end(), x)`.')],
      check: { cases: [{ output: '2 4 6 9' }], calls: [{ code: 'std::vector<int> v{5}; add(v, 5); add(v, 1); add(v, 7); for (int x : v) std::cout << x;', prints: '1557' }], uses: [{ code: ['lower_bound', 'upper_bound'], say: t('Find the place with `std::lower_bound`.', 'لاقي المكان بـ `std::lower_bound`.') }] },
      done: t('Finding takes `O(log n)`, moving over takes `O(n)`. Still often the fastest way for a few thousand items.', 'إيجاد المكان `O(log n)`، والزحزحة `O(n)`. ومع كام ألف عنصر دي كتير بتبقى أسرع طريقة.'),
    },
    {
      id: 'range',
      kind: 'code',
      mode: 'write',
      title: t('Between two prices', 'بين سعرين'),
      body: t('Write `between(prices, from, to)`: how many prices lie from `from` to `to`, both included? No loop needed. Expected: `3`.', 'اكتب `between(prices, from, to)`: كام سعر من `from` لحد `to`، والاتنين محسوبين؟ ومن غير loop. المتوقع: `3`.'),
      start: program(cpp`int between(const std::vector<int>& prices, int from, int to) {
  return 0;
}`, cpp`std::cout << between({5, 10, 15, 20, 40}, 10, 20);`, 'algorithm', 'vector'),
      solution: program(cpp`int between(const std::vector<int>& prices, int from, int to) {
  auto low = std::lower_bound(prices.begin(), prices.end(), from);
  auto high = std::upper_bound(prices.begin(), prices.end(), to);
  return static_cast<int>(high - low);
}`, cpp`std::cout << between({5, 10, 15, 20, 40}, 10, 20);`, 'algorithm', 'vector'),
      hints: [t('The lower fence for `from`, the upper fence for `to`.', 'السور التحتاني لـ `from`، والفوقاني لـ `to`.'), t('Then `high - low`.', 'وبعدها `high - low`.')],
      check: { cases: [{ output: '3' }], calls: [{ code: 'std::cout << between({}, 1, 2) << between({1, 1, 2, 2, 2, 3}, 2, 2) << between({1, 9}, 3, 5) << between({4, 5}, 0, 99);', prints: '0302' }] },
      done: t('Shops do this for the price slider, for a million products.', 'المتاجر بتعمل كده مع سلايدر السعر، على مليون منتج.'),
    },
    {
      id: 'rule',
      kind: 'watch',
      title: t('Sorted by your rule', 'مترتبة بقاعدتك'),
      body: t('Is the data sorted by your own rule, then the search needs **the same** rule.', 'لو البيانات مترتبة بقاعدتك، البحث محتاج **نفس** القاعدة.'),
      code: program(cpp`struct Song {
  std::string title;
  int year;
};`, cpp`std::vector<Song> songs{{"Old", 1970}, {"Mid", 1999}, {"New", 2020}};

auto it = std::lower_bound(songs.begin(), songs.end(), 1990,
                           [](const Song& s, int year) { return s.year < year; });

std::cout << it->title << " " << it->year;`, 'algorithm', 'string', 'vector'),
      after: t('We look for a number among songs. So the lambda gets one song and one number: "is this song still **before** what I am looking for?"', 'إحنا بندوّر على رقم وسط أغاني. فالـ lambda بتاخد أغنية ورقم: "الأغنية دي لسه **قبل** اللي بدوّر عليه؟"'),
    },
    {
      id: 'answer',
      kind: 'idea',
      title: t('Searching for the answer itself', 'تدوّر على الإجابة نفسها'),
      body: p(
        [
          'Now the trick that experienced programmers love. You do not need a vector at all. You only need a question whose answer flips **once**: no, no, no, **yes, yes, yes**.',
          '"Can I copy 1,000 pages in `t` minutes?" With too little time: no. From some point on: yes, forever. So search for the flip by halving, over the **possible answers**.',
        ],
        [
          'ودلوقتي الحركة اللي المبرمجين القدام بيحبوها. إنت مش محتاج vector أصلًا. محتاج بس سؤال إجابته بتتقلب **مرة واحدة**: لأ، لأ، لأ، **أيوه، أيوه، أيوه**.',
          '"أقدر أصوّر 1000 صفحة في `t` دقيقة؟" لو الوقت قليل: لأ. ومن نقطة معينة: أيوه، وعلى طول. يبقى دوّر على نقطة القلبة بالقسمة على اتنين، على **الإجابات الممكنة** نفسها.',
        ],
      ),
      code: mainWith()`// Smallest whole number whose square is at least 2000
int low = 0;
int high = 2000;
while (low < high) {
  int mid = low + (high - low) / 2;
  if (mid * mid >= 2000) high = mid;   // yes: maybe an even smaller one
  else low = mid + 1;                  // no: it must be larger
}
std::cout << low;`,
      after: t('11 rounds instead of 45. With an answer up to a billion: 30 instead of a billion.', '11 لفة بدل 45. ولو الإجابة ممكن توصل لمليار: 30 بدل مليار.'),
    },
    {
      id: 'copies',
      kind: 'code',
      mode: 'build',
      title: t('Two printers', 'طابعتين'),
      body: t('One printer needs `a` seconds per page, the other `b`. Both work at the same time. Write `seconds(pages, a, b)`: the shortest time for all pages. In `t` seconds they manage `t / a + t / b` pages. Expected: `6 1`.', 'طابعة بتاخد `a` ثانية للصفحة، والتانية `b`. والاتنين شغالين مع بعض. اكتب `seconds(pages, a, b)`: أقل وقت لكل الصفحات. في `t` ثانية بيخلّصوا `t / a + t / b` صفحة. المتوقع: `6 1`.'),
      start: program(cpp`int seconds(int pages, int a, int b) {
  int low = 0;
  int high = pages * a;

  return low;
}`, cpp`std::cout << seconds(5, 2, 3) << " " << seconds(2, 1, 1);`),
      solution: program(cpp`int seconds(int pages, int a, int b) {
  int low = 0;
  int high = pages * a;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (mid / a + mid / b >= pages) high = mid;
    else low = mid + 1;
  }
  return low;
}`, cpp`std::cout << seconds(5, 2, 3) << " " << seconds(2, 1, 1);`),
      hints: [t('The question: `mid / a + mid / b >= pages`.', 'السؤال: `mid / a + mid / b >= pages`.'), t('Yes → `high = mid;`, no → `low = mid + 1;`', 'أيوه ← `high = mid;`، ولأ ← `low = mid + 1;`')],
      check: { cases: [{ output: '6 1' }], calls: [{ code: 'std::cout << seconds(1, 5, 9) << " " << seconds(1000000, 3, 7) << " " << seconds(3, 10, 1);', prints: '5 2100000 3' }] },
      done: t('Even a million pages take only about 20 rounds. This trick is called **binary search on the answer**.', 'حتى مليون صفحة بياخدوا حوالي 20 لفة بس. والحركة دي اسمها **binary search on the answer**.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`lower_bound`: first one not smaller. `upper_bound`: first one greater.', '`lower_bound`: أول واحد مش أصغر. `upper_bound`: أول واحد أكبر.'),
        t('Only on sorted data, with the same rule.', 'على بيانات مترتبة بس، وبنفس القاعدة.'),
        t('Not found means: here it would belong.', 'مش موجود معناها: مكانه هنا.'),
        t('For `map` and `set` use their own `.lower_bound(x)`.', 'مع `map` و`set` استخدم `.lower_bound(x)` بتاعتهم هما.'),
        t('No, no, yes, yes? Then halve the answers.', 'لأ، لأ، أيوه، أيوه؟ يبقى اقسم الإجابات على اتنين.'),
      ],
      next: t('Next: functions you can store in a map.', 'اللي جاي: دوال تتخزن في map.'),
    },
  ],
};
