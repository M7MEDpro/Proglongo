import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const compileTime: Lesson = {
  id: 'c14-constexpr',
  title: t('Finished before it starts', 'خلص قبل ما يبدأ'),
  shortTitle: 'constexpr & static_assert',
  goal: t('Have things calculated at compile time, and mistakes found there too.', 'خلي الحسابات تحصل وقت الـ compile، والأخطاء تتمسك هناك كمان.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Cook today, eat tomorrow', 'اطبخ النهارده وكل بكرة'),
      body: p(
        [
          'There are two moments: when the compiler **builds** your program, and when somebody **runs** it. What the compiler has already calculated costs nothing at run time.',
          '- `const`: "I will not change this any more." The value may still come from the keyboard.\n- `constexpr`: "This is already known **while compiling**."',
          'And a `constexpr` **function** can do both: with fixed values the compiler calculates, with others the finished program does.',
        ],
        [
          'فيه لحظتين: لما الـ compiler **يبني** برنامجك، ولما حد **يشغّله**. واللي الـ compiler حسبه خلاص مابيكلفش حاجة وقت التشغيل.',
          '- `const`: "مش هغيّر دي تاني." بس القيمة ممكن تيجي من الكيبورد.\n- `constexpr`: "دي معروفة خلاص **وقت الـ compile**."',
          'و**دالة** `constexpr` بتعمل الاتنين: مع قيم ثابتة الـ compiler بيحسب، ومع غيرها البرنامج نفسه بيحسب.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('A function for both moments', 'دالة للحظتين'),
      body: t('The size of a plain array must be known while compiling. Here a function calculates it!', 'حجم الـ array العادية لازم يتعرف وقت الـ compile. وهنا دالة هي اللي بتحسبه!'),
      code: program(cpp`constexpr int square(int x) {
  return x * x;
}`, cpp`constexpr int fields = square(4);
int board[fields] = {};
std::cout << sizeof(board) / sizeof(board[0]) << "\n";

int n = 3;
n++;
std::cout << square(n);`),
      after: t('Without `constexpr` in front of `square`, the line with `fields` would not compile. For the second call the program calculates normally.', 'من غير `constexpr` قبل `square`، سطر `fields` مش هيعمل compile. ومع النداء التاني البرنامج بيحسب عادي.'),
    },
    {
      id: 'const',
      kind: 'predict',
      title: t('const is not enough', 'const مش كفاية'),
      body: t('`n` comes from a normal function.', '`n` جاية من دالة عادية.'),
      code: program(cpp`int ask() { return 5; }`, cpp`const int n = ask();
constexpr int m = n + 1;
std::cout << m;`),
      options: [
        { screen: '6', why: t('For people it is obvious. But `ask()` is not `constexpr`, so the compiler must not calculate it.', 'لينا إحنا واضحة. بس `ask()` مش `constexpr`، فالـ compiler ماينفعش يحسبها.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('`n` is constant but only known at run time. `constexpr` wants it earlier.', '`n` ثابتة بس مش معروفة غير وقت التشغيل. و`constexpr` عايزاها قبل كده.') },
      ],
      answer: 1,
    },
    {
      id: 'assert',
      kind: 'watch',
      title: t('Tests without running', 'اختبارات من غير تشغيل'),
      body: t('`static_assert` checks while compiling. If it is wrong, there is no program at all, just your message.', '`static_assert` بتتأكد وقت الـ compile. ولو غلط مفيش برنامج أصلًا، بس رسالتك.'),
      code: program(cpp`constexpr bool isLeap(int year) {
  return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}

static_assert(isLeap(2024));
static_assert(!isLeap(1900));
static_assert(isLeap(2000), "every 400 years again");
static_assert(sizeof(int) >= 4, "this program needs a 32-bit int");`, cpp`std::cout << "all tests passed before the start";`),
      after: t('`assert` from chapter 6 looks when the program runs, `static_assert` before. Where possible, prefer the second: nobody can forget to run it.', '`assert` بتاعة فصل 6 بتبص وقت التشغيل، و`static_assert` قبله. ولو ينفع فضّل التانية: محدش يقدر ينسى يشغّلها.'),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Let the compiler count', 'خلي الـ compiler يعد'),
      body: t('Write `constexpr int digits(int n)`: how many digits has `n` (0 has one)? The `static_assert`s must pass. Loops and `if`s are allowed. Expected: `5`.', 'اكتب `constexpr int digits(int n)`: ‏`n` فيها كام خانة (والـ 0 خانة واحدة)؟ لازم الـ `static_assert` يعدّوا. والـ loops والـ `if` مسموحين. المتوقع: `5`.'),
      start: program(cpp`int digits(int n) {
  return 0;
}

static_assert(digits(0) == 1);
static_assert(digits(9) == 1);
static_assert(digits(10) == 2);`, cpp`std::cout << digits(12345);`),
      solution: program(cpp`constexpr int digits(int n) {
  int count = 1;
  while (n >= 10) {
    n /= 10;
    count++;
  }
  return count;
}

static_assert(digits(0) == 1);
static_assert(digits(9) == 1);
static_assert(digits(10) == 2);`, cpp`std::cout << digits(12345);`),
      hints: [t('`constexpr` in front, otherwise `static_assert` may not call it.', '`constexpr` في الأول، وإلا `static_assert` ماتقدرش تناديها.'), t('Start at 1 and divide by 10 as long as `n >= 10`.', 'ابدأ من 1 واقسم على 10 طول ما `n >= 10`.')],
      check: { cases: [{ output: '5' }], calls: [{ code: 'constexpr int d = digits(1000); std::cout << d << digits(999) << digits(1234567);', prints: '437' }] },
      done: t('Your tests ran inside the compiler. The finished program contains only the answers.', 'الاختبارات بتاعتك اتشغلت جوه الـ compiler. والبرنامج فيه الإجابات بس.'),
    },
    {
      id: 'template',
      kind: 'watch',
      title: t('A message people understand', 'رسالة الناس تفهمها'),
      body: t('Together with templates, `static_assert` becomes a doorman. And a value can be a template as well.', 'ومع الـ templates، ‏`static_assert` بتبقى بواب. والقيمة كمان ممكن تبقى template.'),
      code: program(cpp`template <typename T>
constexpr T pi = static_cast<T>(3.14159265358979);

template <typename T>
T circle(T radius) {
  static_assert(std::is_floating_point_v<T>, "circle needs a double or float");
  return pi<T> * radius * radius;
}`, cpp`std::cout << circle(2.0) << " " << pi<int>;`, 'type_traits'),
      after: t('`circle(2)` with an `int` would give your sentence instead of ten lines of error salad. The constant is in the library too: `std::numbers::pi` in `<numbers>`.', '`circle(2)` بـ `int` كانت هتطلّع جملتك إنت بدل عشر سطور سلطة أخطاء. والرقم ده في المكتبة كمان: `std::numbers::pi` في `<numbers>`.'),
    },
    {
      id: 'table',
      kind: 'code',
      mode: 'build',
      title: t('A ready-made table', 'جدول جاهز'),
      body: t('Write a `constexpr` function `squares()` that returns a `std::array<int, 6>` with 0, 1, 4, 9, 16, 25. The compiler fills the table, and `static_assert` checks it. Expected: `0 1 4 9 16 25`.', 'اكتب دالة `constexpr` اسمها `squares()` بترجّع `std::array<int, 6>` فيها 0 و1 و4 و9 و16 و25. الـ compiler بيملا الجدول، و`static_assert` بتتأكد منه. المتوقع: `0 1 4 9 16 25`.'),
      start: program(cpp`std::array<int, 6> squares() {
  return {};
}

constexpr auto table = squares();
static_assert(table[5] == 25);`, cpp`for (int x : table) std::cout << x << " ";`, 'array'),
      solution: program(cpp`constexpr std::array<int, 6> squares() {
  std::array<int, 6> out{};
  for (int i = 0; i < 6; i++) out[i] = i * i;
  return out;
}

constexpr auto table = squares();
static_assert(table[5] == 25);`, cpp`for (int x : table) std::cout << x << " ";`, 'array'),
      hints: [t('`std::array<int, 6> out{};` with `{}`: in a `constexpr` function nothing may stay unset.', '`std::array<int, 6> out{};` بـ `{}`: في دالة `constexpr` ماينفعش حاجة تتساب من غير قيمة.'), t('Then a normal `for` loop.', 'وبعدها `for` عادية.')],
      check: { cases: [{ output: '0 1 4 9 16 25' }], calls: [{ code: 'constexpr auto s = squares(); static_assert(s[3] == 9); std::cout << s[2] + s[4];', prints: '20' }] },
      done: t('Games and chips really do this: tables for sine or colours, finished before the start.', 'الألعاب والأجهزة بتعمل كده بجد: جداول sin والألوان جاهزة قبل البداية.'),
    },
    {
      id: 'eval',
      kind: 'idea',
      title: t('The relatives', 'القرايب'),
      body: p(
        [
          '- `consteval` (C++20): this function runs **only** in the compiler. With an unknown value it does not compile.\n- `constinit` (C++20): a global that is ready before the start, but may change later.\n- `if constexpr`: from the last lessons, throws the wrong half away.',
          'A rule of thumb: whatever is fixed gets `constexpr` instead of `const`. Small calculating functions get `constexpr` as well; it does no harm.',
        ],
        [
          '- `consteval` ‏(‎C++20‎): الدالة دي بتشتغل **بس** جوه الـ compiler. ومع قيمة مش معروفة مش هتعمل compile.\n- `constinit` ‏(‎C++20‎): ‏global جاهزة قبل البداية، بس ممكن تتغير بعدها.\n- `if constexpr`: من الدروس اللي فاتت، بترمي النص الغلط.',
          'وقاعدة سهلة: أي حاجة ثابتة ادّيها `constexpr` بدل `const`. والدوال الصغيرة اللي بتحسب كمان ادّيها `constexpr`، مفيش ضرر.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`constexpr` value: known while compiling.', 'قيمة `constexpr`: معروفة وقت الـ compile.'),
        t('`constexpr` function: can run there, but does not have to.', 'دالة `constexpr`: تقدر تشتغل هناك، بس مش لازم.'),
        t('`static_assert` finds mistakes before the first start.', '`static_assert` بتمسك الأخطاء قبل أول تشغيل.'),
      ],
      next: t('Next: telling the compiler what `T` must be able to do.', 'اللي جاي: تقول للـ compiler إن `T` لازم تعرف تعمل إيه.'),
    },
  ],
};
