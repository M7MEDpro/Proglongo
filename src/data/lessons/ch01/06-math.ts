import type { Lesson } from '../types.ts';
import { main, mainWith, p, t } from '../write.ts';

const withMath = mainWith('cmath');

export const math: Lesson = {
  id: 'c1-math',
  title: t('Making it calculate', 'خليه يحسب'),
  shortTitle: 'Math & division',
  goal: t('Use every arithmetic operator, and never be fooled by whole-number division again.', 'استخدم كل العمليات الحسابية، وماتقعش تاني في فخ قسمة الأرقام الصحيحة.'),
  xp: 55,
  steps: [
    {
      id: 'operators',
      kind: 'watch',
      title: t('Five operators', 'خمس عمليات'),
      body: t('Four you know, and one that is probably new. Watch how each line is worked out.', 'أربعة إنت عارفهم وواحدة غالبًا جديدة عليك. راقب كل سطر بيتحسب إزاي.'),
      code: main`
int a = 17;
int b = 5;
std::cout << a + b << "\n";
std::cout << a - b << "\n";
std::cout << a * b << "\n";
std::cout << a / b << "\n";
std::cout << a % b << "\n";`,
      after: t('Did 17 / 5 = 3 look wrong? It is not a bug. And `%` gave 2. The next steps explain both.', '17 / 5 = 3 شكلها غلط؟ دي مش bug. و`%` طلعت 2. الخطوات الجاية هتشرح الاتنين.'),
    },
    {
      id: 'precedence',
      kind: 'predict',
      title: t('Who goes first?', 'مين الأول؟'),
      body: t('Same rules as school maths.', 'نفس قواعد الرياضة بتاعة المدرسة.'),
      code: main`std::cout << 2 + 3 * 4 << " " << (2 + 3) * 4;`,
      options: [
        { screen: '20 20', why: t('Without brackets, `*` goes before `+`.', 'من غير أقواس، `*` بتتنفذ قبل `+`.') },
        { screen: '14 20', why: t('`*`, `/` and `%` first, then `+` and `-`. Brackets beat everything.', '`*` و`/` و`%` الأول، وبعدهم `+` و`-`. والأقواس بتكسب الكل.') },
        { screen: '14 14', why: t('The brackets in the second one change the order.', 'الأقواس اللي في التانية غيرت الترتيب.') },
      ],
      answer: 1,
    },
    {
      id: 'int-division',
      kind: 'idea',
      title: t('Why 17 / 5 is 3', 'ليه 17 / 5 = 3'),
      body: p(
        [
          'Share 17 apples between 5 people without cutting any. Each gets **3**, and **2** are left in the basket.',
          'When both sides are `int`, C++ does exactly that:\n- `17 / 5` is 3: how many each one gets\n- `17 % 5` is 2: what is left over, called the **remainder** or **modulo**',
          'If at least one side has decimals, C++ cuts the apples: `17.0 / 5` is 3.4.',
        ],
        [
          'وزّع 17 تفاحة على 5 من غير ما تقطّع أي واحدة. كل واحد هياخد **3**، ويتبقى **2** في السبت.',
          'لما الناحيتين يبقوا `int`، C++ بتعمل كده بالظبط:\n- `17 / 5` = 3: كل واحد خد كام\n- `17 % 5` = 2: اللي اتبقى، واسمه **remainder** أو **modulo**',
          'لو ناحية واحدة على الأقل فيها كسر، C++ بتقطّع التفاح: `17.0 / 5` = 3.4.',
        ],
      ),
    },
    {
      id: 'too-late',
      kind: 'predict',
      title: t('Is a `double` box enough?', 'هو صندوق `double` كفاية؟'),
      body: t('The result goes into a `double`. Surely that saves the decimals?', 'الناتج رايح لصندوق `double`. أكيد كده الكسر هيتحفظ؟'),
      code: main`
double half = 7 / 2;
std::cout << half;`,
      options: [
        { screen: '3.5', why: t('That is what everyone expects the first time.', 'ده اللي الكل بيتوقعه أول مرة.') },
        { screen: '3', why: t('Right side first: `7 / 2` is between two ints, so it is 3. By the time the box sees it, the .5 is gone.', 'اليمين الأول: `7 / 2` بين اتنين int، فناتجها 3. لما وصلت للصندوق كانت الـ .5 ضاعت خلاص.') },
        { screen: '4', why: t('C++ cuts, it does not round.', 'C++ بتقص، مش بتقرّب.') },
      ],
      answer: 1,
    },
    {
      id: 'cast',
      kind: 'code',
      mode: 'fix',
      title: t('Rescue the average', 'أنقذ المتوسط'),
      body: p(
        [
          'Writing `7.0` works for a plain number, but not for a variable. For those, convert the value first: `static_cast<double>(points)` gives you a `double` copy. The variable itself stays an `int`.',
          'The average should be `18.5`. Fix the third line.',
        ],
        [
          'لو رقم مكتوب بإيدك تقدر تكتبه `7.0`، بس مع المتغير مش هينفع. ساعتها حوّل القيمة الأول: `static_cast<double>(points)` بتديك نسخة `double`، والمتغير نفسه بيفضل `int`.',
          'المتوسط المفروض `18.5`. صلّح السطر التالت.',
        ],
      ),
      start: main`
int points = 37;
int games = 2;
double average = points / games;
std::cout << average;`,
      solution: main`
int points = 37;
int games = 2;
double average = static_cast<double>(points) / games;
std::cout << average;`,
      hints: [
        t('Convert one side before dividing. One is enough.', 'حوّل ناحية واحدة قبل القسمة. واحدة كفاية.'),
        t('Careful: `static_cast<double>(points / games)` is too late. The division already happened.', 'خد بالك: `static_cast<double>(points / games)` متأخر، القسمة حصلت خلاص.'),
      ],
      check: { cases: [{ output: '18.5' }], uses: [{ code: 'int points', say: t('Leave `points` as an `int` and convert it only for the division.', 'سيب `points` زي ما هو `int`، وحوّله وقت القسمة بس.') }] },
      done: t('Now you know the most famous surprise in C++, and the way out.', 'كده إنت عارف أشهر مفاجأة في C++ وطريقة الخروج منها.'),
    },
    {
      id: 'minutes',
      kind: 'code',
      mode: 'write',
      title: t('`/` and `%` as a team', '`/` و`%` فريق واحد'),
      body: t('A film lasts 135 minutes. Using `/` and `%`, print `2h 15m`. Do not type 2 or 15 yourself.', 'فيلم مدته 135 دقيقة. باستخدام `/` و`%` اطبع `2h 15m`. ماتكتبش 2 و15 بإيدك.'),
      start: main`
int minutes = 135;
`,
      solution: main`
int minutes = 135;
std::cout << minutes / 60 << "h " << minutes % 60 << "m";`,
      hints: [
        t('How many whole 60s fit in 135?', 'كام 60 كاملة تدخل في 135؟'),
        t('What is left after taking them out? That is `%`.', 'ويتبقى كام بعد ما تشيلهم؟ دي `%`.'),
      ],
      check: {
        cases: [{ output: '2h 15m' }],
        uses: [
          { code: ['/', '/='], say: t('Get the hours with `/`.', 'هات الساعات بـ `/`.') },
          { code: ['%', '%='], say: t('Get the minutes left with `%`.', 'هات الدقايق الباقية بـ `%`.') },
        ],
      },
      done: t('Change 135 to any number and it still works. That is the difference between a calculation and an answer.', 'غيّر 135 لأي رقم وهيفضل شغال. ده الفرق بين إنك تحسب وإنك تكتب الإجابة.'),
    },
    {
      id: 'modulo-uses',
      kind: 'predict',
      title: t('A neat use of `%`', 'استخدام حلو لـ `%`'),
      body: t('Dividing by 10 has a special effect. What do these two give?', 'القسمة على 10 ليها تأثير لطيف. دول هيطلعوا إيه؟'),
      code: main`
int number = 482;
std::cout << number % 10 << " " << number / 10;`,
      options: [
        { screen: '2 48', why: t('`% 10` gives the last digit and `/ 10` removes it. `% 2` is just as handy: 0 means even, 1 means odd.', '`% 10` بتجيب آخر رقم، و`/ 10` بتشيله. وكمان `% 2` مفيدة: 0 يعني زوجي و1 يعني فردي.') },
        { screen: '48 2', why: t('The other way round: `%` is what remains.', 'العكس: `%` هي اللي بتتبقى.') },
        { screen: '2 48.2', why: t('Both sides are `int`, so there are no decimals.', 'الناحيتين `int`، فمفيش كسر.') },
      ],
      answer: 0,
    },
    {
      id: 'shortcuts',
      kind: 'watch',
      title: t('Less typing', 'اختصارات'),
      body: t('`hp = hp - 30` is so common that it has a short form. Watch `hp`.', '`hp = hp - 30` بتتكرر كتير لدرجة إن ليها اختصار. راقب `hp`.'),
      code: main`
int hp = 100;
hp -= 30;
hp += 5;
hp *= 2;
hp /= 3;
hp++;
hp--;
std::cout << hp;`,
      after: t('`x += 5` means `x = x + 5`, and the same goes for `-=`, `*=`, `/=` and `%=`. `x++` adds exactly 1. That is where the name C++ comes from: C, plus one.', '`x += 5` يعني `x = x + 5`، ونفس الكلام لـ `-=` و`*=` و`/=` و`%=`. و`x++` بتزود 1 بالظبط. ومن هنا جه اسم C++: لغة C، وزيادة واحد.'),
    },
    {
      id: 'prefix',
      kind: 'predict',
      title: t('`x++` and `++x`', '`x++` و `++x`'),
      body: t('Both add 1. The difference shows only when you use the value in the same instruction.', 'الاتنين بيزودوا 1. الفرق بيبان بس لما تستخدم القيمة في نفس الأمر.'),
      code: main`
int x = 5;
std::cout << x++ << " ";
std::cout << x << " ";
std::cout << ++x;`,
      options: [
        { screen: '6 6 7', why: t('`x++` hands over the old value first, then adds.', '`x++` بتديك القيمة القديمة الأول وبعدين تزود.') },
        { screen: '5 6 7', why: t('`x++`: use it, then add. `++x`: add, then use it. On a line of their own they do the same thing.', '`x++`: استخدم وبعدين زوّد. `++x`: زوّد وبعدين استخدم. ولو في سطر لوحدهم، مفيش فرق.') },
        { screen: '5 6 6', why: t('`++x` adds before handing the value over.', '`++x` بتزود قبل ما تديك القيمة.') },
      ],
      answer: 1,
    },
    {
      id: 'cmath',
      kind: 'code',
      mode: 'write',
      title: t('Bigger tools: `<cmath>`', 'عدة أكبر: `<cmath>`'),
      body: p(
        [
          'Square roots and powers are in another box of tools, `<cmath>`:\n- `std::sqrt(9.0)` is 3\n- `std::pow(2, 10)` is 1024\n- `std::round(2.7)` is 3',
          'Be careful: `^` is **not** a power in C++. It does something else entirely.',
          'A phone screen is 6 wide and 8 tall. Print its diagonal, which is the square root of `w*w + h*h`.',
        ],
        [
          'الجذور والأسس موجودين في شنطة عدة تانية، `<cmath>`:\n- `std::sqrt(9.0)` = 3\n- `std::pow(2, 10)` = 1024\n- `std::round(2.7)` = 3',
          'خد بالك: `^` **مش** أس في C++. دي بتعمل حاجة تانية خالص.',
          'شاشة موبايل عرضها 6 وطولها 8. اطبع القُطر بتاعها، وهو الجذر التربيعي لـ `w*w + h*h`.',
        ],
      ),
      start: withMath`
double w = 6;
double h = 8;
`,
      solution: withMath`
double w = 6;
double h = 8;
std::cout << std::sqrt(w * w + h * h);`,
      hints: [t('Put the whole sum inside: `std::sqrt( ... )`', 'حط المجموع كله جوه: `std::sqrt( ... )`')],
      check: { cases: [{ output: '10' }], uses: [{ code: 'sqrt', say: t('Use `std::sqrt`.', 'استخدم `std::sqrt`.') }] },
      done: t('Screens are sold by their diagonal. You just calculated one.', 'الشاشات بتتباع بمقاس القُطر، وإنت لسه حاسب واحد.'),
    },
    {
      id: 'digit-sum',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: add the digits', 'تحدي: اجمع الأرقام'),
      body: t('`code` is 748. Print the sum of its three digits: 7 + 4 + 8 = `19`. It must still be right if `code` becomes any other three-digit number.', '`code` فيه 748. اطبع مجموع أرقامه التلاتة: 7 + 4 + 8 = `19`. ولازم يفضل صح لو `code` بقى أي رقم تاني من تلات خانات.'),
      start: main`
int code = 748;
`,
      solution: main`
int code = 748;
int ones = code % 10;
int tens = code / 10 % 10;
int hundreds = code / 100;
std::cout << ones + tens + hundreds;`,
      hints: [
        t('The last digit is `code % 10`.', 'آخر رقم هو `code % 10`.'),
        t('Remove the last digit with `/ 10`, then the middle one has become the last.', 'شيل آخر رقم بـ `/ 10`، فاللي في النص يبقى هو الأخير.'),
        t('The first digit is `code / 100`.', 'أول رقم هو `code / 100`.'),
      ],
      check: { cases: [{ output: '19' }], uses: [{ code: ['%', '%='], say: t('Take the digits out with `%`.', 'طلّع الأرقام بـ `%`.') }] },
      done: t('Breaking a problem into small named pieces: that is most of programming.', 'تقسّم المشكلة لحتت صغيرة وتسميها: هي دي معظم البرمجة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`int / int` throws the decimals away. `%` gives you what was left.', '`int / int` بترمي الكسر، و`%` بتديك اللي اتبقى.'),
        t('`static_cast<double>(x)` before dividing keeps the decimals.', '`static_cast<double>(x)` قبل القسمة بتحافظ على الكسر.'),
        t('`*`, `/`, `%` go before `+`, `-`. When in doubt, use brackets.', '`*` و`/` و`%` قبل `+` و`-`. ولو شاكك حط أقواس.'),
        t('`+=` and `++` update a variable in place.', '`+=` و`++` بيحدّثوا المتغير في مكانه.'),
      ],
      next: t('Next: programs that listen to the person using them.', 'اللي جاي: برامج بتسمع اللي بيستخدمها.'),
    },
  ],
};
