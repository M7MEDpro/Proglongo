import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

export const removeItems: Lesson = {
  id: 'c12-remove',
  title: t('Throwing things out properly', 'ارمي الحاجات صح'),
  shortTitle: 'Removing items the right way',
  goal: t('Remove items from any container without skipping one or crashing.', 'شيل عناصر من أي container من غير ما تفوّت حاجة ولا البرنامج يقع.'),
  xp: 55,
  steps: [
    {
      id: 'skip',
      kind: 'predict',
      title: t('A loop that looks right', 'loop شكلها صح'),
      body: t('This loop should throw out every 2. Go through it by hand, slowly.', 'الـ loop دي المفروض ترمي كل الـ 2. امشي معاها بإيدك، بالراحة.'),
      code: mainWith('vector')`std::vector<int> v{1, 2, 2, 3};

for (int i = 0; i < static_cast<int>(v.size()); i++) {
  if (v[i] == 2) v.erase(v.begin() + i);
}

for (int x : v) std::cout << x << " ";`,
      options: [
        { screen: '1 3 ', why: t('That was the plan. But after `erase` everything moves up, and then `i++` jumps over the neighbour.', 'دي كانت الخطة. بس بعد `erase` كله بيزحف لقدام، وبعدها `i++` بتنط من فوق اللي جنبه.') },
        { screen: '1 2 3 ', why: t('The second 2 slid into the hole, and `i++` skipped it.', 'الـ 2 التانية زحفت مكان الأولى، و`i++` فوّتتها.') },
        { screen: '1 2 2 3 ', why: t('The first 2 really was removed.', 'الـ 2 الأولى اتشالت فعلًا.') },
      ],
      answer: 1,
    },
    {
      id: 'erase_if',
      kind: 'watch',
      title: t('The modern answer: erase_if', 'الحل الحديث: erase_if'),
      body: t('Since C++20 one line is enough. It works for `vector`, `string`, `map`, `set`, `list` and `deque` alike, and tells you how many are gone.', 'من ‎C++20‎ سطر واحد يكفي. وبتشتغل مع `vector` و`string` و`map` و`set` و`list` و`deque`، وبتقولك كام واحد راح.'),
      code: mainWith('vector')`std::vector<int> v{1, 2, 2, 3};

auto gone = std::erase_if(v, [](int x) { return x == 2; });

std::cout << gone << " gone, left:";
for (int x : v) std::cout << " " << x;`,
      after: t('For one exact value there is the even shorter `std::erase(v, 2)`.', 'ولو قيمة محددة، فيه الأقصر كمان: `std::erase(v, 2)`.'),
    },
    {
      id: 'inbox',
      kind: 'code',
      mode: 'write',
      title: t('Clean the inbox', 'نضّف الـ inbox'),
      body: t('Remove all spam mails **and** all empty ones, and print how many you threw out. Expected: `2 1`.', 'شيل كل الإيميلات الـ spam **و**كل الفاضية، واطبع رميت كام واحد. المتوقع: `2 1`.'),
      start: program(cpp`struct Mail {
  std::string text;
  bool spam;
};`, cpp`std::vector<Mail> inbox{{"WIN $$$", true}, {"", false}, {"Lunch?", false}};

int gone = 0;

std::cout << gone << " " << inbox.size();`, 'string', 'vector'),
      solution: program(cpp`struct Mail {
  std::string text;
  bool spam;
};`, cpp`std::vector<Mail> inbox{{"WIN $$$", true}, {"", false}, {"Lunch?", false}};

auto gone = std::erase_if(inbox, [](const Mail& m) { return m.spam || m.text.empty(); });

std::cout << gone << " " << inbox.size();`, 'string', 'vector'),
      hints: [t('`auto gone = std::erase_if(inbox, …);`', '`auto gone = std::erase_if(inbox, …);`'), t('The rule: `m.spam || m.text.empty()`', 'القاعدة: `m.spam || m.text.empty()`')],
      check: { cases: [{ output: '2 1' }], uses: [{ code: ['erase_if', 'remove_if'], say: t('Use `std::erase_if`.', 'استخدم `std::erase_if`.') }] },
      done: t('The lambda says what should **go**. Mixing that up with what should stay is the most common slip here.', 'الـ lambda بتقول مين **يمشي**. وأكتر غلطة هنا إنك تكتب مين يفضل.'),
    },
    {
      id: 'old',
      kind: 'idea',
      title: t('The old way: erase-remove', 'الطريقة القديمة: erase-remove'),
      body: p(
        [
          'In older code you will see this line everywhere, and it looks strange:',
          '`v.erase(std::remove(v.begin(), v.end(), 2), v.end());`',
          '`std::remove` cannot remove anything! It only gets iterators, and with those nobody can make a vector shorter. What it does: it pushes everything that **stays** to the front and returns an iterator to the new end. Behind it lies rubbish. Then `v.erase(from, to)` cuts the rubbish off.',
        ],
        [
          'في الكود القديم هتلاقي السطر ده في كل حتة، وشكله غريب:',
          '`v.erase(std::remove(v.begin(), v.end(), 2), v.end());`',
          '`std::remove` مابتعرفش تشيل حاجة! هي معاها iterators بس، وبيهم محدش يقدر يقصّر الـ vector. اللي بتعمله: بتزق كل اللي **هيفضل** لقدام، وبترجّع iterator للنهاية الجديدة. واللي وراها زبالة. وبعدها `v.erase(from, to)` بتقص الزبالة.',
        ],
      ),
    },
    {
      id: 'half',
      kind: 'watch',
      title: t('Watch it happen in two steps', 'شوفها على خطوتين'),
      body: t('First only `remove`. Look at the memory: still 5 boxes!', 'الأول `remove` بس. بص في الذاكرة: لسه 5 صناديق!'),
      code: mainWith('algorithm', 'vector')`std::vector<int> v{7, 2, 8, 2, 9};

auto newEnd = std::remove(v.begin(), v.end(), 2);
std::cout << v.size() << " ";

v.erase(newEnd, v.end());
std::cout << v.size();`,
      after: t('With your own rule: `std::remove_if(v.begin(), v.end(), lambda)`. Forgetting the `erase` is a classic mistake; compilers even warn about it.', 'ومع قاعدتك إنت: `std::remove_if(v.begin(), v.end(), lambda)`. ونسيان الـ `erase` غلطة كلاسيكية، لدرجة إن الـ compilers بتحذّر منها.'),
    },
    {
      id: 'map',
      kind: 'watch',
      title: t('While walking through a map', 'وإنت ماشي في map'),
      body: t('Sometimes you want to do something with each item **and** perhaps throw it out. After `erase(it)` the iterator is dead, but `erase` gives you the next one.', 'أوقات بتبقى عايز تعمل حاجة بكل عنصر **و**ممكن ترميه. بعد `erase(it)` الـ iterator بيموت، بس `erase` بتديك اللي بعده.'),
      code: mainWith('map', 'string')`std::map<std::string, int> stock{{"bag", 0}, {"cap", 4}, {"pen", 0}};

for (auto it = stock.begin(); it != stock.end(); ) {
  if (it->second == 0) {
    std::cout << it->first << " sold out\n";
    it = stock.erase(it);
  } else {
    ++it;
  }
}

std::cout << stock.size() << " left";`,
      after: t('Note: no `++it` in the head of the loop. Either `erase` brings you forward, or `++it` does, never both.', 'لاحظ: مفيش `++it` في راس الـ loop. يا `erase` بتقدّمك، يا `++it`، عمرهم ما الاتنين.'),
    },
    {
      id: 'arrange',
      kind: 'arrange',
      title: t('Put the loop together', 'ركّب الـ loop'),
      body: t('Remove all sessions that have expired (0 minutes left). One line is a trap.', 'شيل كل الـ sessions اللي خلصت (فاضل 0 دقيقة). وفيه سطر فخ.'),
      pieces: ['for (auto it = left.begin(); it != left.end(); ) {', '  if (it->second == 0) it = left.erase(it);', '  else ++it;', '}'],
      extras: ['  if (it->second == 0) left.erase(it);'],
      lines: true,
      before: `#include <iostream>
#include <map>

int main() {
  std::map<int, int> left{{1, 0}, {2, 15}, {3, 0}, {4, 30}};
`,
      after: `
  for (const auto& [id, minutes] : left) std::cout << id << " ";
  return 0;
}
`,
      done: t('Without `it =` you would go on walking with a dead iterator.', 'من غير `it =` كنت هتكمّل مشي بـ iterator ميت.'),
    },
    {
      id: 'unique',
      kind: 'code',
      mode: 'write',
      title: t('No duplicates', 'من غير تكرار'),
      body: t('`std::unique` works like `remove`: it pushes the leftovers of **neighbouring** duplicates to the back. So: sort, `unique`, `erase`. Write `distinct(v)`. Expected: `1 3 7`.', '`std::unique` شغالة زي `remove`: بتزق بواقي التكرارات **اللي جنب بعض** لورا. يبقى: رتّب، وبعدها `unique`، وبعدها `erase`. اكتب `distinct(v)`. المتوقع: `1 3 7`.'),
      start: program(cpp`std::vector<int> distinct(std::vector<int> v) {
  return v;
}`, cpp`for (int x : distinct({7, 3, 7, 1, 3, 7})) std::cout << x << " ";`, 'algorithm', 'vector'),
      solution: program(cpp`std::vector<int> distinct(std::vector<int> v) {
  std::sort(v.begin(), v.end());
  v.erase(std::unique(v.begin(), v.end()), v.end());
  return v;
}`, cpp`for (int x : distinct({7, 3, 7, 1, 3, 7})) std::cout << x << " ";`, 'algorithm', 'vector'),
      hints: [t('First `std::sort(v.begin(), v.end());`', 'الأول `std::sort(v.begin(), v.end());`'), t('`v.erase(std::unique(v.begin(), v.end()), v.end());`', '`v.erase(std::unique(v.begin(), v.end()), v.end());`')],
      check: { cases: [{ output: '1 3 7' }], calls: [{ code: 'std::cout << distinct({}).size() << distinct({5, 5, 5}).size(); for (int x : distinct({2, 1})) std::cout << x;', prints: '0112' }] },
      done: t('A `std::set` could do that too, but for a lot of numbers this is usually faster.', '`std::set` كانت هتعمل كده برضه، بس مع أرقام كتير دي غالبًا أسرع.'),
    },
    {
      id: 'fast',
      kind: 'idea',
      title: t('Order does not matter? Swap and pop', 'الترتيب مش مهم؟ بدّل وارمي'),
      body: t('`erase` in the middle moves everything behind it: `O(n)`. If the order is unimportant, overwrite the item with the **last** one and throw that away: `O(1)`. Games do this with thousands of bullets, every frame.', '`erase` من النص بتحرّك كل اللي وراها: `O(n)`. لو الترتيب مش مهم، حط **الأخير** مكان العنصر وارمي الأخير: `O(1)`. الألعاب بتعمل كده مع آلاف الطلقات، كل frame.'),
      code: mainWith('vector')`std::vector<int> bullets{10, 20, 30, 40};
int hit = 1;

bullets[hit] = bullets.back();
bullets.pop_back();

for (int b : bullets) std::cout << b << " ";`,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::erase_if(c, rule)`: for nearly every container.', '`std::erase_if(c, rule)`: مع كل الـ containers تقريبًا.'),
        t('Old code: `v.erase(std::remove_if(…), v.end())`.', 'الكود القديم: `v.erase(std::remove_if(…), v.end())`.'),
        t('In a loop: `it = c.erase(it)`, otherwise `++it`.', 'جوه loop: ‏`it = c.erase(it)`، وإلا `++it`.'),
        t('`sort` + `unique` + `erase` removes duplicates.', '`sort` + `unique` + `erase` بتشيل التكرار.'),
      ],
      next: t('Next: a million items, twenty questions.', 'اللي جاي: مليون عنصر، وعشرين سؤال.'),
    },
  ],
};
