import type { Lesson } from '../types.ts';
import { cpp, files, mainWith, p, program, t } from '../write.ts';

export const stringStreams: Lesson = {
  id: 'c13-sstream',
  title: t('Text as a stream', 'النص كإنه stream'),
  shortTitle: 'String streams',
  goal: t('Take lines apart and build texts with `<sstream>`.', 'فك السطور وابني نصوص بـ `<sstream>`.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('cin and cout without screen', 'cin وcout من غير شاشة'),
      body: p(
        [
          'You already know how comfortable `>>` is: it skips spaces and turns text into numbers. Would it not be nice to use it on **any text**? And `<<`, but the result lands in a string?',
          '- `std::istringstream in("12 apples");` → read **out of** a text\n- `std::ostringstream out;` → write **into** a text, then `out.str()`\n- `std::stringstream` → both',
        ],
        [
          'إنت عارف `>>` مريحة قد إيه: بتفوّت المسافات وبتحوّل النص لأرقام. مش كان هيبقى حلو تستخدمها على **أي نص**؟ و`<<` بس النتيجة تنزل في string؟',
          '- `std::istringstream in("12 apples");` ← اقرا **من** نص\n- `std::ostringstream out;` ← اكتب **جوه** نص، وبعدها `out.str()`\n- `std::stringstream` ← الاتنين',
        ],
      ),
    },
    {
      id: 'in',
      kind: 'watch',
      title: t('Take a line apart', 'فك السطر'),
      body: t('Watch in memory what is still waiting in `in`.', 'شوف في الذاكرة إيه اللي لسه مستني جوه `in`.'),
      code: mainWith('sstream', 'string')`std::istringstream in("move 10 20");
std::string command;
int x = 0;
int y = 0;

in >> command >> x >> y;
std::cout << command << " to " << x + y;`,
      after: t('Text and numbers from one line, without looking for a single space yourself.', 'نص وأرقام من سطر واحد، من غير ما تدوّر على مسافة واحدة بنفسك.'),
    },
    {
      id: 'out',
      kind: 'watch',
      title: t('Build a text', 'ابني نص'),
      body: t('Everything from `<iomanip>` works here as well: exactly what `std::to_string` lacks.', 'كل حاجة في `<iomanip>` شغالة هنا برضه: وده بالظبط اللي ناقص `std::to_string`.'),
      code: program(cpp`std::string money(double amount) {
  std::ostringstream out;
  out << std::fixed << std::setprecision(2) << amount << " EGP";
  return out.str();
}`, cpp`std::string bill = money(49.5);
std::cout << bill << " (" << bill.size() << " characters)";`, 'iomanip', 'sstream', 'string'),
      after: t('`std::to_string(49.5)` would give `49.500000`.', '`std::to_string(49.5)` كانت هتدي `49.500000`.'),
    },
    {
      id: 'sum',
      kind: 'code',
      mode: 'write',
      title: t('How many on each line?', 'كام رقم في كل سطر؟'),
      body: t('For every input line print the **sum** of its numbers. With `std::cin >> x` you would not notice where a line ends. So: `getline`, then a stream on that line.', 'لكل سطر داخل اطبع **مجموع** الأرقام اللي فيه. مع `std::cin >> x` مش هتاخد بالك السطر خلص فين. يبقى: `getline`، وبعدها stream على السطر ده.'),
      start: mainWith('sstream', 'string')`std::string line;
while (std::getline(std::cin, line)) {
  int sum = 0;

  std::cout << sum << "\n";
}`,
      solution: mainWith('sstream', 'string')`std::string line;
while (std::getline(std::cin, line)) {
  int sum = 0;
  std::istringstream in(line);
  int x = 0;
  while (in >> x) sum += x;
  std::cout << sum << "\n";
}`,
      input: '1 2 3\n10\n5 5',
      hints: [t('`std::istringstream in(line);`', '`std::istringstream in(line);`'), t('`while (in >> x) sum += x;`', '`while (in >> x) sum += x;`')],
      check: { cases: [{ input: '1 2 3\n10\n5 5', output: '6\n10\n10' }, { input: '-4 4\n\n7', output: '0\n0\n7' }] },
      done: t('This pair, `getline` outside and `istringstream` inside, solves nearly every input format.', 'الاتنين دول، `getline` بره و`istringstream` جوه، بيحلوا تقريبًا أي شكل إدخال.'),
    },
    {
      id: 'comma',
      kind: 'watch',
      title: t('Split at commas', 'قسّم عند الفاصلة'),
      body: t('`std::getline` takes a third argument: where to stop. Then it does not read lines but pieces.', '`std::getline` بتاخد حاجة تالتة: تقف عند إيه. وساعتها بتقرا حتت مش سطور.'),
      code: mainWith('sstream', 'string')`std::istringstream in("Nour,17,New Cairo");
std::string field;

while (std::getline(in, field, ',')) {
  std::cout << "[" << field << "]";
}`,
      after: t('The space in `New Cairo` stays. Tables in this form are called **CSV**; Excel can save them.', 'المسافة في `New Cairo` فضلت. والجداول بالشكل ده اسمها **CSV**، وExcel بيعرف يحفظها.'),
    },
    {
      id: 'csv',
      kind: 'code',
      mode: 'build',
      title: t('Read a table', 'اقرا جدول'),
      body: t('`shop.csv` contains `name,price,count`. Write `readItem(line)`, which makes an `Item` out of one line. `main` adds up the value of the stock. Expected: `3 items, 170.5`.', '`shop.csv` فيه `name,price,count`. اكتب `readItem(line)` اللي بتعمل `Item` من سطر واحد. و`main` بتجمع قيمة المخزون. المتوقع: `3 items, 170.5`.'),
      start: files({
        'main.cpp': program(cpp`struct Item {
  std::string name;
  double price = 0;
  int count = 0;
};

Item readItem(const std::string& line) {
  Item item;

  return item;
}`, cpp`std::ifstream in("shop.csv");
std::string line;
int items = 0;
double value = 0;
while (std::getline(in, line)) {
  Item item = readItem(line);
  items++;
  value += item.price * item.count;
}
std::cout << items << " items, " << value;`, 'fstream', 'sstream', 'string'),
        'shop.csv': 'pen,2.5,40\nnote book,20,3\nlamp,10.5,1',
      }),
      solution: files({
        'main.cpp': program(cpp`struct Item {
  std::string name;
  double price = 0;
  int count = 0;
};

Item readItem(const std::string& line) {
  Item item;
  std::istringstream in(line);
  std::string field;
  std::getline(in, item.name, ',');
  std::getline(in, field, ',');
  item.price = std::stod(field);
  std::getline(in, field, ',');
  item.count = std::stoi(field);
  return item;
}`, cpp`std::ifstream in("shop.csv");
std::string line;
int items = 0;
double value = 0;
while (std::getline(in, line)) {
  Item item = readItem(line);
  items++;
  value += item.price * item.count;
}
std::cout << items << " items, " << value;`, 'fstream', 'sstream', 'string'),
        'shop.csv': 'pen,2.5,40\nnote book,20,3\nlamp,10.5,1',
      }),
      hints: [t('The name directly: `std::getline(in, item.name, \',\');`', 'الاسم على طول: `std::getline(in, item.name, \',\');`'), t('The others into a text first, then `std::stod(field)` and `std::stoi(field)`.', 'والباقي في نص الأول، وبعدها `std::stod(field)` و`std::stoi(field)`.')],
      check: { cases: [{ output: '3 items, 170.5' }], calls: [{ code: 'Item a = readItem("a b,1.25,8"); std::cout << a.name << "|" << a.price << "|" << a.count;', prints: 'a b|1.25|8' }] },
      done: t('File → line → stream → fields. You can now read what other programs write.', 'ملف ← سطر ← stream ← خانات. دلوقتي بتعرف تقرا اللي برامج تانية بتكتبه.'),
    },
    {
      id: 'reuse',
      kind: 'predict',
      title: t('Used a second time', 'استخدمها تاني'),
      body: t('The stream is used again for a second text. Does it work?', 'الـ stream بتتستخدم تاني لنص تاني. هتشتغل؟'),
      code: mainWith('sstream', 'string')`std::istringstream in("5");
int a = 0;
int b = 0;
in >> a;
in >> b;        // nothing left: failed
in.str("7");
in >> b;
std::cout << a << b;`,
      options: [
        { screen: '57', why: t('The text is new, but the stream still remembers that it failed.', 'النص جديد، بس الـ stream لسه فاكرة إنها فشلت.') },
        { screen: '50', why: t('A stream that has failed refuses everything until `in.clear()`. Simplest: make a new one each time.', 'الـ stream اللي فشلت بترفض أي حاجة لحد `in.clear()`. والأسهل: اعمل واحدة جديدة كل مرة.') },
        { screen: '55', why: t('`b` was never given the 5.', '`b` عمرها ما خدت الـ 5.') },
      ],
      answer: 1,
    },
    {
      id: 'ostream',
      kind: 'code',
      mode: 'write',
      title: t('One function for every target', 'دالة واحدة لأي مكان'),
      body: t('Screen, file and string stream are all a `std::ostream`. Write `print(out, words)`: the words with `, ` between them. It must work for all of them. Expected: `a, b, c` and then `7`.', 'الشاشة والملف والـ string stream كلهم `std::ostream`. اكتب `print(out, words)`: الكلمات وبينهم `, `. ولازم تشتغل مع أي واحد فيهم. المتوقع: `a, b, c` وبعدها `7`.'),
      start: program(cpp`void print(std::ostream& out, const std::vector<std::string>& words) {

}`, cpp`std::vector<std::string> words{"a", "b", "c"};
print(std::cout, words);

std::ostringstream text;
print(text, words);
std::cout << "\n" << text.str().size();`, 'sstream', 'string', 'vector'),
      solution: program(cpp`void print(std::ostream& out, const std::vector<std::string>& words) {
  for (std::size_t i = 0; i < words.size(); i++) {
    if (i > 0) out << ", ";
    out << words[i];
  }
}`, cpp`std::vector<std::string> words{"a", "b", "c"};
print(std::cout, words);

std::ostringstream text;
print(text, words);
std::cout << "\n" << text.str().size();`, 'sstream', 'string', 'vector'),
      hints: [t('Write to `out`, not to `std::cout`.', 'اكتب في `out` مش في `std::cout`.'), t('The comma in front of every word but the first.', 'الفاصلة قبل كل كلمة ماعدا الأولى.')],
      check: { cases: [{ output: 'a, b, c\n7' }], calls: [{ code: 'std::ostringstream o; print(o, {}); print(o, {"x"}); std::cout << "[" << o.str() << "]";', prints: '[x]' }] },
      done: t('That makes it testable too: print into a string and compare. The families from chapter 10 at work.', 'وكده بقت تتختبر كمان: اطبع في string وقارن. عيلة فصل 10 وهي شغالة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::istringstream` reads out of a text.', '`std::istringstream` بتقرا من نص.'),
        t('`std::ostringstream` builds one, `.str()` hands it out.', '`std::ostringstream` بتبني نص، و`.str()` بتديهولك.'),
        t('`std::getline(in, field, \',\')` splits.', '`std::getline(in, field, \',\')` بتقسّم.'),
        t('Take `std::ostream&` as a parameter, and every target fits.', 'خد `std::ostream&` كـ parameter، وأي مكان ينفع.'),
      ],
      next: t('Next: folders, names and sizes.', 'اللي جاي: فولدرات وأسماء وأحجام.'),
    },
  ],
};
