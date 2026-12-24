import type { Lesson } from '../types.ts';
import { main, mainWith, t } from '../write.ts';

const withString = mainWith('string');

export const forLoop: Lesson = {
  id: 'w2-l3',
  title: t('for: when you know how many', 'for: لما تبقى عارف العدد'),
  shortTitle: 'for',
  goal: t('Write counting loops in one line and get the number of rounds right.', 'اكتب loops بتعد في سطر واحد، واظبط عدد اللفات صح.'),
  xp: 55,
  steps: [
    {
      id: 'same',
      kind: 'watch',
      title: t('Everything on one line', 'كله في سطر واحد'),
      body: t('In a `while`, the start, the question and the change sit in three different places. A `for` puts them together. Step through and watch the **order** they run in.', 'في الـ `while` البداية والسؤال والتغيير كل واحد في حتة. الـ `for` بتلمّهم مع بعض. امشي خطوة خطوة وراقب **الترتيب** اللي بيتنفذوا بيه.'),
      code: main`
for (int i = 1; i <= 3; i++) {
  std::cout << "Lap " << i << "\n";
}
std::cout << "Finished";`,
      after: t('Start once. Then: question, body, change, question, body, change... The change is written at the top but runs at the **end** of each round.', 'البداية مرة واحدة. وبعدها: سؤال، شغل، تغيير، سؤال، شغل، تغيير... التغيير مكتوب فوق بس بيتنفذ في **آخر** كل لفة.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('Inside the brackets', 'جوه الأقواس'),
      body: t('Three pieces separated by two `;`. Not commas.', 'تلات حتت بينهم اتنين `;`. مش فواصل.'),
      parts: [
        { code: 'for (', name: t('For', 'كلمة for'), says: t('Read the whole line as "for i from 1 up to 5".', 'اقرا السطر كله "لكل i من 1 لحد 5".') },
        { code: 'int i = 1', name: t('The start', 'البداية'), says: t('Runs once. `i` is short for index, and programmers have used it for 60 years. A better name is welcome: `int day = 1`.', 'بتتنفذ مرة واحدة. `i` اختصار index، والمبرمجين بيستخدموها من 60 سنة. ولو عندك اسم أوضح استخدمه: `int day = 1`.') },
        { code: '; ', name: t('Separator', 'فاصل'), says: t('There are always two, even if you leave a piece empty.', 'دايمًا اتنين، حتى لو سبت حتة فاضية.') },
        { code: 'i <= 5', name: t('The question', 'السؤال'), says: t('Asked before every round.', 'بيتسأل قبل كل لفة.') },
        { code: '; ', name: t('Separator', 'فاصل'), says: t('The second one. After it comes the change, with **no** `;` at the end.', 'التاني. وبعده التغيير، ومن **غير** `;` في الآخر.') },
        { code: 'i++', name: t('The change', 'التغيير'), says: t('Runs after the body. It can be anything: `i--`, `i += 5`, `i *= 2`.', 'بيتنفذ بعد الـ body. وممكن يبقى أي حاجة: `i--` أو `i += 5` أو `i *= 2`.') },
        { code: ')', name: t('Close', 'قفلة'), says: t('Then `{`. A `;` here would give you a loop that does nothing, many times.', 'وبعدها `{`. لو حطيت `;` هنا هيبقى عندك loop بتلف وماتعملش حاجة.') },
      ],
    },
    {
      id: 'arrange',
      kind: 'arrange',
      title: t('Put it together', 'ركّبها'),
      body: t('Count down from 10 to 1. One piece is not needed.', 'عِد تنازلي من 10 لـ 1. وفيه حتة زيادة.'),
      pieces: ['for (', 'int i = 10', ';', 'i >= 1', ';', 'i--', ')'],
      extras: ['i++'],
      before: '#include <iostream>\n\nint main() {\n  ',
      after: ' {\n    std::cout << i << " ";\n  }\n  return 0;\n}\n',
      done: t('Going down: start high, ask `>=`, and subtract.', 'نازلين: ابدأ من فوق، واسأل بـ `>=`، واطرح.'),
    },
    {
      id: 'how-many',
      kind: 'predict',
      title: t('How many rounds?', 'كام لفة؟'),
      body: t('This is the usual way C++ programmers write "5 times".', 'دي الطريقة المعتادة اللي مبرمجين C++ بيكتبوا بيها "5 مرات".'),
      code: main`
for (int i = 0; i < 5; i++) {
  std::cout << i;
}`,
      options: [
        { screen: '12345', why: t('It starts at 0.', 'بتبدأ من 0.') },
        { screen: '012345', why: t('`<` leaves 5 out.', '`<` بتستبعد الـ 5.') },
        { screen: '01234', why: t('Five rounds: 0, 1, 2, 3, 4. Start at 0 and use `<`, and the number you write **is** the number of rounds.', 'خمس لفات: 0 و1 و2 و3 و4. لو بدأت من 0 واستخدمت `<`، الرقم اللي كاتبه **هو** عدد اللفات.') },
      ],
      answer: 2,
    },
    {
      id: 'table',
      kind: 'code',
      mode: 'write',
      title: t('A times table', 'جدول الضرب'),
      body: t('Read a number and print its table from 1 to 10, like this:\n\n`7 x 1 = 7`\n`7 x 2 = 14`', 'اقرا رقم واطبع جدول ضربه من 1 لـ 10 بالشكل ده:\n\n`7 x 1 = 7`\n`7 x 2 = 14`'),
      start: main`
int n = 0;
std::cin >> n;
`,
      input: '7',
      solution: main`
int n = 0;
std::cin >> n;
for (int i = 1; i <= 10; i++) {
  std::cout << n << " x " << i << " = " << n * i << "\n";
}`,
      hints: [
        t('Write the line for `7 x 1` first. Then replace the 1 with `i`.', 'اكتب سطر `7 x 1` الأول. وبعدين بدّل الـ 1 بـ `i`.'),
        t('Spaces matter: `" x "` and `" = "`.', 'المسافات بتفرق: `" x "` و`" = "`.'),
      ],
      check: {
        cases: [
          { input: '7', output: '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70' },
          { input: '1', output: '1 x 1 = 1\n1 x 2 = 2\n1 x 3 = 3\n1 x 4 = 4\n1 x 5 = 5\n1 x 6 = 6\n1 x 7 = 7\n1 x 8 = 8\n1 x 9 = 9\n1 x 10 = 10' },
        ],
        uses: [{ code: 'for', say: t('Use a `for` loop.', 'استخدم `for`.') }],
      },
      done: t('Write one round by hand, then let `i` do the rest. That works for nearly every loop.', 'اكتب لفة واحدة بإيدك، وبعدين سيب الباقي على `i`. الطريقة دي بتنفع مع أي loop تقريبًا.'),
    },
    {
      id: 'steps',
      kind: 'predict',
      title: t('Bigger steps', 'خطوات أكبر'),
      body: t('The change does not have to be 1.', 'التغيير مش شرط يبقى 1.'),
      code: main`
for (int i = 1; i < 20; i *= 3) {
  std::cout << i << " ";
}`,
      options: [
        { screen: '1 4 7 10 13 16 19 ', why: t('That is adding 3. `*=` multiplies.', 'ده لو بنجمع 3. إنما `*=` بتضرب.') },
        { screen: '1 3 9 ', why: t('Next would be 27, and 27 < 20 is no.', 'اللي بعدها 27، و27 < 20 إجابتها لأ.') },
        { screen: '1 3 9 27 ', why: t('The question is asked before printing 27.', 'السؤال بيتسأل قبل ما 27 تتطبع.') },
      ],
      answer: 1,
    },
    {
      id: 'even-sum',
      kind: 'code',
      mode: 'write',
      title: t('Add only the even ones', 'اجمع الزوجي بس'),
      body: t('Read `n` and print the sum of all **even** numbers from 1 to `n`. For 10 that is 2 + 4 + 6 + 8 + 10 = `30`.', 'اقرا `n` واطبع مجموع كل الأرقام **الزوجية** من 1 لـ `n`. مع 10: ‏2 + 4 + 6 + 8 + 10 = `30`.'),
      start: main`
int n = 0;
std::cin >> n;
`,
      input: '10',
      solution: main`
int n = 0;
std::cin >> n;
int sum = 0;
for (int i = 2; i <= n; i += 2) {
  sum += i;
}
std::cout << sum;`,
      hints: [
        t('One way: go through every number and use `if (i % 2 == 0)`.', 'طريقة: عدّي على كل الأرقام واستخدم `if (i % 2 == 0)`.'),
        t('Another way: start at 2 and use `i += 2`.', 'طريقة تانية: ابدأ من 2 واستخدم `i += 2`.'),
      ],
      check: { cases: [{ input: '10', output: '30' }, { input: '11', output: '30' }, { input: '1', output: '0' }, { input: '100', output: '2550' }], uses: [{ code: ['for', 'while'], say: t('Use a loop.', 'استخدم loop.') }] },
      done: t('Both ways are right. The first is easier to change later, the second does half the work.', 'الطريقتين صح. الأولى أسهل تتعدل بعدين، والتانية بتعمل نص الشغل.'),
    },
    {
      id: 'scope',
      kind: 'code',
      mode: 'fix',
      title: t('Where did `i` go?', '`i` راحت فين؟'),
      body: t('A variable created in the `for` line dies with the loop. Make the last line work, so it prints `012 stopped at 3`.', 'المتغير اللي بيتعمل في سطر الـ `for` بيموت مع الـ loop. خلي آخر سطر يشتغل، ويطبع `012 stopped at 3`.'),
      start: main`
for (int i = 0; i < 3; i++) {
  std::cout << i;
}
std::cout << " stopped at " << i;`,
      solution: main`
int i = 0;
for (; i < 3; i++) {
  std::cout << i;
}
std::cout << " stopped at " << i;`,
      hints: [t('Create `i` before the loop.', 'اعمل `i` قبل الـ loop.'), t('Then the first piece can be `i = 0`, or empty.', 'وساعتها أول حتة ممكن تبقى `i = 0` أو فاضية.')],
      check: { cases: [{ output: '012 stopped at 3' }] },
      done: t('It stopped at 3, not 2: the value that made the question say no. Most of the time you want `i` to disappear, so keep `int i` inside.', 'وقفت عند 3 مش 2: القيمة اللي خلت الإجابة لأ. وفي الغالب إنت عايز `i` تختفي، فسيب `int i` جوه.'),
    },
    {
      id: 'letters',
      kind: 'watch',
      title: t('Walking through text', 'امشي على النص حرف حرف'),
      body: t('Letters in a string are numbered from **0**. `word[0]` is the first one and `word.size()` is how many there are. That is why loops start at 0 and use `<`.', 'حروف النص متنمرة من **0**. `word[0]` هو أول حرف، و`word.size()` عددهم. وعشان كده الـ loops بتبدأ من 0 وبتستخدم `<`.'),
      code: withString`
std::string word;
std::cin >> word;
for (std::size_t i = 0; i < word.size(); i++) {
  std::cout << i << ": " << word[i] << "\n";
}`,
      input: 'loop',
      after: t('`std::size_t` is a whole number that is never negative. `size()` returns that type, so we count with the same type.', '`std::size_t` رقم صحيح عمره ما يبقى سالب. و`size()` بترجع النوع ده، فبنعد بنفس النوع.'),
    },
    {
      id: 'count-letter',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: count a letter', 'تحدي: عِد حرف'),
      body: t('Read a word, then a letter. Print how many times the letter appears. `banana a` gives `3`.', 'اقرا كلمة وبعدها حرف. واطبع الحرف اتكرر كام مرة. `banana a` تطلع `3`.'),
      start: withString`
std::string word;
char letter = ' ';
std::cin >> word >> letter;
`,
      input: 'banana a',
      solution: withString`
std::string word;
char letter = ' ';
std::cin >> word >> letter;
int found = 0;
for (std::size_t i = 0; i < word.size(); i++) {
  if (word[i] == letter) {
    found++;
  }
}
std::cout << found;`,
      hints: [t('A counter that starts at 0, and an `if` inside the loop.', 'عداد بيبدأ من 0، و`if` جوه الـ loop.'), t('Compare `word[i] == letter`.', 'قارن `word[i] == letter`.')],
      check: { cases: [{ input: 'banana a', output: '3' }, { input: 'banana z', output: '0' }, { input: 'x x', output: '1' }, { input: 'aaaa a', output: '4' }], uses: [{ code: ['for', 'while'], say: t('Use a loop.', 'استخدم loop.') }] },
      done: t('A loop, a decision and an accumulator. Searching text is built from exactly this.', 'loop وقرار وaccumulator. والبحث في النصوص مبني على ده بالظبط.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`for (start; question; change)`', '`for (البداية; السؤال; التغيير)`'),
        t('`i = 0; i < n` runs exactly `n` times.', '`i = 0; i < n` بتلف `n` مرة بالظبط.'),
        t('Know the count? `for`. Waiting for something to happen? `while`.', 'عارف العدد؟ `for`. مستني حاجة تحصل؟ `while`.'),
        t('Letters in a string start at 0.', 'حروف النص بتبدأ من 0.'),
      ],
      next: t('Next: asking until the answer makes sense.', 'اللي جاي: تسأل لحد ما الإجابة تبقى منطقية.'),
    },
  ],
};
