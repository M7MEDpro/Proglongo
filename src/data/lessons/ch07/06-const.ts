import type { Lesson } from '../types.ts';
import { cpp, main, p, program, t } from '../write.ts';

export const constPointers: Lesson = {
  id: 'c7-const',
  title: t('const and pointers', 'const والـ pointers'),
  shortTitle: 'const & pointers',
  goal: t('Lock the note, the house, or both, and read any declaration without fear.', 'اقفل الورقة أو البيت أو الاتنين، واقرا أي تعريف من غير خوف.'),
  xp: 45,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Two things to lock', 'فيه حاجتين تتقفل'),
      body: p(
        [
          'With a normal variable, `const` can only mean one thing. A pointer has two parts: the **note** with the address, and the **house** it leads to. You can lock either one.',
          'Look at where `const` stands compared to the star. **Left of the star: the house is locked. Right of the star: the note is locked.**',
        ],
        [
          'مع المتغير العادي `const` ليها معنى واحد. بس الـ pointer حتتين: **الورقة** اللي فيها العنوان، و**البيت** اللي بتوصّله. وتقدر تقفل أي واحدة فيهم.',
          'بص على مكان `const` من النجمة. **على شمال النجمة: البيت مقفول. على يمين النجمة: الورقة مقفولة.**',
        ],
      ),
    },
    {
      id: 'table',
      kind: 'anatomy',
      stacked: true,
      title: t('All four', 'الأربعة كلهم'),
      body: t('Read each from right to left, and the English sentence falls out by itself.', 'اقرا كل واحدة من اليمين للشمال، والجملة هتطلع لوحدها.'),
      parts: [
        { code: 'int* p', name: t('Nothing locked', 'مفيش حاجة مقفولة'), says: t('"p is a pointer to int." Move it, change what is there.', '"‏p عبارة عن pointer لـ int." حرّكه، وغيّر اللي هناك.') },
        { code: 'const int* p', name: t('Look, do not touch', 'اتفرج وماتلمسش'), says: t('"p is a pointer to int that is const." `*p = 5` is refused, `p = &other` is fine. **By far the most common one.**', '"‏p عبارة عن pointer لـ int اللي هو const." ‏`*p = 5` مرفوضة، و`p = &other` عادي. **وده أكتر واحد هتشوفه بفرق.**') },
        { code: 'int* const p', name: t('Stays put', 'ثابت مكانه'), says: t('"p is a const pointer to int." Always the same house, but you may paint it. Almost a reference.', '"‏p عبارة عن const pointer لـ int." دايمًا نفس البيت، بس تقدر تدهنه. تقريبًا reference.') },
        { code: 'const int* const p', name: t('Both locked', 'الاتنين مقفولين'), says: t('Neither can change.', 'ولا دي ولا دي بتتغير.') },
      ],
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('A read-only tour', 'زيارة للفرجة بس'),
      body: t('`look` may move from box to box, but it may not change a single one.', '`look` بتتنقل من صندوق لصندوق، بس مش من حقها تغيّر ولا واحد.'),
      code: main`
int price = 20;
int other = 35;
const int* look = &price;
std::cout << *look << "\n";
price = 25;
std::cout << *look << "\n";
look = &other;
std::cout << *look << "\n";`,
      after: t('Notice line 3: `price` itself is **not** const, and it did change. `look` only promised not to change it **from here**.', 'خد بالك: `price` نفسه **مش** const، واتغير فعلًا. ‏`look` وعدت بس إنها مش هتغيّره **من ناحيتها**.'),
    },
    {
      id: 'which',
      kind: 'predict',
      title: t('Which line is refused?', 'أنهي سطر مرفوض؟'),
      body: t('One of these lines does not compile.', 'سطر واحد من دول مش هيعمل compile.'),
      code: main`
int a = 1;
int b = 2;
int* const p = &a;
*p = 5;
p = &b;
std::cout << a;`,
      options: [
        { label: t('`*p = 5;`', '`*p = 5;`'), why: t('The house is not locked: there is no `const` left of the star.', 'البيت مش مقفول: مفيش `const` على شمال النجمة.') },
        { label: t('`p = &b;`', '`p = &b;`'), why: t('`const` stands right of the star, so the note is locked. It leads to `a` forever.', '`const` على يمين النجمة، يبقى الورقة مقفولة. هتفضل توصّل لـ `a` للأبد.') },
        { screen: '5', why: t('Without the line `p = &b;` it would print that.', 'كان هيطبعها لو السطر `p = &b;` مش موجود.') },
      ],
      answer: 1,
    },
    {
      id: 'promise',
      kind: 'code',
      mode: 'fix',
      title: t('A function that promises too little', 'دالة وعدها ناقص'),
      body: t('`limits` is const, and `biggest` only reads. But its parameter does not **say** so, and the compiler refuses to hand over the key. Fix the parameter. It should print `90`.', '`limits` نوعها const، و`biggest` بتقرا بس. بس الـ parameter مش **بيقول** كده، فالـ compiler رافض يسلّم المفتاح. ظبّط الـ parameter. المفروض يطبع `90`.'),
      start: program(cpp`int biggest(int* numbers, int count) {
  int best = numbers[0];
  for (int i = 1; i < count; i++) {
    if (numbers[i] > best) {
      best = numbers[i];
    }
  }
  return best;
}`, cpp`const int limits[3] = {50, 90, 30};
std::cout << biggest(limits, 3);`),
      solution: program(cpp`int biggest(const int* numbers, int count) {
  int best = numbers[0];
  for (int i = 1; i < count; i++) {
    if (numbers[i] > best) {
      best = numbers[i];
    }
  }
  return best;
}`, cpp`const int limits[3] = {50, 90, 30};
std::cout << biggest(limits, 3);`),
      hints: [t('`const int* numbers`: a promise to look only.', '`const int* numbers`: وعد إنها هتتفرج بس.')],
      check: { cases: [{ output: '90' }], calls: [{ code: 'const int a[2] = {-4, -9}; int b[1] = {7}; std::cout << biggest(a, 2) << biggest(b, 1);', prints: '-47' }] },
      done: t('Adding a promise is always allowed: an `int*` may be passed as `const int*`. Taking it away is not.', 'إنك تزوّد وعد دايمًا مسموح: `int*` ينفع يتبعت كـ `const int*`. بس إنك تشيل الوعد، لأ.'),
    },
    {
      id: 'arrange',
      kind: 'arrange',
      title: t('Build the declaration', 'ركّب التعريف'),
      body: t('A pointer that always stays on `score`, but may change it. Then it prints 11.', 'pointer بيفضل دايمًا على `score`، بس ينفع يغيّره. وبعدها يطبع 11.'),
      pieces: ['int*', 'const', 'keeper', '=', '&score', ';'],
      before: `#include <iostream>\n\nint main() {\n  int score = 10;\n  `,
      after: `\n  ++*keeper;\n  std::cout << score;\n  return 0;\n}\n`,
      done: t('With `const` before `int` instead, `++*keeper` would be refused.', 'لو `const` جت قبل `int`، كان `++*keeper` اترفض.'),
    },
    {
      id: 'count',
      kind: 'code',
      mode: 'write',
      title: t('Only looking', 'بتفرج بس'),
      body: t('Write `countAbove(from, to, limit)`: how many numbers between the two pointers are greater than `limit`? Make the promise not to change anything. It must also accept a const array.\n\nResult: `2`.', 'اكتب `countAbove(from, to, limit)`: كام رقم بين الـ 2 pointers أكبر من `limit`؟ وحط وعد إنك مش هتغيّر حاجة. ولازم تقبل const array كمان.\n\nالناتج: `2`.'),
      start: program(cpp`// Write countAbove here`, cpp`const int temps[5] = {22, 35, 19, 41, 30};
std::cout << countAbove(temps, temps + 5, 30);`),
      solution: program(cpp`int countAbove(const int* from, const int* to, int limit) {
  int count = 0;
  for (; from != to; from++) {
    if (*from > limit) {
      count++;
    }
  }
  return count;
}`, cpp`const int temps[5] = {22, 35, 19, 41, 30};
std::cout << countAbove(temps, temps + 5, 30);`),
      hints: [t('`int countAbove(const int* from, const int* to, int limit)`', '`int countAbove(const int* from, const int* to, int limit)`'), t('`from` itself is not const, so `from++` is fine.', '`from` نفسها مش const، فـ `from++` عادي.')],
      check: { cases: [{ output: '2' }], calls: [{ code: 'int a[3] = {1, 2, 3}; std::cout << countAbove(a, a + 3, 0) << countAbove(a, a, 0) << countAbove(a + 1, a + 3, 2);', prints: '301' }] },
      done: t('`const int*` for reading, `int*` for changing. Anyone who reads the first line now knows which one it is.', '`const int*` للقراية، و`int*` للتغيير. وأي حد يقرا أول سطر هيعرف على طول.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`const int* p`: look, do not touch.', '`const int* p`: اتفرج وماتلمسش.'),
        t('`int* const p`: always the same box.', '`int* const p`: دايمًا نفس الصندوق.'),
        t('Read it from right to left.', 'اقراها من اليمين للشمال.'),
        t('Functions that only read take `const`.', 'الدوال اللي بتقرا بس بتاخد `const`.'),
      ],
      next: t('Next: where all these boxes stand, and how long they live.', 'اللي جاي: الصناديق دي كلها واقفة فين، وبتعيش قد إيه.'),
    },
  ],
};
