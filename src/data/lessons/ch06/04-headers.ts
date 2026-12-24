import type { Lesson } from '../types.ts';
import { cpp, files, p, t } from '../write.ts';

const MAIN = cpp`#include <iostream>
#include "math.h"

int main() {
  std::cout << add(2, 3) << "\n";
  return 0;
}`;
const HEADER = cpp`#pragma once

int add(int a, int b);`;
const SOURCE = cpp`#include "math.h"

int add(int a, int b) {
  return a + b;
}`;

const TEMP_MAIN = cpp`#include <iostream>
#include "temp.h"

int main() {
  std::cout << toFahrenheit(100) << "\n";
  return 0;
}`;
const TEMP_H = cpp`#pragma once

double toFahrenheit(double celsius);`;
const TEMP_CPP = cpp`#include "temp.h"

double toFahrenheit(double celsius) {
  return celsius * 9 / 5 + 32;
}`;

export const headers: Lesson = {
  id: 'c6-headers',
  title: t('Headers & source files', 'ملفات الـ header والـ source'),
  shortTitle: 'Headers & sources',
  goal: t('Split a program into files that work together.', 'قسّم البرنامج على ملفات بتشتغل مع بعض.'),
  xp: 60,
  steps: [
    {
      id: 'why',
      kind: 'idea',
      title: t('When one file gets too long', 'لما الملف الواحد يطول'),
      body: p(
        [
          'Tic-tac-toe was about 100 lines. A real program has thousands. In one file you would scroll all day, and two people could never work at the same time.',
          'So we split by topic: everything about the score in one place, everything about the board in another. There is a second win: after a change, only the file you touched has to be compiled again.',
          'One problem to solve: the compiler reads **one** `.cpp` at a time. How does `main.cpp` know about a function in another file? With a promise, as in the last lesson.',
        ],
        [
          'لعبة X O كانت حوالي 100 سطر. البرنامج الحقيقي آلاف. لو في ملف واحد هتفضل تنزل وتطلع طول اليوم، ومستحيل اتنين يشتغلوا مع بعض.',
          'فبنقسم حسب الموضوع: كل حاجة عن النتيجة في مكان، وكل حاجة عن اللوحة في مكان. وفيه مكسب تاني: بعد أي تغيير، بس الملف اللي لمسته بيتعمله compile تاني.',
          'فاضل مشكلة: الـ compiler بيقرا `.cpp` **واحد** في المرة. إزاي `main.cpp` هيعرف بدالة في ملف تاني؟ بوعد، زي الدرس اللي فات.',
        ],
      ),
    },
    {
      id: 'three-files',
      kind: 'watch',
      title: t('Three files, one program', '3 ملفات، برنامج واحد'),
      body: t('There are tabs now, one for each file. Step through, and watch the program jump from `main.cpp` to `math.cpp` and back.', 'دلوقتي بقى فيه tabs، واحد لكل ملف. امشي خطوة خطوة، وبص البرنامج وهو بينط من `main.cpp` لـ `math.cpp` ويرجع.'),
      code: files({ 'main.cpp': MAIN, 'math.h': HEADER, 'math.cpp': SOURCE }),
      after: t('Nothing ever runs inside `math.h`. It holds only the promise.', 'مفيش حاجة بتتنفذ جوه `math.h`. هو شايل الوعد بس.'),
    },
    {
      id: 'roles',
      kind: 'anatomy',
      stacked: true,
      title: t('Who does what', 'مين بيعمل إيه'),
      body: t('Think of a restaurant.', 'تخيّل مطعم.'),
      parts: [
        { code: 'math.h', name: t('The menu', 'الـ menu'), says: t('The **header**. It lists what you can order: only declarations, each ending in `;`.', 'الـ **header**. مكتوب فيه اللي تقدر تطلبه: declarations بس، وكل واحدة آخرها `;`.') },
        { code: 'math.cpp', name: t('The kitchen', 'المطبخ'), says: t('The **source file**. Here the functions are really written, with `{ }`.', 'الـ **source file**. هنا الدوال مكتوبة بجد، بـ `{ }`.') },
        { code: 'main.cpp', name: t('The guest', 'الزبون'), says: t('Reads the menu with `#include "math.h"` and orders. It never needs to see the kitchen.', 'بيقرا الـ menu بـ `#include "math.h"` ويطلب. ومش محتاج يشوف المطبخ.') },
        { code: '#pragma once', name: t('One menu per table', 'menu واحد لكل ترابيزة'), says: t('The first line of every header. The next lesson shows what goes wrong without it.', 'أول سطر في كل header. الدرس الجاي هيوريك إيه اللي بيبوظ من غيره.') },
      ],
    },
    {
      id: 'quotes',
      kind: 'idea',
      title: t('Quotes or angle brackets?', '" " ولا < >؟'),
      body: p(
        [
          '- `#include "math.h"`: **your** file. Look in my project.\n- `#include <iostream>`: a library that came with the compiler.',
          'A mix-up is easy to spot: the error says `No such file or directory`.',
          '`#include` really just pastes. The compiler sees `main.cpp` as if you had typed the content of `math.h` at the top by hand. Also include `math.h` in `math.cpp`, so the compiler can compare the promise with the real thing.',
        ],
        [
          '- `#include "math.h"`: ملف **بتاعك**. دوّر في مشروعي.\n- `#include <iostream>`: مكتبة جاية مع الـ compiler.',
          'لو لخبطت بينهم هتعرف بسرعة: الغلطة بتقول `No such file or directory`.',
          'و`#include` فعلًا بتلزق وبس. الـ compiler شايف `main.cpp` كأنك كتبت محتوى `math.h` فوق بإيدك. واعمل include لـ `math.h` جوه `math.cpp` كمان، عشان الـ compiler يقارن الوعد باللي اتكتب.',
        ],
      ),
    },
    {
      id: 'forgot-include',
      kind: 'code',
      mode: 'fix',
      title: t('He never read the menu', 'ماقراش الـ menu'),
      body: t('Run it and read the message. The kitchen is fine and the menu is fine. What is missing? The screen should show `5`.', 'شغّلها واقرا الرسالة. المطبخ سليم والـ menu سليم. إيه اللي ناقص؟ الشاشة المفروض `5`.'),
      start: files({ 'main.cpp': MAIN.replace('#include "math.h"\n', ''), 'math.h': HEADER, 'math.cpp': SOURCE }),
      solution: files({ 'main.cpp': MAIN, 'math.h': HEADER, 'math.cpp': SOURCE }),
      hints: [t('`main.cpp` has to include your header, with quotes.', '`main.cpp` لازم يعمل include للـ header بتاعك، بـ quotes.')],
      check: { cases: [{ output: '5' }], uses: [{ code: 'main.cpp: #include "math.h"', say: t('Include the header in `main.cpp`.', 'اعمل include للـ header في `main.cpp`.') }] },
      done: t('In real `g++` this message is `\'add\' was not declared in this scope`.', 'في `g++` الحقيقي الرسالة دي بتبقى `\'add\' was not declared in this scope`.'),
    },
    {
      id: 'empty-kitchen',
      kind: 'code',
      mode: 'fix',
      title: t('On the menu, not in the kitchen', 'في الـ menu، بس مش في المطبخ'),
      body: t('`multiply` was promised in the header and never written. Which worker complains this time? Write it in the right file, so the screen shows `5 6`.', '`multiply` موعود بيها في الـ header ومحدش كتبها. مين من العمال هيشتكي المرة دي؟ اكتبها في الملف الصح، والشاشة تبقى `5 6`.'),
      start: files({
        'main.cpp': MAIN.replace('add(2, 3) << "\\n"', 'add(2, 3) << " " << multiply(2, 3) << "\\n"'),
        'math.h': `${HEADER}\nint multiply(int a, int b);`,
        'math.cpp': SOURCE,
      }),
      solution: files({
        'main.cpp': MAIN.replace('add(2, 3) << "\\n"', 'add(2, 3) << " " << multiply(2, 3) << "\\n"'),
        'math.h': `${HEADER}\nint multiply(int a, int b);`,
        'math.cpp': `${SOURCE}\n\nint multiply(int a, int b) {\n  return a * b;\n}`,
      }),
      hints: [t('It is a linker error: everything compiled, but one piece was not found.', 'دي linker error: كله اتعمله compile، بس فيه حتة مالقاهاش.'), t('Write the function with its `{ }` in `math.cpp`.', 'اكتب الدالة بالـ `{ }` بتاعتها في `math.cpp`.')],
      check: { cases: [{ output: '5 6' }], calls: [{ code: 'std::cout << multiply(-4, 5);', prints: '-20' }], uses: [{ code: 'math.cpp: int multiply', say: t('The function belongs in `math.cpp`.', 'الدالة مكانها `math.cpp`.') }] },
      done: t('`undefined reference to multiply`: now you know exactly where to look.', '`undefined reference to multiply`: دلوقتي بقيت عارف تدوّر فين بالظبط.'),
    },
    {
      id: 'mismatch',
      kind: 'code',
      mode: 'fix',
      title: t('The menu and the kitchen disagree', 'الـ menu والمطبخ مش متفقين'),
      body: t('The header promises `half(int)`, but the source file writes `half(double)`. For C++ those are two different functions. We want halves with decimals: `3.5`.', 'الـ header بيوعد بـ `half(int)`، والـ source file كاتب `half(double)`. ودول عند C++ دالتين مختلفتين. إحنا عايزين النص بالكسور: `3.5`.'),
      start: files({
        'main.cpp': cpp`#include <iostream>
#include "half.h"

int main() {
  std::cout << half(7);
  return 0;
}`,
        'half.h': cpp`#pragma once

double half(int x);`,
        'half.cpp': cpp`#include "half.h"

double half(double x) {
  return x / 2;
}`,
      }),
      solution: files({
        'main.cpp': cpp`#include <iostream>
#include "half.h"

int main() {
  std::cout << half(7);
  return 0;
}`,
        'half.h': cpp`#pragma once

double half(double x);`,
        'half.cpp': cpp`#include "half.h"

double half(double x) {
  return x / 2;
}`,
      }),
      hints: [t('Change the header, not the source file.', 'غيّر الـ header، مش الـ source file.')],
      check: { cases: [{ output: '3.5' }], calls: [{ code: 'std::cout << half(2.5);', prints: '1.25' }] },
      done: t('Name, types and number of parameters have to match. Copy the line and put a `;` at the end, and you cannot get it wrong.', 'الاسم والأنواع وعدد الـ parameters لازم يبقوا زي بعض. انسخ السطر وحط `;` في الآخر، ومش هتغلط.'),
    },
    {
      id: 'split',
      kind: 'code',
      mode: 'write',
      title: t('Split it yourself', 'قسّمها بإيدك'),
      body: t('Everything is still in `main.cpp`. Move `toFahrenheit` out: the promise goes into `temp.h`, the function into `temp.cpp`. The screen stays `212`.', 'كل حاجة لسه في `main.cpp`. طلّع `toFahrenheit` بره: الوعد في `temp.h`، والدالة في `temp.cpp`. والشاشة تفضل `212`.'),
      start: files({
        'main.cpp': cpp`#include <iostream>

double toFahrenheit(double celsius) {
  return celsius * 9 / 5 + 32;
}

int main() {
  std::cout << toFahrenheit(100) << "\n";
  return 0;
}`,
        'temp.h': '#pragma once\n\n// The promise\n',
        'temp.cpp': '// Include the header, then write the function\n',
      }),
      solution: files({ 'main.cpp': TEMP_MAIN, 'temp.h': TEMP_H, 'temp.cpp': TEMP_CPP }),
      hints: [
        t('`temp.h` gets one line: `double toFahrenheit(double celsius);`', '`temp.h` بياخد سطر واحد: `double toFahrenheit(double celsius);`'),
        t('`temp.cpp` starts with `#include "temp.h"`, then the whole function.', '`temp.cpp` بيبدأ بـ `#include "temp.h"`، وبعدها الدالة كلها.'),
        t('In `main.cpp`, delete the function and include `"temp.h"`.', 'في `main.cpp` امسح الدالة واعمل include لـ `"temp.h"`.'),
      ],
      check: {
        cases: [{ output: '212' }],
        calls: [{ code: 'std::cout << toFahrenheit(0) << " " << toFahrenheit(37);', prints: '32 98.6' }],
        uses: [
          { code: 'temp.h: double toFahrenheit(double', say: t('Put the promise in `temp.h`.', 'حط الوعد في `temp.h`.') },
          { code: 'temp.cpp: return', say: t('Write the function itself in `temp.cpp`.', 'اكتب الدالة نفسها في `temp.cpp`.') },
          { code: 'main.cpp: #include "temp.h"', say: t('Include `"temp.h"` in `main.cpp`.', 'اعمل include لـ `"temp.h"` في `main.cpp`.') },
        ],
      },
      done: t('Your first real split. `main.cpp` now reads like a summary.', 'أول تقسيمة حقيقية ليك. و`main.cpp` بقى بيتقري كأنه ملخص.'),
    },
    {
      id: 'grow',
      kind: 'code',
      mode: 'build',
      from: 'split',
      title: t('Add a dish', 'ضيف طبق جديد'),
      body: t('Add the way back: `toCelsius(fahrenheit)`, which is `(f - 32) * 5 / 9`. The promise in `temp.h`, the function in `temp.cpp`. Then try it in `main`.', 'ضيف طريق الرجوع: `toCelsius(fahrenheit)`، وهي `(f - 32) * 5 / 9`. الوعد في `temp.h` والدالة في `temp.cpp`. وبعدها جرّبها في `main`.'),
      start: files({ 'main.cpp': TEMP_MAIN, 'temp.h': TEMP_H, 'temp.cpp': TEMP_CPP }),
      solution: files({
        'main.cpp': TEMP_MAIN.replace('toFahrenheit(100)', 'toCelsius(212)'),
        'temp.h': `${TEMP_H}\ndouble toCelsius(double fahrenheit);`,
        'temp.cpp': `${TEMP_CPP}\n\ndouble toCelsius(double fahrenheit) {\n  return (fahrenheit - 32) * 5 / 9;\n}`,
      }),
      hints: [t('Two places, every time: a line in the header, a body in the source file.', 'مكانين كل مرة: سطر في الـ header، وجسم في الـ source file.')],
      check: {
        calls: [{ code: 'std::cout << toCelsius(212) << " " << toCelsius(32) << " " << toFahrenheit(toCelsius(50));', prints: '100 0 50' }],
        uses: [{ code: 'temp.h: double toCelsius(double', say: t('`main.cpp` can only see what is in `temp.h`.', '`main.cpp` مش شايف غير اللي في `temp.h`.') }],
      },
      done: t('`temp.h` and `temp.cpp` are a small library now. You can copy them into any project.', '`temp.h` و`temp.cpp` بقوا مكتبة صغيرة. تقدر تنسخهم في أي مشروع.'),
    },
    {
      id: 'build',
      kind: 'terminal',
      title: t('Build all of them', 'ابنيهم كلهم'),
      body: t('On your own computer you have to name every `.cpp`. Headers are never named: `#include` brings them in.', 'على جهازك لازم تكتب اسم كل `.cpp`. أما الـ headers مابتتكتبش: `#include` هي اللي بتجيبها.'),
      files: { 'main.cpp': `${TEMP_MAIN}\n`, 'temp.h': `${TEMP_H}\n`, 'temp.cpp': `${TEMP_CPP}\n` },
      commands: [
        { ask: t('First the mistake everybody makes: build only `main.cpp` into `app`', 'الأول الغلطة اللي الكل بيقع فيها: ابني `main.cpp` بس لـ `app`'), run: 'g++ main.cpp -o app', also: 'g\\+\\+ -o app main\\.cpp', prints: "/usr/bin/ld: main.o:main.cpp:(.text+0x1e): undefined reference to `toFahrenheit(double)'\ncollect2: error: ld returned 1 exit status", says: t('The linker never saw `temp.cpp`, so nobody cooked.', 'الـ linker ماشافش `temp.cpp`، فمحدش طبخ.') },
        { ask: t('Build both `.cpp` files into `app`', 'ابني ملفين الـ `.cpp` لـ `app`'), run: 'g++ main.cpp temp.cpp -o app', also: 'g\\+\\+ (?:temp\\.cpp main\\.cpp -o app|-o app main\\.cpp temp\\.cpp|-o app temp\\.cpp main\\.cpp|\\*\\.cpp -o app|-o app \\*\\.cpp)', prints: '', says: t('`g++ *.cpp -o app` works too: the `*` means "every file ending in .cpp".', 'و`g++ *.cpp -o app` تنفع كمان: الـ `*` يعني "كل ملف آخره .cpp".') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: '212', says: t('Boiling water, in American.', 'ميه مغلية، بالأمريكاني.') },
      ],
      done: t('With ten files this gets boring. Later in this chapter **CMake** does it for you.', 'مع عشر ملفات الموضوع بيبقى ممل. قدام في الفصل ده **CMake** هيعملهالك.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`.h` promises, `.cpp` does the work.', '`.h` بيوعد، و`.cpp` بيعمل الشغل.'),
        t('Your files in `" "`, libraries in `< >`.', 'ملفاتك بـ `" "`، والمكتبات بـ `< >`.'),
        t('Include your header in its own `.cpp` too.', 'اعمل include للـ header في الـ `.cpp` بتاعه كمان.'),
        t('Build **all** `.cpp` files, never the headers.', 'ابني **كل** ملفات الـ `.cpp`، ومش الـ headers أبدًا.'),
      ],
      next: t('Next: the traps hiding in headers.', 'اللي جاي: الفخاخ اللي مستخبية في الـ headers.'),
    },
  ],
};
