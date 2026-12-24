import type { Lesson } from '../types.ts';
import { cpp, main, p, program, t } from '../write.ts';

export const pointersAndArrays: Lesson = {
  id: 'c7-arrays',
  title: t('Pointers and arrays', 'الـ pointers والـ arrays'),
  shortTitle: 'Pointers & arrays',
  goal: t('Walk through an array with a pointer, and see what brackets really do.', 'امشي في array بـ pointer، وشوف الأقواس بتعمل إيه بجد.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Neighbours', 'جيران'),
      body: p(
        [
          'The boxes of an array stand right next to each other. Know where the first one is, and you know where all of them are.',
          'So when you hand an array to somebody, C++ does not hand over all the boxes. It hands over **the address of the first one**. Remember how a function could not tell how long its array is? This is why: it only got one address.',
        ],
        [
          'صناديق الـ array واقفين لازقين في بعض. لو عرفت الأول فين، تبقى عرفت كلهم فين.',
          'فلما بتدي array لحد، ‎C++‎ مابتديلوش الصناديق كلها. بتديله **عنوان أول واحد** بس. فاكر لما الدالة ماكانتش عارفة الـ array طولها كام؟ ده السبب: هي خدت عنوان واحد وخلاص.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Plus one means next door', 'زائد واحد يعني الجار'),
      body: t('Look at the addresses. An `int` takes 4 bytes, so its neighbour lives 4 further. `p + 1` knows that: it moves by one **item**, not by one byte.', 'بص على العناوين. الـ `int` بياخد 4 bytes، فالجار ساكن بعده بـ 4. و`p + 1` فاهمة ده: بتتحرك **عنصر** مش byte.'),
      code: main`
int days[4] = {31, 28, 31, 30};
int* p = days;
std::cout << *p << "\n";
std::cout << *(p + 1) << "\n";
p++;
p++;
std::cout << *p << "\n";
std::cout << p - days << "\n";`,
      after: t('`p - days` tells how many items lie between two pointers: here you are at place 2.', '`p - days` بتقولك فيه كام عنصر بين الاتنين: إنت هنا في مكان 2.'),
    },
    {
      id: 'brackets',
      kind: 'anatomy',
      stacked: true,
      title: t('What the brackets hide', 'الأقواس مخبية إيه'),
      body: t('These all reach the same box. The square brackets are only a nicer way to write the last one.', 'كل دول بيوصلوا لنفس الصندوق. والأقواس المربعة مجرد شكل أحلى لآخر واحدة.'),
      parts: [
        { code: 'days[2]', name: t('With brackets', 'بالأقواس'), says: t('Place 2.', 'المكان رقم 2.') },
        { code: 'p[2]', name: t('On a pointer', 'على pointer'), says: t('Works too. A pointer into an array can be used like the array.', 'شغالة برضه. أي pointer جوه array ينفع تستخدمه كأنه الـ array.') },
        { code: '*(days + 2)', name: t('By hand', 'بإيدك'), says: t('Start at the first, go 2 further, look inside. That is why counting starts at 0: the first box is **0 steps** away.', 'ابدأ من الأول، امشي 2، بص جواه. وعشان كده العد بيبدأ من 0: أول صندوق على بعد **0 خطوة**.') },
      ],
    },
    {
      id: 'where',
      kind: 'predict',
      title: t('Star or plus first?', 'النجمة ولا الجمع الأول؟'),
      body: t('The star is stronger than the plus. What does this print?', 'النجمة أقوى من الجمع. ده هيطبع إيه؟'),
      code: main`
int a[3] = {10, 20, 30};
std::cout << *a + 1 << " " << *(a + 1);`,
      options: [
        { screen: '20 20', why: t('Without parentheses the star goes first: the value 10, then plus 1.', 'من غير أقواس النجمة بتشتغل الأول: القيمة 10 وبعدها زائد 1.') },
        { screen: '11 20', why: t('`*a + 1` is "the value there, plus one". `*(a + 1)` is "the value one further".', '`*a + 1` يعني "القيمة اللي هناك زائد واحد". و`*(a + 1)` يعني "القيمة اللي بعدها بواحد".') },
        { screen: '11 11', why: t('The parentheses make the address move first.', 'الأقواس بتخلي العنوان يتحرك الأول.') },
      ],
      answer: 1,
    },
    {
      id: 'sum',
      kind: 'code',
      mode: 'write',
      title: t('Walk with your fingers', 'امشي بصوابعك'),
      body: t('Write `sum(from, to)`: add everything from `from` up to, but **not including**, `to`. Two pointers describe any part of an array.\n\nThe first call covers everything, the second only the middle: `100 50`.', 'اكتب `sum(from, to)`: اجمع كل حاجة من `from` لحد `to` **ومن غيرها**. وبـ 2 pointers تقدر توصف أي حتة من الـ array.\n\nأول نداء على الكل، والتاني على النص بس: `100 50`.'),
      start: program(cpp`int sum(const int* from, const int* to) {

}`, cpp`int a[4] = {10, 20, 30, 40};
std::cout << sum(a, a + 4) << " " << sum(a + 1, a + 3);`),
      solution: program(cpp`int sum(const int* from, const int* to) {
  int total = 0;
  while (from != to) {
    total += *from;
    from++;
  }
  return total;
}`, cpp`int a[4] = {10, 20, 30, 40};
std::cout << sum(a, a + 4) << " " << sum(a + 1, a + 3);`),
      hints: [t('`while (from != to)`: until the two meet.', '`while (from != to)`: لحد ما يتقابلوا.'), t('Add `*from`, then `from++`.', 'اجمع `*from` وبعدها `from++`.')],
      check: { cases: [{ output: '100 50' }], calls: [{ code: 'int b[5] = {1, 2, 3, 4, 5}; std::cout << sum(b, b) << " " << sum(b + 4, b + 5) << " " << sum(&b[0], &b[3]);', prints: '0 5 6' }] },
      done: t('That is `std::sort(v.begin(), v.end())` from the inside. All of the standard library works with such pairs: first, and one past the last.', 'ده `std::sort(v.begin(), v.end())` من جوه. والمكتبة كلها شغالة بالأزواج دي: الأول، واللي بعد الأخير.'),
    },
    {
      id: 'end',
      kind: 'idea',
      title: t('One past the end', 'اللي بعد الأخير'),
      body: p(
        [
          '`a + 4` for an array of 4 is the address just **behind** the last box. You may calculate it and compare with it. You may not look inside: `*(a + 4)` belongs to somebody else.',
          'Even further, `a + 5`, is already forbidden as an address. And going outside is not caught by real C++: it reads or, worse, **changes** whatever lives next door. Many of the famous hacks in history did exactly that on purpose.',
        ],
        [
          '`a + 4` في array من 4 هو العنوان اللي **ورا** آخر صندوق على طول. مسموح تحسبه وتقارن بيه. بس ممنوع تبص جواه: `*(a + 4)` بتاع حد تاني.',
          'وأبعد من كده، `a + 5`، حتى العنوان نفسه ممنوع. و‎C++‎ الحقيقي مش بيمسكك لو خرجت برّه: بيقرا، أو الأسوأ **بيغيّر**، أي حاجة ساكنة جنبك. وكتير من أشهر الاختراقات في التاريخ عملوا كده بالظبط وعن قصد.',
        ],
      ),
    },
    {
      id: 'off-by-one',
      kind: 'code',
      mode: 'fix',
      title: t('One step too far', 'خطوة زيادة'),
      body: t('It should print `3 1 2 `, but it stops with an error. Which address may you compare with, but not visit?', 'المفروض يطبع `3 1 2 `، بس بيقف بـ error. أنهي عنوان مسموح تقارن بيه بس ماتزوروش؟'),
      start: main`
int a[3] = {3, 1, 2};
for (int* p = a; p <= a + 3; p++) {
  std::cout << *p << " ";
}`,
      solution: main`
int a[3] = {3, 1, 2};
for (int* p = a; p != a + 3; p++) {
  std::cout << *p << " ";
}`,
      hints: [t('With `<=` the loop also enters when `p` is `a + 3`.', 'مع `<=` الـ loop بتدخل كمان لما `p` تبقى `a + 3`.'), t('Use `!=` or `<`.', 'استخدم `!=` أو `<`.')],
      check: { cases: [{ output: '3 1 2' }] },
      done: t('The same off-by-one as with `i <= size`, in a different coat.', 'نفس غلطة `i <= size` بس لابسة هدوم تانية.'),
    },
    {
      id: 'reverse',
      kind: 'code',
      mode: 'write',
      title: t('Two pointers meet', 'اتنين بيتقابلوا'),
      body: t('Turn the array around using two pointers: one starts at the first box, one at the last. Swap what they point at, move both inwards, stop when they meet.\n\nWrite `turn(first, last)`. Here `last` is the last box itself. Result: `5 4 3 2 1 `.', 'اقلب الـ array بـ 2 pointers: واحد يبدأ من أول صندوق والتاني من آخر واحد. بدّل اللي بيشاوروا عليه، وقرّبهم لبعض، وقف لما يتقابلوا.\n\nاكتب `turn(first, last)`. وهنا `last` هو آخر صندوق نفسه. الناتج: `5 4 3 2 1 `.'),
      start: program(cpp`// Write turn here`, cpp`int a[5] = {1, 2, 3, 4, 5};
turn(a, a + 4);
for (int x : a) {
  std::cout << x << " ";
}`),
      solution: program(cpp`void turn(int* first, int* last) {
  while (first < last) {
    int keep = *first;
    *first = *last;
    *last = keep;
    first++;
    last--;
  }
}`, cpp`int a[5] = {1, 2, 3, 4, 5};
turn(a, a + 4);
for (int x : a) {
  std::cout << x << " ";
}`),
      hints: [t('`while (first < last)`. Pointers in the same array can be compared.', '`while (first < last)`. الـ pointers اللي في نفس الـ array ينفع تتقارن.'), t('Swap `*first` and `*last`, then `first++; last--;`', 'بدّل `*first` و`*last` وبعدها `first++; last--;`')],
      check: { cases: [{ output: '5 4 3 2 1' }], calls: [{ code: 'int b[4] = {1, 2, 3, 4}; turn(b, b + 3); turn(b + 1, b + 2); int c[1] = {9}; turn(c, c); std::cout << b[0] << b[1] << b[2] << b[3] << c[0];', prints: '42319' }] },
      done: t('The two-pointer technique. It comes back in chapter 12, and in job interviews.', 'دي اسمها two pointers technique. هترجعلك في فصل 12، وفي الإنترفيوهات.'),
    },
    {
      id: 'text',
      kind: 'code',
      mode: 'write',
      title: t('How long is a text?', 'النص ده طوله كام؟'),
      body: t('Old C text is just the address of the first character. The end is marked by an invisible `\'\\0\'`. That is how `"text"` works to this day.\n\nWrite `length(text)`: count the steps until `\'\\0\'`. Result: `5 0`.', 'النص في لغة C القديمة مجرد عنوان أول حرف. والنهاية متعلّمة بـ `\'\\0\'` مش باينة. و`"text"` لسه شغالة كده لحد النهاردة.\n\nاكتب `length(text)`: عد الخطوات لحد `\'\\0\'`. الناتج: `5 0`.'),
      start: program(cpp`int length(const char* text) {

}`, cpp`std::cout << length("hello") << " " << length("");`),
      solution: program(cpp`int length(const char* text) {
  int count = 0;
  while (*text != '\0') {
    count++;
    text++;
  }
  return count;
}`, cpp`std::cout << length("hello") << " " << length("");`),
      hints: [t('`while (*text != \'\\0\')`', '`while (*text != \'\\0\')`'), t('In every round: `count++;` and `text++;`', 'كل لفة: `count++;` و`text++;`')],
      check: { cases: [{ output: '5 0' }], calls: [{ code: 'std::cout << length("a") << " " << length("two words");', prints: '1 9' }] },
      done: t('You just wrote `strlen` from 1972. `std::string` remembers its length instead, so it does not have to count.', 'إنت لسه كاتب `strlen` بتاعة سنة 1972. ‏`std::string` بقى بتفتكر طولها، فمش محتاجة تعد.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('An array handed over turns into the address of its first box.', 'الـ array لما تتبعت بتتحول لعنوان أول صندوق.'),
        t('`p + 1` is the next item, whatever its size.', '`p + 1` العنصر اللي بعده، مهما كان حجمه.'),
        t('`a[i]` means `*(a + i)`.', '`a[i]` معناها `*(a + i)`.'),
        t('Two pointers describe a range: the first, and one past the last.', '2 pointers بيوصفوا حتة: الأول، واللي بعد الأخير.'),
      ],
      next: t('Next: a note that lets you look but not touch.', 'اللي جاي: ورقة تخليك تتفرج من غير ما تلمس.'),
    },
  ],
};
