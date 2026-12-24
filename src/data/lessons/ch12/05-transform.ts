import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

export const transformData: Lesson = {
  id: 'c12-transform',
  title: t('One conveyor belt after another', 'خط إنتاج ورا خط إنتاج'),
  shortTitle: 'transform, accumulate & friends',
  goal: t('Turn whole containers into new ones, or into one single value.', 'حوّل container كاملة لواحدة جديدة، أو لقيمة واحدة.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Map and reduce', 'حوّل ولخّص'),
      body: p(
        [
          'Two jobs come up in every program that works with data:',
          '- **Transform**: make something new from **every** item. Prices → prices with tax. Names → capital letters. 5 in, 5 out.\n- **Accumulate**: squeeze **all** items into **one** value. The sum, the longest, a whole sentence. 5 in, 1 out.',
          'Big systems that work on millions of files are built out of just these two steps. They call it "map" and "reduce".',
        ],
        [
          'فيه شغلانتين بيتكرروا في أي برنامج بيتعامل مع بيانات:',
          '- **Transform**: اعمل حاجة جديدة من **كل** عنصر. أسعار ← أسعار بالضريبة. أسماء ← capital. خمسة داخلين، وخمسة خارجين.\n- **Accumulate**: اعصر **كل** العناصر في قيمة **واحدة**. المجموع، أطول واحد، جملة كاملة. خمسة داخلين، وواحد خارج.',
          'والأنظمة الكبيرة اللي بتشتغل على ملايين الملفات مبنية من الخطوتين دول بس. هناك اسمهم "map" و"reduce".',
        ],
      ),
    },
    {
      id: 'transform',
      kind: 'watch',
      title: t('transform: each becomes new', 'transform: كل واحد يتحوّل'),
      body: t('From where, to where, **where does the result go**, and what happens to each one.', 'من فين، لحد فين، **النتيجة تروح فين**، وإيه اللي يحصل لكل واحد.'),
      code: mainWith('algorithm', 'vector')`std::vector<double> prices{100, 40, 5};
std::vector<double> withTax(prices.size());

std::transform(prices.begin(), prices.end(), withTax.begin(),
               [](double p) { return p * 1.14; });

for (double p : withTax) std::cout << p << " ";`,
      after: t('`withTax` got its size **before**, because `transform` writes into boxes that must already exist. It never makes room by itself!', '`withTax` خدت حجمها **قبلها**، لأن `transform` بتكتب في صناديق لازم تكون موجودة أصلًا. هي عمرها ما بتوسّع المكان بنفسها!'),
    },
    {
      id: 'back',
      kind: 'watch',
      title: t('Let it grow: back_inserter', 'خليها تكبر: back_inserter'),
      body: t('`std::back_inserter(v)` looks like a place to write to, but really does a `push_back` each time. So `v` may start out empty.', '`std::back_inserter(v)` شكله مكان بتكتب فيه، بس هو في الحقيقة بيعمل `push_back` كل مرة. فـ `v` ممكن تبدأ فاضية.'),
      code: mainWith('algorithm', 'iterator', 'string', 'vector')`std::vector<std::string> names{"Mona", "Ali", "Youssef"};
std::vector<std::size_t> lengths;

std::transform(names.begin(), names.end(), std::back_inserter(lengths),
               [](const std::string& s) { return s.size(); });

for (std::size_t n : lengths) std::cout << n << " ";`,
      after: t('Texts went in, numbers came out. The new type may be a completely different one.', 'دخلت نصوص وطلعت أرقام. النوع الجديد ممكن يبقى حاجة تانية خالص.'),
    },
    {
      id: 'place',
      kind: 'predict',
      title: t('Onto itself', 'فوق نفسها'),
      body: t('Here the target is the same text it reads from. Allowed?', 'هنا بيكتب في نفس النص اللي بيقرا منه. ينفع؟'),
      code: mainWith('algorithm', 'cctype', 'string')`std::string s = "wow";
std::transform(s.begin(), s.end(), s.begin(),
               [](unsigned char c) { return static_cast<char>(std::toupper(c)); });
std::cout << s;`,
      options: [
        { screen: 'WOW', why: t('Reading and writing the same box is fine. That is the usual way to change a text to capitals.', 'يقرا ويكتب في نفس الصندوق عادي. ودي الطريقة المعتادة إنك تحوّل نص لـ capital.') },
        { screen: 'wowWOW', why: t('Nothing is added. The boxes are overwritten.', 'مفيش حاجة بتتزود. الصناديق بيتكتب فوقها.') },
        { screen: 'wow', why: t('The result goes back into `s` itself.', 'النتيجة راجعة لـ `s` نفسها.') },
      ],
      answer: 0,
    },
    {
      id: 'accumulate',
      kind: 'watch',
      title: t('accumulate: all into one', 'accumulate: كله في واحد'),
      body: t('It lives in `<numeric>`. The third argument is the **starting value**. A lambda says how to put the next item on top of what you have so far.', 'مكانها `<numeric>`. الحاجة التالتة هي **قيمة البداية**. والـ lambda بتقول إزاي تحط العنصر الجاي فوق اللي اتجمّع لحد دلوقتي.'),
      code: mainWith('numeric', 'vector')`std::vector<int> v{2, 3, 4};

int sum = std::accumulate(v.begin(), v.end(), 0);
int product = std::accumulate(v.begin(), v.end(), 1,
                              [](int soFar, int x) { return soFar * x; });

std::cout << sum << " " << product;`,
      after: t('Without a lambda it adds. For a product you start with `1`; with `0` everything would stay 0.', 'من غير lambda بتجمع. ولو عايز حاصل ضرب ابدأ بـ `1`، لأن مع `0` كله هيفضل صفر.'),
    },
    {
      id: 'trap',
      kind: 'predict',
      title: t('The famous trap', 'الفخ المشهور'),
      body: t('0.5 + 0.5 + 0.5. Look closely at the starting value.', '0.5 + 0.5 + 0.5. ركّز في قيمة البداية.'),
      code: mainWith('numeric', 'vector')`std::vector<double> v{0.5, 0.5, 0.5};
std::cout << std::accumulate(v.begin(), v.end(), 0);`,
      options: [
        { screen: '1.5', why: t('That would need `0.0`.', 'ده محتاج `0.0`.') },
        { screen: '0', why: t('The start is an `int`, so the total is an `int` all the way: 0 + 0.5 → 0, again and again. Write `0.0`.', 'البداية `int`، فالمجموع `int` طول السكة: 0 + 0.5 ← 0، وهكذا. اكتب `0.0`.') },
        { screen: '1', why: t('It is cut after **every** step, not only at the end.', 'بيتقص بعد **كل** خطوة، مش في الآخر بس.') },
      ],
      answer: 1,
    },
    {
      id: 'join',
      kind: 'code',
      mode: 'write',
      title: t('Join the words', 'اربط الكلمات'),
      body: t('Write `join(words, separator)` with `std::accumulate`: words with the separator **between** them. Expected: `cats-dogs-birds`.', 'اكتب `join(words, separator)` بـ `std::accumulate`: الكلمات و**بينهم** الفاصل. المتوقع: `cats-dogs-birds`.'),
      start: program(cpp`std::string join(const std::vector<std::string>& words, const std::string& separator) {
  return "";
}`, cpp`std::cout << join({"cats", "dogs", "birds"}, "-");`, 'numeric', 'string', 'vector'),
      solution: program(cpp`std::string join(const std::vector<std::string>& words, const std::string& separator) {
  return std::accumulate(words.begin(), words.end(), std::string{},
                         [&](const std::string& soFar, const std::string& w) {
                           return soFar.empty() ? w : soFar + separator + w;
                         });
}`, cpp`std::cout << join({"cats", "dogs", "birds"}, "-");`, 'numeric', 'string', 'vector'),
      hints: [t('Start with an empty text: `std::string{}`.', 'ابدأ بنص فاضي: `std::string{}`.'), t('The first word gets no separator: `soFar.empty() ? w : soFar + separator + w`.', 'أول كلمة من غير فاصل: `soFar.empty() ? w : soFar + separator + w`.')],
      check: { cases: [{ output: 'cats-dogs-birds' }], calls: [{ code: 'std::cout << "[" << join({}, ",") << join({"a"}, ",") << "]" << join({"a", "b"}, ", ");', prints: '[a]a, b' }], uses: [{ code: 'accumulate', say: t('Use `std::accumulate`.', 'استخدم `std::accumulate`.') }] },
      done: t('Why `std::string{}` and not `""`? Because `""` is a `const char*`, and the total would have that type. The same trap as with `0`.', 'ليه `std::string{}` مش `""`؟ لأن `""` نوعها `const char*`، والمجموع كان هياخد نفس النوع. نفس الفخ بتاع الـ `0`.'),
    },
    {
      id: 'friends',
      kind: 'watch',
      title: t('And their friends', 'وأصحابهم'),
      body: t('Four small helpers that save you a loop.', 'أربع مساعدين صغيرين بيوفّروا عليك loop.'),
      code: mainWith('algorithm', 'iterator', 'numeric', 'vector')`std::vector<int> days(5);
std::iota(days.begin(), days.end(), 1);                    // 1 2 3 4 5

std::vector<int> odd;
std::copy_if(days.begin(), days.end(), std::back_inserter(odd),
             [](int d) { return d % 2 == 1; });            // only those that fit

std::vector<int> running(5);
std::partial_sum(days.begin(), days.end(), running.begin());  // 1 3 6 10 15

std::fill(days.begin(), days.end(), 0);                    // all the same

std::cout << odd.size() << " " << running.back() << " " << days[4];`,
      after: t('`copy_if` is a filter, `partial_sum` keeps every subtotal: how much did I save by day 3?', '`copy_if` فلتر، و`partial_sum` بتحتفظ بكل مجموع في السكة: أنا حوّشت كام لحد اليوم التالت؟'),
    },
    {
      id: 'chain',
      kind: 'code',
      mode: 'build',
      title: t('Filter, transform, sum up', 'فلتر وحوّل واجمع'),
      body: t('From the orders, take only the **paid** ones, turn them into their price (`count * price`), and add them up. Write `income(orders)`. Expected: `35`.', 'من الطلبات خد **المدفوعة** بس، وحوّلها لسعرها (`count * price`)، واجمعهم. اكتب `income(orders)`. المتوقع: `35`.'),
      start: program(cpp`struct Order {
  int count;
  double price;
  bool paid;
};

double income(const std::vector<Order>& orders) {
  return 0;
}`, cpp`std::cout << income({{2, 10, true}, {1, 99, false}, {3, 5, true}});`, 'algorithm', 'iterator', 'numeric', 'vector'),
      solution: program(cpp`struct Order {
  int count;
  double price;
  bool paid;
};

double income(const std::vector<Order>& orders) {
  std::vector<Order> paid;
  std::copy_if(orders.begin(), orders.end(), std::back_inserter(paid), [](const Order& o) { return o.paid; });

  std::vector<double> prices;
  std::transform(paid.begin(), paid.end(), std::back_inserter(prices), [](const Order& o) { return o.count * o.price; });

  return std::accumulate(prices.begin(), prices.end(), 0.0);
}`, cpp`std::cout << income({{2, 10, true}, {1, 99, false}, {3, 5, true}});`, 'algorithm', 'iterator', 'numeric', 'vector'),
      hints: [t('Three stations: `copy_if`, `transform`, `accumulate`.', 'تلات محطات: `copy_if` و`transform` و`accumulate`.'), t('Or all in one `accumulate`: `soFar + (o.paid ? o.count * o.price : 0)`.', 'أو كله في `accumulate` واحدة: `soFar + (o.paid ? o.count * o.price : 0)`.')],
      check: { cases: [{ output: '35' }], calls: [{ code: 'std::cout << income({}) << " " << income({{1, 0.5, true}, {3, 0.25, true}, {9, 9, false}});', prints: '0 1.25' }] },
      done: t('In chapter 15 you will plug these stations together with `|`, without the vectors in between.', 'في فصل 15 هتوصّل المحطات دي ببعض بـ `|`، من غير الـ vectors اللي في النص.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`transform`: every item becomes something new.', '`transform`: كل عنصر بيبقى حاجة جديدة.'),
        t('Target too small? `std::back_inserter(v)`.', 'المكان مش كفاية؟ `std::back_inserter(v)`.'),
        t('`accumulate`: many become one. The start decides the type: `0.0`, not `0`.', '`accumulate`: الكتير بيبقى واحد. والبداية بتحدد النوع: `0.0` مش `0`.'),
        t('`copy_if` filters, `iota` counts up, `fill` fills.', '`copy_if` بتفلتر، و`iota` بتعد، و`fill` بتملا.'),
      ],
      next: t('Next: throwing things out without breaking anything.', 'اللي جاي: ترمي حاجات من غير ما تكسر حاجة.'),
    },
  ],
};
