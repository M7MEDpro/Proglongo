import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const TWO = cpp`int add(int a, int b) {
  return a + b;
}

int multiply(int a, int b) {
  return a * b;
}`;

export const functionPointers: Lesson = {
  id: 'c7-functions',
  title: t('Pointers to functions', 'pointers على دوال'),
  shortTitle: 'Function pointers',
  goal: t('Put a function in a variable, pass it on, and let others decide what happens.', 'حط دالة في متغير، وابعتها، وسيب غيرك يقرر إيه اللي يحصل.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Code has an address too', 'الكود كمان ليه عنوان'),
      body: p(
        [
          'Your program itself lies in memory while it runs. So a function has an address as well: the place where its first instruction stands.',
          'And what has an address can be pointed at. Then a function becomes something you can **store, pass on and choose**, like a number.',
          'That is how a button knows what to do when it is clicked: somebody gave it a function.',
        ],
        [
          'برنامجك نفسه قاعد في الذاكرة وهو شغال. يعني الدالة كمان ليها عنوان: المكان اللي فيه أول أمر بتاعها.',
          'واللي ليه عنوان ينفع نشاور عليه. وساعتها الدالة بتبقى حاجة تقدر **تخزّنها وتبعتها وتختارها**، زي الرقم.',
          'وده اللي بيخلي الزرار يعرف يعمل إيه لما تدوس عليه: حد إداله دالة.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('One name, two jobs', 'اسم واحد وشغلتين'),
      body: t('`op` is a variable that holds a function. Same call, different result.', '`op` متغير شايل دالة. نفس النداء وناتج مختلف.'),
      code: program(TWO, cpp`int (*op)(int, int) = add;
std::cout << op(3, 4) << "\n";
op = multiply;
std::cout << op(3, 4) << "\n";`),
      after: t('`add` without parentheses is the function itself. `add(3, 4)` calls it.', '`add` من غير أقواس هي الدالة نفسها. و`add(3, 4)` بتناديها.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('The ugliest line in C++', 'أوحش سطر في C++'),
      body: t('Read it from the inside out. "`op` is a pointer to a function that takes two ints and returns an int."', 'اقراها من جوه لبره. "`op` عبارة عن pointer على دالة بتاخد 2 int وترجّع int."'),
      parts: [
        { code: 'int ', name: t('Returns', 'بترجّع'), says: t('What the function gives back.', 'اللي الدالة بترجّعه.') },
        { code: '(*op)', name: t('The pointer', 'الـ pointer'), says: t('The parentheses are needed. Without them, `int* op(int, int)` would be a function that returns a pointer.', 'الأقواس لازمة. من غيرها `int* op(int, int)` هتبقى دالة بترجّع pointer.') },
        { code: '(int, int)', name: t('Takes', 'بتاخد'), says: t('The types of the parameters. Only functions with exactly this shape fit.', 'أنواع الـ parameters. ومش هيركب غير دوال بالشكل ده بالظبط.') },
        { code: ' = add;', name: t('Starts with', 'بيبدأ بـ'), says: t('The function `add`. `&add` means the same.', 'الدالة `add`. و`&add` نفس المعنى.') },
      ],
    },
    {
      id: 'using',
      kind: 'idea',
      title: t('Give the shape a name', 'ادي الشكل اسم'),
      body: t('Nobody wants to write that line twice. `using` gives it a name, and from then on it reads like any other type.', 'محدش عايز يكتب السطر ده مرتين. ‏`using` بتديله اسم، وبعدها بيتقري زي أي نوع.'),
      code: program(cpp`using Operation = int (*)(int, int);

${TWO}`, cpp`Operation op = multiply;
std::cout << op(6, 7);`),
      after: t('Same shape, but without a variable name between the parentheses: `(*)`. In chapter 12 lambdas and `std::function` make this nicer still.', 'نفس الشكل بس من غير اسم متغير جوه الأقواس: `(*)`. وفي فصل 12 الـ lambdas و`std::function` هيخلوها أحلى كمان.'),
    },
    {
      id: 'apply',
      kind: 'code',
      mode: 'write',
      title: t('Do this to everyone', 'اعمل كده في الكل'),
      body: t('Write `applyToAll(numbers, change)`: replace every number by what the function `change` makes of it. `Change` is the type of such a function.\n\nThe list goes through `twice` and then through `plusOne`: `3 5 7 `.', 'اكتب `applyToAll(numbers, change)`: بدّل كل رقم باللي الدالة `change` بترجّعه منه. و`Change` هو نوع الدالة دي.\n\nالقايمة بتعدّي على `twice` وبعدها `plusOne`: ‏`3 5 7 `.'),
      start: program(cpp`using Change = int (*)(int);

int twice(int x) {
  return x * 2;
}

int plusOne(int x) {
  return x + 1;
}

// Write applyToAll here`, cpp`std::vector<int> list = {1, 2, 3};
applyToAll(list, twice);
applyToAll(list, plusOne);
for (int x : list) {
  std::cout << x << " ";
}`, 'vector'),
      solution: program(cpp`using Change = int (*)(int);

int twice(int x) {
  return x * 2;
}

int plusOne(int x) {
  return x + 1;
}

void applyToAll(std::vector<int>& numbers, Change change) {
  for (int& n : numbers) {
    n = change(n);
  }
}`, cpp`std::vector<int> list = {1, 2, 3};
applyToAll(list, twice);
applyToAll(list, plusOne);
for (int x : list) {
  std::cout << x << " ";
}`, 'vector'),
      hints: [t('`void applyToAll(std::vector<int>& numbers, Change change)`', '`void applyToAll(std::vector<int>& numbers, Change change)`'), t('In the loop: `n = change(n);` with `int& n`.', 'في الـ loop: `n = change(n);` مع `int& n`.')],
      check: { cases: [{ output: '3 5 7' }], calls: [{ code: 'std::vector<int> v = {10, -1}; applyToAll(v, plusOne); applyToAll(v, twice); std::cout << v[0] << " " << v[1];', prints: '22 0' }] },
      done: t('`applyToAll` has no idea what it does to the numbers. A function given to another function is called a **callback**.', '`applyToAll` ماعندهاش فكرة هي بتعمل إيه في الأرقام. والدالة اللي بتتبعت لدالة تانية اسمها **callback**.'),
    },
    {
      id: 'shape',
      kind: 'predict',
      title: t('Does it fit?', 'هيركب؟'),
      body: t('`half` takes a `double`. Can it go into this pointer?', '`half` بتاخد `double`. ينفع تدخل الـ pointer ده؟'),
      code: program(cpp`double half(double x) {
  return x / 2;
}`, cpp`int (*f)(int) = half;
std::cout << f(9);`),
      options: [
        { screen: '4', why: t('Numbers are converted when you call a function, but function pointers never are.', 'الأرقام بتتحول وإنت بتنادي دالة، بس الـ function pointers لأ.') },
        { screen: '4.5', why: t('The pointer promises an `int`.', 'الـ pointer واعد بـ `int`.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('The shape must match exactly: what goes in and what comes out.', 'الشكل لازم يطابق بالظبط: اللي داخل واللي خارج.') },
      ],
      answer: 2,
    },
    {
      id: 'menu',
      kind: 'code',
      mode: 'write',
      title: t('A calculator without if', 'آلة حاسبة من غير if'),
      body: t('An array of functions replaces a whole `switch`. Put `add`, `subtract` and `multiply` in the array `all`, in this order. Then read a choice (0 to 2) and two numbers, and print the result.', 'array من دوال بتغنيك عن `switch` كاملة. حط `add` و`subtract` و`multiply` في الـ array ‏`all` بالترتيب ده. وبعدها اقرا اختيار (من 0 لـ 2) ورقمين، واطبع الناتج.'),
      start: program(cpp`using Operation = int (*)(int, int);

int add(int a, int b) { return a + b; }
int subtract(int a, int b) { return a - b; }
int multiply(int a, int b) { return a * b; }`, cpp`int choice, a, b;
std::cin >> choice >> a >> b;
// Make the array and call the right one`),
      solution: program(cpp`using Operation = int (*)(int, int);

int add(int a, int b) { return a + b; }
int subtract(int a, int b) { return a - b; }
int multiply(int a, int b) { return a * b; }`, cpp`int choice, a, b;
std::cin >> choice >> a >> b;
Operation all[] = {add, subtract, multiply};
std::cout << all[choice](a, b);`),
      input: '2 6 7',
      hints: [t('`Operation all[] = {add, subtract, multiply};`', '`Operation all[] = {add, subtract, multiply};`'), t('Choose with brackets, call with parentheses: `all[choice](a, b)`', 'اختار بالأقواس المربعة ونادي بالمدورة: `all[choice](a, b)`')],
      check: { cases: [{ input: '2 6 7', output: '42' }, { input: '0 6 7', output: '13' }, { input: '1 6 7', output: '-1' }], uses: [{ code: ['add, subtract, multiply', '&add, &subtract, &multiply'], say: t('Put the three functions in one array.', 'حط الـ 3 دوال في array واحدة.') }] },
      done: t('To add an operation, you add one item. Real menus, emulators and games work like this.', 'عشان تضيف عملية بتضيف عنصر واحد. والقوايم والـ emulators والألعاب الحقيقية شغالة كده.'),
    },
    {
      id: 'null-fn',
      kind: 'code',
      mode: 'fix',
      title: t('Nobody is listening', 'محدش سامع'),
      body: t('`press` runs whatever was given to the button. The second button has no function. Make `press` do nothing then. It should print `Jump!` once.', '`press` بتشغّل اللي الزرار خده. والزرار التاني مامعاهوش دالة. خلي `press` ساعتها ماتعملش حاجة. المفروض تطبع `Jump!` مرة واحدة.'),
      start: program(cpp`void jump() {
  std::cout << "Jump!\n";
}

void press(void (*action)()) {
  action();
}`, cpp`press(jump);
press(nullptr);`),
      solution: program(cpp`void jump() {
  std::cout << "Jump!\n";
}

void press(void (*action)()) {
  if (action) {
    action();
  }
}`, cpp`press(jump);
press(nullptr);`),
      hints: [t('A function pointer can be null too: `if (action)`', 'الـ function pointer كمان ينفع يبقى null: `if (action)`')],
      check: { cases: [{ output: 'Jump!' }], calls: [{ code: 'press(nullptr); press(jump); press(jump);', prints: 'Jump!\nJump!' }] },
      done: t('The rule stays the same for every pointer: ask before you follow it.', 'القاعدة واحدة مع أي pointer: اسأل قبل ما تمشي وراه.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('A function without `( )` is a value you can store and pass.', 'الدالة من غير `( )` قيمة تقدر تخزّنها وتبعتها.'),
        t('`int (*f)(int)` holds functions of exactly that shape.', '`int (*f)(int)` بتشيل دوال بالشكل ده بالظبط.'),
        t('`using` gives the shape a readable name.', '`using` بتدي الشكل اسم يتقري.'),
        t('A callback lets the caller decide what happens.', 'الـ callback بيسيب اللي بينادي يقرر إيه يحصل.'),
      ],
      next: t('Next: put it all together and solve a case.', 'اللي جاي: نجمع كل ده ونحل قضية.'),
    },
  ],
};
