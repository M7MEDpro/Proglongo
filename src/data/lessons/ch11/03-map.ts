import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const maps: Lesson = {
  id: 'c11-map',
  title: t('Look things up by name', 'دوّر بالاسم'),
  shortTitle: 'map',
  goal: t('Store values under a key and find them without a loop.', 'خزّن قيم تحت مفتاح، ولاقيها من غير loop.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A phone book', 'دليل تليفونات'),
      body: p(
        [
          'In a vector you find things by **number**: `v[3]`. In a phone book you look up a **name**. That is a `std::map<Key, Value>` from `<map>`: every key leads to one value.',
          '`std::map<std::string, int> age;` then reads like English: `age["Mona"] = 16;`. Every key exists only once, and the map keeps the keys **sorted** all the time.',
        ],
        [
          'في الـ vector بتوصل للحاجة بـ **رقم**: `v[3]`. وفي دليل التليفونات بتدوّر بـ **اسم**. ودي الـ `std::map<Key, Value>` من `<map>`: كل مفتاح بيوصّل لقيمة.',
          '`std::map<std::string, int> age;` وبعدها الكلام يتقري لوحده: `age["Mona"] = 16;`. كل مفتاح موجود مرة واحدة بس، والـ map مخلّية المفاتيح **مترتبة** طول الوقت.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Put in, read, change', 'حط واقرا وغيّر'),
      body: t('Watch where `Ali` ends up, although he comes last.', 'اتفرج `Ali` بيقف فين، مع إنه جه آخر واحد.'),
      code: program('', cpp`std::map<std::string, int> age;
age["Mona"] = 16;
age["Nour"] = 20;
age["Ali"] = 18;
age["Mona"] = 17;
std::cout << age["Mona"] << " " << age.size() << "\n";
for (const auto& [name, years] : age) {
  std::cout << name << ": " << years << "\n";
}`, 'map', 'string'),
      after: t('Every item is a `std::pair` of key and value. With the names in `[ ]` you never have to write `first` and `second`.', 'كل عنصر هو `std::pair` من مفتاح وقيمة. ومع الأسماء اللي بين `[ ]` مش هتكتب `first` و`second` أبدًا.'),
    },
    {
      id: 'trap',
      kind: 'predict',
      title: t('Just asking', 'أنا بس بسأل'),
      body: t('We only ask for the age of somebody who is not there.', 'إحنا بس بنسأل على سن حد مش موجود.'),
      code: program('', cpp`std::map<std::string, int> age{{"Ali", 18}};
if (age["Zain"] == 0) std::cout << "unknown ";
std::cout << age.size();`, 'map', 'string'),
      options: [
        { screen: 'unknown 1', why: t('It sounds harmless, but `[ ]` does more than read.', 'شكلها بريئة، بس `[ ]` بتعمل أكتر من القراية.') },
        { screen: 'unknown 2', why: t('`[ ]` **creates** the key if it is missing, with the value 0. Now Zain is in the phone book, aged 0. The most famous trap of `map`.', '`[ ]` **بتعمل** المفتاح لو مش موجود، بقيمة 0. ودلوقتي زين بقى في الدليل وعنده 0 سنة. أشهر فخ في الـ `map`.') },
        { label: t('It stops with an error', 'بيقف بـ error'), why: t('That is what `age.at("Zain")` would do.', 'دي اللي `age.at("Zain")` كانت هتعملها.') },
      ],
      answer: 1,
    },
    {
      id: 'ways',
      kind: 'anatomy',
      stacked: true,
      title: t('Four ways to ask', '4 طرق للسؤال'),
      body: t('Which one fits depends on what "missing" means to you.', 'الأنسب بيعتمد على "مش موجود" معناها إيه عندك.'),
      parts: [
        { code: 'age["Mona"]', name: t('Read or create', 'اقرا أو اعمل'), says: t('For writing and counting. Does not work on a `const` map, because it could change it.', 'للكتابة والعد. ومش بتشتغل على `const` map، لأنها ممكن تغيّرها.') },
        { code: 'age.at("Mona")', name: t('It must be there', 'لازم يكون موجود'), says: t('Throws `std::out_of_range` if it is missing. Works with `const`.', 'بترمي `std::out_of_range` لو مش موجود. وشغالة مع `const`.') },
        { code: 'age.contains("Mona")', name: t('Yes or no', 'آه ولا لأ'), says: t('Since C++20. In older code: `age.count("Mona")`, which gives 0 or 1.', 'من أول ‎C++20‎. وفي الكود الأقدم: `age.count("Mona")` وبترجّع 0 أو 1.') },
        { code: 'auto it = age.find("Mona");', name: t('Ask and get, in one go', 'اسأل وخد في خطوة'), says: t('An iterator, or `age.end()`. Then `it->second` is the value. It searches only once.', 'بترجّع iterator أو `age.end()`. وبعدها `it->second` هي القيمة. وبتدوّر مرة واحدة بس.') },
      ],
    },
    {
      id: 'price',
      kind: 'code',
      mode: 'write',
      title: t('What does it cost?', 'بكام ده؟'),
      body: t('Write `cost(prices, name)`: the price, or `-1` if the shop does not have it. The map is `const`. Expected: `15 -1`.', 'اكتب `cost(prices, name)`: السعر، أو `-1` لو مش موجود في المحل. والـ map عليها `const`. المتوقع: `15 -1`.'),
      start: program(cpp`int cost(const std::map<std::string, int>& prices, const std::string& name) {
  return 0;
}`, cpp`std::map<std::string, int> shop{{"tea", 5}, {"cake", 15}};
std::cout << cost(shop, "cake") << " " << cost(shop, "car");`, 'map', 'string'),
      solution: program(cpp`int cost(const std::map<std::string, int>& prices, const std::string& name) {
  auto it = prices.find(name);
  if (it == prices.end()) return -1;
  return it->second;
}`, cpp`std::map<std::string, int> shop{{"tea", 5}, {"cake", 15}};
std::cout << cost(shop, "cake") << " " << cost(shop, "car");`, 'map', 'string'),
      hints: [t('`auto it = prices.find(name);`', '`auto it = prices.find(name);`'), t('Compare with `prices.end()`. The value is `it->second`.', 'قارن بـ `prices.end()`. والقيمة هي `it->second`.')],
      check: { cases: [{ output: '15 -1' }], calls: [{ code: 'std::map<std::string, int> m{{"a", 0}}; std::cout << cost(m, "a") << cost(m, "b") << m.size() << cost({}, "a");', prints: '0-11-1' }] },
      done: t('`prices[name]` would not even compile here. The `const` protects you from the trap.', '`prices[name]` ماكانتش هتـ compile هنا أصلًا. الـ `const` حماك من الفخ.'),
    },
    {
      id: 'counting',
      kind: 'code',
      mode: 'write',
      title: t('Count the votes', 'عدّ الأصوات'),
      body: t('Here creating with 0 is exactly what we want. Read words until the input ends and count how often each one comes. Print them as `name: count`.', 'هنا فكرة إنها بتعمل المفتاح بـ 0 هي بالظبط اللي عايزينها. اقرا كلمات لحد ما الـ input يخلص، وعد كل واحدة جت كام مرة. واطبعهم `name: count`.'),
      start: program('', cpp`std::map<std::string, int> votes;
std::string name;

`, 'map', 'string'),
      solution: program('', cpp`std::map<std::string, int> votes;
std::string name;
while (std::cin >> name) {
  votes[name]++;
}
for (const auto& [who, count] : votes) {
  std::cout << who << ": " << count << "\n";
}`, 'map', 'string'),
      input: 'mona ali mona nour mona ali\n',
      hints: [t('`while (std::cin >> name)`', '`while (std::cin >> name)`'), t('One line is enough: `votes[name]++;`', 'سطر واحد كفاية: `votes[name]++;`')],
      check: { cases: [{ input: 'mona ali mona nour mona ali\n', output: 'ali: 2\nmona: 3\nnour: 1' }, { input: 'x\n', output: 'x: 1' }] },
      done: t('`votes[name]++` is the most useful line with a map. Remember it, you will need it in the project.', '`votes[name]++` هي أكتر سطر مفيد مع الـ map. افتكرها، هتحتاجها في المشروع.'),
    },
    {
      id: 'change',
      kind: 'idea',
      title: t('Insert, erase, and values of any kind', 'إضافة ومسح وقيم من أي نوع'),
      body: p(
        [
          '`m.insert({key, value})` adds only if the key is **new**, and does not touch an old value. `m.erase(key)` removes it and tells you how many went (0 or 1).',
          'The value may be anything, even a vector: `std::map<std::string, std::vector<int>>`. `grades["Ali"].push_back(90);` creates the empty vector by itself on the first time. For the **key** there is one condition: it needs a `<`, because the map sorts.',
        ],
        [
          '`m.insert({key, value})` بتضيف بس لو المفتاح **جديد**، ومش بتلمس القيمة القديمة. و`m.erase(key)` بتشيله وتقولك مشي كام (0 أو 1).',
          'القيمة ممكن تبقى أي حاجة، حتى vector: ‏`std::map<std::string, std::vector<int>>`. و`grades["Ali"].push_back(90);` بتعمل الـ vector الفاضي لوحدها أول مرة. أما **المفتاح** فليه شرط: لازم يعرف `<`، لأن الـ map بترتّب.',
        ],
      ),
      code: program('', cpp`std::map<std::string, std::vector<int>> grades;
grades["Ali"].push_back(90);
grades["Ali"].push_back(70);
grades["Mona"].push_back(100);
grades.insert({"Mona", {1, 2, 3}});
std::cout << grades["Ali"].size() << grades["Mona"].size() << "\n";
std::cout << grades.erase("Ali") << grades.erase("Zain") << grades.size();`, 'map', 'string', 'vector'),
    },
    {
      id: 'key',
      kind: 'predict',
      title: t('Change the key?', 'تغيّر المفتاح؟'),
      body: t('Walking through with `auto&`, so the originals.', 'ماشيين بـ `auto&`، يعني على الأصل.'),
      code: program('', cpp`std::map<int, int> m{{1, 10}, {2, 20}};
for (auto& [key, value] : m) {
  value += key;
  key = 0;
}
std::cout << m[1];`, 'map'),
      options: [
        { screen: '11', why: t('`value += key` alone would work.', '`value += key` لوحدها كانت هتشتغل.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('Keys are `const`. If you could change them, the order would be broken. Want another key? Erase the old one and insert the new one.', 'المفاتيح `const`. لو ينفع تتغير كان الترتيب باظ. عايز مفتاح تاني؟ امسح القديم وضيف الجديد.') },
        { screen: '0', why: t('This never gets to run.', 'ده مش بيوصل للتشغيل أصلًا.') },
      ],
      answer: 1,
    },
    {
      id: 'unordered',
      kind: 'idea',
      title: t('The faster sister: unordered_map', 'الأخت الأسرع: unordered_map'),
      body: p(
        [
          '`std::unordered_map` is used in just the same way. Inside it computes a number from the key, a **hash**, and jumps straight to the right drawer. No searching, however big it gets.',
          'The price: the order is a mess, and may differ from one compiler to the next. So: need it sorted? `map`. Only looking things up, and lots of it? `unordered_map`.',
        ],
        [
          '`std::unordered_map` بتتستخدم بنفس الطريقة بالظبط. من جوه بتحسب رقم من المفتاح اسمه **hash**، وتنط على الدرج الصح على طول. من غير تدوير، مهما كبرت.',
          'والتمن: الترتيب سايح، وممكن يختلف من compiler لتاني. فـ: محتاجها مترتبة؟ `map`. بتدوّر بس وكتير؟ `unordered_map`.',
        ],
      ),
      code: program('', cpp`std::unordered_map<std::string, int> stock{{"pen", 3}, {"book", 7}};
stock["pen"]--;
if (auto it = stock.find("book"); it != stock.end()) {
  std::cout << it->second << " " << stock.at("pen") << " " << stock.contains("cup");
}`, 'string', 'unordered_map'),
      after: t('And notice the `if` with two parts: first create `it`, then check it. `it` lives only inside the `if`.', 'وخد بالك من الـ `if` اللي ليها جزئين: الأول تعمل `it`، وبعدها تتأكد. و`it` عايشة جوه الـ `if` بس.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`m[key] = value;` and `m[key]++;` for writing and counting.', '`m[key] = value;` و`m[key]++;` للكتابة والعد.'),
        t('`[ ]` creates what is missing; `find`, `at` and `contains` do not.', '`[ ]` بتعمل الناقص، و`find` و`at` و`contains` لأ.'),
        t('`for (const auto& [key, value] : m)` walks in sorted order.', '`for (const auto& [key, value] : m)` بتمشي بالترتيب.'),
        t('`unordered_map`: faster, but without any order.', '`unordered_map`: أسرع، بس من غير ترتيب.'),
      ],
      next: t('Next: when only "is it there?" matters.', 'اللي جاي: لما المهم بس "موجود ولا لأ؟".'),
    },
  ],
};
