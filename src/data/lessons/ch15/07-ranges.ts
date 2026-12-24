import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const NAMES = 'namespace views = std::views;';

export const rangesLesson: Lesson = {
  id: 'c15-ranges',
  title: t('A production line', 'خط إنتاج'),
  shortTitle: 'Ranges and |',
  goal: t('Connect filter, transform and take into a pipeline, and call algorithms without begin and end.', 'وصّل filter وtransform وtake في ماسورة واحدة، ونادي الـ algorithms من غير begin وend.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Oranges on a belt', 'برتقان على سير'),
      body: p(
        [
          'In the juice factory the oranges roll along a belt. Station 1 throws out the bad ones, station 2 squeezes, station 3 stops after ten glasses.',
          '`oranges | views::filter(good) | views::transform(squeeze) | views::take(10)`',
          'You read it from left to right, just as it happens. In chapter 12 you did the same with `copy_if` and `transform`, and needed a new vector for every station.',
          'Here there is **no** vector in between. A view calculates nothing until somebody takes an item from the end of the belt.',
        ],
        [
          'في مصنع العصير البرتقان ماشي على سير. المحطة الأولى بترمي الوحش، والتانية بتعصر، والتالتة بتوقف بعد عشر كوبايات.',
          '`oranges | views::filter(good) | views::transform(squeeze) | views::take(10)`',
          'بتقراها من الشمال لليمين، زي ما بتحصل بالظبط. في فصل 12 عملت نفس الحاجة بـ `copy_if` و`transform`، وكنت محتاج vector جديدة لكل محطة.',
          'هنا **مفيش** vector في النص. الـ view مابتحسبش حاجة لحد ما حد ياخد واحدة من آخر السير.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Look when it works', 'بص بيشتغل إمتى'),
      body: t('Both stations print something. Pay attention to the order!', 'المحطتين بيطبعوا حاجة. ركّز في الترتيب!'),
      code: program(NAMES, cpp`std::vector<int> v{1, 2, 3, 4, 5, 6};

auto even = [](int x) { std::cout << "?" << x << " "; return x % 2 == 0; };
auto square = [](int x) { std::cout << "*" << x << " "; return x * x; };

auto line = v | views::filter(even) | views::transform(square) | views::take(2);
std::cout << "built\n";

for (int x : line) std::cout << "-> " << x << "\n";`, 'ranges', 'vector'),
      after: t('First `built`, and only then the work, item by item. 5 and 6 are never even looked at. This is called **lazy**.', 'الأول `built`، وبعدها بس الشغل، واحدة واحدة. و5 و6 محدش بص عليهم أصلًا. ده اسمه **lazy**.'),
    },
    {
      id: 'stations',
      kind: 'anatomy',
      stacked: true,
      title: t('The most important stations', 'أهم المحطات'),
      body: t('All of them live in `std::views` in `<ranges>`.', 'كلهم في `std::views` في `<ranges>`.'),
      parts: [
        { code: 'views::filter(f)', name: t('Sieve', 'مصفاة'), says: t('Only those for which `f` says yes.', 'اللي `f` بتقول عليهم آه بس.') },
        { code: 'views::transform(f)', name: t('Change', 'تحويل'), says: t('Passes on `f(x)` instead of `x`.', 'بيعدي `f(x)` بدل `x`.') },
        { code: 'views::take(n)', name: t('Only the first n', 'أول n بس'), says: t('Its counterpart is `drop(n)`: skip the first n.', 'وعكسها `drop(n)`: فوّت أول n.') },
        { code: 'views::take_while(f)', name: t('As long as', 'طول ما'), says: t('Stops at the first no. Counterpart: `drop_while`.', 'بتقف عند أول لأ. وعكسها `drop_while`.') },
        { code: 'views::reverse', name: t('Backwards', 'بالعكس'), says: t('Without brackets, it needs nothing.', 'من غير أقواس، مش محتاجة حاجة.') },
        { code: 'views::iota(1)', name: t('Source: 1, 2, 3, …', 'مصدر: 1، 2، 3، …'), says: t('Endless! `iota(1, 5)` stops before 5.', 'مابتخلصش! و`iota(1, 5)` بتقف قبل 5.') },
        { code: 'views::keys', name: t('Of a map', 'من map'), says: t('Only the keys. `views::values` the values.', 'المفاتيح بس. و`views::values` القيم.') },
      ],
    },
    {
      id: 'predict',
      kind: 'predict',
      title: t('Follow the belt', 'امشي مع السير'),
      body: t('An endless source, and yet it ends.', 'مصدر مابيخلصش، ومع ذلك بيخلص.'),
      code: program(NAMES, cpp`for (int x : views::iota(1) | views::filter([](int n) { return n % 3 == 0; })
                         | views::drop(1) | views::take(3)) {
  std::cout << x << " ";
}`, 'ranges'),
      options: [
        { screen: '6 9 12 ', why: t('3, 6, 9, 12, … the first one skipped, then three taken.', '3، 6، 9، 12، … فوّتنا الأولى، وخدنا تلاتة.') },
        { screen: '3 6 9 ', why: t('`drop(1)` throws the 3 away.', '`drop(1)` بترمي الـ 3.') },
        { screen: '3 ', why: t('The order matters: filter first, then count.', 'الترتيب مهم: الأول الفلتر، وبعدين العد.') },
      ],
      answer: 0,
    },
    {
      id: 'algos',
      kind: 'watch',
      title: t('Algorithms without begin and end', 'Algorithms من غير begin وend'),
      body: t('`std::ranges::sort(v)` instead of `std::sort(v.begin(), v.end())`. And with a **projection** you say what to sort by: `&Player::score`.', '`std::ranges::sort(v)` بدل `std::sort(v.begin(), v.end())`. وبالـ **projection** بتقول يترتب على إيه: `&Player::score`.'),
      code: program(cpp`struct Player {
  std::string name;
  int score;
};`, cpp`std::vector<Player> team{{"Nour", 70}, {"Ali", 95}, {"Mona", 82}};

std::ranges::sort(team, {}, &Player::name);
std::cout << team[0].name << "\n";

std::ranges::sort(team, std::greater{}, &Player::score);
for (const auto& [name, score] : team) std::cout << name << " " << score << "\n";

auto it = std::ranges::find(team, "Mona", &Player::name);
std::cout << it->score << " " << std::ranges::count_if(team, [](int s) { return s > 80; }, &Player::score);`, 'algorithm', 'functional', 'string', 'vector'),
      after: t('`{}` means: compare as usual. No more lambda `[](const Player& a, const Player& b) { … }`.', '`{}` معناها: قارن عادي. ومابقاش فيه lambda زي `[](const Player& a, const Player& b) { … }`.'),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Loud long words', 'الكلام الطويل بصوت عالي'),
      body: t('With a single pipeline: only words with more than 3 letters, the first letter in upper case, at most 3 of them, in reverse order. Print each followed by a space. Expected: `Bread Honey Milk`.', 'بماسورة واحدة: الكلام اللي أكتر من 3 حروف بس، وأول حرف كبير، و3 بالكتير، ومن الآخر للأول. واطبع كل واحدة وبعدها مسافة. المتوقع: `Bread Honey Milk`.'),
      start: program(NAMES, cpp`std::vector<std::string> words{"tea", "milk", "egg", "honey", "bread", "sugar"};
auto big = [](std::string w) { w[0] = std::toupper(w[0]); return w; };
`, 'cctype', 'ranges', 'string', 'vector'),
      solution: program(NAMES, cpp`std::vector<std::string> words{"tea", "milk", "egg", "honey", "bread", "sugar"};
auto big = [](std::string w) { w[0] = std::toupper(w[0]); return w; };

auto isLong = [](const std::string& w) { return w.size() > 3; };
std::vector<std::string> first;
for (std::string w : words | views::filter(isLong) | views::transform(big) | views::take(3)) first.push_back(w);
for (const std::string& w : first | views::reverse) std::cout << w << " ";`, 'cctype', 'ranges', 'string', 'vector'),
      hints: [t('`words | views::filter(isLong) | views::transform(big) | views::take(3)`', '`words | views::filter(isLong) | views::transform(big) | views::take(3)`'), t('Collect the three in a vector first and run through it with `| views::reverse`.', 'اجمع التلاتة في vector الأول ولف عليها بـ `| views::reverse`.')],
      check: { cases: [{ output: 'Bread Honey Milk ' }], uses: [{ code: 'views::filter', say: t('Use `views::filter`.', 'استخدم `views::filter`.') }, { code: 'views::transform', say: t('Use `views::transform`.', 'استخدم `views::transform`.') }] },
      done: t('Read your line aloud: it is almost an English sentence.', 'اقرا السطر بتاعك بصوت: تقريبًا جملة إنجليزي.'),
    },
    {
      id: 'care',
      kind: 'idea',
      title: t('A view is still a window', 'الـ view لسه شباك'),
      body: p(
        [
          'A pipeline over a variable owns nothing, exactly like `string_view`. If the vector is gone or grows, the view is worthless.',
          'If you want to keep the result, put it into a vector: `std::vector<int> out; for (int x : line) out.push_back(x);`. In C++23 there is a station for that: `| std::ranges::to<std::vector>()`.',
          'And running through it **twice** does all the work twice. For expensive work: collect once.',
        ],
        [
          'الماسورة على متغير مش مالكة حاجة، زي `string_view` بالظبط. لو الـ vector راحت أو كبرت، الـ view مالهاش لازمة.',
          'لو عايز تحتفظ بالنتيجة حطها في vector: ‏`std::vector<int> out; for (int x : line) out.push_back(x);`. وفي ‎C++23‎ فيه محطة لده: `| std::ranges::to<std::vector>()`.',
          'ولو لفيت عليها **مرتين** الشغل كله بيتعمل مرتين. لو الشغل تقيل: اجمعه مرة.',
        ],
      ),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('Ranking', 'لوحة الأوائل'),
      body: t('Write `top(scores, n)`: from a `std::map<std::string, int>` the names of the best `n` as a `std::vector<std::string>`, only those with at least 50 points, best first (nobody has the same score). Expected: `Ali Mona`.', 'اكتب `top(scores, n)`: من `std::map<std::string, int>` أسامي أحسن `n` كـ `std::vector<std::string>`، اللي معاهم 50 على الأقل بس، والأحسن الأول (مفيش اتنين زي بعض). المتوقع: `Ali Mona`.'),
      start: program(NAMES, cpp`std::map<std::string, int> scores{{"Nour", 70}, {"Ali", 95}, {"Mona", 82}, {"Zain", 20}};
for (const std::string& name : top(scores, 2)) std::cout << name << " ";`, 'algorithm', 'functional', 'map', 'ranges', 'string', 'utility', 'vector'),
      solution: program(cpp`${NAMES}

std::vector<std::string> top(const std::map<std::string, int>& scores, int n) {
  std::vector<std::pair<std::string, int>> all;
  for (const auto& entry : scores | views::filter([](const auto& e) { return e.second >= 50; })) all.push_back(entry);
  std::ranges::sort(all, std::greater{}, [](const auto& e) { return e.second; });

  std::vector<std::string> names;
  for (const auto& [name, score] : all | views::take(n)) names.push_back(name);
  return names;
}`, cpp`std::map<std::string, int> scores{{"Nour", 70}, {"Ali", 95}, {"Mona", 82}, {"Zain", 20}};
for (const std::string& name : top(scores, 2)) std::cout << name << " ";`, 'algorithm', 'functional', 'map', 'ranges', 'string', 'utility', 'vector'),
      hints: [t('Collect the filtered entries into `std::vector<std::pair<std::string, int>>`, a map cannot be sorted by value.', 'اجمع اللي عدوا الفلتر في `std::vector<std::pair<std::string, int>>`، لأن الـ map ماتترتبش بالقيمة.'), t('`std::ranges::sort(all, std::greater{}, [](const auto& e) { return e.second; });`, then `all | views::take(n)`.', '`std::ranges::sort(all, std::greater{}, [](const auto& e) { return e.second; });`، وبعدها `all | views::take(n)`.')],
      check: { cases: [{ output: 'Ali Mona ' }], calls: [{ code: 'std::map<std::string, int> m{{"a", 50}, {"b", 49}, {"c", 51}}; for (const auto& s : top(m, 10)) std::cout << s; std::cout << top({}, 3).size() << top(m, 0).size();', prints: 'ca00' }] },
      done: t('Filter, sort, take. Three verbs, three lines.', 'فلتر ورتّب وخد. تلات أفعال، تلات سطور.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`data | views::filter(f) | views::transform(g) | views::take(n)`', '`data | views::filter(f) | views::transform(g) | views::take(n)` وتقراها من الشمال لليمين'),
        t('Views are lazy: they work item by item, only when asked.', 'الـ views ‏lazy: بتشتغل واحدة واحدة، ولما حد يطلب بس.'),
        t('`std::ranges::sort(v, {}, &T::member)` sorts by one property.', '`std::ranges::sort(v, {}, &T::member)` بترتب على صفة واحدة.'),
        t('They own nothing: the source has to stay alive.', 'مش مالكين حاجة: المصدر لازم يفضل عايش.'),
      ],
      next: t('Next: six comparisons for the price of one.', 'اللي جاي: ست مقارنات بسعر واحدة.'),
    },
  ],
};
