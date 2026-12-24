import type { Lesson } from '../types.ts';
import { cpp, program, t } from '../write.ts';

export const overloading: Lesson = {
  id: 'c4-overload',
  title: t('One name, several functions', 'اسم واحد لكذا دالة'),
  shortTitle: 'Overloads & defaults',
  goal: t('Share a name between functions, and let callers leave things out.', 'شارك الاسم بين كذا دالة، وخلي اللي بينادي يستغنى عن اللي مش محتاجه.'),
  xp: 55,
  steps: [
    {
      id: 'show',
      kind: 'watch',
      title: t('Which one gets called?', 'أنهي واحدة هتتنادى؟'),
      body: t('Three functions, all called `show`. Step through and see where each call lands.', 'تلات دوال كلهم اسمهم `show`. امشي خطوة خطوة وشوف كل نداء بينزل فين.'),
      code: program(
        cpp`void show(int n) {
  std::cout << "number " << n << "\n";
}

void show(const std::string& s) {
  std::cout << "text " << s << "\n";
}

void show(int a, int b) {
  std::cout << "pair " << a << ", " << b << "\n";
}`,
        cpp`show(7);
show("seven");
show(7, 8);`,
        'string',
      ),
      after: t('C++ looks at what you pass, how many and of which type, and picks the one that fits. This is called **overloading**.', 'C++ بتبص على اللي إنت باعته، عدده ونوعه، وتختار اللي يناسبه. وده اسمه **overloading**.'),
    },
    {
      id: 'types',
      kind: 'predict',
      title: t('The type decides', 'النوع هو اللي بيحكم'),
      body: t('Three calls that look alike to a person.', 'تلات نداءات شكلهم زي بعض للبني آدم.'),
      code: program(
        cpp`void kind(int n) {
  std::cout << "int ";
}

void kind(double n) {
  std::cout << "double ";
}`,
        cpp`kind(5);
kind(5.0);
kind('5');`,
      ),
      options: [
        { screen: 'int int int ', why: t('5.0 has a decimal point, so it is a `double` and there is a function made for it.', '5.0 فيها نقطة، يبقى `double`، وفيه دالة معمولة ليها مخصوص.') },
        { screen: 'int double int ', why: t('No function takes a `char`, so C++ chooses the closest: a `char` becomes an `int` most easily.', 'مفيش دالة بتاخد `char`، فـ C++ بتختار الأقرب: الـ `char` أسهل حاجة يتحول لـ `int`.') },
        { screen: 'int double double ', why: t('A `char` is stored as a whole number, so `int` is closer.', 'الـ `char` متخزن كرقم صحيح، فالـ `int` أقرب.') },
      ],
      answer: 1,
    },
    {
      id: 'biggest',
      kind: 'code',
      mode: 'write',
      title: t('Two numbers, or three', 'رقمين أو تلاتة'),
      body: t('`biggest` for two numbers is ready. Add another `biggest` that takes **three**. Can you do it without writing `if`?', '`biggest` بتاعة رقمين جاهزة. ضيف `biggest` تانية بتاخد **تلاتة**. تقدر تعملها من غير ما تكتب `if`؟'),
      start: program(
        cpp`int biggest(int a, int b) {
  return a > b ? a : b;
}

// Write the one with three numbers`,
        cpp`std::cout << biggest(4, 9) << " ";
std::cout << biggest(4, 9, 6);`,
      ),
      solution: program(
        cpp`int biggest(int a, int b) {
  return a > b ? a : b;
}

int biggest(int a, int b, int c) {
  return biggest(biggest(a, b), c);
}`,
        cpp`std::cout << biggest(4, 9) << " ";
std::cout << biggest(4, 9, 6);`,
      ),
      hints: [t('The winner of the first two plays against the third.', 'اللي كسب من أول اتنين يلعب مع التالت.'), t('`biggest(biggest(a, b), c)`', '`biggest(biggest(a, b), c)`')],
      check: { cases: [{ output: '9 9' }], calls: [{ code: 'std::cout << biggest(1, 2, 3) << biggest(3, 2, 1) << biggest(1, 3, 2);', prints: '333' }, { code: 'std::cout << biggest(-7, -2, -5);', prints: '-2' }] },
      done: t('The function with three calls the function with two. They share a name but are completely separate.', 'اللي بتاخد تلاتة بتنادي اللي بتاخد اتنين. نفس الاسم، بس هما دالتين منفصلين تمامًا.'),
    },
    {
      id: 'return-only',
      kind: 'predict',
      title: t('Different only in the answer', 'مختلفين في الإجابة بس'),
      body: t('Same name, same parameter. One returns `int`, the other `double`.', 'نفس الاسم ونفس الـ parameter. واحدة بترجع `int` والتانية `double`.'),
      code: program(
        cpp`int half(int n) {
  return n / 2;
}

double half(int n) {
  return n / 2.0;
}`,
        cpp`std::cout << half(7);`,
      ),
      options: [
        { screen: '3', why: t('Seeing `half(7)`, how would C++ know you want the first one?', 'لما C++ تشوف `half(7)`، هتعرف منين إنك عايز الأولى؟') },
        { screen: '3.5', why: t('Seeing `half(7)`, how would C++ know you want the second one?', 'لما C++ تشوف `half(7)`، هتعرف منين إنك عايز التانية؟') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('The call `half(7)` looks identical for both. Only what goes **in** counts, never what comes out.', 'النداء `half(7)` شكله واحد للاتنين. اللي بيفرق هو اللي **داخل** بس، مش اللي خارج.') },
      ],
      answer: 2,
    },
    {
      id: 'defaults',
      kind: 'watch',
      title: t('Values you may leave out', 'قيم ممكن تسيبها'),
      body: t('Sometimes the function is the same and you just do not want to repeat the usual values. Give the parameter a **default** with `=`.', 'ساعات الدالة هي هي، بس إنت مش عايز تكرر القيم المعتادة. إدي الـ parameter قيمة **افتراضية** بـ `=`.'),
      code: program(
        cpp`void line(int width = 10, char c = '-') {
  for (int i = 0; i < width; i++) {
    std::cout << c;
  }
  std::cout << "\n";
}`,
        cpp`line();
line(4);
line(4, '*');`,
      ),
      after: t('Values fill from the left. `line(\'*\')` would not do what you hope: the star lands in `width`, and its number is 42.', 'القيم بتتوزع من الشمال. و`line(\'*\')` مش هتعمل اللي في بالك: النجمة هتنزل في `width`، ورقمها 42.'),
    },
    {
      id: 'power',
      kind: 'code',
      mode: 'write',
      title: t('Square by default', 'تربيع لوحدها'),
      body: t('Write `power(base, exponent)` for whole numbers with a loop. If the exponent is left out, it is **2**.\n\n`power(5)` is 25 and `power(2, 10)` is 1024.', 'اكتب `power(base, exponent)` للأرقام الصحيحة بـ loop. ولو الأس مش مكتوب يبقى **2**.\n\n`power(5)` تطلع 25، و`power(2, 10)` تطلع 1024.'),
      start: program(
        cpp`// Write power here`,
        cpp`std::cout << power(5) << " " << power(2, 10);`,
      ),
      solution: program(
        cpp`int power(int base, int exponent = 2) {
  int result = 1;
  for (int i = 0; i < exponent; i++) {
    result *= base;
  }
  return result;
}`,
        cpp`std::cout << power(5) << " " << power(2, 10);`,
      ),
      hints: [t('`int power(int base, int exponent = 2)`', '`int power(int base, int exponent = 2)`'), t('Start from 1 and multiply by `base`, `exponent` times.', 'ابدأ من 1 واضرب في `base` بعدد `exponent`.')],
      check: { cases: [{ output: '25 1024' }], calls: [{ code: 'std::cout << power(3, 0) << " " << power(7, 1) << " " << power(-3);', prints: '1 7 9' }] },
      done: t('The usual case is short to write, and the general case is still there.', 'الحالة المعتادة كتابتها قصيرة، والحالة العامة لسه موجودة.'),
    },
    {
      id: 'order',
      kind: 'code',
      mode: 'fix',
      title: t('Defaults go last', 'الافتراضي في الآخر'),
      body: t('It should print:\n\n`Hi, Mona`\n`Welcome, Omar`\n\nRead the message. Then change the function so both calls work as they are.', 'المفروض يطبع:\n\n`Hi, Mona`\n`Welcome, Omar`\n\nاقرا الرسالة. وبعدين غيّر الدالة عشان النداءين يشتغلوا زي ما هما.'),
      start: program(
        cpp`void greet(std::string word = "Hi", std::string name) {
  std::cout << word << ", " << name << "\n";
}`,
        cpp`greet("Mona");
greet("Omar", "Welcome");`,
        'string',
      ),
      solution: program(
        cpp`void greet(std::string name, std::string word = "Hi") {
  std::cout << word << ", " << name << "\n";
}`,
        cpp`greet("Mona");
greet("Omar", "Welcome");`,
        'string',
      ),
      hints: [t('If only one value comes, it goes to the first parameter. Which one should be first?', 'لو قيمة واحدة بس جت، هتروح لأول parameter. مين المفروض يبقى الأول؟'), t('Swap the two parameters.', 'بدّل مكان الـ parameters.')],
      check: { cases: [{ output: 'Hi, Mona\nWelcome, Omar' }], calls: [{ code: 'greet("Ali", "Bye");\n  greet("Nour");', prints: 'Bye, Ali\nHi, Nour' }] },
      done: t('What you always need comes first. What is usually the same comes last.', 'اللي دايمًا محتاجه في الأول، واللي غالبًا ثابت في الآخر.'),
    },
    {
      id: 'clock',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: a clock', 'تحدي: الساعة'),
      body: t('Write two functions called `clock`, both returning a `std::string`:\n- `clock(9, 30)` gives `9:30`, and `clock(2, 5)` gives `2:05`\n- `clock(125)` takes minutes only and gives `2:05`\n\nUse `std::to_string` to turn numbers into text.', 'اكتب دالتين اسمهم `clock`، والاتنين بيرجعوا `std::string`:\n- `clock(9, 30)` ترجع `9:30`، و`clock(2, 5)` ترجع `2:05`\n- `clock(125)` بتاخد دقايق بس وترجع `2:05`\n\nاستخدم `std::to_string` عشان تحوّل الرقم لنص.'),
      start: program(
        cpp`// Write both clock functions here`,
        cpp`std::cout << clock(9, 30) << "\n";
std::cout << clock(2, 5) << "\n";
std::cout << clock(125);`,
        'string',
      ),
      solution: program(
        cpp`std::string clock(int hours, int minutes) {
  std::string zero = minutes < 10 ? "0" : "";
  return std::to_string(hours) + ":" + zero + std::to_string(minutes);
}

std::string clock(int total) {
  return clock(total / 60, total % 60);
}`,
        cpp`std::cout << clock(9, 30) << "\n";
std::cout << clock(2, 5) << "\n";
std::cout << clock(125);`,
        'string',
      ),
      hints: [
        t('Write the one with two parameters first. Below 10 minutes it needs an extra `"0"`.', 'اكتب اللي بتاخد اتنين الأول. ولو الدقايق أقل من 10 محتاجة `"0"` زيادة.'),
        t('The other one only divides, then calls the first: `clock(total / 60, total % 60)`.', 'التانية بتقسم بس، وبعدين تنادي الأولى: `clock(total / 60, total % 60)`.'),
      ],
      check: { cases: [{ output: '9:30\n2:05\n2:05' }], calls: [{ code: 'std::cout << clock(60) << " " << clock(59) << " " << clock(12, 0) << " " << clock(10, 10);', prints: '1:00 0:59 12:00 10:10' }] },
      done: t('Same job with different inputs: overload. Same function with a usual value: default.', 'نفس الشغلانة بمدخلات مختلفة: overload. نفس الدالة بقيمة معتادة: default.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Functions can share a name if their parameters differ in number or type.', 'الدوال ينفع تاخد نفس الاسم لو الـ parameters مختلفة في العدد أو النوع.'),
        t('The return type does not count.', 'نوع الـ return مش بيفرق.'),
        t('`int x = 2` in the brackets makes a value optional.', '`int x = 2` جوه القوسين بتخلي القيمة اختيارية.'),
        t('Defaults go at the end, because values fill from the left.', 'الافتراضي في الآخر، لأن القيم بتتوزع من الشمال.'),
      ],
      next: t('Next: a function that calls itself.', 'اللي جاي: دالة بتنادي نفسها.'),
    },
  ],
};
