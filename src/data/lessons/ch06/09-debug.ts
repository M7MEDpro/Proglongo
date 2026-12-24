import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

const SUM = cpp`#include <iostream>

int sumTo(int n) {
  int sum = 0;
  for (int i = 1; i < n; i++) {
    sum += i;
  }
  return sum;
}

int main() {
  std::cout << sumTo(4) << "\n";
  return 0;
}
`;

export const debugging: Lesson = {
  id: 'c6-debug',
  title: t('Using a debugger', 'إزاي تستخدم debugger'),
  shortTitle: 'Debugging',
  goal: t('Stop guessing. Freeze the program and look inside.', 'بطّل تخمين. جمّد البرنامج وبص جواه.'),
  xp: 60,
  steps: [
    {
      id: 'method',
      kind: 'idea',
      title: t('Be a detective', 'خليك محقق'),
      body: p(
        [
          'The program runs, but the answer is wrong. Most beginners change something, run it, and hope. A detective works differently:',
          '- **Repeat it.** Find an input that goes wrong every time, the smaller the better.\n- **Expect.** Say out loud what every variable should be.\n- **Look.** Go line by line and find the **first** place where reality is different.\n- **Fix one thing**, then try again.',
          'The bug is always at the first difference. Everything after it is only a consequence.',
        ],
        [
          'البرنامج شغال، بس الإجابة غلط. أغلب المبتدئين يغيّروا حاجة ويشغّلوا ويدعوا. المحقق بيشتغل غير كده:',
          '- **كررها.** لاقي input بيغلط كل مرة، وكل ما كان أصغر كان أحسن.\n- **توقّع.** قول بصوت عالي كل متغير المفروض يبقى كام.\n- **بص.** امشي سطر سطر، ولاقي **أول** مكان الواقع فيه مختلف.\n- **صلّح حاجة واحدة**، وجرّب تاني.',
          'الـ bug دايمًا عند أول اختلاف. وكل اللي بعده مجرد نتيجة.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('You already have a debugger', 'إنت معاك debugger أصلًا'),
      body: t('`sumTo(4)` should be 1 + 2 + 3 + 4 = 10. It says 6. Step through it. Before each click, say what `i` and `sum` will be. Where does it surprise you?', '`sumTo(4)` المفروض 1 + 2 + 3 + 4 = 10. بس بتقول 6. امشي فيها خطوة خطوة، وقبل كل دوسة قول `i` و`sum` هيبقوا كام. هتتفاجئ فين؟'),
      code: SUM,
      after: t('When `i` becomes 4, the loop is already over. The 4 is never added. The Step button of this site is a small debugger.', 'لما `i` بقت 4 كانت الـ loop خلصت. الـ 4 ما اتجمعتش أصلًا. وزرار الخطوات في الموقع ده debugger صغير.'),
    },
    {
      id: 'fix',
      kind: 'code',
      mode: 'fix',
      title: t('One character', 'حرف واحد'),
      body: t('You found the first difference. Fix it, so the screen shows `10`.', 'إنت لقيت أول اختلاف. صلّحه عشان الشاشة تطلع `10`.'),
      start: SUM,
      solution: SUM.replace('i < n', 'i <= n'),
      hints: [t('The last number has to count too: `<=`.', 'آخر رقم لازم يتحسب كمان: `<=`.')],
      check: { cases: [{ output: '10' }], calls: [{ code: 'std::cout << sumTo(1) << " " << sumTo(100);', prints: '1 5050' }] },
      done: t('You did not guess. You **saw** it.', 'إنت ماخمنتش. إنت **شفتها**.'),
    },
    {
      id: 'words',
      kind: 'anatomy',
      stacked: true,
      title: t('The buttons of every debugger', 'زراير أي debugger'),
      body: t('VS Code, Visual Studio, CLion: the names are the same everywhere. The keys here are for VS Code.', 'VS Code أو Visual Studio أو CLion: الأسماء واحدة في كل حتة. والزراير هنا بتاعة VS Code.'),
      parts: [
        { code: 'Breakpoint   F9', name: t('Stop here', 'اقف هنا'), says: t('A red dot next to a line. The program runs at full speed and freezes just **before** that line.', 'نقطة حمرا جنب السطر. البرنامج بيجري بأقصى سرعة، ويتجمد **قبل** السطر ده بالظبط.') },
        { code: 'Continue     F5', name: t('Go on', 'كمّل'), says: t('Starts the program, or runs on to the next breakpoint.', 'بيبدأ البرنامج، أو بيكمّل لحد الـ breakpoint اللي بعده.') },
        { code: 'Step Over    F10', name: t('One line', 'سطر واحد'), says: t('Runs the whole line, including the functions it calls, and stops at the next one.', 'بينفذ السطر كله، بالدوال اللي بيناديها، ويقف عند اللي بعده.') },
        { code: 'Step Into    F11', name: t('Go inside', 'ادخل جوه'), says: t('If the line calls a function, jump into it. For when you suspect that function.', 'لو السطر بينادي دالة، ينط جواها. لما تبقى شاكك في الدالة دي.') },
        { code: 'Step Out     Shift+F11', name: t('Back out', 'اطلع بره'), says: t('Finish this function and stop where it was called.', 'خلّص الدالة دي واقف في المكان اللي ناداها.') },
      ],
    },
    {
      id: 'gdb',
      kind: 'terminal',
      title: t('Freeze a real program', 'جمّد برنامج بجد'),
      body: t('`gdb` is the debugger that comes with `g++`. VS Code uses it behind the scenes. Try it once by hand, and the buttons will never be magic again.', '`gdb` هو الـ debugger اللي بييجي مع `g++`، وVS Code بيستخدمه من ورا الستارة. جربه مرة بإيدك، والزراير مش هتبقى سحر تاني.'),
      files: { 'main.cpp': SUM },
      commands: [
        { ask: t('Build `app` with `-g`, so the debugger knows the names and lines', 'ابني `app` بـ `-g`، عشان الـ debugger يعرف الأسماء والسطور'), run: 'g++ -g main.cpp -o app', also: 'g\\+\\+ (?:main\\.cpp -g -o app|-g -o app main\\.cpp|main\\.cpp -o app -g)', prints: '', says: t('Without `-g`, the program has forgotten your variable names.', 'من غير `-g` البرنامج بيبقى نسي أسماء متغيراتك.') },
        { ask: t('Open it in the debugger: `gdb ./app`', 'افتحه في الـ debugger: `gdb ./app`'), run: 'gdb ./app', also: 'gdb app', prints: 'Reading symbols from ./app...', says: t('The start of the line changed to `(gdb)`. It is waiting, nothing runs yet.', 'أول السطر بقى `(gdb)`. هو مستنيك، ومفيش حاجة بتجري لسه.') },
        { gdb: true, ask: t('Set a breakpoint at the function: `break sumTo`', 'حط breakpoint عند الدالة: `break sumTo`'), run: 'break sumTo', also: 'b sumTo', prints: 'Breakpoint 1 at 0x1151: file main.cpp, line 4.', says: t('This is the red dot. `b sumTo` works too.', 'دي النقطة الحمرا. و`b sumTo` تنفع كمان.') },
        { gdb: true, ask: t('Start the program: `run`', 'ابدأ البرنامج: `run`'), run: 'run', also: 'r', prints: 'Starting program: ./app\n\nBreakpoint 1, sumTo (n=4) at main.cpp:4\n4\t  int sum = 0;', says: t('Frozen, just before line 4. You can already see `n=4`.', 'اتجمد قبل سطر 4 بالظبط. وباين من دلوقتي إن `n=4`.') },
        { gdb: true, ask: t('Run one line: `next`', 'نفّذ سطر: `next`'), run: 'next', also: 'n', prints: '5\t  for (int i = 1; i < n; i++) {', says: t('It shows the line that comes **next**, not the one it just did.', 'بيوريك السطر **اللي جاي**، مش اللي لسه عامله.') },
        { gdb: true, ask: t('One more line', 'سطر كمان'), run: 'next', also: 'n', prints: '6\t    sum += i;', says: t('Now we are inside the loop.', 'دلوقتي إحنا جوه الـ loop.') },
        { gdb: true, ask: t('What is in `i`? `print i`', '`i` فيها كام؟ `print i`'), run: 'print i', also: 'p i', prints: '$1 = 1', says: t('Look into any box you like, even calculate: `print i * 10`.', 'بص في أي صندوق تحبه، وممكن كمان تحسب: `print i * 10`.') },
        { gdb: true, ask: t('Let it finish: `continue`', 'سيبه يخلّص: `continue`'), run: 'continue', also: 'c', prints: 'Continuing.\n6\n[Inferior 1 (process 1) exited normally]', says: t('There is the wrong 6. `quit` leaves the debugger.', 'أهي الـ 6 الغلط. و`quit` بتخرّجك من الـ debugger.') },
      ],
      done: t('break, run, next, print, continue. Five words, and every debugger is built around them.', 'break وrun وnext وprint وcontinue. خمس كلمات، وأي debugger مبني عليهم.'),
    },
    {
      id: 'suspects',
      kind: 'code',
      mode: 'fix',
      title: t('Two functions, one suspect', 'دالتين، ومتهم واحد'),
      body: t('The average of 4, 8 and 9 should be `7`. Use Step to find out which function returns the first wrong value, and fix only that one.', 'متوسط 4 و8 و9 المفروض `7`. استخدم الخطوات عشان تعرف أنهي دالة بترجّع أول قيمة غلط، وصلّحها هي بس.'),
      start: program(cpp`int sum(const std::vector<int>& v) {
  int total = 0;
  for (int x : v) {
    total = x;
  }
  return total;
}

double average(const std::vector<int>& v) {
  return sum(v) / static_cast<double>(v.size());
}`, cpp`std::cout << average({4, 8, 9});`, 'vector'),
      solution: program(cpp`int sum(const std::vector<int>& v) {
  int total = 0;
  for (int x : v) {
    total += x;
  }
  return total;
}

double average(const std::vector<int>& v) {
  return sum(v) / static_cast<double>(v.size());
}`, cpp`std::cout << average({4, 8, 9});`, 'vector'),
      hints: [t('Watch `total` in the second round. Should it be 8 or 12?', 'بص على `total` في اللفة التانية. المفروض تبقى 8 ولا 12؟'), t('`=` replaces, `+=` adds.', '`=` بتبدّل، و`+=` بتزوّد.')],
      check: { cases: [{ output: '7' }], calls: [{ code: 'std::cout << average({1, 2}) << " " << sum({5, 5, 5});', prints: '1.5 15' }] },
      done: t('The screen showed 3, but `average` was innocent. It got a wrong number from `sum`.', 'الشاشة طلعت 3، بس `average` كانت بريئة. وصلها رقم غلط من `sum`.'),
    },
    {
      id: 'print',
      kind: 'idea',
      title: t('The quick way: ask the program', 'الطريقة السريعة: اسأل البرنامج'),
      body: p(
        [
          'Sometimes one extra line is faster than a debugger. Print the values you are not sure about, with a name in front, so you know what you are looking at.',
          'Use `std::cerr` for these messages. It is a second output, made for problems. It appears at once, even if the program crashes right after, and it does not mix with the real answer.',
          'Take the lines out again when you are done.',
        ],
        [
          'ساعات سطر واحد زيادة أسرع من الـ debugger. اطبع القيم اللي مش متأكد منها، وقبلها اسمها عشان تعرف إنت بتبص على إيه.',
          'استخدم `std::cerr` للرسايل دي. ده مخرج تاني معمول للمشاكل. بيظهر في ساعته حتى لو البرنامج وقع بعدها، ومابيختلطش بالإجابة الحقيقية.',
          'ولما تخلّص شيل السطور دي تاني.',
        ],
      ),
    },
    {
      id: 'half',
      kind: 'code',
      mode: 'fix',
      title: t('Cut the problem in half', 'اقسم المشكلة نصين'),
      body: t('This program counts the words in a sentence. `one two three` gives 2. Is the mistake in the beginning, the middle or the end of the text? Try small sentences: `one`, then `one two`. The box below has the sentence.', 'البرنامج ده بيعد الكلمات في جملة. مع `one two three` بيقول 2. الغلطة في أول النص ولا نصه ولا آخره؟ جرّب جمل صغيرة: `one` وبعدها `one two`. الجملة في الصندوق اللي تحت.'),
      start: mainWith('string')`
std::string text;
std::getline(std::cin, text);
int words = 0;
for (char c : text) {
  if (c == ' ') {
    words++;
  }
}
std::cout << words;`,
      input: 'one two three',
      solution: mainWith('string')`
std::string text;
std::getline(std::cin, text);
int words = 0;
bool inWord = false;
for (char c : text) {
  if (c == ' ') {
    inWord = false;
  } else if (!inWord) {
    inWord = true;
    words++;
  }
}
std::cout << words;`,
      hints: [
        t('`one` gives 0. The code counts spaces, not words.', '`one` بتدي 0. الكود بيعد المسافات، مش الكلمات.'),
        t('"One more than the spaces" works for normal sentences. But try an empty sentence, or two spaces in a row.', '"المسافات زائد واحد" تنفع مع الجمل العادية. بس جرّب جملة فاضية، أو مسافتين ورا بعض.'),
        t('Count when a word **starts**: this character is not a space, and before it there was none or a space. A `bool inWord` remembers that.', 'عد لما كلمة **تبدأ**: الحرف ده مش مسافة، وقبله مسافة أو مفيش. و`bool inWord` بيفتكرلك ده.'),
      ],
      check: { cases: [{ input: 'one two three', output: '3' }, { input: 'one', output: '1' }, { input: 'a  b', output: '2' }, { input: ' ', output: '0' }] },
      done: t('The smallest input that still goes wrong tells you the most. `one` said it all.', 'أصغر input لسه بيغلط هو اللي بيقولك أكتر. `one` قالت كل حاجة.'),
    },
    {
      id: 'stuck',
      kind: 'idea',
      title: t('When nothing helps', 'لما مفيش حاجة تنفع'),
      body: p(
        [
          '- **Explain it to a duck.** Really: tell a rubber duck, a friend or the wall what every line does. Halfway through you will hear yourself say something that is not true. This is called **rubber duck debugging**.\n- **Make it smaller.** Delete code until the bug disappears. The last thing you deleted knows something.\n- **Check what you are sure of.** The bug hides in the line you never looked at, because "that one is certainly right".\n- **Take a walk.** An astonishing number of bugs are solved away from the desk.',
        ],
        [
          '- **اشرحها لبطة.** بجد: احكي لبطة لعبة أو لصاحبك أو للحيطة كل سطر بيعمل إيه. في النص هتسمع نفسك بتقول حاجة مش صح. دي اسمها **rubber duck debugging**.\n- **صغّرها.** امسح كود لحد ما الـ bug تختفي. وآخر حاجة مسحتها عارفة السر.\n- **راجع اللي إنت متأكد منه.** الـ bug بتستخبى في السطر اللي ماراجعتوش لأن "ده أكيد صح".\n- **اتمشى شوية.** عدد مش طبيعي من الـ bugs بيتحل بعيد عن المكتب.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Repeat, expect, look, fix **one** thing.', 'كرر، وتوقّع، وبص، وصلّح حاجة **واحدة**.'),
        t('A breakpoint freezes the program. Step Over does one line, Step Into goes inside.', 'الـ breakpoint بيجمّد البرنامج. وStep Over بتنفذ سطر، وStep Into بتدخل جوه.'),
        t('Build with `-g` before debugging.', 'ابني بـ `-g` قبل ما تعمل debug.'),
        t('The bug is where reality **first** differs from what you expect.', 'الـ bug عند **أول** اختلاف بين الواقع واللي متوقعه.'),
      ],
      next: t('Next: programs that check themselves.', 'اللي جاي: برامج بتراجع نفسها.'),
    },
  ],
};
