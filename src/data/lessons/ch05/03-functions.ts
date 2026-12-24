import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

export const arrayFunctions: Lesson = {
  id: 'c5-array-functions',
  title: t('Arrays, functions and std::array', 'الـ arrays مع الدوال و std::array'),
  shortTitle: 'Arrays & functions',
  goal: t('Pass arrays to functions without losing them, and meet the safer modern version.', 'ابعت arrays للدوال من غير ما تتوه، واتعرف على النسخة الحديثة الأأمن.'),
  xp: 60,
  steps: [
    {
      id: 'surprise',
      kind: 'predict',
      title: t('No & this time', 'المرة دي من غير &'),
      body: t('In the functions chapter, a parameter without `&` was a copy. Is that still true?', 'في فصل الدوال، أي parameter من غير `&` كان نسخة. لسه الكلام ده صح؟'),
      code: program(
        cpp`void clear(int list[], int size) {
  for (int i = 0; i < size; i++) {
    list[i] = 0;
  }
}`,
        cpp`int marks[3] = {7, 8, 9};
clear(marks, 3);
std::cout << marks[0] << marks[1] << marks[2];`,
      ),
      options: [
        { screen: '789', why: t('That is what a copy would do. Arrays are the exception.', 'ده اللي كان هيحصل مع نسخة. بس الـ arrays هي الاستثناء.') },
        { screen: '000', why: t('Copying a million boxes on every call would be slow, so C++ sends only **where the array starts**. The function works on the original.', 'لو كل نداء هينسخ مليون صندوق هيبقى بطيء، فـ C++ بتبعت **مكان بداية الـ array** بس. والدالة بتشتغل على الأصل.') },
      ],
      answer: 1,
    },
    {
      id: 'see-it',
      kind: 'watch',
      title: t('The same boxes, seen twice', 'نفس الصناديق، من مكانين'),
      body: t('Watch `list` inside the function. The arrow says whose boxes they are, and both rows change together.', 'بص على `list` جوه الدالة. السهم بيقولك الصناديق دي بتاعة مين، والصفين بيتغيروا مع بعض.'),
      code: program(
        cpp`void addBonus(int list[], int size) {
  for (int i = 0; i < size; i++) {
    list[i] += 10;
  }
}`,
        cpp`int marks[3] = {60, 75, 80};
addBonus(marks, 3);
std::cout << marks[0];`,
      ),
      after: t('There is only one row in memory. `list` is another way to reach it.', 'في الذاكرة صف واحد بس. و`list` مجرد طريق تاني ليه.'),
    },
    {
      id: 'why-size',
      kind: 'idea',
      title: t('Why do we send the size?', 'ليه بنبعت العدد؟'),
      body: p(
        [
          'The function receives the address of the first box and nothing else. It is like telling a friend "my street starts here" without saying how many houses there are.',
          'So inside a function, `std::size(list)` does not compile, and going past the end is easy. That is why array functions take a second parameter: the size.',
          'Only reading? Write `const int list[]`. Then a typing mistake cannot damage somebody else\'s data.',
        ],
        [
          'الدالة بيوصلها عنوان أول صندوق وبس. زي ما تقول لصاحبك "شارعنا بيبدأ من هنا" من غير ما تقوله فيه كام بيت.',
          'عشان كده جوه الدالة `std::size(list)` مش بتعمل compile، وسهل جدًا تعدّي النهاية. وده سبب إن دوال الـ arrays بتاخد parameter تاني: العدد.',
          'بتقرا بس؟ اكتب `const int list[]`. ساعتها أي غلطة وإنت بتكتب مش هتبوّظ داتا حد تاني.',
        ],
      ),
      code: program(
        cpp`void show(const int list[], int size) {
  for (int i = 0; i < size; i++) {
    std::cout << list[i] << " ";
  }
}`,
        cpp`int ages[] = {12, 30, 45};
show(ages, std::size(ages));`,
      ),
    },
    {
      id: 'count-above',
      kind: 'code',
      mode: 'write',
      title: t('How many passed?', 'كام واحد نجح؟'),
      body: t('Write `countPassed`. It gets an array it may only **read**, its size, and the pass mark. For this class it returns `3`.', 'اكتب `countPassed`. بتاخد array **للقراية بس**، وعددها، ودرجة النجاح. مع الفصل ده ترجع `3`.'),
      start: program(
        cpp`// Write countPassed here`,
        cpp`int marks[5] = {40, 55, 90, 50, 12};
std::cout << countPassed(marks, 5, 50);`,
      ),
      solution: program(
        cpp`int countPassed(const int marks[], int size, int limit) {
  int passed = 0;
  for (int i = 0; i < size; i++) {
    if (marks[i] >= limit) {
      passed++;
    }
  }
  return passed;
}`,
        cpp`int marks[5] = {40, 55, 90, 50, 12};
std::cout << countPassed(marks, 5, 50);`,
      ),
      hints: [t('`int countPassed(const int marks[], int size, int limit)`', '`int countPassed(const int marks[], int size, int limit)`'), t('Exactly 50 passes too: `>=`.', 'اللي جايب 50 بالظبط ناجح برضه: `>=`.')],
      check: {
        cases: [{ output: '3' }],
        calls: [{ code: 'int a[] = {1, 2, 3};\n  std::cout << countPassed(a, 3, 10);', prints: '0' }, { code: 'const int a[] = {9, 9, 9, 9};\n  std::cout << countPassed(a, 2, 9);', prints: '2' }],
      },
      done: t('We also called it with a size of 2 on an array of 4. A good function trusts the size it is given.', 'إحنا كمان ناديناها بعدد 2 على array فيها 4. الدالة الكويسة بتصدق العدد اللي وصلها.'),
    },
    {
      id: 'modern',
      kind: 'anatomy',
      title: t('The modern row: std::array', 'الصف الحديث: std::array'),
      body: t('The same row of boxes, but it knows its own size and behaves like a normal value. It needs `#include <array>`.', 'نفس صف الصناديق، بس عارف عدده وبيتصرف زي أي قيمة عادية. محتاج `#include <array>`.'),
      parts: [
        { code: 'std::array', name: t('The type', 'النوع'), says: t('From the standard library. As fast as a plain array.', 'من المكتبة الأساسية. وبنفس سرعة الـ array العادية.') },
        { code: '<int,', name: t('What is inside', 'جواها إيه'), says: t('`< >` hold the details of the type. First: the type of each box.', 'الـ `< >` فيهم تفاصيل النوع. الأول: نوع كل صندوق.') },
        { code: ' 3>', name: t('How many', 'كام واحد'), says: t('The size is part of the type: `std::array<int, 3>` and `std::array<int, 4>` are two different types.', 'العدد جزء من النوع: `std::array<int, 3>` و`std::array<int, 4>` نوعين مختلفين.') },
        { code: ' lamps', name: t('The name', 'الاسم'), says: t('No `[ ]` after it this time.', 'المرة دي من غير `[ ]` بعده.') },
        { code: ' = {1, 0, 1};', name: t('The values', 'القيم'), says: t('The same braces as before. `lamps[0]` works as before too.', 'نفس الأقواس بتاعة زمان. و`lamps[0]` شغالة زي ما هي.') },
      ],
    },
    {
      id: 'copy',
      kind: 'predict',
      title: t('Now it copies', 'دلوقتي بتتنسخ'),
      body: t('A plain array cannot even be copied with `=`. This one can.', 'الـ array العادية أصلًا ماينفعش تتنسخ بـ `=`. دي ينفع.'),
      code: mainWith('array')`
std::array<int, 3> mine = {1, 2, 3};
std::array<int, 3> yours = mine;
yours[0] = 50;
std::cout << mine[0] << " " << yours[0] << " " << mine.size();`,
      options: [
        { screen: '50 50 3', why: t('`yours` got its own three boxes, so `mine` did not change.', '`yours` خدت 3 صناديق بتاعتها، فـ `mine` ماتغيرتش.') },
        { screen: '1 50 3', why: t('A full copy, like with an `int`. And `.size()` always knows the answer.', 'نسخة كاملة، زي الـ `int`. و`.size()` عارفة العدد دايمًا.') },
      ],
      answer: 1,
    },
    {
      id: 'at',
      kind: 'idea',
      title: t('A door with a guard', 'باب عليه حارس'),
      body: p(
        [
          '`lamps[7]` trusts you. If box 7 does not exist, you get rubbish or a crash much later, far from the mistake.',
          '`lamps.at(7)` checks first and stops the program at that exact line. It costs almost nothing, so use it whenever the number comes from outside, like from a user.',
          'More actions that come with it: `.front()` is the first, `.back()` is the last, `.fill(0)` puts the same value everywhere, and `==` compares two of them box by box.',
        ],
        [
          '`lamps[7]` بتصدّقك وخلاص. لو صندوق 7 مش موجود، هتاخد زبالة، أو البرنامج يقع بعدين في حتة بعيدة عن الغلطة.',
          '`lamps.at(7)` بتتأكد الأول، وبتوقف البرنامج عند السطر نفسه. تكلفتها تقريبًا ولا حاجة، فاستخدمها لما الرقم يكون جاي من بره، زي اليوزر.',
          'وفيه حاجات تانية جاية معاها: `.front()` الأول، و`.back()` الأخير، و`.fill(0)` تحط نفس القيمة في كله، و`==` تقارن اتنين صندوق بصندوق.',
        ],
      ),
      code: mainWith('array')`
std::array<int, 4> doors = {3, 1, 4, 1};
std::cout << doors.front() << doors.back() << doors.at(2) << "\n";
doors.fill(9);
std::cout << doors[0] << doors[3];`,
    },
    {
      id: 'lottery',
      kind: 'code',
      mode: 'build',
      title: t('Did I win?', 'أنا كسبت؟'),
      body: t('Write `matches`. It gets two `std::array<int, 4>` by `const &` and returns how many positions hold the same number. Here it is `2`.', 'اكتب `matches`. بتاخد اتنين `std::array<int, 4>` بـ `const &`، وترجع كام مكان فيه نفس الرقم في الاتنين. هنا `2`.'),
      start: program(
        cpp`// Write matches here`,
        cpp`std::array<int, 4> ticket = {7, 3, 9, 1};
std::array<int, 4> drawn = {7, 5, 9, 2};
std::cout << matches(ticket, drawn);`,
        'array',
      ),
      solution: program(
        cpp`int matches(const std::array<int, 4>& a, const std::array<int, 4>& b) {
  int same = 0;
  for (std::size_t i = 0; i < a.size(); i++) {
    if (a[i] == b[i]) {
      same++;
    }
  }
  return same;
}`,
        cpp`std::array<int, 4> ticket = {7, 3, 9, 1};
std::array<int, 4> drawn = {7, 5, 9, 2};
std::cout << matches(ticket, drawn);`,
        'array',
      ),
      hints: [t('`int matches(const std::array<int, 4>& a, const std::array<int, 4>& b)`', '`int matches(const std::array<int, 4>& a, const std::array<int, 4>& b)`'), t('One loop, one `i`, both arrays: `a[i] == b[i]`.', 'loop واحدة و`i` واحدة للاتنين: `a[i] == b[i]`.')],
      check: {
        cases: [{ output: '2' }],
        calls: [{ code: 'std::cout << matches({1, 2, 3, 4}, {1, 2, 3, 4});', prints: '4' }, { code: 'std::cout << matches({1, 2, 3, 4}, {4, 3, 2, 1});', prints: '0' }],
      },
      done: t('No size parameter needed: `a.size()` came along by itself.', 'مش محتاجين parameter للعدد: `a.size()` جت معاها لوحدها.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('A plain array goes into a function as "it starts here". Changes reach the original.', 'الـ array العادية بتدخل الدالة على إنها "بتبدأ من هنا". وأي تغيير بيوصل للأصل.'),
        t('Its size does not go with it, so send it too.', 'العدد مش بيروح معاها، فابعته إنت.'),
        t('`const int list[]` means "I only read".', '`const int list[]` يعني "أنا بقرا بس".'),
        t('`std::array<int, 3>` knows its size, copies with `=`, and has `.at()`.', '`std::array<int, 3>` عارفة عددها، وبتتنسخ بـ `=`، وفيها `.at()`.'),
      ],
      next: t('Next: what if you do not know how many boxes you need?', 'اللي جاي: طب لو مش عارف هتحتاج كام صندوق؟'),
    },
  ],
};
