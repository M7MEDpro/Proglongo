import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

export const lambdaCaptures: Lesson = {
  id: 'c12-capture',
  title: t('What the lambda takes along', 'الـ lambda بتاخد معاها إيه'),
  shortTitle: 'Lambda captures',
  goal: t('Let a lambda use variables from outside, as a copy or for real.', 'خلي الـ lambda تستخدم متغيرات من بره، كنسخة أو بنفسها.'),
  xp: 55,
  steps: [
    {
      id: 'wall',
      kind: 'predict',
      title: t('A wall around it', 'حواليها حيطة'),
      body: t('`limit` is right there, one line above. Can the lambda see it?', '`limit` موجودة أهي، السطر اللي فوق. الـ lambda شايفاها؟'),
      code: mainWith()`int limit = 10;
auto small = [](int x) { return x < limit; };
std::cout << small(3);`,
      options: [
        { screen: '1', why: t('It looks like it should work, but `[]` means: I take nothing along.', 'باين إنها هتشتغل، بس `[]` معناها: أنا مش واخدة معايا حاجة.') },
        { label: t('It does not compile', 'مش هيتعمله compile'), why: t('A lambda sees nothing of the variables around it, until you name them in `[ ]`.', 'الـ lambda مش شايفة أي متغير حواليها، غير لما تكتبه في الـ `[ ]`.') },
        { screen: '0', why: t('3 is smaller than 10, but we do not even get that far.', '3 أصغر من 10، بس إحنا أصلًا مش هنوصل لهنا.') },
      ],
      answer: 1,
    },
    {
      id: 'ways',
      kind: 'idea',
      title: t('Photo or phone call', 'صورة ولا مكالمة'),
      body: p(
        [
          'Between the `[ ]` you say what the lambda takes along. There are two ways:',
          '- `[limit]` takes a **copy**. Like a photo: it shows how `limit` looked **when the lambda was made**. Later changes do not reach it.\n- `[&limit]` takes a **reference**. Like a phone call: it always reaches the real `limit`, and can change it.',
          'It is the same choice as with parameters: `int x` or `int& x`.',
        ],
        [
          'بين الـ `[ ]` بتقول الـ lambda هتاخد معاها إيه. وفيه طريقتين:',
          '- `[limit]` بتاخد **نسخة**. زي الصورة: بتوريك `limit` كان شكلها إيه **لحظة ما الـ lambda اتعملت**. أي تغيير بعد كده مش بيوصلها.\n- `[&limit]` بتاخد **reference**. زي المكالمة: دايمًا بتوصل لـ `limit` الحقيقية، وتقدر تغيّرها.',
          'هو نفس الاختيار بتاع الـ parameters: ‏`int x` ولا `int& x`.',
        ],
      ),
    },
    {
      id: 'both',
      kind: 'watch',
      title: t('Both side by side', 'الاتنين جنب بعض'),
      body: t('The price changes after both lambdas were made. Which one notices?', 'السعر اتغيّر بعد ما الاتنين اتعملوا. مين فيهم اللي هياخد باله؟'),
      code: mainWith()`int price = 10;

auto photo = [price] { return price; };
auto call = [&price] { return price; };

price = 99;

std::cout << photo() << " " << call();`,
      after: t('Look into memory: `photo` has its own `price` inside, `call` only points to the real one.', 'بص في الذاكرة: `photo` جواها `price` بتاعتها هي، و`call` بس بتشاور على الحقيقية.'),
    },
    {
      id: 'collect',
      kind: 'code',
      mode: 'fix',
      title: t('Collect the total', 'اجمع الإجمالي'),
      body: t('`std::for_each` calls the lambda for every number. This one should add everything up, but it does not even compile: a copy may not be changed. Fix the capture. Expected: `60`.', '`std::for_each` بتنادي الـ lambda مع كل رقم. دي المفروض تجمع كله، بس مش بيتعملها compile أصلًا: النسخة ماينفعش تتغير. صلّح الـ capture. المتوقع: `60`.'),
      start: mainWith('algorithm', 'vector')`std::vector<int> v{10, 20, 30};
int total = 0;

std::for_each(v.begin(), v.end(), [total](int x) { total += x; });

std::cout << total;`,
      solution: mainWith('algorithm', 'vector')`std::vector<int> v{10, 20, 30};
int total = 0;

std::for_each(v.begin(), v.end(), [&total](int x) { total += x; });

std::cout << total;`,
      hints: [t('It must reach the real `total`.', 'لازم توصل لـ `total` الحقيقية.'), t('One character is missing: `[&total]`.', 'ناقص حرف واحد: `[&total]`.')],
      check: { cases: [{ output: '60' }], uses: [{ code: ['[&total]', '[&]'], say: t('Capture `total` by reference.', 'خد `total` بالـ reference.') }] },
      done: t('Changing something outside needs `&`. That way everybody who reads your code sees it at once.', 'عشان تغيّر حاجة بره لازم `&`. وكده أي حد يقرا الكود هياخد باله على طول.'),
    },
    {
      id: 'short',
      kind: 'anatomy',
      stacked: true,
      title: t('All the ways to write it', 'كل الأشكال'),
      body: t('You will meet all of these in real code.', 'هتقابلهم كلهم في الكود الحقيقي.'),
      parts: [
        { code: '[a, &b]', name: t('One by one', 'واحد واحد'), says: t('`a` as a copy, `b` for real. The clearest way.', '`a` نسخة، و`b` بنفسها. أوضح طريقة.') },
        { code: '[&]', name: t('All by reference', 'كله بالـ reference'), says: t('Whatever the body uses. Very comfortable for a lambda that is used right here and then gone.', 'أي حاجة الجسم بيستخدمها. مريحة جدًا لـ lambda هتستخدمها هنا وتخلص.') },
        { code: '[=]', name: t('All as copies', 'كله نسخ'), says: t('Whatever the body uses, copied.', 'أي حاجة الجسم بيستخدمها، بس نسخة.') },
        { code: '[n = 5]', name: t('Something new', 'حاجة جديدة'), says: t('A variable of its own, created here. Also the way to move something in: `[p = std::move(p)]`.', 'متغير بتاعها هي، اتعمل هنا. ودي برضه طريقة إنك تنقلها حاجة: `[p = std::move(p)]`.') },
        { code: '[this]', name: t('The object', 'الـ object'), says: t('Inside a member function: lets it use the members of the object.', 'جوه member function: بتخليها تستخدم أعضاء الـ object.') },
      ],
    },
    {
      id: 'mutable',
      kind: 'watch',
      title: t('A counter with a memory', 'عدّاد فاكر'),
      body: t('Copies inside a lambda are `const`. With `mutable` it may change **its own** copy, and remembers it until the next call.', 'النسخ اللي جوه الـ lambda ‏`const`. مع `mutable` تقدر تغيّر النسخة **بتاعتها هي**، وبتفضل فاكراها للنداء اللي بعده.'),
      code: mainWith()`auto ticket = [n = 100]() mutable { return n++; };

std::cout << ticket() << " ";
std::cout << ticket() << " ";
std::cout << ticket();`,
      after: t('Behind the scenes a lambda is a small object: the captures are its members, and calling it runs its `operator()`. You could write that class yourself.', 'في الكواليس الـ lambda هي object صغير: الـ captures أعضاؤه، ولما تناديها بتشتغل `operator()`. وممكن تكتب الـ class دي بنفسك.'),
    },
    {
      id: 'object',
      kind: 'code',
      mode: 'build',
      title: t('Be the compiler', 'خليك إنت الـ compiler'),
      body: t('Write the class that `[limit](int x) { return x > limit; }` turns into: `Above`, with a constructor that takes the limit, and an `operator()`. Expected: `0 1`.', 'اكتب الـ class اللي `[limit](int x) { return x > limit; }` بتتحوّل لها: اسمها `Above`، وليها constructor بياخد الـ limit، و`operator()`. المتوقع: `0 1`.'),
      start: program(cpp`class Above {
 public:

 private:
  int limit;
};`, cpp`Above above(18);
std::cout << above(18) << " " << above(21);`),
      solution: program(cpp`class Above {
 public:
  explicit Above(int limit) : limit(limit) {}
  bool operator()(int x) const { return x > limit; }

 private:
  int limit;
};`, cpp`Above above(18);
std::cout << above(18) << " " << above(21);`),
      hints: [t('The constructor: `explicit Above(int limit) : limit(limit) {}`', 'الـ constructor: ‏`explicit Above(int limit) : limit(limit) {}`'), t('The first `()` belongs to the name, the second holds the parameters: `bool operator()(int x) const`.', 'أول `()` جزء من الاسم، والتانية فيها الـ parameters: ‏`bool operator()(int x) const`.')],
      check: { cases: [{ output: '0 1' }], calls: [{ code: 'const Above a(-5); std::cout << a(-6) << a(-5) << a(0);', prints: '001' }] },
      done: t('That is all the magic there is. An object you can call is named a function object, or functor.', 'هو ده كل السحر. والـ object اللي ينفع تناديه اسمه function object أو functor.'),
    },
    {
      id: 'danger',
      kind: 'idea',
      title: t('The number you have dialled…', 'الرقم الذي طلبته…'),
      body: p(
        [
          'A reference is a phone call. What if nobody lives there any more?',
          '`makeAdder` returns a lambda that holds a reference to `n`. But `n` dies at the end of `makeAdder`. Calling the lambda afterwards is a **dangling reference**: undefined behaviour.',
          'The rule: used right here → `[&]` is fine. Returned, stored or kept for later → take **copies**.',
        ],
        [
          'الـ reference مكالمة. طب لو مابقاش فيه حد ساكن هناك؟',
          'لو `makeAdder` رجّعت lambda ماسكة reference لـ `n`، و`n` بتموت في آخر `makeAdder`، فلما تنادي الـ lambda بعدها ده **dangling reference**: undefined behaviour.',
          'القاعدة: هتستخدمها هنا وخلاص ← `[&]` تمام. هترجّعها أو تخزنها لبعدين ← خد **نسخ**.',
        ],
      ),
      code: program(cpp`auto makeAdder(int n) {
  return [n](int x) { return x + n; };   // [&n] would be a disaster
}`, cpp`auto addFive = makeAdder(5);
auto addTen = makeAdder(10);
std::cout << addFive(1) << " " << addTen(1);`),
      after: t('With `[n]` every lambda carries its own number. A function that builds functions.', 'بـ `[n]` كل lambda شايلة رقمها معاها. دالة بتصنع دوال.'),
    },
    {
      id: 'maker',
      kind: 'code',
      mode: 'write',
      title: t('A function factory', 'مصنع دوال'),
      body: t('Write `between(low, high)`: it returns a lambda that says whether a number lies between the two, ends included. Expected: `1 0 1`.', 'اكتب `between(low, high)`: بترجّع lambda بتقول الرقم بين الاتنين ولا لأ، والأطراف محسوبة. المتوقع: `1 0 1`.'),
      start: program(cpp`auto between(int low, int high) {
  return [](int x) { return false; };
}`, cpp`auto teen = between(13, 19);
std::cout << teen(13) << " " << teen(20) << " " << between(0, 0)(0);`),
      solution: program(cpp`auto between(int low, int high) {
  return [low, high](int x) { return x >= low && x <= high; };
}`, cpp`auto teen = between(13, 19);
std::cout << teen(13) << " " << teen(20) << " " << between(0, 0)(0);`),
      hints: [t('The lambda outlives the function, so copies: `[low, high]`.', 'الـ lambda هتعيش أكتر من الدالة، فنسخ: `[low, high]`.')],
      check: { cases: [{ output: '1 0 1' }], calls: [{ code: 'auto a = between(1, 3); auto b = between(-9, -7); std::cout << a(0) << a(1) << a(3) << a(4) << b(-8) << b(1);', prints: '011010' }] },
      done: t('`teen` can now be handed to `count_if`, `find_if` and everybody else. That is what comes next.', '`teen` دلوقتي تقدر تتسلّم لـ `count_if` و`find_if` وغيرهم. وده اللي جاي.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`[x]` is a copy from the moment the lambda was made.', '`[x]` نسخة من لحظة ما الـ lambda اتعملت.'),
        t('`[&x]` is the real `x`. Needed to change it.', '`[&x]` هي `x` الحقيقية. ولازمة لو هتغيّرها.'),
        t('Used here: `[&]`. Kept for later: copies.', 'هتستخدمها هنا: `[&]`. هتفضل لبعدين: نسخ.'),
        t('A lambda is an object with an `operator()`.', 'الـ lambda هي object ليه `operator()`.'),
      ],
      next: t('Next: sorting by your own rule.', 'اللي جاي: ترتيب بقاعدتك إنت.'),
    },
  ],
};
