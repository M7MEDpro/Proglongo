import type { Lesson } from '../types.ts';
import { cpp, main, p, program, t } from '../write.ts';

const MAIN = cpp`#include <iostream>

int add(int a, int b);

int main() {
  std::cout << add(2, 3) << "\n";
  return 0;
}
`;
const ADD = cpp`int add(int a, int b) {
  return a + b;
}
`;
const RISKY = cpp`#include <iostream>

int half(int x) {
  int unused = 7;
  if (x = 0) {
    return 0;
  }
  return x / 2;
}

int main() {
  std::cout << half(10) << "\n";
  return 0;
}
`;

export const building: Lesson = {
  id: 'c6-build',
  title: t('Compiler, linker & warnings', 'الـ compiler والـ linker والتحذيرات'),
  shortTitle: 'Compiler & linker',
  goal: t('Know which part of the build is complaining, and let it find bugs for you.', 'اعرف مين اللي بيشتكي في الـ build، وخليه يلاقي الـ bugs بدالك.'),
  xp: 55,
  steps: [
    {
      id: 'factory',
      kind: 'anatomy',
      stacked: true,
      title: t('A small factory', 'مصنع صغير'),
      body: t('`g++` looks like one program, but inside there are three workers in a row. Open each one.', '`g++` شكله برنامج واحد، بس جواه تلات عمال ورا بعض. افتح كل واحد.'),
      parts: [
        { code: '1. preprocessor', name: t('The copy worker', 'عامل النسخ'), says: t('Handles every line that starts with `#`. For `#include` it pastes the whole other file in that place.', 'بيتعامل مع كل سطر بيبدأ بـ `#`. ومع `#include` بيلزق الملف التاني كله في المكان ده.') },
        { code: '2. compiler', name: t('The translator', 'المترجم'), says: t('Reads **one** `.cpp` file, checks the grammar and the types, and writes machine code into an **object file** like `main.o`.', 'بيقرا ملف `.cpp` **واحد**، ويراجع القواعد والأنواع، ويكتب لغة الجهاز في **object file** زي `main.o`.') },
        { code: '3. linker', name: t('The puzzle worker', 'عامل التركيب'), says: t('Takes all the object files, connects every call to the function it means, and writes the finished program.', 'بياخد كل الـ object files، ويوصّل كل نداء بالدالة اللي يقصدها، ويكتب البرنامج النهائي.') },
      ],
    },
    {
      id: 'promise',
      kind: 'idea',
      title: t('A promise is enough for the compiler', 'الـ compiler يكفيه وعد'),
      body: p(
        [
          'You already know that `int add(int a, int b);` with a `;` is a **declaration**: a promise that the function exists somewhere.',
          'The compiler believes you. It only checks that you **call** the function correctly. Whether the function was ever written is a question for the linker, at the very end.',
          'That is why there are two families of errors: **compile errors** (wrong grammar or types, with a line number) and **linker errors** (something promised was never found).',
        ],
        [
          'إنت عارف إن `int add(int a, int b);` بـ `;` في الآخر دي **declaration**: وعد إن الدالة موجودة في حتة ما.',
          'والـ compiler بيصدّقك. بيراجع بس إنك **بتنادي** الدالة صح. إنما هي اتكتبت أصلًا ولا لأ، ده سؤال الـ linker في الآخر خالص.',
          'عشان كده فيه عيلتين أخطاء: **compile errors** (قواعد أو أنواع غلط، ومعاها رقم سطر) و**linker errors** (حاجة اتوعدنا بيها ومالقيناهاش).',
        ],
      ),
    },
    {
      id: 'broken-promise',
      kind: 'predict',
      title: t('A broken promise', 'وعد اتكسر'),
      body: t('The function is promised, but nobody ever wrote it.', 'الدالة موعود بيها، بس محدش كتبها.'),
      code: cpp`#include <iostream>

int add(int a, int b);

int main() {
  std::cout << add(2, 3);
  return 0;
}
`,
      options: [
        { screen: '5', why: t('Who would do the adding? There are no instructions for `add` anywhere.', 'مين اللي هيجمع؟ مفيش تعليمات لـ `add` في أي حتة.') },
        { screen: '0', why: t('It never gets as far as running.', 'مش هيوصل لمرحلة التشغيل أصلًا.') },
        { label: t('Linker error', 'غلطة من الـ linker'), why: t('The compiler accepts the call, because the promise fits. Then the linker looks for `add` and finds nothing.', 'الـ compiler وافق على النداء لأنه ماشي مع الوعد. وبعدها الـ linker دوّر على `add` ومالقاش حاجة.') },
      ],
      answer: 2,
    },
    {
      id: 'by-hand',
      kind: 'terminal',
      title: t('Do both halves by hand', 'اعمل النصين بإيدك'),
      body: t('`-c` means "only compile, do not link". Watch who complains, and when.', '`-c` يعني "اعمل compile بس من غير link". وبص مين هيشتكي وإمتى.'),
      files: { 'main.cpp': MAIN, 'add.cpp': ADD },
      commands: [
        { ask: t('Compile only `main.cpp`: `g++ -c main.cpp`', 'اعمل compile لـ `main.cpp` بس: `g++ -c main.cpp`'), run: 'g++ -c main.cpp', also: 'g\\+\\+ main\\.cpp -c', prints: '', says: t('No complaint, although `add` is not in this file. The promise was enough.', 'مفيش شكوى، مع إن `add` مش في الملف ده. الوعد كفاية.') },
        { ask: t('Try to make a program from it: `g++ main.o -o app`', 'جرّب تعمل منه برنامج: `g++ main.o -o app`'), run: 'g++ main.o -o app', also: 'g\\+\\+ -o app main\\.o', prints: "/usr/bin/ld: main.o:main.cpp:(.text+0x18): undefined reference to `add(int, int)'\ncollect2: error: ld returned 1 exit status", says: t('`ld` is the name of the linker. **undefined reference** means: promised, used, never found.', '`ld` ده اسم الـ linker. و**undefined reference** يعني: موعود بيها، ومستخدمة، ومش موجودة.') },
        { ask: t('Compile `add.cpp` too', 'اعمل compile لـ `add.cpp` كمان'), run: 'g++ -c add.cpp', also: 'g\\+\\+ add\\.cpp -c', prints: '', says: t('Now there are two object files: `main.o` and `add.o`.', 'دلوقتي بقى فيه 2 object files: `main.o` و`add.o`.') },
        { ask: t('Link **both** into `app`', 'اعمل link **للاتنين** في `app`'), run: 'g++ main.o add.o -o app', also: 'g\\+\\+ (?:add\\.o main\\.o -o app|-o app main\\.o add\\.o|-o app add\\.o main\\.o)', prints: '', says: t('Silence. Every promise was kept.', 'سكوت. كل الوعود اتنفذت.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: '5', says: t('Two files, one program.', 'ملفين، وبرنامج واحد.') },
      ],
      done: t('Normally you type `g++ main.cpp add.cpp -o app` and it does all of this in one go.', 'في العادي بتكتب `g++ main.cpp add.cpp -o app` وهو بيعمل كل ده مرة واحدة.'),
    },
    {
      id: 'message',
      kind: 'anatomy',
      title: t('Read an error like a postal address', 'اقرا الغلط كأنه عنوان بيت'),
      body: t('From left to right: where, how bad, and what.', 'من الشمال لليمين: فين، وخطورته، وإيه المشكلة.'),
      parts: [
        { code: 'main.cpp:', name: t('Which file', 'أنهي ملف'), says: t('Important as soon as you have more than one.', 'مهم أول ما يبقى عندك أكتر من ملف.') },
        { code: '4:', name: t('Which line', 'أنهي سطر'), says: t('Where the compiler got confused. The real mistake is sometimes one line **above**.', 'المكان اللي الـ compiler اتلخبط عنده. الغلطة الحقيقية ساعات بتبقى في السطر اللي **فوقه**.') },
        { code: '43: ', name: t('Which character', 'أنهي حرف'), says: t('Counted from the start of the line.', 'العد من أول السطر.') },
        { code: 'error: ', name: t('How serious', 'خطير قد إيه'), says: t('`error` stops the build. `warning` lets it go on. `note` is extra information about the message above it.', '`error` بتوقف الـ build. و`warning` بتسيبه يكمّل. و`note` معلومة زيادة عن الرسالة اللي فوقها.') },
        { code: "expected ';' before 'return'", name: t('The complaint', 'الشكوى'), says: t('Often it is worth copying this part into a search engine, without your own names in it.', 'الجزء ده كتير بيستاهل تنسخه وتبحث بيه، من غير الأسماء بتاعتك.') },
      ],
    },
    {
      id: 'silent-bug',
      kind: 'predict',
      title: t('It builds. Is it right?', 'اتبنى. بس هل هو صح؟'),
      body: t('No errors at all. Look closely at the condition.', 'مفيش ولا error. ركّز في الشرط.'),
      code: main`
int lives = 3;
if (lives = 0) {
  std::cout << "Game over. ";
}
std::cout << "Lives: " << lives;`,
      options: [
        { screen: 'Lives: 3', why: t('That is what the author wanted. But `=` puts a value in. Asking takes `==`.', 'ده اللي صاحب الكود كان عايزه. بس `=` بتحط قيمة. السؤال بـ `==`.') },
        { screen: 'Lives: 0', why: t('One `=` set `lives` to 0. And 0 counts as `false`, so there is not even a "Game over".', 'الـ `=` الواحدة خلت `lives` بـ 0. والـ 0 بيتحسب `false`، فحتى "Game over" ماظهرتش.') },
        { screen: 'Game over. Lives: 0', why: t('`lives` is 0, right. But the condition is then 0 too, and that means `false`.', '`lives` فعلًا بقت 0. بس الشرط كمان بقى 0، وده معناه `false`.') },
      ],
      answer: 1,
    },
    {
      id: 'warnings',
      kind: 'terminal',
      title: t('Ask the compiler for its opinion', 'اسأل الـ compiler عن رأيه'),
      body: t('The same kind of mistake is hiding in this file. By default `g++` stays polite and says nothing. `-Wall -Wextra` turns the warnings on.', 'نفس نوع الغلطة مستخبي في الملف ده. و`g++` في العادي مؤدب ومش بيقول حاجة. `-Wall -Wextra` بتشغّل التحذيرات.'),
      files: { 'main.cpp': RISKY },
      commands: [
        { ask: t('Build it into `app` the usual way', 'ابنيه لـ `app` بالطريقة العادية'), run: 'g++ main.cpp -o app', also: 'g\\+\\+ -o app main\\.cpp', prints: '', says: t('Silence. Sounds fine?', 'سكوت. شكله تمام؟') },
        { ask: t('Run it. Half of 10 should be 5', 'شغّله. نص الـ 10 المفروض 5'), run: './app', prints: '0', says: t('Wrong, and nobody warned you.', 'غلط، ومحدش حذّرك.') },
        { ask: t('Build again with `-Wall -Wextra`', 'ابني تاني بـ `-Wall -Wextra`'), run: 'g++ -Wall -Wextra main.cpp -o app', also: 'g\\+\\+ (?:-Wextra -Wall main\\.cpp -o app|main\\.cpp -Wall -Wextra -o app|main\\.cpp -o app -Wall -Wextra|-Wall -Wextra -o app main\\.cpp)', prints: "main.cpp: In function 'int half(int)':\nmain.cpp:5:9: warning: suggest parentheses around assignment used as truth value [-Wparentheses]\n    5 |   if (x = 0) {\n      |       ~~^~~\nmain.cpp:4:7: warning: unused variable 'unused' [-Wunused-variable]\n    4 |   int unused = 7;\n      |       ^~~~~~", says: t('Line 5: "assignment used as truth value". There is the bug, found for free.', 'سطر 5: "assignment used as truth value". أهي الـ bug، واتلقت ببلاش.') },
        { ask: t('Both lines are fixed. Build with the warnings on', 'السطرين اتصلحوا. ابني والتحذيرات شغالة'), run: 'g++ -Wall -Wextra main.cpp -o app', also: 'g\\+\\+ (?:-Wextra -Wall main\\.cpp -o app|main\\.cpp -Wall -Wextra -o app|main\\.cpp -o app -Wall -Wextra|-Wall -Wextra -o app main\\.cpp)', edit: { file: 'main.cpp', text: RISKY.replace('  int unused = 7;\n', '').replace('x = 0', 'x == 0') }, prints: '', says: t('Now silence means something.', 'دلوقتي السكوت بقى ليه معنى.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: '5', says: t('Correct.', 'صح.') },
      ],
      done: t('Always build with `-Wall -Wextra`, and treat every warning as a bug until you understand it.', 'ابني دايمًا بـ `-Wall -Wextra`، واعتبر كل تحذير bug لحد ما تفهمه.'),
    },
    {
      id: 'fix-warnings',
      kind: 'code',
      mode: 'fix',
      title: t('Two warnings, two bugs', 'تحذيرين، و2 bugs'),
      body: t('The compiler says: *"suggest parentheses around assignment used as truth value"* in `isLast`, and *"control reaches end of non-void function"* in `grade`. Fix both. The screen should be `10 pass fail`.', 'الـ compiler بيقول: "suggest parentheses around assignment used as truth value" في `isLast`، و"control reaches end of non-void function" في `grade`. صلّح الاتنين. الشاشة المفروض `10 pass fail`.'),
      start: program(cpp`bool isLast(int page, int pages) {
  if (page = pages) {
    return true;
  }
  return false;
}

std::string grade(int points) {
  if (points >= 50) {
    return "pass";
  }
}`, cpp`std::cout << isLast(9, 9) << isLast(3, 9) << " ";
std::cout << grade(70) << " " << grade(20);`, 'string'),
      solution: program(cpp`bool isLast(int page, int pages) {
  if (page == pages) {
    return true;
  }
  return false;
}

std::string grade(int points) {
  if (points >= 50) {
    return "pass";
  }
  return "fail";
}`, cpp`std::cout << isLast(9, 9) << isLast(3, 9) << " ";
std::cout << grade(70) << " " << grade(20);`, 'string'),
      hints: [t('A question needs `==`.', 'السؤال محتاج `==`.'), t('What should `grade` return when the `if` is false?', '`grade` ترجّع إيه لما الـ `if` تبقى false؟')],
      check: { cases: [{ output: '10 pass fail' }], calls: [{ code: 'std::cout << isLast(0, 0) << isLast(1, 2) << grade(50) << grade(49);', prints: '10passfail' }] },
      done: t('"Control reaches end of non-void function" means: there is a way through this function without a `return`.', '"Control reaches end of non-void function" يعني: فيه سكة جوه الدالة مفيهاش `return`.'),
    },
    {
      id: 'flags',
      kind: 'idea',
      title: t('The flags worth knowing', 'الـ flags اللي تستاهل تعرفها'),
      body: p(
        [
          'Words that start with `-` are called **flags**. These are enough for years:',
          '- `-Wall -Wextra`: show warnings.\n- `-std=c++20`: which version of C++ to use.\n- `-g`: keep the information a debugger needs. You will use it soon.\n- `-O2`: make the program fast. For the version you give to others.\n- `-o name`: the name of the result.',
          'A good line while you are learning: `g++ -std=c++20 -Wall -Wextra -g main.cpp -o app`',
        ],
        [
          'الكلام اللي بيبدأ بـ `-` اسمه **flags**. ودول يكفوك سنين:',
          '- `-Wall -Wextra`: اعرض التحذيرات.\n- `-std=c++20`: أنهي إصدار من C++.\n- `-g`: سيب المعلومات اللي الـ debugger محتاجها. هتستخدمها قريب.\n- `-O2`: خلي البرنامج سريع. دي للنسخة اللي هتديها للناس.\n- `-o name`: اسم الناتج.',
          'سطر حلو وإنت بتتعلم: `g++ -std=c++20 -Wall -Wextra -g main.cpp -o app`',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Three workers: preprocessor, compiler, linker.', 'تلات عمال: preprocessor وcompiler وlinker.'),
        t('An error with a line number comes from the compiler. **undefined reference** comes from the linker.', 'الـ error اللي معاه رقم سطر من الـ compiler. و**undefined reference** من الـ linker.'),
        t('Always use `-Wall -Wextra`.', 'استخدم `-Wall -Wextra` دايمًا.'),
        t('Fix the first message first.', 'صلّح أول رسالة الأول.'),
      ],
      next: t('Next: split a program into files on purpose.', 'اللي جاي: نقسم البرنامج على ملفات، وبمزاجنا.'),
    },
  ],
};
