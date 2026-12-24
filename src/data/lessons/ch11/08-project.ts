import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const CLEAN = cpp`std::string clean(const std::string& word) {
  std::string out;
  for (char c : word) {
    if (std::isalpha(static_cast<unsigned char>(c))) {
      out += static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
    }
  }
  return out;
}`;
const COUNT = cpp`class WordCounter {
 public:
  void add(const std::string& raw) {
    std::string word = clean(raw);
    if (word.empty()) return;
    counts[word]++;
    total++;
  }
  int count(const std::string& word) const {
    auto it = counts.find(word);
    return it == counts.end() ? 0 : it->second;
  }
  int all() const { return total; }
  int different() const { return static_cast<int>(counts.size()); }

 private:
  std::map<std::string, int> counts;
  int total = 0;
};`;
const TOP = COUNT.replace('\n\n private:', cpp`

  std::vector<std::pair<int, std::string>> top(int n) const {
    std::vector<std::pair<int, std::string>> list;
    for (const auto& [word, times] : counts) list.push_back({-times, word});
    std::sort(list.begin(), list.end());
    if (static_cast<int>(list.size()) > n) list.resize(n);
    for (auto& [times, word] : list) times = -times;
    return list;
  }

 private:`);
const STOP = cpp`const std::unordered_set<std::string> boring{"the", "a", "and", "is", "to", "of", "in"};`;
const FINAL = TOP.replace('if (word.empty()) return;', 'if (word.empty() || boring.contains(word)) return;');
const H = ['algorithm', 'cctype', 'map', 'string', 'unordered_set', 'utility', 'vector'];
const join = (...x: string[]) => x.join('\n\n');
const START_COUNT = cpp`class WordCounter {
 public:
  void add(const std::string& raw) {

  }
  int count(const std::string& word) const {
    return 0;
  }
  int all() const { return 0; }
  int different() const { return 0; }

 private:

};`;
const START_TOP = COUNT.replace('\n\n private:', cpp`

  std::vector<std::pair<int, std::string>> top(int n) const {
    return {};
  }

 private:`);
const M1 = 'std::cout << clean("Hello,") << " " << clean("DON\'T") << " [" << clean("42") << "]";';
const M2 = cpp`WordCounter c;
for (std::string w : {"The", "cat", "sees", "the", "Cat!", "-"}) c.add(w);
std::cout << c.count("cat") << " " << c.count("dog") << " " << c.all() << " " << c.different();`;
const M3 = cpp`WordCounter c;
for (std::string w : {"b", "a", "c", "b", "a", "b"}) c.add(w);
for (const auto& [times, word] : c.top(2)) {
  std::cout << word << " " << times << "\n";
}`;
const M4 = cpp`WordCounter counter;
std::string word;
while (std::cin >> word) counter.add(word);

std::cout << counter.all() << " words, " << counter.different() << " different\n";
for (const auto& [times, w] : counter.top(3)) {
  std::cout << w << " " << std::string(times, '#') << " " << times << "\n";
}`;
const M4_START = cpp`WordCounter counter;

// read all words

std::cout << counter.all() << " words, " << counter.different() << " different\n";
// the three most frequent words, with a bar of #`;
const TEXT = 'The cat and the dog. The dog sees a cat, and the cat runs! Dog, dog, dog...\n';

export const wordCounter: Lesson = {
  id: 'c11-project',
  title: t('Project: word counter', 'مشروع: عدّاد الكلمات'),
  shortTitle: 'Project: word counter',
  goal: t('Read a text and find out which words it uses most.', 'اقرا نص واعرف أكتر كلمات بتتكرر فيه.'),
  xp: 130,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('What is this text about?', 'النص ده بيتكلم عن إيه؟'),
      body: p(
        [
          'Count the words of a text, and the most frequent ones tell you what it is about. Search engines started out exactly like that.',
          'You need nearly everything from this chapter:',
          '- `clean`: `"Cat!"` and `"cat"` should be the same word.\n- `WordCounter` with a **map**: word → how often.\n- `top(n)` with a **vector of pairs**, sorted.\n- a **set** of boring words like "the", which are left out.',
        ],
        [
          'عد كلمات أي نص، وأكترهم تكرار هيقولولك هو بيتكلم عن إيه. محركات البحث بدأت كده بالظبط.',
          'هتحتاج تقريبًا كل حاجة من الفصل ده:',
          '- `clean`: ‏`"Cat!"` و`"cat"` لازم يبقوا نفس الكلمة.\n- `WordCounter` فيها **map**: كلمة ← كام مرة.\n- `top(n)` بـ **vector من pairs** ومترتب.\n- **set** من الكلمات المملة زي "the" اللي مش هنعدّها.',
        ],
      ),
    },
    {
      id: 'clean',
      kind: 'code',
      mode: 'build',
      title: t('1. Clean the words', '1. نضّف الكلمات'),
      body: t('Write `clean(word)`: keep only the letters, all in lower case. Expected: `hello dont []`.', 'اكتب `clean(word)`: خلي الحروف بس، وكلها small. المتوقع: `hello dont []`.'),
      start: program(cpp`std::string clean(const std::string& word) {
  return word;
}`, M1, ...H),
      solution: program(CLEAN, M1, ...H),
      hints: [
        t('Go through the characters and collect the good ones in a new string.', 'لف على الحروف واجمع الكويس في string جديدة.'),
        t('`std::isalpha(static_cast<unsigned char>(c))` asks for a letter, `std::tolower(…)` makes it small.', '`std::isalpha(static_cast<unsigned char>(c))` بتسأل ده حرف؟، و`std::tolower(…)` بتخليه small.'),
      ],
      check: { cases: [{ output: 'hello dont []' }], calls: [{ code: 'std::cout << clean("") << clean("A-b_C") << clean("...") << clean("ok");', prints: 'abcok' }] },
      done: t('Everything that comes in goes through here. The rest of the program only knows clean words.', 'أي حاجة داخلة بتعدي من هنا. وباقي البرنامج مايعرفش غير كلمات نضيفة.'),
    },
    {
      id: 'count',
      kind: 'code',
      mode: 'build',
      title: t('2. The counter', '2. العدّاد'),
      body: t('Fill in `WordCounter`:\n\n- `add(raw)`: clean it, skip it if empty, count it\n- `count(word)`: how often, or 0. **Without** creating the word\n- `all()`: all words together, `different()`: different ones\n\nExpected: `2 0 5 3`.', 'املا `WordCounter`:\n\n- `add(raw)`: نضّفها، ولو فاضية فوّتها، وعدّها\n- `count(word)`: كام مرة أو 0. **من غير** ما تعمل الكلمة\n- `all()`: كل الكلمات، و`different()`: المختلفة\n\nالمتوقع: `2 0 5 3`.'),
      start: program(join(CLEAN, START_COUNT), M2, ...H),
      solution: program(join(CLEAN, COUNT), M2, ...H),
      hints: [
        t('Two private members: `std::map<std::string, int> counts;` and `int total = 0;`', 'عضوين private: ‏`std::map<std::string, int> counts;` و`int total = 0;`'),
        t('In `add`: `counts[word]++; total++;`', 'في `add`: ‏`counts[word]++; total++;`'),
        t('`count` is `const`, so `find` instead of `[ ]`.', '`count` عليها `const`، فـ `find` بدل `[ ]`.'),
      ],
      check: { cases: [{ output: '2 0 5 3' }], calls: [{ code: 'WordCounter c; std::cout << c.all() << c.different() << c.count("x"); c.add("1"); c.add("X"); c.add("x."); const WordCounter& d = c; std::cout << d.all() << d.different() << d.count("x");', prints: '000212' }] },
      done: t('The lone dash was skipped. Always think about what garbage might come in.', 'الشرطة اللي لوحدها اتفوّتت. دايمًا فكّر إيه الزبالة اللي ممكن تدخل.'),
    },
    {
      id: 'top',
      kind: 'code',
      mode: 'build',
      title: t('3. The top list', '3. قايمة الأوائل'),
      body: t('A map is sorted by word, not by number. Write `top(n)`: at most `n` pairs `{times, word}`, the most frequent first, equal ones alphabetically.\n\nExpected: `b 3`, `a 2`.', 'الـ map مترتبة بالكلمة مش بالعدد. اكتب `top(n)`: بحد أقصى `n` ‏pairs من `{times, word}`، الأكتر الأول، والمتساويين أبجديًا.\n\nالمتوقع: `b 3` و`a 2`.'),
      start: program(join(CLEAN, START_TOP), M3, ...H),
      solution: program(join(CLEAN, TOP), M3, ...H),
      hints: [
        t('Copy everything into a `std::vector<std::pair<int, std::string>>` and sort it.', 'انسخ كله في `std::vector<std::pair<int, std::string>>` ورتّبه.'),
        t('The trick: store `-times`. Then the biggest comes first, and equal ones still go from a to z.', 'الحيلة: خزّن `-times`. كده الأكبر ييجي الأول، والمتساويين لسه من a لـ z.'),
        t('Then `list.resize(n)` if it is longer, and turn the minus around again.', 'وبعدها `list.resize(n)` لو أطول، ورجّع السالب زي ما كان.'),
      ],
      check: { cases: [{ output: 'b 3\na 2' }], calls: [{ code: 'WordCounter c; std::cout << c.top(3).size(); c.add("z"); c.add("y"); c.add("y"); c.add("a"); for (const auto& [n, w] : c.top(9)) std::cout << w << n; std::cout << c.top(1).size() << c.top(0).size();', prints: '0y2a1z110' }] },
      done: t('In chapter 12 you will tell `std::sort` directly how to compare, without the trick with the minus.', 'في فصل 12 هتقول لـ `std::sort` تقارن إزاي على طول، من غير حيلة السالب.'),
    },
    {
      id: 'think',
      kind: 'predict',
      title: t('Why not count with a vector?', 'ليه مانعدّش بـ vector؟'),
      body: t('A text with 100,000 words, 10,000 of them different. How many comparisons does a map need for one word, and how many a vector of pairs?', 'نص فيه 100,000 كلمة، منهم 10,000 مختلفة. الـ map محتاجة كام مقارنة لكلمة واحدة، والـ vector من pairs كام؟'),
      code: program('', cpp`int n = 10000;
int halves = 0;
for (int left = n; left > 1; left /= 2) halves++;
std::cout << halves << " or up to " << n;`),
      options: [
        { screen: '13 or up to 10000', why: t('A map halves with every comparison. Over the whole text that is about 1.3 million against up to a billion.', 'الـ map بتقسم على اتنين مع كل مقارنة. على النص كله يبقوا حوالي 1.3 مليون قصاد لحد مليار.') },
        { screen: '5000 or up to 10000', why: t('Halved **every** time, not only once.', 'بتتقسم على اتنين **كل** مرة، مش مرة واحدة.') },
        { screen: '100 or up to 10000', why: t('That is the square root. Halving gets there much faster.', 'ده الجذر التربيعي. القسمة على اتنين بتوصل أسرع بكتير.') },
      ],
      answer: 0,
    },
    {
      id: 'program',
      kind: 'code',
      mode: 'build',
      title: t('4. A whole text', '4. نص كامل'),
      body: t('Now put it together:\n\n- `add` also skips the words in `boring`\n- `main` reads all words\n- the top 3 with a bar: `dog ##### 5`\n\n`std::string(5, \'#\')` makes five of them.', 'دلوقتي جمّعها:\n\n- `add` بتفوّت كمان الكلمات اللي في `boring`\n- `main` بتقرا كل الكلمات\n- أول 3 ومعاهم شريط: `dog ##### 5`\n\n`std::string(5, \'#\')` بتعمل خمسة منهم.'),
      start: program(join(CLEAN, STOP, TOP), M4_START, ...H),
      solution: program(join(CLEAN, STOP, FINAL), M4, ...H),
      input: TEXT,
      hints: [
        t('In `add`: `if (word.empty() || boring.contains(word)) return;`', 'في `add`: ‏`if (word.empty() || boring.contains(word)) return;`'),
        t('`while (std::cin >> word) counter.add(word);`', '`while (std::cin >> word) counter.add(word);`'),
        t('`for (const auto& [times, w] : counter.top(3))`', '`for (const auto& [times, w] : counter.top(3))`'),
      ],
      check: {
        cases: [
          { input: TEXT, output: '10 words, 4 different\ndog ##### 5\ncat ### 3\nruns # 1' },
          { input: 'To be, or not to be: that is the question.\n', output: '6 words, 5 different\nbe ## 2\nnot # 1\nor # 1' },
        ],
      },
      done: t('Copy the program to your computer and feed it a real text: `./words < book.txt`. It will not even take a second.', 'انسخ البرنامج عندك وجرّبه على نص حقيقي: `./words < book.txt`. مش هياخد ثانية حتى.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 11 done', 'خلّصت فصل 11'),
      points: [
        t('`counts[word]++` counts anything.', '`counts[word]++` بتعد أي حاجة.'),
        t('`find` when you only want to ask.', '`find` لما تكون بتسأل بس.'),
        t('From one container into another with two iterators or a loop.', 'من container للتانية باتنين iterators أو بـ loop.'),
        t('The choice of container decides about the speed.', 'اختيار الـ container هو اللي بيحدد السرعة.'),
      ],
      next: t('Chapter 12: tell the computer what you want, not how to loop.', 'فصل 12: قول للكمبيوتر عايز إيه، مش يلف إزاي.'),
    },
  ],
};
