import type { Lesson } from '../types.ts';
import { main, mainWith, t } from '../write.ts';

export const arrayLoops: Lesson = {
  id: 'c5-loops',
  title: t('Walking through an array', 'امشي على الـ array'),
  shortTitle: 'Arrays & loops',
  goal: t('Add up, count, and find the biggest: the patterns behind almost every program.', 'اجمع وعدّ وهات الأكبر: الأنماط اللي تقريبًا ورا كل برنامج.'),
  xp: 65,
  steps: [
    {
      id: 'sum',
      kind: 'watch',
      title: t('A box for the total', 'صندوق للمجموع'),
      body: t('`i` is a finger that points at one box, then the next. Follow the blue box while `total` grows.', '`i` زي صباعك: بيشاور على صندوق وبعدين اللي بعده. تابع الصندوق الأزرق و`total` بتكبر.'),
      code: main`
int coins[4] = {5, 1, 10, 2};
int total = 0;
for (int i = 0; i < 4; i++) {
  total += coins[i];
}
std::cout << total;`,
      after: t('Three parts, always the same: an answer that starts empty **before** the loop, one small update for each box, and the result **after** it.', '3 حاجات ثابتة دايمًا: إجابة بتبدأ فاضية **قبل** الـ loop، وتحديث صغير مع كل صندوق، والنتيجة **بعدها**.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('The line you will write most', 'أكتر سطر هتكتبه'),
      body: t('Every piece has a reason.', 'كل حتة ليها سبب.'),
      parts: [
        { code: 'for (int i = 0;', name: t('Start at 0', 'ابدأ من 0'), says: t('Because the first box is number 0.', 'عشان أول صندوق رقمه 0.') },
        { code: ' i < 4;', name: t('Stop before the size', 'اقف قبل العدد'), says: t('`<`, not `<=`. Box 4 does not exist.', '`<` مش `<=`. صندوق 4 مش موجود.') },
        { code: ' i++)', name: t('Next box', 'الصندوق اللي بعده'), says: t('One step to the right.', 'خطوة لليمين.') },
        { code: ' {\n  total += coins[i];\n}', name: t('Work with this box', 'اشتغل على الصندوق ده'), says: t('`i` is the **position**. `coins[i]` is the **value** there. Mixing up these two is the most common mistake with arrays.', '`i` هو **المكان**. و`coins[i]` هي **القيمة** اللي فيه. أشهر غلطة في الـ arrays إنك تلخبط بين الاتنين.') },
      ],
    },
    {
      id: 'position-or-value',
      kind: 'predict',
      title: t('Position or value?', 'مكان ولا قيمة؟'),
      body: t('Somebody forgot something small.', 'فيه حد نسي حاجة صغيرة.'),
      code: main`
int bags[3] = {10, 20, 30};
int total = 0;
for (int i = 0; i < 3; i++) {
  total += i;
}
std::cout << total;`,
      options: [
        { screen: '60', why: t('That needs `bags[i]`. Here only `i` is added.', 'ده محتاج `bags[i]`. هنا بنجمع `i` بس.') },
        { screen: '3', why: t('It adds 0, 1 and 2: the positions. The bags were never opened.', 'جمع 0 و1 و2، يعني الأماكن. والشنط محدش فتحها.') },
        { screen: '6', why: t('That would be 1 + 2 + 3, but `i` goes 0, 1, 2.', 'دي 1 + 2 + 3، بس `i` بتبقى 0 و1 و2.') },
      ],
      answer: 1,
    },
    {
      id: 'average',
      kind: 'code',
      mode: 'write',
      title: t('Class average', 'متوسط الفصل'),
      body: t('Read 5 marks into an array, then print their average. For `10 8 9 7 8` the answer is `8.4`.', 'اقرا 5 درجات في array، وبعدها اطبع المتوسط. مع `10 8 9 7 8` الإجابة `8.4`.'),
      start: main`
const int COUNT = 5;
int marks[COUNT] = {};
// 1. Read them   2. Add them up   3. Print the average
`,
      input: '10 8 9 7 8',
      solution: main`
const int COUNT = 5;
int marks[COUNT] = {};
int total = 0;
for (int i = 0; i < COUNT; i++) {
  std::cin >> marks[i];
  total += marks[i];
}
std::cout << static_cast<double>(total) / COUNT;`,
      hints: [
        t('`std::cin >> marks[i];` inside a loop fills one box per round.', '`std::cin >> marks[i];` جوه loop بتملا صندوق في كل لفة.'),
        t('Got `8`? Whole number divided by whole number drops the decimals. Use `static_cast<double>(total)`.', 'طلعت `8`؟ رقم صحيح على رقم صحيح بيرمي الكسر. استخدم `static_cast<double>(total)`.'),
      ],
      check: { cases: [{ input: '10 8 9 7 8', output: '8.4' }, { input: '0 0 0 0 1', output: '0.2' }, { input: '5 5 5 5 5', output: '5' }] },
      done: t('Change `COUNT` to 30 and the same program serves a whole class.', 'غيّر `COUNT` لـ 30 والبرنامج نفسه يخدّم فصل كامل.'),
    },
    {
      id: 'biggest',
      kind: 'watch',
      title: t('King of the hill', 'مين الملك؟'),
      body: t('To find the biggest, let the first one be king. Every other value challenges it, and a bigger one takes the crown.', 'عشان تلاقي الأكبر، خلي أول واحد هو الملك. كل واحد بعده بيتحداه، واللي أكبر بياخد التاج.'),
      code: main`
int heights[5] = {160, 172, 158, 181, 169};
int best = heights[0];
for (int i = 1; i < 5; i++) {
  if (heights[i] > best) {
    best = heights[i];
  }
}
std::cout << best;`,
      after: t('The loop starts at 1, because box 0 is already king.', 'الـ loop بدأت من 1، لأن صندوق 0 هو الملك أصلًا.'),
    },
    {
      id: 'cold',
      kind: 'code',
      mode: 'fix',
      title: t('A warm day in Siberia', 'يوم دافي في سيبيريا'),
      body: t('The warmest of these days was `-12`, but the program says 0.', 'أدفى يوم في دول كان `-12`، بس البرنامج بيقول 0.'),
      start: main`
int temps[4] = {-30, -12, -25, -18};
int warmest = 0;
for (int i = 0; i < 4; i++) {
  if (temps[i] > warmest) {
    warmest = temps[i];
  }
}
std::cout << warmest;`,
      solution: main`
int temps[4] = {-30, -12, -25, -18};
int warmest = temps[0];
for (int i = 1; i < 4; i++) {
  if (temps[i] > warmest) {
    warmest = temps[i];
  }
}
std::cout << warmest;`,
      hints: [t('Nobody below zero can beat 0. Who should the first king be?', 'محدش تحت الصفر هيغلب 0. يبقى مين المفروض يكون أول ملك؟')],
      check: { cases: [{ output: '-12' }], uses: [{ code: 'temps[0]', say: t('Start from a real value: the first box.', 'ابدأ من قيمة حقيقية: أول صندوق.') }] },
      done: t('Never start a "biggest" at 0. Start with a value that is really in the list.', 'أوعى تبدأ "الأكبر" بـ 0. ابدأ بقيمة موجودة فعلًا في القايمة.'),
    },
    {
      id: 'where',
      kind: 'code',
      mode: 'write',
      title: t('Who has the biggest?', 'مين صاحب الأكبر؟'),
      body: t('Two arrays that belong together: `names[i]` scored `points[i]`. Print the winner and the score: `Salma 95`.', 'اتنين arrays تبع بعض: `names[i]` جاب `points[i]`. اطبع الفايز والنتيجة: `Salma 95`.'),
      start: mainWith('string')`
std::string names[4] = {"Adam", "Salma", "Omar", "Laila"};
int points[4] = {80, 95, 60, 90};
// Remember the position of the best, not only the value
`,
      solution: mainWith('string')`
std::string names[4] = {"Adam", "Salma", "Omar", "Laila"};
int points[4] = {80, 95, 60, 90};
int best = 0;
for (int i = 1; i < 4; i++) {
  if (points[i] > points[best]) {
    best = i;
  }
}
std::cout << names[best] << " " << points[best];`,
      hints: [
        t('Let `best` be a **position**: `int best = 0;`', 'خلي `best` **مكان**: `int best = 0;`'),
        t('Compare `points[i] > points[best]`, and store `best = i;`.', 'قارن `points[i] > points[best]`، وخزّن `best = i;`.'),
      ],
      check: { cases: [{ output: 'Salma 95' }], uses: [{ code: 'for', say: t('Let a loop find the winner.', 'خلي loop هي اللي تلاقي الفايز.') }] },
      done: t('A position is worth more than a value: with it you can reach both arrays.', 'المكان أفيد من القيمة: بيه بتوصل للـ arrays الاتنين.'),
    },
    {
      id: 'tally',
      kind: 'watch',
      title: t('Boxes as counters', 'صناديق بتعدّ'),
      body: t('A clever trick: use the **value** as a **position**. Watch what `seen[rolls[i]]++` does when a 3 comes up.', 'حركة ذكية: استخدم **القيمة** كأنها **مكان**. شوف `seen[rolls[i]]++` بتعمل إيه لما ييجي 3.'),
      code: main`
int rolls[6] = {3, 1, 3, 6, 3, 1};
int seen[7] = {};
for (int i = 0; i < 6; i++) {
  seen[rolls[i]]++;
}
std::cout << "3 came up " << seen[3] << " times";`,
      after: t('No `if` at all. We made 7 boxes so that box 6 exists, and simply left box 0 unused.', 'من غير ولا `if`. عملنا 7 صناديق عشان صندوق 6 يبقى موجود، وسبنا صندوق 0 من غير استخدام.'),
    },
    {
      id: 'chart',
      kind: 'code',
      mode: 'write',
      title: t('Draw a chart', 'ارسم chart'),
      body: t('Draw one line of `#` for each day. `sales` is `3 5 2`:\n\n`1 ###`\n`2 #####`\n`3 ##`', 'ارسم سطر `#` لكل يوم. `sales` فيها `3 5 2`:\n\n`1 ###`\n`2 #####`\n`3 ##`'),
      start: main`
int sales[3] = {3, 5, 2};
`,
      solution: main`
int sales[3] = {3, 5, 2};
for (int day = 0; day < 3; day++) {
  std::cout << day + 1 << " ";
  for (int i = 0; i < sales[day]; i++) {
    std::cout << "#";
  }
  std::cout << "\n";
}`,
      hints: [t('Two loops: the outer one picks a day, the inner one prints `sales[day]` marks.', 'اتنين loops: اللي بره بتختار اليوم، واللي جوه بتطبع `sales[day]` علامة.'), t('The new line comes after the inner loop.', 'السطر الجديد بييجي بعد الـ loop اللي جوه.')],
      check: { cases: [{ output: '1 ###\n2 #####\n3 ##' }], uses: [{ code: 'sales[', say: t('Take the lengths from `sales`.', 'هات الأطوال من `sales`.') }] },
      done: t('Now change the numbers in the braces. The drawing follows the data.', 'دلوقتي غيّر الأرقام اللي في الأقواس. الرسمة هتمشي ورا الداتا.'),
    },
    {
      id: 'backwards',
      kind: 'arrange',
      title: t('From the last to the first', 'من الآخر للأول'),
      body: t('Build the loop that prints `4321`.', 'ركّب الـ loop اللي تطبع `4321`.'),
      pieces: ['int i = 3', ';', 'i >= 0', ';', 'i--'],
      extras: ['i > 0'],
      before: '#include <iostream>\n\nint main() {\n  int a[4] = {1, 2, 3, 4};\n  for (',
      after: ') {\n    std::cout << a[i];\n  }\n  return 0;\n}\n',
      done: t('Start at size minus 1, and include 0 with `>=`. With `> 0` the first box would be skipped.', 'ابدأ من العدد ناقص 1، وخلي الـ 0 جوه بـ `>=`. مع `> 0` أول صندوق كان هيتنسي.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`for (int i = 0; i < size; i++)` visits every box once.', '`for (int i = 0; i < size; i++)` بتزور كل صندوق مرة.'),
        t('`i` is where. `a[i]` is what.', '`i` يعني فين. و`a[i]` يعني إيه اللي هناك.'),
        t('Total starts at 0. Biggest starts at the first value.', 'المجموع بيبدأ من 0. والأكبر بيبدأ من أول قيمة.'),
        t('Remembering the **position** of the best tells you more than its value.', 'لما تفتكر **مكان** الأحسن بتعرف أكتر من قيمته.'),
      ],
      next: t('Next: handing an array to a function, and a surprise waiting there.', 'اللي جاي: نبعت array لدالة، وفيه مفاجأة مستنياك.'),
    },
  ],
};
