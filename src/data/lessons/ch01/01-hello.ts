import type { Lesson } from '../types.ts';
import { main, p, t } from '../write.ts';

export const hello: Lesson = {
  id: 'w1-l1',
  title: t('Your first program', 'أول برنامج ليك'),
  shortTitle: 'Your first program',
  goal: t('Run a real C++ program, change it, then write one from an empty file.', 'شغّل برنامج C++ حقيقي، غيّر فيه، وبعدين اكتب واحد من ملف فاضي.'),
  xp: 40,
  steps: [
    {
      id: 'run',
      kind: 'watch',
      title: t('Run it first, understand it after', 'شغّله الأول، وبعدين نفهمه'),
      body: p(
        [
          'A computer does nothing on its own. It follows a list of instructions, one after the other, and that list is called a **program**.',
          'Here is a complete C++ program. Press **Run** and watch the screen.',
        ],
        [
          'الكمبيوتر لوحده مش بيعمل أي حاجة. هو بينفذ أوامر مكتوبة ورا بعض، والأوامر دي اسمها **program**.',
          'ده برنامج C++ كامل. دوس **شغّل** وبص على الشاشة.',
        ],
      ),
      code: main`std::cout << "Hello!";`,
      after: t(
        'One line of this program printed `Hello!`. The rest is the frame every program needs, and you will know each piece of it in a few minutes.',
        'سطر واحد بس هو اللي طبع `Hello!`. الباقي هيكل ثابت أي برنامج محتاجه، وكمان كام دقيقة هتبقى عارف كل حتة فيه.',
      ),
    },
    {
      id: 'your-name',
      kind: 'code',
      mode: 'play',
      title: t('Make it say something else', 'خليه يقول حاجة تانية'),
      body: p(
        ['Whatever sits between the two `"` marks goes to the screen exactly as you typed it.', 'Replace `Hello!` with your own name, then run it.'],
        ['أي حاجة بين علامتين `"` بتطلع على الشاشة زي ما كتبتها بالظبط.', 'شيل `Hello!` واكتب اسمك مكانها، وشغّل.'],
      ),
      start: main`std::cout << "Hello!";`,
      solution: main`std::cout << "Sara";`,
      hints: [t('Only change what is inside the quotes. Leave the quotes themselves.', 'غيّر اللي جوه علامات التنصيص بس، وسيب العلامات نفسها.')],
      check: { differentFrom: 'Hello!' },
      done: t('You just edited and ran a C++ program. That is the loop every programmer lives in: change, run, look.', 'إنت كده عدّلت برنامج C++ وشغّلته. ودي حياة أي مبرمج: غيّر، شغّل، بص.'),
    },
    {
      id: 'print-line',
      kind: 'anatomy',
      title: t('The printing line, piece by piece', 'سطر الطباعة حتة حتة'),
      body: t('Tap each piece to see what it does. Nothing in this line is there for decoration.', 'دوس على كل حتة تعرف بتعمل إيه. مفيش حاجة في السطر ده زيادة.'),
      parts: [
        {
          code: 'std::',
          name: t('Where to find it', 'هنلاقيها فين'),
          says: t(
            'C++ comes with a big box of ready-made tools called the **standard library**, and its name is `std`. The `::` means "inside". So `std::` says: get this from the standard library.',
            'C++ جاية معاها شنطة عدة جاهزة اسمها **standard library**، واسمها في الكود `std`. والـ `::` معناها "اللي جوه". يعني `std::` = هاتها من شنطة العدة.',
          ),
        },
        {
          code: 'cout',
          name: t('The screen', 'الشاشة'),
          says: t(
            'Short for **character output**. Read it as "see-out". Anything you send here appears on the screen.',
            'اختصار **character output**، وبتتنطق "سي آوت". أي حاجة تبعتها هنا بتظهر على الشاشة.',
          ),
        },
        {
          code: ' << ',
          name: t('Send it that way', 'ابعت الناحية دي'),
          says: t(
            'Two arrows showing which way the data moves. Here the text travels left, into `cout`.',
            'سهمين بيوروك الداتا ماشية إزاي. هنا النص رايح شمال، داخل على `cout`.',
          ),
        },
        {
          code: '"Hello!"',
          name: t('Text', 'نص'),
          says: t(
            'Quotes tell C++ "this is text, do not try to understand it". The quotes are not printed. Programmers call a piece of text a **string**.',
            'علامات التنصيص بتقول لـ C++ "ده كلام، ماتحاوليش تفهميه". العلامات نفسها مش بتتطبع. والمبرمجين بيسموا النص **string**.',
          ),
        },
        {
          code: ';',
          name: t('End of the instruction', 'الأمر خلص'),
          says: t(
            'Like the full stop at the end of a sentence. C++ ignores where your line ends, so `;` is the only way it knows the instruction is over.',
            'زي النقطة في آخر الجملة. C++ مش بتبص السطر خلص فين، فالـ `;` هي الطريقة الوحيدة اللي تعرف بيها إن الأمر خلص.',
          ),
        },
      ],
    },
    {
      id: 'frame',
      kind: 'anatomy',
      stacked: true,
      title: t('The frame around it', 'الهيكل اللي حواليه'),
      body: t('Now the lines you skipped. Every program you write in this course has them.', 'دلوقتي السطور اللي عدّيناها. أي برنامج هتكتبه في الكورس هيبقى فيه دول.'),
      parts: [
        {
          code: '#include <iostream>',
          name: t('Bring the tools for screen and keyboard', 'هات عدة الشاشة والكيبورد'),
          says: t(
            '`std::cout` is not available until you ask for it. `iostream` stands for **input/output stream**. This line has no `;` because it is not an instruction for your program: it is handled before the program is built.',
            '`std::cout` مش موجودة لحد ما تطلبها. و`iostream` اختصار **input/output stream**. السطر ده مفيهوش `;` لأنه مش أمر جوه البرنامج، ده بيتنفذ قبل ما البرنامج يتبني أصلًا.',
          ),
        },
        {
          code: 'int main() {',
          name: t('The starting point', 'نقطة البداية'),
          says: t(
            'When you press Run, the computer looks for `main` and starts there, wherever it is in the file. `{` opens the list of instructions. The word `int` means `main` will hand back a whole number when it finishes.',
            'لما تدوس شغّل، الكمبيوتر بيدور على `main` ويبدأ منها، مهما كان مكانها في الملف. و`{` بتفتح قايمة الأوامر. وكلمة `int` معناها إن `main` هترجع رقم صحيح لما تخلص.',
          ),
        },
        {
          code: '  std::cout << "Hello!";',
          name: t('Your instructions', 'أوامرك إنت'),
          says: t(
            'Everything you want to happen goes here, between `{` and `}`. The two spaces at the start are only for your eyes: C++ ignores them.',
            'أي حاجة عايزها تحصل مكانها هنا، بين `{` و `}`. المسافتين اللي في الأول عشان عينك إنت بس، C++ مش بتشوفهم.',
          ),
        },
        {
          code: '  return 0;',
          name: t('Finished, all good', 'خلصت وكله تمام'),
          says: t(
            'This is the whole number `main` promised. It goes to the operating system, and 0 means "no problems". If you forget it in `main`, C++ adds it for you.',
            'ده الرقم اللي `main` وعدت بيه. بيروح لنظام التشغيل، والـ 0 معناه "مفيش مشاكل". ولو نسيته في `main`، C++ بتحطه لوحدها.',
          ),
        },
        {
          code: '}',
          name: t('The end', 'النهاية'),
          says: t('Closes the `{` that `main` opened. They always come in pairs.', 'بتقفل الـ `{` اللي `main` فتحتها. دايمًا بييجوا أزواج.'),
        },
      ],
    },
    {
      id: 'glue',
      kind: 'predict',
      title: t('Two prints in a row', 'طباعتين ورا بعض'),
      body: t('Do not run it yet. What will the screen show?', 'ماتشغّلوش لسه. الشاشة هيظهر عليها إيه؟'),
      code: main`
std::cout << "Good";
std::cout << "Morning";`,
      options: [
        { screen: 'Good Morning', why: t('C++ never adds a space by itself. Nobody typed one.', 'C++ مش بتحط مسافة من عندها، ومحدش كتب واحدة.') },
        { screen: 'Good\nMorning', why: t('Two lines of code do not mean two lines on the screen.', 'سطرين في الكود مش معناهم سطرين على الشاشة.') },
        { screen: 'GoodMorning', why: t('The second print carries on exactly where the first one stopped.', 'الطباعة التانية بتكمل من المكان اللي الأولى وقفت عنده بالظبط.') },
      ],
      answer: 2,
    },
    {
      id: 'space',
      kind: 'code',
      mode: 'fix',
      title: t('Put the space in', 'حط المسافة'),
      body: t('Make the program print `Good Morning`, with one space.', 'خلي البرنامج يطبع `Good Morning` وبينهم مسافة واحدة.'),
      start: main`
std::cout << "Good";
std::cout << "Morning";`,
      solution: main`
std::cout << "Good ";
std::cout << "Morning";`,
      hints: [t('A space is a character like any other. It has to be inside the quotes.', 'المسافة حرف زي أي حرف، ولازم تبقى جوه علامات التنصيص.')],
      check: { cases: [{ output: 'Good Morning' }] },
      done: t('The screen shows what you typed, and only what you typed.', 'الشاشة بتعرض اللي كتبته، واللي كتبته بس.'),
    },
    {
      id: 'text-or-number',
      kind: 'predict',
      title: t('With quotes and without', 'بعلامات تنصيص ومن غير'),
      body: t('The two lines look almost the same. What is printed?', 'السطرين شبه بعض جدًا. إيه اللي هيتطبع؟'),
      code: main`
std::cout << "2 + 3";
std::cout << " = ";
std::cout << 2 + 3;`,
      options: [
        { screen: '5 = 5', why: t('The first one is in quotes, so C++ does not calculate it.', 'الأولى جوه علامات تنصيص، فـ C++ مش بتحسبها.') },
        { screen: '2 + 3 = 5', why: t('In quotes it is text and is copied as it is. Without quotes it is maths, so C++ works it out first and prints the result.', 'جوه العلامات ده كلام بيتنقل زي ما هو. من غيرها دي عملية حسابية، فـ C++ بتحسبها الأول وتطبع الناتج.') },
        { screen: '2 + 3 = 2 + 3', why: t('The last one has no quotes, so C++ works it out.', 'الأخيرة من غير علامات تنصيص، فـ C++ بتحسبها.') },
      ],
      answer: 1,
    },
    {
      id: 'chain',
      kind: 'code',
      mode: 'write',
      title: t('Several things in one line', 'كذا حاجة في سطر واحد'),
      body: p(
        [
          'You can send many things to `std::cout` in one instruction. Each one needs its own `<<`:',
          '`std::cout << "I am " << 20 << " years old";`',
          'Use **one** instruction to print `7 x 6 = 42`. Let C++ work out the 42 for you. In C++, times is written `*`.',
        ],
        [
          'ممكن تبعت كذا حاجة لـ `std::cout` في أمر واحد، بس كل حاجة لازم قبلها `<<` بتاعتها:',
          '`std::cout << "I am " << 20 << " years old";`',
          'استخدم أمر **واحد** يطبع `7 x 6 = 42`، وخلي C++ هي اللي تحسب الـ 42. الضرب في C++ بيتكتب `*`.',
        ],
      ),
      start: main`
// your line here`,
      solution: main`std::cout << "7 x 6 = " << 7 * 6;`,
      hints: [
        t('Two pieces are enough: some text, then a calculation.', 'حتتين كفاية: نص، وبعده عملية حسابية.'),
        t('The text is `"7 x 6 = "`, with a space at the end.', 'النص هو `"7 x 6 = "`، وفي آخره مسافة.'),
      ],
      check: { cases: [{ output: '7 x 6 = 42' }], uses: [{ code: '*', say: t('Let C++ do the maths with `7 * 6`.', 'خلي C++ تحسبها بـ `7 * 6`.') }] },
      done: t('Text and results side by side. You will use this pattern in every program from now on.', 'كلام ونتايج جنب بعض. الشكل ده هتستخدمه في كل برنامج من هنا ورايح.'),
    },
    {
      id: 'order',
      kind: 'arrange',
      title: t('Build the program', 'ركّب البرنامج'),
      body: t('These lines got shuffled. Tap them in the right order.', 'السطور دي اتلخبطت. دوس عليها بالترتيب الصح.'),
      lines: true,
      pieces: ['#include <iostream>', 'int main() {', '  std::cout << "Ready";', '  return 0;', '}'],
      before: '',
      after: '',
      done: t('Tools first, then `main`, then your instructions inside its braces.', 'العدة الأول، وبعدها `main`، وبعدها أوامرك جوه الأقواس بتاعتها.'),
    },
    {
      id: 'from-zero',
      kind: 'code',
      mode: 'write',
      title: t('From an empty file', 'من ملف فاضي'),
      body: p(
        ['No starter code this time. Write a whole program that prints `C++ is mine now`.', 'Try it from memory first. If you get stuck, go back a step and look. That is not cheating, it is how it sticks.'],
        ['المرة دي مفيش كود جاهز. اكتب برنامج كامل يطبع `C++ is mine now`.', 'جرب من دماغك الأول. لو وقفت، ارجع خطوة وبص. ده مش غش، ده اللي بيثبّت المعلومة.'],
      ),
      start: '',
      solution: main`std::cout << "C++ is mine now";`,
      hints: [
        t('Five parts: include, main, print, return, closing brace.', 'خمس حاجات: include و main والطباعة و return وقفلة القوس.'),
        t('Start with `#include <iostream>`, then `int main() {`.', 'ابدأ بـ `#include <iostream>` وبعدها `int main() {`.'),
      ],
      check: { cases: [{ output: 'C++ is mine now' }] },
      done: t('You wrote a complete C++ program from nothing.', 'كتبت برنامج C++ كامل من الصفر.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('A program starts at `int main()` and runs what is between `{` and `}`.', 'البرنامج بيبدأ من `int main()` وبينفذ اللي بين `{` و `}`.'),
        t('`std::cout <<` prints. Each thing you print needs its own `<<`.', '`std::cout <<` بتطبع، وكل حاجة بتطبعها ليها `<<` بتاعتها.'),
        t('In quotes: copied as text. Without quotes: calculated.', 'جوه علامات التنصيص: بيتنقل زي ما هو. من غيرها: بيتحسب.'),
        t('Every instruction ends with `;`.', 'كل أمر بينتهي بـ `;`.'),
      ],
      next: t('Next: controlling exactly how things look on the screen.', 'اللي جاي: تتحكم في شكل الكلام على الشاشة بالظبط.'),
    },
  ],
};
