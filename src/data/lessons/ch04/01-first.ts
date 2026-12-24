import type { Lesson } from '../types.ts';
import { cpp, program, t } from '../write.ts';

export const firstFunction: Lesson = {
  id: 'c4-first',
  title: t('Your own functions', 'دوال من صنعك'),
  shortTitle: 'Your own functions',
  goal: t('Give a piece of work a name, then use it as often as you like.', 'سمّي حتة شغل باسم، واستخدمها كل ما تحتاجها.'),
  xp: 50,
  steps: [
    {
      id: 'jump',
      kind: 'watch',
      title: t('Jump there, come back', 'نط هناك وارجع'),
      body: t('You already use functions other people wrote, like `std::sqrt`. This program has one of its own, called `line`. Step through and watch the marked line **jump** up into it, then come back to where it was.', 'إنت بتستخدم دوال كتبها ناس تانية من زمان، زي `std::sqrt`. البرنامج ده فيه دالة خاصة بيه اسمها `line`. امشي خطوة خطوة وراقب السطر المتعلّم وهو **بينط** لجواها، وبعدين يرجع مكانه.'),
      code: program(
        cpp`void line() {
  std::cout << "------------\n";
}`,
        cpp`line();
std::cout << "    MENU\n";
line();`,
      ),
      after: t('`main` ran first, even though `line` is written above it. A function does nothing by itself. It waits until someone calls its name.', '`main` اشتغلت الأول، مع إن `line` مكتوبة فوقها. الدالة لوحدها مش بتعمل حاجة. بتستنى لحد ما حد ينادي اسمها.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('How to write one', 'بتتكتب إزاي'),
      body: t('Look closely: `int main() { }` has exactly the same shape. `main` was a function all along.', 'بص كويس: `int main() { }` نفس الشكل بالظبط. يعني `main` كانت دالة من الأول.'),
      parts: [
        { code: 'void ', name: t('What comes back', 'بترجع إيه'), says: t('`void` means nothing comes back. This function does something, and that is all.', '`void` يعني مفيش حاجة بترجع. الدالة دي بتعمل شغلانة وخلاص.') },
        { code: 'sayHi', name: t('The name', 'الاسم'), says: t('You choose it. Start with a verb, because a function **does** something: `printMenu`, `drawBox`.', 'إنت اللي بتختاره. ابدأه بفعل، عشان الدالة **بتعمل** حاجة: `printMenu` أو `drawBox`.') },
        { code: '()', name: t('What it needs', 'محتاجة إيه'), says: t('Empty: it needs nothing from you. The next lesson fills these brackets.', 'فاضية: مش محتاجة منك حاجة. الدرس الجاي هنملا القوسين دول.') },
        { code: ' { ', name: t('Open', 'فتحة'), says: t('No `;` before it. That would cut the function off from its own work.', 'من غير `;` قبلها، عشان ماتفصلش الدالة عن شغلها.') },
        { code: 'std::cout << "Hi!\\n";', name: t('The body', 'الـ body'), says: t('Any code you like: variables, loops, even calls to other functions.', 'أي كود يعجبك: متغيرات أو loops أو حتى تنادي دوال تانية.') },
        { code: ' }', name: t('Close', 'قفلة'), says: t('When it gets here, the program goes back to the line that called it.', 'لما توصل هنا، البرنامج بيرجع للسطر اللي نادى الدالة.') },
      ],
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('Who speaks first?', 'مين يتكلم الأول؟'),
      body: t('Two functions, three calls.', 'دالتين، وتلات نداءات.'),
      code: program(
        cpp`void knock() {
  std::cout << "Knock ";
}

void answer() {
  std::cout << "Who? ";
}`,
        cpp`answer();
knock();
knock();`,
      ),
      options: [
        { screen: 'Knock Who? ', why: t('That is the order they are **written** in. Writing a function does not run it.', 'ده الترتيب اللي **مكتوبين** بيه. كتابة الدالة مش بتشغّلها.') },
        { screen: 'Who? Knock Knock ', why: t('The order of the **calls** in `main` decides, and you can call the same one twice.', 'ترتيب **النداءات** جوه `main` هو اللي بيحكم، وتقدر تنادي نفس الدالة مرتين.') },
        { screen: 'Knock Knock Who? ', why: t('Look at the first line inside `main`.', 'بص على أول سطر جوه `main`.') },
      ],
      answer: 1,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Write your first one', 'اكتب أول واحدة'),
      body: t('`main` calls `cheer` three times, but nobody wrote it. Write it above `main`. Each call prints `Go team!` and a new line.', '`main` بتنادي `cheer` تلات مرات، بس محدش كتبها. اكتبها فوق `main`. كل نداء يطبع `Go team!` وسطر جديد.'),
      start: program(
        cpp`// Write cheer here`,
        cpp`cheer();
cheer();
cheer();`,
      ),
      solution: program(
        cpp`void cheer() {
  std::cout << "Go team!\n";
}`,
        cpp`cheer();
cheer();
cheer();`,
      ),
      hints: [
        t('The first line is `void cheer() {`.', 'أول سطر `void cheer() {`.'),
        t('Inside it goes one `std::cout` line. Then close with `}`.', 'جواها سطر `std::cout` واحد. وبعدين اقفل بـ `}`.'),
      ],
      check: { cases: [{ output: 'Go team!\nGo team!\nGo team!' }], calls: [{ code: 'cheer();', prints: 'Go team!' }] },
      done: t('Want to change the cheer? Change it in one place, and all three calls follow.', 'عايز تغيّر الهتاف؟ هتغيّره في مكان واحد، والتلات نداءات هيتغيروا معاه.'),
    },
    {
      id: 'slips',
      kind: 'code',
      mode: 'fix',
      title: t('Two small slips', 'غلطتين صغيرين'),
      body: t('This should print `Open` then `Closed`. Fix one, run, then read the next message.', 'المفروض يطبع `Open` وبعدها `Closed`. صلّح واحدة، وشغّل، واقرا الرسالة اللي بعدها.'),
      start: program(
        cpp`void open();
{
  std::cout << "Open\n";
}

void close() {
  std::cout << "Closed\n";
}`,
        cpp`open();
close;`,
      ),
      solution: program(
        cpp`void open() {
  std::cout << "Open\n";
}

void close() {
  std::cout << "Closed\n";
}`,
        cpp`open();
close();`,
      ),
      hints: [
        t('Look at the end of the first line of `open`.', 'بص على آخر أول سطر في `open`.'),
        t('A call always has `()`, even when they are empty.', 'النداء لازم يبقى فيه `()`، حتى لو فاضيين.'),
      ],
      check: { cases: [{ output: 'Open\nClosed' }] },
      done: t('Be careful with the second one. On your own computer, `close;` compiles with only a warning and quietly does nothing.', 'خد بالك من التانية. على جهازك `close;` بتعدّي بتحذير بس، ومش بتعمل أي حاجة ومن غير ما تقولك.'),
    },
    {
      id: 'below',
      kind: 'predict',
      title: t('Written underneath', 'مكتوبة تحت'),
      body: t('The same kind of function, but this time it comes after `main`.', 'نفس نوع الدالة، بس المرة دي مكتوبة بعد `main`.'),
      code: cpp`#include <iostream>

int main() {
  sayHi();
  return 0;
}

void sayHi() {
  std::cout << "Hi";
}
`,
      options: [
        { screen: 'Hi', why: t('It would be nice, but the compiler reads the file once, from top to bottom.', 'كان نفسنا، بس الـ compiler بيقرا الملف مرة واحدة من فوق لتحت.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('At line 4 the compiler has never heard of `sayHi`.', 'في سطر 4 الـ compiler عمره ما سمع عن `sayHi`.') },
      ],
      answer: 1,
    },
    {
      id: 'promise',
      kind: 'code',
      mode: 'fix',
      title: t('Promise now, write later', 'اوعد دلوقتي واكتب بعدين'),
      body: t('You could move `sayHi` up. Or you can keep `main` on top and make a promise: copy the first line of the function above `main` and end it with `;`.\n\n`void sayHi();`\n\nThat is called a **prototype**. Add it here.', 'ممكن تنقل `sayHi` فوق. وممكن تسيب `main` في الأول وتدّي وعد: انسخ أول سطر من الدالة فوق `main` واقفله بـ `;`.\n\n`void sayHi();`\n\nده اسمه **prototype**. ضيفه هنا.'),
      start: cpp`#include <iostream>

int main() {
  sayHi();
  return 0;
}

void sayHi() {
  std::cout << "Hi";
}
`,
      solution: cpp`#include <iostream>

void sayHi();

int main() {
  sayHi();
  return 0;
}

void sayHi() {
  std::cout << "Hi";
}
`,
      hints: [t('One line, between `#include` and `main`.', 'سطر واحد بين `#include` و`main`.'), t('Here the `;` is right: there is no `{ }` after it.', 'هنا الـ `;` صح، عشان مفيش `{ }` بعدها.')],
      check: { cases: [{ output: 'Hi' }], calls: [{ code: 'sayHi();', prints: 'Hi' }] },
      done: t('Big programs work this way: `main` first, like a table of contents, and the details below.', 'البرامج الكبيرة ماشية كده: `main` في الأول زي الفهرس، والتفاصيل تحت.'),
    },
    {
      id: 'inside',
      kind: 'code',
      mode: 'write',
      title: t('A function that uses another', 'دالة بتستخدم دالة'),
      body: t('`line` is ready. Write `sign`, which uses `line` twice and prints this:\n\n`==========`\n`   OPEN`\n`==========`\n\nThere are three spaces before `OPEN`.', '`line` جاهزة. اكتب `sign`، وخليها تستخدم `line` مرتين وتطبع ده:\n\n`==========`\n`   OPEN`\n`==========`\n\nفيه تلات مسافات قبل `OPEN`.'),
      start: program(
        cpp`void line() {
  std::cout << "==========\n";
}

// Write sign here`,
        cpp`sign();`,
      ),
      solution: program(
        cpp`void line() {
  std::cout << "==========\n";
}

void sign() {
  line();
  std::cout << "   OPEN\n";
  line();
}`,
        cpp`sign();`,
      ),
      hints: [t('Inside `sign`, call `line();` the same way `main` would.', 'جوه `sign` نادي `line();` زي ما `main` بتعمل.')],
      check: { cases: [{ output: '==========\n   OPEN\n==========' }], calls: [{ code: 'sign();\n  sign();', prints: '==========\n   OPEN\n==========\n==========\n   OPEN\n==========' }] },
      done: t('Step through it: `main` waits for `sign`, and `sign` waits for `line`. Each one goes back to whoever called it.', 'امشي خطوة خطوة: `main` مستنية `sign`، و`sign` مستنية `line`. وكل واحدة بترجع للي ناداها.'),
    },
    {
      id: 'song',
      kind: 'code',
      mode: 'fix',
      title: t('Challenge: stop repeating', 'تحدي: بطّل تكرار'),
      body: t('This song prints fine, but the chorus is copied twice. Put it in a function called `chorus` and call it. The screen must stay the same.', 'الأغنية دي بتتطبع صح، بس الـ chorus منسوخ مرتين. حطه في دالة اسمها `chorus` وناديها. والشاشة لازم تفضل زي ما هي.'),
      start: program(
        cpp`// Write chorus here`,
        cpp`std::cout << "I wrote a bug\n";
std::cout << "  La la la\n";
std::cout << "  Compile again\n";
std::cout << "I fixed the bug\n";
std::cout << "  La la la\n";
std::cout << "  Compile again\n";`,
      ),
      solution: program(
        cpp`void chorus() {
  std::cout << "  La la la\n";
  std::cout << "  Compile again\n";
}`,
        cpp`std::cout << "I wrote a bug\n";
chorus();
std::cout << "I fixed the bug\n";
chorus();`,
      ),
      hints: [t('Cut the two chorus lines and paste them inside `void chorus() { }`.', 'اعمل cut لسطرين الـ chorus وحطهم جوه `void chorus() { }`.'), t('Then write `chorus();` in both places.', 'وبعدين اكتب `chorus();` في المكانين.')],
      check: { cases: [{ output: 'I wrote a bug\n  La la la\n  Compile again\nI fixed the bug\n  La la la\n  Compile again' }], calls: [{ code: 'chorus();', prints: '  La la la\n  Compile again' }] },
      done: t('Changing how code is written without changing what it does is called **refactoring**. Programmers do it every day.', 'لما تغيّر شكل الكود من غير ما تغيّر اللي بيعمله، ده اسمه **refactoring**. والمبرمجين بيعملوه كل يوم.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`void name() { ... }` creates a function. `name();` runs it.', '`void name() { ... }` بتعمل الدالة، و`name();` بتشغّلها.'),
        t('Calls decide the order, not where the functions are written.', 'اللي بيحدد الترتيب هو النداء، مش مكان كتابة الدالة.'),
        t('The compiler must see a function, or its prototype, before the first call.', 'الـ compiler لازم يشوف الدالة أو الـ prototype بتاعها قبل أول نداء.'),
        t('Copied the same lines twice? That is a function waiting for a name.', 'نسخت نفس السطور مرتين؟ دي دالة مستنية اسم.'),
      ],
      next: t('Next: functions that work on what you give them.', 'اللي جاي: دوال بتشتغل على اللي تديهولها.'),
    },
  ],
};
