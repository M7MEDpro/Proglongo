import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const bigO: Lesson = {
  id: 'c11-big-o',
  title: t('What happens with a million?', 'طب ولو بقوا مليون؟'),
  shortTitle: 'Big-O: how code slows down',
  goal: t('Say how much slower your code gets when the data grows.', 'قول كودك هيبطأ قد إيه لما البيانات تكبر.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Not seconds, but growth', 'مش ثواني، ده نمو'),
      body: p(
        [
          'You are looking for a name in a pile of papers. Twice as many papers, twice the work. In a sorted phone book you open the middle, and half of it is gone. Twice as many names? **One** step more.',
          'How many seconds it takes depends on the computer. How the work **grows** depends on your idea. That is what **Big-O** describes. With `n` items: `O(n)` grows along with it, `O(log n)` hardly grows at all, and `O(n²)` explodes.',
        ],
        [
          'بتدوّر على اسم في كومة ورق. ورق ضعف العدد، شغل الضعف. أما في دليل مترتب، بتفتح من النص فنصه راح. أسماء ضعف العدد؟ خطوة **واحدة** زيادة.',
          'كام ثانية دي حسب الجهاز. أما الشغل **بيكبر** إزاي فده حسب فكرتك. وده اللي **Big-O** بتوصفه. مع `n` عنصر: `O(n)` بتكبر معاه، و`O(log n)` تقريبًا مابتكبرش، و`O(n²)` بتنفجر.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Count the steps', 'عد الخطوات'),
      body: t('We look for the last one of 16 numbers, in both ways. Look at the two counters at the end.', 'بندوّر على آخر رقم من 16، بالطريقتين. بص على العدّادين في الآخر.'),
      code: program(cpp`int walk(const std::vector<int>& v, int x) {
  int steps = 0;
  for (int y : v) {
    steps++;
    if (y == x) break;
  }
  return steps;
}

int half(const std::vector<int>& v, int x) {
  int steps = 0;
  int low = 0;
  int high = static_cast<int>(v.size()) - 1;
  while (low <= high) {
    steps++;
    int middle = (low + high) / 2;
    if (v[middle] == x) break;
    if (v[middle] < x) low = middle + 1;
    else high = middle - 1;
  }
  return steps;
}`, cpp`std::vector<int> v;
for (int i = 0; i < 16; i++) v.push_back(i);
std::cout << walk(v, 15) << " or " << half(v, 15);`, 'vector'),
      after: t('For a million it would be 1,000,000 or 20 steps. No faster computer makes up for that.', 'لو مليون هتبقى 1,000,000 أو 20 خطوة. ومفيش جهاز أسرع يعوّض ده.'),
    },
    {
      id: 'table',
      kind: 'anatomy',
      stacked: true,
      title: t('The five you will meet', 'الخمسة اللي هتقابلهم'),
      body: t('Next to each: the steps for a million items.', 'جنب كل واحدة: عدد الخطوات لمليون عنصر.'),
      parts: [
        { code: 'O(1)       → 1', name: t('Always the same', 'ثابت دايمًا'), says: t('`v[i]`, `push_back` (on average), `unordered_map` lookup.', '`v[i]` و`push_back` (في المتوسط) والتدوير في `unordered_map`.') },
        { code: 'O(log n)   → 20', name: t('Halving', 'بيقسم على اتنين'), says: t('Binary search, `map` and `set`, `push` into a priority_queue.', 'الـ binary search، و`map` و`set`، و`push` في priority_queue.') },
        { code: 'O(n)       → 1 000 000', name: t('Once through', 'لفّة واحدة'), says: t('One loop, `std::find`, `insert` at the front of a vector.', 'loop واحدة، و`std::find`، و`insert` في أول الـ vector.') },
        { code: 'O(n log n) → 20 000 000', name: t('Good sorting', 'ترتيب شاطر'), says: t('`std::sort`. Still fine.', '`std::sort`. ولسه تمام.') },
        { code: 'O(n²)      → 1 000 000 000 000', name: t('Everyone with everyone', 'الكل مع الكل'), says: t('Two nested loops. With a million you wait about a quarter of an hour, instead of a blink.', 'اتنين loops جوه بعض. مع مليون هتستنى حوالي ربع ساعة بدل رمشة عين.') },
      ],
    },
    {
      id: 'rules',
      kind: 'idea',
      title: t('Read it off the code', 'اقراها من الكود'),
      body: p(
        [
          '- Loops **inside** each other: multiply. Two over `n` make `O(n²)`.\n- Loops **after** each other: the bigger one wins. `O(n) + O(n)` stays `O(n)`.\n- Fixed numbers are dropped: `3n + 5` is `O(n)`.\n- Halved in every round? Then `log n`.\n- **Look for hidden loops.** `std::find` in a loop is a loop in a loop.',
        ],
        [
          '- ‏loops **جوه** بعض: اضرب. اتنين على `n` يبقوا `O(n²)`.\n- ‏loops **ورا** بعض: الأكبر بيكسب. ‏`O(n) + O(n)` بتفضل `O(n)`.\n- الأرقام الثابتة بتتشال: `3n + 5` هي `O(n)`.\n- بيتقسم على اتنين كل لفة؟ يبقى `log n`.\n- **دوّر على الـ loops المستخبية.** ‏`std::find` جوه loop هي loop جوه loop.',
        ],
      ),
    },
    {
      id: 'which',
      kind: 'predict',
      title: t('How often does it print?', 'هتزوّد كام مرة؟'),
      body: t('The inner loop starts at `i + 1`. With `n = 10` that gives…', 'الـ loop الداخلية بتبدأ من `i + 1`. مع `n = 10` ده يدي…'),
      code: program('', cpp`int n = 10;
int steps = 0;
for (int i = 0; i < n; i++) {
  for (int j = i + 1; j < n; j++) steps++;
}
std::cout << steps;`),
      options: [
        { screen: '100', why: t('That would be the full square, if `j` started at 0.', 'ده المربع الكامل لو `j` بدأت من 0.') },
        { screen: '45', why: t('9 + 8 + … + 1, which is n·(n−1)/2. A bit less than half of n², but still **`O(n²)`**: ten times the data, a hundred times the work.', '9 + 8 + … + 1، يعني n·(n−1)/2. أقل من نص n² بشوية، بس برضه **`O(n²)`**: بيانات 10 أضعاف، شغل 100 ضعف.') },
        { screen: '20', why: t('Nested loops multiply, they do not add.', 'الـ loops اللي جوه بعض بتتضرب مش بتتجمع.') },
      ],
      answer: 1,
    },
    {
      id: 'faster',
      kind: 'code',
      mode: 'fix',
      title: t('From n² to n', 'من n² لـ n'),
      body: t('`common` counts how many numbers of `a` also appear in `b`. For every number it walks through the whole of `b`. The check uses 3000 numbers each and only allows a limited number of steps. Put `b` into an `std::unordered_set` first. Expected: `2`.', '`common` بتعد كام رقم من `a` موجود كمان في `b`. وعلى كل رقم بتلف على `b` كلها. والاختبار بيستخدم 3000 رقم لكل واحدة وبيسمح بعدد خطوات محدود. حط `b` في `std::unordered_set` الأول. المتوقع: `2`.'),
      start: program(cpp`int common(const std::vector<int>& a, const std::vector<int>& b) {
  int count = 0;
  for (int x : a) {
    for (int y : b) {
      if (x == y) {
        count++;
        break;
      }
    }
  }
  return count;
}`, 'std::cout << common({1, 2, 3}, {3, 4, 1});', 'unordered_set', 'vector'),
      solution: program(cpp`int common(const std::vector<int>& a, const std::vector<int>& b) {
  std::unordered_set<int> inB(b.begin(), b.end());
  int count = 0;
  for (int x : a) {
    if (inB.contains(x)) count++;
  }
  return count;
}`, 'std::cout << common({1, 2, 3}, {3, 4, 1});', 'unordered_set', 'vector'),
      hints: [t('`std::unordered_set<int> inB(b.begin(), b.end());` goes **in front of** the loop.', '`std::unordered_set<int> inB(b.begin(), b.end());` مكانها **قبل** الـ loop.'), t('Then `if (inB.contains(x)) count++;`', 'وبعدها `if (inB.contains(x)) count++;`')],
      check: { cases: [{ output: '2' }], calls: [{ code: 'std::vector<int> a, b; for (int i = 0; i < 3000; i++) { a.push_back(i); b.push_back(i + 2999); } std::cout << common(a, b) << common({}, a);', prints: '10' }], uses: [{ code: 'unordered_set', say: t('Use an `std::unordered_set` for the numbers of `b`.', 'استخدم `std::unordered_set` لأرقام `b`.') }] },
      done: t('From 9 million comparisons down to about 6000 steps. The trick is always the same: remember instead of searching again. You pay with some memory.', 'من 9 مليون مقارنة لحوالي 6000 خطوة. والحيلة واحدة دايمًا: افتكر بدل ما تدوّر تاني. وبتدفع شوية ذاكرة.'),
    },
    {
      id: 'hidden',
      kind: 'predict',
      title: t('The hidden loop', 'الـ loop المستخبية'),
      body: t('Every number is put at the **front**, so all the others have to move up. How many moves is that altogether for 5 numbers?', 'كل رقم بيتحط في **الأول**، فالباقي كله لازم يتحرك. يبقوا كام حركة مع بعض لـ 5 أرقام؟'),
      code: program('', cpp`std::vector<int> v;
int moves = 0;
for (int i = 0; i < 5; i++) {
  moves += static_cast<int>(v.size());
  v.insert(v.begin(), i);
}
std::cout << moves;`, 'vector'),
      options: [
        { screen: '5', why: t('It looks like one loop. But `insert` at the front has one of its own.', 'شكلها loop واحدة. بس `insert` في الأول جواها loop بتاعتها.') },
        { screen: '10', why: t('0 + 1 + 2 + 3 + 4. For `n` numbers it is `O(n²)`, although you see only one `for`. `push_back` would not move a thing, and `std::deque` can do it at the front, too.', '0 + 1 + 2 + 3 + 4. ومع `n` رقم تبقى `O(n²)`، مع إنك شايف `for` واحدة بس. ‏`push_back` ماكانتش هتحرّك حاجة، و`std::deque` بتعرف تعملها من الأول كمان.') },
        { screen: '25', why: t('Not all five are there from the start.', 'الخمسة مش موجودين من البداية.') },
      ],
      answer: 1,
    },
    {
      id: 'honest',
      kind: 'idea',
      title: t('Do not overdo it', 'ماتبالغش'),
      body: p(
        [
          'Big-O is about **large** `n`. With 20 items everything is instant, and the simple loop over a vector often even wins, because it reads memory in one go.',
          'So: write it simply. Avoid `O(n²)` where the data can grow. And if something is slow, **measure** instead of guessing. How to do that is in chapter 16.',
        ],
        [
          'الـ Big-O بتتكلم عن `n` **كبيرة**. مع 20 عنصر كله لحظي، وكتير الـ loop البسيطة على vector بتكسب كمان، لأنها بتقرا الذاكرة ورا بعض.',
          'فـ: اكتبها بسيطة. وابعد عن `O(n²)` لو البيانات ممكن تكبر. ولو حاجة بطيئة، **قيس** بدل ما تخمّن. وإزاي تقيس ده في فصل 16.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Big-O says how the work grows with `n`.', 'الـ Big-O بتقول الشغل بيكبر إزاي مع `n`.'),
        t('Nested loops multiply, halving gives `log n`.', 'الـ loops جوه بعض بتتضرب، والقسمة على اتنين بتدي `log n`.'),
        t('Searching inside a loop: think of a set or a map.', 'بتدوّر جوه loop؟ فكّر في set أو map.'),
        t('With small data the simplest one is the best.', 'مع بيانات قليلة الأبسط هو الأحسن.'),
      ],
      next: t('Next: which container, then?', 'اللي جاي: يبقى أنهي container؟'),
    },
  ],
};
