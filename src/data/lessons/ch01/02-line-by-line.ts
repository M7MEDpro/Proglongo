import type { Lesson } from '../types.ts';
import { cpp, main, p, t } from '../write.ts';

export const lineByLine: Lesson = {
  id: 'w1-l1b',
  title: t('Line by line', 'سطر ورا سطر'),
  shortTitle: 'Line by line',
  goal: t('Control the order things happen in, new lines, special characters and comments.', 'اتحكم في ترتيب التنفيذ والسطور الجديدة والرموز الخاصة والتعليقات.'),
  xp: 40,
  steps: [
    {
      id: 'watch-order',
      kind: 'watch',
      title: t('Top to bottom, always', 'من فوق لتحت، دايمًا'),
      body: t(
        'The computer runs one instruction, finishes it completely, then moves to the next. Use the arrows to walk through this program one line at a time.',
        'الكمبيوتر بينفذ أمر واحد، يخلصه خالص، وبعدين ينزل على اللي بعده. استخدم الأسهم وامشي في البرنامج سطر سطر.',
      ),
      code: main`
std::cout << "Wake up\n";
std::cout << "Drink tea\n";
std::cout << "Write code\n";`,
      after: t('Each line appeared only when its turn came. And this time every sentence got its own line. Something new did that: `\\n`.', 'كل سطر ظهر لما جه دوره بس. والمرة دي كل جملة نزلت في سطر لوحدها، وفيه حاجة جديدة هي اللي عملت كده: `\\n`.'),
    },
    {
      id: 'newline',
      kind: 'anatomy',
      title: t('Meet `\\n`', 'اتعرف على `\\n`'),
      body: t('Two symbols on your keyboard, one character on the screen.', 'رمزين على الكيبورد، بس حرف واحد على الشاشة.'),
      parts: [
        {
          code: '"Wake up',
          name: t('Normal text', 'نص عادي'),
          says: t('Copied to the screen letter by letter.', 'بيتنقل للشاشة حرف حرف.'),
        },
        {
          code: '\\',
          name: t('Backslash: a special code is coming', 'باك سلاش: فيه رمز خاص جاي'),
          says: t(
            'The backslash is an alarm. It tells C++ not to print the next letter as it is, because it means something else.',
            'الباك سلاش جرس إنذار. بيقول لـ C++ ماتطبعيش الحرف اللي بعدي زي ما هو، لأن ليه معنى تاني.',
          ),
        },
        {
          code: 'n',
          name: t('n for new line', 'n يعني new line'),
          says: t(
            'Together, `\\n` moves the cursor to the start of the next line. Careful: it leans this way `\\`, not this way `/`.',
            'مع بعض، `\\n` بتنزل المؤشر لأول السطر اللي بعده. خد بالك من اتجاهها: `\\` مش `/`.',
          ),
        },
        {
          code: '"',
          name: t('End of the text', 'آخر النص'),
          says: t('`\\n` lives inside the quotes, usually right before the closing one.', '`\\n` مكانها جوه علامات التنصيص، وغالبًا قبل علامة القفل على طول.'),
        },
      ],
    },
    {
      id: 'where-newline',
      kind: 'predict',
      title: t('Where does the line break?', 'السطر هينزل فين؟'),
      body: t('Only one of these has a `\\n`. Follow the cursor.', 'واحدة بس فيها `\\n`. امشي ورا المؤشر.'),
      code: main`
std::cout << "A";
std::cout << "B\n";
std::cout << "C";`,
      options: [
        { screen: 'A\nB\nC', why: t('There is no `\\n` after A, so B stays on the same line.', 'مفيش `\\n` بعد A، فـ B فضلت في نفس السطر.') },
        { screen: 'AB\nC', why: t('B sticks to A, then `\\n` moves down, then C is printed there.', 'B لزقت في A، وبعدها `\\n` نزلت سطر، وC اتطبعت هناك.') },
        { screen: 'ABC', why: t('The `\\n` after B does move to a new line.', 'الـ `\\n` اللي بعد B بتنزل سطر فعلًا.') },
      ],
      answer: 1,
    },
    {
      id: 'shopping',
      kind: 'code',
      mode: 'fix',
      title: t('Fix the shopping list', 'ظبّط قايمة المشتريات'),
      body: t('Everything is squashed together. Make each item appear on its own line.', 'كله لازق في بعضه. خلي كل حاجة في سطر لوحدها.'),
      start: main`
std::cout << "Milk";
std::cout << "Bread";
std::cout << "Eggs";`,
      solution: main`
std::cout << "Milk\n";
std::cout << "Bread\n";
std::cout << "Eggs\n";`,
      hints: [t('Add `\\n` at the end of each text, before the closing quote.', 'حط `\\n` في آخر كل نص، قبل علامة التنصيص اللي بتقفل.')],
      check: { cases: [{ output: 'Milk\nBread\nEggs' }] },
      done: t('That also works in a single instruction: `"Milk\\nBread\\nEggs\\n"`. Same screen.', 'وكان ينفع كمان في أمر واحد: `"Milk\\nBread\\nEggs\\n"`. نفس الشاشة بالظبط.'),
    },
    {
      id: 'endl',
      kind: 'idea',
      title: t('You will also meet `std::endl`', 'هتقابل كمان `std::endl`'),
      body: p(
        [
          'Many books and websites end lines like this. It also moves to a new line, so the screen looks the same.',
          'The difference is hidden. To go fast, C++ collects your output and sends it to the screen in batches. `std::endl` says: new line, **and send everything right now**. Doing that thousands of times makes a program slow.',
          'Use `\\n`. When you see `std::endl` in someone else\'s code, you know what it does.',
        ],
        [
          'كتب ومواقع كتير بتنهي السطر بالشكل ده. هي برضه بتنزل سطر جديد، فالشاشة شكلها واحد.',
          'الفرق مستخبي. عشان C++ تبقى سريعة، بتجمّع الكلام وتبعته للشاشة على دفعات. و`std::endl` بتقول: انزل سطر، **وابعت كل اللي عندك حالًا**. لو عملتها آلاف المرات البرنامج هيبطّأ.',
          'استخدم `\\n`. ولما تشوف `std::endl` في كود حد، إنت عارف بتعمل إيه.',
        ],
      ),
      code: main`std::cout << "Same result" << std::endl;`,
    },
    {
      id: 'quotes',
      kind: 'code',
      mode: 'write',
      title: t('Print a quote mark', 'اطبع علامة تنصيص'),
      body: p(
        [
          'How do you print `"` when `"` is what ends the text? With the same alarm, the backslash:',
          '- `\\"` prints a quote mark\n- `\\\\` prints one backslash\n- `\\t` jumps ahead by a tab, handy for columns',
          'Print exactly this: `She said "yes"`',
        ],
        [
          'إزاي تطبع `"` وهي أصلًا اللي بتقفل النص؟ بنفس جرس الإنذار، الباك سلاش:',
          '- `\\"` بتطبع علامة تنصيص\n- `\\\\` بتطبع باك سلاش واحدة\n- `\\t` بتنط مسافة كبيرة، ومفيدة للأعمدة',
          'اطبع ده بالظبط: `She said "yes"`',
        ],
      ),
      start: main`std::cout << "She said yes";`,
      solution: main`std::cout << "She said \"yes\"";`,
      hints: [
        t('Each quote you want to see needs a `\\` right before it.', 'كل علامة عايز تشوفها لازم قبلها `\\` على طول.'),
        t('The end looks odd but it is right: `\\""`. One to print, one to close.', 'آخر السطر شكله غريب بس صح: `\\""`. واحدة تتطبع وواحدة تقفل.'),
      ],
      check: { cases: [{ output: 'She said "yes"' }] },
      done: t('These codes are called **escape sequences**: they escape the usual meaning.', 'الرموز دي اسمها **escape sequences**، لأنها بتهرب من المعنى العادي للحرف.'),
    },
    {
      id: 'comments',
      kind: 'predict',
      title: t('Notes the computer skips', 'ملاحظات الكمبيوتر مش بيشوفها'),
      body: p(
        ['A **comment** is a note for people. After `//`, the rest of that line is ignored. Between `/*` and `*/`, everything is ignored, even over several lines.', 'What does this print?'],
        ['الـ **comment** ملاحظة للبني آدمين. بعد `//` باقي السطر بيتجاهل. وبين `/*` و `*/` كله بيتجاهل حتى لو كذا سطر.', 'ده هيطبع إيه؟'],
      ),
      code: main`
// Greet the player
std::cout << "Hi";
// std::cout << " there";
std::cout << "!"; // done`,
      options: [
        { screen: 'Hi there!', why: t('The middle print has `//` in front, so it never runs.', 'الطباعة اللي في النص قبلها `//`، فمش بتشتغل خالص.') },
        { screen: 'Hi!', why: t('Putting `//` in front of an instruction switches it off without deleting it. Programmers do this all the time when testing.', 'لما تحط `//` قبل أمر كأنك طفيته من غير ما تمسحه. المبرمجين بيعملوا كده طول الوقت وهما بيجربوا.') },
        { screen: 'Hi! // done', why: t('Comments never reach the screen.', 'الـ comments عمرها ما بتوصل للشاشة.') },
      ],
      answer: 1,
    },
    {
      id: 'steps-order',
      kind: 'arrange',
      title: t('Order is meaning', 'الترتيب هو المعنى'),
      body: t('Put the countdown in the right order.', 'رتّب العد التنازلي صح.'),
      lines: true,
      pieces: ['std::cout << "3\\n";', 'std::cout << "2\\n";', 'std::cout << "1\\n";', 'std::cout << "Go!\\n";'],
      before: '#include <iostream>\n\nint main() {\n',
      after: '\n  return 0;\n}\n',
      done: t('Same lines in another order would be another program.', 'نفس السطور بترتيب تاني كانت هتبقى برنامج تاني.'),
    },
    {
      id: 'early-return',
      kind: 'code',
      mode: 'fix',
      title: t('The silent program', 'البرنامج الساكت'),
      body: t('There is no error, yet nothing appears. Step through it to see why, then fix it so it prints `Hi`.', 'مفيش أي error، بس مفيش حاجة بتظهر. امشي فيه خطوة خطوة واعرف ليه، وصلحه عشان يطبع `Hi`.'),
      start: cpp`#include <iostream>

int main() {
  return 0;
  std::cout << "Hi";
}
`,
      solution: main`std::cout << "Hi";`,
      hints: [t('`return` ends `main` on the spot. What comes after it never runs.', '`return` بتنهي `main` في ساعتها، وأي حاجة بعدها مش بتتنفذ.')],
      check: { cases: [{ output: 'Hi' }] },
      done: t('`return 0;` goes last, after everything you want to happen.', '`return 0;` مكانها الآخر، بعد كل اللي عايزه يحصل.'),
    },
    {
      id: 'picture',
      kind: 'code',
      mode: 'write',
      title: t('Draw with characters', 'ارسم بالحروف'),
      body: t('Print this little house exactly. The roof is made of slashes, so watch the backslash.\n\n- line 1: two spaces, then `/\\`\n- line 2: one space, then `/  \\`\n- line 3: `/____\\`\n- line 4: `|    |`', 'اطبع البيت الصغير ده بالظبط. السقف معمول من شرط مايلة، فخد بالك من الباك سلاش.\n\n- سطر 1: مسافتين وبعدهم `/\\`\n- سطر 2: مسافة وبعدها `/  \\`\n- سطر 3: `/____\\`\n- سطر 4: `|    |`'),
      start: main`
// the roof starts two spaces in
`,
      solution: main`
std::cout << "  /\\\n";
std::cout << " /  \\\n";
std::cout << "/____\\\n";
std::cout << "|    |\n";`,
      hints: [
        t('To print one `\\` you type two: `\\\\`.', 'عشان تطبع `\\` واحدة لازم تكتب اتنين: `\\\\`.'),
        t('The first line is `"  /\\\\\\n"`: a slash, a printed backslash, then a new line.', 'أول سطر هو `"  /\\\\\\n"`: شرطة، وباك سلاش هتتطبع، وبعدين سطر جديد.'),
      ],
      check: { cases: [{ output: '  /\\\n /  \\\n/____\\\n|    |' }] },
      done: t('Spaces, slashes and new lines, all exactly where you wanted them.', 'مسافات وشرط وسطور، كل حاجة في المكان اللي إنت عايزه بالظبط.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Instructions run from top to bottom, one at a time.', 'الأوامر بتتنفذ من فوق لتحت، واحد واحد.'),
        t('`\\n` starts a new line. C++ never does it for you.', '`\\n` بتنزل سطر جديد، وC++ عمرها ما بتعملها لوحدها.'),
        t('`\\"`, `\\\\` and `\\t` print what you cannot type directly.', '`\\"` و`\\\\` و`\\t` بيطبعوا اللي مش هتعرف تكتبه مباشرة.'),
        t('`//` leaves a note, or switches a line off.', '`//` بتسيب ملاحظة، أو بتطفي سطر.'),
      ],
      next: t('Next: errors. You will get plenty, so let us make them useful.', 'اللي جاي: الـ errors. هتقابل منها كتير، فتعالى نخليها تفيدك.'),
    },
  ],
};
