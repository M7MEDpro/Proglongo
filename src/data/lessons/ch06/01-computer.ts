import type { Lesson } from '../types.ts';
import { cpp, main, p, t } from '../write.ts';

const HELLO = main`std::cout << "Hello from my computer!\n";`;

export const ownComputer: Lesson = {
  id: 'c6-computer',
  title: t('C++ on your own computer', 'C++ على جهازك إنت'),
  shortTitle: 'On your computer',
  goal: t('Turn a file into a program with your own hands, without this website.', 'حوّل ملف لبرنامج بإيدك، من غير الموقع ده.'),
  xp: 55,
  steps: [
    {
      id: 'why',
      kind: 'idea',
      title: t('What the Run button was hiding', 'زرار Run كان مخبي إيه'),
      body: p(
        [
          'Until now you pressed **Run** and things happened. On a real computer there are two separate moments:',
          '- **Build**: a program called a **compiler** reads your `.cpp` file and writes a new file that the computer can run.\n- **Run**: you start that new file. Your `.cpp` file is not needed any more.',
          'That is why you can send a friend a game without sending them the code.',
        ],
        [
          'لحد دلوقتي كنت بتدوس **Run** والدنيا بتمشي. على جهاز حقيقي دول لحظتين منفصلين:',
          '- **Build**: برنامج اسمه **compiler** بيقرا ملف الـ `.cpp` بتاعك، ويكتب ملف جديد الجهاز يعرف يشغّله.\n- **Run**: بتشغّل الملف الجديد ده. وملف الـ `.cpp` خلاص مالوش لازمة ساعتها.',
          'عشان كده تقدر تبعت لصاحبك لعبة من غير ما تبعتله الكود.',
        ],
      ),
    },
    {
      id: 'install',
      kind: 'idea',
      title: t('Install a compiler once', 'سطّب compiler مرة واحدة'),
      body: p(
        [
          'You need two things: a **compiler** and an **editor**. The compiler we use is `g++`. Open a terminal and type the line for your system:',
          '- **Windows**: `winget install BrechtSanders.WinLibs.POSIX.UCRT`\n- **Mac**: `xcode-select --install`\n- **Ubuntu or Debian**: `sudo apt install g++`',
          'Close the terminal, open a new one, and type `g++ --version`. If you see a version number, you are ready. On a Mac it says `clang`: another compiler that takes the same commands.',
          'For the editor, get **Visual Studio Code** from `code.visualstudio.com` and add the extension called **C/C++** by Microsoft. An editor only writes text. It does not build anything by itself.',
        ],
        [
          'محتاج حاجتين: **compiler** و**editor**. الـ compiler بتاعنا اسمه `g++`. افتح terminal واكتب السطر بتاع جهازك:',
          '- **Windows**: `winget install BrechtSanders.WinLibs.POSIX.UCRT`\n- **Mac**: `xcode-select --install`\n- **Ubuntu أو Debian**: `sudo apt install g++`',
          'اقفل الـ terminal وافتح واحد جديد، واكتب `g++ --version`. لو طلعلك رقم إصدار يبقى إنت جاهز. وعلى الـ Mac هيقولك `clang`: ده compiler تاني بياخد نفس الأوامر.',
          'أما الـ editor فنزّل **Visual Studio Code** من `code.visualstudio.com` وضيفله extension اسمها **C/C++** من Microsoft. الـ editor بيكتب نص وبس، مش بيبني حاجة لوحده.',
        ],
      ),
    },
    {
      id: 'terminal',
      kind: 'idea',
      title: t('A window where you type instead of click', 'شباك بتكتب فيه بدل ما تدوس'),
      body: p(
        [
          'The **terminal** is a window for typing commands. In VS Code open it with **Terminal → New Terminal**.',
          'It is always standing **inside one folder**, and commands work on the files in that folder. Three commands get you everywhere:',
          '- `ls` shows the files here.\n- `cd games` walks into the folder `games`.\n- `cd ..` walks back out.',
          'The `$` at the start of the line is the terminal saying "your turn". You never type it yourself.',
        ],
        [
          'الـ **terminal** شباك بتكتب فيه أوامر. في VS Code افتحه من **Terminal → New Terminal**.',
          'هو دايمًا واقف **جوه فولدر واحد**، والأوامر بتشتغل على ملفات الفولدر ده. تلات أوامر يوصّلوك لأي حتة:',
          '- `ls` بتعرض الملفات اللي هنا.\n- `cd games` بتدخل فولدر `games`.\n- `cd ..` بترجع خطوة لبره.',
          'علامة `$` في أول السطر دي الـ terminal بيقولك "دورك". إنت مابتكتبهاش.',
        ],
      ),
    },
    {
      id: 'command',
      kind: 'anatomy',
      title: t('The one command to remember', 'الأمر اللي لازم تحفظه'),
      body: t('Open each piece of this line. You will type it hundreds of times.', 'افتح كل حتة في السطر ده. هتكتبه مئات المرات.'),
      parts: [
        { code: 'g++ ', name: t('The compiler', 'الـ compiler'), says: t('The name of the program you are starting.', 'اسم البرنامج اللي بتشغّله.') },
        { code: 'main.cpp ', name: t('What to build', 'هيبني إيه'), says: t('Your file. It has to be in the folder where the terminal is standing.', 'الملف بتاعك. لازم يكون في الفولدر اللي الـ terminal واقف فيه.') },
        { code: '-o ', name: t('Output', 'الناتج'), says: t('"Call the result..." Without it, the program gets the strange name `a.out`, or `a.exe` on Windows.', '"سمّي الناتج..." من غيرها البرنامج بياخد اسم غريب: `a.out`، أو `a.exe` على Windows.') },
        { code: 'hello', name: t('The name of your program', 'اسم برنامجك'), says: t('Any name you like. Windows adds `.exe` to it.', 'أي اسم يعجبك. وWindows بيزوّد عليه `.exe`.') },
      ],
    },
    {
      id: 'first',
      kind: 'terminal',
      title: t('Your first build', 'أول build ليك'),
      body: t('This is a practice terminal. Type the commands for real, and press Enter after each one.', 'ده terminal للتدريب. اكتب الأوامر بجد، ودوس Enter بعد كل واحد.'),
      files: { 'main.cpp': HELLO },
      commands: [
        { ask: t('See which files are here: `ls`', 'شوف إيه الملفات اللي هنا: `ls`'), run: 'ls', prints: 'main.cpp', says: t('Only your code. There is no program yet.', 'الكود بتاعك بس. لسه مفيش برنامج.') },
        { ask: t('Build `main.cpp` into a program called `hello`', 'ابني `main.cpp` لبرنامج اسمه `hello`'), run: 'g++ main.cpp -o hello', also: 'g\\+\\+ -o hello main\\.cpp', prints: '', says: t('Nothing was printed. In a terminal, **silence means success**.', 'ماطبعش حاجة. في الـ terminal **السكوت معناه نجاح**.') },
        { ask: t('Look at the files again', 'بص على الملفات تاني'), run: 'ls', prints: 'hello\nmain.cpp', says: t('There it is: a new file. On Windows it is called `hello.exe`.', 'أهو: ملف جديد. على Windows اسمه `hello.exe`.') },
        { ask: t('Run it: `./hello`', 'شغّله: `./hello`'), run: './hello', prints: 'Hello from my computer!', says: t('`./` means "the one right here in this folder".', '`./` يعني "اللي هنا في الفولدر ده".') },
      ],
      done: t('That is everything the Run button did for you: build, then run.', 'هو ده كل اللي زرار Run كان بيعمله: build وبعدها run.'),
    },
    {
      id: 'stale',
      kind: 'terminal',
      title: t('"I changed it and nothing happened!"', '"غيّرته ومفيش حاجة حصلت!"'),
      body: t('The program is already built. Now we changed the text in `main.cpp` and saved it.', 'البرنامج مبني خلاص. ودلوقتي غيّرنا الكلام في `main.cpp` وعملنا save.'),
      files: { 'main.cpp': HELLO },
      commands: [
        { ask: t('Build it once, before the change', 'ابنيه مرة قبل التغيير'), run: 'g++ main.cpp -o hello', also: 'g\\+\\+ -o hello main\\.cpp', prints: '', says: t('Built from the old text.', 'اتبنى من الكلام القديم.') },
        { ask: t('The file is changed now. Run the program', 'الملف اتغيّر دلوقتي. شغّل البرنامج'), run: './hello', prints: 'Hello from my computer!', edit: { file: 'main.cpp', text: main`std::cout << "I am the new version!\n";` }, says: t('The **old** text! You changed the recipe, but you are still eating yesterday\'s cake.', 'الكلام **القديم**! إنت غيّرت الوصفة، بس لسه بتاكل كيكة امبارح.') },
        { ask: t('Build it again', 'ابنيه تاني'), run: 'g++ main.cpp -o hello', also: 'g\\+\\+ -o hello main\\.cpp', prints: '', says: t('The up arrow brings back earlier commands, so you do not retype them.', 'السهم اللي لفوق بيرجّع الأوامر القديمة، فمش هتكتبها تاني.') },
        { ask: t('Run it', 'شغّله'), run: './hello', prints: 'I am the new version!', says: t('Fresh cake.', 'كيكة طازة.') },
      ],
      done: t('**Save, build, run.** When a change seems to do nothing, one of the three was forgotten.', '**Save وbuild وrun.** لو التغيير مابانش، يبقى نسيت واحدة من التلاتة.'),
    },
    {
      id: 'wrong-folder',
      kind: 'terminal',
      title: t('Standing in the wrong folder', 'واقف في الفولدر الغلط'),
      body: t('The most common problem on the first day. The code is fine. The terminal is in the wrong place.', 'أشهر مشكلة في أول يوم. الكود سليم، بس الـ terminal واقف في مكان غلط.'),
      files: { 'hello/main.cpp': HELLO },
      commands: [
        { ask: t('Try to build `main.cpp` into `hello`', 'جرّب تبني `main.cpp` لـ `hello`'), run: 'g++ main.cpp -o hello', also: 'g\\+\\+ -o hello main\\.cpp', prints: 'cc1plus: fatal error: main.cpp: No such file or directory\ncompilation terminated.', says: t('"No such file": there is no `main.cpp` **here**.', '"No such file": مفيش `main.cpp` **هنا**.') },
        { ask: t('Look around', 'بص حواليك'), run: 'ls', prints: 'hello', says: t('A folder called `hello`. The code must be inside.', 'فولدر اسمه `hello`. أكيد الكود جواه.') },
        { ask: t('Walk into the folder', 'ادخل الفولدر'), run: 'cd hello', also: 'cd (?:\\./)?hello/?', prints: '', says: t('Silence again, so it worked.', 'سكت تاني، يبقى نجح.') },
        { ask: t('Now build it', 'دلوقتي ابنيه'), run: 'g++ main.cpp -o hello', also: 'g\\+\\+ -o hello main\\.cpp', prints: '', says: t('The same command, in the right place.', 'نفس الأمر، بس في المكان الصح.') },
        { ask: t('And run it', 'وشغّله'), run: './hello', prints: 'Hello from my computer!', says: t('Done.', 'خلصنا.') },
      ],
      done: t('In VS Code, use **File → Open Folder** on your project. The terminal then opens in the right place.', 'في VS Code افتح مشروعك من **File → Open Folder**، وساعتها الـ terminal هيفتح في المكان الصح.'),
    },
    {
      id: 'mistake',
      kind: 'terminal',
      title: t('A mistake, outside the website', 'غلطة، بس بره الموقع'),
      body: t('This time a `;` is missing. Meet the real error message.', 'المرة دي فيه `;` ناقصة. اتعرّف على رسالة الغلط الحقيقية.'),
      files: { 'main.cpp': HELLO.replace('\\n";', '\\n"') },
      commands: [
        { ask: t('Build it into `hello`', 'ابنيه لـ `hello`'), run: 'g++ main.cpp -o hello', also: 'g\\+\\+ -o hello main\\.cpp', prints: "main.cpp: In function 'int main()':\nmain.cpp:4:43: error: expected ';' before 'return'\n    4 |   std::cout << \"Hello from my computer!\\n\"\n      |                                           ^\n      |                                           ;\n    5 |   return 0;\n      |   ~~~~~~", says: t('`main.cpp:4:43` is the file, the line and the column. It even shows where the `;` goes.', '`main.cpp:4:43` يعني الملف والسطر والعمود. وكمان بيوريك مكان الـ `;`.') },
        { ask: t('Check which files there are', 'شوف إيه الملفات الموجودة'), run: 'ls', prints: 'main.cpp', says: t('No program. After an error, nothing gets built.', 'مفيش برنامج. بعد الغلط مفيش حاجة بتتبني.') },
        { ask: t('The `;` is back. Build again', 'الـ `;` رجعت. ابني تاني'), run: 'g++ main.cpp -o hello', also: 'g\\+\\+ -o hello main\\.cpp', edit: { file: 'main.cpp', text: HELLO }, prints: '', says: t('Silence. Lovely.', 'سكوت. جميل.') },
        { ask: t('Run it', 'شغّله'), run: './hello', prints: 'Hello from my computer!', says: t('And it lives.', 'واشتغل.') },
      ],
      done: t('With many errors, fix the **first** one and build again. The others are often only its echo.', 'لو الأخطاء كتير، صلّح **أول** واحد وابني تاني. الباقي غالبًا صدى صوته.'),
    },
    {
      id: 'blank',
      kind: 'code',
      mode: 'write',
      title: t('The blank page', 'الصفحة الفاضية'),
      body: t('On your computer nobody writes the first lines for you. Write a **whole** program from nothing. It reads a name and prints `Hi Nour!`.', 'على جهازك محدش هيكتبلك أول سطور. اكتب برنامج **كامل** من الصفر: يقرا اسم ويطبع `Hi Nour!`.'),
      start: '',
      input: 'Nour',
      solution: cpp`#include <iostream>
#include <string>

int main() {
  std::string name;
  std::cin >> name;
  std::cout << "Hi " << name << "!\n";
  return 0;
}
`,
      hints: [
        t('Two libraries at the top: `<iostream>` and `<string>`.', 'مكتبتين فوق: `<iostream>` و`<string>`.'),
        t('Then `int main() {`, your lines, and a closing `}`.', 'بعدها `int main() {` وسطورك، وفي الآخر `}`.'),
      ],
      check: { cases: [{ input: 'Nour', output: 'Hi Nour!' }, { input: 'Omar', output: 'Hi Omar!' }] },
      done: t('You can start from an empty file now. Copy this one to your computer and build it.', 'بقيت تعرف تبدأ من ملف فاضي. انسخ ده على جهازك وابنيه.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`g++ main.cpp -o hello` builds, `./hello` runs.', '`g++ main.cpp -o hello` بتبني، و`./hello` بتشغّل.'),
        t('Save, build, run. After every change.', 'Save وbuild وrun. بعد كل تغيير.'),
        t('`ls` looks around, `cd` moves, `cd ..` goes back.', '`ls` بتبص حواليك، و`cd` بتتحرك، و`cd ..` بترجع.'),
        t('"No such file" usually means the wrong folder.', '"No such file" غالبًا معناها فولدر غلط.'),
      ],
      next: t('Next: code that people enjoy reading.', 'اللي جاي: كود الناس تحب تقراه.'),
    },
  ],
};
