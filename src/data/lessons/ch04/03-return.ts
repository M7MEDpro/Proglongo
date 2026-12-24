import type { Lesson } from '../types.ts';
import { cpp, program, t } from '../write.ts';

export const returnValues: Lesson = {
  id: 'w3-l1',
  title: t('return: hand back an answer', 'return: رجّع إجابة'),
  shortTitle: 'return',
  goal: t('Write functions that work something out and give you the result.', 'اكتب دوال بتحسب حاجة وترجعلك النتيجة.'),
  xp: 60,
  steps: [
    {
      id: 'add',
      kind: 'watch',
      title: t('The call turns into a value', 'النداء بيتحول لقيمة'),
      body: t('So far our functions only printed. This one prints nothing: it **hands back** a number. Step through and watch where that number goes.', 'لحد دلوقتي الدوال بتاعتنا كانت بتطبع وبس. دي مش بتطبع حاجة: دي **بترجع** رقم. امشي خطوة خطوة وشوف الرقم ده بيروح فين.'),
      code: program(
        cpp`int add(int a, int b) {
  return a + b;
}`,
        cpp`int sum = add(2, 3);
std::cout << sum << "\n";
std::cout << add(sum, 10) * 2;`,
      ),
      after: t('Wherever you write `add(2, 3)`, imagine a 5 sitting there. You can store it, print it, or keep calculating with it.', 'أي مكان تكتب فيه `add(2, 3)` تخيّل إن فيه 5 قاعدة مكانها. تقدر تخزنها أو تطبعها أو تكمّل بيها حساب.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('What changed', 'إيه اللي اتغير'),
      body: t('Two things: the first word, and `return`.', 'حاجتين: أول كلمة، و`return`.'),
      parts: [
        { code: 'int ', name: t('The type that comes back', 'نوع اللي راجع'), says: t('No more `void`. This is a promise: "I will give you an `int`".', 'مش `void` خلاص. ده وعد: "هرجّعلك `int`".') },
        { code: 'area', name: t('The name', 'الاسم'), says: t('When a function answers a question, name it after the answer: `area`, `average`, `isEven`.', 'لو الدالة بترد على سؤال، سمّيها باسم الإجابة: `area` أو `average` أو `isEven`.') },
        { code: '(int width, int height)', name: t('What it needs', 'محتاجة إيه'), says: t('Parameters, as you know them.', 'الـ parameters اللي إنت عارفها.') },
        { code: ' { ', name: t('Open', 'فتحة'), says: t('The body starts.', 'بداية الـ body.') },
        { code: 'return ', name: t('Hand it back', 'رجّعها'), says: t('Works out what follows, sends it to the caller, and **ends the function right there**.', 'بتحسب اللي بعدها، وتبعته للي نادى، **والدالة بتخلص هنا على طول**.') },
        { code: 'width * height', name: t('The answer', 'الإجابة'), says: t('Anything that fits the promised type.', 'أي حاجة تناسب النوع اللي وعدت بيه.') },
        { code: '; }', name: t('Close', 'قفلة'), says: t('Nothing after `return` would run.', 'أي حاجة بعد `return` مش هتشتغل.') },
      ],
    },
    {
      id: 'lost',
      kind: 'predict',
      title: t('Did you hear that?', 'سمعت حاجة؟'),
      body: t('The function is called. What reaches the screen?', 'الدالة اتنادت. إيه اللي هيوصل للشاشة؟'),
      code: program(
        cpp`int twice(int n) {
  return n * 2;
}`,
        cpp`twice(5);
std::cout << "done";`,
      ),
      options: [
        { screen: '10done', why: t('`return` is not `std::cout`. Handing back is not printing.', '`return` مش `std::cout`. إنها ترجع حاجة غير إنها تطبعها.') },
        { screen: 'done', why: t('10 came back, and nobody stored it or printed it. So it was thrown away.', 'الـ 10 رجعت، بس محدش خزنها ولا طبعها، فاترمت.') },
        { screen: '10', why: t('The last line still runs.', 'آخر سطر لسه هيشتغل.') },
      ],
      answer: 1,
    },
    {
      id: 'average',
      kind: 'code',
      mode: 'write',
      title: t('Average of two', 'متوسط رقمين'),
      body: t('Write `average`. It takes two `int` values and returns a `double`. For 3 and 4 the answer is `3.5`. Do not print inside it: `main` does that.', 'اكتب `average`. بتاخد رقمين `int` وترجع `double`. مع 3 و4 الإجابة `3.5`. وماتطبعش جواها، `main` هي اللي بتطبع.'),
      start: program(
        cpp`// Write average here`,
        cpp`std::cout << average(3, 4);`,
      ),
      solution: program(
        cpp`double average(int a, int b) {
  return (a + b) / 2.0;
}`,
        cpp`std::cout << average(3, 4);`,
      ),
      hints: [
        t('It starts with `double average(int a, int b)`.', 'بتبدأ بـ `double average(int a, int b)`.'),
        t('Getting 3? Dividing two whole numbers drops the decimals. Use `2.0`.', 'طلعت 3؟ قسمة رقمين صحيحين بترمي الكسر. استخدم `2.0`.'),
      ],
      check: { cases: [{ output: '3.5' }], calls: [{ code: 'std::cout << average(10, 20);', prints: '15' }, { code: 'std::cout << average(0, 1);', prints: '0.5' }] },
      done: t('The return type alone does not save you: `7 / 2` is already 3 before it becomes a `double`.', 'نوع الـ return لوحده مش هينقذك: `7 / 2` بتبقى 3 قبل ما تتحول لـ `double`.'),
    },
    {
      id: 'ends',
      kind: 'predict',
      title: t('`return` is also an exit', '`return` كمان باب خروج'),
      body: t('Two calls. How far does each one get?', 'نداءين. كل واحد هيوصل لحد فين؟'),
      code: program(
        cpp`int limit(int n) {
  if (n > 100) {
    return 100;
  }
  std::cout << "ok ";
  return n;
}`,
        cpp`std::cout << limit(250) << " ";
std::cout << limit(40);`,
      ),
      options: [
        { screen: 'ok 100 ok 40', why: t('With 250, the function leaves at the first `return` and never reaches `ok`.', 'مع 250 الدالة بتخرج عند أول `return` ومش بتوصل لـ `ok`.') },
        { screen: '100 40', why: t('With 40 the `if` is skipped, so `ok` is printed.', 'مع 40 الـ `if` بيتفوت، فـ `ok` بتتطبع.') },
        { screen: '100 ok 40', why: t('250 leaves early. 40 goes all the way. That is why no `else` is needed here.', '250 خرجت بدري. و40 كملت للآخر. وعشان كده مش محتاجين `else` هنا.') },
      ],
      answer: 2,
    },
    {
      id: 'missing',
      kind: 'code',
      mode: 'fix',
      title: t('A promise not kept', 'وعد ماتنفذش'),
      body: t('`bigger` should return the larger of two numbers. It works for `(9, 3)`, so someone thought it was finished.', '`bigger` المفروض ترجع الأكبر من رقمين. وهي شغالة مع `(9, 3)`، فحد افتكر إنها خلصت.'),
      start: program(
        cpp`int bigger(int a, int b) {
  if (a > b) {
    return a;
  }
}`,
        cpp`std::cout << bigger(9, 3) << "\n";
std::cout << bigger(3, 9) << "\n";`,
      ),
      solution: program(
        cpp`int bigger(int a, int b) {
  if (a > b) {
    return a;
  }
  return b;
}`,
        cpp`std::cout << bigger(9, 3) << "\n";
std::cout << bigger(3, 9) << "\n";`,
      ),
      hints: [t('What does it return when `a` is not bigger?', 'بترجع إيه لما `a` ماتبقاش الأكبر؟')],
      check: { cases: [{ output: '9\n9' }], calls: [{ code: 'std::cout << bigger(-5, -2);', prints: '-2' }, { code: 'std::cout << bigger(4, 4);', prints: '4' }] },
      done: t('Real C++ only **warns** about this, then gives you a random number. Always compile with `-Wall` and read the warnings.', 'C++ الحقيقي **بيحذّر** بس من دي، وبعدين يديك رقم عشوائي. دايمًا اعمل compile بـ `-Wall` واقرا التحذيرات.'),
    },
    {
      id: 'yes-no',
      kind: 'code',
      mode: 'write',
      title: t('Functions that answer yes or no', 'دوال بترد بآه أو لأ'),
      body: t('Write `isEven(int n)`, which returns a `bool`. See how nicely the `if` in `main` reads.', 'اكتب `isEven(int n)` وترجع `bool`. وشوف الـ `if` في `main` بقت بتتقري حلو إزاي.'),
      start: program(
        cpp`// Write isEven here`,
        cpp`for (int i = 1; i <= 10; i++) {
  if (isEven(i)) {
    std::cout << i << " ";
  }
}`,
      ),
      solution: program(
        cpp`bool isEven(int n) {
  return n % 2 == 0;
}`,
        cpp`for (int i = 1; i <= 10; i++) {
  if (isEven(i)) {
    std::cout << i << " ";
  }
}`,
      ),
      hints: [t('Even means nothing is left after dividing by 2.', 'زوجي يعني مفيش باقي لما تقسم على 2.'), t('`n % 2 == 0` is already true or false. Return it directly.', '`n % 2 == 0` أصلًا true أو false. رجّعها على طول.')],
      check: { cases: [{ output: '2 4 6 8 10 ' }], calls: [{ code: 'std::cout << isEven(7) << isEven(0) << isEven(-4);', prints: '011' }] },
      done: t('No `if (…) return true; else return false;` needed. The comparison **is** the answer.', 'مش محتاج `if (…) return true; else return false;`. المقارنة **هي** الإجابة.'),
    },
    {
      id: 'nested-calls',
      kind: 'predict',
      title: t('A call inside a call', 'نداء جوه نداء'),
      body: t('Start from the inside.', 'ابدأ من جوه.'),
      code: program(
        cpp`int square(int n) {
  return n * n;
}

int add(int a, int b) {
  return a + b;
}`,
        cpp`std::cout << add(square(2), square(3)) << " ";
std::cout << square(add(2, 3));`,
      ),
      options: [
        { screen: '13 25', why: t('First: 4 + 9 = 13. Second: 5 squared = 25. The inner calls finish first, and their answers become arguments.', 'الأولى: 4 + 9 = 13. والتانية: 5 تربيع = 25. النداءات اللي جوه بتخلص الأول، وإجاباتها بتبقى arguments.') },
        { screen: '25 13', why: t('The other way round. Look at which function is on the outside.', 'بالعكس. بص مين الدالة اللي بره.') },
        { screen: '13 13', why: t('Squaring then adding is not the same as adding then squaring.', 'إنك تربّع وبعدين تجمع غير إنك تجمع وبعدين تربّع.') },
      ],
      answer: 0,
    },
    {
      id: 'void-tax',
      kind: 'code',
      mode: 'fix',
      title: t('`void` cannot answer', '`void` مابتردش'),
      body: t('A 100 pound bill with 14% tax should print `114`. Read the message, then fix one word.', 'فاتورة بـ 100 جنيه وعليها ضريبة 14% المفروض تطبع `114`. اقرا الرسالة وصلّح كلمة واحدة.'),
      start: program(
        cpp`void tax(double price) {
  return price * 0.14;
}`,
        cpp`std::cout << 100 + tax(100);`,
      ),
      solution: program(
        cpp`double tax(double price) {
  return price * 0.14;
}`,
        cpp`std::cout << 100 + tax(100);`,
      ),
      hints: [t('What type is `price * 0.14`?', '`price * 0.14` نوعها إيه؟')],
      check: { cases: [{ output: '114' }], calls: [{ code: 'std::cout << tax(50);', prints: '7' }] },
      done: t('Try `int` instead and run it with 50.5. The tax loses its piastres.', 'جرب `int` بدلها مع 50.5، وهتلاقي القروش ضاعت من الضريبة.'),
    },
    {
      id: 'grade',
      kind: 'code',
      mode: 'write',
      title: t('Handing back text', 'رجّع نص'),
      body: t('Write `grade(int score)`. It returns a `std::string`:\n- 85 or more: `Excellent`\n- 65 or more: `Good`\n- 50 or more: `Pass`\n- otherwise: `Fail`', 'اكتب `grade(int score)`. بترجع `std::string`:\n- من 85: ‏`Excellent`\n- من 65: ‏`Good`\n- من 50: ‏`Pass`\n- غير كده: ‏`Fail`'),
      start: program(
        cpp`// Write grade here`,
        cpp`int score = 0;
std::cin >> score;
std::cout << score << ": " << grade(score);`,
        'string',
      ),
      input: '70',
      solution: program(
        cpp`std::string grade(int score) {
  if (score >= 85) {
    return "Excellent";
  }
  if (score >= 65) {
    return "Good";
  }
  if (score >= 50) {
    return "Pass";
  }
  return "Fail";
}`,
        cpp`int score = 0;
std::cin >> score;
std::cout << score << ": " << grade(score);`,
        'string',
      ),
      hints: [t('Check the highest one first. Each `return` leaves, so you can skip `else`.', 'ابدأ بالأعلى. وكل `return` بتخرج، فمش محتاج `else`.'), t('The last line, with no `if`, returns `Fail`.', 'آخر سطر، من غير `if`، بيرجع `Fail`.')],
      check: { cases: [{ input: '70', output: '70: Good' }, { input: '85', output: '85: Excellent' }, { input: '50', output: '50: Pass' }, { input: '49', output: '49: Fail' }], calls: [{ code: 'std::cout << grade(65) << grade(100) << grade(0);', prints: 'GoodExcellentFail' }] },
      done: t('Because it returns instead of printing, the same function works for a screen, a file or a longer sentence.', 'عشان بترجع ومش بتطبع، نفس الدالة تنفع للشاشة أو لملف أو جوه جملة أطول.'),
    },
    {
      id: 'prime',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: prime numbers', 'تحدي: الأعداد الأولية'),
      body: t('A prime is bigger than 1 and divides only by 1 and itself: 2, 3, 5, 7... Write `isPrime(int n)`. `main` uses it to list all primes up to 30.', 'العدد الأولي أكبر من 1 ومابيتقسمش غير على 1 وعلى نفسه: 2 و3 و5 و7... اكتب `isPrime(int n)`. و`main` هتستخدمها عشان تطبع الأعداد الأولية لحد 30.'),
      start: program(
        cpp`// Write isPrime here`,
        cpp`for (int i = 1; i <= 30; i++) {
  if (isPrime(i)) {
    std::cout << i << " ";
  }
}`,
      ),
      solution: program(
        cpp`bool isPrime(int n) {
  if (n < 2) {
    return false;
  }
  for (int d = 2; d * d <= n; d++) {
    if (n % d == 0) {
      return false;
    }
  }
  return true;
}`,
        cpp`for (int i = 1; i <= 30; i++) {
  if (isPrime(i)) {
    std::cout << i << " ";
  }
}`,
      ),
      hints: [
        t('Numbers below 2 are not prime. Deal with them first and leave.', 'اللي أقل من 2 مش أولي. خلّص منهم الأول واخرج.'),
        t('Try every `d` from 2. If one divides `n` with nothing left, return `false` at once.', 'جرب كل `d` من 2. لو واحد قسم `n` من غير باقي، رجّع `false` على طول.'),
        t('`return true` goes **after** the loop. Inside it, you would decide after one try.', '`return true` مكانها **بعد** الـ loop. لو جواها هتحكم من أول محاولة.'),
      ],
      check: { cases: [{ output: '2 3 5 7 11 13 17 19 23 29 ' }], calls: [{ code: 'std::cout << isPrime(97) << isPrime(1) << isPrime(49) << isPrime(2) << isPrime(0);', prints: '10010' }] },
      done: t('One tip: `d * d <= n` is enough. If a big number divides `n`, its small partner was already found.', 'معلومة: `d * d <= n` كفاية. لو فيه رقم كبير بيقسم `n`، يبقى شريكه الصغير كنت لقيته قبلها.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('The first word is the type that comes back. `void` means nothing does.', 'أول كلمة هي نوع اللي راجع. و`void` يعني مفيش حاجة راجعة.'),
        t('`return` hands back a value and leaves the function.', '`return` بترجع القيمة وتخرج من الدالة.'),
        t('Every path must end in a `return`.', 'كل طريق لازم يخلص بـ `return`.'),
        t('Prefer returning to printing. The caller decides what to do with the answer.', 'الأحسن ترجع بدل ما تطبع، واللي نادى هو اللي يقرر يعمل إيه بالإجابة.'),
      ],
      next: t('Next: why one function cannot see the variables of another.', 'اللي جاي: ليه دالة ماتشوفش متغيرات دالة تانية.'),
    },
  ],
};
