import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const specialization: Lesson = {
  id: 'c14-special',
  title: t('An exception to the recipe', 'استثناء للوصفة'),
  shortTitle: 'Specialization',
  goal: t('Give certain types their own version of a template.', 'ادّي أنواع معينة نسخة خاصة من الـ template.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The same for all, except…', 'نفس الحاجة لكله، ماعدا…'),
      body: p(
        [
          'The canteen has one recipe for everybody. Only for Mona, who is allergic to nuts, there is a slip next to it: "for Mona, do it like **this**".',
          'With templates that is called **specialization**. You have the general recipe, and next to it a version for one special type. The compiler always takes the version that fits **most precisely**.',
          'And if only a few lines differ, there is a simpler way: `if constexpr` in the middle of the function. More on that in a moment.',
        ],
        [
          'الكانتين عنده وصفة واحدة للكل. بس لمنى، اللي عندها حساسية من المكسرات، فيه ورقة جنبها: "لمنى اعملها **كده**".',
          'مع الـ templates ده اسمه **specialization**. عندك الوصفة العامة، وجنبها نسخة لنوع مخصوص. والـ compiler دايمًا بياخد النسخة **الأدق**.',
          'ولو الفرق كام سطر بس، فيه طريقة أسهل: `if constexpr` في نص الدالة. وهنشوفها كمان شوية.',
        ],
      ),
    },
    {
      id: 'full',
      kind: 'watch',
      title: t('A version just for bool', 'نسخة لـ bool بس'),
      body: t('`template <>` with empty brackets: all holes are filled already.', '`template <>` بأقواس فاضية: كل الأماكن مملية خلاص.'),
      code: program(cpp`template <typename T>
struct Printer {
  static void print(const T& x) { std::cout << x << "\n"; }
};

template <>
struct Printer<bool> {
  static void print(bool x) { std::cout << (x ? "yes" : "no") << "\n"; }
};`, cpp`Printer<int>::print(1);
Printer<bool>::print(true);`),
      after: t('The special version is a class of its own. It shares **nothing** with the general one, not even the functions. Whatever you want to have, you write again.', 'النسخة الخاصة class لوحدها. ومفيش **أي حاجة** مشتركة بينها وبين العامة، ولا حتى الدوال. واللي عايزه لازم تكتبه تاني.'),
    },
    {
      id: 'partial',
      kind: 'watch',
      title: t('For a whole family of types', 'لعيلة كاملة من الأنواع'),
      body: t('"For every pointer" or "for every vector" works as well: **partial** specialization. Some holes stay open.', '"لأي pointer" أو "لأي vector" ينفع برضه: ‏**partial** specialization. وفيه أماكن بتفضل مفتوحة.'),
      code: program(cpp`template <typename T>
struct Name {
  static std::string get() { return "something"; }
};
template <>
struct Name<int> {
  static std::string get() { return "int"; }
};
template <typename T>
struct Name<T*> {
  static std::string get() { return "pointer to " + Name<T>::get(); }
};
template <typename T>
struct Name<std::vector<T>> {
  static std::string get() { return "vector of " + Name<T>::get(); }
};`, cpp`std::cout << Name<int>::get() << "\n";
std::cout << Name<int*>::get() << "\n";
std::cout << Name<std::vector<int*>>::get() << "\n";
std::cout << Name<double>::get();`, 'string', 'vector'),
      after: t('Types that ask other types: `vector<int*>` is taken apart layer by layer. This only exists for classes. Functions can only be specialized completely, and there an **overload** is usually better.', 'أنواع بتسأل أنواع: ‏`vector<int*>` بتتفك طبقة طبقة. وده للـ classes بس. الدوال تنفع specialization كامل بس، وهناك غالبًا الـ **overload** أحسن.'),
    },
    {
      id: 'pick',
      kind: 'predict',
      title: t('Which version wins?', 'أنهي نسخة هتكسب؟'),
      body: t('Three versions fit in part. Look at `bool*`.', 'تلات نسخ، وكل واحدة مناسبة بشكل. بص على `bool*`.'),
      code: program(cpp`template <typename T> struct Kind { static constexpr char c = 'A'; };
template <typename T> struct Kind<T*> { static constexpr char c = 'P'; };
template <> struct Kind<bool> { static constexpr char c = 'B'; };`, cpp`std::cout << Kind<int>::c << Kind<bool>::c << Kind<bool*>::c;`),
      options: [
        { screen: 'ABP', why: t('`bool*` is a pointer, not a `bool`.', '`bool*` دي pointer مش `bool`.') },
        { screen: 'ABB', why: t('`Kind<bool>` only fits exactly `bool`.', '`Kind<bool>` مناسبة لـ `bool` بالظبط بس.') },
        { screen: 'AAA', why: t('The more precise version always beats the general one.', 'النسخة الأدق دايمًا بتكسب العامة.') },
      ],
      answer: 0,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Neutral starting values', 'قيمة بداية محايدة'),
      body: t('`Limits<T>::lowest()` returns 0 in general. Add special versions: `int` → `-1000000`, `std::string` → an empty text. Expected: `-1000000 [] 0`.', '`Limits<T>::lowest()` بترجّع 0 في العموم. ضيف نسخ خاصة: `int` ← ‏`-1000000`، و`std::string` ← نص فاضي. المتوقع: `-1000000 [] 0`.'),
      start: program(cpp`template <typename T>
struct Limits {
  static T lowest() { return 0; }
};`, cpp`std::cout << Limits<int>::lowest() << " [" << Limits<std::string>::lowest() << "] " << Limits<double>::lowest();`, 'string'),
      solution: program(cpp`template <typename T>
struct Limits {
  static T lowest() { return 0; }
};

template <>
struct Limits<int> {
  static int lowest() { return -1000000; }
};

template <>
struct Limits<std::string> {
  static std::string lowest() { return ""; }
};`, cpp`std::cout << Limits<int>::lowest() << " [" << Limits<std::string>::lowest() << "] " << Limits<double>::lowest();`, 'string'),
      hints: [t('`template <> struct Limits<int> { … };`', '`template <> struct Limits<int> { … };`'), t('The special ones must come **after** the general one.', 'الخاصة لازم تيجي **بعد** العامة.')],
      check: { cases: [{ output: '-1000000 [] 0' }], calls: [{ code: 'std::cout << Limits<int>::lowest() + 1 << Limits<std::string>::lowest().size() << Limits<char>::lowest() + 0;', prints: '-99999900' }], uses: [{ code: 'template <>', say: t('Use `template <>`.', 'استخدم `template <>`.') }] },
      done: t('That is precisely how `std::numeric_limits` is built: one version per number type.', 'وكده بالظبط `std::numeric_limits` معمولة: نسخة لكل نوع رقم.'),
    },
    {
      id: 'constexpr',
      kind: 'watch',
      title: t('if constexpr: decided while baking', 'if constexpr: القرار وقت الخبيز'),
      body: t('A normal `if` must compile in both halves. `if constexpr` **throws away** the wrong half before it is even looked at.', 'الـ `if` العادية لازم نصّيها يتعملهم compile. ‏`if constexpr` بـ**ترمي** النص الغلط قبل ما حد يبص عليه.'),
      code: program(cpp`template <typename T>
std::string text(const T& x) {
  if constexpr (std::is_same_v<T, std::string>) {
    return "'" + x + "'";
  } else if constexpr (std::is_same_v<T, bool>) {
    return x ? "true" : "false";
  } else {
    return std::to_string(x);
  }
}`, cpp`std::cout << text(42) << " " << text(true) << " " << text(std::string("hi"));`, 'string', 'type_traits'),
      after: t('With a plain `if`, `std::to_string(x)` would have to work for a `std::string` as well, and it does not. `std::is_same_v<A, B>` asks: "the same type?" There are more such questions in `<type_traits>`: `is_integral_v`, `is_pointer_v`…', 'مع `if` عادية كان لازم `std::to_string(x)` تنفع مع `std::string` كمان، وهي مابتنفعش. و`std::is_same_v<A, B>` بتسأل: "نفس النوع؟" وفيه أسئلة تانية في `<type_traits>`: ‏`is_integral_v` و`is_pointer_v`…'),
    },
    {
      id: 'json',
      kind: 'code',
      mode: 'build',
      title: t('Anything as JSON', 'أي حاجة JSON'),
      body: t('Write `json(x)`: texts in `"…"`, `bool` as `true`/`false`, numbers as they are. For whole numbers and decimals an `ostringstream` helps. And as an **overload**, `json(vector)`: `[1,2,3]`. Expected: `[1,2,3] ["a","b"] 2.5 true`.', 'اكتب `json(x)`: النصوص بين `"…"`، و`bool` كـ `true`/`false`، والأرقام زي ما هي. الـ `ostringstream` هتنفعك للأرقام الصحيحة والعشرية. وكـ **overload** ‏`json(vector)`: ‏`[1,2,3]`. المتوقع: `[1,2,3] ["a","b"] 2.5 true`.'),
      start: program(cpp`template <typename T>
std::string json(const T& x) {
  std::ostringstream out;
  out << x;
  return out.str();
}`, cpp`std::cout << json(std::vector<int>{1, 2, 3}) << " ";
std::cout << json(std::vector<std::string>{"a", "b"}) << " ";
std::cout << json(2.5) << " " << json(true);`, 'sstream', 'string', 'type_traits', 'vector'),
      solution: program(cpp`template <typename T>
std::string json(const T& x) {
  if constexpr (std::is_same_v<T, std::string>) {
    return '"' + x + '"';
  } else if constexpr (std::is_same_v<T, bool>) {
    return x ? "true" : "false";
  } else {
    std::ostringstream out;
    out << x;
    return out.str();
  }
}

template <typename T>
std::string json(const std::vector<T>& items) {
  std::string out = "[";
  for (std::size_t i = 0; i < items.size(); i++) {
    if (i > 0) out += ",";
    out += json(items[i]);
  }
  return out + "]";
}`, cpp`std::cout << json(std::vector<int>{1, 2, 3}) << " ";
std::cout << json(std::vector<std::string>{"a", "b"}) << " ";
std::cout << json(2.5) << " " << json(true);`, 'sstream', 'string', 'type_traits', 'vector'),
      hints: [t('In the first: `if constexpr (std::is_same_v<T, std::string>) … else if constexpr (std::is_same_v<T, bool>) … else …`', 'في الأولى: `if constexpr (std::is_same_v<T, std::string>) … else if constexpr (std::is_same_v<T, bool>) … else …`'), t('The second: `template <typename T> std::string json(const std::vector<T>& items)`, and inside it calls `json(items[i])`.', 'التانية: `template <typename T> std::string json(const std::vector<T>& items)`، وجواها بتنادي `json(items[i])`.')],
      check: { cases: [{ output: '[1,2,3] ["a","b"] 2.5 true' }], calls: [{ code: 'std::cout << json(std::vector<std::vector<int>>{{1}, {}, {2, 3}}) << json(false) << json(std::string(""));', prints: '[[1],[],[2,3]]false""' }] },
      done: t('Even nested vectors work, since `json` calls itself with a simpler type every time.', 'حتى الـ vectors اللي جوه بعض شغالة، لأن `json` كل مرة بتنادي نفسها بنوع أبسط.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`template <> struct X<int>`: exactly for this type.', '`template <> struct X<int>`: للنوع ده بالظبط.'),
        t('`template <typename T> struct X<T*>`: for a whole family.', '`template <typename T> struct X<T*>`: لعيلة كاملة.'),
        t('The most precise version wins.', 'النسخة الأدق بتكسب.'),
        t('For functions: overloads or `if constexpr`.', 'للدوال: overloads أو `if constexpr`.'),
      ],
      next: t('Next: as many arguments as you like.', 'اللي جاي: arguments قد ما تحب.'),
    },
  ],
};
