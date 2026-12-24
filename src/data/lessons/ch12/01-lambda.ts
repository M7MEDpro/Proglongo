import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

const EACH = cpp`template <typename F>
void forEach(const std::vector<int>& v, F action) {
  for (int x : v) action(x);
}`;

export const lambdas: Lesson = {
  id: 'c12-lambda',
  title: t('Lambdas: a function in your pocket', 'الـ lambda: دالة في جيبك'),
  shortTitle: 'Lambdas: functions without a name',
  goal: t('Write a small function right where you need it, and hand it to other code.', 'اكتب دالة صغيرة في المكان اللي محتاجها فيه، وسلّمها لكود تاني.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Handing over an action', 'لما تسلّم فعل، مش رقم'),
      body: p(
        [
          'So far you handed **values** to functions: a number, some text. But often you want to hand over an **action**: "sort these, and compare them *like this*", "count the ones that *look like that*".',
          'You could write a whole function above `main` for it, with a name, although it is needed once. A **lambda** is a function you write in the middle of a line, exactly where it is needed.',
        ],
        [
          'لحد دلوقتي كنت بتدي الدوال **قيم**: رقم، نص. بس كتير بتبقى عايز تديها **فعل**: "رتّب دول، وقارن بينهم *بالشكل ده*"، "عدّ اللي *شكلهم كذا*".',
          'ممكن تكتب دالة كاملة فوق `main` وتديها اسم، مع إنك محتاجها مرة واحدة. الـ **lambda** دالة بتكتبها في نص السطر، في نفس المكان اللي محتاجها فيه.',
        ],
      ),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('The three brackets', 'التلات أقواس'),
      body: t('Every lambda has the same shape. Open each piece.', 'كل lambda ليها نفس الشكل. افتح كل حتة.'),
      parts: [
        { code: '[]', name: t('Capture', 'الـ capture'), says: t('"Here comes a lambda." Between them you list which variables from outside it may use. Next lesson.', '"جاية lambda". وجواهم بتقول هتستخدم أنهي متغيرات من بره. ده الدرس الجاي.') },
        { code: '(int x)', name: t('Parameters', 'الـ parameters'), says: t('Exactly like any function. None? Then `()`, and you may even leave it out.', 'زي أي دالة بالظبط. مفيش؟ يبقى `()`، وممكن حتى تشيلها.') },
        { code: ' { return x * x; }', name: t('Body', 'الجسم'), says: t('What it does. C++ works out the return type by itself.', 'هي بتعمل إيه. والنوع اللي بترجّعه ‎C++‎ بتعرفه لوحدها.') },
      ],
    },
    {
      id: 'first',
      kind: 'watch',
      title: t('A function in a variable', 'دالة جوه متغير'),
      body: t('A lambda is a value. You can put it in a variable and call it later. Watch when the body really runs.', 'الـ lambda قيمة. تقدر تحطها في متغير وتناديها بعدين. شوف الجسم بيشتغل امتى فعلًا.'),
      code: mainWith()`auto square = [](int x) { return x * x; };

std::cout << "ready ";
std::cout << square(5) << " ";
std::cout << square(9);`,
      after: t('The first line only **makes** the lambda. The body runs when you call it with `( )`. Its type has no name you could write, so `auto` is a must.', 'أول سطر بس **بيعمل** الـ lambda. الجسم بيشتغل لما تناديها بـ `( )`. ونوعها ملوش اسم تعرف تكتبه، فـ `auto` هنا إجباري.'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('When does it run?', 'بتشتغل امتى؟'),
      body: t('Read carefully: where is it made, where is it called?', 'اقرا براحة: اتعملت فين، واتنادت فين؟'),
      code: mainWith()`auto hello = [] { std::cout << "B"; };
std::cout << "A";
hello();
std::cout << "C";
hello();`,
      options: [
        { screen: 'BACB', why: t('Making a lambda prints nothing.', 'إنك تعمل lambda ده مابيطبعش حاجة.') },
        { screen: 'ABCB', why: t('It runs exactly twice, once for each `hello()`.', 'بتشتغل مرتين بالظبط، مرة مع كل `hello()`.') },
        { screen: 'ABC', why: t('There are two calls.', 'فيه ندائين.') },
      ],
      answer: 1,
    },
    {
      id: 'pass',
      kind: 'watch',
      title: t('Hand it to a function', 'سلّمها لدالة'),
      body: t('Now the point of it all. `forEach` walks through the vector. **What** happens to each number, the caller decides.', 'ودي الفكرة كلها. `forEach` بتلف على الـ vector. أما **إيه** اللي يحصل لكل رقم، فده قرار اللي بينادي.'),
      code: program(EACH, cpp`std::vector<int> v{3, 5};

forEach(v, [](int x) { std::cout << x << " "; });
forEach(v, [](int x) { std::cout << x * 10 << " "; });`, 'vector'),
      after: t('`template <typename F>` means "`F` is whatever type comes in", because the type of a lambda has no name. Chapter 14 is all about templates. The shorter way to say it: `void forEach(const std::vector<int>& v, auto action)`.', '`template <typename F>` يعني "‏`F` هو أي نوع ييجي"، عشان نوع الـ lambda ملوش اسم. فصل 14 كله عن الـ templates. والطريقة الأقصر: `void forEach(const std::vector<int>& v, auto action)`.'),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Your first lambda', 'أول lambda ليك'),
      body: t('Make a lambda `isEven` that takes an `int` and says whether it is even. Expected: `1 0`.', 'اعمل lambda اسمها `isEven` بتاخد `int` وتقول هو زوجي ولا لأ. المتوقع: `1 0`.'),
      start: mainWith()`// auto isEven = ...

std::cout << isEven(4) << " " << isEven(7);`,
      solution: mainWith()`auto isEven = [](int x) { return x % 2 == 0; };

std::cout << isEven(4) << " " << isEven(7);`,
      hints: [t('Begin with `auto isEven = [](int x) { … };`', 'ابدأ بـ `auto isEven = [](int x) { … };`'), t('Even means: `x % 2 == 0`. Do not forget the `;` after the `}`.', 'زوجي يعني: `x % 2 == 0`. وماتنساش الـ `;` بعد الـ `}`.')],
      check: { cases: [{ output: '1 0' }], uses: [{ code: '[](int', say: t('Write it as a lambda: `[](int x) { … }`', 'اكتبها كـ lambda: `[](int x) { … }`') }] },
      done: t('Note the `;` at the end: this is a variable being created, and the `{ }` is only part of its value.', 'لاحظ الـ `;` في الآخر: ده متغير بيتعمل، والـ `{ }` جزء من قيمته.'),
    },
    {
      id: 'count',
      kind: 'code',
      mode: 'write',
      title: t('Count whatever I like', 'عدّ اللي يعجبني'),
      body: t('Write `countIf(v, test)`: how many numbers does `test` say yes to? `main` asks two different questions with the same function. Expected: `2 3`.', 'اكتب `countIf(v, test)`: كام رقم الـ `test` قالت عليه أيوه؟ الـ `main` بتسأل سؤالين مختلفين بنفس الدالة. المتوقع: `2 3`.'),
      start: program(cpp`int countIf(const std::vector<int>& v, auto test) {
  return 0;
}`, cpp`std::vector<int> v{4, -1, 7, 12, -8};
std::cout << countIf(v, [](int x) { return x < 0; }) << " ";
std::cout << countIf(v, [](int x) { return x % 4 == 0; });`, 'vector'),
      solution: program(cpp`int countIf(const std::vector<int>& v, auto test) {
  int n = 0;
  for (int x : v) {
    if (test(x)) n++;
  }
  return n;
}`, cpp`std::vector<int> v{4, -1, 7, 12, -8};
std::cout << countIf(v, [](int x) { return x < 0; }) << " ";
std::cout << countIf(v, [](int x) { return x % 4 == 0; });`, 'vector'),
      hints: [t('`test` is a function now. Call it: `test(x)`.', '`test` دلوقتي دالة. ناديها: `test(x)`.'), t('Inside the loop: `if (test(x)) n++;`', 'جوه الـ loop: ‏`if (test(x)) n++;`')],
      check: { cases: [{ output: '2 3' }], calls: [{ code: 'std::cout << countIf({1, 2, 3}, [](int x) { return x > 1; }) << countIf({}, [](int) { return true; }) << countIf({5, 5}, [](int x) { return x == 5; });', prints: '202' }] },
      done: t('One loop, endless questions. You just built `std::count_if` from the standard library yourself.', 'loop واحدة، وأسئلة مالهاش آخر. إنت لسه عامل `std::count_if` بتاعة المكتبة بإيدك.'),
    },
    {
      id: 'now',
      kind: 'predict',
      title: t('Called on the spot', 'اتنادت في مكانها'),
      body: t('What is the last pair of brackets doing here?', 'آخر قوسين دول بيعملوا إيه؟'),
      code: mainWith()`int points = 72;

const char grade = [](int p) {
  if (p >= 90) return 'A';
  if (p >= 70) return 'B';
  return 'C';
}(points);

std::cout << grade;`,
      options: [
        { label: t('It does not compile', 'مش هيتعمله compile'), why: t('It does. A lambda is a value, and a value like this can be called straight away.', 'لأ هيشتغل. الـ lambda قيمة، والقيمة دي ممكن تتنادى على طول.') },
        { screen: 'B', why: t('`(points)` calls the lambda right after making it. Handy to give a `const` a value that needs several `if`s.', '`(points)` بتنادي الـ lambda أول ما اتعملت. مفيدة لما تحب تدي `const` قيمة محتاجة كذا `if`.') },
        { screen: 'C', why: t('72 is at least 70, so the second `if` returns.', '72 أكبر من 70، فالـ `if` التانية بترجّع.') },
      ],
      answer: 1,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`[](int x) { return x * x; }` is a function without a name.', '`[](int x) { return x * x; }` دي دالة من غير اسم.'),
        t('Keep it with `auto`, call it with `( )`.', 'خزّنها بـ `auto`، وناديها بـ `( )`.'),
        t('Making it is not running it.', 'إنك تعملها غير إنك تشغّلها.'),
        t('A function with an `auto` parameter can take an action and decide when to use it.', 'دالة عندها parameter ‏`auto` تقدر تاخد فعل وتقرر تستخدمه امتى.'),
      ],
      next: t('Next: what goes between the `[ ]`.', 'اللي جاي: إيه اللي بيتحط بين الـ `[ ]`.'),
    },
  ],
};
