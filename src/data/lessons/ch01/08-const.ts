import type { Lesson } from '../types.ts';
import { main, p, t } from '../write.ts';

export const constAuto: Lesson = {
  id: 'c1-const',
  title: t('const and auto', 'const و auto'),
  shortTitle: 'const & auto',
  goal: t('Protect values that must not change, and let C++ work out obvious types.', 'احمي القيم اللي ماينفعش تتغير، وسيب C++ تستنتج النوع لما يبقى واضح.'),
  xp: 50,
  steps: [
    {
      id: 'magic',
      kind: 'idea',
      title: t('What is 0.14?', 'إيه الـ 0.14 دي؟'),
      body: p(
        [
          'You open some code you wrote last year. There is a `0.14` in seven places. Is it the tax? A discount? If the tax changes, which ones do you edit?',
          'A bare number with no explanation is called a **magic number**. Give it a name, and the code explains itself. Add `const`, and nobody can change it by accident.',
        ],
        [
          'فتحت كود كتبته من سنة، ولقيت `0.14` في سبع أماكن. دي الضريبة؟ ولا خصم؟ ولو الضريبة اتغيرت، هتعدّل أنهي واحدة فيهم؟',
          'الرقم اللي واقف لوحده من غير شرح اسمه **magic number**. إديله اسم والكود يشرح نفسه. وزوّد `const` ومحدش هيعرف يغيره بالغلط.',
        ],
      ),
      code: main`
const double TAX = 0.14;
double price = 200;
std::cout << price * TAX;`,
      after: t('Many programmers write constants in CAPITALS so they stand out. It is a habit, not a rule.', 'مبرمجين كتير بيكتبوا الثوابت بحروف كبيرة عشان تبان. دي عادة مش قاعدة.'),
    },
    {
      id: 'locked',
      kind: 'code',
      mode: 'fix',
      title: t('Locked means locked', 'مقفول يعني مقفول'),
      body: t('A sale starts and someone tries to change the constant. Run it to see how C++ reacts. Then leave `PRICE` alone and store the sale price in a new variable called `sale`, so it prints `80`.', 'الخصومات بدأت وحد بيحاول يغير الثابت. شغّل وشوف C++ هتعمل إيه. وبعدين سيب `PRICE` في حاله، وحط سعر الخصم في متغير جديد اسمه `sale` عشان يطبع `80`.'),
      start: main`
const int PRICE = 100;
PRICE = PRICE - 20;
std::cout << PRICE;`,
      solution: main`
const int PRICE = 100;
int sale = PRICE - 20;
std::cout << sale;`,
      hints: [t('You may read `PRICE` as often as you like. You just cannot store into it.', 'تقدر تقرا `PRICE` زي ما إنت عايز، بس ماينفعش تخزن فيه.')],
      check: { cases: [{ output: '80' }], uses: [{ code: 'const int PRICE', say: t('Keep `PRICE` constant.', 'سيب `PRICE` ثابت زي ما هو.') }] },
      done: t('The compiler is now guarding that value for you, for free.', 'الـ compiler دلوقتي بيحرس القيمة دي مكانك، وببلاش.'),
    },
    {
      id: 'needs-value',
      kind: 'predict',
      title: t('A constant with no value', 'ثابت من غير قيمة'),
      body: t('What happens here?', 'هيحصل إيه هنا؟'),
      code: main`
const int LIMIT;
LIMIT = 10;
std::cout << LIMIT;`,
      options: [
        { screen: '10', why: t('It would have to change after being created, and that is forbidden.', 'كده لازم يتغير بعد ما اتعمل، وده ممنوع.') },
        { screen: '0', why: t('Nothing is printed at all.', 'مفيش حاجة هتتطبع أصلًا.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('A `const` can never be filled later, so it must get its value on the line that creates it.', 'الـ `const` ماينفعش يتملي بعدين، فلازم ياخد قيمته في نفس السطر اللي بيتعمل فيه.') },
      ],
      answer: 2,
    },
    {
      id: 'auto',
      kind: 'watch',
      title: t('Let C++ pick the type', 'سيب C++ تختار النوع'),
      body: t('With `auto`, C++ copies the type from the value on the right. Step through and read the type shown on each box.', 'مع `auto`، C++ بتاخد النوع من القيمة اللي على اليمين. امشي خطوة خطوة واقرا النوع المكتوب على كل صندوق.'),
      code: main`
auto lives = 3;
auto speed = 2.5;
auto key = 'W';
auto alive = true;`,
      after: t('`auto` does not mean "any type". `lives` is an `int` from this line on, exactly as if you had written it.', '`auto` مش معناها "أي نوع". `lives` بقى `int` من السطر ده، كأنك كاتبها بإيدك بالظبط.'),
    },
    {
      id: 'auto-int',
      kind: 'predict',
      title: t('The type is decided once', 'النوع بيتحدد مرة واحدة'),
      body: t('What does `temp` hold at the end?', 'في الآخر `temp` هيبقى فيه إيه؟'),
      code: main`
auto temp = 20;
temp = 36.6;
std::cout << temp;`,
      options: [
        { screen: '36.6', why: t('`20` has no point, so `temp` became an `int` on line 4.', '`20` مفيهاش علامة عشرية، فـ `temp` بقى `int` من سطر 4.') },
        { screen: '36', why: t('`auto temp = 20;` made an `int`, so 36.6 lost its decimals. Writing `20.0` would have made a `double`.', '`auto temp = 20;` عملت `int`، فـ 36.6 خسرت الكسر. لو كانت `20.0` كان بقى `double`.') },
        { screen: '20', why: t('It was changed on line 5.', 'اتغير في سطر 5.') },
      ],
      answer: 1,
    },
    {
      id: 'auto-empty',
      kind: 'code',
      mode: 'fix',
      title: t('auto needs a clue', '`auto` محتاجة دليل'),
      body: t('With nothing on the right, there is nothing to copy the type from. Make this print `7.5`.', 'لو مفيش حاجة على اليمين، مفيش حاجة تستنتج منها النوع. خلي البرنامج يطبع `7.5`.'),
      start: main`
auto distance;
distance = 7.5;
std::cout << distance;`,
      solution: main`
auto distance = 7.5;
std::cout << distance;`,
      hints: [t('Join the first two lines into one.', 'ضم أول سطرين في سطر واحد.')],
      check: { cases: [{ output: '7.5' }] },
      done: t('A nice side effect: with `auto` you can never forget the starting value.', 'وفيها ميزة كمان: مع `auto` عمرك ما هتنسى القيمة الأولى.'),
    },
    {
      id: 'when-auto',
      kind: 'idea',
      title: t('So which one should I write?', 'طب أكتب أنهي؟'),
      body: p(
        [
          'For simple numbers, writing `int` or `double` is clearer. The reader sees the type straight away.',
          '`auto` shines when the type is long or already obvious. Later in the course you will meet types with 40-character names, and you will be grateful for it.',
          'Both can be combined: `const auto MAX = 100;` is a constant `int`.',
        ],
        [
          'مع الأرقام البسيطة، `int` أو `double` أوضح. اللي بيقرا بيشوف النوع على طول.',
          '`auto` بتلمع لما النوع يبقى طويل أو واضح أصلًا. قدام في الكورس هتقابل أنواع اسمها 40 حرف، وساعتها هتدعيلها.',
          'والاتنين ينفعوا مع بعض: `const auto MAX = 100;` ده `int` ثابت.',
        ],
      ),
    },
    {
      id: 'braces',
      kind: 'code',
      mode: 'fix',
      title: t('A stricter way to fill a box', 'طريقة أشد تملا بيها الصندوق'),
      body: p(
        [
          'You will also see `int x{5};`. It does the same as `= 5`, with one difference: braces **refuse** to lose data. `int x = 5.9;` quietly stores 5. `int x{5.9};` is an error.',
          'Run this, read the complaint, and choose a type that keeps the full weight.',
        ],
        [
          'هتشوف كمان `int x{5};`. زي `= 5` بالظبط، بفرق واحد: الأقواس دي **بترفض** إن داتا تضيع. `int x = 5.9;` هتخزن 5 في السكوت، لكن `int x{5.9};` هتديك error.',
          'شغّل ده، اقرا الاعتراض، واختار نوع يحافظ على الوزن كامل.',
        ],
      ),
      start: main`
int weight{72.4};
std::cout << weight;`,
      solution: main`
double weight{72.4};
std::cout << weight;`,
      hints: [t('72.4 has decimals.', '72.4 فيها كسر.')],
      check: { cases: [{ output: '72.4' }], uses: [{ code: 'weight{', say: t('Keep the braces.', 'سيب الأقواس `{ }`.') }] },
      done: t('Empty braces are handy too: `int x{};` starts at 0.', 'والأقواس الفاضية مفيدة كمان: `int x{};` بيبدأ بـ 0.'),
    },
    {
      id: 'circle',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: pizza maths', 'تحدي: حسبة البيتزا'),
      body: t('Make a constant `PI` equal to `3.14`. Read the radius of a pizza as a `double`, then print its area: `PI * r * r`.\n\nFor a radius of `10`, print `314`.', 'اعمل ثابت اسمه `PI` قيمته `3.14`. اقرا نص قطر البيتزا كـ `double`، واطبع مساحتها: `PI * r * r`.\n\nلو نص القطر `10`، اطبع `314`.'),
      start: main`
`,
      input: '10',
      solution: main`
const double PI = 3.14;
double r = 0;
std::cin >> r;
std::cout << PI * r * r;`,
      hints: [t('`const`, then the type, the name, `=`, the value.', '`const`، وبعدها النوع، الاسم، `=`، القيمة.')],
      check: {
        cases: [{ input: '10', output: '314' }, { input: '1', output: '3.14' }, { input: '0.5', output: '0.785' }],
        uses: [{ code: ['const', 'constexpr'], say: t('Make `PI` a `const`.', 'خلي `PI` نوعها `const`.') }],
      },
      done: t('Try radius 20: twice as wide, but four times the pizza. Always buy the big one.', 'جرب نص قطر 20: ضعف العرض، بس أربع أضعاف البيتزا. اشتري الكبيرة دايمًا.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`const` locks a value. It needs that value straight away.', '`const` بتقفل القيمة، ولازم تاخدها من أول لحظة.'),
        t('Named constants beat magic numbers.', 'ثابت ليه اسم أحسن من رقم غامض.'),
        t('`auto` copies the type from the right side, once.', '`auto` بتاخد النوع من اليمين، مرة واحدة.'),
        t('`{ }` refuses to lose data, while `=` does it quietly.', '`{ }` بترفض تضيّع داتا، و`=` بتضيّعها في السكوت.'),
      ],
      next: t('Next: everything so far, in one real project.', 'اللي جاي: كل اللي فات في مشروع حقيقي.'),
    },
  ],
};
