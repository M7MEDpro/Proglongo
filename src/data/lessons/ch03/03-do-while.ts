import type { Lesson } from '../types.ts';
import { main, t } from '../write.ts';

export const doWhile: Lesson = {
  id: 'c3-input',
  title: t('Ask until it makes sense', 'اسأل لحد ما الإجابة تبقى منطقية'),
  shortTitle: 'do-while & input',
  goal: t('Keep asking until the input is usable, even when someone types letters instead of a number.', 'فضّل اسأل لحد ما المدخل ينفع، حتى لو حد كتب حروف مكان الرقم.'),
  xp: 60,
  steps: [
    {
      id: 'once',
      kind: 'watch',
      title: t('Do first, ask later', 'نفّذ الأول واسأل بعدين'),
      body: t('You cannot judge an answer before you hear it. A `do-while` runs the body once, **then** asks. The input has three tries in it: 9, 0 and 4. Step through.', 'ماينفعش تحكم على إجابة قبل ما تسمعها. الـ `do-while` بتنفّذ مرة، **وبعدين** تسأل. المدخل فيه تلات محاولات: 9 و0 و4. امشي خطوة خطوة.'),
      code: main`
int stars = 0;
do {
  std::cout << "Rate us 1 to 5: ";
  std::cin >> stars;
} while (stars < 1 || stars > 5);
std::cout << "\nThanks for the " << stars;`,
      input: '9 0 4',
      after: t('The question describes a **bad** answer, because that is when we go around again.', 'السؤال بيوصف الإجابة **الغلط**، لأن ساعتها بنلف تاني.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('The shape', 'الشكل'),
      body: t('The one loop with a `;` after its question.', 'الـ loop الوحيدة اللي فيها `;` بعد السؤال.'),
      parts: [
        { code: 'int stars = 0;', name: t('Outside', 'بره'), says: t('It must live outside: the question at the bottom is after the `}`, where names from inside are already gone.', 'لازم تبقى بره: السؤال اللي تحت جاي بعد `}`، والأسماء اللي جوه بتكون راحت.') },
        { code: 'do {', name: t('Go in', 'ادخل'), says: t('No question at the door. The first round always happens.', 'مفيش سؤال على الباب. أول لفة بتحصل دايمًا.') },
        { code: '  std::cin >> stars;', name: t('The work', 'الشغل'), says: t('Read a fresh value every round. That is also the change that lets the loop end.', 'اقرا قيمة جديدة كل لفة. وده برضه التغيير اللي بيخلي الـ loop تخلص.') },
        { code: '} while (stars < 1 || stars > 5);', name: t('Again?', 'تاني؟'), says: t('Yes means go back to `do`. And here the `;` is **required**.', 'آه يعني ارجع لـ `do`. وهنا الـ `;` **إجبارية**.') },
      ],
    },
    {
      id: 'compare',
      kind: 'predict',
      title: t('Even when it is false', 'حتى لو الإجابة لأ'),
      body: t('The question is false from the beginning in both loops.', 'السؤال إجابته لأ من الأول في الاتنين.'),
      code: main`
int x = 10;
while (x < 5) {
  std::cout << "A";
}
do {
  std::cout << "B";
} while (x < 5);`,
      options: [
        { screen: '', why: t('The `do-while` runs before it asks.', 'الـ `do-while` بتنفّذ قبل ما تسأل.') },
        { screen: 'B', why: t('`while` runs zero or more times. `do-while` runs **one** or more.', '`while` بتلف صفر أو أكتر. و`do-while` بتلف **مرة** أو أكتر.') },
        { screen: 'AB', why: t('`while` asks first, gets a no, and skips its body.', '`while` بتسأل الأول، والإجابة لأ، فبتعدّي.') },
      ],
      answer: 1,
    },
    {
      id: 'pin',
      kind: 'code',
      mode: 'write',
      title: t('A positive number, please', 'رقم موجب لو سمحت'),
      body: t('Keep reading numbers until you get one **greater than 0**. Then print it doubled.\n\nFor `-3 0 6` print `12`.', 'فضّل اقرا أرقام لحد ما ييجي رقم **أكبر من 0**. وبعدين اطبع ضعفه.\n\nمع `-3 0 6` اطبع `12`.'),
      start: main`
int n = 0;
`,
      input: '-3 0 6',
      solution: main`
int n = 0;
do {
  std::cin >> n;
} while (n <= 0);
std::cout << n * 2;`,
      hints: [t('When should it go again? When `n` is 0 or less.', 'يلف تاني إمتى؟ لما `n` تبقى 0 أو أقل.')],
      check: { cases: [{ input: '-3 0 6', output: '12' }, { input: '5', output: '10' }, { input: '0 0 0 1', output: '2' }], uses: [{ code: ['do', 'while'], say: t('Use a loop.', 'استخدم loop.') }] },
      done: t('In real life you would print a message on each wrong try, so people know what is going on.', 'في الواقع هتطبع رسالة مع كل محاولة غلط، عشان الناس تفهم إيه اللي بيحصل.'),
    },
    {
      id: 'stuck',
      kind: 'watch',
      title: t('What if they type letters?', 'طب لو كتب حروف؟'),
      body: t('In chapter 1 you saw `std::cin` fail when it wanted a number and got a word. Here is what happens after that. Watch the second read.', 'في الفصل الأول شفت `std::cin` بتفشل لما تبقى عايزة رقم وييجي لها كلمة. ده اللي بيحصل بعدها. راقب القراية التانية.'),
      code: main`
int a = 7;
int b = 7;
std::cin >> a;
std::cout << "a = " << a << "\n";
std::cin >> b;
std::cout << "b = " << b << "\n";
std::cout << "failed? " << std::cin.fail();`,
      input: 'ten 5',
      after: t('After one failure `std::cin` goes on strike: it refuses every later read. `b` was not even touched. If this were a "try again" loop, it would spin forever.', 'بعد أول فشل `std::cin` بتضرب عن العمل: بترفض أي قراية بعدها. و`b` محدش لمسها أصلًا. ولو ده كان جوه loop "جرب تاني" كانت هتفضل تلف للأبد.'),
    },
    {
      id: 'repair',
      kind: 'anatomy',
      title: t('Repairing the input', 'تصليح الإدخال'),
      body: t('Two repairs, in this order. You need both.', 'تصليحتين، وبالترتيب ده. ومحتاج الاتنين.'),
      stacked: true,
      parts: [
        { code: 'if (!(std::cin >> n)) {', name: t('Did the read fail?', 'القراية فشلت؟'), says: t('Reading and asking in one go. A read counts as true when it worked, and `!` turns that into "if it failed".', 'بتقرا وتسأل مرة واحدة. القراية بتتحسب true لو نجحت، و`!` بتخليها "لو فشلت".') },
        { code: '  std::cin.clear();', name: t('1. End the strike', '1. افتح الإضراب'), says: t('`std::cin` agrees to work again. But the word "ten" is **still waiting** in line.', '`std::cin` توافق تشتغل تاني. بس كلمة "ten" **لسه واقفة** في الطابور.') },
        { code: "  std::cin.ignore(1000, '\\n');", name: t('2. Throw the bad text away', '2. ارمي النص الغلط'), says: t("Skip up to 1000 characters, or until the end of the line (`'\\n'`), whichever comes first. Without it, the next read meets \"ten\" again and fails again.", "عدّي لحد 1000 حرف، أو لحد آخر السطر (`'\\n'`)، أيهما أقرب. من غيرها القراية الجاية هتقابل \"ten\" تاني وتفشل تاني.") },
        { code: '}', name: t('Ready', 'جاهز'), says: t('Now it is safe to ask again.', 'دلوقتي ينفع تسأل تاني.') },
      ],
    },
    {
      id: 'arrange-repair',
      kind: 'arrange',
      title: t('Which repair first?', 'أنهي تصليح الأول؟'),
      body: t('The input is `abc` on the first line and `5` on the second. Order the lines so it prints 5.', 'المدخل `abc` في سطر، و`5` في السطر اللي بعده. رتّب السطور عشان يطبع 5.'),
      lines: true,
      pieces: ['std::cin >> n;', 'std::cin.clear();', "std::cin.ignore(1000, '\\n');", 'std::cin >> n;', 'std::cout << n;'],
      input: 'abc\n5',
      before: '#include <iostream>\n\nint main() {\n  int n = 0;\n',
      after: '\n  return 0;\n}\n',
      done: t('While `std::cin` is on strike, `ignore` is refused too. So `clear` always comes first.', 'طول ما `std::cin` مضربة، حتى `ignore` بتترفض. فـ `clear` دايمًا الأول.'),
    },
    {
      id: 'solid',
      kind: 'code',
      mode: 'write',
      title: t('A question nobody can break', 'سؤال محدش يعرف يكسره'),
      body: t('Read an age from 1 to 120. For anything else, letters included, print `Try again` on its own line and read the next line. When it is good, print `Age: ` and the number.\n\nThe loop is started for you.', 'اقرا سن من 1 لـ 120. مع أي حاجة تانية، حتى الحروف، اطبع `Try again` في سطر واقرا السطر اللي بعده. ولما يبقى تمام اطبع `Age: ` والرقم.\n\nالـ loop مبدوءة ليك.'),
      start: main`
int age = 0;
while (!(std::cin >> age) || age < 1 || age > 120) {
  std::cout << "Try again\n";
}
std::cout << "Age: " << age;`,
      input: 'twenty\n500\n20',
      solution: main`
int age = 0;
while (!(std::cin >> age) || age < 1 || age > 120) {
  std::cin.clear();
  std::cin.ignore(1000, '\n');
  std::cout << "Try again\n";
}
std::cout << "Age: " << age;`,
      hints: [t('Run it as it is. It gets stuck on the first word, for the reason you just saw.', 'شغّله زي ما هو. هيعلّق عند أول كلمة، لنفس السبب اللي لسه شايفه.'), t('Both repairs go inside the loop.', 'التصليحتين يتحطوا جوه الـ loop.')],
      check: {
        cases: [
          { input: 'twenty\n500\n20', output: 'Try again\nTry again\nAge: 20' }, { input: '33', output: 'Age: 33' },
          { input: '0\n121\n120', output: 'Try again\nTry again\nAge: 120' }, { input: 'a b c\n1', output: 'Try again\nAge: 1' },
        ],
      },
      done: t('Keep this loop somewhere. You will paste it into real programs for years.', 'احتفظ بالـ loop دي عندك. هتفضل تستخدمها في برامج حقيقية لسنين.'),
    },
    {
      id: 'until-end',
      kind: 'watch',
      title: t('Read until there is nothing left', 'اقرا لحد ما يخلص'),
      body: t('The same trick the other way around: `while (std::cin >> x)` means "as long as reading works". Put in as many numbers as you like.', 'نفس الحيلة بالعكس: `while (std::cin >> x)` معناها "طول ما القراية شغالة". حط أي عدد أرقام إنت عايزه.'),
      code: main`
int x = 0;
int sum = 0;
int count = 0;
while (std::cin >> x) {
  sum += x;
  count++;
}
std::cout << count << " numbers, total " << sum;`,
      input: '4 8 15 16',
      after: t('When the input runs out, the read fails and the loop ends. In a real terminal you signal the end with `Ctrl + Z` then Enter on Windows, or `Ctrl + D` on Mac and Linux.', 'لما المدخل يخلص القراية بتفشل والـ loop بتقف. في terminal حقيقي بتقول "خلصت" بـ `Ctrl + Z` وبعدها Enter على Windows، أو `Ctrl + D` على Mac و Linux.'),
    },
    {
      id: 'average',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: average and best', 'تحدي: المتوسط والأعلى'),
      body: t('Read marks until the input ends. Print the average, then the highest, each on its own line. If there are no marks at all, print `No marks`.\n\n`70 90 85` prints `81.6667` and `90`.', 'اقرا درجات لحد ما المدخل يخلص. اطبع المتوسط وبعده الأعلى، كل واحد في سطر. ولو مفيش درجات خالص اطبع `No marks`.\n\n`70 90 85` تطبع `81.6667` و`90`.'),
      start: main`
int mark = 0;
int count = 0;
`,
      input: '70 90 85',
      solution: main`
int mark = 0;
int count = 0;
int sum = 0;
int best = 0;
while (std::cin >> mark) {
  if (count == 0 || mark > best) {
    best = mark;
  }
  sum += mark;
  count++;
}
if (count == 0) {
  std::cout << "No marks";
} else {
  std::cout << 1.0 * sum / count << "\n" << best;
}`,
      hints: [
        t('Whole number divided by whole number loses the decimals. Use `1.0 * sum / count`.', 'رقم صحيح على رقم صحيح بيضيّع الكسر. استخدم `1.0 * sum / count`.'),
        t('What would you divide by if there were no marks?', 'هتقسم على إيه لو مفيش درجات؟'),
      ],
      check: { cases: [{ input: '70 90 85', output: '81.6667\n90' }, { input: '50', output: '50\n50' }, { input: '', output: 'No marks' }, { input: '10 5', output: '7.5\n10' }] },
      done: t('You guarded against dividing by zero before anyone told you it would crash.', 'حميت نفسك من القسمة على صفر قبل ما البرنامج يقع.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`do { } while ( );` always runs at least once.', '`do { } while ( );` بتلف مرة على الأقل دايمًا.'),
        t('A failed read blocks every read after it.', 'قراية واحدة فاشلة بتوقف كل اللي بعدها.'),
        t('`clear()` first, then `ignore(...)`.', '`clear()` الأول، وبعدها `ignore(...)`.'),
        t('`while (std::cin >> x)` reads until the end.', '`while (std::cin >> x)` بتقرا لحد الآخر.'),
      ],
      next: t('Next: leaving a loop early.', 'اللي جاي: تخرج من الـ loop بدري.'),
    },
  ],
};
