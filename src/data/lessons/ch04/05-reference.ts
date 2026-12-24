import type { Lesson } from '../types.ts';
import { cpp, main, program, t } from '../write.ts';

export const references: Lesson = {
  id: 'w3-l2',
  title: t('References: the original, not a copy', 'الـ references: الأصل مش نسخة'),
  shortTitle: 'References &',
  goal: t('Use `&` so a function can change the variable you give it.', 'استخدم `&` عشان الدالة تقدر تغيّر المتغير اللي بتديهولها.'),
  xp: 60,
  steps: [
    {
      id: 'copy',
      kind: 'predict',
      title: t('Did it change?', 'اتغيرت ولا لأ؟'),
      body: t('`addOne` adds 1 to what it receives.', '`addOne` بتزود 1 على اللي وصلها.'),
      code: program(
        cpp`void addOne(int x) {
  x = x + 1;
}`,
        cpp`int age = 18;
addOne(age);
std::cout << age;`,
      ),
      options: [
        { screen: '19', why: t('19 did exist for a moment, in the box `x`. Then `x` was thrown away.', 'الـ 19 كانت موجودة لحظة، في صندوق `x`. وبعدين `x` اترمى.') },
        { screen: '18', why: t('The function got a **photocopy**. It wrote on the copy, and the original never knew.', 'الدالة وصلها **صورة** من الورقة. كتبت على الصورة، والأصل ولا عرف.') },
      ],
      answer: 1,
    },
    {
      id: 'watch-ref',
      kind: 'watch',
      title: t('One extra character', 'حرف واحد زيادة'),
      body: t('The same program with one `&`. Look at **Memory** when `addOne` starts: next to `x` there is an arrow.', 'نفس البرنامج ومعاه `&` واحدة. بص على **الذاكرة** أول ما `addOne` تبدأ: فيه سهم جنب `x`.'),
      code: program(
        cpp`void addOne(int& x) {
  x = x + 1;
}`,
        cpp`int age = 18;
addOne(age);
std::cout << age;`,
      ),
      after: t('`int& x` makes no new box. For this call, `x` is a **second name** for `age`. Whatever happens to one happens to the other, because they are the same thing.', '`int& x` مش بتعمل صندوق جديد. في النداء ده `x` **اسم تاني** لـ `age`. أي حاجة تحصل لواحد تحصل للتاني، لأنهم نفس الحاجة أصلًا.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('Read it from right to left', 'اقراها من اليمين للشمال'),
      body: t('"`price` is a reference to a `double`."', '"`price` عبارة عن reference لـ `double`."'),
      parts: [
        { code: 'void discount(', name: t('The function', 'الدالة'), says: t('Returns nothing: its result shows up in your variable.', 'مش بترجع حاجة: نتيجتها بتظهر في المتغير بتاعك.') },
        { code: 'double', name: t('The type', 'النوع'), says: t('Must match exactly. A `double&` cannot point at an `int` box.', 'لازم يطابق بالظبط. `double&` ماينفعش تبقى اسم لصندوق `int`.') },
        { code: '&', name: t('Reference', 'علامة الـ reference'), says: t('"Do not copy. Give me the original." The call itself looks the same: `discount(price);`', '"ماتنسخش. اديني الأصل." والنداء نفسه شكله مابيتغيرش: `discount(price);`') },
        { code: ' price', name: t('The second name', 'الاسم التاني'), says: t('Use it like any variable. No special symbol is needed inside.', 'استخدمه زي أي متغير، ومن غير أي علامة خاصة جوه.') },
        { code: ')', name: t('Close', 'قفلة'), says: t('You can mix: `(double& price, int percent)` changes the first and only reads the second.', 'ينفع تخلط: `(double& price, int percent)` بتغيّر الأول، وبتقرا التاني بس.') },
      ],
    },
    {
      id: 'discount',
      kind: 'code',
      mode: 'write',
      title: t('Apply a discount', 'اعمل خصم'),
      body: t('Write `discount`. It takes a price it can **change**, and a percentage. 25% off 200 leaves `150`.', 'اكتب `discount`. بتاخد سعر تقدر **تغيّره**، ونسبة. خصم 25% من 200 يسيب `150`.'),
      start: program(
        cpp`// Write discount here`,
        cpp`double price = 200;
discount(price, 25);
std::cout << price;`,
      ),
      solution: program(
        cpp`void discount(double& price, int percent) {
  price -= price * percent / 100;
}`,
        cpp`double price = 200;
discount(price, 25);
std::cout << price;`,
      ),
      hints: [
        t('`void discount(double& price, int percent)`', '`void discount(double& price, int percent)`'),
        t('Still 200? The `&` is missing.', 'لسه 200؟ يبقى ناقصك الـ `&`.'),
      ],
      check: { cases: [{ output: '150' }], calls: [{ code: 'double p = 80;\n  discount(p, 50);\n  std::cout << p;', prints: '40' }, { code: 'double p = 10;\n  discount(p, 0);\n  discount(p, 10);\n  std::cout << p;', prints: '9' }] },
      done: t('Only `price` has the `&`. The percentage is just read, so a copy is fine.', '`price` بس اللي ليها `&`. النسبة بنقراها وبس، فالنسخة كفاية.'),
    },
    {
      id: 'literal',
      kind: 'predict',
      title: t('A second name for 5?', 'اسم تاني للـ 5؟'),
      body: t('This time there is no variable, just a number.', 'المرة دي مفيش متغير، رقم بس.'),
      code: program(
        cpp`void addOne(int& x) {
  x = x + 1;
}`,
        cpp`addOne(5);
std::cout << "done";`,
      ),
      options: [
        { screen: 'done', why: t('With plain `int x` it would work: 5 is copied into a box. But `&` needs a box that already exists.', 'مع `int x` العادية كانت هتشتغل: الـ 5 بتتنسخ في صندوق. إنما `&` محتاجة صندوق موجود أصلًا.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('5 is not a variable, so there is nothing to change. You cannot make 5 equal 6.', 'الـ 5 مش متغير، فمفيش حاجة تتغير. مش هتقدر تخلي الـ 5 تبقى 6.') },
      ],
      answer: 1,
    },
    {
      id: 'heal',
      kind: 'code',
      mode: 'fix',
      title: t('The potion does nothing', 'الجرعة مش شغالة'),
      body: t('The player drinks a potion worth 30, but health stays at 40. It should become `70`, and it can never go above 100.', 'اللاعب شرب جرعة بـ 30، بس الصحة لسه 40. المفروض تبقى `70`، وعمرها ما تعدي 100.'),
      start: program(
        cpp`void heal(int health, int amount) {
  health += amount;
}`,
        cpp`int health = 40;
heal(health, 30);
std::cout << health;`,
      ),
      solution: program(
        cpp`void heal(int& health, int amount) {
  health += amount;
  if (health > 100) {
    health = 100;
  }
}`,
        cpp`int health = 40;
heal(health, 30);
std::cout << health;`,
      ),
      hints: [t('Which of the two parameters has to change the original?', 'أنهي واحد من الاتنين لازم يغيّر الأصل؟'), t('Then add an `if` for values above 100.', 'وبعدين ضيف `if` للي يعدي 100.')],
      check: { cases: [{ output: '70' }], calls: [{ code: 'int h = 90;\n  heal(h, 50);\n  std::cout << h;', prints: '100' }, { code: 'int h = 0;\n  heal(h, 100);\n  std::cout << h;', prints: '100' }] },
      done: t('Forgetting the `&` gives no error and no warning. When a change "does not stick", look there first.', 'لو نسيت الـ `&` مفيش error ولا تحذير. لما تلاقي تغيير "مش بيثبت"، بص هناك الأول.'),
    },
    {
      id: 'swap',
      kind: 'code',
      mode: 'write',
      title: t('Swap two cups', 'بدّل كوبايتين'),
      body: t('One cup has tea, the other has juice, and you want to swap them. You need a third, empty cup. Write `swapValues` so `main` prints `2 1`.', 'كوباية فيها شاي والتانية عصير، وعايز تبدّلهم. محتاج كوباية تالتة فاضية. اكتب `swapValues` عشان `main` تطبع `2 1`.'),
      start: program(
        cpp`// Write swapValues here`,
        cpp`int a = 1;
int b = 2;
swapValues(a, b);
std::cout << a << " " << b;`,
      ),
      solution: program(
        cpp`void swapValues(int& a, int& b) {
  int temp = a;
  a = b;
  b = temp;
}`,
        cpp`int a = 1;
int b = 2;
swapValues(a, b);
std::cout << a << " " << b;`,
      ),
      hints: [
        t('Both parameters need `&`.', 'الاتنين محتاجين `&`.'),
        t('Got `2 2`? You poured `b` into `a` and lost what was in `a`. Save it first.', 'طلعت `2 2`؟ إنت صبيت `b` في `a` وضيّعت اللي كان في `a`. احفظه الأول.'),
      ],
      check: { cases: [{ output: '2 1' }], calls: [{ code: 'int x = 7;\n  int y = -3;\n  swapValues(x, y);\n  std::cout << x << " " << y;', prints: '-3 7' }] },
      done: t('The library has it ready: `std::swap(a, b)`. And now you know what it does inside.', 'المكتبة عندها واحدة جاهزة: `std::swap(a, b)`. ودلوقتي إنت عارف بتعمل إيه من جوه.'),
    },
    {
      id: 'two-answers',
      kind: 'code',
      mode: 'write',
      title: t('Two answers from one function', 'إجابتين من دالة واحدة'),
      body: t('`return` gives back one value. References can bring back more. Write `split`, which turns minutes into hours and minutes. For 135, `main` prints `2h 15m`.', '`return` بترجع قيمة واحدة. الـ references تقدر ترجع أكتر. اكتب `split` وخليها تحوّل الدقايق لساعات ودقايق. مع 135 تطبع `main` ‏`2h 15m`.'),
      start: program(
        cpp`// Write split here`,
        cpp`int hours = 0;
int minutes = 0;
split(135, hours, minutes);
std::cout << hours << "h " << minutes << "m";`,
      ),
      solution: program(
        cpp`void split(int total, int& hours, int& minutes) {
  hours = total / 60;
  minutes = total % 60;
}`,
        cpp`int hours = 0;
int minutes = 0;
split(135, hours, minutes);
std::cout << hours << "h " << minutes << "m";`,
      ),
      hints: [t('Three parameters: one is read, two are filled in.', 'تلاتة parameters: واحد بيتقري، واتنين بيتملوا.'), t('`/ 60` gives the hours and `% 60` gives what is left.', '`/ 60` بتجيب الساعات، و`% 60` بتجيب الباقي.')],
      check: { cases: [{ output: '2h 15m' }], calls: [{ code: 'int h = 9;\n  int m = 9;\n  split(59, h, m);\n  std::cout << h << " " << m;', prints: '0 59' }, { code: 'int h = 0;\n  int m = 0;\n  split(120, h, m);\n  std::cout << h << " " << m;', prints: '2 0' }] },
      done: t('`std::cin >> hours` works because of exactly this: it receives a reference to your variable and fills it.', '`std::cin >> hours` شغالة بالفكرة دي بالظبط: بتاخد reference للمتغير بتاعك وتملاه.'),
    },
    {
      id: 'local',
      kind: 'predict',
      title: t('Without any function', 'من غير دالة خالص'),
      body: t('References also work inside one function. Which names share a box?', 'الـ references بتشتغل جوه نفس الدالة كمان. مين فيهم مشترك في صندوق واحد؟'),
      code: main`
int a = 1;
int& r = a;
r = r + 4;
int b = r;
b = 100;
std::cout << a << " " << b;`,
      options: [
        { screen: '1 100', why: t('`r` is `a`. Changing `r` changes `a`.', '`r` هي `a`. لما `r` تتغير `a` بتتغير.') },
        { screen: '100 100', why: t('`int b` has no `&`, so `b` is a copy with its own box.', '`int b` من غير `&`، فـ `b` نسخة ليها صندوقها.') },
        { screen: '5 100', why: t('`r` is another name for `a`, so `a` became 5. `b` copied the 5 and went its own way.', '`r` اسم تاني لـ `a`، فـ `a` بقت 5. و`b` نسخت الـ 5 ومشيت في طريقها.') },
      ],
      answer: 2,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`int x` gets a copy. `int& x` gets the original.', '`int x` بتاخد نسخة. `int& x` بتاخد الأصل.'),
        t('A plain `&` needs a real variable of exactly that type.', 'الـ `&` العادية محتاجة متغير حقيقي من نفس النوع بالظبط.'),
        t('Use it to change something that exists, or to hand back several values.', 'استخدمها عشان تغيّر حاجة موجودة، أو ترجع كذا قيمة.'),
        t('One simple answer? `return` is still clearer.', 'إجابة واحدة بسيطة؟ `return` لسه أوضح.'),
      ],
      next: t('Next: the speed of a reference with the safety of a copy.', 'اللي جاي: سرعة الـ reference بأمان النسخة.'),
    },
  ],
};
