import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const functionTemplates: Lesson = {
  id: 'c14-functions',
  title: t('One recipe, many cakes', 'وصفة واحدة وكيكات كتير'),
  shortTitle: 'Function templates',
  goal: t('Write a function once, and let the compiler make a version for every type.', 'اكتب الدالة مرة، والـ compiler يعمل نسخة لكل نوع.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Three times the same thing', 'نفس الحاجة تلات مرات'),
      body: p(
        [
          'You need the bigger of two numbers. For `int`. Then for `double`. Then for `std::string`. In chapter 4 you wrote three overloads, and they looked **exactly the same**, apart from the type.',
          'A **template** is the recipe: "bigger of two **somethings**". You leave a hole for the type and give the hole a name, usually `T`:',
          '`template <typename T>`\n`T bigger(T a, T b) { return a > b ? a : b; }`',
          'No code comes out of a recipe alone. Only when you call it does the compiler bake: one version with `int`, one with `double`, as many as you use.',
        ],
        [
          'محتاج الأكبر من رقمين. لـ `int`. وبعدها لـ `double`. وبعدها لـ `std::string`. في فصل 4 كتبت تلات overloads، وكانوا **نفس الشكل بالظبط** ماعدا النوع.',
          'الـ **template** هي الوصفة: "الأكبر من **حاجتين**". بتسيب مكان فاضي للنوع وتديه اسم، غالبًا `T`:',
          '`template <typename T>`\n`T bigger(T a, T b) { return a > b ? a : b; }`',
          'الوصفة لوحدها مابتطلعش كود. لما تناديها بس الـ compiler بيخبز: نسخة بـ `int`، ونسخة بـ `double`، على قد ما تستخدم.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('One name, three functions', 'اسم واحد وتلات دوال'),
      body: t('Look at the types of `a` and `b` in memory at each call.', 'بص على نوع `a` و`b` في الذاكرة مع كل نداء.'),
      code: program(cpp`template <typename T>
T bigger(T a, T b) {
  return a > b ? a : b;
}`, cpp`std::cout << bigger(3, 8) << "\n";
std::cout << bigger(2.5, 1.5) << "\n";
std::cout << bigger(std::string("ant"), std::string("bee"));`, 'string'),
      after: t('You never said which `T` you mean. The compiler **deduces** it from what you pass in.', 'إنت ماقولتش أصلًا الـ `T` إيه. الـ compiler **استنتجها** من اللي بعتّه.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('How to read it', 'تقراها إزاي'),
      body: t('A template has one line more than a normal function.', 'الـ template فيها سطر زيادة عن الدالة العادية.'),
      parts: [
        { code: 'template <typename T>', name: t('The hole', 'المكان الفاضي'), says: t('"In what follows, `T` stands for some type." `class T` means the same here.', '"في اللي جاي، `T` مكانها أي نوع." و`class T` هنا نفس المعنى.') },
        { code: 'T bigger(T a, T b)', name: t('Like a type', 'كإنها نوع'), says: t('From now on you use `T` like `int`: for parameters, the return value, variables.', 'من هنا بتستخدم `T` زي `int`: للـ parameters والرجوع والمتغيرات.') },
        { code: 'bigger(3, 8)', name: t('Deduced', 'مستنتجة'), says: t('Two `int`s, so `T` is `int`.', 'اتنين `int`، يبقى `T` هي `int`.') },
        { code: 'bigger<double>(3, 2.5)', name: t('Said by you', 'إنت اللي قلتها'), says: t('Between `< >` you fill the hole yourself.', 'بين `< >` بتملا المكان بنفسك.') },
      ],
    },
    {
      id: 'mixed',
      kind: 'predict',
      title: t('int and double', 'int و double'),
      body: t('One of each this time. What will `T` be?', 'المرة دي واحد من كل نوع. `T` هتبقى إيه؟'),
      code: program(cpp`template <typename T>
T bigger(T a, T b) {
  return a > b ? a : b;
}`, cpp`std::cout << bigger(3, 2.5);`),
      options: [
        { screen: '3', why: t('For normal functions the 3 would be converted. Templates do not convert while deducing.', 'في الدوال العادية الـ 3 كانت هتتحوّل. الـ templates مابتحوّلش وهي بتستنتج.') },
        { screen: '2.5', why: t('3 is still the bigger one.', '3 لسه هي الأكبر.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('The first says `T` = `int`, the second `T` = `double`. The compiler does not guess. Write `bigger<double>(3, 2.5)`.', 'الأولى بتقول `T` = `int`، والتانية `T` = `double`. والـ compiler مابيخمّنش. اكتب `bigger<double>(3, 2.5)`.') },
      ],
      answer: 2,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Is it in between?', 'هو في النص؟'),
      body: t('Write a template `between(x, low, high)`: `true` if `x` lies from `low` to `high`, both included. All three have the same type. Take them by `const T&`, so that nothing big is copied. Expected: `101`.', 'اكتب template اسمها `between(x, low, high)`: ‏`true` لو `x` من `low` لـ `high`، والاتنين داخلين. والتلاتة نفس النوع. خدهم بـ `const T&` عشان مفيش حاجة كبيرة تتنسخ. المتوقع: `101`.'),
      start: program('', cpp`std::cout << between(5, 1, 10);
std::cout << between(2.5, 3.0, 4.0);
std::cout << between(std::string("m"), std::string("a"), std::string("z"));`, 'string'),
      solution: program(cpp`template <typename T>
bool between(const T& x, const T& low, const T& high) {
  return low <= x && x <= high;
}`, cpp`std::cout << between(5, 1, 10);
std::cout << between(2.5, 3.0, 4.0);
std::cout << between(std::string("m"), std::string("a"), std::string("z"));`, 'string'),
      hints: [t('First line: `template <typename T>`', 'أول سطر: `template <typename T>`'), t('The return type is not `T` but `bool`.', 'نوع الرجوع مش `T`، ده `bool`.')],
      check: { cases: [{ output: '101' }], calls: [{ code: "std::cout << between('b', 'a', 'b') << between(0, 1, 2) << between(1, 1, 1);", prints: '101' }], uses: [{ code: 'template', say: t('Write it as a template.', 'اكتبها template.') }] },
      done: t('Nine lines saved, and it also works for types that do not exist yet.', 'وفّرت سطور كتير، وكمان هتشتغل مع أنواع لسه مااتكتبتش.'),
    },
    {
      id: 'needs',
      kind: 'predict',
      title: t('Does it work for everything?', 'بتنفع مع أي حاجة؟'),
      body: t('`Point` has no `>`. What does the compiler say?', '`Point` معندهاش `>`. الـ compiler هيقول إيه؟'),
      code: program(cpp`struct Point { int x, y; };

template <typename T>
T bigger(T a, T b) {
  return a > b ? a : b;
}`, cpp`Point p = bigger(Point{1, 2}, Point{3, 4});
std::cout << p.x;`),
      options: [
        { screen: '3', why: t('How should it know which point is "bigger"?', 'هيعرف منين أنهي نقطة "أكبر"؟') },
        { screen: '1', why: t('Without a `>` for points there is nothing to compare.', 'من غير `>` للنقط مفيش حاجة تتقارن.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('`T` can be anything that can do what the body asks for: here `>`. The error appears **inside** the template, which can be confusing. Concepts (lesson 7) make it clear.', '`T` ممكن تبقى أي حاجة تعرف تعمل اللي جوه الدالة طالبه: هنا `>`. والغلطة بتظهر **جوه** الـ template، وده بيلخبط. الـ concepts (الدرس السابع) بتوضّحها.') },
      ],
      answer: 2,
    },
    {
      id: 'two',
      kind: 'watch',
      title: t('Two holes', 'مكانين فاضيين'),
      body: t('Several types are fine as well. Here a list of anything is turned into a list of anything else.', 'كذا نوع ينفع برضه. هنا قايمة من أي حاجة بتتحوّل لقايمة من أي حاجة تانية.'),
      code: program(cpp`template <typename T, typename F>
auto each(const std::vector<T>& items, F change) {
  std::vector<decltype(change(items[0]))> out;
  for (const T& x : items) out.push_back(change(x));
  return out;
}`, cpp`std::vector<std::string> names{"Mona", "Ali", "Hassan"};
auto lengths = each(names, [](const std::string& s) { return s.size(); });
for (auto n : lengths) std::cout << n << " ";`, 'string', 'vector'),
      after: t('`F` is any callable thing, a lambda for example. That is how `std::sort` and all the others from chapter 12 are written! `decltype(…)` asks: "what type would this be?"', '`F` أي حاجة تتنادى، زي lambda مثلًا. وكده بالظبط `std::sort` وباقي بتوع فصل 12 مكتوبين! و`decltype(…)` بتسأل: "ده هيبقى نوعه إيه؟"'),
    },
    {
      id: 'count',
      kind: 'code',
      mode: 'build',
      title: t('Your own count_if', 'الـ count_if بتاعتك'),
      body: t('Write `countIf(items, test)`: how many items of a `std::vector<T>` pass the `test`? `test` can be any function or lambda. Expected: `2 1`.', 'اكتب `countIf(items, test)`: كام عنصر في `std::vector<T>` بيعدّي الـ `test`؟ والـ `test` ممكن تبقى أي دالة أو lambda. المتوقع: `2 1`.'),
      start: program(cpp`bool isLong(const std::string& s) { return s.size() > 3; }`, cpp`std::vector<int> n{1, 2, 3, 4};
std::vector<std::string> s{"hi", "hello"};
std::cout << countIf(n, [](int x) { return x % 2 == 0; }) << " " << countIf(s, isLong);`, 'string', 'vector'),
      solution: program(cpp`bool isLong(const std::string& s) { return s.size() > 3; }

template <typename T, typename F>
int countIf(const std::vector<T>& items, F test) {
  int count = 0;
  for (const T& x : items) {
    if (test(x)) count++;
  }
  return count;
}`, cpp`std::vector<int> n{1, 2, 3, 4};
std::vector<std::string> s{"hi", "hello"};
std::cout << countIf(n, [](int x) { return x % 2 == 0; }) << " " << countIf(s, isLong);`, 'string', 'vector'),
      hints: [t('`template <typename T, typename F>`', '`template <typename T, typename F>`'), t('`int countIf(const std::vector<T>& items, F test)`', '`int countIf(const std::vector<T>& items, F test)`')],
      check: { cases: [{ output: '2 1' }], calls: [{ code: 'int limit = 2; std::cout << countIf(std::vector<double>{1.5, 2.5, 3.5}, [&](double d) { return d > limit; }) << countIf(std::vector<int>{}, [](int) { return true; });', prints: '20' }] },
      done: t('You are now writing the kind of code the standard library is made of.', 'إنت دلوقتي بتكتب نفس نوع الكود اللي الـ standard library معمولة منه.'),
    },
    {
      id: 'auto',
      kind: 'watch',
      title: t('The short form', 'الشكل المختصر'),
      body: t('Since C++20 `auto` as a parameter means the same: an invisible template.', 'من ‎C++20‎ كتابة `auto` كـ parameter معناها نفس الحاجة: template مش باينة.'),
      code: program(cpp`void show(const auto& x) {
  std::cout << "[" << x << "] ";
}`, cpp`show(5);
show("text");
show(2.5);`),
      after: t('Handy for small things. If you need the name of the type, or two parameters of the **same** type, write `template <typename T>`.', 'مريحة للحاجات الصغيرة. ولو محتاج اسم النوع، أو اتنين parameters من **نفس** النوع، اكتب `template <typename T>`.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`template <typename T>` leaves the type open.', '`template <typename T>` بتسيب النوع مفتوح.'),
        t('Calling it makes a version. `T` is deduced from the arguments.', 'النداء هو اللي بيعمل النسخة. و`T` بتتستنتج من الـ arguments.'),
        t('No conversions while deducing. In doubt: `f<double>(…)`.', 'مفيش تحويل وقت الاستنتاج. ولو فيه شك: `f<double>(…)`.'),
        t('`T` must be able to do whatever the body does with it.', '`T` لازم تعرف تعمل اللي الدالة بتعمله بيها.'),
      ],
      next: t('Next: whole classes with a hole in them.', 'اللي جاي: classes كاملة فيها مكان فاضي.'),
    },
  ],
};
