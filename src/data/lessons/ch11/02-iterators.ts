import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const iterators: Lesson = {
  id: 'c11-iterators',
  title: t('A finger on the page', 'صباع على الصفحة'),
  shortTitle: 'Iterators',
  goal: t('Understand begin and end, walk by hand, and erase without breaking the loop.', 'افهم begin وend، وامشي بإيدك، وامسح من غير ما تكسر الـ loop.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The same finger for every container', 'نفس الصباع لكل container'),
      body: p(
        [
          'You already wrote `v.begin()` and `v.end()`, for `std::sort`. Now for what they are: **iterators**. Think of a finger that points at one item in a book.',
          '`*it` reads the item under the finger, `++it` moves it on, `it->name` reaches into it. Exactly like a pointer. The point is: this works for a vector, a list, a map, although they look completely different inside. That is why **one** `std::find` is enough for all of them.',
        ],
        [
          'إنت كتبت `v.begin()` و`v.end()` قبل كده مع `std::sort`. ودلوقتي هما إيه: **iterators**. تخيّل صباع بيشاور على عنصر في كتاب.',
          '`*it` بتقرا اللي تحت الصباع، و`++it` بتحركه، و`it->name` بتدخل جواه. زي الـ pointer بالظبط. والمهم: ده شغال مع vector وlist وmap، مع إنهم من جوه مختلفين خالص. وعشان كده `std::find` **واحدة** كفاية ليهم كلهم.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Walk by hand', 'امشي بإيدك'),
      body: t('This is what a range-for does behind the scenes. `end()` is not the last item but the place **behind** it.', 'ده اللي الـ range-for بتعمله ورا الكواليس. و`end()` مش آخر عنصر، دي المكان اللي **بعده**.'),
      code: program('', cpp`std::vector<int> v{10, 20, 30};
for (auto it = v.begin(); it != v.end(); ++it) {
  std::cout << *it << " ";
}
std::cout << *v.begin() << " " << *(v.end() - 1);`, 'vector'),
      after: t('With an empty vector `begin()` equals `end()` at once, and the loop does nothing. That is why this trick with the place behind is so handy.', 'لو الـ vector فاضي، `begin()` بتساوي `end()` من الأول والـ loop مابتعملش حاجة. وعشان كده فكرة المكان اللي بعده مريحة جدًا.'),
    },
    {
      id: 'type',
      kind: 'anatomy',
      title: t('Why everybody writes auto', 'ليه الكل بيكتب auto'),
      body: t('The full name of the type is long. You should have seen it once.', 'اسم النوع الكامل طويل. شوفه مرة وخلاص.'),
      parts: [
        { code: 'std::vector<int>', name: t('The container', 'الـ container'), says: t('Every container brings its own iterator.', 'كل container جايب الـ iterator بتاعه معاه.') },
        { code: '::iterator', name: t('Its finger', 'صباعه'), says: t('`const_iterator` exists too: look, but do not change. You get it from `cbegin()` or from a `const` container.', 'فيه كمان `const_iterator`: بص بس ماتغيّرش. بتاخده من `cbegin()` أو من container عليها `const`.') },
        { code: ' it = v.begin();', name: t('The start', 'البداية'), says: t('`auto it = v.begin();` means exactly the same.', '`auto it = v.begin();` نفس المعنى بالظبط.') },
      ],
    },
    {
      id: 'find',
      kind: 'watch',
      title: t('Found, or behind the end', 'لقيته، أو بعد النهاية'),
      body: t('Functions that search return an iterator. "Nothing there" is said with `end()`. So **always** compare before you read.', 'الدوال اللي بتدوّر بترجّع iterator. و"مفيش" بتتقال بـ `end()`. فـ **دايمًا** قارن قبل ما تقرا.'),
      code: program('', cpp`std::vector<std::string> names{"Ali", "Mona", "Nour"};
auto it = std::find(names.begin(), names.end(), "Mona");
if (it != names.end()) {
  std::cout << *it << " at " << it - names.begin() << "\n";
}
auto none = std::find(names.begin(), names.end(), "Zain");
std::cout << (none == names.end());`, 'algorithm', 'string', 'vector'),
      after: t('`it - names.begin()` is the position. That only works with containers that are in one row, such as vector, array, deque and string.', '`it - names.begin()` هي رقم المكان. وده بيشتغل بس مع اللي متخزن في صف، زي vector وarray وdeque وstring.'),
    },
    {
      id: 'past',
      kind: 'code',
      mode: 'fix',
      title: t('Read before looking', 'قرا قبل ما يبص'),
      body: t('This program reads `end()` when nobody is found. Repair it. Expected: `40` and then `nobody`.', 'البرنامج ده بيقرا `end()` لما مايلاقيش حد. صلّحه. المتوقع: `40` وبعدها `nobody`.'),
      start: program(cpp`void show(const std::vector<int>& v, int above) {
  auto it = v.begin();
  while (it != v.end() && *it <= above) ++it;
  std::cout << *it << "\n";
}`, cpp`std::vector<int> v{10, 40, 20};
show(v, 15);
show(v, 99);`, 'vector'),
      solution: program(cpp`void show(const std::vector<int>& v, int above) {
  auto it = v.begin();
  while (it != v.end() && *it <= above) ++it;
  if (it == v.end()) {
    std::cout << "nobody\n";
  } else {
    std::cout << *it << "\n";
  }
}`, cpp`std::vector<int> v{10, 40, 20};
show(v, 15);
show(v, 99);`, 'vector'),
      hints: [t('After the loop there are two possibilities: found, or arrived at the end.', 'بعد الـ loop فيه احتمالين: لقى، أو وصل للنهاية.'), t('`if (it == v.end()) std::cout << "nobody\\n";`', '`if (it == v.end()) std::cout << "nobody\\n";`')],
      check: { cases: [{ output: '40\nnobody' }], calls: [{ code: 'show({}, 1); show({5}, 4);', prints: 'nobody\n5' }] },
      done: t('And notice the order in the `while`: first `it != v.end()`, then `*it`. Swapped, it would crash.', 'وخد بالك من الترتيب في الـ `while`: الأول `it != v.end()` وبعدها `*it`. لو معكوسين هيقع.'),
    },
    {
      id: 'insert-erase',
      kind: 'idea',
      title: t('Insert and erase take a finger', 'insert و erase بياخدوا صباع'),
      body: p(
        [
          '`v.insert(it, value)` puts something **in front of** the finger, `v.erase(it)` removes the item under it. `v.erase(a, b)` removes from `a` up to, but not including, `b`.',
          'Afterwards the old iterators are **invalid**: the items have moved, perhaps into a completely new row. Both functions therefore give you a fresh one: for `erase` it points at the item that moved up.',
        ],
        [
          '`v.insert(it, value)` بتحط حاجة **قبل** الصباع، و`v.erase(it)` بتشيل اللي تحته. و`v.erase(a, b)` بتشيل من `a` لحد `b` من غير `b`.',
          'وبعدها الـ iterators القديمة بتبقى **invalid**: العناصر اتحركت، ويمكن راحت صف جديد خالص. فالدالتين بيرجّعولك واحد جديد: في `erase` بيشاور على العنصر اللي قدّم مكانه.',
        ],
      ),
      code: program('', cpp`std::vector<int> v{1, 2, 3, 4, 5};
v.insert(v.begin() + 1, 99);
auto it = v.erase(v.begin());
std::cout << *it << "\n";
v.erase(v.begin() + 1, v.begin() + 3);
for (int x : v) std::cout << x << " ";`, 'vector'),
    },
    {
      id: 'erase-loop',
      kind: 'code',
      mode: 'fix',
      title: t('Erasing while walking', 'بيمسح وهو ماشي'),
      body: t('All even numbers should go. But after `erase` the finger points at the next one already, and then `++it` skips it. Expected: `1 3 `.', 'المفروض كل الأرقام الزوجية تمشي. بس بعد `erase` الصباع بقى على اللي بعده خلاص، وبعدها `++it` بتفوّته. المتوقع: `1 3 `.'),
      start: program('', cpp`std::vector<int> v{1, 2, 4, 3, 6};
for (auto it = v.begin(); it != v.end(); ++it) {
  if (*it % 2 == 0) {
    it = v.erase(it);
    if (it == v.end()) break;
  }
}
for (int x : v) std::cout << x << " ";`, 'vector'),
      solution: program('', cpp`std::vector<int> v{1, 2, 4, 3, 6};
for (auto it = v.begin(); it != v.end();) {
  if (*it % 2 == 0) {
    it = v.erase(it);
  } else {
    ++it;
  }
}
for (int x : v) std::cout << x << " ";`, 'vector'),
      hints: [t('Take `++it` out of the head of the `for`.', 'شيل `++it` من راس الـ `for`.'), t('Either erase (`it = v.erase(it);`) **or** move on (`++it;`), never both.', 'يا إما تمسح (`it = v.erase(it);`) **يا إما** تمشي (`++it;`)، عمرهم ما يبقوا مع بعض.')],
      check: { cases: [{ output: '1 3' }] },
      done: t('Memorize this loop, it works for every container. For a vector there is a one-liner since C++20: `std::erase_if(v, …)`. You will meet it in chapter 12.', 'احفظ الـ loop دي، شغالة مع أي container. وللـ vector فيه سطر واحد من أول ‎C++20‎: ‏`std::erase_if(v, …)`. هتقابله في فصل 12.'),
    },
    {
      id: 'invalid',
      kind: 'code',
      mode: 'fix',
      title: t('The house has moved', 'البيت عزّل'),
      body: t('`push_back` may move the whole vector to a new place, and `first` still points at the old one. Get the finger **after** the change. Expected: `1 4`.', '`push_back` ممكن تعزّل الـ vector كله لمكان جديد، و`first` لسه بيشاور على القديم. هات الصباع **بعد** التغيير. المتوقع: `1 4`.'),
      start: program('', cpp`std::vector<int> v{1, 2, 3};
auto first = v.begin();
v.push_back(4);
std::cout << *first << " " << v.back();`, 'vector'),
      solution: program('', cpp`std::vector<int> v{1, 2, 3};
v.push_back(4);
auto first = v.begin();
std::cout << *first << " " << v.back();`, 'vector'),
      hints: [t('Swap two lines.', 'بدّل سطرين.')],
      check: { cases: [{ output: '1 4' }] },
      done: t('Rule: do not keep iterators across a change. Ask for them again, it costs nothing.', 'القاعدة: ماتحتفظش بـ iterators بعد تغيير. اطلبهم تاني، ببلاش.'),
    },
    {
      id: 'reverse',
      kind: 'predict',
      title: t('Backwards', 'بالعكس'),
      body: t('`rbegin()` and `rend()` walk from the back to the front.', '`rbegin()` و`rend()` بيمشوا من ورا لقدام.'),
      code: program('', cpp`std::string s = "abcd";
for (auto it = s.rbegin(); it != s.rend(); ++it) std::cout << *it;
std::cout << " " << *(s.begin() + 1) << *std::next(s.begin(), 2);`, 'iterator', 'string'),
      options: [
        { screen: 'dcba bc', why: t('`++it` on a reverse iterator goes left. And `std::next(it, 2)` gives a finger two steps further on, for every container.', '`++it` على reverse iterator بتمشي شمال. و`std::next(it, 2)` بتدي صباع أبعد بخطوتين، مع أي container.') },
        { screen: 'abcd bc', why: t('The `r` stands for reverse.', 'حرف الـ `r` يعني reverse.') },
        { screen: 'dcba ab', why: t('`begin() + 1` is the second character.', '`begin() + 1` هو الحرف التاني.') },
      ],
      answer: 0,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`*it` reads, `++it` moves on, `end()` is behind the last one.', '`*it` بتقرا، و`++it` بتمشي، و`end()` بعد الأخير.'),
        t('Compare with `end()` before you read.', 'قارن بـ `end()` قبل ما تقرا.'),
        t('When erasing in a loop: `it = v.erase(it);` or `++it;`.', 'المسح جوه loop: ‏`it = v.erase(it);` يا إما `++it;`.'),
        t('After a change old iterators are worthless.', 'بعد أي تغيير الـ iterators القديمة مالهاش قيمة.'),
      ],
      next: t('Next: look things up by name instead of by number.', 'اللي جاي: دوّر بالاسم بدل الرقم.'),
    },
  ],
};
