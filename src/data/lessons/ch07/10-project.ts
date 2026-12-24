import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const NEW_BAG = cpp`int* newRow(int size) {
  return new int[size]{};
}`;
const COPY = cpp`void copyRow(const int* from, const int* to, int* target) {
  while (from != to) {
    *target = *from;
    from++;
    target++;
  }
}`;
const ADD = cpp`void add(int*& row, int& size, int& room, int value) {
  if (size == room) {
    int* bigger = newRow(room * 2);
    copyRow(row, row + size, bigger);
    delete[] row;
    row = bigger;
    room = room * 2;
  }
  row[size] = value;
  size++;
}`;
const FIND = cpp`int* findIn(int* row, int size, int wanted) {
  for (int* p = row; p != row + size; p++) {
    if (*p == wanted) {
      return p;
    }
  }
  return nullptr;
}`;
const REMOVE = cpp`void removeAt(int* row, int& size, int* place) {
  copyRow(place + 1, row + size, place);
  size--;
}`;
const PRINT = cpp`void print(const int* row, int size) {
  for (int i = 0; i < size; i++) {
    std::cout << row[i] << " ";
  }
  std::cout << "\n";
}`;
const STEP1 = cpp`int* row = newRow(3);
row[1] = 5;
std::cout << row[0] << row[1] << row[2] << "\n";
delete[] row;`;
const STEP2 = cpp`int a[3] = {4, 5, 6};
int b[3] = {0, 0, 0};
copyRow(a, a + 3, b);
std::cout << b[0] << b[1] << b[2] << "\n";`;
const STEP3 = cpp`int size = 0;
int room = 2;
int* row = newRow(room);
for (int i = 1; i <= 5; i++) {
  add(row, size, room, i * 10);
}
print(row, size);
std::cout << size << " of " << room << "\n";
delete[] row;`;
const STEP4 = cpp`int row[4] = {8, 6, 7, 5};
int* seven = findIn(row, 4, 7);
std::cout << seven - row << "\n";
std::cout << (findIn(row, 4, 1) == nullptr) << "\n";`;
const STEP5 = cpp`int size = 0;
int room = 2;
int* row = newRow(room);
int command = 0;
int value = 0;
while (std::cin >> command >> value) {
  if (command == 1) {
    add(row, size, room, value);
  } else if (command == 2) {
    int* place = findIn(row, size, value);
    if (place) {
      removeAt(row, size, place);
    } else {
      std::cout << "no " << value << "\n";
    }
  }
}
print(row, size);
delete[] row;`;

export const memoryDetective: Lesson = {
  id: 'c7-project',
  title: t('Project: your own growing list', 'مشروع: القايمة بتاعتك اللي بتكبر'),
  shortTitle: 'Project: growing list',
  goal: t('Rebuild the inside of std::vector with nothing but pointers, new and delete.', 'ابني std::vector من جوه بـ pointers وnew وdelete بس.'),
  xp: 120,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('No std::vector today', 'النهاردة من غير std::vector'),
      body: p(
        [
          'You have used `std::vector` since chapter 5. Today you build what is inside it, and every tool of this chapter gets a job.',
          'The plan: a row on the heap, a number for how many boxes are **used** (`size`), and one for how many there **are** (`room`). When it is full, move to a row twice as big.',
          'Five small functions: `newRow`, `copyRow`, `add`, `findIn`, `removeAt`. Each one is tested before the next.',
        ],
        [
          'إنت بتستخدم `std::vector` من فصل 5. النهاردة هتبني اللي جواه، وكل أداة في الفصل ده ليها شغلانة.',
          'الخطة: صف على الـ heap، ورقم بيقول كام صندوق **مستخدم** (`size`)، ورقم بيقول **فيه** كام (`room`). ولما يتملي، نعزّل لصف ضعفه.',
          '5 دوال صغيرة: `newRow` و`copyRow` و`add` و`findIn` و`removeAt`. وكل واحدة بتتجرب قبل اللي بعدها.',
        ],
      ),
    },
    {
      id: 'why-double',
      kind: 'predict',
      title: t('Why twice as big?', 'ليه الضعف؟'),
      body: t('Real vectors do it too. `capacity()` is the number of boxes that are there. We add 5 items to a vector with room for 2. How big is it at the end?', 'الـ vectors الحقيقية بتعمل كده برضه. ‏`capacity()` عدد الصناديق الموجودة. بنضيف 5 عناصر لـ vector فيه مكان لـ 2. في الآخر حجمه كام؟'),
      code: program('', cpp`std::vector<int> v;
v.reserve(2);
for (int i = 0; i < 5; i++) {
  v.push_back(i);
}
std::cout << v.size() << " " << v.capacity();`, 'vector'),
      options: [
        { screen: '5 5', why: t('If it grew by one box at a time, it would have to copy everything on **every** `push_back`.', 'لو كان بيكبر صندوق صندوق، كان هينسخ كل حاجة مع **كل** `push_back`.') },
        { screen: '5 8', why: t('2, then 4, then 8. By doubling, moves become rare: for a million items it only moves about 20 times.', '2 وبعدها 4 وبعدها 8. ومع المضاعفة العزال بيبقى نادر: لمليون عنصر بيعزّل حوالي 20 مرة بس.') },
        { screen: '5 6', why: t('It doubles, it does not add 2.', 'بيتضاعف، مش بيزيد 2.') },
      ],
      answer: 1,
    },
    {
      id: 'new-row',
      kind: 'code',
      mode: 'build',
      title: t('1. A clean row', '1. صف نضيف'),
      body: t('Write `newRow(size)`: it rents `size` ints on the heap, all of them 0, and returns the address of the first. Expected: `050`.', 'اكتب `newRow(size)`: تأجّر `size` ints من الـ heap، كلهم 0، وترجّع عنوان أولهم. المتوقع: `050`.'),
      start: program(cpp`// newRow`, STEP1),
      solution: program(NEW_BAG, STEP1),
      hints: [t('It returns an address: `int* newRow(int size)`', 'بترجّع عنوان: `int* newRow(int size)`'), t('`return new int[size]{};`', '`return new int[size]{};`')],
      check: { cases: [{ output: '050' }], calls: [{ code: 'int* r = newRow(2); std::cout << r[0] << r[1]; delete[] r;', prints: '00' }] },
      done: t('The `{}` makes the difference between zeros and garbage.', 'الـ `{}` هي الفرق بين أصفار وزبالة.'),
    },
    {
      id: 'copy',
      kind: 'code',
      mode: 'build',
      from: 'new-row',
      title: t('2. Move the furniture', '2. انقل العفش'),
      body: t('Write `copyRow(from, to, target)`: copy everything from `from` up to (not including) `to` into the boxes that start at `target`. The source is only read, so promise it with `const`.\n\nReplace `main` with the lines you see below your functions. Expected: `456`.', 'اكتب `copyRow(from, to, target)`: انسخ كل حاجة من `from` لحد `to` (من غيرها) للصناديق اللي بتبدأ عند `target`. المصدر بيتقري بس، فاوعد بده بـ `const`.\n\nوغيّر `main` عشان تجرّبها: اعمل array فيها 4 و5 و6، وانسخها لواحدة تانية فيها أصفار، واطبع التانية. المتوقع: `456`.'),
      start: program(NEW_BAG, STEP1),
      solution: program(`${NEW_BAG}\n\n${COPY}`, STEP2),
      hints: [t('`void copyRow(const int* from, const int* to, int* target)`', '`void copyRow(const int* from, const int* to, int* target)`'), t('Until `from` reaches `to`: `*target = *from;` and move both.', 'لحد ما `from` توصل لـ `to`: ‏`*target = *from;` وحرّك الاتنين.'), t('In `main`: `int a[3] = {4, 5, 6}; int b[3] = {0, 0, 0}; copyRow(a, a + 3, b);`', 'في `main`: ‏`int a[3] = {4, 5, 6}; int b[3] = {0, 0, 0}; copyRow(a, a + 3, b);`')],
      check: { cases: [{ output: '456' }], calls: [{ code: 'const int a[4] = {1, 2, 3, 4}; int b[4] = {9, 9, 9, 9}; copyRow(a + 1, a + 3, b); copyRow(a, a, b); std::cout << b[0] << b[1] << b[2] << b[3];', prints: '2399' }] },
      done: t('That is `std::copy` from `<algorithm>`, letter for letter.', 'ده `std::copy` من `<algorithm>` بالحرف.'),
    },
    {
      id: 'add',
      kind: 'code',
      mode: 'build',
      title: t('3. Add, and grow when full', '3. ضيف، واكبر لو مليان'),
      body: t('Write `add(row, size, room, value)`. If `size` equals `room`: rent a row twice as big, copy, give the old one back, and remember the new address and the new room. Then put the value in the first free box.\n\n`row` is an `int*&`: a reference to a pointer, so the caller\'s pointer moves too. Expected: `10 20 30 40 50 ` and `5 of 8`.', 'اكتب `add(row, size, room, value)`. لو `size` بقت قد `room`: أجّر صف ضعفه، وانسخ، ورجّع القديم، وافتكر العنوان الجديد والمكان الجديد. وبعدها حط القيمة في أول صندوق فاضي.\n\n‏`row` نوعها `int*&`: ‏reference على pointer، عشان الـ pointer بتاع اللي نادى يتحرك هو كمان. المتوقع: `10 20 30 40 50 ` و`5 of 8`.'),
      start: program(`${NEW_BAG}\n\n${COPY}\n\n${PRINT}\n\n${cpp`void add(int*& row, int& size, int& room, int value) {
  // Full? Then move first.

  // Then add the value.
}`}`, STEP3),
      solution: program(`${NEW_BAG}\n\n${COPY}\n\n${PRINT}\n\n${ADD}`, STEP3),
      hints: [t('`if (size == room)`, then `int* bigger = newRow(room * 2);`', '`if (size == room)` وبعدها `int* bigger = newRow(room * 2);`'), t('`copyRow(row, row + size, bigger); delete[] row; row = bigger; room = room * 2;`', '`copyRow(row, row + size, bigger); delete[] row; row = bigger; room = room * 2;`'), t('Outside the `if`: `row[size] = value; size++;`', 'بره الـ `if`: ‏`row[size] = value; size++;`')],
      check: {
        cases: [{ output: '10 20 30 40 50\n5 of 8' }],
        calls: [{ code: 'int size = 0; int room = 1; int* row = newRow(room); add(row, size, room, 7); std::cout << size << room; add(row, size, room, 8); std::cout << size << room << row[0] << row[1]; delete[] row;', prints: '112278' }],
        uses: [{ code: 'delete[] row; row =', say: t('Give the old row back with `delete[] row;` right before `row` gets the new address.', 'رجّع الصف القديم بـ `delete[] row;` قبل ما `row` تاخد العنوان الجديد على طول.') }],
      },
      done: t('That is `push_back`. Watch the memory once: the old row disappears and the pointer jumps to the new one.', 'دي `push_back`. اتفرج على الذاكرة مرة: الصف القديم بيختفي والـ pointer بينط على الجديد.'),
    },
    {
      id: 'find',
      kind: 'code',
      mode: 'build',
      title: t('4. Find', '4. دوّر'),
      body: t('Write `findIn(row, size, wanted)`: the address of the first match, or `nullptr`. Try it with a walking pointer. Expected: `2` and `1`.', 'اكتب `findIn(row, size, wanted)`: عنوان أول واحد مطابق، أو `nullptr`. وجرّبها بـ pointer ماشي. المتوقع: `2` و`1`.'),
      start: program(cpp`// findIn`, STEP4),
      solution: program(FIND, STEP4),
      hints: [t('`for (int* p = row; p != row + size; p++)`', '`for (int* p = row; p != row + size; p++)`')],
      check: { cases: [{ output: '2\n1' }], calls: [{ code: 'int a[3] = {1, 1, 2}; std::cout << findIn(a, 3, 1) - a << findIn(a, 3, 2) - a << (findIn(a, 0, 1) == nullptr);', prints: '021' }] },
      done: t('Address minus address gives the place. That is how you turn a pointer back into an index.', 'عنوان ناقص عنوان بيدّيك المكان. كده بترجّع الـ pointer لرقم index.'),
    },
    {
      id: 'whole',
      kind: 'code',
      mode: 'build',
      title: t('5. Remove, and the whole thing', '5. امسح، والبرنامج كله'),
      body: t('Only `removeAt(row, size, place)` is missing: move everything **behind** `place` one box to the left, and make `size` smaller. Hint: you already have a function that moves things.\n\nThe program reads commands: `1 x` adds x, `2 x` removes x.', 'فاضل بس `removeAt(row, size, place)`: حرّك كل اللي **بعد** `place` صندوق للشمال، وصغّر `size`. وعندك خلاص دالة بتنقل الحاجات.\n\nوالبرنامج بيقرا أوامر: `1 x` بتضيف x، و`2 x` بتمسح x.'),
      start: program(`${NEW_BAG}\n\n${COPY}\n\n${PRINT}\n\n${ADD}\n\n${FIND}\n\n// removeAt`, STEP5),
      solution: program(`${NEW_BAG}\n\n${COPY}\n\n${PRINT}\n\n${ADD}\n\n${FIND}\n\n${REMOVE}`, STEP5),
      input: '1 10 1 20 1 30 2 20 2 99 1 40',
      hints: [t('`void removeAt(int* row, int& size, int* place)`', '`void removeAt(int* row, int& size, int* place)`'), t('From `place + 1` to `row + size`, into `place`: `copyRow(place + 1, row + size, place);`', 'من `place + 1` لحد `row + size` جوه `place`: ‏`copyRow(place + 1, row + size, place);`')],
      check: {
        cases: [{ input: '1 10 1 20 1 30 2 20 2 99 1 40', output: 'no 99\n10 30 40' }, { input: '1 5 2 5', output: '' }, { input: '1 1 1 2 1 3 2 3 2 1', output: '2' }],
        calls: [{ code: 'int a[3] = {7, 8, 9}; int n = 3; removeAt(a, n, a); std::cout << n << a[0] << a[1];', prints: '289' }],
      },
      done: t('You have written the heart of `std::vector`. It took five functions, and a person who must never forget `delete[]`. In chapter 9 you will turn it into a class that never forgets.', 'إنت كتبت قلب `std::vector`. احتاج 5 دوال، وبني آدم ماينساش `delete[]` أبدًا. وفي فصل 9 هتحوّله لـ class مابينساش.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 7 done', 'فصل 7 خلص'),
      points: [
        t('You know what is inside a variable: bytes, bits, and a type that reads them.', 'بقيت عارف جوه المتغير إيه: bytes وbits ونوع بيقراهم.'),
        t('You can point, walk, look without touching, and point at nothing.', 'بتعرف تشاور، وتمشي، وتتفرج من غير ما تلمس، وتشاور على ولا حاجة.'),
        t('You know the stack, the heap, and the four classic bugs.', 'عارف الـ stack والـ heap والأربع bugs الكلاسيكية.'),
        t('And you built a list that grows by itself.', 'وبنيت قايمة بتكبر لوحدها.'),
      ],
      next: t('Next chapter: your own types. A player with a name, health and a bag, in one variable.', 'الفصل الجاي: أنواع بتاعتك إنت. لاعب ليه اسم وصحة وشنطة، في متغير واحد.'),
    },
  ],
};
