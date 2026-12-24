import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const cacheLesson: Lesson = {
  id: 'c16-cache',
  title: t('The fridge next to the stove', 'التلاجة جنب البوتاجاز'),
  shortTitle: 'Cache-friendly code',
  goal: t('Lay out your data so that the processor never has to wait for it.', 'رص بياناتك بحيث المعالج مايستناهاش أبدًا.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The supermarket is far away', 'السوبرماركت بعيد'),
      body: p(
        [
          'The processor is a very fast cook, but memory is the supermarket around the corner: about **100 times** slower than he is. So there is a small fridge next to the stove: the **cache**.',
          'And nobody drives to the supermarket for one egg. He brings the whole box: memory always comes in blocks of 64 bytes (a **cache line**), that is 16 `int` side by side.',
          'If you then need the neighbor, it is already there. If you need something from the other end of town, you wait again.',
        ],
        [
          'المعالج طباخ سريع جدًا، بس الذاكرة هي السوبرماركت اللي على الناصية: أبطأ منه حوالي **100 مرة**. عشان كده فيه تلاجة صغيرة جنب البوتاجاز: الـ **cache**.',
          'ومحدش بيروح السوبرماركت عشان بيضة واحدة. بيجيب الكرتونة كلها: الذاكرة دايمًا بتيجي بلوكات 64 byte (اسمها **cache line**)، يعني 16 ‏`int` جنب بعض.',
          'لو احتجت الجار بعدها، هو موجود أصلًا. ولو احتجت حاجة من آخر البلد، هتستنى تاني.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Along the row, or across?', 'مع الصف ولا بالعرض؟'),
      body: t('The grid lies in memory row by row. Look at which places are read one after the other.', 'الجدول مرصوص في الذاكرة صف ورا صف. بص بيقرا أنهي أماكن ورا بعض.'),
      code: program('', cpp`const int rows = 2, cols = 3;

std::cout << "by row:   ";
for (int r = 0; r < rows; r++)
  for (int c = 0; c < cols; c++) std::cout << r * cols + c << " ";

std::cout << "\nby column: ";
for (int c = 0; c < cols; c++)
  for (int r = 0; r < rows; r++) std::cout << r * cols + c << " ";`),
      after: t('`0 1 2 3 4 5` walks from neighbor to neighbor. `0 3 1 4 2 5` jumps. In a large grid every single jump is a trip to the supermarket.', '`0 1 2 3 4 5` ماشي من جار لجار. و`0 3 1 4 2 5` بينط. وفي جدول كبير كل نطة مشوار للسوبرماركت.'),
    },
    {
      id: 'race',
      kind: 'terminal',
      title: t('Same numbers, same sum', 'نفس الأرقام، نفس المجموع'),
      body: t('Three million numbers, once in a `vector`, once in a `list` whose parts lie scattered in memory.', 'تلاتة مليون رقم، مرة في `vector`، ومرة في `list` حتتها متبعترة في الذاكرة.'),
      files: { 'main.cpp': '#include <chrono>\n#include <iostream>\n#include <list>\n#include <numeric>\n#include <vector>\n\ndouble milliseconds(auto work) {\n  auto start = std::chrono::steady_clock::now();\n  work();\n  std::chrono::duration<double, std::milli> time = std::chrono::steady_clock::now() - start;\n  return time.count();\n}\n\nint main() {\n  std::list<int> scattered;\n  for (int i = 0; i < 3\'000\'000; i++) scattered.push_back(i * 7919LL % 3\'000\'000);\n  scattered.sort();\n  std::vector<int> row(scattered.begin(), scattered.end());\n\n  long long a = 0, b = 0;\n  double fast = milliseconds([&] { a = std::accumulate(row.begin(), row.end(), 0LL); });\n  double slow = milliseconds([&] { b = std::accumulate(scattered.begin(), scattered.end(), 0LL); });\n\n  std::cout << "same sum: " << std::boolalpha << (a == b) << "\\n";\n  std::cout << "vector more than 10 times faster: " << (slow > 10 * fast) << "\\n";\n}\n' },
      commands: [
        { ask: t('Build it as C++20 with `-O2` into `app`', 'ابنيه كـ ‎C++20‎ بـ `-O2` لـ `app`'), run: 'g++ -std=c++20 -O2 main.cpp -o app', prints: '', says: t('Both loops do 3 million additions.', 'الاتنين بيعملوا 3 مليون عملية جمع.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'same sum: true\nvector more than 10 times faster: true', says: t('On our computer far more than ten times. Big-O says the same for both: `O(n)`.', 'على جهازنا أكتر من عشر مرات بكتير. والـ Big-O بتقول نفس الكلام للاتنين: `O(n)`.') },
      ],
      done: t('That is why `std::vector` is almost always the right first choice.', 'عشان كده `std::vector` تقريبًا دايمًا أول اختيار صح.'),
    },
    {
      id: 'size',
      kind: 'predict',
      title: t('Air in the box', 'هوا في العلبة'),
      body: t('An `int` may only stand at addresses that can be divided by 4. So the compiler leaves gaps (**padding**). How large are these two?', 'الـ `int` ينفع يقف بس على عناوين بتقبل القسمة على 4. فالـ compiler بيسيب فراغات (**padding**). حجم الاتنين دول كام؟'),
      code: program(cpp`struct Messy { char a; int n; char b; };
struct Tidy { int n; char a; char b; };`, 'std::cout << sizeof(Messy) << " " << sizeof(Tidy);'),
      options: [
        { screen: '12 8', why: t('`Messy`: 1 + 3 empty + 4 + 1 + 3 empty. `Tidy`: 4 + 1 + 1 + 2 empty. The same data, a third less memory. So: large ones first.', '`Messy`: ‏1 + 3 فاضيين + 4 + 1 + 3 فاضيين. و`Tidy`: ‏4 + 1 + 1 + 2 فاضيين. نفس البيانات، وتلت الذاكرة وفّرته. يعني: الكبير الأول.') },
        { screen: '6 6', why: t('That is without the gaps.', 'ده من غير الفراغات.') },
        { screen: '12 12', why: t('In `Tidy` the two `char` stand next to each other.', 'في `Tidy` الاتنين `char` واقفين جنب بعض.') },
      ],
      answer: 0,
    },
    {
      id: 'swap',
      kind: 'code',
      mode: 'fix',
      title: t('Turn the loops around', 'اقلب الـ loops'),
      body: t('`places` writes down the order in which the grid is visited. Make it go from neighbor to neighbor. Expected: `0 1 2 3 4 5`.', '`places` بتكتب الجدول بيتزار بأنهي ترتيب. خليها تمشي من جار لجار. المتوقع: `0 1 2 3 4 5`.'),
      start: program(cpp`std::vector<int> places(int rows, int cols) {
  std::vector<int> order;
  for (int c = 0; c < cols; c++) {
    for (int r = 0; r < rows; r++) order.push_back(r * cols + c);
  }
  return order;
}`, 'for (int p : places(2, 3)) std::cout << p << " ";', 'vector'),
      solution: program(cpp`std::vector<int> places(int rows, int cols) {
  std::vector<int> order;
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) order.push_back(r * cols + c);
  }
  return order;
}`, 'for (int p : places(2, 3)) std::cout << p << " ";', 'vector'),
      hints: [t('Rows outside, columns inside.', 'الصفوف بره والأعمدة جوه.')],
      check: { cases: [{ output: '0 1 2 3 4 5 ' }], calls: [{ code: 'for (int p : places(3, 2)) std::cout << p; std::cout << places(0, 4).size();', prints: '0123450' }], uses: [{ code: 'r * cols + c', say: t('Keep `r * cols + c`: the place stays the same, only the order changes.', 'سيب `r * cols + c`: المكان زي ما هو، الترتيب بس اللي بيتغير.') }] },
      done: t('Two swapped lines, and for a large image that is often several times faster.', 'سطرين اتبدلوا، ومع صورة كبيرة ده كتير بيبقى أسرع كذا مرة.'),
    },
    {
      id: 'reserve',
      kind: 'watch',
      title: t('Moving house costs time', 'العزال بياخد وقت'),
      body: t('When a `vector` is full, it moves into a larger place and takes everything along. Count the moves.', 'لما `vector` تتملي، بتعزّل لمكان أكبر وتاخد كل حاجة معاها. عد العزالات.'),
      code: program(cpp`int moves(std::vector<int> v, int n) {
  int count = 0;
  for (int i = 0; i < n; i++) {
    if (v.size() == v.capacity()) count++;
    v.push_back(i);
  }
  return count;
}`, cpp`std::vector<int> empty;
std::cout << (moves(empty, 20) > 3 ? "many moves" : "few moves") << "\n";

std::vector<int> v;
v.reserve(20);
int before = v.capacity();
for (int i = 0; i < 20; i++) v.push_back(i);
std::cout << (v.capacity() == before ? "no move at all" : "moved");`, 'vector'),
      after: t('If you know roughly how many there will be: `reserve`. It is the cheapest speedup there is.', 'لو عارف تقريبًا هيبقوا كام: `reserve`. دي أرخص سرعة في الدنيا.'),
    },
    {
      id: 'idea2',
      kind: 'idea',
      title: t('Four habits', 'أربع عادات'),
      body: p(
        [
          '1. **`vector` first.** Side by side, and `reserve` if you know the number.\n2. **Pass large things by `const&`** or `string_view` / `span`, do not copy.\n3. **Do not calculate inside the loop** what is the same every time.\n4. **Only take along what you need.** If you only sum up the prices, a `std::vector<double> prices` is faster than 10000 products with name, picture and description: 8 prices fit into one cache line.',
          'With threads there is one more trap: if two threads write to neighbors in the same cache line, they keep snatching it from each other (**false sharing**). So count in a local variable and write the result once at the end.',
          'And remember: first measure. Clear code that is fast enough beats fast code that nobody understands.',
        ],
        [
          '1. **`vector` الأول.** جنب بعض، و`reserve` لو عارف العدد.\n2. **ابعت الكبير بـ `const&`** أو `string_view` / `span`، ماتنسخش.\n3. **ماتحسبش جوه الـ loop** حاجة ثابتة كل مرة.\n4. **خد اللي محتاجه بس.** لو بتجمع الأسعار بس، ‏`std::vector<double> prices` أسرع من 10000 منتج باسم وصورة ووصف: ‏8 أسعار بيكفوا في cache line واحدة.',
          'ومع الـ threads فيه فخ كمان: لو اتنين threads بيكتبوا في جيران في نفس الـ cache line، هيفضلوا يخطفوها من بعض (**false sharing**). فعد في متغير local واكتب النتيجة مرة في الآخر.',
          'وافتكر: قيس الأول. كود واضح وسريع كفاية أحسن من كود سريع محدش فاهمه.',
        ],
      ),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('The same, without waste', 'نفس الحاجة، من غير تبذير'),
      body: t('`join` copies its list, and creates a new, longer text on every round. Rewrite it: take the list without a copy, calculate the final length, `reserve` it, and only append with `+=`. `Copies::count` must stay 0. Expected: `a-b-c 0`.', '`join` بتنسخ القايمة، وفي كل لفة بتعمل نص جديد أطول. اكتبها تاني: خد القايمة من غير نسخ، واحسب الطول النهائي، واعمله `reserve`، وزوّد بـ `+=` بس. و`Copies::count` لازم تفضل 0. المتوقع: `a-b-c 0`.'),
      start: program(cpp`struct Copies {
  static inline int count = 0;
  std::string text;
  Copies(std::string s) : text(std::move(s)) {}
  Copies(const Copies& other) : text(other.text) { count++; }
};

std::string join(std::vector<Copies> parts, char separator) {
  std::string all;
  for (Copies part : parts) {
    if (all.empty()) all = part.text;
    else all = all + separator + part.text;
  }
  return all;
}`, cpp`std::vector<Copies> words;
words.reserve(3);
for (std::string s : {"a", "b", "c"}) words.emplace_back(s);
std::cout << join(words, '-') << " " << Copies::count;`, 'string', 'utility', 'vector'),
      solution: program(cpp`struct Copies {
  static inline int count = 0;
  std::string text;
  Copies(std::string s) : text(std::move(s)) {}
  Copies(const Copies& other) : text(other.text) { count++; }
};

std::string join(const std::vector<Copies>& parts, char separator) {
  std::size_t length = parts.size();
  for (const Copies& part : parts) length += part.text.size();

  std::string all;
  all.reserve(length);
  for (const Copies& part : parts) {
    if (!all.empty()) all += separator;
    all += part.text;
  }
  return all;
}`, cpp`std::vector<Copies> words;
words.reserve(3);
for (std::string s : {"a", "b", "c"}) words.emplace_back(s);
std::cout << join(words, '-') << " " << Copies::count;`, 'string', 'utility', 'vector'),
      hints: [t('Two `const …&`: in the parameter and in the loop.', 'اتنين `const …&`: في الـ parameter وفي الـ loop.'), t('First a loop that adds up `part.text.size()`, then `all.reserve(length);`', 'الأول loop بتجمع `part.text.size()`، وبعدها `all.reserve(length);`')],
      check: { cases: [{ output: 'a-b-c 0' }], calls: [{ code: 'std::vector<Copies> v; v.reserve(2); std::cout << join(v, \',\').size(); v.emplace_back("hello"); std::cout << join(v, \',\'); v.emplace_back("you"); std::cout << join(v, \' \') << Copies::count;', prints: '0hellohello you0' }], uses: [{ code: '.reserve(length', say: t('Reserve the calculated length: `all.reserve(length);`', 'احجز الطول اللي حسبته: `all.reserve(length);`') }] },
      done: t('Three times no waste: no copied list, no copied parts, no moving.', 'تلات مرات من غير تبذير: لا قايمة اتنسخت، ولا حتت اتنسخت، ولا عزال.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Neighbors are cheap, jumps are expensive.', 'الجيران رخاص، والنط غالي.'),
        t('Grid: rows outside, columns inside.', 'الجدول: الصفوف بره والأعمدة جوه.'),
        t('Large members first, then there are fewer gaps.', 'الـ members الكبيرة الأول، فالفراغات تقل.'),
        t('`reserve`, `const&`, and only the data you need.', '`reserve` و`const&` والبيانات اللي محتاجها بس.'),
      ],
      next: t('Next: eight switches in a single byte.', 'اللي جاي: تمن مفاتيح في byte واحد.'),
    },
  ],
};
