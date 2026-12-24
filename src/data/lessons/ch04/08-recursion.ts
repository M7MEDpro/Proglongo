import type { Lesson } from '../types.ts';
import { cpp, program, t } from '../write.ts';

export const recursion: Lesson = {
  id: 'w3-l3',
  title: t('Recursion: a function that calls itself', 'الـ recursion: دالة بتنادي نفسها'),
  shortTitle: 'Recursion',
  goal: t('Solve a problem by solving a slightly smaller one.', 'حل المشكلة بإنك تحل واحدة أصغر منها بشوية.'),
  xp: 65,
  steps: [
    {
      id: 'queue',
      kind: 'idea',
      title: t('The long queue', 'الطابور الطويل'),
      body: t('You are in a long queue and want to know your number, but you can only see the person in front.\n\nSo you ask them: "What is your number?" They do not know either, so they ask the person in front of **them**. The question travels all the way to the first person, who needs to ask nobody: "I am number 1."\n\nThen the answers come back: 2, 3, 4... and each person simply adds one.\n\nTwo things made it work:\n- somebody knew the answer **without asking**\n- every question was one step **closer** to that person', 'إنت واقف في طابور طويل وعايز تعرف رقمك كام، بس مش شايف غير اللي قدامك.\n\nفبتسأله: "إنت رقم كام؟" هو كمان مايعرفش، فيسأل اللي قدامه **هو**. والسؤال يفضل ماشي لحد أول واحد، وده مش محتاج يسأل حد: "أنا رقم 1."\n\nوبعدها الإجابات ترجع: 2 و3 و4... وكل واحد بس بيزود واحد.\n\nحاجتين هما اللي خلوها تنفع:\n- فيه حد عارف الإجابة **من غير ما يسأل**\n- كل سؤال بيقرّب خطوة **ناحية** الشخص ده'),
    },
    {
      id: 'countdown',
      kind: 'watch',
      title: t('Your first one', 'أول واحدة'),
      body: t('`countdown` calls `countdown` with a smaller number. Watch **Memory**: how many `n` boxes are there at the deepest point?', '`countdown` بتنادي `countdown` برقم أصغر. راقب **الذاكرة**: في أعمق نقطة، فيه كام صندوق `n`؟'),
      code: program(
        cpp`void countdown(int n) {
  if (n == 0) {
    std::cout << "Go!";
    return;
  }
  std::cout << n << " ";
  countdown(n - 1);
}`,
        cpp`countdown(3);`,
      ),
      after: t('Four. Each call has its own `n`, and the earlier ones are still open, waiting. That pile is named the **call stack**.', 'أربعة. كل نداء ليه `n` بتاعته، واللي قبله لسه مفتوحين ومستنيين. والرصّة دي اسمها **call stack**.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('The two parts', 'الجزئين'),
      body: t('This adds 1 + 2 + ... + n. Every recursive function has these pieces.', 'دي بتجمع 1 + 2 + ... + n. وأي دالة recursive فيها الحتت دي.'),
      parts: [
        { code: 'int sum(int n) {', name: t('As usual', 'زي العادة'), says: t('Nothing in the first line says it is recursive.', 'مفيش حاجة في أول سطر بتقول إنها recursive.') },
        { code: '  if (n == 0) return 0;', name: t('The base case', 'الـ base case'), says: t('The first person in the queue: the answer is known, so no more calls. Always write this **first**.', 'أول واحد في الطابور: الإجابة معروفة، فمفيش نداءات تاني. اكتبه **الأول** دايمًا.') },
        { code: '  return n + sum(n - 1);', name: t('The smaller step', 'الخطوة الأصغر'), says: t('Trust that `sum(n - 1)` is already correct, and only add your own part. It must move **towards** the base case.', 'اعتبر إن `sum(n - 1)` إجابتها صح، وزود الجزء بتاعك بس. ولازم تتحرك **ناحية** الـ base case.') },
        { code: '}', name: t('Close', 'قفلة'), says: t('Two lines of work, and no loop.', 'سطرين شغل، ومن غير loop.') },
      ],
      stacked: true,
    },
    {
      id: 'factorial',
      kind: 'watch',
      title: t('Down, then back up', 'نازل وبعدين طالع'),
      body: t('`fact(4)` is 4 x 3 x 2 x 1. Keep pressing Next until the base case, then watch the answers return. Look at the calculation line on the way up.', '`fact(4)` يعني 4 × 3 × 2 × 1. كمّل دوس على اللي بعده لحد الـ base case، وبعدين اتفرج على الإجابات وهي راجعة. وبص على سطر الحساب وإنت طالع.'),
      code: program(
        cpp`int fact(int n) {
  if (n <= 1) {
    return 1;
  }
  return n * fact(n - 1);
}`,
        cpp`std::cout << fact(4);`,
      ),
      after: t('On the way down nothing is multiplied: everyone is waiting. All the work happens on the way back.', 'وهي نازلة مفيش أي ضرب: كله مستني. الشغل كله بيحصل وهي راجعة.'),
    },
    {
      id: 'after-call',
      kind: 'predict',
      title: t('Before the call, or after?', 'قبل النداء ولا بعده؟'),
      body: t('In `countdown` the print came **before** the call. Here it comes after.', 'في `countdown` الطباعة كانت **قبل** النداء. هنا بقت بعده.'),
      code: program(
        cpp`void mystery(int n) {
  if (n == 0) {
    return;
  }
  mystery(n - 1);
  std::cout << n << " ";
}`,
        cpp`mystery(3);`,
      ),
      options: [
        { screen: '3 2 1 ', why: t('Before 3 may print, it must wait for `mystery(2)` to finish completely.', 'قبل ما الـ 3 تتطبع، لازم تستنى `mystery(2)` تخلص خالص.') },
        { screen: '1 2 3 ', why: t('Everyone waits for the smaller one, so 1 prints first and 3 prints last.', 'كل واحد مستني اللي أصغر منه، فالـ 1 بتتطبع الأول والـ 3 في الآخر.') },
        { screen: '0 1 2 3 ', why: t('For 0 it returns before printing.', 'مع 0 بتخرج قبل ما تطبع.') },
      ],
      answer: 1,
    },
    {
      id: 'wrong-way',
      kind: 'code',
      mode: 'fix',
      title: t('It never arrives', 'مش بتوصل أبدًا'),
      body: t('`sum(5)` should be 15. Run it, read the message, and look at which way `n` is going.', '`sum(5)` المفروض 15. شغّلها واقرا الرسالة، وشوف `n` رايحة في أنهي اتجاه.'),
      start: program(
        cpp`int sum(int n) {
  if (n == 0) {
    return 0;
  }
  return n + sum(n + 1);
}`,
        cpp`std::cout << sum(5);`,
      ),
      solution: program(
        cpp`int sum(int n) {
  if (n == 0) {
    return 0;
  }
  return n + sum(n - 1);
}`,
        cpp`std::cout << sum(5);`,
      ),
      hints: [t('5, 6, 7, 8... will it ever reach 0?', '5 و6 و7 و8... هتوصل للصفر إمتى؟')],
      check: { cases: [{ output: '15' }], calls: [{ code: 'std::cout << sum(0) << " " << sum(1) << " " << sum(100);', prints: '0 1 5050' }] },
      done: t('Having a base case is not enough. You have to get there. When the stack runs out of room, that is the famous **stack overflow**.', 'وجود base case مش كفاية. لازم توصله. ولما الـ stack يتملي، ده الـ **stack overflow** المشهور.'),
    },
    {
      id: 'digits',
      kind: 'code',
      mode: 'write',
      title: t('Add up the digits', 'اجمع الخانات'),
      body: t('Write `digitSum(int n)`, with no loop. For 1234 it returns 1 + 2 + 3 + 4 = `10`.\n\nRemember: `n % 10` is the last digit and `n / 10` is the rest.', 'اكتب `digitSum(int n)` من غير loop. مع 1234 ترجع 1 + 2 + 3 + 4 = `10`.\n\nفاكر؟ `n % 10` هي آخر خانة، و`n / 10` هي الباقي.'),
      start: program(
        cpp`// Write digitSum here`,
        cpp`std::cout << digitSum(1234);`,
      ),
      solution: program(
        cpp`int digitSum(int n) {
  if (n < 10) {
    return n;
  }
  return n % 10 + digitSum(n / 10);
}`,
        cpp`std::cout << digitSum(1234);`,
      ),
      hints: [
        t('Which numbers need no work at all? Those with a single digit.', 'أنهي أرقام مش محتاجة شغل خالص؟ اللي خانة واحدة.'),
        t('Otherwise: the last digit, plus the digit sum of the rest.', 'غير كده: آخر خانة، زائد مجموع خانات الباقي.'),
      ],
      check: { cases: [{ output: '10' }], calls: [{ code: 'std::cout << digitSum(7) << " " << digitSum(0) << " " << digitSum(999999) << " " << digitSum(1000);', prints: '7 0 54 1' }] },
      done: t('You described the answer instead of the steps. That is the recursive way of thinking.', 'إنت وصفت الإجابة بدل ما تكتب الخطوات. وده هو التفكير الـ recursive.'),
    },
    {
      id: 'reverse',
      kind: 'code',
      mode: 'write',
      title: t('Turn text around', 'اقلب النص'),
      body: t('Write `reversed`, with no loop. `reversed("stressed")` is `desserts`.\n\n`text.substr(1)` is everything except the first letter.', 'اكتب `reversed` من غير loop. ‏`reversed("stressed")` تطلع `desserts`.\n\n`text.substr(1)` هي كل حاجة ما عدا أول حرف.'),
      start: program(
        cpp`// Write reversed here`,
        cpp`std::cout << reversed("stressed");`,
        'string',
      ),
      solution: program(
        cpp`std::string reversed(const std::string& text) {
  if (text.empty()) {
    return "";
  }
  return reversed(text.substr(1)) + text[0];
}`,
        cpp`std::cout << reversed("stressed");`,
        'string',
      ),
      hints: [
        t('The easiest text to reverse is an empty one.', 'أسهل نص تقلبه هو النص الفاضي.'),
        t('Reverse everything after the first letter, then put the first letter at the **end**.', 'اقلب كل اللي بعد أول حرف، وبعدين حط أول حرف في **الآخر**.'),
      ],
      check: { cases: [{ output: 'desserts' }], calls: [{ code: 'std::cout << "[" << reversed("") << reversed("a") << reversed("C++") << "]";', prints: '[a++C]' }] },
      done: t('Change it to `text[0] + reversed(...)` and you get the same text back. The order around the call matters.', 'لو خليتها `text[0] + reversed(...)` هيرجعلك نفس النص. الترتيب حوالين النداء بيفرق.'),
    },
    {
      id: 'cost',
      kind: 'idea',
      title: t('Loop or recursion?', 'loop ولا recursion؟'),
      body: t('Anything one can do, the other can too. So choose by what is easier to read.\n\n**A loop** when you just go through things one after another. Uses one set of boxes, so it is lighter.\n\n**Recursion** when the problem contains smaller copies of itself: folders inside folders, moves inside a chess game, comments under comments.\n\nAnd one warning. This looks beautiful:\n\n`return fib(n - 1) + fib(n - 2);`\n\nBut each call starts **two** more, and the same answers are worked out again and again. `fib(40)` makes over 300 million calls. A loop needs 40 rounds.', 'أي حاجة تتعمل بواحدة تتعمل بالتانية. فاختار الأسهل في القراية.\n\n**الـ loop** لما تبقى ماشي على حاجات واحدة ورا التانية. وبتستخدم صناديق واحدة، فهي أخف.\n\n**الـ recursion** لما المشكلة يبقى جواها نسخ أصغر منها: فولدرات جوه فولدرات، نقلات الشطرنج، تعليقات تحت تعليقات.\n\nوتحذير واحد. السطر ده شكله تحفة:\n\n`return fib(n - 1) + fib(n - 2);`\n\nبس كل نداء بيبدأ **اتنين** كمان، ونفس الإجابات بتتحسب تاني وتالت. ‏`fib(40)` بتعمل أكتر من 300 مليون نداء. والـ loop محتاجة 40 لفة.'),
    },
    {
      id: 'hanoi',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: the Tower of Hanoi', 'تحدي: برج هانوي'),
      body: t('Discs of different sizes are stacked on peg A. Move them all to C, one at a time, never a big one on a small one.\n\nThe recursive trick for `n` discs:\n- move the `n - 1` small ones out of the way, to the spare peg\n- move the big one\n- move the `n - 1` small ones on top of it\n\nWrite `hanoi(int n, char from, char to, char spare)`. Each move prints a line like `A -> C`.', 'أقراص بأحجام مختلفة فوق بعض على العمود A. انقلهم كلهم لـ C، واحد واحد، وعمرك ما تحط كبير فوق صغير.\n\nالحيلة لـ `n` قرص:\n- انقل الـ `n - 1` الصغيرين من السكة، على العمود الفاضي\n- انقل الكبير\n- انقل الـ `n - 1` الصغيرين فوقيه\n\nاكتب `hanoi(int n, char from, char to, char spare)`. وكل نقلة تطبع سطر زي `A -> C`.'),
      start: program(
        cpp`// Write hanoi here`,
        cpp`hanoi(2, 'A', 'C', 'B');`,
      ),
      solution: program(
        cpp`void hanoi(int n, char from, char to, char spare) {
  if (n == 0) {
    return;
  }
  hanoi(n - 1, from, spare, to);
  std::cout << from << " -> " << to << "\n";
  hanoi(n - 1, spare, to, from);
}`,
        cpp`hanoi(2, 'A', 'C', 'B');`,
      ),
      hints: [
        t('No discs? Nothing to do: `if (n == 0) return;`', 'مفيش أقراص؟ مفيش شغل: `if (n == 0) return;`'),
        t('Three lines are left: a call, a print, a call.', 'فاضل تلات سطور: نداء، طباعة، نداء.'),
        t('First call: the small ones go from `from` to `spare`, so `to` becomes the spare one.', 'أول نداء: الصغيرين رايحين من `from` لـ `spare`، فـ `to` هي اللي بتبقى الفاضي.'),
      ],
      check: {
        cases: [{ output: 'A -> B\nA -> C\nB -> C' }],
        calls: [
          { code: "hanoi(1, 'X', 'Y', 'Z');", prints: 'X -> Y' },
          { code: "hanoi(3, 'A', 'C', 'B');", prints: 'A -> C\nA -> B\nC -> B\nA -> C\nB -> A\nB -> C\nA -> C' },
        ],
      },
      done: t('Three lines solve a puzzle that feels impossible by hand. Try 4 discs: 15 moves. With 64 it is more than 18 quintillion.', 'تلات سطور حلوا لغز شكله مستحيل باليد. جرب 4 أقراص: 15 نقلة. ومع 64 هتبقى أكتر من 18 كوينتيليون.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Base case first: the answer you know without asking.', 'الـ base case الأول: الإجابة اللي تعرفها من غير ما تسأل.'),
        t('Then a call that is one step closer to it.', 'وبعده نداء بيقرّب خطوة ناحيته.'),
        t('Each call has its own boxes on the call stack.', 'كل نداء ليه صناديقه على الـ call stack.'),
        t('Never getting there means a stack overflow.', 'لو ماوصلتش أبدًا، يبقى stack overflow.'),
      ],
      next: t('Next: the project, a toolkit for text.', 'اللي جاي: المشروع، عدة شغل للنصوص.'),
    },
  ],
};
