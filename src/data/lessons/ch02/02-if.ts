import type { Lesson } from '../types.ts';
import { main, t } from '../write.ts';

export const ifElse: Lesson = {
  id: 'w2-l1',
  title: t('if, else, else if', 'if و else و else if'),
  shortTitle: 'if / else',
  goal: t('Make a program take a different path depending on the answer.', 'خلي البرنامج يمشي في طريق مختلف حسب الإجابة.'),
  xp: 55,
  steps: [
    {
      id: 'fork',
      kind: 'watch',
      title: t('A line that may not run', 'سطر ممكن مايتنفذش'),
      body: t('Until now, every line ran, every time. Run this with 35, then change the input to 20 and run again. Watch which lines get skipped.', 'لحد دلوقتي كل سطر كان بيتنفذ في كل مرة. شغّل ده بـ 35، وبعدين غيّر المدخل لـ 20 وشغّل تاني. راقب أنهي سطور بتتعدّى.'),
      code: main`
int temperature = 0;
std::cin >> temperature;
if (temperature > 30) {
  std::cout << "Turn on the fan\n";
}
std::cout << "Have a nice day";`,
      input: '35',
      after: t('With 20, line 7 never ran. Line 9 is outside the block, so it always runs.', 'مع 20 سطر 7 ماتنفذش خالص. وسطر 9 بره البلوك، فبيتنفذ في كل الأحوال.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('The shape of an if', 'شكل الـ if'),
      body: t('Open each piece.', 'افتح كل حتة.'),
      parts: [
        { code: 'if', name: t('If', 'لو'), says: t('Small letters. `If` or `IF` are not C++ words.', 'بحروف صغيرة. `If` و`IF` مش كلمات في C++.') },
        { code: '(temperature > 30)', name: t('The question', 'السؤال'), says: t('Always inside round brackets. There is **no** `;` after it, because the sentence is not finished yet.', 'دايمًا جوه أقواس مدورة. و**مفيش** `;` بعدها، لأن الجملة لسه ماخلصتش.') },
        { code: '{', name: t('Start of the block', 'بداية البلوك'), says: t('Everything from here to `}` depends on the answer.', 'كل حاجة من هنا لحد `}` متوقفة على الإجابة.') },
        { code: '  std::cout << "Turn on the fan";', name: t('What to do', 'اللي هيتعمل'), says: t('One line or a hundred. They are pushed two spaces in so your eyes see what belongs to the `if`. C++ ignores the spaces. People do not.', 'سطر واحد أو مية. داخلين مسافتين عشان عينك تشوف إيه اللي تبع الـ `if`. C++ مش فارق معاها المسافات، بس البني آدمين فارق معاهم.') },
        { code: '}', name: t('End of the block', 'نهاية البلوك'), says: t('From here on, the lines run no matter what the answer was.', 'من بعد هنا السطور بتتنفذ مهما كانت الإجابة.') },
      ],
    },
    {
      id: 'battery',
      kind: 'code',
      mode: 'write',
      title: t('Your first if', 'أول if ليك'),
      body: t('Read a battery level. If it is **below 20**, print `Low battery` on its own line. In every case, finish with `Done`.', 'اقرا نسبة البطارية. لو **أقل من 20** اطبع `Low battery` في سطر لوحدها. وفي كل الأحوال اختم بـ `Done`.'),
      start: main`
int battery = 0;
std::cin >> battery;
`,
      input: '10',
      solution: main`
int battery = 0;
std::cin >> battery;
if (battery < 20) {
  std::cout << "Low battery\n";
}
std::cout << "Done";`,
      hints: [
        t('Two prints: one inside the block, one after it.', 'طباعتين: واحدة جوه البلوك وواحدة بعده.'),
        t('Exactly 20 is not below 20.', 'الـ 20 بالظبط مش أقل من 20.'),
      ],
      check: { cases: [{ input: '10', output: 'Low battery\nDone' }, { input: '20', output: 'Done' }, { input: '85', output: 'Done' }], uses: [{ code: 'if', say: t('Use an `if`.', 'استخدم `if`.') }] },
      done: t('One program, two behaviours. That is what people mean by "smart".', 'برنامج واحد بيتصرف بطريقتين. وده اللي الناس بتسميه "ذكي".'),
    },
    {
      id: 'else',
      kind: 'watch',
      title: t('Otherwise', 'وإلا'),
      body: t('`else` is the other road. Exactly one of the two blocks runs: never both, never neither. Try both inputs, 1234 and anything else.', '`else` هي الطريق التاني. واحد بس من البلوكين هيتنفذ: مش الاتنين، ومش ولا واحد. جرب 1234 وجرب أي رقم تاني.'),
      code: main`
int pin = 0;
std::cin >> pin;
if (pin == 1234) {
  std::cout << "Welcome";
} else {
  std::cout << "Wrong PIN";
}`,
      input: '1111',
      after: t('`else` has no question of its own. It simply means "in every other case".', '`else` ملهاش سؤال خاص بيها. معناها ببساطة "في أي حالة تانية".'),
    },
    {
      id: 'even-odd',
      kind: 'code',
      mode: 'write',
      title: t('Two roads', 'طريقين'),
      body: t('Read a number. Print `even` or `odd`.', 'اقرا رقم. واطبع `even` لو زوجي أو `odd` لو فردي.'),
      start: main`
int number = 0;
std::cin >> number;
`,
      input: '7',
      solution: main`
int number = 0;
std::cin >> number;
if (number % 2 == 0) {
  std::cout << "even";
} else {
  std::cout << "odd";
}`,
      hints: [t('The question from last lesson: `number % 2 == 0`', 'السؤال بتاع الدرس اللي فات: `number % 2 == 0`')],
      check: { cases: [{ input: '7', output: 'odd' }, { input: '10', output: 'even' }, { input: '0', output: 'even' }] },
      done: t('You only asked once. `else` covered the rest.', 'سألت مرة واحدة بس، و`else` غطت الباقي.'),
    },
    {
      id: 'chain',
      kind: 'watch',
      title: t('More than two roads', 'أكتر من طريقين'),
      body: t('`else if` adds another question, asked only if everything above it said no. Try 95, 72 and 30.', '`else if` بتضيف سؤال كمان، ومش بيتسأل إلا لو كل اللي فوقه قال لأ. جرب 95 و72 و30.'),
      code: main`
int grade = 0;
std::cin >> grade;
if (grade >= 90) {
  std::cout << "Excellent";
} else if (grade >= 60) {
  std::cout << "Pass";
} else {
  std::cout << "Try again";
}`,
      input: '72',
      after: t('C++ goes down the list and stops at the **first** yes. With 95 it never even asked the second question.', 'C++ بتنزل في القايمة وتقف عند **أول** آه. مع 95 ماسألتش السؤال التاني أصلًا.'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('Order matters', 'الترتيب بيفرق'),
      body: t('Same questions, different order. The student got 95.', 'نفس الأسئلة بس بترتيب مختلف. والطالب جاب 95.'),
      code: main`
int grade = 95;
if (grade >= 60) {
  std::cout << "Pass";
} else if (grade >= 90) {
  std::cout << "Excellent";
}`,
      options: [
        { screen: 'Excellent', why: t('95 is also at least 60, and that question came first.', 'الـ 95 برضه أكبر من 60، والسؤال ده جه الأول.') },
        { screen: 'Pass', why: t('The first yes wins. Nobody will ever see "Excellent" in this program.', 'أول آه بتكسب. ومحدش هيشوف "Excellent" في البرنامج ده أبدًا.') },
        { screen: 'PassExcellent', why: t('In an `else if` chain only one block runs.', 'في سلسلة `else if` بلوك واحد بس بيتنفذ.') },
      ],
      answer: 1,
    },
    {
      id: 'no-braces',
      kind: 'predict',
      title: t('When the braces are missing', 'لما الأقواس تختفي'),
      body: t('C++ allows an `if` without `{ }`. It looks tidy. What does it print?', 'C++ بتسمح بـ `if` من غير `{ }`. شكلها مرتب. هتطبع إيه؟'),
      code: main`
int coins = 0;
if (coins > 0)
  std::cout << "You can pay. ";
  std::cout << "Enjoy!";`,
      options: [
        { screen: 'Enjoy!', why: t('Without braces, only **one** instruction belongs to the `if`. The spaces fooled you, not C++.', 'من غير أقواس، أمر **واحد** بس هو اللي تبع الـ `if`. المسافات خدعتك إنت، مش C++.') },
        { screen: 'You can pay. Enjoy!', why: t('`coins` is 0, so the first one is skipped.', '`coins` بصفر، فالأولى اتعدّت.') },
      ],
      answer: 0,
    },
    {
      id: 'three-bugs',
      kind: 'code',
      mode: 'fix',
      title: t('It always says yes', 'دايمًا بيقول آه'),
      body: t('This door opens for everyone. There are two separate mistakes, and C++ accepts both without an error. Read the warnings, then fix it: only code 7 opens the door.', 'الباب ده بيفتح لأي حد. فيه غلطتين مختلفتين، و C++ قابلاهم من غير error. اقرا التحذيرات وصلّح: الكود 7 بس هو اللي يفتح.'),
      start: main`
int code = 0;
std::cin >> code;
if (code = 7); {
  std::cout << "Open. ";
}
std::cout << "Bye";`,
      input: '3',
      solution: main`
int code = 0;
std::cin >> code;
if (code == 7) {
  std::cout << "Open. ";
}
std::cout << "Bye";`,
      hints: [
        t('Is that `=` asking or storing?', 'الـ `=` دي بتسأل ولا بتخزن؟'),
        t('A `;` right after the brackets ends the `if` before the block begins.', 'الـ `;` بعد القوس على طول بتنهي الـ `if` قبل ما البلوك يبدأ.'),
      ],
      check: { cases: [{ input: '3', output: 'Bye' }, { input: '7', output: 'Open. Bye' }] },
      done: t('Both compile, both are wrong. That is why warnings deserve to be read.', 'الاتنين بيعملوا compile والاتنين غلط. عشان كده التحذيرات تستاهل تتقري.'),
    },
    {
      id: 'arrange-chain',
      kind: 'arrange',
      title: t('Build the chain', 'رتّب السلسلة'),
      body: t('Order the pieces so that a speed of 100 prints `Slow down`. More than 120 should be `Danger`, and more than 90 `Slow down`.', 'رتّب الحتت بحيث السرعة 100 تطبع `Slow down`. فوق 120 تبقى `Danger`، وفوق 90 تبقى `Slow down`.'),
      lines: true,
      pieces: ['if (speed > 120) { std::cout << "Danger"; }', 'else if (speed > 90) { std::cout << "Slow down"; }', 'else { std::cout << "Good"; }'],
      before: '#include <iostream>\n\nint main() {\n  int speed = 100;\n',
      after: '\n  return 0;\n}\n',
      done: t('Hardest condition first, `else` last. A chain always starts with a plain `if`.', 'أصعب شرط الأول و`else` في الآخر. والسلسلة دايمًا بتبدأ بـ `if` عادية.'),
    },
    {
      id: 'cinema',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: cinema prices', 'تحدي: أسعار السينما'),
      body: t('Read an age and print the ticket price, only the number:\n- under 6: `0`\n- 6 to 17: `40`\n- 18 to 59: `80`\n- 60 or more: `50`', 'اقرا السن واطبع سعر التذكرة، الرقم بس:\n- أقل من 6: `0`\n- من 6 لـ 17: `40`\n- من 18 لـ 59: `80`\n- 60 أو أكتر: `50`'),
      start: main`
int age = 0;
std::cin >> age;
`,
      input: '30',
      solution: main`
int age = 0;
std::cin >> age;
int price = 50;
if (age < 6) {
  price = 0;
} else if (age < 18) {
  price = 40;
} else if (age < 60) {
  price = 80;
}
std::cout << price;`,
      hints: [
        t('Go from young to old. If `age < 6` was no, the next question already knows the age is 6 or more.', 'امشي من الصغير للكبير. لو `age < 6` طلعت لأ، السؤال اللي بعده عارف خلاص إن السن 6 أو أكتر.'),
        t('So the second question is only `age < 18`.', 'فالسؤال التاني يبقى `age < 18` بس.'),
      ],
      check: {
        cases: [
          { input: '30', output: '80' }, { input: '5', output: '0' }, { input: '6', output: '40' }, { input: '17', output: '40' },
          { input: '18', output: '80' }, { input: '59', output: '80' }, { input: '60', output: '50' },
        ],
      },
      done: t('It was tested on every edge: 5, 6, 17, 18, 59 and 60. Test your own programs the same way.', 'اتجرب على كل الحدود: 5 و6 و17 و18 و59 و60. جرب برامجك بنفس الطريقة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`if` runs a block only when the answer is yes.', '`if` بتنفذ البلوك لو الإجابة آه بس.'),
        t('`else` is everything else. It has no question.', '`else` هي كل الباقي، وملهاش سؤال.'),
        t('In a chain, the first yes wins, so order matters.', 'في السلسلة أول آه بتكسب، فالترتيب مهم.'),
        t('Always write the `{ }`, and never put `;` after the brackets.', 'اكتب `{ }` دايمًا، وماتحطش `;` بعد القوس.'),
        t('Test the edges.', 'جرّب الحدود.'),
      ],
      next: t('Next: asking two questions at once.', 'اللي جاي: تسأل سؤالين مرة واحدة.'),
    },
  ],
};
