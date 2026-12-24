import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const exceptions: Lesson = {
  id: 'c13-throw',
  title: t('When things go wrong', 'لما الدنيا تخرب'),
  shortTitle: 'Exceptions: throw, try & catch',
  goal: t('Report a problem with `throw`, and deal with it where you know what to do.', 'بلّغ عن مشكلة بـ `throw`، واتصرف فيها في المكان اللي يعرف يتصرف.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The cook and the waiter', 'الطباخ والجرسون'),
      body: p(
        [
          'The cook opens the fridge: no fish. What now? He cannot decide whether the guest would like chicken. He can only call out: **"There is no fish!"** Somebody who knows the guest has to react.',
          'It is the same with functions. `std::stoi("abc")` notices that this is no number, but it has no idea what your program should do. So it **throws** an **exception**, and somebody further up **catches** it.',
          'What if nobody catches it? Then the program stops at once. That is good: better a loud stop than quietly going on with wrong numbers.',
        ],
        [
          'الطباخ فتح التلاجة: مفيش سمك. يعمل إيه؟ هو مش عارف الزبون ممكن يرضى بفراخ ولا لأ. كل اللي يقدر عليه إنه يزعّق: **"مفيش سمك!"** واللي يعرف الزبون هو اللي يتصرف.',
          'الدوال كده برضه. ‏`std::stoi("abc")` واخدة بالها إن ده مش رقم، بس معندهاش فكرة برنامجك عايز يعمل إيه. فبترمي (**throw**) ‏**exception**، وحد فوق بيمسكه (**catch**).',
          'طب لو محدش مسكه؟ البرنامج بيقف فورًا. وده كويس: وقفة بصوت عالي أحسن من إنه يكمّل بأرقام غلط وهو ساكت.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Follow the jump', 'امشي ورا النطة'),
      body: t('Watch closely which lines are **never** reached.', 'ركّز أنهي سطور **عمرها ما** اتنفذت.'),
      code: program(cpp`int half(int cookies) {
  if (cookies % 2 != 0) throw std::invalid_argument("cannot split an odd number");
  return cookies / 2;
}`, cpp`try {
  std::cout << half(8) << "\n";
  std::cout << half(5) << "\n";
  std::cout << "never printed\n";
} catch (const std::invalid_argument& e) {
  std::cout << "Problem: " << e.what() << "\n";
}

std::cout << "still alive";`, 'stdexcept'),
      after: t('`throw` leaves the function at once, without a `return`, and jumps to the matching `catch`. The rest of the `try` is skipped. Afterwards everything goes on normally **behind** the `catch`.', '`throw` بتسيب الدالة فورًا من غير `return`، وبتنط على الـ `catch` المناسبة. وباقي الـ `try` بيتفوّت. وبعدها كله بيكمّل عادي **بعد** الـ `catch`.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('The three words', 'التلات كلمات'),
      body: t('One reports, one watches, one reacts.', 'واحدة بتبلّغ، وواحدة بتراقب، وواحدة بتتصرف.'),
      parts: [
        { code: 'throw std::invalid_argument("too small");', name: t('Report', 'بلّغ'), says: t('Creates an object that describes the problem, and throws it.', 'بتعمل object بيوصف المشكلة وترميه.') },
        { code: 'try { … }', name: t('Watch', 'راقب'), says: t('Something in here might go wrong, no matter how many calls deep.', 'فيه حاجة هنا ممكن تخرب، حتى لو جوه كذا نداء.') },
        { code: 'catch (const std::exception& e)', name: t('React', 'اتصرف'), says: t('Which kind it takes. **Always** by `const` reference, so that nothing is copied or cut off.', 'بتمسك أنهي نوع. و**دايمًا** بـ `const` reference عشان مفيش حاجة تتنسخ أو تتقص.') },
        { code: 'e.what()', name: t('The message', 'الرسالة'), says: t('The text that was given to it at the `throw`.', 'الكلام اللي اتكتب وقت الـ `throw`.') },
      ],
    },
    {
      id: 'deep',
      kind: 'predict',
      title: t('Through several floors', 'من كذا دور'),
      body: t('`c` throws. `b` knows nothing about it. What is printed?', '`c` بترمي. و`b` متعرفش حاجة. هيتطبع إيه؟'),
      code: program(cpp`void c() { throw std::runtime_error("fire"); }
void b() {
  std::cout << "1";
  c();
  std::cout << "2";
}`, cpp`try {
  b();
  std::cout << "3";
} catch (const std::runtime_error& e) {
  std::cout << "4";
}
std::cout << "5";`, 'stdexcept'),
      options: [
        { screen: '1245', why: t('`b` has no `catch`, so it is left as well, right where it stands.', '`b` معندهاش `catch`، فبنخرج منها هي كمان، من مكانها.') },
        { screen: '145', why: t('The exception goes up through `b` until somebody catches it.', 'الـ exception بيطلع من خلال `b` لحد ما حد يمسكه.') },
        { screen: '14', why: t('After a `catch` the program goes on.', 'بعد الـ `catch` البرنامج بيكمّل.') },
      ],
      answer: 1,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('No dividing by zero', 'ممنوع القسمة على صفر'),
      body: t('Write `divide(a, b)`: if `b` is 0 it throws `std::invalid_argument("b is 0")`. In `main` catch it and print the message. Expected: `3.5` and then `b is 0`.', 'اكتب `divide(a, b)`: لو `b` بصفر ترمي `std::invalid_argument("b is 0")`. وفي `main` امسكها واطبع الرسالة. المتوقع: `3.5` وبعدها `b is 0`.'),
      start: program(cpp`double divide(double a, double b) {
  return a / b;
}`, cpp`std::cout << divide(7, 2) << "\n";
std::cout << divide(1, 0) << "\n";`, 'stdexcept'),
      solution: program(cpp`double divide(double a, double b) {
  if (b == 0) throw std::invalid_argument("b is 0");
  return a / b;
}`, cpp`try {
  std::cout << divide(7, 2) << "\n";
  std::cout << divide(1, 0) << "\n";
} catch (const std::invalid_argument& e) {
  std::cout << e.what() << "\n";
}`, 'stdexcept'),
      hints: [t('In `divide`: `if (b == 0) throw std::invalid_argument("b is 0");`', 'في `divide`: ‏`if (b == 0) throw std::invalid_argument("b is 0");`'), t('In `main` put both lines into `try { … }` and add `catch (const std::invalid_argument& e) { … }`.', 'في `main` حط السطرين جوه `try { … }` وبعدها `catch (const std::invalid_argument& e) { … }`.')],
      check: { cases: [{ output: '3.5\nb is 0' }], calls: [{ code: 'try { divide(0, 5); std::cout << "ok "; divide(0, 0); std::cout << "bad"; } catch (const std::invalid_argument& e) { std::cout << e.what(); }', prints: 'ok b is 0' }] },
      done: t('Whoever calls `divide` can no longer overlook the problem.', 'اللي بينادي `divide` مابقاش يقدر يتجاهل المشكلة.'),
    },
    {
      id: 'family',
      kind: 'watch',
      title: t('One big family', 'عيلة واحدة كبيرة'),
      body: t('The library throws too. All its exceptions inherit from `std::exception`, so one `catch` can take them all.', 'المكتبة كمان بترمي. وكل الـ exceptions بتاعتها وارثة من `std::exception`، فـ `catch` واحدة تقدر تمسكهم كلهم.'),
      code: program(cpp`void test(int which) {
  std::vector<int> v{1, 2};
  try {
    if (which == 1) std::cout << v.at(9);
    if (which == 2) std::cout << std::stoi("abc");
    if (which == 3) std::cout << std::stoi("99999999999");
    std::cout << "fine\n";
  } catch (const std::out_of_range&) {
    std::cout << "out of range\n";
  } catch (const std::exception& e) {
    std::cout << "something else: " << e.what() << "\n";
  }
}`, cpp`for (int i = 0; i < 4; i++) test(i);`, 'stdexcept', 'string', 'vector'),
      after: t('The `catch`es are tried from top to bottom, and the first one that fits wins. So the **special** ones first, the general `std::exception` last. `v[9]` by the way throws nothing, it is simply undefined behaviour.', 'الـ `catch` بيتجربوا من فوق لتحت، وأول واحدة مناسبة تكسب. يبقى **المخصوصة** الأول، و`std::exception` العامة في الآخر. وعلى فكرة `v[9]` مابترميش حاجة، دي undefined behaviour وخلاص.'),
    },
    {
      id: 'ask',
      kind: 'code',
      mode: 'build',
      title: t('Ask until it fits', 'اسأل لحد ما يظبط'),
      body: t('Write `readAge(text)`: turns it into a number with `std::stoi` (which throws by itself), and throws `std::out_of_range("not between 0 and 130")` if it does not fit. `main` keeps reading lines until one works, and prints `not a number` or the message. See the example.', 'اكتب `readAge(text)`: بتحوّله لرقم بـ `std::stoi` (وهي بترمي لوحدها)، وترمي `std::out_of_range("not between 0 and 130")` لو مش مناسب. و`main` بتفضل تقرا سطور لحد ما واحد ينفع، وتطبع `not a number` أو الرسالة. بص على المثال.'),
      start: program(cpp`int readAge(const std::string& text) {
  return std::stoi(text);
}`, cpp`std::string line;
while (std::getline(std::cin, line)) {
  std::cout << "age: " << readAge(line);
  break;
}`, 'stdexcept', 'string'),
      solution: program(cpp`int readAge(const std::string& text) {
  int age = std::stoi(text);
  if (age < 0 || age > 130) throw std::out_of_range("not between 0 and 130");
  return age;
}`, cpp`std::string line;
while (std::getline(std::cin, line)) {
  try {
    int age = readAge(line);
    std::cout << "age: " << age;
    break;
  } catch (const std::invalid_argument&) {
    std::cout << "not a number\n";
  } catch (const std::out_of_range& e) {
    std::cout << e.what() << "\n";
  }
}`, 'stdexcept', 'string'),
      input: 'hello\n200\n17',
      hints: [t('First `int age = readAge(line);`, and print only afterwards. In `std::cout << "age: " << readAge(line)` the `age: ` would already be on the screen when it throws.', 'الأول `int age = readAge(line);` وبعدها اطبع. لو كتبت `std::cout << "age: " << readAge(line)` كلمة `age: ` هتبقى اتطبعت خلاص لما ترمي.'), t('The `try` belongs **inside** the loop, so the loop goes on after a `catch`.', 'الـ `try` مكانها **جوه** الـ loop، عشان الـ loop تكمّل بعد الـ `catch`.'), t('`std::stoi("hello")` throws `std::invalid_argument`.', '`std::stoi("hello")` بترمي `std::invalid_argument`.'), t('The `break` stands directly after the print: it is only reached when nothing was thrown.', 'الـ `break` بعد الطباعة على طول: مش هنوصلها غير لو مفيش حاجة اترمت.')],
      check: { cases: [{ input: 'hello\n200\n17', output: 'not a number\nnot between 0 and 130\nage: 17' }, { input: '-1\n0', output: 'not between 0 and 130\nage: 0' }], calls: [{ code: 'std::cout << readAge("130"); try { readAge("131"); } catch (const std::out_of_range&) { std::cout << "x"; }', prints: '130x' }] },
      done: t('Programs that survive nonsense: this is the most important use of exceptions.', 'برامج بتستحمل الكلام الفاضي: ده أهم استخدام للـ exceptions.'),
    },
    {
      id: 'again',
      kind: 'watch',
      title: t('Take note and pass it on', 'سجّل وابعتها لفوق'),
      body: t('Sometimes you want to do something but cannot solve the problem. A bare `throw;` sends **the same** exception on its way again. And `catch (...)` takes everything, whatever it is.', 'أوقات بتبقى عايز تعمل حاجة بس مش قادر تحل المشكلة. ‏`throw;` لوحدها بتبعت **نفس** الـ exception تاني لفوق. و`catch (...)` بتمسك أي حاجة أيًا كانت.'),
      code: program(cpp`void save() {
  try {
    throw std::runtime_error("disk full");
  } catch (const std::exception& e) {
    std::cout << "log: " << e.what() << "\n";
    throw;
  }
}`, cpp`try {
  save();
} catch (...) {
  std::cout << "main: could not save";
}`, 'stdexcept'),
      after: t('Write `throw;` and not `throw e;`: the second makes a copy and cuts off whatever belongs to the more special type.', 'اكتب `throw;` مش `throw e;`: التانية بتعمل نسخة وبتقص أي حاجة تخص النوع الأخص.'),
    },
    {
      id: 'when',
      kind: 'idea',
      title: t('When not to throw', 'امتى ماترميش'),
      body: p(
        [
          'Exceptions are for the **exceptional**: the file is gone, the network is down, somebody broke the rules of your function.',
          '- "This word is not in the dictionary" is a **normal** answer → `bool`, `-1`, or better `std::optional` (lesson 4).\n- A bug of your own → `assert` from chapter 6.\n- And an empty `catch (...) {}` is like taking the battery out of the smoke detector.',
        ],
        [
          'الـ exceptions للحاجات **الاستثنائية**: الملف راح، النت فاصل، حد كسر قواعد الدالة بتاعتك.',
          '- "الكلمة دي مش في القاموس" دي إجابة **عادية** ← `bool` أو `-1`، والأحسن `std::optional` (الدرس الرابع).\n- غلطة منك إنت في الكود ← `assert` من فصل 6.\n- و`catch (...) {}` فاضية زي إنك تشيل بطارية جرس الحريق.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`throw` leaves everything until a `catch` fits.', '`throw` بتسيب كل حاجة لحد `catch` مناسبة.'),
        t('Catch by `const` reference: `catch (const std::exception& e)`.', 'امسك بـ `const` reference: ‏`catch (const std::exception& e)`.'),
        t('Special ones first, general ones last.', 'المخصوص الأول، والعام في الآخر.'),
        t('Catch only where you can really do something about it.', 'امسك بس في المكان اللي تقدر تتصرف فيه بجد.'),
      ],
      next: t('Next: exceptions of your own, with extra information.', 'اللي جاي: exceptions بتاعتك إنت، ومعاها معلومات زيادة.'),
    },
  ],
};
