import type { Lesson } from '../types.ts';
import { cpp, program, t } from '../write.ts';

export const scope: Lesson = {
  id: 'c4-scope',
  title: t('Scope: who can see what', 'الـ scope: مين شايف إيه'),
  shortTitle: 'Scope',
  goal: t('Know which variables a function can reach, and share values the right way.', 'اعرف الدالة تقدر توصل لأنهي متغيرات، وشارك القيم بالطريقة الصح.'),
  xp: 50,
  steps: [
    {
      id: 'rooms',
      kind: 'watch',
      title: t('Every function has its own room', 'كل دالة ليها أوضتها'),
      body: t('Both functions have a variable called `x`. Watch **Memory**: is it one box or two?', 'الدالتين عندهم متغير اسمه `x`. راقب **الذاكرة**: ده صندوق واحد ولا اتنين؟'),
      code: program(
        cpp`void visit() {
  int x = 99;
  std::cout << "visit: " << x << "\n";
}`,
        cpp`int x = 1;
visit();
std::cout << "main: " << x;`,
      ),
      after: t('Two boxes in two rooms. While `visit` runs, the `x` of `main` waits untouched. The part of the program where a name works is its **scope**.', 'صندوقين في أوضتين. طول ما `visit` شغالة، `x` بتاعة `main` مستنية ومحدش لمسها. والمنطقة اللي الاسم بيشتغل فيها اسمها **scope**.'),
    },
    {
      id: 'closed-door',
      kind: 'predict',
      title: t('Reaching into another room', 'تمد إيدك في أوضة تانية'),
      body: t('`compute` works out a total. `main` wants to print it.', '`compute` بتحسب المجموع. و`main` عايزة تطبعه.'),
      code: program(
        cpp`void compute() {
  int total = 3 * 40;
}`,
        cpp`compute();
std::cout << total;`,
      ),
      options: [
        { screen: '120', why: t('`total` was created inside `compute` and died at its `}`.', '`total` اتعملت جوه `compute` وماتت عند الـ `}` بتاعتها.') },
        { screen: '0', why: t('C++ does not make up a value. In `main` the name does not exist.', 'C++ مش هتخترع قيمة. الاسم ده مش موجود جوه `main` أصلًا.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('`main` cannot see inside `compute`. The only door out is `return`.', '`main` مش شايفة جوه `compute`. الباب الوحيد لبره هو `return`.') },
      ],
      answer: 2,
    },
    {
      id: 'door',
      kind: 'code',
      mode: 'fix',
      title: t('Use the door', 'استخدم الباب'),
      body: t('Make `compute` return its total, store it in `main`, and print `120`.', 'خلي `compute` ترجع المجموع، وخزنه في `main`، واطبع `120`.'),
      start: program(
        cpp`void compute() {
  int total = 3 * 40;
}`,
        cpp`compute();
std::cout << total;`,
      ),
      solution: program(
        cpp`int compute() {
  int total = 3 * 40;
  return total;
}`,
        cpp`int total = compute();
std::cout << total;`,
      ),
      hints: [
        t('Three changes: `void` becomes `int`, add a `return`, and catch the answer in `main`.', 'تلات تعديلات: `void` تبقى `int`، وضيف `return`، وامسك الإجابة في `main`.'),
        t('In `main`: `int total = compute();`. It may share the name. It is a different box.', 'في `main`: ‏`int total = compute();`. عادي ياخد نفس الاسم، ده صندوق تاني.'),
      ],
      check: { cases: [{ output: '120' }], calls: [{ code: 'std::cout << compute() + 1;', prints: '121' }] },
      done: t('Values come in through parameters and go out through `return`. Nothing leaks.', 'القيم بتدخل من الـ parameters وبتخرج من `return`. ومفيش حاجة بتسرّب.'),
    },
    {
      id: 'shared',
      kind: 'watch',
      title: t('Outside every room', 'بره كل الأوض'),
      body: t('A variable written outside all functions is **global**: everyone sees it. For a `const` that is a good idea.', 'المتغير اللي مكتوب بره كل الدوال اسمه **global**: الكل شايفه. ولو هو `const` تبقى فكرة كويسة.'),
      code: program(
        cpp`const double TAX = 0.14;

double tax(double price) {
  return price * TAX;
}

double total(double price) {
  return price + tax(price);
}`,
        cpp`std::cout << "Tax: " << tax(200) << "\n";
std::cout << "Total: " << total(200);`,
      ),
      after: t('One place to change the rate, and nobody can change it by accident.', 'مكان واحد تغيّر فيه النسبة، ومحدش يقدر يغيّرها بالغلط.'),
    },
    {
      id: 'hiding',
      kind: 'predict',
      title: t('How many lives are left?', 'فاضل كام حياة؟'),
      body: t('This global is **not** `const`, so anyone can change it. Read `restart` slowly.', 'الـ global ده **مش** `const`، فأي حد يقدر يغيّره. اقرا `restart` بالراحة.'),
      code: program(
        cpp`int lives = 3;

void hit() {
  lives--;
}

void restart() {
  int lives = 3;
}`,
        cpp`hit();
hit();
restart();
std::cout << lives;`,
      ),
      options: [
        { screen: '3', why: t('`int lives` inside `restart` creates a **new** box that hides the global one. The real one was never touched.', '`int lives` جوه `restart` بتعمل صندوق **جديد** مخبّي الـ global. والأصلي محدش لمسه.') },
        { screen: '1', why: t('Two hits, and a restart that restarted nothing. A new variable that hides an outer one is called **shadowing**.', 'ضربتين، و`restart` ماعملتش أي حاجة. لما متغير جديد يخبّي واحد بره، ده اسمه **shadowing**.') },
        { screen: '2', why: t('`hit` is called twice.', '`hit` اتنادت مرتين.') },
      ],
      answer: 1,
    },
    {
      id: 'restart',
      kind: 'code',
      mode: 'fix',
      title: t('Make restart work', 'خلي restart تشتغل'),
      body: t('Remove one word so it prints `3`.', 'شيل كلمة واحدة عشان يطبع `3`.'),
      start: program(
        cpp`int lives = 3;

void hit() {
  lives--;
}

void restart() {
  int lives = 3;
}`,
        cpp`hit();
hit();
restart();
std::cout << lives;`,
      ),
      solution: program(
        cpp`int lives = 3;

void hit() {
  lives--;
}

void restart() {
  lives = 3;
}`,
        cpp`hit();
hit();
restart();
std::cout << lives;`,
      ),
      hints: [t('A type in front of a name always creates something new.', 'أي نوع قبل اسم بيعمل حاجة جديدة دايمًا.')],
      check: { cases: [{ output: '3' }], calls: [{ code: 'hit();\n  restart();\n  hit();\n  std::cout << lives;', prints: '2' }] },
      done: t('It works, but look at `restart();` in `main`. You cannot tell from there that it changes `lives`. In a big program that becomes a real headache.', 'اشتغلت، بس بص على `restart();` في `main`. مفيش أي حاجة فيها بتقولك إنها بتغيّر `lives`. وفي برنامج كبير ده بيبقى صداع حقيقي.'),
    },
    {
      id: 'no-globals',
      kind: 'code',
      mode: 'fix',
      title: t('Get rid of the global', 'اتخلص من الـ global'),
      body: t('This works, but `add` secretly changes `total`. Rewrite it as `int add(int total, int price)`, which **returns** the new total. Delete the global, and let `main` own the variable. It should still print `45`.', 'ده شغال، بس `add` بتغيّر `total` في السر. اكتبها تاني `int add(int total, int price)` بحيث **ترجع** المجموع الجديد. امسح الـ global وخلي المتغير بتاع `main`. ولسه المفروض يطبع `45`.'),
      start: program(
        cpp`int total = 0;

void add(int price) {
  total += price;
}`,
        cpp`add(15);
add(30);
std::cout << total;`,
      ),
      solution: program(
        cpp`int add(int total, int price) {
  return total + price;
}`,
        cpp`int total = 0;
total = add(total, 15);
total = add(total, 30);
std::cout << total;`,
      ),
      hints: [
        t('The function becomes one line: `return total + price;`', 'الدالة هتبقى سطر واحد: `return total + price;`'),
        t('In `main`: `total = add(total, 15);`', 'في `main`: ‏`total = add(total, 15);`'),
      ],
      check: { cases: [{ output: '45' }], calls: [{ code: 'std::cout << add(10, 5);', prints: '15' }, { code: 'std::cout << add(add(0, 1), 2);', prints: '3' }] },
      done: t('Now every change is visible in `main`, and you can test `add` alone. Rule of thumb: global `const`, yes. Global variables, almost never.', 'دلوقتي كل تغيير باين في `main`، وتقدر تجرب `add` لوحدها. القاعدة: global `const` ماشي، global متغير تقريبًا لأ.'),
    },
    {
      id: 'static',
      kind: 'watch',
      title: t('A room that remembers', 'أوضة بتفتكر'),
      body: t('Normally a box dies when its function ends. The word `static` keeps it alive between calls, while still hiding it from everyone else.', 'العادي إن الصندوق بيموت لما الدالة تخلص. كلمة `static` بتخليه عايش بين كل نداء والتاني، ومع ذلك مستخبي عن الباقي.'),
      code: program(
        cpp`int nextTicket() {
  static int number = 100;
  number++;
  return number;
}`,
        cpp`std::cout << nextTicket() << "\n";
std::cout << nextTicket() << "\n";
std::cout << nextTicket();`,
      ),
      after: t('The line `static int number = 100;` runs only the **first** time. After that the box is still there, with its last value.', 'سطر `static int number = 100;` بيتنفذ **أول** مرة بس. وبعد كده الصندوق لسه موجود بآخر قيمة.'),
    },
    {
      id: 'visits',
      kind: 'code',
      mode: 'write',
      title: t('Count your own calls', 'عِد نداءاتك'),
      body: t('Write `int visits()`. It returns 1 the first time it is called, 2 the second time, and so on. No globals.', 'اكتب `int visits()`. بترجع 1 أول مرة تتنادى، و2 تاني مرة، وهكذا. ومن غير globals.'),
      start: program(
        cpp`// Write visits here`,
        cpp`visits();
visits();
std::cout << "Visit number " << visits();`,
      ),
      solution: program(
        cpp`int visits() {
  static int count = 0;
  count++;
  return count;
}`,
        cpp`visits();
visits();
std::cout << "Visit number " << visits();`,
      ),
      hints: [t('A `static int` that starts at 0.', '`static int` بيبدأ من 0.'), t('Add one, then return it.', 'زود واحد، وبعدين رجّعه.')],
      check: {
        cases: [{ output: 'Visit number 3' }],
        calls: [{ code: 'std::cout << visits();', prints: '1' }, { code: 'for (int i = 0; i < 9; i++) visits();\n  std::cout << visits();', prints: '10' }],
        uses: [{ code: 'static', say: t('Keep the counter inside the function with `static`.', 'خلي العداد جوه الدالة بـ `static`.') }],
      },
      done: t('Delete the word `static` and run again: every call starts from 0, so you always get 1.', 'امسح كلمة `static` وشغّل تاني: كل نداء هيبدأ من 0، فدايمًا هتطلع 1.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('A variable lives from its line to the `}` that closes its block.', 'المتغير عايش من سطره لحد الـ `}` اللي بتقفل البلوك بتاعه.'),
        t('In through parameters, out through `return`.', 'الدخول من الـ parameters، والخروج من `return`.'),
        t('Repeating the type creates a new variable that hides the old one.', 'لو كررت النوع هتعمل متغير جديد يخبّي القديم.'),
        t('`static` keeps a local box alive for the whole program.', '`static` بتخلي الصندوق المحلي عايش طول البرنامج.'),
      ],
      next: t('Next: letting a function change **your** variable, on purpose.', 'اللي جاي: تسمح لدالة تغيّر المتغير **بتاعك**، وعن قصد.'),
    },
  ],
};
