import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const pairs: Lesson = {
  id: 'c11-pair',
  title: t('Two things in one hand', 'حاجتين في إيد واحدة'),
  shortTitle: 'pair, tuple & your own structs',
  goal: t('Return and store several values together, and know when a name is better.', 'رجّع وخزّن كذا قيمة مع بعض، واعرف إمتى الاسم أحسن.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A function that has two answers', 'دالة عندها إجابتين'),
      body: p(
        [
          'What are the smallest and the biggest number in a list? Two answers, but a function returns only one thing. So wrap both into one: a `std::pair` from `<utility>`.',
          'A pair has exactly two members. They are called `first` and `second`, and they may have different types: `std::pair<std::string, int>`.',
        ],
        [
          'إيه أصغر وأكبر رقم في القايمة؟ إجابتين، والدالة بترجّع حاجة واحدة بس. يبقى لفّهم في حاجة واحدة: `std::pair` من `<utility>`.',
          'الـ pair فيه عضوين بالظبط. اسمهم `first` و`second`، وممكن يبقوا نوعين مختلفين: `std::pair<std::string, int>`.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('There and back', 'رايح جاي'),
      body: t('`return {low, high};` builds the pair. Watch how both numbers travel home in one box.', '`return {low, high};` بتعمل الـ pair. اتفرج على الرقمين وهما راجعين في صندوق واحد.'),
      code: program(cpp`std::pair<int, int> range(const std::vector<int>& v) {
  int low = v[0];
  int high = v[0];
  for (int x : v) {
    if (x < low) low = x;
    if (x > high) high = x;
  }
  return {low, high};
}`, cpp`std::pair<int, int> r = range({7, 2, 9});
std::cout << r.first << " to " << r.second;`, 'utility', 'vector'),
      after: t('`first` and `second` work, but they say nothing. Is `first` the smaller one? You have to look it up.', '`first` و`second` شغالين، بس مش بيقولوا حاجة. هو `first` الأصغر؟ لازم ترجع تبص.'),
    },
    {
      id: 'bindings',
      kind: 'idea',
      title: t('Unpack it with names', 'فُكّه بأسماء'),
      body: p(
        [
          '`auto [low, high] = range(v);` opens the pair and gives both parts a name of your choice. This is called a **structured binding**. It works with every struct whose members are public, too.',
          'With `auto&` the names are references to the original, so that you can change it.',
        ],
        [
          '`auto [low, high] = range(v);` بتفتح الـ pair وتدي لكل حتة اسم من اختيارك. ده اسمه **structured binding**. وبيشتغل كمان مع أي struct أعضاءها public.',
          'ومع `auto&` الأسماء بتبقى references على الأصل، فتقدر تغيّره.',
        ],
      ),
      code: program(cpp`struct Point {
  int x;
  int y;
};`, cpp`std::pair<std::string, int> player{"Nour", 90};
auto [name, score] = player;
std::cout << name << " " << score << "\n";

Point p{3, 4};
auto& [x, y] = p;
x = 30;
std::cout << p.x << " " << p.y;`, 'string', 'utility'),
    },
    {
      id: 'copy',
      kind: 'predict',
      title: t('Copy or original?', 'نسخة ولا الأصل؟'),
      body: t('Look closely at the `auto`.', 'بص كويس على الـ `auto`.'),
      code: program('', cpp`std::pair<int, int> p{1, 2};
auto [a, b] = p;
a = 50;
std::cout << p.first << " " << a;`, 'utility'),
      options: [
        { screen: '50 50', why: t('For that it would have to be `auto& [a, b]`.', 'عشان كده لازم تبقى `auto& [a, b]`.') },
        { screen: '1 50', why: t('Without `&` the whole pair is copied first, and the names belong to the copy. The same rule as everywhere.', 'من غير `&` الـ pair كله بيتنسخ الأول، والأسماء بتاعة النسخة. نفس القاعدة اللي في كل حتة.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('`a` is a normal name that you may change.', '`a` اسم عادي وتقدر تغيّره.') },
      ],
      answer: 1,
    },
    {
      id: 'divide',
      kind: 'code',
      mode: 'write',
      title: t('Minutes and seconds', 'دقايق وثواني'),
      body: t('Write `split(seconds)`. It returns a pair: the full minutes and the seconds left over. In `main` unpack it with names. Expected: `3:25`.', 'اكتب `split(seconds)`. بترجّع pair: الدقايق الكاملة، والثواني اللي فاضلة. وفي `main` فكّه بأسماء. المتوقع: `3:25`.'),
      start: program('// Write split here', cpp`// auto [minutes, seconds] = ...
std::cout << 0 << ":" << 0;`, 'utility'),
      solution: program(cpp`std::pair<int, int> split(int seconds) {
  return {seconds / 60, seconds % 60};
}`, cpp`auto [minutes, seconds] = split(205);
std::cout << minutes << ":" << seconds;`, 'utility'),
      hints: [t('`return {seconds / 60, seconds % 60};`', '`return {seconds / 60, seconds % 60};`'), t('205 seconds are what we are looking for: `split(205)`.', 'إحنا بندوّر على 205 ثانية: `split(205)`.')],
      check: { cases: [{ output: '3:25' }], calls: [{ code: 'auto [a, b] = split(59); auto c = split(120); std::cout << a << b << c.first << c.second;', prints: '05920' }] },
      done: t('No struct, no reference parameter for a second result.', 'لا struct ولا reference parameter عشان نتيجة تانية.'),
    },
    {
      id: 'tuple',
      kind: 'anatomy',
      stacked: true,
      title: t('And for three? A tuple', 'وللتلاتة؟ tuple'),
      body: t('`std::tuple` from `<tuple>` takes as many as you like.', '`std::tuple` من `<tuple>` بياخد زي ما تحب.'),
      parts: [
        { code: 'std::tuple<std::string, int, double> t{"Ali", 20, 1.8};', name: t('Create', 'اعمل'), says: t('Three values, three types.', '3 قيم، 3 أنواع.') },
        { code: 'std::get<1>(t)', name: t('Reach in', 'مد إيدك'), says: t('The value at place 1, which is `20`. The number has to be fixed when compiling, a variable does not work.', 'القيمة اللي في مكان 1، يعني `20`. والرقم لازم يبقى ثابت وقت الـ compile، متغير ماينفعش.') },
        { code: 'auto [name, age, height] = t;', name: t('Unpack', 'فُكّه'), says: t('Almost always nicer than `get`.', 'أحلى من `get` تقريبًا دايمًا.') },
        { code: 'std::tie(a, b) = std::pair{b, a};', name: t('Into existing variables', 'في متغيرات موجودة'), says: t('`std::tie` makes a tuple of references. An underscore `std::ignore` skips a value.', '`std::tie` بتعمل tuple من references. و`std::ignore` بتفوّت قيمة.') },
      ],
    },
    {
      id: 'compare',
      kind: 'watch',
      title: t('They compare themselves', 'بيقارنوا نفسهم'),
      body: t('Pairs and tuples can be compared: first by the first value, and if those are equal, by the next. Useful for sorting.', 'الـ pairs والـ tuples بيتقارنوا: الأول بأول قيمة، ولو متساويين بالي بعدها. مفيد في الترتيب.'),
      code: program('', cpp`std::vector<std::pair<int, std::string>> players{
    {70, "Omar"}, {95, "Mona"}, {70, "Ali"}};
std::sort(players.begin(), players.end());
for (const auto& [score, name] : players) {
  std::cout << score << " " << name << "\n";
}`, 'algorithm', 'string', 'utility', 'vector'),
      after: t('70 twice: then the name decides. That is why the score stands first here.', '70 مرتين: ساعتها الاسم بيحكم. وعشان كده السكور هنا مكتوب الأول.'),
    },
    {
      id: 'struct',
      kind: 'idea',
      title: t('Or rather a struct?', 'ولا struct أحسن؟'),
      body: p(
        [
          '`person.first.second` – after three weeks nobody knows what that was. A struct costs three lines and tells its own story: `person.address.city`.',
          '**Rule of thumb:** a pair or tuple for something that is unpacked again right away. As soon as it is stored, passed around, or has more than two or three values: a struct with names.',
        ],
        [
          '`person.first.second`: بعد 3 أسابيع محدش هيعرف دي كانت إيه. الـ struct بـ 3 سطور وبيحكي قصته لوحده: `person.address.city`.',
          '**القاعدة:** ‏pair أو tuple لحاجة هتتفك على طول. أول ما تتخزن أو تلف بين الدوال أو تزيد عن قيمتين تلاتة: struct بأسماء.',
        ],
      ),
    },
    {
      id: 'best',
      kind: 'code',
      mode: 'fix',
      title: t('Which was which?', 'مين فيهم اللي إيه؟'),
      body: t('The report mixes up the values: it should print `Mona scored 95 at 16`. Replace the tuple with a struct `Result` with `name`, `score` and `age`, so that nobody has to count any more.', 'التقرير ملخبط القيم: المفروض يطبع `Mona scored 95 at 16`. بدّل الـ tuple بـ struct اسمه `Result` فيه `name` و`score` و`age`، عشان محدش يقعد يعد تاني.'),
      start: program(cpp`std::tuple<std::string, int, int> winner() {
  return {"Mona", 95, 16};
}`, cpp`auto r = winner();
std::cout << std::get<0>(r) << " scored " << std::get<2>(r) << " at " << std::get<1>(r);`, 'string', 'tuple'),
      solution: program(cpp`struct Result {
  std::string name;
  int score;
  int age;
};

Result winner() {
  return {"Mona", 95, 16};
}`, cpp`Result r = winner();
std::cout << r.name << " scored " << r.score << " at " << r.age;`, 'string', 'tuple'),
      hints: [t('`struct Result { std::string name; int score; int age; };`', '`struct Result { std::string name; int score; int age; };`'), t('The `return` line can stay exactly as it is.', 'سطر الـ `return` ممكن يفضل زي ما هو بالظبط.')],
      check: { cases: [{ output: 'Mona scored 95 at 16' }], uses: [{ code: 'struct', say: t('Write a `struct Result`.', 'اكتب `struct Result`.') }] },
      done: t('The same `{…}`, but every use reads like a sentence.', 'نفس الـ `{…}`، بس كل استخدام بيتقري كأنه جملة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::pair` for two values, `std::tuple` for more.', '`std::pair` لقيمتين، و`std::tuple` لأكتر.'),
        t('`auto [a, b] = …` unpacks, `auto&` on the original.', '`auto [a, b] = …` بتفك، و`auto&` على الأصل نفسه.'),
        t('Both compare value by value.', 'الاتنين بيتقارنوا قيمة قيمة.'),
        t('For anything that stays: a struct with names.', 'لأي حاجة هتقعد: struct بأسماء.'),
      ],
      next: t('Next: the finger that walks through every container.', 'اللي جاي: الصباع اللي بيمشي على أي container.'),
    },
  ],
};
