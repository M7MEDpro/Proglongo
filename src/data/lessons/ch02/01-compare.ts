import type { Lesson } from '../types.ts';
import { main, mainWith, p, t } from '../write.ts';

const withString = mainWith('string');
const withMath = mainWith('cmath');

export const compare: Lesson = {
  id: 'c2-compare',
  title: t('Questions with a yes or no', 'أسئلة إجابتها آه أو لأ'),
  shortTitle: 'Comparisons & bool',
  goal: t('Ask C++ a question about your values and keep the answer.', 'اسأل C++ سؤال عن القيم اللي عندك، واحتفظ بالإجابة.'),
  xp: 50,
  steps: [
    {
      id: 'ask',
      kind: 'watch',
      title: t('Every decision starts with a question', 'أي قرار بيبدأ بسؤال'),
      body: p(
        ['Is the player old enough? Is the password right? Is the basket empty? A program can only decide after it asks.', 'A **comparison** is a question whose answer is always `true` or `false`. Type an age, run, and watch the answers.'],
        ['اللاعب سنه مناسب؟ الباسورد صح؟ السلة فاضية؟ البرنامج مش هيعرف ياخد قرار غير لما يسأل الأول.', 'الـ **comparison** سؤال إجابته يا `true` يا `false`، ومفيش تالت. اكتب سن وشغّل وشوف الإجابات.'],
      ),
      code: main`
int age = 0;
std::cin >> age;
std::cout << std::boolalpha;
std::cout << (age >= 18) << "\n";
std::cout << (age < 18) << "\n";
std::cout << (age == 18) << "\n";`,
      input: '17',
      after: t('Now try 18, then 19. The interesting age is exactly 18: it is the edge, and edges are where mistakes hide.', 'جرب 18 وبعدين 19. السن المهم هو 18 بالظبط: ده الحد، والغلطات بتستخبى عند الحدود.'),
    },
    {
      id: 'six',
      kind: 'anatomy',
      title: t('Six ways to ask', 'ست طرق تسأل بيهم'),
      body: t('Open each one. The two-character ones must be typed together, with no space inside.', 'افتح كل واحدة. اللي من علامتين لازم يتكتبوا لازقين في بعض من غير مسافة.'),
      parts: [
        { code: '==', name: t('Equal?', 'زي بعض؟'), says: t('**Two** equal signs ask. One equal sign stores. This is the most common mix-up in all of C++.', '**علامتين** يساوي بيسألوا. علامة واحدة بتخزن. ودي أشهر لخبطة في C++ كلها.') },
        { code: '!=', name: t('Different?', 'مختلفين؟'), says: t('Read `!` as "not": not equal. `lives != 0` means there is something left.', 'اقرا `!` على إنها "مش": مش زي بعض. `lives != 0` يعني لسه فيه أرواح.') },
        { code: '<', name: t('Smaller?', 'أصغر؟'), says: t('The narrow end points at the smaller one: `3 < 8`.', 'الطرف المدبب بيشاور على الصغير: `3 < 8`.') },
        { code: '>', name: t('Bigger?', 'أكبر؟'), says: t('`8 > 3`. If both are equal, the answer is `false`.', '`8 > 3`. ولو الاتنين قد بعض، الإجابة `false`.') },
        { code: '<=', name: t('Smaller or equal?', 'أصغر أو قده؟'), says: t('Accepts the edge too: `5 <= 5` is `true`.', 'بتقبل الحد نفسه كمان: `5 <= 5` بـ `true`.') },
        { code: '>=', name: t('Bigger or equal?', 'أكبر أو قده؟'), says: t('"18 or older" is `age >= 18`. The `=` always comes second.', '"18 سنة أو أكتر" هي `age >= 18`. والـ `=` دايمًا بتيجي في الآخر.') },
      ],
    },
    {
      id: 'edge',
      kind: 'predict',
      title: t('Right on the edge', 'على الحد بالظبط'),
      body: t('The pass mark is 50 and the student got exactly 50. Remember that `true` prints as 1.', 'النجاح من 50، والطالب جاب 50 بالظبط. وافتكر إن `true` بتتطبع 1.'),
      code: main`
int score = 50;
std::cout << (score > 50) << (score >= 50);`,
      options: [
        { screen: '11', why: t('50 is not bigger than 50.', 'الـ 50 مش أكبر من الـ 50.') },
        { screen: '00', why: t('`>=` includes the number itself.', '`>=` بتحسب الرقم نفسه معاها.') },
        { screen: '01', why: t('One `=` decides whether this student passes. Always ask yourself: should the edge count?', 'علامة `=` واحدة هي اللي بتحدد الطالب ده ناجح ولا لأ. اسأل نفسك دايمًا: الحد نفسه محسوب؟') },
      ],
      answer: 2,
    },
    {
      id: 'one-or-two',
      kind: 'predict',
      title: t('Asking does not change anything', 'السؤال مش بيغيّر حاجة'),
      body: t('What is in `x` after the question?', 'بعد السؤال، `x` فيها إيه؟'),
      code: main`
int x = 3;
std::cout << (x == 5) << " " << x;`,
      options: [
        { screen: '0 3', why: t('`==` only looks. The answer is no, and `x` is still 3.', '`==` بتبص بس. الإجابة لأ، و`x` لسه 3.') },
        { screen: '0 5', why: t('A single `=` would have stored 5. Two only compare.', 'لو كانت `=` واحدة كانت خزنت 5. الاتنين بيقارنوا بس.') },
        { screen: '1 5', why: t('3 and 5 are different, so the answer is false.', '3 و5 مختلفين، فالإجابة false.') },
      ],
      answer: 0,
    },
    {
      id: 'brackets',
      kind: 'code',
      mode: 'fix',
      title: t('Protect the question', 'احمي السؤال بأقواس'),
      body: t('Printing a comparison without brackets confuses C++: `<<` grabs `age` before the comparison happens. Read the error, then fix it so it prints `1`.', 'لو طبعت مقارنة من غير أقواس C++ بتتلخبط: `<<` بتخطف `age` قبل ما المقارنة تحصل. اقرا الـ error وصلّحه عشان يطبع `1`.'),
      start: main`
int age = 21;
std::cout << age >= 18;`,
      solution: main`
int age = 21;
std::cout << (age >= 18);`,
      hints: [t('Wrap the whole question: `(age >= 18)`', 'حوّط السؤال كله: `(age >= 18)`')],
      check: { cases: [{ output: '1' }], uses: [{ code: '>=', say: t('Keep the comparison and print its answer.', 'سيب المقارنة واطبع إجابتها.') }] },
      done: t('Brackets say "answer this first".', 'الأقواس معناها "جاوب على ده الأول".'),
    },
    {
      id: 'keep-answer',
      kind: 'code',
      mode: 'write',
      title: t('Keep the answer', 'احتفظ بالإجابة'),
      body: t('An answer is a value, so it fits in a `bool`: `bool isHot = temperature > 30;`\n\nRead an age. Store in a `bool` called `canVote` whether it is 18 or more, then print `canVote`.', 'الإجابة قيمة زي أي قيمة، فمكانها صندوق `bool`: `bool isHot = temperature > 30;`\n\nاقرا السن. وفي `bool` اسمه `canVote` خزّن هل هو 18 أو أكتر، وبعدين اطبع `canVote`.'),
      start: main`
int age = 0;
std::cin >> age;
`,
      input: '20',
      solution: main`
int age = 0;
std::cin >> age;
bool canVote = age >= 18;
std::cout << canVote;`,
      hints: [t('The right side of the `=` is the question itself.', 'اللي على يمين الـ `=` هو السؤال نفسه.')],
      check: {
        cases: [{ input: '20', output: '1' }, { input: '18', output: '1' }, { input: '17', output: '0' }],
        uses: [{ code: 'bool canVote', say: t('Store the answer in `bool canVote`.', 'خزّن الإجابة في `bool canVote`.') }],
      },
      done: t('A good `bool` name reads like a statement: `canVote`, `isReady`, `hasKey`.', 'اسم الـ `bool` الحلو بيتقري كجملة: `canVote` و`isReady` و`hasKey`.'),
    },
    {
      id: 'even',
      kind: 'code',
      mode: 'write',
      title: t('Even or odd?', 'زوجي ولا فردي؟'),
      body: t('An even number leaves nothing when divided by 2. Read a number and print `1` if it is even and `0` if it is odd.', 'الرقم الزوجي لما تقسمه على 2 مش بيتبقى منه حاجة. اقرا رقم واطبع `1` لو زوجي و`0` لو فردي.'),
      start: main`
int number = 0;
std::cin >> number;
`,
      input: '6',
      solution: main`
int number = 0;
std::cin >> number;
std::cout << (number % 2 == 0);`,
      hints: [
        t('You met `%` in the maths lesson. What does `6 % 2` give?', '`%` قابلتها في درس الحسابات. `6 % 2` بكام؟'),
        t('Compare that remainder with 0.', 'قارن الباقي ده بـ 0.'),
      ],
      check: { cases: [{ input: '6', output: '1' }, { input: '7', output: '0' }, { input: '0', output: '1' }, { input: '-3', output: '0' }] },
      done: t('Maths first, comparison last: `%` runs before `==`, so no extra brackets were needed inside.', 'الحساب الأول والمقارنة في الآخر: `%` بتتنفذ قبل `==`، فماحتجناش أقواس زيادة جوه.'),
    },
    {
      id: 'text',
      kind: 'predict',
      title: t('Comparing text', 'مقارنة النصوص'),
      body: t('`==` works on `std::string` too, letter by letter.', '`==` بتشتغل مع `std::string` كمان، حرف بحرف.'),
      code: withString`
std::string typed = "cairo";
std::cout << (typed == "Cairo") << (typed == "cairo");`,
      options: [
        { screen: '11', why: t('To a computer, `c` and `C` are two different characters.', 'بالنسبة للكمبيوتر `c` و`C` حرفين مختلفين.') },
        { screen: '01', why: t('One capital letter is enough to make two texts different.', 'حرف كابيتال واحد كفاية يخلي النصين مختلفين.') },
        { screen: '00', why: t('The second one matches exactly.', 'التانية مطابقة بالحرف.') },
      ],
      answer: 1,
    },
    {
      id: 'decimals',
      kind: 'predict',
      title: t('A strange one', 'واحدة غريبة'),
      body: t('0.1 + 0.2 is 0.3. Everybody knows that.', '0.1 + 0.2 = 0.3. دي الكل عارفها.'),
      code: main`
double sum = 0.1 + 0.2;
std::cout << (sum == 0.3);`,
      options: [
        { screen: '1', why: t('On paper, yes. In a `double`, not quite.', 'على الورق آه. في `double` مش بالظبط.') },
        { screen: '0', why: t('A `double` stores 0.1 almost exactly, the way 1/3 is almost 0.333. The tiny errors add up to 0.30000000000000004.', 'الـ `double` بيخزن 0.1 بالتقريب، زي ما 1/3 تقريبًا 0.333. والفروق الصغيرة دي اتجمعت وبقت 0.30000000000000004.') },
      ],
      answer: 1,
    },
    {
      id: 'close-enough',
      kind: 'code',
      mode: 'fix',
      title: t('Close enough', 'قريب كفاية'),
      body: t('With decimals, do not ask "are they equal?". Ask "is the distance between them tiny?". `std::abs` from `<cmath>` gives the distance.\n\nChange the question so this prints `1`.', 'مع الكسور ماتسألش "زي بعض؟". اسأل "الفرق بينهم صغير جدًا؟". و`std::abs` من `<cmath>` بتجيبلك الفرق.\n\nغيّر السؤال عشان يطبع `1`.'),
      start: withMath`
double sum = 0.1 + 0.2;
std::cout << (sum == 0.3);`,
      solution: withMath`
double sum = 0.1 + 0.2;
std::cout << (std::abs(sum - 0.3) < 0.0001);`,
      hints: [
        t('The distance is `std::abs(sum - 0.3)`.', 'الفرق هو `std::abs(sum - 0.3)`.'),
        t('Ask whether that distance is smaller than something like `0.0001`.', 'اسأل: الفرق ده أصغر من رقم صغير زي `0.0001`؟'),
      ],
      check: { cases: [{ output: '1' }], uses: [{ code: 'abs', say: t('Measure the distance with `std::abs`.', 'قيس الفرق بـ `std::abs`.') }] },
      done: t('Whole numbers: use `==` freely. Decimals: compare the distance.', 'أرقام صحيحة: استخدم `==` براحتك. كسور: قارن الفرق.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('A comparison answers `true` or `false`, and the answer fits in a `bool`.', 'المقارنة بترد بـ `true` أو `false`، والإجابة بتتحط في `bool`.'),
        t('`==` asks, `=` stores.', '`==` بتسأل، و`=` بتخزن.'),
        t('`>=` counts the edge, `>` does not.', '`>=` بتحسب الحد نفسه، و`>` لأ.'),
        t('`n % 2 == 0` asks "is it even?".', '`n % 2 == 0` بتسأل "زوجي؟".'),
        t('Never use `==` on decimals.', 'ماتستخدمش `==` مع الكسور.'),
      ],
      next: t('Next: doing something with the answer.', 'اللي جاي: نعمل حاجة بالإجابة دي.'),
    },
  ],
};
