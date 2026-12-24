import type { Lesson } from '../types.ts';
import { cpp, files, mainWith, p, program, t } from '../write.ts';

const SCORES = 'Mona 90\nAli 72\nSara 85';

export const readWriteFiles: Lesson = {
  id: 'c13-files',
  title: t('Remember it tomorrow', 'افتكرها بكرة'),
  shortTitle: 'Reading & writing files',
  goal: t('Write data to a file and read it back.', 'اكتب بيانات في ملف واقراها تاني.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Memory forgets, the disk does not', 'الذاكرة بتنسى، والـ disk لأ'),
      body: p(
        [
          'When your program ends, every variable is gone. What should still be there tomorrow belongs in a **file**.',
          'The good news: you can do it already. A file behaves like `std::cout` and `std::cin`, only with another name:',
          '- `std::ofstream out("notes.txt");` → out into the file: `out << "hi";`\n- `std::ifstream in("notes.txt");` → in from the file: `in >> word;`',
          'Both live in `<fstream>`. "o" is for output, "i" for input.',
        ],
        [
          'لما برنامجك يخلص كل المتغيرات بتروح. واللي لازم يفضل لبكرة مكانه **ملف**.',
          'الخبر الحلو: إنت بتعرف تعملها خلاص. الملف بيتصرف زي `std::cout` و`std::cin`، بس باسم تاني:',
          '- `std::ofstream out("notes.txt");` ← كتابة في الملف: `out << "hi";`\n- `std::ifstream in("notes.txt");` ← قراية من الملف: `in >> word;`',
          'الاتنين في `<fstream>`. الـ "o" يعني output، والـ "i" يعني input.',
        ],
      ),
    },
    {
      id: 'write',
      kind: 'watch',
      title: t('Watch the file grow', 'شوف الملف وهو بيتملي'),
      body: t('Below the memory you see the disk. Step by step, the lines arrive there.', 'تحت الذاكرة هتلاقي الـ disk. خطوة بخطوة السطور بتوصل هناك.'),
      code: mainWith('fstream')`std::ofstream out("list.txt");
out << "milk\n";
out << "eggs " << 12 << "\n";

std::cout << "saved";`,
      after: t('Nothing of it appeared on the screen: it went into the file. The file is **created** if it does not exist. If it does, its old contents are **gone**! At the end of the block the destructor closes it. RAII again.', 'مفيش حاجة منها ظهرت على الشاشة: راحت الملف. والملف **بيتعمل** لو مش موجود. ولو موجود، اللي كان فيه **بيتمسح**! وفي آخر الـ block الـ destructor بيقفله. RAII تاني.'),
    },
    {
      id: 'read',
      kind: 'watch',
      title: t('Read line by line', 'اقرا سطر سطر'),
      body: t('`scores.txt` is already there (second tab). The loop runs until there is nothing left.', '`scores.txt` موجود من الأول (التاب التاني). والـ loop بتلف لحد ما مفيش حاجة فاضلة.'),
      code: files({
        'main.cpp': mainWith('fstream', 'string')`std::ifstream in("scores.txt");
if (!in) {
  std::cout << "cannot open the file";
  return 1;
}

std::string line;
int number = 0;
while (std::getline(in, line)) {
  number++;
  std::cout << number << ": " << line << "\n";
}`,
        'scores.txt': SCORES,
      }),
      after: t('**Always** ask `if (!in)` after opening: the name may be wrong, or the file lies in another folder. Without the question you just read nothing and wonder.', '**دايمًا** اسأل `if (!in)` بعد الفتح: ممكن الاسم غلط أو الملف في فولدر تاني. من غير السؤال هتقرا "مفيش" وتقعد تستغرب.'),
    },
    {
      id: 'twice',
      kind: 'predict',
      title: t('Opened twice', 'اتفتح مرتين'),
      body: t('What is in the file at the end?', 'إيه اللي في الملف في الآخر؟'),
      code: program(cpp`void note(const std::string& text) {
  std::ofstream out("log.txt");
  out << text << " ";
}`, cpp`note("one");
note("two");

std::ifstream in("log.txt");
std::string word;
while (in >> word) std::cout << word << " ";`, 'fstream', 'string'),
      options: [
        { screen: 'one two ', why: t('For that you have to open it for appending.', 'عشان كده لازم تفتحه للإضافة.') },
        { screen: 'two ', why: t('Opening with `std::ofstream` empties the file every time.', 'الفتح بـ `std::ofstream` بيفضّي الملف كل مرة.') },
        { screen: 'one ', why: t('The second call opened it anew and wrote as well.', 'النداء التاني فتحه من الأول وكتب برضه.') },
      ],
      answer: 1,
    },
    {
      id: 'append',
      kind: 'code',
      mode: 'fix',
      title: t('Add instead of replacing', 'زوّد بدل ما تمسح'),
      body: t('With `std::ios::app` as a second argument (app = append) new text goes to the end. Fix `note`. Expected: `one two three`.', 'مع `std::ios::app` كـ argument تاني (‏app = append) الكلام الجديد بيروح في الآخر. صلّح `note`. المتوقع: `one two three`.'),
      start: program(cpp`void note(const std::string& text) {
  std::ofstream out("log.txt");
  out << text << " ";
}`, cpp`note("one");
note("two");
note("three");

std::ifstream in("log.txt");
std::string word;
while (in >> word) std::cout << word << " ";`, 'fstream', 'string'),
      solution: program(cpp`void note(const std::string& text) {
  std::ofstream out("log.txt", std::ios::app);
  out << text << " ";
}`, cpp`note("one");
note("two");
note("three");

std::ifstream in("log.txt");
std::string word;
while (in >> word) std::cout << word << " ";`, 'fstream', 'string'),
      hints: [t('`std::ofstream out("log.txt", std::ios::app);`', '`std::ofstream out("log.txt", std::ios::app);`')],
      check: { cases: [{ output: 'one two three' }], uses: [{ code: 'app', say: t('Open it with `std::ios::app`.', 'افتحه بـ `std::ios::app`.') }] },
      done: t('Every log file in the world works like that.', 'كل ملفات الـ log في الدنيا شغالة كده.'),
    },
    {
      id: 'table',
      kind: 'code',
      mode: 'write',
      title: t('The best score', 'أعلى سكور'),
      body: t('`scores.txt` holds a name and a number per line. Read pairs with `while (in >> name >> score)` and print the best one. Expected: `Mona 90`.', '`scores.txt` فيه اسم ورقم في كل سطر. اقرا أزواج بـ `while (in >> name >> score)` واطبع الأعلى. المتوقع: `Mona 90`.'),
      start: files({
        'main.cpp': mainWith('fstream', 'string')`std::ifstream in("scores.txt");

std::string bestName;
int best = -1;

std::cout << bestName << " " << best;`,
        'scores.txt': SCORES,
      }),
      solution: files({
        'main.cpp': mainWith('fstream', 'string')`std::ifstream in("scores.txt");

std::string bestName;
int best = -1;
std::string name;
int score = 0;
while (in >> name >> score) {
  if (score > best) {
    best = score;
    bestName = name;
  }
}

std::cout << bestName << " " << best;`,
        'scores.txt': SCORES,
      }),
      hints: [t('`std::string name; int score = 0;`', '`std::string name; int score = 0;`'), t('In the loop: `if (score > best) { best = score; bestName = name; }`', 'جوه الـ loop: ‏`if (score > best) { best = score; bestName = name; }`')],
      check: { cases: [{ output: 'Mona 90' }], uses: [{ code: '>>', say: t('Read it from the file with `>>`.', 'اقراها من الملف بـ `>>`.') }] },
      done: t('The reading itself is the condition: as soon as one fails, the loop is over. Never write `while (!in.eof())`, or the last line will be counted twice.', 'القراية نفسها هي الشرط: أول ما واحدة تفشل الـ loop تخلص. وعمرك ما تكتب `while (!in.eof())`، وإلا آخر سطر هيتحسب مرتين.'),
    },
    {
      id: 'round',
      kind: 'code',
      mode: 'build',
      title: t('There and back', 'رايح جاي'),
      body: t('Write `save(file, tasks)`: one task per line. And `load(file)`: all lines as a vector; if the file does not exist, an **empty** one. Expected: `2 buy milk 0`.', 'اكتب `save(file, tasks)`: كل task في سطر. و`load(file)`: كل السطور كـ vector، ولو الملف مش موجود واحدة **فاضية**. المتوقع: `2 buy milk 0`.'),
      start: program(cpp`void save(const std::string& file, const std::vector<std::string>& tasks) {

}

std::vector<std::string> load(const std::string& file) {
  return {};
}`, cpp`save("tasks.txt", {"buy milk", "learn C++"});
std::vector<std::string> tasks = load("tasks.txt");
std::cout << tasks.size() << " ";
if (!tasks.empty()) std::cout << tasks[0] << " ";
std::cout << load("nothing.txt").size();`, 'fstream', 'string', 'vector'),
      solution: program(cpp`void save(const std::string& file, const std::vector<std::string>& tasks) {
  std::ofstream out(file);
  for (const std::string& task : tasks) out << task << "\n";
}

std::vector<std::string> load(const std::string& file) {
  std::vector<std::string> tasks;
  std::ifstream in(file);
  std::string line;
  while (std::getline(in, line)) tasks.push_back(line);
  return tasks;
}`, cpp`save("tasks.txt", {"buy milk", "learn C++"});
std::vector<std::string> tasks = load("tasks.txt");
std::cout << tasks.size() << " ";
if (!tasks.empty()) std::cout << tasks[0] << " ";
std::cout << load("nothing.txt").size();`, 'fstream', 'string', 'vector'),
      hints: [t('A task has spaces in it, so read with `std::getline`.', 'الـ task فيها مسافات، فاقرا بـ `std::getline`.'), t('A file that is missing fails on the first `getline`. The vector simply stays empty.', 'الملف اللي مش موجود بيفشل من أول `getline`، والـ vector بتفضل فاضية لوحدها.')],
      check: { cases: [{ output: '2 buy milk 0' }], calls: [{ code: 'save("a.txt", {}); std::cout << load("a.txt").size(); save("a.txt", {"x y", "z"}); save("a.txt", {"new one"}); for (const std::string& s : load("a.txt")) std::cout << "[" << s << "]";', prints: '0[new one]' }] },
      done: t('Save and load as a pair: always write in a form that you can read again.', 'save وload مع بعض: دايمًا اكتب بشكل تعرف تقراه تاني.'),
    },
    {
      id: 'close',
      kind: 'idea',
      title: t('Good to know', 'حاجات تفيدك'),
      body: p(
        [
          '- What you write is collected first and goes to the disk in one go. `out.close()` or the end of the block makes sure of it. So close **before** you read the same file.\n- A name like `"data.txt"` is looked up in the folder the program was **started** from, not where the `.cpp` lies. The number one reason for "file not found".\n- `std::cerr` is a second output just for error messages. With `./app > result.txt` it still appears on the screen.\n- Pictures and sound are no text. For those: `std::ios::binary` with `read` and `write`.',
        ],
        [
          '- اللي بتكتبه بيتجمّع الأول وينزل على الـ disk مرة واحدة. و`out.close()` أو آخر الـ block بيضمن ده. فاقفل **قبل** ما تقرا نفس الملف.\n- اسم زي `"data.txt"` بيتدوّر عليه في الفولدر اللي البرنامج **اتشغّل** منه، مش مكان الـ `.cpp`. وده السبب رقم واحد لـ "file not found".\n- `std::cerr` خرج تاني لرسايل الغلط بس. ومع `./app > result.txt` بيفضل يظهر على الشاشة.\n- الصور والصوت مش نص. ودول ليهم `std::ios::binary` مع `read` و`write`.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::ofstream` writes (and empties first), with `std::ios::app` it appends.', '`std::ofstream` بتكتب (وبتفضّي الأول)، ومع `std::ios::app` بتزوّد.'),
        t('`std::ifstream` reads, with `>>` or `std::getline`.', '`std::ifstream` بتقرا، بـ `>>` أو `std::getline`.'),
        t('After opening: `if (!in)`.', 'بعد الفتح: `if (!in)`.'),
        t('The reading is the loop condition.', 'القراية نفسها هي شرط الـ loop.'),
      ],
      next: t('Next: streams without a file.', 'اللي جاي: streams من غير ملف.'),
    },
  ],
};
