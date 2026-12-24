import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const chooseContainer: Lesson = {
  id: 'c11-choose',
  title: t('The right home for your data', 'البيت المناسب لبياناتك'),
  shortTitle: 'Which container do I choose?',
  goal: t('Pick the container by asking two or three questions.', 'اختار الـ container بسؤالين تلاتة.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('When in doubt: vector', 'لو محتار: vector'),
      body: p(
        [
          'There are about fifteen containers. In real programs `std::vector` does most of the work, then `unordered_map` and `map`. So start with a vector, and ask yourself what you do **most often**:',
          '- Look things up by a key? → `unordered_map`, or `map` if it should be sorted.\n- Only "is it there?" → `unordered_set` or `set`.\n- Always the first, the last, the most important? → `queue`, `stack`, `priority_queue`.\n- Put in and take out at **both** ends? → `deque`.\n- A fixed number that never changes? → `std::array`.',
        ],
        [
          'فيه حوالي 15 container. وفي البرامج الحقيقية `std::vector` شايل معظم الشغل، وبعده `unordered_map` و`map`. فابدأ بـ vector، واسأل نفسك إنت بتعمل إيه **أكتر حاجة**:',
          '- بتدوّر بمفتاح؟ ← `unordered_map`، أو `map` لو عايزها مترتبة.\n- بس "موجود؟" ← `unordered_set` أو `set`.\n- دايمًا الأول أو الأخير أو الأهم؟ ← `queue` أو `stack` أو `priority_queue`.\n- بتدخّل وتطلّع من **الناحيتين**؟ ← `deque`.\n- عدد ثابت عمره ما يتغير؟ ← `std::array`.',
        ],
      ),
    },
    {
      id: 'deque',
      kind: 'watch',
      title: t('deque: open at both ends', 'deque: مفتوحة من الناحيتين'),
      body: t('Say it "deck". Like a vector with `[ ]`, but also fast at the front.', 'بتتنطق "دِك". زي الـ vector ومعاها `[ ]`، بس سريعة من قدام كمان.'),
      code: program('', cpp`std::deque<std::string> songs{"two", "three"};
songs.push_front("one");
songs.push_back("four");
songs.pop_front();
std::cout << songs.front() << " " << songs[1] << " " << songs.size();`, 'deque', 'string'),
      after: t('A `queue` and a `stack` keep their things in a deque, by the way.', 'وعلى فكرة الـ `queue` والـ `stack` بيخزّنوا حاجتهم في deque.'),
    },
    {
      id: 'list',
      kind: 'watch',
      title: t('list: a treasure hunt', 'list: لعبة البحث عن الكنز'),
      body: t('In an `std::list` every item only knows where the next and the previous one are. Inserting in the middle moves nobody, but there is no `[ ]`.', 'في `std::list` كل عنصر عارف بس اللي بعده واللي قبله فين. الإضافة في النص مابتحركش حد، بس مفيش `[ ]`.'),
      code: program('', cpp`std::list<int> l{1, 2, 4};
auto four = std::find(l.begin(), l.end(), 4);
l.insert(four, 3);
l.push_front(0);
std::cout << *four << ": ";
for (int x : l) std::cout << x << " ";`, 'algorithm', 'list'),
      after: t('`four` stayed valid, although so much was inserted. That is the real strength of a list. For everything else a vector is faster, since its items lie next to each other.', '`four` فضلت سليمة مع كل الإضافات دي. ودي قوة الـ list بجد. وفي أي حاجة تانية الـ vector أسرع، لأن عناصره جنب بعض.'),
    },
    {
      id: 'costs',
      kind: 'anatomy',
      stacked: true,
      title: t('What costs what', 'إيه بيكلّف إيه'),
      body: t('The table to come back to.', 'الجدول اللي هترجعله.'),
      parts: [
        { code: 'vector          [i] O(1)   end O(1)   middle O(n)   search O(n)', name: t('One row', 'صف واحد'), says: t('Adding: iterators may become invalid.', 'مع الإضافة: الـ iterators ممكن تبوظ.') },
        { code: 'deque           [i] O(1)   both ends O(1)   middle O(n)', name: t('Rows of rows', 'صفوف ورا بعض'), says: t('A bit slower than a vector for walking through.', 'أبطأ شوية من الـ vector في اللف.') },
        { code: 'list            no [i]   insert at an iterator O(1)', name: t('A chain', 'سلسلة'), says: t('Iterators stay valid.', 'الـ iterators بتفضل سليمة.') },
        { code: 'map, set        everything O(log n)', name: t('A sorted tree', 'شجرة مترتبة'), says: t('Also "the next bigger one": `lower_bound`.', 'وكمان "اللي بعده في الكبر": `lower_bound`.') },
        { code: 'unordered_…     everything O(1) on average', name: t('Drawers', 'أدراج'), says: t('No order, needs a hash for your own types.', 'من غير ترتيب، وأنواعك إنت محتاجة hash.') },
      ],
    },
    {
      id: 'quiz1',
      kind: 'predict',
      title: t('The leaderboard', 'لوحة المتصدرين'),
      body: t('Players by score, always sorted, several with the same score. What do we get with a `map`?', 'لاعبين بالسكور، دايمًا مترتبين، وفيه اللي ليهم نفس السكور. إيه اللي هيتطبع لو استخدمنا `map`؟'),
      code: program('', cpp`std::map<int, std::string> board;
board[90] = "Mona";
board[70] = "Ali";
board[90] = "Nour";
for (const auto& [score, name] : board) std::cout << name << " ";`, 'map', 'string'),
      options: [
        { screen: 'Ali Mona Nour ', why: t('A map has every key only once.', 'الـ map فيها كل مفتاح مرة واحدة بس.') },
        { screen: 'Ali Nour ', why: t('Nour overwrote Mona. For equal scores you need `std::multimap<int, std::string>`, or a sorted vector of pairs.', 'نور كتبت فوق منى. لو السكور ممكن يتكرر محتاج `std::multimap<int, std::string>`، أو vector مترتب من pairs.') },
        { screen: 'Mona Ali ', why: t('Assigning replaces the old value, and the smaller key comes first.', 'الـ assignment بيبدّل القيمة القديمة، والمفتاح الأصغر بييجي الأول.') },
      ],
      answer: 1,
    },
    {
      id: 'swap',
      kind: 'code',
      mode: 'fix',
      title: t('The wrong container', 'الـ container الغلط'),
      body: t('This cache looks for every name in a vector of pairs. Rebuild it with an `std::unordered_map<std::string, int>`: `set(name, value)` overwrites, `get(name)` returns the value or `0`. Expected: `2 0`.', 'الـ cache دي بتدوّر على كل اسم في vector من pairs. ابنيها من تاني بـ `std::unordered_map<std::string, int>`: ‏`set(name, value)` بتكتب فوق القديم، و`get(name)` بترجّع القيمة أو `0`. المتوقع: `2 0`.'),
      start: program(cpp`class Cache {
 public:
  void set(const std::string& name, int value) {
    items.push_back({name, value});
  }
  int get(const std::string& name) const {
    for (const auto& [key, value] : items) {
      if (key == name) return value;
    }
    return 0;
  }

 private:
  std::vector<std::pair<std::string, int>> items;
};`, cpp`Cache c;
c.set("a", 1);
c.set("a", 2);
std::cout << c.get("a") << " " << c.get("b");`, 'string', 'unordered_map', 'utility', 'vector'),
      solution: program(cpp`class Cache {
 public:
  void set(const std::string& name, int value) {
    items[name] = value;
  }
  int get(const std::string& name) const {
    auto it = items.find(name);
    return it == items.end() ? 0 : it->second;
  }

 private:
  std::unordered_map<std::string, int> items;
};`, cpp`Cache c;
c.set("a", 1);
c.set("a", 2);
std::cout << c.get("a") << " " << c.get("b");`, 'string', 'unordered_map', 'utility', 'vector'),
      hints: [t('`items[name] = value;` overwrites by itself.', '`items[name] = value;` بتكتب فوق القديم لوحدها.'), t('`get` is `const`, so use `find`.', '`get` عليها `const`، فاستخدم `find`.')],
      check: { cases: [{ output: '2 0' }], calls: [{ code: 'Cache c; for (int i = 0; i < 50; i++) c.set(std::to_string(i % 7), i); const Cache& d = c; std::cout << d.get("0") << d.get("6") << d.get("7");', prints: '49480' }], uses: [{ code: 'unordered_map', say: t('Use an `std::unordered_map`.', 'استخدم `std::unordered_map`.') }] },
      done: t('The class outside stayed the same, only the inside changed. That is what `private` is for.', 'الـ class من بره زي ما هي، والجوه بس اللي اتغير. وده لزمة الـ `private`.'),
    },
    {
      id: 'closest',
      kind: 'code',
      mode: 'write',
      title: t('The next bus', 'الأتوبيس الجاي'),
      body: t('Only a sorted container can do this: `s.lower_bound(x)` gives the first item that is **not smaller** than `x`, or `end()`. Write `nextBus(times, now)`, with `-1` if none is coming any more. Expected: `40 40 -1`.', 'ده بس اللي مترتب يعرف يعمله: `s.lower_bound(x)` بتدي أول عنصر **مش أصغر** من `x`، أو `end()`. اكتب `nextBus(times, now)`، و`-1` لو مفيش أتوبيسات تاني. المتوقع: `40 40 -1`.'),
      start: program(cpp`int nextBus(const std::set<int>& times, int now) {
  return 0;
}`, cpp`std::set<int> times{10, 40, 55};
std::cout << nextBus(times, 11) << " " << nextBus(times, 40) << " " << nextBus(times, 56);`, 'set'),
      solution: program(cpp`int nextBus(const std::set<int>& times, int now) {
  auto it = times.lower_bound(now);
  if (it == times.end()) return -1;
  return *it;
}`, cpp`std::set<int> times{10, 40, 55};
std::cout << nextBus(times, 11) << " " << nextBus(times, 40) << " " << nextBus(times, 56);`, 'set'),
      hints: [t('`auto it = times.lower_bound(now);`', '`auto it = times.lower_bound(now);`'), t('Do not forget to compare with `end()`.', 'ماتنساش تقارن بـ `end()`.')],
      check: { cases: [{ output: '40 40 -1' }], calls: [{ code: 'std::cout << nextBus({}, 1) << nextBus({5, 1, 3}, 2) << nextBus({7}, 0);', prints: '-137' }] },
      done: t('`O(log n)`, even with every bus in the country. An `unordered_set` could not help you here.', '`O(log n)`، حتى مع كل أتوبيسات البلد. والـ `unordered_set` ماكانتش هتنفعك هنا.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Start with `vector` and only change with a reason.', 'ابدأ بـ `vector` وماتغيّرش غير بسبب.'),
        t('By key: `unordered_map`, sorted: `map`.', 'بمفتاح: `unordered_map`، ومترتب: `map`.'),
        t('Both ends: `deque`. Stable iterators in the middle: `list`.', 'الناحيتين: `deque`. و‏iterators ثابتة في النص: `list`.'),
        t('Hide the container inside a class, then you can swap it later.', 'خبّي الـ container جوه class، وكده تقدر تبدّله بعدين.'),
      ],
      next: t('Next: a program that reads a whole text and knows its favourite words.', 'اللي جاي: برنامج بيقرا نص كامل ويعرف كلماته المفضلة.'),
    },
  ],
};
