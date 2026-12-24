import type { Lesson } from '../types.ts';
import { cpp, files, p, t } from '../write.ts';

const SIZE = cpp`const int SIDE = 4;`;
const SQUARE = cpp`#include "size.h"

int area();`;
const SQUARE_CPP = cpp`#include "square.h"

int area() {
  return SIDE * SIDE;
}`;
const TWICE_MAIN = cpp`#include <iostream>
#include "size.h"
#include "square.h"

int main() {
  std::cout << SIDE << " " << area();
  return 0;
}`;

const GREET_MAIN = cpp`#include <iostream>
#include "greet.h"
#include "menu.h"

int main() {
  greet();
  menu();
  return 0;
}`;
const MENU_H = cpp`#pragma once

void menu();`;
const MENU_CPP = cpp`#include <iostream>
#include "greet.h"
#include "menu.h"

void menu() {
  greet();
  std::cout << "Menu\n";
}`;

const SHOP_MAIN = cpp`#include <iostream>
#include "config.h"
#include "shop.h"

int main() {
  std::cout << SHOP_NAME << " " << total(3);
  return 0;
}`;

export const headerRules: Lesson = {
  id: 'c6-header-rules',
  title: t('Headers done right', 'الـ headers على أصولها'),
  shortTitle: 'Header rules',
  goal: t('Avoid "redefinition" and "multiple definition" forever.', 'اخلص من "redefinition" و"multiple definition" للأبد.'),
  xp: 55,
  steps: [
    {
      id: 'twice',
      kind: 'predict',
      title: t('Two copies on one table', 'نسختين على ترابيزة واحدة'),
      body: t('`main.cpp` includes `size.h`. It also includes `square.h`, which itself includes `size.h`. Remember: include means **paste**.', '`main.cpp` عامل include لـ `size.h`. وكمان لـ `square.h`، اللي هو نفسه عامل include لـ `size.h`. وافتكر: include يعني **الزق**.'),
      code: files({ 'main.cpp': TWICE_MAIN, 'size.h': SIZE, 'square.h': SQUARE, 'square.cpp': SQUARE_CPP }),
      options: [
        { screen: '4 16', why: t('That is the plan. But look at `main.cpp` after the pasting: `const int SIDE = 4;` is there twice.', 'دي الخطة. بس تخيّل `main.cpp` بعد اللزق: `const int SIDE = 4;` مكتوبة مرتين.') },
        { label: t('Compile error', 'غلطة من الـ compiler'), why: t('**redefinition**: the same thing is created twice in one file. You never wrote it twice, the pasting did.', '**redefinition**: نفس الحاجة اتعملت مرتين في ملف واحد. إنت ماكتبتهاش مرتين، اللزق هو اللي عملها.') },
        { screen: '8 16', why: t('Two definitions are never added together.', 'التعريفين مابيتجمعوش على بعض.') },
      ],
      answer: 1,
    },
    {
      id: 'once',
      kind: 'code',
      mode: 'fix',
      title: t('Once is enough', 'مرة واحدة كفاية'),
      body: t('Put `#pragma once` as the first line of **both** headers. The screen should be `4 16`.', 'حط `#pragma once` أول سطر في **الاتنين** headers. الشاشة المفروض `4 16`.'),
      start: files({ 'main.cpp': TWICE_MAIN, 'size.h': SIZE, 'square.h': SQUARE, 'square.cpp': SQUARE_CPP }),
      solution: files({ 'main.cpp': TWICE_MAIN, 'size.h': `#pragma once\n\n${SIZE}`, 'square.h': `#pragma once\n${SQUARE}`, 'square.cpp': SQUARE_CPP }),
      hints: [t('It starts with `#` and has no `;`.', 'بتبدأ بـ `#` ومن غير `;`.')],
      check: {
        cases: [{ output: '4 16' }],
        uses: [
          { code: 'size.h: #pragma once', say: t('Protect `size.h`.', 'احمي `size.h`.') },
          { code: 'square.h: #pragma once', say: t('Protect `square.h` too. Every header gets it.', 'احمي `square.h` كمان. كل header بياخدها.') },
        ],
      },
      done: t('It means: "if this file was already pasted into this `.cpp`, skip it". Make it a habit in every header.', 'معناها: "لو الملف ده اتلزق قبل كده في الـ `.cpp` ده، فوّته". خليها عادة في كل header.'),
    },
    {
      id: 'guards',
      kind: 'idea',
      title: t('The old way: include guards', 'الطريقة القديمة: include guards'),
      body: p(
        [
          'In older code you will see three lines instead of one. They do the same job:',
          '- `#ifndef SIZE_H`: if the name `SIZE_H` is **not defined** yet, go on.\n- `#define SIZE_H`: define it now.\n- `#endif`: the end of the part that can be skipped.',
          'The second time, `SIZE_H` already exists, so everything up to `#endif` is skipped. `#pragma once` is not official C++, but every compiler you will meet understands it. Pick either one.',
        ],
        [
          'في الكود القديم هتلاقي 3 سطور بدل سطر. وبيعملوا نفس الشغل:',
          '- `#ifndef SIZE_H`: لو الاسم `SIZE_H` **لسه مش معمول**، كمّل.\n- `#define SIZE_H`: اعمله دلوقتي.\n- `#endif`: نهاية الجزء اللي ممكن يتفوت.',
          'في المرة التانية `SIZE_H` بقى موجود، فكل حاجة لحد `#endif` بتتفوت. و`#pragma once` مش رسمية في C++، بس أي compiler هتقابله فاهمها. اختار أي واحدة.',
        ],
      ),
      code: files({
        'main.cpp': TWICE_MAIN,
        'size.h': `#ifndef SIZE_H\n#define SIZE_H\n\n${SIZE}\n\n#endif`,
        'square.h': `#ifndef SQUARE_H\n#define SQUARE_H\n\n${SQUARE}\n\n#endif`,
        'square.cpp': SQUARE_CPP,
      }),
    },
    {
      id: 'body-in-header',
      kind: 'predict',
      title: t('Cooking on the menu', 'الطبخ على الـ menu'),
      body: t('`greet` is written completely inside `greet.h`. Both `main.cpp` and `menu.cpp` include it. `#pragma once` is there. Is that enough?', '`greet` مكتوبة كاملة جوه `greet.h`. و`main.cpp` و`menu.cpp` الاتنين عاملينله include. و`#pragma once` موجودة. كفاية كده؟'),
      code: files({
        'main.cpp': GREET_MAIN,
        'greet.h': cpp`#pragma once
#include <iostream>

void greet() {
  std::cout << "Hello\n";
}`,
        'menu.h': MENU_H,
        'menu.cpp': MENU_CPP,
      }),
      options: [
        { screen: 'Hello\nHello\nMenu', why: t('`#pragma once` works inside one `.cpp`. But each `.cpp` is compiled alone, and each gets its own copy of `greet`.', '`#pragma once` بتشتغل جوه `.cpp` واحد. بس كل `.cpp` بيتعمله compile لوحده، وكل واحد بياخد نسخة من `greet`.') },
        { label: t('Linker error', 'غلطة من الـ linker'), why: t('**multiple definition of greet**: both object files contain the function, and the linker does not know which one to take.', '**multiple definition of greet**: الـ 2 object files فيهم الدالة، والـ linker مش عارف ياخد أنهي.') },
        { screen: 'Hello\nMenu', why: t('No call is ever left out.', 'مفيش نداء بيتفوت.') },
      ],
      answer: 1,
    },
    {
      id: 'move-body',
      kind: 'code',
      mode: 'fix',
      title: t('Back to the kitchen', 'رجّعها المطبخ'),
      body: t('Leave only the promise in `greet.h`, and write the function in `greet.cpp`. The screen: `Hello`, `Hello`, `Menu`, each on its own line.', 'سيب الوعد بس في `greet.h`، واكتب الدالة في `greet.cpp`. الشاشة: `Hello` و`Hello` و`Menu`، كل واحدة في سطر.'),
      start: files({
        'greet.h': cpp`#pragma once
#include <iostream>

void greet() {
  std::cout << "Hello\n";
}`,
        'greet.cpp': '#include "greet.h"\n',
        'main.cpp': GREET_MAIN,
        'menu.h': MENU_H,
        'menu.cpp': MENU_CPP,
      }),
      solution: files({
        'greet.h': cpp`#pragma once

void greet();`,
        'greet.cpp': cpp`#include <iostream>
#include "greet.h"

void greet() {
  std::cout << "Hello\n";
}`,
        'main.cpp': GREET_MAIN,
        'menu.h': MENU_H,
        'menu.cpp': MENU_CPP,
      }),
      hints: [t('Header: `void greet();`', 'الـ header: `void greet();`'), t('The `#include <iostream>` moves to `greet.cpp` too, because that is where `std::cout` is used.', 'الـ `#include <iostream>` هتتنقل لـ `greet.cpp` هي كمان، لأن `std::cout` مستخدمة هناك.')],
      check: { cases: [{ output: 'Hello\nHello\nMenu' }], uses: [{ code: 'greet.cpp: void greet() {', say: t('Write the function in `greet.cpp`.', 'اكتب الدالة في `greet.cpp`.') }] },
      done: t('The rule: **promise as often as you like, define exactly once**. C++ people call it the **One Definition Rule**.', 'القاعدة: **اوعد زي ما تحب، بس عرّف مرة واحدة بالظبط**. بتوع C++ بيسموها **One Definition Rule**.'),
    },
    {
      id: 'inline',
      kind: 'idea',
      title: t('The exception: inline', 'الاستثناء: inline'),
      body: p(
        [
          'For a tiny one-line function, two files feel silly. Write `inline` in front of it, and it may live in the header.',
          '`inline` tells the linker: "you will find this in several files. They are all the same, just take one."',
          'The same word works for constants. `inline constexpr int MAX = 10;` is the modern way to share a constant with the whole project. `constexpr` is like `const`, with a stronger promise: the value is already known while building.',
        ],
        [
          'لو الدالة سطر واحد، ملفين ليها كتير أوي. اكتب قبلها `inline` وساعتها ينفع تعيش في الـ header.',
          '`inline` بتقول للـ linker: "هتلاقي دي في كذا ملف. كلهم زي بعض، خد أي واحدة."',
          'ونفس الكلمة بتنفع مع الثوابت. `inline constexpr int MAX = 10;` دي الطريقة الحديثة عشان تشارك constant مع المشروع كله. و`constexpr` زي `const` بس بوعد أقوى: القيمة معروفة من وقت الـ build.',
        ],
      ),
      code: files({
        'main.cpp': cpp`#include <iostream>
#include "tools.h"

int main() {
  std::cout << square(MAX);
  return 0;
}`,
        'tools.h': cpp`#pragma once

inline constexpr int MAX = 10;

inline int square(int x) {
  return x * x;
}`,
      }),
    },
    {
      id: 'config',
      kind: 'code',
      mode: 'write',
      title: t('One file for the settings', 'ملف واحد للإعدادات'),
      body: t('Both files need the same two values. Write them in `config.h` as `inline constexpr` or `inline const`:\n\n- `PRICE`, an `int` with the value 25\n- `SHOP_NAME`, a `std::string` with the value `Koshary`\n\nThe screen: `Koshary 75`.', 'الملفين محتاجين نفس القيمتين. اكتبهم في `config.h` بـ `inline constexpr` أو `inline const`:\n\n- `PRICE` من نوع `int` وقيمته 25\n- `SHOP_NAME` من نوع `std::string` وقيمته `Koshary`\n\nالشاشة: `Koshary 75`.'),
      start: files({
        'config.h': '#pragma once\n#include <string>\n\n// PRICE and SHOP_NAME\n',
        'main.cpp': SHOP_MAIN,
        'shop.h': '#pragma once\n\nint total(int tickets);',
        'shop.cpp': '#include "shop.h"\n#include "config.h"\n\nint total(int tickets) {\n  return tickets * PRICE;\n}',
      }),
      solution: files({
        'config.h': '#pragma once\n#include <string>\n\ninline constexpr int PRICE = 25;\ninline const std::string SHOP_NAME = "Koshary";',
        'main.cpp': SHOP_MAIN,
        'shop.h': '#pragma once\n\nint total(int tickets);',
        'shop.cpp': '#include "shop.h"\n#include "config.h"\n\nint total(int tickets) {\n  return tickets * PRICE;\n}',
      }),
      hints: [t('`inline constexpr int PRICE = 25;`', '`inline constexpr int PRICE = 25;`'), t('For the text use `inline const std::string SHOP_NAME = "Koshary";`', 'وللنص استخدم `inline const std::string SHOP_NAME = "Koshary";`')],
      check: { cases: [{ output: 'Koshary 75' }], uses: [{ code: 'config.h: inline', say: t('Write `inline` in front, so every file may include it.', 'اكتب `inline` قدامهم، عشان أي ملف يقدر يعملهم include.') }] },
      done: t('Every setting of the project in one place. Change the price there, and the whole program knows.', 'كل إعدادات المشروع في مكان واحد. غيّر السعر هناك، والبرنامج كله يعرف.'),
    },
    {
      id: 'own-includes',
      kind: 'code',
      mode: 'fix',
      title: t('Bring your own things', 'هات حاجتك معاك'),
      body: t('`names.h` uses `std::string`, but relies on somebody else having included it. Run it: it breaks, only because of the **order** of the includes in `main.cpp`. Fix the header itself, so it works in any order. The screen: `Hi Nour`.', '`names.h` بيستخدم `std::string`، بس معتمد إن حد تاني عملها include. شغّلها: هتبوظ بس بسبب **ترتيب** الـ includes في `main.cpp`. صلّح الـ header نفسه عشان يشتغل بأي ترتيب. الشاشة: `Hi Nour`.'),
      start: files({
        'main.cpp': cpp`#include "names.h"
#include <iostream>
#include <string>

int main() {
  std::cout << greeting("Nour");
  return 0;
}`,
        'names.h': '#pragma once\n\nstd::string greeting(const std::string& name);',
        'names.cpp': '#include <string>\n#include "names.h"\n\nstd::string greeting(const std::string& name) {\n  return "Hi " + name;\n}',
      }),
      solution: files({
        'main.cpp': cpp`#include "names.h"
#include <iostream>
#include <string>

int main() {
  std::cout << greeting("Nour");
  return 0;
}`,
        'names.h': '#pragma once\n#include <string>\n\nstd::string greeting(const std::string& name);',
        'names.cpp': '#include <string>\n#include "names.h"\n\nstd::string greeting(const std::string& name) {\n  return "Hi " + name;\n}',
      }),
      hints: [t('A file that uses `std::string` includes `<string>` itself.', 'الملف اللي بيستخدم `std::string` يعمل include لـ `<string>` بنفسه.')],
      check: { cases: [{ output: 'Hi Nour' }], uses: [{ code: 'names.h: #include <string>', say: t('Fix `names.h`, not the order in `main.cpp`.', 'صلّح `names.h`، مش الترتيب في `main.cpp`.') }] },
      done: t('Each file includes what **it** uses. Then the order stops mattering.', 'كل ملف يعمل include للي **هو** بيستخدمه. وساعتها الترتيب مابيفرقش.'),
    },
    {
      id: 'checklist',
      kind: 'idea',
      title: t('What goes where', 'إيه يروح فين'),
      body: p(
        [
          '**In the header:** `#pragma once`, the includes it needs, declarations, `inline` constants, tiny `inline` functions, and your own types (you will make some very soon).',
          '**In the source file:** the functions themselves, and helpers nobody else should see. Put `static` in front of such a helper and it stays private to its file.',
          '**Never in a header:** `using namespace std;`. Everyone who includes your header would get it too, without asking for it.',
        ],
        [
          '**في الـ header:** ‏`#pragma once`، والـ includes اللي محتاجها، والـ declarations، والثوابت الـ `inline`، والدوال الـ `inline` الصغننة، والأنواع بتاعتك (هتعمل منها قريب جدًا).',
          '**في الـ source file:** الدوال نفسها، والدوال المساعدة اللي محدش تاني المفروض يشوفها. حط `static` قبل المساعدة وهتفضل خاصة بالملف بتاعها.',
          '**ممنوع في الـ header:** ‏`using namespace std;`. أي حد هيعمل include للـ header بتاعك هياخدها غصب عنه.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Every header starts with `#pragma once`.', 'كل header بيبدأ بـ `#pragma once`.'),
        t('**redefinition**: twice in one file. **multiple definition**: in two files.', '**redefinition**: مرتين في ملف واحد. **multiple definition**: في ملفين.'),
        t('Function bodies go in the `.cpp`, unless they are `inline`.', 'جسم الدالة في الـ `.cpp`، إلا لو `inline`.'),
        t('Include what you use. No `using namespace` in headers.', 'اعمل include للي بتستخدمه. ومفيش `using namespace` في الـ headers.'),
      ],
      next: t('Next: what if two files choose the same name?', 'اللي جاي: لو ملفين اختاروا نفس الاسم؟'),
    },
  ],
};
