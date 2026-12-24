import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

const main = mainWith('string');

export const strings: Lesson = {
  id: 'w4-l2',
  title: t('Strings: search, cut and replace', 'الـ strings: دوّر وقص وبدّل'),
  shortTitle: 'Strings',
  goal: t('Find things inside text, cut pieces out, and turn text into numbers and back.', 'دوّر جوه النص، وقص منه حتت، وحوّل النص لأرقام والعكس.'),
  xp: 65,
  steps: [
    {
      id: 'positions',
      kind: 'watch',
      title: t('Text has numbers too', 'النص كمان ليه أرقام'),
      body: t('Each character has a position that starts at 0, like in an array. Spaces count. Watch the marked letters in Memory.', 'كل حرف ليه مكان بيبدأ من 0، زي الـ array. والمسافات بتتعد. بص على الحروف المتعلّمة في الذاكرة.'),
      code: main`
std::string city = "New Cairo";
std::cout << city[0] << "\n";
std::cout << city[4] << "\n";
city[0] = 'n';
std::cout << city.size() << "\n";
std::cout << city.back();`,
      after: t('`.front()`, `.back()`, `.empty()`, `.push_back(\'!\')` and `.pop_back()` work as they do on a vector.', '`.front()` و`.back()` و`.empty()` و`.push_back(\'!\')` و`.pop_back()` شغالين زي الـ vector بالظبط.'),
    },
    {
      id: 'find',
      kind: 'idea',
      title: t('Where is it?', 'هي فين؟'),
      body: p(
        [
          '`.find("...")` answers with the **position** where the text starts.',
          'And if it is not there? It answers with a special number called `std::string::npos`, "no position". Always check for it before using the answer.',
        ],
        [
          '`.find("...")` بترد بـ **المكان** اللي النص بيبدأ عنده.',
          'ولو مش موجود؟ بترد برقم خاص اسمه `std::string::npos`، يعني "مفيش مكان". اتأكد منه دايمًا قبل ما تستخدم الإجابة.',
        ],
      ),
      code: main`
std::string email = "nour@example.com";
std::cout << email.find("@") << "\n";
if (email.find(" ") == std::string::npos) {
  std::cout << "No spaces. Good.";
}`,
    },
    {
      id: 'zero-is-true',
      kind: 'predict',
      title: t('Does it contain "cat"?', 'فيها "cat"؟'),
      body: t('It looks reasonable. Be suspicious.', 'شكلها منطقي. بس شك فيها.'),
      code: main`
std::string text = "cat food";
if (text.find("cat")) {
  std::cout << "yes";
} else {
  std::cout << "no";
}`,
      options: [
        { screen: 'yes', why: t('`find` does not answer yes or no. It answers **where**, and here that is position 0. In an `if`, 0 means false!', '`find` مش بترد بأيوة أو لأ. بترد **فين**، وهنا المكان 0. والـ 0 جوه `if` يعني false!') },
        { screen: 'no', why: t('"cat" is at position 0, and 0 counts as false. Write `text.find("cat") != std::string::npos`.', '"cat" في المكان 0، والـ 0 بتتحسب false. اكتب `text.find("cat") != std::string::npos`.') },
      ],
      answer: 1,
    },
    {
      id: 'substr',
      kind: 'anatomy',
      title: t('Cut a piece out', 'قص حتة'),
      body: t('`.substr` copies part of the text. The original does not change. From `"2025-03-17"`:', '`.substr` بتنسخ جزء من النص، والأصل مش بيتغير. من `"2025-03-17"`:'),
      parts: [
        { code: 'date', name: t('From this text', 'من النص ده'), says: t('It keeps all its characters.', 'كل حروفه بتفضل مكانها.') },
        { code: '.substr(', name: t('Take a part', 'خد حتة'), says: t('Short for **substring**, a piece of a string.', 'اختصار substring، يعني حتة من نص.') },
        { code: '5', name: t('Start here', 'ابدأ من هنا'), says: t('A position. Character 5 is the first digit of the month.', 'رقم مكان. الحرف رقم 5 هو أول رقم في الشهر.') },
        { code: ', 2', name: t('How many', 'كام حرف'), says: t('**Not** "until where". It is a count. Leave it out to take everything to the end.', '**مش** "لحد فين". ده عدد. ولو سبته هتاخد لحد الآخر.') },
        { code: ')', name: t('The answer', 'الإجابة'), says: t('A new `std::string`: `"03"`.', '`std::string` جديدة: `"03"`.') },
      ],
    },
    {
      id: 'email',
      kind: 'code',
      mode: 'write',
      title: t('Split an email', 'اقسم الإيميل'),
      body: t('Read an email address. Print the user and the site on two lines:\n\n`nour`\n`example.com`\n\nIf there is no `@`, print only `Not an email`.', 'اقرا إيميل. واطبع اسم اليوزر والموقع في سطرين:\n\n`nour`\n`example.com`\n\nولو مفيش `@`، اطبع `Not an email` بس.'),
      start: main`
std::string email;
std::cin >> email;
`,
      input: 'nour@example.com',
      solution: main`
std::string email;
std::cin >> email;
std::size_t at = email.find('@');
if (at == std::string::npos) {
  std::cout << "Not an email";
} else {
  std::cout << email.substr(0, at) << "\n";
  std::cout << email.substr(at + 1);
}`,
      hints: [
        t('Keep the position: `std::size_t at = email.find(\'@\');`', 'احتفظ بالمكان: `std::size_t at = email.find(\'@\');`'),
        t('Before the `@` there are exactly `at` characters: `email.substr(0, at)`. After it: `email.substr(at + 1)`.', 'قبل الـ `@` فيه `at` حرف بالظبط: `email.substr(0, at)`. وبعدها: `email.substr(at + 1)`.'),
      ],
      check: { cases: [{ input: 'nour@example.com', output: 'nour\nexample.com' }, { input: 'a@b', output: 'a\nb' }, { input: 'hello', output: 'Not an email' }] },
      done: t('`std::size_t` matters here: `npos` is so big that it does not fit in an `int`.', '`std::size_t` هنا مهمة: `npos` رقم كبير لدرجة إنه مايدخلش في `int`.'),
    },
    {
      id: 'edit',
      kind: 'watch',
      title: t('Change it in place', 'عدّل في مكانه'),
      body: t('These three change the text itself. Follow it in Memory.', 'التلاتة دول بيغيّروا النص نفسه. تابعه في الذاكرة.'),
      code: main`
std::string s = "I like tea";
s.replace(7, 3, "coffee");
s.insert(2, "really ");
s.erase(0, 2);
std::cout << s;`,
      after: t('`replace(where, how many, new text)`, `insert(where, text)`, `erase(where, how many)`. Always position first.', '`replace(فين, كام حرف, النص الجديد)` و`insert(فين, النص)` و`erase(فين, كام حرف)`. المكان دايمًا الأول.'),
    },
    {
      id: 'censor',
      kind: 'code',
      mode: 'write',
      title: t('Replace every one', 'بدّل كله'),
      body: t('Write `replaceAll(text, from, to)`. It returns the text with **every** `from` replaced by `to`.\n\n`replaceAll("a-b-c", "-", " + ")` gives `a + b + c`.', 'اكتب `replaceAll(text, from, to)`. بترجع النص و**كل** `from` فيه بقت `to`.\n\n`replaceAll("a-b-c", "-", " + ")` ترجع `a + b + c`.'),
      start: program(cpp`std::string replaceAll(std::string text, const std::string& from, const std::string& to) {
  // Find, replace, and look again after it
  return text;
}`, cpp`std::cout << replaceAll("a-b-c", "-", " + ");`, 'string'),
      solution: program(cpp`std::string replaceAll(std::string text, const std::string& from, const std::string& to) {
  std::size_t at = text.find(from);
  while (at != std::string::npos) {
    text.replace(at, from.size(), to);
    at = text.find(from, at + to.size());
  }
  return text;
}`, cpp`std::cout << replaceAll("a-b-c", "-", " + ");`, 'string'),
      hints: [
        t('`while (at != std::string::npos)`: replace, then look for the next one.', '`while (at != std::string::npos)`: بدّل، وبعدين دوّر على اللي بعدها.'),
        t('`text.find(from, start)` begins looking at `start`. Start after the text you just put in, or replacing `a` with `aa` never ends.', '`text.find(from, start)` بتبدأ تدوّر من `start`. ابدأ بعد النص اللي لسه حاطّه، وإلا تبديل `a` بـ `aa` مش هيخلص أبدًا.'),
      ],
      check: {
        cases: [{ output: 'a + b + c' }],
        calls: [
          { code: 'std::cout << replaceAll("banana", "an", "o");', prints: 'booa' },
          { code: 'std::cout << replaceAll("aaa", "a", "aa");', prints: 'aaaaaa' },
          { code: 'std::cout << replaceAll("nothing", "x", "y");', prints: 'nothing' },
        ],
      },
      done: t('You just wrote the "Replace all" button of a text editor.', 'إنت لسه كاتب زرار "Replace all" بتاع أي محرر نصوص.'),
    },
    {
      id: 'numbers',
      kind: 'predict',
      title: t('Number or text?', 'رقم ولا نص؟'),
      body: t('Both variables look like 12.', 'المتغيرين شكلهم 12.'),
      code: main`
std::string a = "12";
int b = 12;
std::cout << a + std::to_string(b) << " " << std::stoi(a) + b;`,
      options: [
        { screen: '24 24', why: t('`std::to_string(b)` makes text. Text plus text is glued together.', '`std::to_string(b)` بتعمل نص. ونص + نص بيلزقوا في بعض.') },
        { screen: '1212 24', why: t('`to_string`: number to text, glued. `stoi` (string to int): text to number, added. For decimals there is `std::stod`.', '`to_string`: رقم لنص، فبيلزق. و`stoi` (string to int): نص لرقم، فبيجمع. ولو كسور فيه `std::stod`.') },
        { screen: '1212 1212', why: t('`std::stoi(a)` is a real `int`, so `+` adds.', '`std::stoi(a)` رقم `int` بجد، فالـ `+` بتجمع.') },
      ],
      answer: 1,
    },
    {
      id: 'split',
      kind: 'code',
      mode: 'build',
      title: t('split: one text, many pieces', 'split: نص واحد وحتت كتير'),
      body: t('Write `split(text, mark)`. It cuts the text at every `mark` and returns the pieces in a vector.\n\n`split("red,green,blue", \',\')` gives 3 words. Then `main` prints them on separate lines.', 'اكتب `split(text, mark)`. بتقص النص عند كل `mark` وترجع الحتت في vector.\n\n`split("red,green,blue", \',\')` بترجع 3 كلمات. و`main` بتطبعهم في سطور منفصلة.'),
      start: program(cpp`// Write split here`, cpp`for (const auto& word : split("red,green,blue", ',')) {
  std::cout << word << "\n";
}`, 'string', 'vector'),
      solution: program(cpp`std::vector<std::string> split(const std::string& text, char mark) {
  std::vector<std::string> parts;
  std::string current;
  for (char c : text) {
    if (c == mark) {
      parts.push_back(current);
      current = "";
    } else {
      current += c;
    }
  }
  parts.push_back(current);
  return parts;
}`, cpp`for (const auto& word : split("red,green,blue", ',')) {
  std::cout << word << "\n";
}`, 'string', 'vector'),
      hints: [
        t('`std::vector<std::string> split(const std::string& text, char mark)`', '`std::vector<std::string> split(const std::string& text, char mark)`'),
        t('Collect letters in `current`. At a `mark`, add `current` to the list and empty it.', 'اجمع الحروف في `current`. ولما تقابل `mark` ضيفها للقايمة وفضّيها.'),
        t('After the loop one piece is still waiting in `current`.', 'بعد الـ loop لسه فيه حتة مستنية في `current`.'),
      ],
      check: {
        cases: [{ output: 'red\ngreen\nblue' }],
        calls: [
          { code: "std::cout << split(\"one\", ',').size();", prints: '1' },
          { code: "std::cout << split(\"10:45:30\", ':')[1];", prints: '45' },
          { code: "std::cout << split(\"a,,b\", ',').size();", prints: '3' },
        ],
      },
      done: t('Files, web addresses, chat commands: almost all of them are read by cutting text like this.', 'الملفات وعناوين المواقع وأوامر الشات: تقريبًا كلها بتتقري بتقطيع النص كده.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`find` tells you where. Compare it with `std::string::npos`.', '`find` بتقولك فين. وقارنها بـ `std::string::npos`.'),
        t('`substr(start, count)` copies a piece.', '`substr(start, count)` بتنسخ حتة.'),
        t('`replace`, `insert` and `erase` change the text itself.', '`replace` و`insert` و`erase` بيغيّروا النص نفسه.'),
        t('`std::to_string` and `std::stoi` go between numbers and text.', '`std::to_string` و`std::stoi` بينقلوك بين الأرقام والنصوص.'),
      ],
      next: t('Next: what a letter really is, and the old kind of text you will meet in other people\'s code.', 'اللي جاي: الحرف أصلًا إيه، والنصوص القديمة اللي هتقابلها في كود غيرك.'),
    },
  ],
};
