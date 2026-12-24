import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const variadicTemplates: Lesson = {
  id: 'c14-variadic',
  title: t('As many as you like', 'قد ما تحب'),
  shortTitle: 'Variadic templates',
  goal: t('Write functions that take any number of arguments, of any type.', 'اكتب دوال بتاخد أي عدد من الـ arguments، ومن أي نوع.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The suitcase with three dots', 'الشنطة أم تلات نقط'),
      body: p(
        [
          'How does `std::make_unique<Player>("Nour", 100)` know how many arguments `Player` wants? It does not! It takes **all** it is given and passes them on.',
          'For that there is the **parameter pack**: a suitcase with any number of things in it, also none.',
          '`template <typename... Args>`\n`void show(const Args&... args)`',
          'Three dots **in front of** a name: pack in. Three dots **behind** something: unpack, one for each thing in the suitcase.',
        ],
        [
          '`std::make_unique<Player>("Nour", 100)` بتعرف منين `Player` عايزة كام argument؟ مابتعرفش! بتاخد **كل** اللي يوصلها وتبعته زي ما هو.',
          'ولده فيه الـ **parameter pack**: شنطة فيها أي عدد من الحاجات، وممكن تبقى فاضية.',
          '`template <typename... Args>`\n`void show(const Args&... args)`',
          'تلات نقط **قبل** الاسم: حط في الشنطة. تلات نقط **بعد** حاجة: فضّي الشنطة، مرة لكل حاجة فيها.',
        ],
      ),
    },
    {
      id: 'fold',
      kind: 'watch',
      title: t('Put a + between all of them', 'حط + بينهم كلهم'),
      body: t('`(... + args)` is a **fold expression**: it puts the operator between all things of the pack.', '`(... + args)` اسمها **fold expression**: بتحط العملية بين كل اللي في الـ pack.'),
      code: program(cpp`template <typename... Args>
auto sum(Args... args) {
  return (... + args);
}`, cpp`std::cout << sum(1, 2, 3) << " ";
std::cout << sum(1, 2.5) << " ";
std::cout << sum(std::string("a"), "b", "c");`, 'string'),
      after: t('`sum(1, 2, 3)` becomes `((1 + 2) + 3)`. The brackets around the fold are required. If the pack may be empty, give it a start: `(0 + ... + args)`.', '`sum(1, 2, 3)` بتبقى `((1 + 2) + 3)`. والأقواس حوالين الـ fold إجبارية. ولو الـ pack ممكن تبقى فاضية، اديها بداية: `(0 + ... + args)`.'),
    },
    {
      id: 'comma',
      kind: 'watch',
      title: t('Do something with each one', 'اعمل حاجة مع كل واحد'),
      body: t('With the comma as the operator: do this, then this, then this. `sizeof...(args)` counts.', 'ومع الفاصلة كعملية: اعمل ده، وبعدين ده، وبعدين ده. و`sizeof...(args)` بتعد.'),
      code: program(cpp`template <typename... Args>
void show(const Args&... args) {
  std::cout << sizeof...(args) << ": ";
  ((std::cout << args << " "), ...);
  std::cout << "\n";
}`, cpp`show(1, "two", 3.5);
show('x');
show();`),
      after: t('For three arguments this turns into `(cout << a << " "), (cout << b << " "), (cout << c << " ")`. No loop, all done at compile time.', 'مع تلات arguments دي بتتحوّل لـ `(cout << a << " "), (cout << b << " "), (cout << c << " ")`. من غير loop، وكله وقت الـ compile.'),
    },
    {
      id: 'all',
      kind: 'predict',
      title: t('With && in between', 'و && بينهم'),
      body: t('What does this function answer?', 'الدالة دي بتجاوب على إيه؟'),
      code: program(cpp`template <typename... Args>
bool check(Args... args) {
  return (... && (args > 0));
}`, cpp`std::cout << check(1, 2, 3) << check(5, -1) << check();`),
      options: [
        { screen: '101', why: t('"All positive?" And with an empty pack `&&` gives `true`: none of them breaks the rule.', '"كلهم موجب؟" ومع pack فاضية `&&` بتدي `true`: محدش فيهم كسر القاعدة.') },
        { screen: '100', why: t('For nothing at all, `&&` says `true` and `||` says `false`.', 'لما مفيش حاجة خالص، `&&` بتقول `true` و`||` بتقول `false`.') },
        { screen: '111', why: t('`-1 > 0` is false, and one is enough.', '`-1 > 0` غلط، وواحدة كفاية.') },
      ],
      answer: 0,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('The biggest of many', 'الأكبر من كتير'),
      body: t('Write `maxOf(first, rest...)`: the biggest of any number of values, at least one. Start with `first` and walk through the rest with a fold. Expected: `9 z 4`.', 'اكتب `maxOf(first, rest...)`: الأكبر من أي عدد قيم، وعلى الأقل واحدة. ابدأ بـ `first` وعدّي على الباقي بـ fold. المتوقع: `9 z 4`.'),
      start: program(cpp`template <typename T, typename... Rest>
T maxOf(T first, Rest... rest) {
  return first;
}`, cpp`std::cout << maxOf(3, 9, 5) << " " << maxOf('a', 'z') << " " << maxOf(4);`),
      solution: program(cpp`template <typename T, typename... Rest>
T maxOf(T first, Rest... rest) {
  T best = first;
  ((best = rest > best ? rest : best), ...);
  return best;
}`, cpp`std::cout << maxOf(3, 9, 5) << " " << maxOf('a', 'z') << " " << maxOf(4);`),
      hints: [t('`T best = first;`', '`T best = first;`'), t('`((best = rest > best ? rest : best), ...);`', '`((best = rest > best ? rest : best), ...);`')],
      check: { cases: [{ output: '9 z 4' }], calls: [{ code: 'std::cout << maxOf(-5, -2, -9, -3) << maxOf(1.5, 2.5) << maxOf(7, 1, 1, 1, 1);', prints: '-22.57' }] },
      done: t('"At least one" is ensured by the parameter `first`: without an argument it does not compile.', '"على الأقل واحدة" مضمونة بالـ parameter ‏`first`: من غير ولا argument مش هيعمل compile.'),
    },
    {
      id: 'recursive',
      kind: 'watch',
      title: t('First one, then the rest', 'واحد، وبعده الباقي'),
      body: t('Sometimes you need to know which one is the last. Then split it: first one, then the function calls itself with the rest.', 'أوقات بتحتاج تعرف مين الأخير. ساعتها قسّم: الأول لوحده، وبعدها الدالة تنادي نفسها بالباقي.'),
      code: program(cpp`template <typename T, typename... Rest>
void list(const T& first, const Rest&... rest) {
  std::cout << first;
  if constexpr (sizeof...(rest) > 0) {
    std::cout << ", ";
    list(rest...);
  }
}`, cpp`list(1, "two", 3.5);`),
      after: t('`list(rest...)` unpacks: `list("two", 3.5)`, then `list(3.5)`. Without `constexpr` the compiler would also have to build a `list()` without arguments, and that does not exist.', '`list(rest...)` بتفضّي: ‏`list("two", 3.5)` وبعدها `list(3.5)`. ومن غير `constexpr` الـ compiler كان هيضطر يعمل `list()` من غير arguments، ودي مش موجودة.'),
    },
    {
      id: 'forward',
      kind: 'watch',
      title: t('Pass everything on', 'ابعت كله زي ما هو'),
      body: t('This is how `make_unique` and `emplace_back` work inside.', 'وكده `make_unique` و`emplace_back` شغالين من جوه.'),
      code: program(cpp`struct Player {
  std::string name;
  int hp;
  Player(std::string n, int h) : name(std::move(n)), hp(h) {}
};

template <typename T, typename... Args>
std::unique_ptr<T> make(Args&&... args) {
  std::cout << "making with " << sizeof...(args) << " arguments\n";
  return std::unique_ptr<T>(new T(std::forward<Args>(args)...));
}`, cpp`auto p = make<Player>("Nour", 100);
std::cout << p->name << " " << p->hp;`, 'memory', 'string', 'utility'),
      after: t('`Args&&...` takes everything as it is, and `std::forward` passes it on in exactly the same way: what was allowed to be moved is still allowed to be moved. This is called **perfect forwarding**.', '`Args&&...` بتاخد كل حاجة زي ما هي، و`std::forward` بتبعتها بنفس الشكل بالظبط: اللي كان ينفع يتنقل لسه ينفع يتنقل. وده اسمه **perfect forwarding**.'),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('Glue anything together', 'الزق أي حاجات في بعض'),
      body: t('Write `join(separator, args...)`: a text with all values, and the separator only **between** them. Expected: `2024-12-31` and `a`.', 'اكتب `join(separator, args...)`: نص فيه كل القيم، والفاصل **بينهم** بس. المتوقع: `2024-12-31` و`a`.'),
      start: program('', cpp`std::cout << join("-", 2024, 12, 31) << "\n";
std::cout << join("-", "a");`, 'sstream', 'string'),
      solution: program(cpp`template <typename T, typename... Rest>
std::string join(const std::string& separator, const T& first, const Rest&... rest) {
  std::ostringstream out;
  out << first;
  ((out << separator << rest), ...);
  return out.str();
}`, cpp`std::cout << join("-", 2024, 12, 31) << "\n";
std::cout << join("-", "a");`, 'sstream', 'string'),
      hints: [t('Take the first value separately: `const T& first, const Rest&... rest`.', 'خد أول قيمة لوحدها: `const T& first, const Rest&... rest`.'), t('Then the separator comes before each of the rest: `((out << separator << rest), ...);`', 'وساعتها الفاصل بييجي قبل كل واحد من الباقي: `((out << separator << rest), ...);`')],
      check: { cases: [{ output: '2024-12-31\na' }], calls: [{ code: 'std::cout << join(", ", 1, "x", 2.5, \'c\') << join("", 1, 2).size();', prints: '1, x, 2.5, c2' }] },
      done: t('Any number, any type, one line of real work.', 'أي عدد، وأي نوع، وسطر شغل واحد.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`typename... Args` and `Args... args`: a pack.', '`typename... Args` و`Args... args`: ‏pack.'),
        t('`(... + args)` puts an operator between all.', '`(... + args)` بتحط عملية بين الكل.'),
        t('`((do something with args), ...)` does it for each.', '`((اعمل حاجة بـ args), ...)` بتعملها لكل واحد.'),
        t('`std::forward<Args>(args)...` passes everything on.', '`std::forward<Args>(args)...` بتبعت كله زي ما هو.'),
      ],
      next: t('Next: let the compiler do the sums.', 'اللي جاي: خلي الـ compiler هو اللي يحسب.'),
    },
  ],
};
