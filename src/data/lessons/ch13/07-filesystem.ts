import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const fsProgram = (functions: string, body: string, ...headers: string[]) => program(`namespace fs = std::filesystem;\n\n${functions}`.trim(), body, 'filesystem', ...headers);

export const fileSystem: Lesson = {
  id: 'c13-filesystem',
  title: t('Your own file manager', 'الـ file manager بتاعك'),
  shortTitle: 'filesystem: folders & paths',
  goal: t('Look around on the disk, create folders, rename and delete.', 'اتفرج على الـ disk، واعمل فولدرات، وغيّر أسماء، وامسح.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Not the contents, the files themselves', 'مش اللي جواها، الملفات نفسها'),
      body: p(
        [
          'With `ofstream` and `ifstream` you get at what is **inside** a file. But: Does it even exist? How big is it? What else is in this folder? For that there is `<filesystem>`.',
          'Its name is long, so everybody writes this once at the top:',
          '`namespace fs = std::filesystem;`',
          'From then on `fs::` is short for `std::filesystem::`.',
        ],
        [
          'بـ `ofstream` و`ifstream` بتوصل للي **جوه** الملف. طب هو موجود أصلًا؟ حجمه كام؟ إيه تاني في الفولدر ده؟ لده فيه `<filesystem>`.',
          'اسمه طويل، فكله بيكتب ده مرة فوق:',
          '`namespace fs = std::filesystem;`',
          'ومن ساعتها `fs::` اختصار لـ `std::filesystem::`.',
        ],
      ),
    },
    {
      id: 'path',
      kind: 'watch',
      title: t('A path knows its parts', 'الـ path عارف أجزاءه'),
      body: t('`fs::path` is a file name that understands itself.', '`fs::path` اسم ملف فاهم نفسه.'),
      code: fsProgram('', cpp`fs::path p = "photos/2024/cat.jpg";

std::cout << p.filename().string() << "\n";
std::cout << p.stem().string() << "\n";
std::cout << p.extension().string() << "\n";
std::cout << p.parent_path().string() << "\n";`),
      after: t('Join paths with `/`: `fs::path("photos") / "dog.jpg"`. It puts in the right separator, `/` on Linux and Mac, `\\` on Windows. So never glue paths together with `+`.', 'اربط الـ paths بـ `/`: ‏`fs::path("photos") / "dog.jpg"`. هو بيحط الفاصل الصح، `/` على Linux وMac، و`\\` على Windows. فماتلزقش paths بـ `+`.'),
    },
    {
      id: 'ask',
      kind: 'watch',
      title: t('Ask before you act', 'اسأل قبل ما تعمل'),
      body: t('Create a folder, put something into it, look at it.', 'اعمل فولدر، حط فيه حاجة، وبص عليها.'),
      code: fsProgram('', cpp`fs::create_directory("save");
std::ofstream("save/game.txt") << "level 7";

std::cout << fs::exists("save/game.txt") << " ";
std::cout << fs::exists("save/other.txt") << " ";
std::cout << fs::is_directory("save") << " ";
std::cout << fs::file_size("save/game.txt") << " bytes";`, 'fstream'),
      after: t('`create_directory` returns `false` if it was already there: no harm done. For several levels at once there is `create_directories("a/b/c")`.', '`create_directory` بترجّع `false` لو كان موجود: مفيش ضرر. ولكذا مستوى مرة واحدة فيه `create_directories("a/b/c")`.'),
    },
    {
      id: 'missing',
      kind: 'predict',
      title: t('Into a folder that is not there', 'في فولدر مش موجود'),
      body: t('Does `ofstream` create the folder too?', '`ofstream` هتعمل الفولدر كمان؟'),
      code: fsProgram('', cpp`std::ofstream out("backup/a.txt");
std::cout << out.is_open() << fs::exists("backup");`, 'fstream'),
      options: [
        { screen: '11', why: t('It creates files, but never folders.', 'هي بتعمل ملفات، بس عمرها ما بتعمل فولدرات.') },
        { screen: '00', why: t('Opening fails, quietly. Call `fs::create_directories("backup")` first.', 'الفتح بيفشل، ومن غير صوت. نادي `fs::create_directories("backup")` الأول.') },
        { screen: '10', why: t('Without a folder there is no place for the file.', 'من غير فولدر مفيش مكان للملف.') },
      ],
      answer: 1,
    },
    {
      id: 'list',
      kind: 'watch',
      title: t('What is in here?', 'إيه اللي هنا؟'),
      body: t('`fs::directory_iterator` fits into a range `for`. Every item is an entry with a `.path()`.', '`fs::directory_iterator` بتدخل في الـ range `for`. وكل عنصر entry معاه `.path()`.'),
      code: fsProgram('', cpp`fs::create_directory("music");
std::ofstream("music/b.mp3") << "bbb";
std::ofstream("music/a.mp3") << "a";
std::ofstream("music/readme.txt") << "hi";

std::vector<std::string> names;
for (const auto& entry : fs::directory_iterator("music")) {
  names.push_back(entry.path().filename().string());
}
std::sort(names.begin(), names.end());

for (const std::string& name : names) std::cout << name << " ";`, 'algorithm', 'fstream', 'string', 'vector'),
      after: t('The order is not guaranteed, therefore `sort`. To go into all subfolders as well: `fs::recursive_directory_iterator`.', 'الترتيب مش مضمون، عشان كده `sort`. وعشان تدخل كل الفولدرات اللي جوه كمان: `fs::recursive_directory_iterator`.'),
    },
    {
      id: 'size',
      kind: 'code',
      mode: 'write',
      title: t('Who eats up my disk?', 'مين اللي واكل الـ disk؟'),
      body: t('Write `folderSize(folder)`: the total size of all files in it, subfolders included. Entries that are folders have no size: ask `entry.is_regular_file()`. Expected: `9`.', 'اكتب `folderSize(folder)`: مجموع أحجام كل الملفات فيه، والفولدرات اللي جواه كمان. الـ entry اللي هي فولدر ملهاش حجم: اسأل `entry.is_regular_file()`. المتوقع: `9`.'),
      start: fsProgram(cpp`std::uintmax_t folderSize(const fs::path& folder) {
  std::uintmax_t total = 0;

  return total;
}`, cpp`fs::create_directories("work/old");
std::ofstream("work/a.txt") << "12345";
std::ofstream("work/old/b.txt") << "1234";
std::cout << folderSize("work");`, 'cstdint', 'fstream'),
      solution: fsProgram(cpp`std::uintmax_t folderSize(const fs::path& folder) {
  std::uintmax_t total = 0;
  for (const auto& entry : fs::recursive_directory_iterator(folder)) {
    if (entry.is_regular_file()) total += entry.file_size();
  }
  return total;
}`, cpp`fs::create_directories("work/old");
std::ofstream("work/a.txt") << "12345";
std::ofstream("work/old/b.txt") << "1234";
std::cout << folderSize("work");`, 'cstdint', 'fstream'),
      hints: [t('`for (const auto& entry : fs::recursive_directory_iterator(folder))`', '`for (const auto& entry : fs::recursive_directory_iterator(folder))`'), t('`if (entry.is_regular_file()) total += entry.file_size();`', '`if (entry.is_regular_file()) total += entry.file_size();`')],
      check: { cases: [{ output: '9' }], calls: [{ code: 'fs::create_directories("x/y/z"); std::cout << folderSize("x"); std::ofstream("x/y/z/f") << "abc"; std::cout << folderSize("x") << folderSize("x/y/z");', prints: '033' }] },
      done: t('Point it at your downloads folder one day. You will be surprised.', 'جرّبها مرة على فولدر الـ downloads بتاعك. هتتفاجئ.'),
    },
    {
      id: 'backup',
      kind: 'code',
      mode: 'build',
      title: t('Safety first', 'الأمان الأول'),
      body: t('Write `saveSafely(file, text)`: if the file already exists, it is renamed to `….bak` first (an older `.bak` is deleted). Then the new text is written. Useful: `fs::rename(from, to)`, `fs::remove(path)`. Expected: `new / old`.', 'اكتب `saveSafely(file, text)`: لو الملف موجود، اسمه يتغيّر لـ `….bak` الأول (ولو فيه `.bak` قديم يتمسح). وبعدها النص الجديد يتكتب. هينفعوك: `fs::rename(from, to)` و`fs::remove(path)`. المتوقع: `new / old`.'),
      start: fsProgram(cpp`void saveSafely(const std::string& file, const std::string& text) {
  std::ofstream(file) << text;
}

std::string read(const std::string& file) {
  std::ifstream in(file);
  std::string line;
  std::getline(in, line);
  return line;
}`, cpp`saveSafely("notes.txt", "older");
saveSafely("notes.txt", "old");
saveSafely("notes.txt", "new");
std::cout << read("notes.txt") << " / " << read("notes.txt.bak");`, 'fstream', 'string'),
      solution: fsProgram(cpp`void saveSafely(const std::string& file, const std::string& text) {
  std::string backup = file + ".bak";
  if (fs::exists(file)) {
    fs::remove(backup);
    fs::rename(file, backup);
  }
  std::ofstream(file) << text;
}

std::string read(const std::string& file) {
  std::ifstream in(file);
  std::string line;
  std::getline(in, line);
  return line;
}`, cpp`saveSafely("notes.txt", "older");
saveSafely("notes.txt", "old");
saveSafely("notes.txt", "new");
std::cout << read("notes.txt") << " / " << read("notes.txt.bak");`, 'fstream', 'string'),
      hints: [t('`if (fs::exists(file)) { … }`', '`if (fs::exists(file)) { … }`'), t('`fs::remove` on something that is not there does no harm, it just returns `false`.', '`fs::remove` على حاجة مش موجودة مابتضرش، بترجّع `false` بس.')],
      check: { cases: [{ output: 'new / old' }], calls: [{ code: 'saveSafely("q", "1"); std::cout << fs::exists("q.bak") << read("q"); saveSafely("q", "2"); std::cout << read("q.bak") << read("q");', prints: '0112' }] },
      done: t('Should the power fail in the middle of writing, the old version is still there.', 'لو الكهربا قطعت في نص الكتابة، النسخة القديمة لسه موجودة.'),
    },
    {
      id: 'errors',
      kind: 'watch',
      title: t('When it fails', 'لما تفشل'),
      body: t('The functions throw `fs::filesystem_error`. It knows which path it was about.', 'الدوال دي بترمي `fs::filesystem_error`. وهي عارفة المشكلة كانت في أنهي path.'),
      code: fsProgram('', cpp`try {
  std::cout << fs::file_size("ghost.txt");
} catch (const fs::filesystem_error& e) {
  std::cout << "problem with " << e.path1().string();
}`),
      after: t('**Careful with** `fs::remove_all(folder)`: it deletes everything in it, without a recycle bin and without asking. Print the path first and look at it twice.', '**خد بالك من** `fs::remove_all(folder)`: بتمسح كل اللي جواه، من غير سلة مهملات ومن غير ما تسأل. اطبع الـ path الأول وبص عليه مرتين.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`fs::path` takes names apart, `/` joins them.', '`fs::path` بتفك الأسماء، و`/` بتربطها.'),
        t('`exists`, `is_directory`, `file_size` ask.', '`exists` و`is_directory` و`file_size` بيسألوا.'),
        t('`create_directories`, `rename`, `copy_file`, `remove` act.', '`create_directories` و`rename` و`copy_file` و`remove` بيعملوا.'),
        t('`directory_iterator` in a range `for` lists a folder.', '`directory_iterator` في range `for` بتعرض الفولدر.'),
      ],
      next: t('Next: talking to a program before it even starts.', 'اللي جاي: تكلّم البرنامج قبل ما يبدأ أصلًا.'),
    },
  ],
};
