import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const GREET = cpp`#include <iostream>

int main(int argc, char* argv[]) {
  std::cout << argc << " words\n";
  for (int i = 1; i < argc; i++) {
    std::cout << i << ": " << argv[i] << "\n";
  }
}
`;
const ADD = cpp`#include <iostream>
#include <string>
#include <vector>

int main(int argc, char* argv[]) {
  std::vector<std::string> args(argv + 1, argv + argc);
  if (args.empty()) {
    std::cerr << "usage: add <number>...\n";
    return 1;
  }
  int sum = 0;
  for (const std::string& a : args) sum += std::stoi(a);
  std::cout << sum << "\n";
}
`;

export const commandLine: Lesson = {
  id: 'c13-args',
  title: t('Words after the name', 'كلام بعد الاسم'),
  shortTitle: 'Command-line arguments',
  goal: t('Write tools that take their orders from the command line, like `git` and `g++`.', 'اكتب أدوات بتاخد أوامرها من الـ command line، زي `git` و`g++`.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('g++ does not ask you anything', 'g++ مابيسألكش'),
      body: p(
        [
          '`g++ main.cpp -o hello` never asks "which file, please?". You tell it at the start, on the same line. These words are called **command-line arguments**.',
          'Your program can get them too, through the other form of `main`:',
          '`int main(int argc, char* argv[])`',
          '`argc` is how many there are (argument **c**ount), `argv` the words themselves (argument **v**alues). And `argv[0]` is always the program itself, so your words begin at 1.',
        ],
        [
          '`g++ main.cpp -o hello` عمره ما بيسألك "أنهي ملف لو سمحت؟". إنت بتقوله من الأول، في نفس السطر. والكلمات دي اسمها **command-line arguments**.',
          'وبرنامجك يقدر ياخدها برضه، بالشكل التاني من `main`:',
          '`int main(int argc, char* argv[])`',
          '`argc` عددهم كام (argument **c**ount)، و`argv` الكلمات نفسها (argument **v**alues). و`argv[0]` دايمًا البرنامج نفسه، فكلامك بيبدأ من 1.',
        ],
      ),
    },
    {
      id: 'try',
      kind: 'terminal',
      title: t('Say something to it', 'قوله حاجة'),
      body: t('The program prints whatever it was given.', 'البرنامج بيطبع اللي وصله.'),
      files: { 'main.cpp': GREET },
      commands: [
        { ask: t('Build it as `say`', 'ابنيه باسم `say`'), run: 'g++ main.cpp -o say', also: 'g\\+\\+ -o say main\\.cpp', prints: '', says: t('Ready.', 'جاهز.') },
        { ask: t('Run it without anything', 'شغّله من غير حاجة'), run: './say', prints: '1 words', says: t('1, not 0: the program name counts.', '1 مش 0: اسم البرنامج بيتحسب.') },
        { ask: t('Run it with the words `good` and `morning`', 'شغّله بالكلمتين `good` و`morning`'), run: './say good morning', prints: '3 words\n1: good\n2: morning', says: t('Spaces separate the words.', 'المسافات بتفصل الكلمات.') },
        { ask: t('Now with quotes: `./say "good morning"`', 'ودلوقتي بعلامات تنصيص: `./say "good morning"`'), run: './say "good morning"', also: "\\./say 'good morning'", prints: '2 words\n1: good morning', says: t('Quotes keep it together as one word. That is how file names with spaces are passed on.', 'علامات التنصيص بتخليهم كلمة واحدة. وكده بتتبعت أسماء الملفات اللي فيها مسافات.') },
      ],
      done: t('The terminal does the splitting, your program only gets the finished words.', 'الـ terminal هو اللي بيقسّم، وبرنامجك بياخد الكلمات جاهزة.'),
    },
    {
      id: 'vector',
      kind: 'watch',
      title: t('First of all: into a vector', 'أول حاجة: في vector'),
      body: t('`char*` and plain arrays are old C. One line, and you have the comfortable types again. (Here on the site the program is started without words.)', '`char*` والـ arrays دي C قديمة. سطر واحد وترجع للأنواع المريحة. (هنا في الموقع البرنامج بيبدأ من غير كلمات.)'),
      code: cpp`#include <iostream>
#include <string>
#include <vector>

int main(int argc, char* argv[]) {
  std::vector<std::string> args(argv + 1, argv + argc);

  std::cout << argc << " " << args.size();
}
`,
      after: t('Two pointers as a range: from the second word to behind the last one. Everything else then works with `args`.', 'اتنين pointers كـ range: من تاني كلمة لحد بعد الأخيرة. وباقي البرنامج يشتغل بـ `args`.'),
    },
    {
      id: 'exit',
      kind: 'terminal',
      title: t('The number at the end', 'الرقم اللي في الآخر'),
      body: t('What `main` returns is not lost: the terminal remembers it. **0 means all good**, anything else means trouble.', 'اللي `main` بترجّعه مش بيضيع: الـ terminal بيفتكره. **0 يعني كله تمام**، وأي حاجة تانية يعني فيه مشكلة.'),
      files: { 'main.cpp': ADD },
      commands: [
        { ask: t('Build it as `add`', 'ابنيه باسم `add`'), run: 'g++ main.cpp -o add', also: 'g\\+\\+ -o add main\\.cpp', prints: '', says: t('A tiny calculator.', 'آلة حاسبة صغيرة.') },
        { ask: t('Add 2, 3 and 10', 'اجمع 2 و3 و10'), run: './add 2 3 10', prints: '15', says: t('Text comes in, `std::stoi` makes numbers of it.', 'اللي بيدخل نص، و`std::stoi` بتعمله أرقام.') },
        { ask: t('Ask for the last result code: `echo $?`', 'اسأل عن كود آخر برنامج: `echo $?`'), run: 'echo $?', prints: '0', says: t('0: all good.', '0: كله تمام.') },
        { ask: t('Run it without numbers', 'شغّله من غير أرقام'), run: './add', prints: 'usage: add <number>...', says: t('A good tool explains itself when it is used wrongly.', 'الأداة المحترمة بتشرح نفسها لما تتستخدم غلط.') },
        { ask: t('And now the code again', 'ودلوقتي الكود تاني'), run: 'echo $?', prints: '1', says: t('1: trouble. Scripts and build tools look at exactly this number.', '1: فيه مشكلة. الـ scripts وأدوات الـ build بتبص على الرقم ده بالظبط.') },
        { ask: t('Two in a row, the second only if the first works: `./add 1 && ./add 2`', 'اتنين ورا بعض، والتاني بس لو الأول نجح: `./add 1 && ./add 2`'), run: './add 1 && ./add 2', prints: '1\n2', says: t('`&&` reads the exit code. Now you know how `cmake … && ./app` works.', '`&&` بتقرا الـ exit code. ودلوقتي عرفت `cmake … && ./app` بتشتغل إزاي.') },
      ],
      done: t('In Windows PowerShell the code is in `$LASTEXITCODE`.', 'في PowerShell على Windows الكود موجود في `$LASTEXITCODE`.'),
    },
    {
      id: 'split',
      kind: 'idea',
      title: t('Keep main tiny', 'خلي main صغيرة'),
      body: p(
        [
          'A `main` with arguments is hard to try out: every time you need a terminal. So professionals do it like this: `main` only turns the words into a vector and calls **another** function that does the work.',
          '`int main(int argc, char* argv[]) {`\n`  return run({argv + 1, argv + argc});`\n`}`',
          'And `run(args)` you can call as often as you like, with any words, in a test too.',
        ],
        [
          'الـ `main` اللي بـ arguments صعب تجرّبها: كل مرة محتاج terminal. فالمحترفين بيعملوا كده: `main` بس بتحوّل الكلمات لـ vector وتنادي دالة **تانية** هي اللي بتشتغل.',
          '`int main(int argc, char* argv[]) {`\n`  return run({argv + 1, argv + argc});`\n`}`',
          'و`run(args)` تقدر تناديها قد ما تحب، بأي كلمات، وفي test كمان.',
        ],
      ),
    },
    {
      id: 'calc',
      kind: 'code',
      mode: 'write',
      title: t('A calculator tool', 'أداة آلة حاسبة'),
      body: t('Write `run(args)` for `calc 6 x 7`: exactly 3 words, the operator is `+`, `-` or `x`. Print the result and return 0. Anything else: print `usage: calc a +|-|x b` and return 1. Expected below.', 'اكتب `run(args)` لـ `calc 6 x 7`: ‏3 كلمات بالظبط، والعملية `+` أو `-` أو `x`. اطبع الناتج ورجّع 0. وأي حاجة تانية: اطبع `usage: calc a +|-|x b` ورجّع 1.'),
      start: program(cpp`int run(const std::vector<std::string>& args) {
  return 0;
}`, cpp`std::cout << run({"6", "x", "7"}) << "\n";
std::cout << run({"6"}) << "\n";`, 'string', 'vector'),
      solution: program(cpp`int run(const std::vector<std::string>& args) {
  if (args.size() == 3) {
    int a = std::stoi(args[0]);
    int b = std::stoi(args[2]);
    const std::string& op = args[1];
    if (op == "+") { std::cout << a + b << "\n"; return 0; }
    if (op == "-") { std::cout << a - b << "\n"; return 0; }
    if (op == "x") { std::cout << a * b << "\n"; return 0; }
  }
  std::cout << "usage: calc a +|-|x b\n";
  return 1;
}`, cpp`std::cout << run({"6", "x", "7"}) << "\n";
std::cout << run({"6"}) << "\n";`, 'string', 'vector'),
      hints: [t('First ask `args.size() == 3`, before you touch `args[2]`.', 'الأول اسأل `args.size() == 3` قبل ما تلمس `args[2]`.'), t('Every good case returns 0. Whatever gets to the end is wrong usage.', 'كل حالة صح بترجّع 0. وأي حاجة توصل للآخر يبقى استخدام غلط.')],
      check: { cases: [{ output: '42\n0\nusage: calc a +|-|x b\n1' }], calls: [{ code: 'std::cout << run({"1", "-", "5"}) << run({"2", "+", "2"}) << run({"2", "?", "2"}) << run({});', prints: '-4\n04\n0usage: calc a +|-|x b\n1usage: calc a +|-|x b\n1' }] },
      done: t('In the terminal you would write `*` in quotes, because there it means "all files". Hence the `x`.', 'في الـ terminal كنت هتكتب `*` بين علامات تنصيص، لأنها هناك معناها "كل الملفات". وعشان كده `x`.'),
    },
    {
      id: 'flags',
      kind: 'code',
      mode: 'build',
      title: t('Options with dashes', 'اختيارات بشرطة'),
      body: t('Write `parse(args)` for a tool like `print notes.txt -n 5 --quiet`:\n\n- `-n` is followed by a number (`count`)\n- `--quiet` sets `quiet`\n- everything else is a file\n- `-n` without a number → `std::runtime_error("-n needs a number")`\n\nExpected: `2 5 1`.', 'اكتب `parse(args)` لأداة زي `print notes.txt -n 5 --quiet`:\n\n- `-n` بييجي بعدها رقم (`count`)\n- `--quiet` بتشغّل `quiet`\n- أي حاجة تانية ملف\n- `-n` من غير رقم بعدها ← `std::runtime_error("-n needs a number")`\n\nالمتوقع: `2 5 1`.'),
      start: program(cpp`struct Options {
  std::vector<std::string> files;
  int count = 10;
  bool quiet = false;
};

Options parse(const std::vector<std::string>& args) {
  Options o;

  return o;
}`, cpp`Options o = parse({"a.txt", "-n", "5", "--quiet", "b.txt"});
std::cout << o.files.size() << " " << o.count << " " << o.quiet;`, 'stdexcept', 'string', 'vector'),
      solution: program(cpp`struct Options {
  std::vector<std::string> files;
  int count = 10;
  bool quiet = false;
};

Options parse(const std::vector<std::string>& args) {
  Options o;
  for (std::size_t i = 0; i < args.size(); i++) {
    if (args[i] == "-n") {
      if (i + 1 == args.size()) throw std::runtime_error("-n needs a number");
      i++;
      o.count = std::stoi(args[i]);
    } else if (args[i] == "--quiet") {
      o.quiet = true;
    } else {
      o.files.push_back(args[i]);
    }
  }
  return o;
}`, cpp`Options o = parse({"a.txt", "-n", "5", "--quiet", "b.txt"});
std::cout << o.files.size() << " " << o.count << " " << o.quiet;`, 'stdexcept', 'string', 'vector'),
      hints: [t('A `for` with an index, because `-n` also uses up the next word: `i++`.', '`for` بـ index، لأن `-n` بتاخد الكلمة اللي بعدها كمان: `i++`.'), t('Before that: `if (i + 1 == args.size()) throw …`', 'وقبلها: `if (i + 1 == args.size()) throw …`')],
      check: { cases: [{ output: '2 5 1' }], calls: [{ code: 'Options a = parse({}); std::cout << a.files.size() << a.count << a.quiet; Options b = parse({"-n", "0", "x"}); std::cout << b.count << b.files[0]; try { parse({"f", "-n"}); } catch (const std::runtime_error& e) { std::cout << e.what(); }', prints: '01000x-n needs a number' }] },
      done: t('Defaults in the struct, exceptions for wrong usage: `git` does it no differently.', 'قيم افتراضية في الـ struct، وexceptions للاستخدام الغلط: `git` مابيعملش غير كده.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`int main(int argc, char* argv[])`, your words begin at `argv[1]`.', '`int main(int argc, char* argv[])`، وكلامك بيبدأ من `argv[1]`.'),
        t('At once: `std::vector<std::string> args(argv + 1, argv + argc);`', 'على طول: `std::vector<std::string> args(argv + 1, argv + argc);`'),
        t('Exit code 0 = good, anything else = trouble.', 'الـ exit code ‏0 = تمام، وأي حاجة تانية = مشكلة.'),
        t('Put the work into `run(args)`, then you can test it.', 'حط الشغل في `run(args)`، وكده تقدر تختبره.'),
      ],
      next: t('Next: a to-do list that is still there tomorrow.', 'اللي جاي: to-do list هتلاقيها بكرة.'),
    },
  ],
};
