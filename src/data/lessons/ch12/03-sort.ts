import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

const PLAYER = cpp`struct Player {
  std::string name;
  int score;
};`;
const TEAM = cpp`std::vector<Player> team{{"Omar", 70}, {"Ali", 90}, {"Mona", 90}, {"Sara", 55}};`;
const SHOW = cpp`for (const Player& p : team) std::cout << p.name << " ";`;

export const sortRules: Lesson = {
  id: 'c12-sort',
  title: t('Sorted, but by my rules', 'مترتب، بس على مزاجي'),
  shortTitle: 'Sorting with your own rule',
  goal: t('Tell `std::sort` with a lambda who comes first.', 'قول لـ `std::sort` بـ lambda مين ييجي الأول.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Who is first?', 'مين الأول؟'),
      body: p(
        [
          '`std::sort(v.begin(), v.end())` sorts from small to large. But what is "small" among players? The score? The name? Only you know.',
          'So `std::sort` takes a third argument: a function that gets **two** items and answers one question: **"Must `a` stand before `b`?"** Yes means `true`. That is all it needs. The rest of the sorting it does by itself.',
        ],
        [
          '`std::sort(v.begin(), v.end())` بترتّب من الصغير للكبير. بس إيه "الصغير" في اللاعبين؟ السكور؟ الاسم؟ محدش يعرف غيرك.',
          'عشان كده `std::sort` بتاخد حاجة تالتة: دالة بتاخد **اتنين** وتجاوب على سؤال واحد: **"هل لازم `a` تقف قبل `b`؟"** أيوه يعني `true`. ده كل اللي محتاجاه، وباقي الترتيب عليها.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('The best first', 'الأحسن الأول'),
      body: t('Step through it, and watch what `std::sort` asks the lambda.', 'امشي خطوة خطوة، وشوف `std::sort` بتسأل الـ lambda عن إيه.'),
      code: program(PLAYER, cpp`std::vector<Player> team{{"Omar", 70}, {"Ali", 90}, {"Sara", 55}};

std::sort(team.begin(), team.end(), [](const Player& a, const Player& b) {
  return a.score > b.score;
});

for (const Player& p : team) std::cout << p.name << " " << p.score << "\n";`, 'algorithm', 'string', 'vector'),
      after: t('Read `a.score > b.score` as a sentence: "`a` comes first **if** its score is larger." `const Player&` so that nothing is copied for every question.', 'اقرا `a.score > b.score` كجملة: "‏`a` تيجي الأول **لو** سكورها أكبر". و`const Player&` عشان مفيش حاجة تتنسخ مع كل سؤال.'),
    },
    {
      id: 'read',
      kind: 'predict',
      title: t('Read the rule', 'اقرا القاعدة'),
      body: t('What does this rule sort by?', 'القاعدة دي بترتّب بإيه؟'),
      code: mainWith('algorithm', 'string', 'vector')`std::vector<std::string> words{"banana", "fig", "kiwi"};

std::sort(words.begin(), words.end(), [](const std::string& a, const std::string& b) {
  return a.size() < b.size();
});

for (const std::string& w : words) std::cout << w << " ";`,
      options: [
        { screen: 'banana fig kiwi ', why: t('That is the alphabet. The rule never looks at letters.', 'ده الترتيب الأبجدي. القاعدة مابتبصش على الحروف أصلًا.') },
        { screen: 'fig kiwi banana ', why: t('The shorter one comes first.', 'الأقصر ييجي الأول.') },
        { screen: 'banana kiwi fig ', why: t('That would be `>`.', 'ده لو كانت `>`.') },
      ],
      answer: 1,
    },
    {
      id: 'name',
      kind: 'code',
      mode: 'write',
      title: t('By name', 'بالاسم'),
      body: t('Sort the team by name, from A to Z. Expected: `Ali Mona Omar Sara`.', 'رتّب الفريق بالاسم من A لـ Z. المتوقع: `Ali Mona Omar Sara`.'),
      start: program(PLAYER, `${TEAM}

// sort here

${SHOW}`, 'algorithm', 'string', 'vector'),
      solution: program(PLAYER, `${TEAM}

std::sort(team.begin(), team.end(), [](const Player& a, const Player& b) {
  return a.name < b.name;
});

${SHOW}`, 'algorithm', 'string', 'vector'),
      hints: [t('`std::sort(team.begin(), team.end(), [](const Player& a, const Player& b) { … });`', '`std::sort(team.begin(), team.end(), [](const Player& a, const Player& b) { … });`'), t('Two strings can be compared with `<`.', 'اتنين string يتقارنوا بـ `<`.')],
      check: { cases: [{ output: 'Ali Mona Omar Sara' }], uses: [{ code: 'sort', say: t('Use `std::sort`.', 'استخدم `std::sort`.') }] },
      done: t('Compare with chapter 11, where the trick with the minus was needed.', 'قارن ده بفصل 11، لما احتجنا حيلة السالب.'),
    },
    {
      id: 'tie',
      kind: 'watch',
      title: t('What about a tie?', 'طب لو اتعادلوا؟'),
      body: t('Ali and Mona both have 90. For equal scores a second rule decides: the name.', 'علي ومنى الاتنين 90. ولما السكور يتساوى، قاعدة تانية تقرر: الاسم.'),
      code: program(PLAYER, `std::vector<Player> team{{"Mona", 90}, {"Omar", 70}, {"Ali", 90}};

std::sort(team.begin(), team.end(), [](const Player& a, const Player& b) {
  if (a.score != b.score) return a.score > b.score;
  return a.name < b.name;
});

${SHOW}`, 'algorithm', 'string', 'vector'),
      after: t('First ask whether they **differ**. Only when they do not, go on to the next rule. You can chain as many as you like.', 'الأول اسأل هما **مختلفين**؟ ولو لأ، كمّل للقاعدة اللي بعدها. وتقدر تعمل كده قد ما تحب.'),
    },
    {
      id: 'greater',
      kind: 'watch',
      title: t('Ready-made rules', 'قواعد جاهزة'),
      body: t('For "large to small" there is a finished rule in `<functional>`. And `std::stable_sort` keeps equal items in the order they had.', 'لـ "من الكبير للصغير" فيه قاعدة جاهزة في `<functional>`. و`std::stable_sort` بتسيب المتساويين بترتيبهم الأصلي.'),
      code: mainWith('algorithm', 'functional', 'string', 'vector')`std::vector<int> v{3, 9, 5};
std::sort(v.begin(), v.end(), std::greater<>());
for (int x : v) std::cout << x << " ";

std::vector<std::string> w{"dd", "a", "cc", "b"};
std::stable_sort(w.begin(), w.end(), [](const auto& a, const auto& b) { return a.size() < b.size(); });
for (const auto& x : w) std::cout << x << " ";`,
      after: t('`a` stays before `b`, and `dd` before `cc`, exactly as they came in. Plain `std::sort` promises nothing about that. Also new: `const auto&` as a parameter saves you the long type.', '`a` فضلت قبل `b`، و`dd` قبل `cc`، زي ما دخلوا. `std::sort` العادية مابتوعدش بده. وحاجة جديدة كمان: `const auto&` كـ parameter بتوفّر عليك كتابة النوع الطويل.'),
    },
    {
      id: 'strict',
      kind: 'idea',
      title: t('Never answer "yes" for equals', 'المتساويين عمرهم ما ياخدوا "أيوه"'),
      body: p(
        [
          'It is tempting to write `<=` or `>=`. **Do not.** If `a` and `b` are equal, `a <= b` says "`a` first" and `b <= a` says "`b` first". Both at once is impossible, and `std::sort` relies on that not happening. In the worst case it runs past the end of the vector and crashes.',
          'So always `<` or `>`. In books this is called a **strict weak ordering**.',
        ],
        [
          'مغرية إنك تكتب `<=` أو `>=`. **بلاش.** لو `a` و`b` متساويين، `a <= b` بتقول "‏`a` الأول" و`b <= a` بتقول "‏`b` الأول". والاتنين مع بعض مستحيل، و`std::sort` معتمدة إن ده مايحصلش. وفي أسوأ الأحوال هتعدّي آخر الـ vector والبرنامج يقع.',
          'فدايمًا `<` أو `>`. وفي الكتب ده اسمه **strict weak ordering**.',
        ],
      ),
    },
    {
      id: 'medals',
      kind: 'code',
      mode: 'write',
      title: t('The medal table', 'جدول الميداليات'),
      body: t('Write the rule `better(a, b)` for the Olympic table: more gold first; the same gold → more silver; the same again → the name from A to Z. Expected: `Egypt Kenya Chad Peru`.', 'اكتب قاعدة `better(a, b)` لجدول الأولمبياد: الدهب الأكتر الأول، ولو نفس الدهب ← الفضة الأكتر، ولو نفسها ← الاسم من A لـ Z. المتوقع: `Egypt Kenya Chad Peru`.'),
      start: program(cpp`struct Country {
  std::string name;
  int gold;
  int silver;
};

bool better(const Country& a, const Country& b) {
  return a.gold > b.gold;
}`, cpp`std::vector<Country> table{{"Peru", 1, 2}, {"Kenya", 3, 1}, {"Chad", 1, 2}, {"Egypt", 3, 4}};
std::sort(table.begin(), table.end(), better);
for (const Country& c : table) std::cout << c.name << " ";`, 'algorithm', 'string', 'vector'),
      solution: program(cpp`struct Country {
  std::string name;
  int gold;
  int silver;
};

bool better(const Country& a, const Country& b) {
  if (a.gold != b.gold) return a.gold > b.gold;
  if (a.silver != b.silver) return a.silver > b.silver;
  return a.name < b.name;
}`, cpp`std::vector<Country> table{{"Peru", 1, 2}, {"Kenya", 3, 1}, {"Chad", 1, 2}, {"Egypt", 3, 4}};
std::sort(table.begin(), table.end(), better);
for (const Country& c : table) std::cout << c.name << " ";`, 'algorithm', 'string', 'vector'),
      hints: [t('Two `if`s with `!=`, then the last rule.', 'اتنين `if` بـ `!=`، وبعدهم آخر قاعدة.'), t('`if (a.silver != b.silver) return a.silver > b.silver;`', '`if (a.silver != b.silver) return a.silver > b.silver;`')],
      check: { cases: [{ output: 'Egypt Kenya Chad Peru' }], calls: [{ code: 'Country a{"A", 1, 1}, b{"B", 1, 1}, c{"C", 0, 9}, d{"D", 1, 2}; std::cout << better(a, b) << better(b, a) << better(a, a) << better(c, a) << better(d, a) << better(a, c);', prints: '100011' }] },
      done: t('An ordinary function works just as well as a lambda. Take one with a name when you need the rule in several places.', 'الدالة العادية بتنفع زي الـ lambda بالظبط. خد واحدة باسم لما تحتاج القاعدة في كذا مكان.'),
    },
    {
      id: 'top',
      kind: 'code',
      mode: 'write',
      title: t('Closest to the target', 'الأقرب للهدف'),
      body: t('Sort the guesses by how close they are to `secret`, equal distance: the smaller number first. The lambda needs `secret` from outside! Expected: `50 48 53 30`.', 'رتّب التخمينات حسب قربها من `secret`، ولو نفس المسافة: الرقم الأصغر الأول. الـ lambda محتاجة `secret` من بره! المتوقع: `50 48 53 30`.'),
      start: program(cpp`std::vector<int> byDistance(std::vector<int> guesses, int secret) {
  return guesses;
}`, cpp`for (int g : byDistance({30, 53, 48, 50}, 50)) std::cout << g << " ";`, 'algorithm', 'cstdlib', 'vector'),
      solution: program(cpp`std::vector<int> byDistance(std::vector<int> guesses, int secret) {
  std::sort(guesses.begin(), guesses.end(), [secret](int a, int b) {
    int da = std::abs(a - secret);
    int db = std::abs(b - secret);
    if (da != db) return da < db;
    return a < b;
  });
  return guesses;
}`, cpp`for (int g : byDistance({30, 53, 48, 50}, 50)) std::cout << g << " ";`, 'algorithm', 'cstdlib', 'vector'),
      hints: [t('`[secret](int a, int b) { … }`', '`[secret](int a, int b) { … }`'), t('The distance is `std::abs(a - secret)`.', 'المسافة هي `std::abs(a - secret)`.')],
      check: { cases: [{ output: '50 48 53 30' }], calls: [{ code: 'for (int g : byDistance({12, 8, 10, 0}, 10)) std::cout << g << ","; std::cout << byDistance({}, 1).size();', prints: '10,8,12,0,0' }] },
      done: t('Capture plus sort: with that you can put anything into any order.', 'capture مع sort: كده تقدر ترتّب أي حاجة بأي شكل.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('The rule answers: must `a` stand before `b`?', 'القاعدة بتجاوب: لازم `a` تقف قبل `b`؟'),
        t('Several rules: `if (a.x != b.x) return …;` one after the other.', 'كذا قاعدة: `if (a.x != b.x) return …;` ورا بعض.'),
        t('Never `<=`: equals get `false`.', 'عمرك ما تكتب `<=`: المتساويين ياخدوا `false`.'),
        t('`std::greater<>()` for large to small, `stable_sort` keeps ties in order.', '`std::greater<>()` من الكبير للصغير، و`stable_sort` بتسيب المتعادلين بترتيبهم.'),
      ],
      next: t('Next: finding and counting without writing a loop.', 'اللي جاي: تدوّر وتعد من غير ما تكتب loop.'),
    },
  ],
};
