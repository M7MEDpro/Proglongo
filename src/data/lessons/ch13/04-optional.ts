import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const EXPECTED = cpp`#include <expected>
#include <iostream>
#include <string>

std::expected<int, std::string> readAge(const std::string& text) {
  if (text.empty()) return std::unexpected("nothing typed");
  for (char c : text) {
    if (c < '0' || c > '9') return std::unexpected("not a number: " + text);
  }
  return std::stoi(text);
}

int main() {
  for (std::string text : {"17", "x1", ""}) {
    auto age = readAge(text);
    if (age) std::cout << "age " << *age << "\n";
    else std::cout << "sorry, " << age.error() << "\n";
  }
  std::cout << readAge("??").value_or(18) << "\n";
}
`;

export const optionalValues: Lesson = {
  id: 'c13-optional',
  title: t('Maybe a value', 'يمكن فيه قيمة'),
  shortTitle: 'optional & expected',
  goal: t('Return "nothing" or "this went wrong" honestly, without magic numbers.', 'رجّع "مفيش" أو "ده اللي خرب" بصراحة، من غير أرقام سحرية.'),
  xp: 55,
  steps: [
    {
      id: 'magic',
      kind: 'predict',
      title: t('The magic -1', 'الـ -1 السحرية'),
      body: t('`-1` was supposed to mean "nothing found". What goes wrong?', '`-1` المفروض معناها "مالقتش حاجة". إيه اللي خرب؟'),
      code: program(cpp`int coldest(const std::vector<int>& temps) {
  if (temps.empty()) return -1;
  int best = temps[0];
  for (int x : temps) if (x < best) best = x;
  return best;
}`, cpp`std::cout << coldest({4, -1, 3}) << " " << coldest({});`, 'vector'),
      options: [
        { screen: '-1 -1', why: t('A real temperature and "no data" look the same. The caller cannot tell them apart.', 'درجة حرارة حقيقية و"مفيش بيانات" شكلهم واحد. واللي بينادي مش هيعرف يفرّق.') },
        { screen: '-1 0', why: t('For an empty vector it returns -1.', 'مع vector فاضية بترجّع -1.') },
        { screen: '4 -1', why: t('It searches for the smallest.', 'هي بتدوّر على الأصغر.') },
      ],
      answer: 0,
    },
    {
      id: 'idea',
      kind: 'idea',
      title: t('A box that may be empty', 'علبة ممكن تبقى فاضية'),
      body: p(
        [
          '`std::optional<int>` is a box with **either** an `int` in it **or** nothing. The type itself says: "be prepared, there may be no answer."',
          '- `return 5;` → a box with 5\n- `return std::nullopt;` → an empty box\n- `if (box)` → is there something in it?\n- `*box` → take it out (only after asking!)\n- `box.value_or(0)` → take it out, or 0 if empty',
        ],
        [
          '`std::optional<int>` علبة **يا** فيها `int` **يا** مفيهاش حاجة. والنوع نفسه بيقول: "خد بالك، ممكن مفيش إجابة."',
          '- `return 5;` ← علبة فيها 5\n- `return std::nullopt;` ← علبة فاضية\n- `if (box)` ← فيها حاجة؟\n- `*box` ← طلّعها (بعد ما تسأل بس!)\n- `box.value_or(0)` ← طلّعها، أو 0 لو فاضية',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Look inside the box', 'بص جوه العلبة'),
      body: t('In memory you see whether it is empty.', 'في الذاكرة هتشوف هي فاضية ولا لأ.'),
      code: program(cpp`std::optional<int> firstEven(const std::vector<int>& v) {
  for (int x : v) {
    if (x % 2 == 0) return x;
  }
  return std::nullopt;
}`, cpp`std::optional<int> a = firstEven({3, 8, 6});
std::optional<int> b = firstEven({3, 5});

if (a) std::cout << "found " << *a << "\n";
if (!b) std::cout << "nothing\n";
std::cout << b.value_or(-1);`, 'optional', 'vector'),
      after: t('`*b` on an empty box is undefined behaviour. `b.value()` checks and throws `std::bad_optional_access`.', '`*b` على علبة فاضية undefined behaviour. و`b.value()` بتتأكد وترمي `std::bad_optional_access`.'),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('The honest version', 'النسخة الصريحة'),
      body: t('Rebuild `coldest`, so that it returns `std::optional<int>`. Expected: `-1` and then `no data`.', 'عدّل `coldest` عشان ترجّع `std::optional<int>`. المتوقع: `-1` وبعدها `no data`.'),
      start: program(cpp`int coldest(const std::vector<int>& temps) {
  if (temps.empty()) return -1;
  return *std::min_element(temps.begin(), temps.end());
}

void show(const std::vector<int>& temps) {
  auto t = coldest(temps);
  std::cout << t << "\n";
}`, cpp`show({4, -1, 3});
show({});`, 'algorithm', 'optional', 'vector'),
      solution: program(cpp`std::optional<int> coldest(const std::vector<int>& temps) {
  if (temps.empty()) return std::nullopt;
  return *std::min_element(temps.begin(), temps.end());
}

void show(const std::vector<int>& temps) {
  auto t = coldest(temps);
  if (t) std::cout << *t << "\n";
  else std::cout << "no data\n";
}`, cpp`show({4, -1, 3});
show({});`, 'algorithm', 'optional', 'vector'),
      hints: [t('Return type `std::optional<int>`, and `return std::nullopt;`.', 'نوع الرجوع `std::optional<int>`، و`return std::nullopt;`.'), t('In `show`: `if (t) … *t … else …`', 'في `show`: ‏`if (t) … *t … else …`')],
      check: { cases: [{ output: '-1\nno data' }], calls: [{ code: 'std::cout << coldest({}).has_value() << coldest({7}).value() << coldest({2, 1}).value_or(9) << coldest({}).value_or(9);', prints: '0719' }] },
      done: t('Forgetting the empty case has become much harder, because the type reminds everybody.', 'نسيان حالة الفاضي بقى أصعب بكتير، لأن النوع نفسه بيفكّر الناس.'),
    },
    {
      id: 'member',
      kind: 'watch',
      title: t('Not only for returning', 'مش للرجوع بس'),
      body: t('A phone number that somebody may not have, a parameter that can be left out: also a case for `optional`.', 'رقم تليفون ممكن مايكونش موجود، parameter ممكن يتساب: برضه شغل `optional`.'),
      code: program(cpp`struct Person {
  std::string name;
  std::optional<std::string> phone;
};`, cpp`Person a{"Mona", "0100"};
Person b{"Ali", std::nullopt};

for (const Person& x : {a, b}) {
  std::cout << x.name << ": " << x.phone.value_or("no phone") << "\n";
}

b.phone = "0122";
std::cout << b.phone->size();
b.phone.reset();`, 'optional', 'string'),
      after: t('An empty text `""` could also mean "typed nothing". `optional` says exactly what is meant. With `->` you reach the members of what is inside.', 'النص الفاضي `""` ممكن يعني كمان "ماكتبش حاجة". أما `optional` فبتقول المقصود بالظبط. وبـ `->` بتوصل لأعضاء اللي جواها.'),
    },
    {
      id: 'parse',
      kind: 'code',
      mode: 'build',
      title: t('A number, really?', 'رقم بجد؟'),
      body: t('`std::stoi("12abc")` happily returns 12. Write `toNumber(text)`: a value only if **the whole** text is a number. `std::stoi(text, &used)` tells you how many characters it used. Expected: `12 - -`.', '`std::stoi("12abc")` بترجّع 12 وهي مبسوطة. اكتب `toNumber(text)`: قيمة بس لو **كل** النص رقم. و`std::stoi(text, &used)` بتقولك استخدمت كام حرف. المتوقع: `12 - -`.'),
      start: program(cpp`std::optional<int> toNumber(const std::string& text) {
  return std::stoi(text);
}

void show(const std::string& text) {
  if (auto n = toNumber(text)) std::cout << *n << " ";
  else std::cout << "- ";
}`, cpp`show("12");
show("12abc");
show("abc");`, 'optional', 'stdexcept', 'string'),
      solution: program(cpp`std::optional<int> toNumber(const std::string& text) {
  try {
    std::size_t used = 0;
    int n = std::stoi(text, &used);
    if (used != text.size()) return std::nullopt;
    return n;
  } catch (const std::exception&) {
    return std::nullopt;
  }
}

void show(const std::string& text) {
  if (auto n = toNumber(text)) std::cout << *n << " ";
  else std::cout << "- ";
}`, cpp`show("12");
show("12abc");
show("abc");`, 'optional', 'stdexcept', 'string'),
      hints: [t('`std::size_t used = 0; int n = std::stoi(text, &used);`', '`std::size_t used = 0; int n = std::stoi(text, &used);`'), t('`used != text.size()` → `std::nullopt`', '`used != text.size()` ← `std::nullopt`'), t('And around it `try`/`catch (const std::exception&)`, because `stoi` throws.', 'وحواليها `try`/`catch (const std::exception&)`، لأن `stoi` بترمي.')],
      check: { cases: [{ output: '12 - -' }], calls: [{ code: 'show("-7"); show(""); show("99999999999"); show("0"); show("1 2");', prints: '-7 - - 0 - ' }] },
      done: t('Now "not a number" is an ordinary answer and no longer an alarm. You will use this function in the project.', 'دلوقتي "مش رقم" بقت إجابة عادية مش إنذار. وهتستخدم الدالة دي في المشروع.'),
    },
    {
      id: 'why',
      kind: 'watch',
      title: t('But why did it fail?', 'طب فشل ليه؟'),
      body: t('`optional` does not say **why** there is nothing. `std::variant<A, B>` from `<variant>` holds **exactly one** of several types: here the number, or the reason.', '`optional` مابتقولش **ليه** مفيش. ‏`std::variant<A, B>` من `<variant>` بتشيل **واحد بالظبط** من كذا نوع: هنا الرقم، أو السبب.'),
      code: program(cpp`std::variant<int, std::string> readAge(int typed) {
  if (typed < 0) return "nobody is younger than 0";
  if (typed > 130) return "that would be a record";
  return typed;
}`, cpp`for (int n : {17, 900}) {
  auto age = readAge(n);
  if (std::holds_alternative<int>(age)) std::cout << "age " << std::get<int>(age) << "\n";
  else std::cout << "sorry, " << std::get<std::string>(age) << "\n";
}`, 'string', 'variant'),
      after: t('In chapter 15 there is more about `variant`. For "value or reason" C++23 has something made to measure:', 'في فصل 15 فيه كلام أكتر عن `variant`. ولـ "قيمة أو سبب" ‏‎C++23‎ عندها حاجة متفصّلة:'),
    },
    {
      id: 'expected',
      kind: 'terminal',
      title: t('std::expected (C++23)', 'اتعرّف على std::expected ‏(C++23)'),
      body: t('`std::expected<int, std::string>`: an `int` as hoped, otherwise a text with the reason. It works like `optional`, plus `.error()`. Look at `main.cpp`, then build it with the newer standard.', '`std::expected<int, std::string>`: ‏`int` زي ما متوقعين، وإلا نص فيه السبب. شغالة زي `optional` وزيادة عليها `.error()`. بص على `main.cpp`، وبعدها ابنيه بالـ standard الأحدث.'),
      files: { 'main.cpp': EXPECTED },
      commands: [
        { ask: t('Build it with C++23: `g++ -std=c++23 main.cpp -o age`', 'ابنيه بـ ‎C++23‎: ‏`g++ -std=c++23 main.cpp -o age`'), run: 'g++ -std=c++23 main.cpp -o age', also: 'g\\+\\+ (?:main\\.cpp -std=c\\+\\+23 -o age|-std=c\\+\\+23 -o age main\\.cpp|main\\.cpp -o age -std=c\\+\\+23|-o age main\\.cpp -std=c\\+\\+23)', prints: '', says: t('`-std=c++23` switches on what came in 2023.', '`-std=c++23` بتشغّل الحاجات اللي نزلت في 2023.') },
        { ask: t('Run it', 'شغّله'), run: './age', prints: 'age 17\nsorry, not a number: x1\nsorry, nothing typed\n18', says: t('`std::unexpected(…)` makes the error, `value_or` works as you know it.', '`std::unexpected(…)` بتعمل الغلطة، و`value_or` شغالة زي ما إنت عارف.') },
      ],
      done: t('No exception, no magic number, and still nobody can overlook the reason.', 'من غير exception ومن غير رقم سحري، ومع ذلك محدش يقدر يفوّت السبب.'),
    },
    {
      id: 'choose',
      kind: 'idea',
      title: t('Which one, when?', 'أستخدم مين امتى؟'),
      body: p(
        [
          '- "Not there" is quite normal, and there is only one reason → `std::optional`\n- It fails often, and the caller wants to know why → `std::expected` (or `std::variant` before C++23)\n- It hardly ever happens, or the one who can help is many calls away → exception\n- It must never happen → `assert`',
          'Within one project, stay with one style. That matters more than which one.',
        ],
        [
          '- "مش موجود" حاجة عادية، والسبب واحد بس ← `std::optional`\n- بيفشل كتير، واللي بينادي عايز يعرف ليه ← `std::expected` (أو `std::variant` قبل ‎C++23‎)\n- نادر جدًا، أو اللي يقدر يتصرف بعيد كذا نداء ← exception\n- ماينفعش يحصل أبدًا ← `assert`',
          'وفي المشروع الواحد امشي بأسلوب واحد. ده أهم من هو أنهي أسلوب.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::optional<T>`: a value or nothing.', '`std::optional<T>`: قيمة أو مفيش.'),
        t('Ask with `if (box)` before `*box`, or use `value_or`.', 'اسأل بـ `if (box)` قبل `*box`، أو استخدم `value_or`.'),
        t('`std::expected<T, E>`: a value or the reason.', '`std::expected<T, E>`: قيمة أو السبب.'),
        t('No more -1 with a secret meaning.', 'مفيش -1 بمعنى سري تاني.'),
      ],
      next: t('Next: data that survives when the program ends.', 'اللي جاي: بيانات بتفضل بعد ما البرنامج يخلص.'),
    },
  ],
};
