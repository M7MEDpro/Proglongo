import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const NOSORT = cpp`#include <iostream>

struct Song { int stars; };

template <typename T>
T bigger(T a, T b) { return a > b ? a : b; }

int main() {
  std::cout << bigger(Song{3}, Song{5}).stars << "\n";
}
`;
const WITH = NOSORT.replace('#include <iostream>', '#include <concepts>\n#include <iostream>').replace('template <typename T>', 'template <std::totally_ordered T>');

export const concepts: Lesson = {
  id: 'c14-concepts',
  title: t('Read this before you enter', 'اقرا دي قبل ما تدخل'),
  shortTitle: 'Concepts',
  goal: t('Say what a template expects, and get clear errors in return.', 'قول الـ template مستنية إيه، وتاخد أخطاء واضحة.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A sign on the door', 'يافطة على الباب'),
      body: p(
        [
          '`template <typename T>` says: "anybody may come in". Only in the middle of the party does it turn out that somebody cannot dance, and the error appears deep inside the function.',
          'A **concept** is the sign on the door: "only for types that can be compared". Whoever does not fit is told so **at the entrance**, in one sentence.',
          '`template <std::integral T>` → only whole numbers\n`template <std::floating_point T>` → only `double` and co.',
          'Since C++20, in `<concepts>`.',
        ],
        [
          '`template <typename T>` بتقول: "أي حد يدخل". وفي نص الحفلة بس يبان إن فيه حد مابيعرفش يرقص، والغلطة تظهر جوه الدالة في الغميق.',
          'الـ **concept** هو اليافطة اللي على الباب: "للأنواع اللي بتتقارن بس". واللي مش مناسب بيعرف **من على الباب** وبجملة واحدة.',
          '`template <std::integral T>` ← أرقام صحيحة بس\n`template <std::floating_point T>` ← ‏`double` وأخواتها بس.',
          'من ‎C++20‎، وموجودة في `<concepts>`.',
        ],
      ),
    },
    {
      id: 'compare',
      kind: 'terminal',
      title: t('Error at the entrance', 'الغلطة على الباب'),
      body: t('A `Song` has no `>`. The same mistake, once without and once with a concept.', 'الـ `Song` معندهاش `>`. نفس الغلطة، مرة من غير concept ومرة معاه.'),
      files: { 'main.cpp': NOSORT },
      commands: [
        { ask: t('Look for the errors: `g++ -std=c++20 main.cpp 2>&1 | grep error`', 'دوّر على الأخطاء: `g++ -std=c++20 main.cpp 2>&1 | grep error`'), run: 'g++ -std=c++20 main.cpp 2>&1 | grep error', prints: "main.cpp:6:31: error: no match for 'operator>' (operand types are 'Song' and 'Song')", says: t('Line 6: inside the template. With a big library that would be a line you have never seen.', 'سطر 6: جوه الـ template. ومع مكتبة كبيرة ده هيبقى سطر عمرك ما شفته.') },
        { ask: t('Now it says `template <std::totally_ordered T>`. The same command again', 'دلوقتي بقت `template <std::totally_ordered T>`. نفس الأمر تاني'), run: 'g++ -std=c++20 main.cpp 2>&1 | grep error', edit: { file: 'main.cpp', text: WITH }, prints: "main.cpp:10:22: error: no matching function for call to 'bigger(Song, Song)'", says: t('Line 10: **your** call. And below it g++ explains which condition was not met.', 'سطر 10: النداء **بتاعك**. وتحته g++ بيشرح أنهي شرط مش متحقق.') },
      ],
      done: t('The mistake is yours either way. But now it is shown where you made it.', 'الغلطة غلطتك في الحالتين. بس دلوقتي بتظهر في المكان اللي غلطت فيه.'),
    },
    {
      id: 'own',
      kind: 'watch',
      title: t('Your own sign', 'اليافطة بتاعتك'),
      body: t('`requires(…) { … }` lists what must be possible. Nothing of it is executed, only checked: would it compile?', '`requires(…) { … }` بتعدد إيه اللي لازم ينفع. ومفيش حاجة منها بتتنفذ، بس بيتأكد: ده هيعمل compile؟'),
      code: program(cpp`template <typename T>
concept Shape = requires(const T& s) {
  { s.area() } -> std::convertible_to<double>;
  s.name();
};

struct Square {
  double side;
  double area() const { return side * side; }
  std::string name() const { return "square"; }
};

template <Shape S>
void describe(const S& s) {
  std::cout << s.name() << " with " << s.area() << "\n";
}`, cpp`describe(Square{3});
std::cout << Shape<Square> << Shape<int>;`, 'concepts', 'string'),
      after: t('Compare this with chapter 10: there `Square` had to inherit from `Shape`. Here it is enough that it **can do** what is asked. And `Shape<int>` is simply a `bool` at compile time.', 'قارنها بفصل 10: هناك `Square` كان لازم تورث من `Shape`. هنا كفاية إنها **تعرف تعمل** المطلوب. و`Shape<int>` مجرد `bool` وقت الـ compile.'),
    },
    {
      id: 'forms',
      kind: 'anatomy',
      stacked: true,
      title: t('Four ways to write the same', 'أربع طرق لنفس الحاجة'),
      body: t('You will see all of them. Choose the shortest that is clear.', 'هتشوفهم كلهم. اختار أقصر واحدة واضحة.'),
      parts: [
        { code: 'template <std::integral T> T half(T x)', name: t('Instead of typename', 'بدل typename'), says: t('The usual form.', 'الشكل المعتاد.') },
        { code: 'template <typename T> requires std::integral<T>', name: t('requires afterwards', 'requires بعدها'), says: t('For combined conditions: `requires std::integral<T> && (sizeof(T) >= 4)`.', 'للشروط المركبة: `requires std::integral<T> && (sizeof(T) >= 4)`.') },
        { code: 'auto half(std::integral auto x)', name: t('With auto', 'مع auto'), says: t('The shortest one, if you do not need the name `T`.', 'الأقصر، لو مش محتاج اسم `T`.') },
        { code: 'std::integral auto n = count();', name: t('For variables too', 'للمتغيرات كمان'), says: t('"I do not care which type, as long as it is a whole number."', '"مش فارق معايا النوع، المهم رقم صحيح."') },
      ],
    },
    {
      id: 'overload',
      kind: 'predict',
      title: t('Two doors', 'بابين'),
      body: t('With concepts you can overload. Which one is taken for `5`?', 'بالـ concepts تقدر تعمل overload. أنهي واحدة هتتاخد مع `5`؟'),
      code: program(cpp`void show(std::integral auto) { std::cout << "whole "; }
void show(auto) { std::cout << "other "; }`, cpp`show(5);
show(5.5);
show('x');`, 'concepts'),
      options: [
        { screen: 'whole other whole ', why: t('Both fit for `5`, but the one with a condition is more precise. And a `char` counts as a whole number.', 'مع `5` الاتنين مناسبين، بس اللي عليها شرط أدق. والـ `char` بيتحسب رقم صحيح.') },
        { screen: 'whole other other ', why: t('`char` is a small whole number for C++, remember `\'a\' + 1`.', 'الـ `char` عند ‎C++‎ رقم صحيح صغير، فاكر `\'a\' + 1`؟') },
        { label: t('It does not compile: ambiguous', 'مش هيعمل compile: الاتنين ينفعوا'), why: t('A stricter door beats an open one.', 'الباب الأشد بيكسب المفتوح.') },
      ],
      answer: 0,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Anything that is a number', 'أي حاجة رقم'),
      body: t('Write the concept `Number`: whole numbers **or** decimals. And `average(a, b)` for two `Number`s of the same type, with a `double` result. Expected: `2.5 1.75 10`.', 'اكتب الـ concept ‏`Number`: أرقام صحيحة **أو** عشرية. و`average(a, b)` لاتنين `Number` من نفس النوع، والناتج `double`. المتوقع: `2.5 1.75 10`.'),
      start: program('', cpp`std::cout << average(2, 3) << " " << average(1.5, 2.0) << " ";
std::cout << Number<int> << Number<std::string>;`, 'concepts', 'string'),
      solution: program(cpp`template <typename T>
concept Number = std::integral<T> || std::floating_point<T>;

template <Number T>
double average(T a, T b) {
  return (a + b) / 2.0;
}`, cpp`std::cout << average(2, 3) << " " << average(1.5, 2.0) << " ";
std::cout << Number<int> << Number<std::string>;`, 'concepts', 'string'),
      hints: [t('`concept Number = std::integral<T> || std::floating_point<T>;`', '`concept Number = std::integral<T> || std::floating_point<T>;`'), t('`template <Number T> double average(T a, T b)`, and divide by `2.0`.', '`template <Number T> double average(T a, T b)`، واقسم على `2.0`.')],
      check: { cases: [{ output: '2.5 1.75 10' }], calls: [{ code: 'std::cout << average(1, 2) << Number<char> << Number<float> << Number<int*>;', prints: '1.5110' }], uses: [{ code: 'concept', say: t('Define the concept `Number`.', 'عرّف الـ concept ‏`Number`.') }] },
      done: t('Now `average("a", "b")` is stopped at the door.', 'دلوقتي `average("a", "b")` بتتوقف على الباب.'),
    },
    {
      id: 'printable',
      kind: 'code',
      mode: 'build',
      title: t('Print it, if it can be printed', 'اطبعها لو بتتطبع'),
      body: t('Write the concept `Printable`: `out << x` must work for a `std::ostream& out`. Then `show(x)`: prints a `Printable`, and for everything else `(no text)`. Expected: `5 hi (no text)`.', 'اكتب الـ concept ‏`Printable`: لازم `out << x` تنفع مع `std::ostream& out`. وبعدها `show(x)`: بتطبع أي `Printable`، ولأي حاجة تانية `(no text)`. المتوقع: `5 hi (no text)`.'),
      start: program(cpp`struct Secret { int code; };`, cpp`show(5);
std::cout << " ";
show("hi");
std::cout << " ";
show(Secret{7});`),
      solution: program(cpp`struct Secret { int code; };

template <typename T>
concept Printable = requires(std::ostream& out, const T& x) {
  out << x;
};

template <Printable T>
void show(const T& x) {
  std::cout << x;
}

template <typename T>
void show(const T&) {
  std::cout << "(no text)";
}`, cpp`show(5);
std::cout << " ";
show("hi");
std::cout << " ";
show(Secret{7});`),
      hints: [t('`concept Printable = requires(std::ostream& out, const T& x) { out << x; };`', '`concept Printable = requires(std::ostream& out, const T& x) { out << x; };`'), t('Two versions of `show`: one with `template <Printable T>`, one with `template <typename T>`.', 'نسختين من `show`: واحدة بـ `template <Printable T>`، وواحدة بـ `template <typename T>`.')],
      check: { cases: [{ output: '5 hi (no text)' }], calls: [{ code: 'struct X {}; std::cout << Printable<X> << Printable<double> << Printable<Secret>; show(2.5);', prints: '0102.5' }] },
      done: t('Your function adapts to what the type can do. Before C++20 that was a dark art.', 'الدالة بتاعتك بتتأقلم مع قدرات النوع. قبل ‎C++20‎ ده كان سحر أسود.'),
    },
    {
      id: 'std',
      kind: 'idea',
      title: t('Signs that are already there', 'يافطات جاهزة'),
      body: p(
        [
          'From `<concepts>`:',
          '- `std::integral`, `std::floating_point`\n- `std::same_as<A, B>`, `std::derived_from<D, Base>`, `std::convertible_to<A, B>`\n- `std::equality_comparable` (has `==`), `std::totally_ordered` (has `<` and co. too)\n- `std::copyable`, `std::movable`\n- `std::invocable<F, int>`: can `F` be called with an `int`?',
          'First look whether one of these fits. Give your own ones a name that says what a type **is** (`Shape`, `Number`), not what it happens to have.',
        ],
        [
          'من `<concepts>`:',
          '- `std::integral` و`std::floating_point`\n- `std::same_as<A, B>` و`std::derived_from<D, Base>` و`std::convertible_to<A, B>`\n- `std::equality_comparable` (عندها `==`) و`std::totally_ordered` (وعندها `<` وأخواتها كمان)\n- `std::copyable` و`std::movable`\n- `std::invocable<F, int>`: ينفع ننادي `F` بـ `int`؟',
          'الأول شوف لو واحد منهم مناسب. وبتاعتك إنت سمّيها بحاجة تقول النوع ده **إيه** (`Shape` أو `Number`)، مش عنده إيه وخلاص.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`template <std::integral T>`: a condition at the door.', '`template <std::integral T>`: شرط على الباب.'),
        t('`concept Name = requires(T x) { x.area(); };`', '`concept Name = requires(T x) { x.area(); };`'),
        t('Errors at the call, not deep inside.', 'الأخطاء عند النداء، مش جوه في الغميق.'),
        t('The stricter overload wins.', 'الـ overload الأشد بيكسب.'),
      ],
      next: t('Next: everything together in a stack of your own.', 'اللي جاي: كله مع بعضه في stack بتاعتك.'),
    },
  ],
};
