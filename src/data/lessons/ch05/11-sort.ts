import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

const SORT = cpp`void sortList(std::vector<int>& list) {
  for (std::size_t i = 0; i < list.size(); i++) {
    std::size_t smallest = i;
    for (std::size_t j = i + 1; j < list.size(); j++) {
      if (list[j] < list[smallest]) {
        smallest = j;
      }
    }
    std::swap(list[i], list[smallest]);
  }
}`;

export const sorting: Lesson = {
  id: 'c5-sort',
  title: t('Sorting: by hand, then in one line', 'الترتيب: بإيدك، وبعدين في سطر'),
  shortTitle: 'Sorting',
  goal: t('Put a list in order yourself, then let the standard library do it faster.', 'رتّب القايمة بنفسك، وبعدين خلي المكتبة الجاهزة تعملها أسرع.'),
  xp: 65,
  steps: [
    {
      id: 'swap',
      kind: 'watch',
      title: t('Two cups, one table', 'كوبايتين وترابيزة'),
      body: t('To swap two values you need a third place, or one of them is lost. Sorting is nothing but swaps in a clever order.', 'عشان تبدّل قيمتين محتاج مكان تالت، وإلا واحدة هتضيع. والترتيب مش أكتر من تبديلات بنظام ذكي.'),
      code: mainWith('utility', 'vector')`
std::vector<int> v = {30, 10, 20};
int spare = v[0];
v[0] = v[1];
v[1] = spare;
std::swap(v[1], v[2]);
std::cout << v[0] << " " << v[1] << " " << v[2];`,
      after: t('Three lines by hand, or one `std::swap` from `<utility>`. The same thing happens.', '3 سطور بإيدك، أو `std::swap` واحدة من `<utility>`. نفس اللي بيحصل بالظبط.'),
    },
    {
      id: 'idea',
      kind: 'watch',
      title: t('Smallest first', 'الأصغر الأول'),
      body: t('This is **selection sort**, the way you would sort playing cards. Find the smallest and put it first. Then find the smallest of the rest and put it second. Follow `i` and `smallest`.', 'ده اسمه **selection sort**، وهو زي ما بترتب ورق الكوتشينة. هات الأصغر وحطه الأول. وبعدين هات أصغر واحد في الباقي وحطه التاني. تابع `i` و`smallest`.'),
      code: program(SORT, cpp`std::vector<int> cards = {7, 1, 3};
sortList(cards);
for (int c : cards) {
  std::cout << c << " ";
}`, 'utility', 'vector'),
      after: t('Everything left of `i` is finished and never moves again.', 'كل اللي على شمال `i` خلص ومش هيتحرك تاني.'),
    },
    {
      id: 'after-two',
      kind: 'predict',
      title: t('After two rounds', 'بعد لفتين'),
      body: t('Do the first two rounds in your head: find the smallest of the rest, and swap it into place.', 'اعمل أول لفتين في دماغك: هات أصغر واحد في الباقي وبدّله في مكانه.'),
      code: mainWith('utility', 'vector')`
std::vector<int> v = {5, 2, 8, 1};
for (std::size_t i = 0; i < 2; i++) {
  std::size_t smallest = i;
  for (std::size_t j = i + 1; j < v.size(); j++) {
    if (v[j] < v[smallest]) {
      smallest = j;
    }
  }
  std::swap(v[i], v[smallest]);
}
for (int x : v) {
  std::cout << x << " ";
}`,
      options: [
        { screen: '1 2 5 8 ', why: t('That is the end result. After two rounds only the first two places are certain.', 'دي النتيجة النهائية. بعد لفتين أول مكانين بس هما المضمونين.') },
        { screen: '1 2 8 5 ', why: t('Round 1 swaps 5 and 1: `1 2 8 5`. In round 2 the 2 is already the smallest, so it swaps with itself.', 'اللفة الأولى بدّلت 5 و1: `1 2 8 5`. وفي التانية الـ 2 أصلًا أصغر واحد، فاتبدلت مع نفسها.') },
        { screen: '2 5 1 8 ', why: t('That is what comparing neighbours would give. Here the smallest jumps straight to the front.', 'ده لو كنا بنقارن الجيران. هنا الأصغر بينط على طول في الأول.') },
      ],
      answer: 1,
    },
    {
      id: 'descending',
      kind: 'code',
      mode: 'fix',
      title: t('Best score on top', 'الأعلى فوق'),
      body: t('The scoreboard should go from **big to small**: `90 70 40 `. Which single character decides the direction?', 'لوحة النتايج المفروض من **الكبير للصغير**: `90 70 40 `. أنهي حرف واحد بيحدد الاتجاه؟'),
      start: program(SORT.replace(/smallest/g, 'pick'), cpp`std::vector<int> scores = {70, 40, 90};
sortList(scores);
for (int s : scores) {
  std::cout << s << " ";
}`, 'utility', 'vector'),
      solution: program(SORT.replace(/smallest/g, 'pick').replace('list[j] < list', 'list[j] > list'), cpp`std::vector<int> scores = {70, 40, 90};
sortList(scores);
for (int s : scores) {
  std::cout << s << " ";
}`, 'utility', 'vector'),
      hints: [t('Look at the comparison between `list[j]` and `list[pick]`.', 'بص على المقارنة بين `list[j]` و`list[pick]`.')],
      check: { cases: [{ output: '90 70 40' }], calls: [{ code: 'std::vector<int> a = {1, 5, 3, 5};\n  sortList(a);\n  std::cout << a[0] << a[1] << a[2] << a[3];', prints: '5531' }] },
      done: t('Sorting is always "who goes before whom?" One comparison answers it.', 'الترتيب دايمًا هو سؤال "مين قبل مين؟"، ومقارنة واحدة بتجاوب عليه.'),
    },
    {
      id: 'std-sort',
      kind: 'idea',
      title: t('Now the one-liner', 'ودلوقتي السطر الواحد'),
      body: p(
        [
          'In real projects nobody writes this by hand. `<algorithm>` has `std::sort`, tested for decades and much faster on long lists.',
          'It wants two places: where to begin and where to stop. For the whole list that is `v.begin(), v.end()`.',
          'So why did you write your own? Because now you know what is inside, and "find the smallest, swap" is a pattern you will use again. More friends from the same library: `std::reverse`, `std::count`, `std::find`.',
        ],
        [
          'في المشاريع الحقيقية محدش بيكتب ده بإيده. `<algorithm>` فيها `std::sort`، متجربة بقالها عشرات السنين وأسرع بكتير مع القوايم الطويلة.',
          'هي عايزة مكانين: تبدأ منين وتقف فين. ومع القايمة كلها دول `v.begin(), v.end()`.',
          'طب كتبتها بنفسك ليه؟ عشان دلوقتي إنت عارف جواها إيه، و"هات الأصغر وبدّل" نمط هتستخدمه تاني. ومن نفس المكتبة: `std::reverse` و`std::count` و`std::find`.',
        ],
      ),
      code: mainWith('algorithm', 'string', 'vector')`
std::vector<int> v = {4, 1, 3, 1};
std::sort(v.begin(), v.end());
for (int x : v) {
  std::cout << x << " ";
}
std::cout << "\nOnes: " << std::count(v.begin(), v.end(), 1) << "\n";

std::string word = "stop";
std::reverse(word.begin(), word.end());
std::cout << word;`,
      after: t('Text is sorted in dictionary order, but all capital letters come before the small ones.', 'النصوص بتترتب زي القاموس، بس كل الحروف الكابيتال بتيجي قبل السمول.'),
    },
    {
      id: 'median',
      kind: 'code',
      mode: 'write',
      title: t('The one in the middle', 'اللي في النص'),
      body: t('The **median** is the middle value of a sorted list. Read how many numbers there are (always odd), then the numbers, and print the median. For `5` and `9 1 7 3 100` print `7`.', 'الـ **median** هي القيمة اللي في نص القايمة بعد الترتيب. اقرا عدد الأرقام (دايمًا فردي)، وبعدين الأرقام، واطبع الـ median. مع `5` و`9 1 7 3 100` اطبع `7`.'),
      start: mainWith('algorithm', 'vector')`
int n = 0;
std::cin >> n;
std::vector<int> v(n);
`,
      input: '5\n9 1 7 3 100',
      solution: mainWith('algorithm', 'vector')`
int n = 0;
std::cin >> n;
std::vector<int> v(n);
for (int& x : v) {
  std::cin >> x;
}
std::sort(v.begin(), v.end());
std::cout << v[n / 2];`,
      hints: [t('`for (int& x : v)` with `std::cin >> x;` fills the list. The `&` matters.', '`for (int& x : v)` ومعاها `std::cin >> x;` بتملا القايمة. والـ `&` مهمة.'), t('With 5 items the middle is position 2, which is `5 / 2`.', 'مع 5 عناصر النص هو مكان 2، يعني `5 / 2`.')],
      check: { cases: [{ input: '5\n9 1 7 3 100', output: '7' }, { input: '1\n42', output: '42' }, { input: '3\n-5 0 -9', output: '-5' }] },
      done: t('The average of those numbers is 24, thanks to one huge value. The median does not care about it.', 'متوسط الأرقام دي 24 بسبب رقم واحد ضخم. إنما الـ median مش فارق معاها.'),
    },
    {
      id: 'anagram',
      kind: 'code',
      mode: 'build',
      title: t('Same letters?', 'نفس الحروف؟'),
      body: t('`listen` and `silent` use the same letters. Write `anagrams(a, b)`, which returns whether two words do. Sorting makes it almost free.', '`listen` و`silent` نفس الحروف بالظبط. اكتب `anagrams(a, b)` بترجع هل الكلمتين كده. والترتيب بيخليها سهلة جدًا.'),
      start: program(cpp`// Write anagrams here`, cpp`std::cout << (anagrams("listen", "silent") ? "yes" : "no");`, 'algorithm', 'string'),
      solution: program(cpp`bool anagrams(std::string a, std::string b) {
  std::sort(a.begin(), a.end());
  std::sort(b.begin(), b.end());
  return a == b;
}`, cpp`std::cout << (anagrams("listen", "silent") ? "yes" : "no");`, 'algorithm', 'string'),
      hints: [t('What do both words look like after sorting their letters?', 'الكلمتين هيبقى شكلهم إيه بعد ما ترتب حروفهم؟'), t('Take `a` and `b` by value: here you **want** copies you can shuffle.', 'خد `a` و`b` by value: هنا إنت **عايز** نسخ تلعب فيها.')],
      check: {
        cases: [{ output: 'yes' }],
        calls: [{ code: 'std::cout << anagrams("aab", "abb") << anagrams("", "") << anagrams("abc", "ab") << anagrams("dusty", "study");', prints: '0101' }],
      },
      done: t('A common trick: sort first, and a hard question becomes an easy one.', 'حركة مشهورة: رتّب الأول، والسؤال الصعب بيبقى سهل.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::swap(a, b)` exchanges two values safely.', '`std::swap(a, b)` بتبدّل قيمتين من غير ما حاجة تضيع.'),
        t('Selection sort: find the smallest of the rest, swap it into place, repeat.', 'الـ selection sort: هات أصغر واحد في الباقي، بدّله في مكانه، وكرر.'),
        t('`std::sort(v.begin(), v.end());` for real work.', '`std::sort(v.begin(), v.end());` للشغل الحقيقي.'),
        t('A sorted list makes the median, binary search and comparing easy.', 'القايمة المترتبة بتسهّل الـ median والـ binary search والمقارنة.'),
      ],
      next: t('Next: the project. A game for two players.', 'اللي جاي: المشروع. لعبة لاتنين.'),
    },
  ],
};
