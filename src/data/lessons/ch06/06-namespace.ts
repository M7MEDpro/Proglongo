import type { Lesson } from '../types.ts';
import { cpp, files, mainWith, p, program, t } from '../write.ts';

export const namespaces: Lesson = {
  id: 'c6-namespace',
  title: t('Namespaces: last names for code', 'الـ namespaces: اسم عيلة للكود'),
  shortTitle: 'Namespaces',
  goal: t('Keep names from crashing into each other, and finally understand std::.', 'امنع الأسماء تخبط في بعض، وافهم أخيرًا يعني إيه std::.'),
  xp: 50,
  steps: [
    {
      id: 'two-omars',
      kind: 'idea',
      title: t('Two people called Omar', 'اتنين اسمهم عمر'),
      body: p(
        [
          'There are two boys called Omar in the class. The teacher says "Omar Ali" and "Omar Samy", and everybody knows who is meant.',
          'Code has the same problem. Your game has a function `start()` for the music and another `start()` for the timer. A **namespace** is the last name: `music::start()` and `timer::start()`.',
          'You have used one since the first lesson. `std::cout` is the `cout` of the family `std`, the **st**an**d**ard library.',
        ],
        [
          'في الفصل فيه اتنين اسمهم عمر. المدرس بيقول "عمر علي" و"عمر سامي"، والكل عارف مين المقصود.',
          'الكود عنده نفس المشكلة. لعبتك فيها دالة `start()` للمزيكا و`start()` تانية للعداد. الـ **namespace** هو اسم العيلة: `music::start()` و`timer::start()`.',
          'وإنت بتستخدم واحدة من أول درس. `std::cout` هي `cout` اللي من عيلة `std`، يعني المكتبة الأساسية (standard).',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Same name, different family', 'نفس الاسم، وعيلة تانية'),
      body: t('Two functions called `start`. Watch which one each line jumps to.', 'دالتين اسمهم `start`. بص كل سطر بينط على أنهي واحدة.'),
      code: program(cpp`namespace music {
void start() {
  std::cout << "la la la\n";
}
}

namespace timer {
void start() {
  std::cout << "3, 2, 1\n";
}
}`, cpp`timer::start();
music::start();`),
      after: t('There is no `;` after the closing `}` of a namespace.', 'مفيش `;` بعد الـ `}` اللي بتقفل الـ namespace.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('Read the two colons', 'اقرا النقطتين والنقطتين'),
      body: t('`::` means "from the family".', '`::` يعني "اللي من عيلة".'),
      parts: [
        { code: 'music', name: t('The namespace', 'الـ namespace'), says: t('Where to look.', 'تدوّر فين.') },
        { code: '::', name: t('Scope operator', 'علامة الـ scope'), says: t('"...the one inside".', '"...اللي جواها".') },
        { code: 'start', name: t('The name', 'الاسم'), says: t('What to look for there: a function, a constant or a type.', 'تدوّر على إيه هناك: دالة أو constant أو نوع.') },
        { code: '();', name: t('The call', 'النداء'), says: t('The same as always.', 'زي كل مرة.') },
      ],
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Make a family', 'اعمل عيلة'),
      body: t('Put two functions `area` in two namespaces:\n\n- `square::area(side)` returns side times side\n- `circle::area(radius)` returns `3.14 * radius * radius`\n\nBoth work with `double`. The screen: `9 12.56`.', 'حط دالتين اسمهم `area` في 2 namespaces:\n\n- `square::area(side)` بترجّع الضلع في نفسه\n- `circle::area(radius)` بترجّع `3.14 * radius * radius`\n\nالاتنين بـ `double`. الشاشة: `9 12.56`.'),
      start: program(cpp`// namespace square

// namespace circle`, cpp`std::cout << square::area(3) << " " << circle::area(2);`),
      solution: program(cpp`namespace square {
double area(double side) {
  return side * side;
}
}

namespace circle {
double area(double radius) {
  return 3.14 * radius * radius;
}
}`, cpp`std::cout << square::area(3) << " " << circle::area(2);`),
      hints: [t('`namespace square { ... }` with the whole function inside.', '`namespace square { ... }` والدالة كلها جواها.')],
      check: { cases: [{ output: '9 12.56' }], calls: [{ code: 'std::cout << square::area(1.5) << " " << circle::area(10);', prints: '2.25 314' }] },
      done: t('Both take one `double`, so overloading could not tell them apart. The family name can.', 'الاتنين بياخدوا `double` واحد، فالـ overloading ماكانش هيفرّق بينهم. اسم العيلة بيفرّق.'),
    },
    {
      id: 'inside',
      kind: 'predict',
      title: t('At home you use first names', 'في البيت بننادي بالاسم الأول'),
      body: t('`report` calls `points()` without a last name. Which one does it get?', '`report` بتنادي `points()` من غير اسم عيلة. هتجيلها أنهي واحدة؟'),
      code: program(cpp`int points() {
  return 1;
}

namespace game {
int points() {
  return 50;
}

int report() {
  return points();
}
}`, cpp`std::cout << points() << " " << game::report();`),
      options: [
        { screen: '1 1', why: t('Inside `game`, C++ looks at home first and finds `game::points`.', 'جوه `game`، ‏C++ بتدوّر في البيت الأول، وبتلاقي `game::points`.') },
        { screen: '50 50', why: t('`main` is not a member of the family, so there `points()` is the one outside.', '`main` مش من العيلة، فـ `points()` عندها هي اللي بره.') },
        { screen: '1 50', why: t('Inside the namespace, its own names come first. Outside, you need the last name.', 'جوه الـ namespace أسماؤها ليها الأولوية. وبره لازم اسم العيلة.') },
      ],
      answer: 2,
    },
    {
      id: 'using',
      kind: 'idea',
      title: t('Shortcuts, from good to risky', 'اختصارات، من الحلو للخطر'),
      body: p(
        [
          '- `using std::cout;` lets you write `cout`, only this one name. Fine, best inside a function.\n- `using Grid = std::vector<std::vector<int>>;` gives a long type a short name. Very useful.\n- `using namespace std;` drops the last name of the **whole** library: thousands of names.',
          'You will see `using namespace std;` in many tutorials and in competitions, because it is less typing. In a real project it brings back the exact problem namespaces were made for.',
        ],
        [
          '- `using std::cout;` بتخليك تكتب `cout`، الاسم ده بس. تمام، والأحسن تبقى جوه دالة.\n- `using Grid = std::vector<std::vector<int>>;` بتدي نوع طويل اسم قصير. مفيدة جدًا.\n- `using namespace std;` بتشيل اسم العيلة من المكتبة **كلها**: آلاف الأسماء.',
          'هتلاقي `using namespace std;` في شروحات كتير وفي المسابقات عشان كتابتها أقل. بس في مشروع حقيقي بترجّع نفس المشكلة اللي الـ namespaces اتعملت عشانها.',
        ],
      ),
      code: mainWith('vector')`
using std::cout;
using Grid = std::vector<std::vector<int>>;
Grid seats(2, std::vector<int>(3));
cout << seats.size() << " rows";`,
    },
    {
      id: 'crash',
      kind: 'code',
      mode: 'fix',
      title: t('Which Omar?', 'أنهي عمر؟'),
      body: t('Both families were opened with `using namespace`, and now nobody knows which `size` is meant. Remove both `using` lines and write the last names. The screen: `7 42`: first the shoe, then the shirt.', 'العيلتين اتفتحوا بـ `using namespace`، ودلوقتي محدش عارف أنهي `size` المقصودة. شيل سطرين الـ `using` واكتب أسماء العيلة. الشاشة: `7 42`: الجزمة الأول، وبعدها القميص.'),
      start: program(cpp`namespace shoe {
int size() {
  return 7;
}
}

namespace shirt {
int size() {
  return 42;
}
}

using namespace shoe;
using namespace shirt;`, cpp`std::cout << size() << " " << size();`),
      solution: program(cpp`namespace shoe {
int size() {
  return 7;
}
}

namespace shirt {
int size() {
  return 42;
}
}`, cpp`std::cout << shoe::size() << " " << shirt::size();`),
      hints: [t('`shoe::size()` and `shirt::size()`', '`shoe::size()` و`shirt::size()`')],
      check: { cases: [{ output: '7 42' }], uses: [{ code: 'shoe::size()', say: t('Say which family you mean.', 'قول تقصد أنهي عيلة.') }] },
      done: t('The word for this error is **ambiguous**: there are two answers, and C++ refuses to guess.', 'الغلطة دي اسمها **ambiguous**: فيه إجابتين، وC++ رافضة تخمّن.'),
    },
    {
      id: 'files',
      kind: 'code',
      mode: 'fix',
      title: t('Over two files', 'على ملفين'),
      body: t('The header opens `namespace bank` and promises `addInterest`. But the source file writes a function **without** the family, so the linker cannot find it. Fix `bank.cpp`. The screen: `110`.', 'الـ header فاتح `namespace bank` وواعد بـ `addInterest`. بس الـ source file كاتب الدالة **من غير** العيلة، فالـ linker مش لاقيها. صلّح `bank.cpp`. الشاشة: `110`.'),
      start: files({
        'bank.cpp': cpp`#include "bank.h"

int addInterest(int money, int percent) {
  return money + money * percent / 100;
}`,
        'bank.h': cpp`#pragma once

namespace bank {
int addInterest(int money, int percent);
}`,
        'main.cpp': cpp`#include <iostream>
#include "bank.h"

int main() {
  std::cout << bank::addInterest(100, 10);
  return 0;
}`,
      }),
      solution: files({
        'bank.cpp': cpp`#include "bank.h"

int bank::addInterest(int money, int percent) {
  return money + money * percent / 100;
}`,
        'bank.h': cpp`#pragma once

namespace bank {
int addInterest(int money, int percent);
}`,
        'main.cpp': cpp`#include <iostream>
#include "bank.h"

int main() {
  std::cout << bank::addInterest(100, 10);
  return 0;
}`,
      }),
      hints: [t('Two ways work: `int bank::addInterest(...)`, or wrap the function in `namespace bank { }` again.', 'فيه طريقتين: `int bank::addInterest(...)`، أو لف الدالة في `namespace bank { }` تاني.')],
      check: { cases: [{ output: '110' }], calls: [{ code: 'std::cout << bank::addInterest(200, 5);', prints: '210' }] },
      done: t('A namespace can be opened again and again, in as many files as you like. `std` is spread over hundreds.', 'الـ namespace ممكن تتفتح تاني وتالت، وفي أي عدد ملفات. `std` متوزعة على مئات الملفات.'),
    },
    {
      id: 'nested',
      kind: 'code',
      mode: 'play',
      title: t('Families inside families', 'عيلة جوه عيلة'),
      body: t('Big projects nest them: `game::sound::beep()`. Add a second function to `game::sound`, call it from `main`, and make the program print something new.', 'المشاريع الكبيرة بتحطهم جوه بعض: `game::sound::beep()`. ضيف دالة تانية في `game::sound` وناديها من `main`، وخلي البرنامج يطبع حاجة جديدة.'),
      start: program(cpp`namespace game::sound {
void beep() {
  std::cout << "beep\n";
}
}`, cpp`game::sound::beep();`),
      solution: program(cpp`namespace game::sound {
void beep() {
  std::cout << "beep\n";
}

void boom() {
  std::cout << "BOOM\n";
}
}`, cpp`game::sound::beep();
game::sound::boom();`),
      hints: [t('Write it under `beep`, before the `}` that closes the namespace.', 'اكتبها تحت `beep`، قبل الـ `}` اللي بتقفل الـ namespace.')],
      check: { differentFrom: 'beep' },
      done: t('`namespace game::sound { }` is a shortcut for one inside the other.', '`namespace game::sound { }` اختصار لواحدة جوه التانية.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`namespace x { }` gives everything inside a last name.', '`namespace x { }` بتدي كل اللي جواها اسم عيلة.'),
        t('Outside write `x::name`, inside just `name`.', 'بره تكتب `x::name`، وجوه `name` بس.'),
        t('`using x = ...` shortens a long type.', '`using x = ...` بتختصر نوع طويل.'),
        t('Avoid `using namespace`, above all in headers.', 'ابعد عن `using namespace`، وخصوصًا في الـ headers.'),
      ],
      next: t('Next: your own type, made of names.', 'اللي جاي: نوع بتاعك إنت، معمول من أسماء.'),
    },
  ],
};
