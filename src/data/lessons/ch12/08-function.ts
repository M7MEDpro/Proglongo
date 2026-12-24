import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

export const stdFunction: Lesson = {
  id: 'c12-function',
  title: t('A box for any function', 'صندوق لأي دالة'),
  shortTitle: 'std::function',
  goal: t('Store functions in variables, vectors and maps, and call them later.', 'خزّن دوال في متغيرات وvectors وmaps، وناديها بعدين.'),
  xp: 55,
  steps: [
    {
      id: 'problem',
      kind: 'predict',
      title: t('Two lambdas, one variable', 'اتنين lambda ومتغير واحد'),
      body: t('Both take an `int` and return an `int`. Can the second one move into the variable of the first?', 'الاتنين بياخدوا `int` وبيرجّعوا `int`. التانية ينفع تقعد في متغير الأولى؟'),
      code: mainWith()`auto change = [](int x) { return x + 1; };
change = [](int x) { return x * 2; };
std::cout << change(10);`,
      options: [
        { screen: '20', why: t('It seems obvious, but every lambda has a type of its own.', 'باين إنها بديهية، بس كل lambda ليها نوع لوحدها.') },
        { screen: '11', why: t('The compiler does not even get that far.', 'الـ compiler مش بيوصل لحد هنا أصلًا.') },
        { label: t('It does not compile', 'مش هيتعمله compile'), why: t('Every lambda gets its **own** secret type, even if two look the same.', 'كل lambda بتاخد نوع سري **خاص بيها**، حتى لو اتنين شكل بعض.') },
      ],
      answer: 2,
    },
    {
      id: 'idea',
      kind: 'idea',
      title: t('Only the shape counts', 'الشكل بس اللي يهم'),
      body: p(
        [
          '`std::function<int(int)>` from `<functional>` is a box for **anything** you can call like that: takes an `int`, returns an `int`. Whether a lambda, an ordinary function or an object with `operator()`: all of them fit.',
          'In the angle brackets you write the shape: **return type**, then the parameters in `( )`. So `void()` is "takes nothing, returns nothing", and `bool(const std::string&, int)` you can read yourself now.',
        ],
        [
          '`std::function<int(int)>` من `<functional>` صندوق لـ**أي حاجة** تتنادى بالشكل ده: بتاخد `int` وترجّع `int`. lambda أو دالة عادية أو object ليه `operator()`: كلهم يدخلوا.',
          'بين الـ `< >` بتكتب الشكل: **اللي بترجّعه**، وبعده الـ parameters في `( )`. يعني `void()` هي "مابتاخدش حاجة ومابترجّعش حاجة"، و`bool(const std::string&, int)` تقدر تقراها لوحدك دلوقتي.',
        ],
      ),
    },
    {
      id: 'swap',
      kind: 'watch',
      title: t('Swap the action', 'بدّل الفعل'),
      body: t('The same variable, three different things inside.', 'نفس المتغير، وجواه تلات حاجات مختلفة.'),
      code: program(cpp`int negate(int x) { return -x; }`, cpp`std::function<int(int)> change = [](int x) { return x + 1; };
std::cout << change(10) << " ";

change = [](int x) { return x * 2; };
std::cout << change(10) << " ";

change = negate;
std::cout << change(10);`, 'functional'),
    },
    {
      id: 'menu',
      kind: 'watch',
      title: t('A calculator without if', 'آلة حاسبة من غير if'),
      body: t('Functions as **values in a map**. The key says what to do.', 'دوال كـ **قيم جوه map**. والمفتاح بيقول نعمل إيه.'),
      code: mainWith('functional', 'map')`std::map<char, std::function<double(double, double)>> ops{
  {'+', [](double a, double b) { return a + b; }},
  {'-', [](double a, double b) { return a - b; }},
  {'*', [](double a, double b) { return a * b; }},
};

std::cout << ops.at('*')(6, 7) << " " << ops.at('-')(6, 7);`,
      after: t('Read `ops.at(\'*\')(6, 7)` from left to right: get the function, then call it. A new operator is one more line in the map, and the rest of the program stays as it is.', 'اقرا `ops.at(\'*\')(6, 7)` من الشمال لليمين: هات الدالة، وبعدها ناديها. وأي عملية جديدة هي سطر زيادة في الـ map، وباقي البرنامج زي ما هو.'),
    },
    {
      id: 'commands',
      kind: 'code',
      mode: 'write',
      title: t('Commands for a robot', 'أوامر لروبوت'),
      body: t('Read commands until the input ends. `up` raises `y` by 1, `down` lowers it, `right` raises `x`, `left` lowers it. Put the four actions into a map. Unknown words are skipped. Then print `x y`.', 'اقرا أوامر لحد ما الإدخال يخلص. `up` بتزوّد `y` بواحد، و`down` بتنقصها، و`right` بتزوّد `x`، و`left` بتنقصها. حط الأربع أفعال في map. والكلمات اللي مش معروفة فوّتها. وبعدها اطبع `x y`.'),
      start: mainWith('functional', 'map', 'string')`int x = 0;
int y = 0;
std::map<std::string, std::function<void()>> commands{
  {"up", [&] { y++; }},
};

std::string word;
while (std::cin >> word) {

}

std::cout << x << " " << y;`,
      solution: mainWith('functional', 'map', 'string')`int x = 0;
int y = 0;
std::map<std::string, std::function<void()>> commands{
  {"up", [&] { y++; }},
  {"down", [&] { y--; }},
  {"right", [&] { x++; }},
  {"left", [&] { x--; }},
};

std::string word;
while (std::cin >> word) {
  auto it = commands.find(word);
  if (it != commands.end()) it->second();
}

std::cout << x << " " << y;`,
      input: 'up up jump right',
      hints: [t('Look it up with `commands.find(word)`.', 'دوّر عليها بـ `commands.find(word)`.'), t('Found? Then `it->second();`: get the function **and** call it.', 'لقيتها؟ يبقى `it->second();`: هات الدالة **و**ناديها.')],
      check: { cases: [{ input: 'up up jump right', output: '1 2' }, { input: 'left left down dance up down', output: '-2 -1' }, { input: '', output: '0 0' }], uses: [{ code: 'function', say: t('Keep the actions in the map of `std::function`.', 'خلي الأفعال في الـ map بتاعة `std::function`.') }] },
      done: t('Games and editors are built like that: key → action. That is why you can change the keys in the settings.', 'الألعاب والـ editors معمولين كده: زرار ← فعل. وعشان كده بتقدر تغيّر الأزرار من الإعدادات.'),
    },
    {
      id: 'empty',
      kind: 'watch',
      title: t('The empty box', 'الصندوق الفاضي'),
      body: t('A `std::function` may also hold nothing at all. In an `if` it tells you.', 'الـ `std::function` ممكن كمان تبقى فاضية خالص. وفي `if` بتقولك.'),
      code: mainWith('functional', 'string')`std::function<void(std::string)> onMessage;

if (onMessage) onMessage("hi");
else std::cout << "nobody listens\n";

onMessage = [](std::string text) { std::cout << "got: " << text; };
if (onMessage) onMessage("hi");`,
      after: t('Calling an empty one throws `std::bad_function_call`. So ask first.', 'لو ناديت واحدة فاضية هترمي `std::bad_function_call`. فاسأل الأول.'),
    },
    {
      id: 'button',
      kind: 'code',
      mode: 'build',
      title: t('A button that calls you back', 'زرار بيرد عليك'),
      body: t('Write `Button`: `onClick(action)` remembers an action (several are allowed), `click()` runs all of them in order. Expected: `beep saved beep saved`.', 'اكتب `Button`: ‏`onClick(action)` بتفتكر فعل (وينفع كذا واحد)، و`click()` بتشغّلهم كلهم بالترتيب. المتوقع: `beep saved beep saved`.'),
      start: program(cpp`class Button {
 public:
  void onClick(std::function<void()> action) {

  }
  void click() const {

  }

 private:

};`, cpp`Button save;
save.click();
save.onClick([] { std::cout << "beep "; });
save.onClick([] { std::cout << "saved "; });
save.click();
save.click();`, 'functional', 'vector'),
      solution: program(cpp`class Button {
 public:
  void onClick(std::function<void()> action) {
    actions.push_back(std::move(action));
  }
  void click() const {
    for (const auto& action : actions) action();
  }

 private:
  std::vector<std::function<void()>> actions;
};`, cpp`Button save;
save.click();
save.onClick([] { std::cout << "beep "; });
save.onClick([] { std::cout << "saved "; });
save.click();
save.click();`, 'functional', 'vector'),
      hints: [t('`std::vector<std::function<void()>> actions;`', '`std::vector<std::function<void()>> actions;`'), t('`for (const auto& action : actions) action();`', '`for (const auto& action : actions) action();`')],
      check: { cases: [{ output: 'beep saved beep saved' }], calls: [{ code: 'int n = 0; Button b; b.onClick([&n] { n += 5; }); b.click(); b.onClick([&n] { n *= 2; }); b.click(); Button c; c.click(); std::cout << n;', prints: '20' }] },
      done: t('This is a **callback**: "call me when something happens". Every user interface in the world works that way.', 'ده اسمه **callback**: "ناديني لما حاجة تحصل". وكل واجهة في الدنيا شغالة كده.'),
    },
    {
      id: 'recursive',
      kind: 'watch',
      title: t('A lambda that calls itself', 'lambda بتنادي نفسها'),
      body: t('A lambda has no name inside its own body. Through a `std::function` and `[&]` it can still reach itself.', 'الـ lambda ملهاش اسم جوه جسمها. بس عن طريق `std::function` و`[&]` تقدر توصل لنفسها.'),
      code: mainWith('functional')`std::function<int(int)> factorial = [&](int n) {
  return n <= 1 ? 1 : n * factorial(n - 1);
};

std::cout << factorial(4);`,
      after: t('With `auto` it would not compile: the type is not known yet while the body is being written.', 'بـ `auto` ماكانش هيتعملها compile: النوع لسه مش معروف والجسم بيتكتب.'),
    },
    {
      id: 'which',
      kind: 'idea',
      title: t('auto or std::function?', 'auto ولا std::function؟'),
      body: p(
        [
          '- Use the lambda here, or hand it to an algorithm → `auto`. The compiler sees right through it, so it is as fast as a hand-written loop.\n- **Store** it, swap it, put it into a container or a class member → `std::function`.',
          'The box costs a little: a detour for every call, and sometimes memory with `new`. You only notice it with millions of calls per second.',
        ],
        [
          '- هتستخدم الـ lambda هنا أو هتديها لـ algorithm ← `auto`. الـ compiler شايف جواها، فسرعتها زي loop مكتوبة بالإيد.\n- هت**خزّنها** أو تبدّلها أو تحطها في container أو عضو في class ← `std::function`.',
          'الصندوق ليه تمن بسيط: لفة زيادة مع كل نداء، وأحيانًا ذاكرة بـ `new`. ومش هتحس بيها غير مع ملايين النداءات في الثانية.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::function<R(A, B)>` holds anything with that shape.', '`std::function<R(A, B)>` بتشيل أي حاجة بالشكل ده.'),
        t('Functions in a map replace long chains of `if`.', 'دوال في map بتغني عن سلسلة `if` طويلة.'),
        t('Callback: save now, call later.', 'الـ callback: خزّن دلوقتي، ونادي بعدين.'),
        t('Check for empty with `if (f)`.', 'اتأكد إنها مش فاضية بـ `if (f)`.'),
      ],
      next: t('Next: two fingers on one row.', 'اللي جاي: صباعين على نفس الصف.'),
    },
  ],
};
