import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const H = ['algorithm', 'cctype', 'iterator', 'map', 'set', 'string', 'utility', 'vector'];
const join = (...x: string[]) => x.join('\n\n');
const SPLIT = cpp`std::vector<std::string> split(const std::string& text) {
  std::vector<std::string> words;
  std::string word;
  for (char raw : text + " ") {
    unsigned char c = static_cast<unsigned char>(raw);
    if (std::isalnum(c)) {
      word += static_cast<char>(std::tolower(c));
    } else if (!word.empty()) {
      words.push_back(word);
      word.clear();
    }
  }
  return words;
}`;
const SPLIT_START = cpp`std::vector<std::string> split(const std::string& text) {
  std::vector<std::string> words;

  return words;
}`;
const HEAD = cpp`class SearchEngine {
 public:
  void add(const std::string& title, const std::string& text) {
    int id = static_cast<int>(titles.size());
    titles.push_back(title);
    for (const std::string& word : split(title + " " + text)) index[word][id]++;
  }`;
const HEAD_START = cpp`class SearchEngine {
 public:
  void add(const std::string& title, const std::string& text) {

  }`;
const FIND_ONE = cpp`
  std::set<int> pagesWith(const std::string& word) const {
    std::set<int> ids;
    auto it = index.find(word);
    if (it == index.end()) return ids;
    for (const auto& [id, times] : it->second) ids.insert(id);
    return ids;
  }`;
const FIND_ONE_START = cpp`
  std::set<int> pagesWith(const std::string& word) const {
    return {};
  }`;
const FIND_ALL = cpp`
  std::set<int> pagesWithAll(const std::vector<std::string>& words) const {
    if (words.empty()) return {};
    std::set<int> ids = pagesWith(words[0]);
    for (const std::string& word : words) {
      std::set<int> now = pagesWith(word);
      std::erase_if(ids, [&](int id) { return !now.contains(id); });
    }
    return ids;
  }`;
const FIND_ALL_START = cpp`
  std::set<int> pagesWithAll(const std::vector<std::string>& words) const {
    return {};
  }`;
const SEARCH = cpp`
  std::vector<std::string> search(const std::string& query) const {
    std::vector<std::string> words = split(query);
    std::vector<std::pair<int, int>> hits;
    for (int id : pagesWithAll(words)) {
      int points = 0;
      for (const std::string& word : words) points += index.at(word).at(id);
      hits.push_back({points, id});
    }
    std::sort(hits.begin(), hits.end(), [&](const auto& a, const auto& b) {
      if (a.first != b.first) return a.first > b.first;
      return titles[a.second] < titles[b.second];
    });
    std::vector<std::string> result;
    std::transform(hits.begin(), hits.end(), std::back_inserter(result),
                   [&](const auto& hit) { return titles[hit.second]; });
    return result;
  }`;
const SEARCH_START = cpp`
  std::vector<std::string> search(const std::string& query) const {
    std::vector<std::string> words = split(query);
    std::vector<std::pair<int, int>> hits;   // points, page

    std::vector<std::string> result;
    return result;
  }`;
const SUGGEST = cpp`
  std::vector<std::string> suggest(const std::string& start, int most) const {
    std::vector<std::string> words;
    for (auto it = index.lower_bound(start); it != index.end(); ++it) {
      if (!it->first.starts_with(start) || static_cast<int>(words.size()) == most) break;
      words.push_back(it->first);
    }
    return words;
  }`;
const SUGGEST_START = cpp`
  std::vector<std::string> suggest(const std::string& start, int most) const {
    return {};
  }`;
const TAIL = cpp`
 private:
  std::vector<std::string> titles;
  std::map<std::string, std::map<int, int>> index;   // word -> page -> how often
};`;
const engine = (...parts: string[]) => [...parts, TAIL].join('\n');
const PAGES = cpp`SearchEngine web;
web.add("Koshari", "Rice, lentils and pasta. The pasta goes on top.");
web.add("Pasta bake", "Pasta with cheese. Pasta, pasta!");
web.add("Rice pudding", "Rice, milk and sugar.");
`;
const M1 = cpp`for (const std::string& w : split("Hello, C++20 world!")) std::cout << "[" << w << "]";`;
const M2 = `${PAGES}
for (int id : web.pagesWith("rice")) std::cout << id << " ";
std::cout << "| " << web.pagesWith("fish").size();`;
const M3 = `${PAGES}
for (int id : web.pagesWithAll({"pasta", "rice"})) std::cout << id << " ";
std::cout << "| " << web.pagesWithAll({"rice", "fish"}).size();`;
const M4 = `${PAGES}
for (const std::string& title : web.search("PASTA")) std::cout << title << "\\n";`;
const M5 = `${PAGES}
for (const std::string& w : web.suggest("p", 5)) std::cout << w << " ";`;
const M6 = `${PAGES}
std::string line;
while (std::getline(std::cin, line)) {
  if (line.ends_with("*")) {
    line.pop_back();
    std::cout << "maybe:";
    for (const std::string& w : web.suggest(line, 3)) std::cout << " " << w;
    std::cout << "\\n";
    continue;
  }
  auto found = web.search(line);
  std::cout << found.size() << " for " << line << "\\n";
  for (const std::string& title : found) std::cout << "- " << title << "\\n";
}`;
const M6_START = `${PAGES}
std::string line;
while (std::getline(std::cin, line)) {

}`;

export const searchEngine: Lesson = {
  id: 'c12-project',
  title: t('Project: a search engine', 'مشروع: محرك بحث'),
  shortTitle: 'Project: search engine',
  goal: t('Index pages, search several words, rank the hits and suggest words.', 'افهرس صفحات، ودوّر بكذا كلمة، ورتّب النتايج، واقترح كلمات.'),
  xp: 130,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('How does Google answer so fast?', 'جوجل بيرد بالسرعة دي إزاي؟'),
      body: p(
        [
          'Certainly not by reading every page of the internet when you press Enter. It has read them **before**, and written down for every word on which pages it appears. Like the index at the back of a book. This is called an **inverted index**:',
          '`rice → page 0, page 2`\n`pasta → page 0, page 1`',
          'Then "rice pasta" is only: which pages are in **both** lists? That is what you are building now: `split`, the index, the search, the ranking and the suggestions while you type.',
        ],
        [
          'أكيد مش بإنه يقرا كل صفحات الإنترنت لما تدوس Enter. هو قراهم **قبل كده**، وكتب قدام كل كلمة هي موجودة في أنهي صفحات. زي الفهرس اللي في آخر الكتاب. وده اسمه **inverted index**:',
          '`rice → page 0, page 2`\n`pasta → page 0, page 1`',
          'وساعتها "rice pasta" تبقى بس: أنهي صفحات موجودة في القايمتين **الاتنين**؟ وده اللي هتبنيه دلوقتي: `split`، والفهرس، والبحث، والترتيب، والاقتراحات وإنت بتكتب.',
        ],
      ),
    },
    {
      id: 'split',
      kind: 'code',
      mode: 'build',
      title: t('1. Text into words', '1. النص يبقى كلمات'),
      body: t('Write `split(text)`: letters and digits (`std::isalnum`) belong to a word, everything else separates. All in lower case. Expected: `[hello][c][20][world]`.', 'اكتب `split(text)`: الحروف والأرقام (`std::isalnum`) جزء من الكلمة، وأي حاجة تانية بتفصل. وكله small. المتوقع: `[hello][c][20][world]`.'),
      start: program(SPLIT_START, M1, ...H),
      solution: program(SPLIT, M1, ...H),
      hints: [
        t('Collect the characters in a `std::string word`. At a separator: `words.push_back(word); word.clear();`, but only if it is not empty.', 'اجمع الحروف في `std::string word`. وعند الفاصل: `words.push_back(word); word.clear();`، بس لو مش فاضية.'),
        t('Do not lose the last word! Trick: go through `text + " "`.', 'ماتضيّعش آخر كلمة! الحيلة: لف على `text + " "`.'),
      ],
      check: { cases: [{ output: '[hello][c][20][world]' }], calls: [{ code: 'std::cout << split("").size() << split(" , ").size(); for (const std::string& w : split("  A-b  C")) std::cout << w << ".";', prints: '00a.b.c.' }] },
      done: t('The query goes through the same function later. That way `PASTA!` finds `pasta`.', 'وكلمة البحث هتعدي من نفس الدالة بعدين. وكده `PASTA!` تلاقي `pasta`.'),
    },
    {
      id: 'index',
      kind: 'code',
      mode: 'build',
      title: t('2. The index', '2. الفهرس'),
      body: t('`index` is a map in a map: word → page → how often. Write\n\n- `add(title, text)`: remember the title; count the words of title **and** text for this page\n- `pagesWith(word)`: the numbers of the pages\n\nExpected: `0 2 | 0`.', '`index` عبارة عن map جوه map: كلمة ← صفحة ← كام مرة. اكتب\n\n- `add(title, text)`: افتكر العنوان، وعدّ كلمات العنوان **و**النص للصفحة دي\n- `pagesWith(word)`: أرقام الصفحات\n\nالمتوقع: `0 2 | 0`.'),
      start: program(join(SPLIT, engine(HEAD_START, FIND_ONE_START)), M2, ...H),
      solution: program(join(SPLIT, engine(HEAD, FIND_ONE)), M2, ...H),
      hints: [
        t('The number of the new page is `titles.size()`, before you add the title.', 'رقم الصفحة الجديدة هو `titles.size()`، قبل ما تضيف العنوان.'),
        t('`for (const std::string& word : split(title + " " + text)) index[word][id]++;`', '`for (const std::string& word : split(title + " " + text)) index[word][id]++;`'),
        t('In `pagesWith` first `index.find(word)`, then go through `it->second`.', 'في `pagesWith` الأول `index.find(word)`، وبعدها لف على `it->second`.'),
      ],
      check: { cases: [{ output: '0 2 | 0' }], calls: [{ code: 'SearchEngine e; e.add("A", ""); e.add("", "a a b"); const SearchEngine& c = e; for (int id : c.pagesWith("a")) std::cout << id; std::cout << c.pagesWith("b").size() << c.pagesWith("").size();', prints: '0110' }] },
      done: t('`index[word][id]++`: two levels, and everything missing is created on the way.', '`index[word][id]++`: مستويين، وأي حاجة ناقصة بتتعمل في السكة.'),
    },
    {
      id: 'all',
      kind: 'code',
      mode: 'build',
      title: t('3. Several words', '3. كذا كلمة'),
      body: t('Write `pagesWithAll(words)`: only pages that contain **every** word. No words → no pages. Expected: `0 | 0`.', 'اكتب `pagesWithAll(words)`: الصفحات اللي فيها **كل** الكلمات بس. مفيش كلمات ← مفيش صفحات. المتوقع: `0 | 0`.'),
      start: program(join(SPLIT, engine(HEAD, FIND_ONE, FIND_ALL_START)), M3, ...H),
      solution: program(join(SPLIT, engine(HEAD, FIND_ONE, FIND_ALL)), M3, ...H),
      hints: [
        t('Begin with the pages of the first word. Every further word throws some out.', 'ابدأ بصفحات أول كلمة. وكل كلمة بعدها بترمي شوية.'),
        t('`std::erase_if(ids, [&](int id) { return !now.contains(id); });`', '`std::erase_if(ids, [&](int id) { return !now.contains(id); });`'),
      ],
      check: { cases: [{ output: '0 | 0' }], calls: [{ code: 'SearchEngine e; e.add("a b", ""); e.add("b c", ""); e.add("a b c", ""); for (int id : e.pagesWithAll({"b", "c"})) std::cout << id; std::cout << e.pagesWithAll({"b"}).size() << e.pagesWithAll({}).size() << e.pagesWithAll({"a", "x"}).size();', prints: '12300' }] },
      done: t('An intersection of sets. The library also has `std::set_intersection` for it.', 'ده تقاطع مجموعات. والمكتبة عندها كمان `std::set_intersection` ليه.'),
    },
    {
      id: 'rank',
      kind: 'code',
      mode: 'build',
      title: t('4. The best first', '4. الأحسن الأول'),
      body: t('Write `search(query)`: the **titles** of all hits. The points of a page: how often all the words of the query appear in it together. Most points first, equal ones by title. Expected: `Pasta bake`, `Koshari`.', 'اكتب `search(query)`: **عناوين** كل النتايج. ونقط الصفحة: كلمات البحث كلها ظهرت فيها كام مرة مع بعض. الأكتر نقط الأول، والمتساويين بالعنوان. المتوقع: `Pasta bake` و`Koshari`.'),
      start: program(join(SPLIT, engine(HEAD, FIND_ONE, FIND_ALL, SEARCH_START)), M4, ...H),
      solution: program(join(SPLIT, engine(HEAD, FIND_ONE, FIND_ALL, SEARCH)), M4, ...H),
      hints: [
        t('For each `id` in `pagesWithAll(words)`: add up `index.at(word).at(id)`, then `hits.push_back({points, id})`.', 'لكل `id` في `pagesWithAll(words)`: اجمع `index.at(word).at(id)`، وبعدها `hits.push_back({points, id})`.'),
        t('Sort with a lambda: `first` descending, then `titles[a.second] < titles[b.second]`. It needs `[&]` to get at `titles`.', 'رتّب بـ lambda: ‏`first` تنازلي، وبعدها `titles[a.second] < titles[b.second]`. ومحتاجة `[&]` عشان توصل لـ `titles`.'),
        t('At the end turn the hits into titles, with `std::transform` or a loop.', 'وفي الآخر حوّل النتايج لعناوين، بـ `std::transform` أو loop.'),
      ],
      check: { cases: [{ output: 'Pasta bake\nKoshari' }], calls: [{ code: 'SearchEngine e; e.add("z", "x"); e.add("b", "x y"); e.add("a", "y x"); e.add("c", "x x y"); for (const std::string& s : e.search("x y")) std::cout << s; std::cout << "|"; for (const std::string& s : e.search("X")) std::cout << s; std::cout << e.search("").size();', prints: 'cab|cabz0' }] },
      done: t('Real engines also count how rare a word is, and how many other pages link to it. But this is the heart of it.', 'محركات البحث الحقيقية بتحسب كمان الكلمة نادرة قد إيه، وكام صفحة بتشاور على الصفحة دي. بس هو ده القلب.'),
    },
    {
      id: 'think',
      kind: 'predict',
      title: t('Finding a beginning', 'تلاقي بداية كلمة'),
      body: t('The map is sorted by word. Where does `lower_bound("pa")` land?', 'الـ map مترتبة بالكلمة. ‏`lower_bound("pa")` هتقف فين؟'),
      code: program('', cpp`std::map<std::string, int> index{{"milk", 1}, {"onion", 1}, {"pasta", 4}, {"pudding", 1}, {"rice", 3}};
auto it = index.lower_bound("pa");
std::cout << it->first << " ";
++it;
std::cout << it->first;`, 'map', 'string'),
      options: [
        { screen: 'onion pasta', why: t('`onion` is smaller than `pa`, so it is skipped.', '`onion` أصغر من `pa`، فبتتفوّت.') },
        { screen: 'pasta pudding', why: t('The first word not smaller than `pa`. All words that begin with `pa` stand right behind each other.', 'أول كلمة مش أصغر من `pa`. وكل الكلمات اللي بتبدأ بـ `pa` واقفين ورا بعض.') },
        { screen: 'pudding rice', why: t('`pasta` begins with `pa` and is longer, so it is larger, not smaller.', '`pasta` بتبدأ بـ `pa` وأطول، فهي أكبر، مش أصغر.') },
      ],
      answer: 1,
    },
    {
      id: 'suggest',
      kind: 'code',
      mode: 'build',
      title: t('5. Suggestions while typing', '5. اقتراحات وإنت بتكتب'),
      body: t('Write `suggest(start, most)`: at most `most` words from the index that begin with `start`, from A to Z. Use `index.lower_bound(start)` and stop at the first word that does not fit. Expected: `pasta pudding`.', 'اكتب `suggest(start, most)`: بالكتير `most` كلمة من الفهرس بتبدأ بـ `start`، من A لـ Z. استخدم `index.lower_bound(start)`، وقف عند أول كلمة ماتناسبش. المتوقع: `pasta pudding`.'),
      start: program(join(SPLIT, engine(HEAD, FIND_ONE, FIND_ALL, SEARCH, SUGGEST_START)), M5, ...H),
      solution: program(join(SPLIT, engine(HEAD, FIND_ONE, FIND_ALL, SEARCH, SUGGEST)), M5, ...H),
      hints: [
        t('`for (auto it = index.lower_bound(start); it != index.end(); ++it)`', '`for (auto it = index.lower_bound(start); it != index.end(); ++it)`'),
        t('`it->first.starts_with(start)` asks whether it fits. If not: `break`.', '`it->first.starts_with(start)` بتسأل هي مناسبة ولا لأ. لو لأ: `break`.'),
      ],
      check: { cases: [{ output: 'pasta pudding' }], calls: [{ code: 'SearchEngine e; e.add("car cart care dog", "cab"); for (const std::string& w : e.suggest("car", 2)) std::cout << w << " "; std::cout << e.suggest("car", 9).size() << e.suggest("x", 3).size() << e.suggest("", 9).size() << e.suggest("d", 0).size();', prints: 'car care 3050' }] },
      done: t('With a million words that is about 20 comparisons per key press.', 'مع مليون كلمة دي حوالي 20 مقارنة مع كل زرار بتدوسه.'),
    },
    {
      id: 'program',
      kind: 'code',
      mode: 'build',
      title: t('6. The search box', '6. خانة البحث'),
      body: t('Read line by line. Ends the line with `*`? Then print `maybe:` and up to 3 suggestions. Otherwise print the number of hits and the titles:', 'اقرا سطر سطر. السطر آخره `*`؟ اطبع `maybe:` وبعدها لحد 3 اقتراحات. غير كده اطبع عدد النتايج والعناوين:'),
      start: program(join(SPLIT, engine(HEAD, FIND_ONE, FIND_ALL, SEARCH, SUGGEST)), M6_START, ...H),
      solution: program(join(SPLIT, engine(HEAD, FIND_ONE, FIND_ALL, SEARCH, SUGGEST)), M6, ...H),
      input: 'pasta\npu*\nmilk rice',
      hints: [
        t('`if (line.ends_with("*")) { line.pop_back(); … continue; }`', '`if (line.ends_with("*")) { line.pop_back(); … continue; }`'),
        t('First line: `2 for pasta`. Then each title with `- ` in front.', 'أول سطر: `2 for pasta`. وبعدها كل عنوان وقبله `- `.'),
      ],
      check: {
        cases: [
          { input: 'pasta\npu*\nmilk rice', output: '2 for pasta\n- Pasta bake\n- Koshari\nmaybe: pudding\n1 for milk rice\n- Rice pudding' },
          { input: 'fish\nRice!\np*', output: '0 for fish\n2 for Rice!\n- Rice pudding\n- Koshari\nmaybe: pasta pudding' },
        ],
      },
      done: t('A real search engine, in about 80 lines. Give it your own texts and play with it.', 'محرك بحث بجد، في حوالي 80 سطر. حط فيه نصوصك إنت والعب بيه.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 12 done', 'خلّصت فصل 12'),
      points: [
        t('Prepare once, answer a thousand times: that is an index.', 'جهّز مرة، وجاوب ألف مرة: ده الفهرس.'),
        t('A lambda is your question to an algorithm.', 'الـ lambda هي سؤالك للـ algorithm.'),
        t('Sort by several rules, search by halving.', 'رتّب بكذا قاعدة، ودوّر بالقسمة على اتنين.'),
        t('Small functions, each tested on its own, become something big.', 'دوال صغيرة، كل واحدة متجرّبة لوحدها، بيبقوا حاجة كبيرة.'),
      ],
      next: t('Chapter 13: when things go wrong, and how to remember them on disk.', 'فصل 13: لما الدنيا تخرب، وإزاي تحفظ حاجتك على الـ disk.'),
    },
  ],
};
