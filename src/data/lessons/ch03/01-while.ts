import type { Lesson } from '../types.ts';
import { main, t } from '../write.ts';

export const whileLoop: Lesson = {
  id: 'c3-while',
  title: t('while: again and again', 'while: تاني وتالت'),
  shortTitle: 'while',
  goal: t('Repeat lines for as long as something is true, and always know how it will stop.', 'كرر سطور طول ما حاجة معينة صح، واعرف دايمًا هتقف إزاي.'),
  xp: 55,
  steps: [
    {
      id: 'why',
      kind: 'idea',
      title: t('The part people are bad at', 'الحاجة اللي البني آدم وحش فيها'),
      body: t('Print the numbers from 1 to 5. Easy: five lines. Now print 1 to 5000.\n\nPeople get bored and make mistakes when they repeat things. Computers do not. A **loop** tells C++: run these lines again, as long as the answer to a question is yes.\n\nYou already know the question part. It is the same one you put in an `if`.', 'اطبع الأرقام من 1 لـ 5. سهلة: خمس سطور. طب اطبع من 1 لـ 5000.\n\nالبني آدم بيزهق ويغلط لما يكرر. الكمبيوتر لأ. الـ **loop** بتقول لـ C++: نفّذ السطور دي تاني، طول ما إجابة السؤال آه.\n\nوإنت عارف جزء السؤال ده خلاص. هو نفس اللي بتحطه في الـ `if`.'),
    },
    {
      id: 'countdown',
      kind: 'watch',
      title: t('A rocket countdown', 'العد التنازلي للصاروخ'),
      body: t('Step through slowly. Watch the arrow jump from `}` back up to the question.', 'امشي خطوة خطوة براحة. وراقب السهم وهو بيرجع من `}` لفوق عند السؤال.'),
      code: main`
int count = 3;
while (count > 0) {
  std::cout << count << "\n";
  count--;
}
std::cout << "Liftoff!";`,
      after: t('The question was asked **four** times: for 3, 2, 1 and 0. The fourth answer was no, and that no is what ended the loop.', 'السؤال اتسأل **أربع** مرات: مع 3 و2 و1 و0. والرابعة إجابتها لأ، والـ لأ دي هي اللي أنهت الـ loop.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('Four things every loop needs', 'أربع حاجات أي loop محتاجاهم'),
      body: t('When a loop misbehaves, one of these four is wrong. Every time.', 'لما loop تعك، يبقى واحدة من الأربعة دول غلط. كل مرة.'),
      parts: [
        { code: 'int count = 3;', name: t('The start', 'البداية'), says: t('**Before** the loop. If you put it inside, it would go back to 3 on every round.', '**قبل** الـ loop. لو حطيتها جوه هترجع 3 في كل لفة.') },
        { code: 'while (count > 0) {', name: t('The question', 'السؤال'), says: t('Asked before every round, including the first. If the first answer is no, the body never runs at all.', 'بيتسأل قبل كل لفة، حتى الأولى. لو أول إجابة لأ، اللي جوه مش هيتنفذ خالص.') },
        { code: '  std::cout << count;', name: t('The work', 'الشغل'), says: t('What you actually want repeated. This is called the **body**.', 'الحاجة اللي عايز تكررها فعلًا. وده اسمه الـ **body**.') },
        { code: '  count--;', name: t('The change', 'التغيير'), says: t('Something must move towards a no. Without it, the loop never ends.', 'لازم حاجة تقرّبنا من الـ لأ. من غيرها الـ loop مش هتخلص.') },
        { code: '}', name: t('Back to the top', 'ارجع لفوق'), says: t('In an `if` this means "the end". Here it means "go ask again".', 'في الـ `if` معناها "خلصنا". هنا معناها "ارجع اسأل تاني".') },
      ],
    },
    {
      id: 'count-up',
      kind: 'code',
      mode: 'write',
      title: t('Count up', 'عِد لفوق'),
      body: t('Read a number `n` and print every number from 1 to `n`, each on its own line.', 'اقرا رقم `n` واطبع كل الأرقام من 1 لـ `n`، كل رقم في سطر.'),
      start: main`
int n = 0;
std::cin >> n;
`,
      input: '4',
      solution: main`
int n = 0;
std::cin >> n;
int i = 1;
while (i <= n) {
  std::cout << i << "\n";
  i++;
}`,
      hints: [
        t('Start a counter at 1, before the loop.', 'ابدأ عداد من 1 قبل الـ loop.'),
        t('Keep going while the counter is `<= n`, and add 1 at the end of each round.', 'كمّل طول ما العداد `<= n`، وزوّده 1 في آخر كل لفة.'),
      ],
      check: { cases: [{ input: '4', output: '1\n2\n3\n4' }, { input: '1', output: '1' }, { input: '0', output: '' }, { input: '12', output: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12' }], uses: [{ code: 'while', say: t('Use a `while` loop.', 'استخدم `while`.') }] },
      done: t('Same six lines for 4 or for 4 million. With 0 it correctly did nothing.', 'نفس الست سطور لـ 4 أو لـ 4 مليون. ومع 0 ماعملتش حاجة، وده الصح.'),
    },
    {
      id: 'forever',
      kind: 'code',
      mode: 'fix',
      title: t('The loop that never ends', 'الـ loop اللي مش بتخلص'),
      body: t('Run it first. Here we stop it for you. On your own computer it would keep printing until you press `Ctrl + C`.\n\nWhich of the four pieces is missing? It should print 1, 2, 3.', 'شغّله الأول. هنا إحنا بنوقفه بدالك. على جهازك هيفضل يطبع لحد ما تدوس `Ctrl + C`.\n\nأنهي واحدة من الأربعة ناقصة؟ المفروض يطبع 1 و2 و3.'),
      start: main`
int i = 1;
while (i <= 3) {
  std::cout << i << "\n";
}`,
      solution: main`
int i = 1;
while (i <= 3) {
  std::cout << i << "\n";
  i++;
}`,
      hints: [t('Does anything inside the loop ever change `i`?', 'فيه حاجة جوه الـ loop بتغيّر `i`؟')],
      check: { cases: [{ output: '1\n2\n3' }], uses: [{ code: 'while', say: t('Keep the loop.', 'سيب الـ loop.') }] },
      done: t('An endless loop is a rite of passage. Everyone writes one. Now you know where to look.', 'الـ loop اللي مش بتخلص كل الناس كتبتها. إنت دلوقتي عارف تدور فين.'),
    },
    {
      id: 'order-inside',
      kind: 'predict',
      title: t('Order inside the body', 'الترتيب جوه الـ loop'),
      body: t('Here the change comes **before** the print.', 'هنا التغيير جه **قبل** الطباعة.'),
      code: main`
int i = 0;
while (i < 3) {
  i++;
  std::cout << i << " ";
}`,
      options: [
        { screen: '0 1 2 ', why: t('That would need the print first. Here `i` is already 1 at the first print.', 'دي محتاجة الطباعة الأول. هنا `i` بقت 1 خلاص قبل أول طباعة.') },
        { screen: '1 2 3 ', why: t('The question is only asked at the top. When `i` is 2 the answer is yes, then it becomes 3 and gets printed.', 'السؤال بيتسأل فوق بس. لما `i` بـ 2 الإجابة آه، وبعدها بقت 3 واتطبعت.') },
        { screen: '1 2 ', why: t('C++ does not check in the middle of the body. The round always finishes.', 'C++ مش بتراجع السؤال في نص اللفة. اللفة بتكمّل للآخر.') },
      ],
      answer: 1,
    },
    {
      id: 'sum',
      kind: 'watch',
      title: t('Collecting as you go', 'جمّع وإنت ماشي'),
      body: t('This is the most useful loop pattern there is: a box outside that grows a little on each round. Watch `total`.', 'ده أكتر شكل مفيد في الـ loops كلها: صندوق بره بيكبر شوية في كل لفة. راقب `total`.'),
      code: main`
int total = 0;
int i = 1;
while (i <= 4) {
  total += i;
  i++;
}
std::cout << total;`,
      after: t('`total` starts at 0 because adding to nothing changes nothing. It is called an **accumulator**.', '`total` بدأت بـ 0 لأن الجمع على الصفر مش بيغيّر حاجة. وده اسمه **accumulator**.'),
    },
    {
      id: 'piggy',
      kind: 'code',
      mode: 'write',
      title: t('Saving up', 'بتحوّش'),
      body: t('You want something that costs `price`, and you save `weekly` pounds a week. Read both and print how many weeks you need.\n\nSolve it with a loop: keep saving until you have enough.', 'عايز تشتري حاجة تمنها `price`، وبتحوّش `weekly` جنيه في الأسبوع. اقرا الاتنين واطبع محتاج كام أسبوع.\n\nحلها بـ loop: فضّل حوّش لحد ما الفلوس تكفي.'),
      start: main`
int price = 0;
int weekly = 0;
std::cin >> price >> weekly;
`,
      input: '100 30',
      solution: main`
int price = 0;
int weekly = 0;
std::cin >> price >> weekly;
int saved = 0;
int weeks = 0;
while (saved < price) {
  saved += weekly;
  weeks++;
}
std::cout << weeks;`,
      hints: [
        t('Two boxes start at 0: the money saved, and the weeks.', 'صندوقين بيبدأوا بصفر: اللي اتحوّش، وعدد الأسابيع.'),
        t('Keep going while `saved < price`.', 'كمّل طول ما `saved < price`.'),
      ],
      check: { cases: [{ input: '100 30', output: '4' }, { input: '90 30', output: '3' }, { input: '5 100', output: '1' }, { input: '0 10', output: '0' }], uses: [{ code: 'while', say: t('Use a `while` loop.', 'استخدم `while`.') }] },
      done: t('You did not know the number of rounds in advance. That is exactly when `while` is the right choice.', 'ماكنتش عارف عدد اللفات من الأول. وده بالظبط الوقت اللي `while` بتبقى الاختيار الصح.'),
    },
    {
      id: 'digits',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: peel the digits', 'تحدي: قشّر الأرقام'),
      body: t('Read a positive number and print the sum of its digits. `472` gives `13`.\n\nTwo tricks you already have: `n % 10` is the last digit, and `n / 10` throws it away.', 'اقرا رقم موجب واطبع مجموع خاناته. `472` تطلع `13`.\n\nعندك حيلتين جاهزين: `n % 10` هي آخر خانة، و`n / 10` بترميها.'),
      start: main`
int n = 0;
std::cin >> n;
`,
      input: '472',
      solution: main`
int n = 0;
std::cin >> n;
int sum = 0;
while (n > 0) {
  sum += n % 10;
  n /= 10;
}
std::cout << sum;`,
      hints: [
        t('On paper: 472 gives 2 and leaves 47. Then 7 and leaves 4. Then 4 and leaves 0.', 'على الورق: 472 تدي 2 ويفضل 47. بعدها 7 ويفضل 4. بعدها 4 ويفضل 0.'),
        t('So the loop runs while `n > 0`.', 'يبقى الـ loop شغالة طول ما `n > 0`.'),
      ],
      check: { cases: [{ input: '472', output: '13' }, { input: '9', output: '9' }, { input: '1000', output: '1' }, { input: '999999', output: '54' }], uses: [{ code: 'while', say: t('Use a `while` loop.', 'استخدم `while`.') }] },
      done: t('Card numbers and barcodes are checked for typing mistakes with a digit loop like this one.', 'أرقام الكروت والباركود بيتأكدوا إنها مكتوبة صح بـ loop على الخانات زي دي.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`while` asks first, then runs the body, then asks again.', '`while` بتسأل الأول، وبعدين تنفّذ، وبعدين تسأل تاني.'),
        t('Start, question, work, change. Check all four.', 'بداية، سؤال، شغل، تغيير. راجع الأربعة.'),
        t('If nothing changes, it never ends.', 'لو مفيش حاجة بتتغير، مش هتخلص.'),
        t('An accumulator starts outside the loop and grows inside.', 'الـ accumulator بيبدأ بره ويكبر جوه.'),
      ],
      next: t('Next: the same loop in one tidy line.', 'اللي جاي: نفس الـ loop في سطر واحد مرتب.'),
    },
  ],
};
