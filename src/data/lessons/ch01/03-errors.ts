import type { Lesson } from '../types.ts';
import { cpp, main, p, t } from '../write.ts';

export const errors: Lesson = {
  id: 'c1-errors',
  title: t('Errors are clues', 'الـ errors أدلة مش عقاب'),
  shortTitle: 'Reading errors',
  goal: t('Read an error message calmly and fix the most common beginner mistakes.', 'اقرا رسالة الـ error بهدوء وصلّح أشهر غلطات البداية.'),
  xp: 45,
  steps: [
    {
      id: 'compiler',
      kind: 'idea',
      title: t('Someone checks your code first', 'فيه حد بيراجع وراك'),
      body: p(
        [
          'The computer does not understand C++. A program called the **compiler** reads your whole file and translates it into something the computer can run.',
          'If any sentence breaks the rules, it stops and tells you. **Nothing runs until every rule is respected.** That is called a **compile error**.',
          'Every programmer sees these every day, including people with 20 years of experience. The skill is not avoiding them. It is reading them.',
        ],
        [
          'الكمبيوتر مش بيفهم C++. فيه برنامج اسمه **compiler** بيقرا ملفك كله ويترجمه لحاجة الكمبيوتر يعرف يشغّلها.',
          'لو فيه جملة مخالفة للقواعد، بيقف ويقولك. **ومفيش أي حاجة بتشتغل لحد ما كل القواعد تتظبط.** ده اسمه **compile error**.',
          'كل المبرمجين بيشوفوا الرسايل دي كل يوم، حتى اللي بقالهم 20 سنة. الشطارة مش إنك ماتغلطش، الشطارة إنك تعرف تقراها.',
        ],
      ),
    },
    {
      id: 'nothing-runs',
      kind: 'predict',
      title: t('Half a program?', 'نص برنامج؟'),
      body: t('The first print is perfect. The second is missing its `;`. What appears?', 'أول طباعة سليمة تمامًا، والتانية ناقصها `;`. إيه اللي هيظهر؟'),
      code: cpp`#include <iostream>

int main() {
  std::cout << "One";
  std::cout << "Two"
  return 0;
}
`,
      options: [
        { screen: 'One', why: t('That would mean the program started. It never did.', 'كده معناه إن البرنامج بدأ، وهو مابدأش أصلًا.') },
        { label: t('Nothing. Only an error.', 'ولا حاجة. error بس.'), why: t('The compiler reads the whole file before anything runs, so one mistake at the bottom stops the first line too.', 'الـ compiler بيقرا الملف كله قبل ما أي حاجة تشتغل، فغلطة واحدة تحت بتوقف حتى أول سطر.') },
        { screen: 'OneTwo', why: t('C++ never guesses a missing `;` for you.', 'C++ عمرها ما بتخمّن الـ `;` الناقصة مكانك.') },
      ],
      answer: 1,
    },
    {
      id: 'message',
      kind: 'anatomy',
      title: t('What a real message looks like', 'شكل الرسالة الحقيقية'),
      body: t('This is what `g++`, a famous C++ compiler, says about that program. It looks scary until you split it.', 'ده اللي `g++`، وهو compiler مشهور، بيقوله على البرنامج ده. شكلها يخوّف لحد ما تقسمها.'),
      parts: [
        { code: 'main.cpp:', name: t('Which file', 'أنهي ملف'), says: t('Useful later, when a program has many files.', 'هتفيدك بعدين لما البرنامج يبقى فيه ملفات كتير.') },
        { code: '5:', name: t('Which line', 'أنهي سطر'), says: t('The most useful part. Go straight to this line. If it looks fine, check the line above it.', 'أهم حتة. روح على السطر ده على طول. لو شكله سليم، بص على السطر اللي فوقه.') },
        { code: '21: ', name: t('Which column', 'أنهي حرف في السطر'), says: t('How far along the line the compiler noticed the problem.', 'الـ compiler لاحظ المشكلة عند الحرف الكام في السطر.') },
        { code: 'error: ', name: t('How serious', 'الموضوع كبير قد إيه'), says: t('An `error` stops everything. A `warning` lets the program run, but says something looks suspicious. Read both.', 'الـ `error` بيوقف كل حاجة. الـ `warning` بيسيب البرنامج يشتغل بس بيقولك فيه حاجة مريبة. اقرا الاتنين.') },
        { code: "expected ';' before 'return'", name: t('What happened', 'إيه اللي حصل'), says: t('It was waiting for a `;` and found `return` instead. The compiler describes what confused it, which is not always the exact mistake.', 'كان مستني `;` فلقى `return`. الـ compiler بيوصف الحاجة اللي لخبطته، ودي مش دايمًا الغلطة نفسها.') },
      ],
    },
    {
      id: 'fix-semicolon',
      kind: 'code',
      mode: 'fix',
      title: t('Case 1: the missing full stop', 'قضية 1: النقطة الناقصة'),
      body: t('Press Run, read the message, then fix the program. On this site messages come with a reason and a suggestion.', 'دوس شغّل، اقرا الرسالة، وصلح البرنامج. الرسايل في الموقع هنا بتيجي معاها السبب واقتراح للحل.'),
      start: cpp`#include <iostream>

int main() {
  std::cout << "One\n";
  std::cout << "Two\n"
  return 0;
}
`,
      solution: main`
std::cout << "One\n";
std::cout << "Two\n";`,
      hints: [t('Look at the end of line 5.', 'بص على آخر سطر 5.')],
      check: { cases: [{ output: 'One\nTwo' }] },
      done: t('Read, go to the line, fix, run again. That is debugging.', 'اقرا، روح للسطر، صلّح، شغّل تاني. هو ده الـ debugging.'),
    },
    {
      id: 'fix-names',
      kind: 'code',
      mode: 'fix',
      title: t('Case 2: words C++ does not know', 'قضية 2: كلام C++ ما تعرفوش'),
      body: t('Any word without quotes must be something C++ knows. Capital letters matter: `Cout` and `cout` are strangers. Find both mistakes.', 'أي كلمة من غير علامات تنصيص لازم تبقى حاجة C++ عارفاها. والحروف الكبيرة بتفرق: `Cout` و`cout` مايعرفوش بعض. فيه غلطتين هنا، طلعهم.'),
      start: main`
std::Cout << "Loading\n";
std::cout << Done;`,
      solution: main`
std::cout << "Loading\n";
std::cout << "Done";`,
      hints: [
        t('C++ words in this course are written in small letters.', 'كلمات C++ في الكورس ده كلها حروف صغيرة.'),
        t('`Done` is meant to be text.', '`Done` المفروض تبقى نص.'),
      ],
      check: { cases: [{ output: 'Loading\nDone' }] },
      done: t('Fixing one error often reveals the next. That is progress, not bad luck.', 'لما تصلح error غالبًا يظهر اللي بعده. ده تقدم مش سوء حظ.'),
    },
    {
      id: 'fix-pairs',
      kind: 'code',
      mode: 'fix',
      title: t('Case 3: things that come in pairs', 'قضية 3: حاجات بتيجي أزواج'),
      body: t('`" "`, `( )` and `{ }` always open and close. When a pair is broken, the reported line can be far from the real gap.', '`" "` و`( )` و`{ }` دايمًا بيفتحوا ويقفلوا. لما واحد منهم ينقص، ممكن السطر اللي في الرسالة يبقى بعيد عن مكان الغلطة.'),
      start: cpp`#include <iostream>

int main() {
  std::cout << "Total: ;
  std::cout << (2 + 3 * 4;
  return 0;
`,
      solution: main`
std::cout << "Total: ";
std::cout << (2 + 3) * 4;`,
      hints: [
        t('Three pairs are broken: one `"`, one `)` and one `}`.', 'فيه تلات أزواج ناقصين: `"` واحدة و`)` واحدة و`}` واحدة.'),
        t('The answer should be 20, so the bracket closes after the 3.', 'الناتج المفروض 20، يعني القوس بيقفل بعد الـ 3.'),
      ],
      check: { cases: [{ output: 'Total: 20' }] },
      done: t('Tip: type both halves of a pair first, then fill in the middle.', 'نصيحة: اكتب الفتحة والقفلة مع بعض الأول، وبعدين املا اللي بينهم.'),
    },
    {
      id: 'fix-arrows',
      kind: 'code',
      mode: 'fix',
      title: t('Case 4: arrows and glue', 'قضية 4: الأسهم واللزق'),
      body: t('One line has its arrows backwards. The other forgot one completely.', 'سطر الأسهم فيه معكوسة، والسطر التاني ناسي سهم خالص.'),
      start: main`
std::cout >> "Level ";
std::cout << 7 " unlocked";`,
      solution: main`
std::cout << "Level ";
std::cout << 7 << " unlocked";`,
      hints: [t('Everything flows into `cout`, and every piece has its own `<<`.', 'كله داخل على `cout`، وكل حتة ليها `<<` بتاعتها.')],
      check: { cases: [{ output: 'Level 7 unlocked' }] },
      done: t('You can now fix what trips up almost every beginner.', 'إنت كده بتصلح الحاجات اللي بتوقّع أي حد في البداية.'),
    },
    {
      id: 'logic',
      kind: 'code',
      mode: 'fix',
      title: t('Case 5: no error, wrong answer', 'قضية 5: مفيش error بس الناتج غلط'),
      body: p(
        ['The compiler checks grammar, not sense. This program runs happily and prints nonsense. That is a **logic error**, and only you can spot it.', 'Two tickets cost 50 each, plus 10 for parking. It should print `Total: 110`.'],
        ['الـ compiler بيراجع القواعد، مش المعنى. البرنامج ده بيشتغل وهو مبسوط ويطبع كلام غلط. ده اسمه **logic error**، ومحدش هيمسكه غيرك.', 'تذكرتين الواحدة بـ 50، وركنة بـ 10. المفروض يطبع `Total: 110`.'],
      ),
      start: main`std::cout << "Total: " << 2 * (50 + 10);`,
      solution: main`std::cout << "Total: " << 2 * 50 + 10;`,
      hints: [t('Parking is paid once, but the brackets make it count twice.', 'الركنة بتتدفع مرة واحدة، بس القوس مخليها تتحسب مرتين.')],
      check: { cases: [{ output: 'Total: 110' }], uses: [{ code: '*', say: t('Keep the calculation, do not type 110 yourself.', 'سيب العملية الحسابية، ماتكتبش 110 بإيدك.') }] },
      done: t('Always ask: is this the answer I expected? Work out one example by hand and compare.', 'اسأل نفسك دايمًا: هو ده الناتج اللي كنت مستنيه؟ احسب مثال بإيدك وقارن.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Compile error: grammar is broken, so nothing runs.', 'الـ compile error: القواعد مكسورة، فمفيش حاجة بتشتغل.'),
        t('Go to the line number first, then look one line up.', 'روح لرقم السطر الأول، وبعدين بص على السطر اللي فوقه.'),
        t('Fix the first error, run again, repeat.', 'صلّح أول error، شغّل تاني، وكرر.'),
        t('Logic error: it runs, but the answer is wrong. Compare it with one you worked out by hand.', 'الـ logic error: بيشتغل بس الناتج غلط. قارنه بناتج إنت حاسبه بإيدك.'),
      ],
      next: t('Next: making the program remember things.', 'اللي جاي: تخلي البرنامج يفتكر.'),
    },
  ],
};
