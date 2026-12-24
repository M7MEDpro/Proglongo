import type { Lesson } from '../types.ts';
import { cpp, main, p, program, t } from '../write.ts';

export const memoryBugs: Lesson = {
  id: 'c7-leaks',
  title: t('new and delete: what goes wrong', 'new وdelete: إيه اللي بيبوظ'),
  shortTitle: 'Memory bugs',
  goal: t('Recognise the four classic memory bugs, and fix each of them.', 'اعرف الأربع bugs الكلاسيكية بتاعة الذاكرة، وصلّح كل واحدة.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Four ways to lose', '4 طرق تخسر بيهم'),
      body: p(
        [
          'About 70% of the serious security holes in Windows and Chrome come from memory mistakes. Nearly all of them belong to one of four families:',
          '**Leak**: never given back. **Use after free**: used after giving it back. **Double delete**: given back twice. **Out of bounds**: used the neighbour\'s box.',
          'Our little machine catches all four and tells you the line. In real C++ you need a tool for that, and in chapter 16 you will meet it.',
        ],
        [
          'حوالي 70% من الثغرات الخطيرة في Windows وChrome سببها أخطاء ذاكرة. وتقريبًا كلها من عيلة من أربعة:',
          '**Leak**: ماترجّعتش أبدًا. **Use after free**: استخدمتها بعد ما رجّعتها. **Double delete**: رجّعتها مرتين. **Out of bounds**: استخدمت صندوق الجار.',
          'المكنة الصغيرة بتاعتنا بتمسك الأربعة وتقولك السطر. في ‎C++‎ الحقيقي محتاج أداة لكده، وهتقابلها في فصل 16.',
        ],
      ),
    },
    {
      id: 'leak',
      kind: 'watch',
      title: t('The lost address', 'العنوان اللي ضاع'),
      body: t('Watch the heap in the third line of `main`. The box with 1 is still rented, but nobody knows its address any more.', 'بص على الـ heap في تالت سطر في `main`. الصندوق اللي فيه 1 لسه متأجّر، بس مابقاش فيه حد عارف عنوانه.'),
      code: main`
int* p = new int(1);
std::cout << *p << "\n";
p = new int(2);
std::cout << *p << "\n";
delete p;`,
      after: t('That is a **leak**. One `int` hurts nobody. In a game that leaks 60 times a second, the memory fills up until it crashes after an hour.', 'ده **leak** (تسريب). ‏`int` واحد مش هيضر حد. بس لعبة بتسرّب 60 مرة في الثانية، الذاكرة هتتملي لحد ما تقع بعد ساعة.'),
    },
    {
      id: 'fix-leak',
      kind: 'code',
      mode: 'write',
      title: t('Count the news', 'عد الـ new'),
      body: t('This program should print `30`. It does, but it leaks. Write it so that nothing is lost: put the sum in a normal variable, give **both** boxes back, and only then print.', 'البرنامج ده المفروض يطبع `30`. وبيطبعها فعلًا، بس بيسرّب. اكتبه من غير ما حاجة تضيع: حط المجموع في متغير عادي، ورجّع **الصندوقين**، وبعدها اطبع.'),
      start: main`
int* a = new int(10);
int* b = new int(20);
std::cout << *a + *b;`,
      solution: main`
int* a = new int(10);
int* b = new int(20);
int sum = *a + *b;
delete a;
delete b;
std::cout << sum;`,
      hints: [t('Two times `new`, so two times `delete`.', '`new` مرتين، يبقى `delete` مرتين.'), t('Read the values before you give the boxes back: `int sum = *a + *b;`', 'اقرا القيم قبل ما ترجّع الصناديق: `int sum = *a + *b;`')],
      check: { cases: [{ output: '30' }], uses: [{ code: 'delete a', say: t('Box `a` is never given back.', 'الصندوق `a` ماترجّعش.') }, { code: 'delete b', say: t('Box `b` is never given back.', 'الصندوق `b` ماترجّعش.') }] },
      done: t('Rule of thumb: count the `new`s, count the `delete`s. Every path through the program needs the same number of both.', 'قاعدة سريعة: عد الـ `new` وعد الـ `delete`. أي طريق في البرنامج لازم العددين فيه زي بعض.'),
    },
    {
      id: 'after-free',
      kind: 'code',
      mode: 'fix',
      title: t('One line too early', 'بدري سطر'),
      body: t('Run it and read the message. The lines are all correct, only their order is not. It should print `Bye, 7`.', 'شغّلها واقرا الرسالة. السطور كلها صح، الترتيب بس هو اللي غلط. المفروض يطبع `Bye, 7`.'),
      start: main`
int* player = new int(7);
delete player;
std::cout << "Bye, " << *player;`,
      solution: main`
int* player = new int(7);
std::cout << "Bye, " << *player;
delete player;`,
      hints: [t('Use it first, give it back last.', 'استخدمه الأول، ورجّعه في الآخر.')],
      check: { cases: [{ output: 'Bye, 7' }], uses: [{ code: 'delete player', say: t('It still has to be given back.', 'لسه لازم يترجع.') }] },
      done: t('**Use after free.** In real C++ the box may already belong to somebody else. Attackers love it, because they can choose what is in it.', '**Use after free.** في ‎C++‎ الحقيقي الصندوق ممكن يكون بقى بتاع حد تاني. والمخترقين بيحبوها، لأنهم يقدروا يختاروا اللي جواه.'),
    },
    {
      id: 'two-owners',
      kind: 'code',
      mode: 'fix',
      title: t('Two notes, one box', 'ورقتين وصندوق واحد'),
      body: t('`b = a` copies the **note**, not the box. So both `delete`s give back the same box. Give `b` a box of its own, with the same number in it. It should print `5 6`.', '`b = a` بتنسخ **الورقة** مش الصندوق. فالـ 2 `delete` بيرجّعوا نفس الصندوق. ادي `b` صندوق بتاعه هو، فيه نفس الرقم. المفروض يطبع `5 6`.'),
      start: main`
int* a = new int(5);
int* b = a;
*b = *b + 1;
std::cout << *a << " " << *b;
delete a;
delete b;`,
      solution: main`
int* a = new int(5);
int* b = new int(*a);
*b = *b + 1;
std::cout << *a << " " << *b;
delete a;
delete b;`,
      hints: [t('A new box that starts with the value of the other: `new int(*a)`', 'صندوق جديد بيبدأ بقيمة التاني: `new int(*a)`')],
      check: { cases: [{ output: '5 6' }] },
      done: t('Copying the pointer is a **shallow** copy, copying the box is a **deep** copy. Remember these words for chapter 9.', 'نسخ الـ pointer اسمه **shallow copy**، ونسخ الصندوق اسمه **deep copy**. افتكر الكلمتين دول لفصل 9.'),
    },
    {
      id: 'null-delete',
      kind: 'predict',
      title: t('Deleting nothing', 'ترجّع ولا حاجة'),
      body: t('What happens here?', 'إيه اللي هيحصل هنا؟'),
      code: main`
int* p = new int(3);
delete p;
p = nullptr;
delete p;
std::cout << "fine";`,
      options: [
        { label: t('It stops with "double delete"', 'بيقف بـ "double delete"'), why: t('It would without the line `p = nullptr;`.', 'كان هيقف لو السطر `p = nullptr;` مش موجود.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('Every line is allowed.', 'كل السطور مسموحة.') },
        { screen: 'fine', why: t('`delete` on a null pointer does nothing, on purpose. That is why people write `p = nullptr;` right after it.', '`delete` على null pointer مابتعملش حاجة، وده مقصود. وعشان كده الناس بتكتب `p = nullptr;` بعدها على طول.') },
      ],
      answer: 2,
    },
    {
      id: 'early-return',
      kind: 'code',
      mode: 'fix',
      title: t('The forgotten exit', 'الخروج اللي اتنسى'),
      body: t('`average` prints the right numbers. But the early `return` leaves without giving the row back. Fix it, so that every way out cleans up.\n\nIt should print `20 0`.', '`average` بتطبع الأرقام الصح. بس الـ `return` البدري بيخرج من غير ما يرجّع الصف. وفيها كمان حاجة غلط في الـ `delete`. صلّحها عشان كل طريق خروج ينضف وراه.\n\nالمفروض تطبع `20 0`.'),
      start: program(cpp`int average(int count) {
  int* a = new int[count + 1]{};
  if (count == 0) {
    return 0;
  }
  int sum = 0;
  for (int i = 0; i < count; i++) {
    a[i] = (i + 1) * 10;
    sum += a[i];
  }
  delete a;
  return sum / count;
}`, cpp`std::cout << average(3) << " " << average(0);`),
      solution: program(cpp`int average(int count) {
  int* a = new int[count + 1]{};
  if (count == 0) {
    delete[] a;
    return 0;
  }
  int sum = 0;
  for (int i = 0; i < count; i++) {
    a[i] = (i + 1) * 10;
    sum += a[i];
  }
  delete[] a;
  return sum / count;
}`, cpp`std::cout << average(3) << " " << average(0);`),
      hints: [t('It came from `new int[...]`, so it goes back with `delete[]`.', 'جه من `new int[...]`، يبقى يرجع بـ `delete[]`.'), t('Also put `delete[] a;` before `return 0;`.', 'وكمان حط `delete[] a;` قبل `return 0;`.')],
      check: { cases: [{ output: '20 0' }], uses: [{ code: 'delete[] a; return 0;', say: t('The early `return 0;` still leaves without `delete[] a;`.', 'الـ `return 0;` البدري لسه بيخرج من غير `delete[] a;`.') }] },
      done: t('The more exits, the easier it is to forget one. Chapter 9 solves this for good: an object that cleans up **by itself** when it dies.', 'كل ما الخروجات تزيد، سهل تنسى واحد. وفصل 9 بيحلها نهائي: object بينضف **لوحده** لما يموت.'),
    },
    {
      id: 'grow',
      kind: 'code',
      mode: 'write',
      title: t('How a vector grows', 'الـ vector بيكبر إزاي'),
      body: t('A row on the heap cannot be made longer. A vector rents a bigger one, copies everything over, and gives the old one back.\n\nWrite `grow(old, size, bigger)`: it returns a new row with `bigger` boxes. The first `size` are copies, the rest are 0, and the old row is given back.\n\nResult: `7 8 0 0 `.', 'الصف اللي على الـ heap ماينفعش يطول. فالـ vector بيأجّر واحد أكبر، وينقل كل حاجة، ويرجّع القديم.\n\nاكتب `grow(old, size, bigger)`: بترجّع صف جديد فيه `bigger` صناديق. أول `size` نسخة، والباقي 0، والصف القديم بيترجع.\n\nالناتج: `7 8 0 0 `.'),
      start: program(cpp`// Write grow here`, cpp`int* a = new int[2]{7, 8};
a = grow(a, 2, 4);
for (int i = 0; i < 4; i++) {
  std::cout << a[i] << " ";
}
delete[] a;`),
      solution: program(cpp`int* grow(int* old, int size, int bigger) {
  int* fresh = new int[bigger]{};
  for (int i = 0; i < size; i++) {
    fresh[i] = old[i];
  }
  delete[] old;
  return fresh;
}`, cpp`int* a = new int[2]{7, 8};
a = grow(a, 2, 4);
for (int i = 0; i < 4; i++) {
  std::cout << a[i] << " ";
}
delete[] a;`),
      hints: [t('Rent it clean: `int* fresh = new int[bigger]{};`', 'أجّره نضيف: `int* fresh = new int[bigger]{};`'), t('Copy with a loop, then `delete[] old;`, then return the new address.', 'انقل بـ loop، وبعدها `delete[] old;`، وبعدها رجّع العنوان الجديد.')],
      check: { cases: [{ output: '7 8 0 0' }], calls: [{ code: 'int* b = new int[1]{5}; b = grow(b, 1, 2); b[1] = 6; b = grow(b, 2, 3); std::cout << b[0] << b[1] << b[2]; delete[] b;', prints: '560' }], uses: [{ code: 'delete[] old', say: t('The old row has to be given back.', 'الصف القديم لازم يترجع.') }] },
      done: t('Now you also know **why** pointers into a growing vector die: the old row was deleted.', 'ودلوقتي عرفت كمان **ليه** الـ pointers اللي جوه vector بيكبر بتموت: الصف القديم اتعمله delete.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Leak: the address is gone, the box is not.', 'الـ leak: العنوان ضاع والصندوق لسه موجود.'),
        t('Never use a box after `delete`, and delete it once.', 'ماتستخدمش صندوق بعد `delete`، وامسحه مرة واحدة.'),
        t('Copying a pointer does not copy the box.', 'نسخ الـ pointer مش بينسخ الصندوق.'),
        t('Every way out of a function has to clean up.', 'كل طريق خروج من الدالة لازم ينضف وراه.'),
      ],
      next: t('Next: a pointer that leads to code instead of data.', 'اللي جاي: pointer بيوصّل لكود مش لبيانات.'),
    },
  ],
};
