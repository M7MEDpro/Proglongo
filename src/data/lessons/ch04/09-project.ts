import type { Lesson } from '../types.ts';
import { cpp, program, t } from '../write.ts';

const COUNT = cpp`int countWords(const std::string& text) {
  int words = 0;
  bool inside = false;
  for (std::size_t i = 0; i < text.size(); i++) {
    if (text[i] == ' ') {
      inside = false;
    } else if (!inside) {
      inside = true;
      words++;
    }
  }
  return words;
}`;

const TITLE = cpp`std::string titled(std::string text) {
  for (std::size_t i = 0; i < text.size(); i++) {
    bool first = i == 0 || text[i - 1] == ' ';
    int letter = first ? std::toupper(text[i]) : std::tolower(text[i]);
    text[i] = static_cast<char>(letter);
  }
  return text;
}`;

const MIRROR = cpp`std::string lettersOnly(const std::string& text) {
  std::string clean;
  for (std::size_t i = 0; i < text.size(); i++) {
    if (std::isalpha(text[i])) {
      clean += static_cast<char>(std::tolower(text[i]));
    }
  }
  return clean;
}

bool isMirror(const std::string& text) {
  std::string clean = lettersOnly(text);
  std::string back;
  for (std::size_t i = 0; i < clean.size(); i++) {
    back = clean[i] + back;
  }
  return clean == back;
}`;

const SECRET = cpp`std::string secret(std::string text, int shift = 3) {
  for (std::size_t i = 0; i < text.size(); i++) {
    if (std::islower(text[i])) {
      int place = (text[i] - 'a' + shift + 26) % 26;
      text[i] = static_cast<char>('a' + place);
    }
  }
  return text;
}`;

const all = (functions: string[], body: string) => program(functions.join('\n\n'), body, 'string', 'cctype');

export const textToolkit: Lesson = {
  id: 'w3-l4',
  title: t('Project: a text toolkit', 'مشروع: عدة شغل للنصوص'),
  shortTitle: 'Project: text toolkit',
  goal: t('Build a small set of useful functions, then a program that puts them to work.', 'ابني مجموعة دوال مفيدة، وبعدين برنامج يشغّلهم كلهم.'),
  xp: 130,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('One tool at a time', 'أداة أداة'),
      body: t('The finished program reads a command and a line of text:\n\n`count` how many words\n`title` Every Word Gets A Capital\n`mirror` does it read the same backwards?\n`secret` a hidden message\n\nWritten in one piece this would be a mess. So we make four small functions and test each one **alone** before moving on.\n\nIn these steps `main` is your test bench: call your function there with anything you like. When you press Run, we also call it with values of our own.', 'البرنامج في الآخر هيقرا أمر وسطر كلام:\n\n`count` فيه كام كلمة\n`title` أول حرف في كل كلمة كابيتال\n`mirror` بيتقري من ورا زي من قدام؟\n`secret` رسالة سرية\n\nلو اتكتب كله حتة واحدة هيبقى زحمة. فهنعمل أربع دوال صغيرة، ونجرب كل واحدة **لوحدها** قبل ما نكمّل.\n\nفي الخطوات دي `main` هي مكان التجارب بتاعك: نادي دالتك هناك بأي حاجة تعجبك. ولما تدوس Run إحنا كمان هنناديها بقيم من عندنا.'),
    },
    {
      id: 'count',
      kind: 'code',
      mode: 'build',
      title: t('Tool 1: count words', 'أداة 1: عِد الكلام'),
      body: t('Write `int countWords(const std::string& text)`.\n\nCounting spaces is not enough: people type two in a row, or leave one at the end. Count the places where a word **starts**.', 'اكتب `int countWords(const std::string& text)`.\n\nعدّ المسافات مش كفاية: الناس بتكتب مسافتين ورا بعض، أو تسيب واحدة في الآخر. عِد الأماكن اللي الكلمة **بتبدأ** فيها.'),
      start: all([cpp`// Write countWords here`], cpp`std::cout << countWords("to be or not to be");`),
      solution: all([COUNT], cpp`std::cout << countWords("to be or not to be");`),
      hints: [
        t('Keep a `bool inside`: am I in the middle of a word right now?', 'خلي عندك `bool inside`: أنا دلوقتي في نص كلمة؟'),
        t('A space sets it to `false`. Any other character while it is `false` means a new word: count it, and set `inside` to `true`.', 'المسافة بتخليها `false`. وأي حرف تاني وهي `false` يعني كلمة جديدة: عِدها، وخلي `inside` بـ `true`.'),
      ],
      check: { calls: [
        { code: 'std::cout << countWords("to be or not to be");', prints: '6' },
        { code: 'std::cout << countWords("  hello   world ");', prints: '2' },
        { code: 'std::cout << countWords("") << countWords("   ") << countWords("one");', prints: '001' },
      ] },
      done: t('Empty text, extra spaces, one word: all correct. Those are the cases that break most first attempts.', 'نص فاضي، ومسافات زيادة، وكلمة واحدة: كله صح. ودي الحالات اللي بتوقّع معظم المحاولات الأولى.'),
    },
    {
      id: 'title',
      kind: 'code',
      mode: 'build',
      from: 'count',
      title: t('Tool 2: title case', 'أداة 2: عناوين'),
      body: t('Add `titled`. It returns the text with a capital at the start of every word and small letters everywhere else.\n\n`the LORD of the rings` becomes `The Lord Of The Rings`', 'ضيف `titled`. بترجع النص وأول حرف في كل كلمة كابيتال، والباقي سمول.\n\n`the LORD of the rings` تبقى `The Lord Of The Rings`'),
      start: '',
      solution: all([COUNT, TITLE], cpp`std::cout << titled("the LORD of the rings");`),
      hints: [
        t('You will change it and return it, so take a copy: `std::string titled(std::string text)`.', 'هتعدّله وترجعه، فخد نسخة: `std::string titled(std::string text)`.'),
        t('A letter starts a word if `i == 0`, or if `text[i - 1]` is a space. The order matters: check `i == 0` first.', 'الحرف بداية كلمة لو `i == 0`، أو لو `text[i - 1]` مسافة. والترتيب بيفرق: اسأل عن `i == 0` الأول.'),
      ],
      check: { calls: [
        { code: 'std::cout << titled("the LORD of the rings");', prints: 'The Lord Of The Rings' },
        { code: 'std::cout << titled("a") << titled("") << titled("x  y");', prints: 'AX  Y' },
      ] },
      done: t('If `i` is 0, `||` stops before looking at `text[-1]`. The short circuit from chapter 2 just saved you.', 'لو `i` بصفر، الـ `||` بتقف قبل ما تبص على `text[-1]`. الـ short circuit بتاع الفصل التاني لسه منقذك.'),
    },
    {
      id: 'mirror',
      kind: 'code',
      mode: 'build',
      from: 'title',
      title: t('Tool 3: mirror text', 'أداة 3: كلام المراية'),
      body: t('`Never odd or even` reads the same backwards, if you ignore spaces and capitals. Add two functions:\n- `lettersOnly` returns only the letters, all small: `neveroddoreven`\n- `isMirror` returns true if that reads the same both ways', '`Never odd or even` بتتقري من ورا زي من قدام، لو طنّشت المسافات والكابيتال. ضيف دالتين:\n- `lettersOnly` ترجع الحروف بس وكلها سمول: `neveroddoreven`\n- `isMirror` ترجع true لو ده بيتقري زي بعضه من الناحيتين'),
      start: '',
      solution: all([COUNT, TITLE, MIRROR], cpp`std::cout << lettersOnly("Never odd or even") << "\n";
std::cout << isMirror("Never odd or even");`),
      hints: [
        t('`lettersOnly`: start with an empty `std::string`, and add a letter with `+=` when `std::isalpha` says yes.', '`lettersOnly`: ابدأ بـ `std::string` فاضية، وزود الحرف بـ `+=` لما `std::isalpha` تقول آه.'),
        t('`isMirror`: clean it, turn it around, compare. Your `reversed` from the last lesson works here.', '`isMirror`: نضّفها، اقلبها، قارن. و`reversed` بتاعتك من الدرس اللي فات تنفع هنا.'),
      ],
      check: { calls: [
        { code: 'std::cout << lettersOnly("A b, C!") << lettersOnly("42");', prints: 'abc' },
        { code: 'std::cout << isMirror("Never odd or even") << isMirror("Hello") << isMirror("Was it a car or a cat I saw?");', prints: '101' },
        { code: 'std::cout << isMirror("ab") << isMirror("x");', prints: '01' },
      ] },
      done: t('Splitting it in two made both halves easy, and `lettersOnly` can be tested without `isMirror`.', 'لما قسمتها اتنين كل نص بقى سهل، وتقدر تجرب `lettersOnly` من غير `isMirror`.'),
    },
    {
      id: 'secret',
      kind: 'code',
      mode: 'build',
      from: 'mirror',
      title: t('Tool 4: secret messages', 'أداة 4: رسايل سرية'),
      body: t('Julius Caesar hid his letters by moving each one 3 places: `a` becomes `d`, and `z` wraps around to `c`.\n\nAdd `secret(text, shift)`, where `shift` is **3 unless told otherwise**. Change only small letters. Moving by `-3` must bring the message back.', 'يوليوس قيصر كان بيخبّي رسايله بإنه يحرّك كل حرف 3 أماكن: الـ `a` تبقى `d`، والـ `z` تلف وتبقى `c`.\n\nضيف `secret(text, shift)`، و`shift` تبقى **3 إلا لو اتقال غير كده**. غيّر الحروف السمول بس. ولو حرّكت بـ `-3` الرسالة لازم ترجع.'),
      start: '',
      solution: all([COUNT, TITLE, MIRROR, SECRET], cpp`std::string hidden = secret("meet me at the zoo");
std::cout << hidden << "\n";
std::cout << secret(hidden, -3);`),
      hints: [
        t('`text[i] - \'a\'` is the place of the letter, from 0 to 25.', '`text[i] - \'a\'` هي مكان الحرف، من 0 لـ 25.'),
        t('Add the shift and wrap with `% 26`. For negative shifts add 26 first: `(place + shift + 26) % 26`.', 'زود الـ shift ولف بـ `% 26`. وعشان السالب زود 26 الأول: `(place + shift + 26) % 26`.'),
        t('Going back to a letter: `static_cast<char>(\'a\' + place)`.', 'عشان ترجع لحرف: `static_cast<char>(\'a\' + place)`.'),
      ],
      check: { calls: [
        { code: 'std::cout << secret("abc xyz");', prints: 'def abc' },
        { code: 'std::cout << secret("def abc", -3) << secret("Hi!", 1);', prints: 'abc xyzHj!' },
        { code: 'std::cout << secret(secret("meet me at the zoo", 10), -10);', prints: 'meet me at the zoo' },
      ] },
      done: t('A default value, a copy to work on, and letters treated as numbers. Send someone a message and see if they crack it.', 'قيمة افتراضية، ونسخة تشتغل عليها، وحروف بنتعامل معاها كأرقام. ابعت رسالة لحد وشوف هيفكها ولا لأ.'),
    },
    {
      id: 'program',
      kind: 'code',
      mode: 'build',
      from: 'secret',
      title: t('Put it all together', 'ركّب كله مع بعض'),
      body: t('Now replace what is in `main`. Read a command, then the rest of the line, and print the result:\n- `count` prints the number of words\n- `title` prints the title\n- `mirror` prints `yes` or `no`\n- `secret` prints the hidden message\n- anything else prints `Unknown command`', 'دلوقتي بدّل اللي جوه `main`. اقرا أمر، وبعدين باقي السطر، واطبع النتيجة:\n- `count` تطبع عدد الكلمات\n- `title` تطبع العنوان\n- `mirror` تطبع `yes` أو `no`\n- `secret` تطبع الرسالة السرية\n- أي حاجة تانية تطبع `Unknown command`'),
      start: '',
      input: 'title hello from cairo',
      solution: all([COUNT, TITLE, MIRROR, SECRET], cpp`std::string command;
std::string text;
std::cin >> command;
std::getline(std::cin >> std::ws, text);
if (command == "count") {
  std::cout << countWords(text);
} else if (command == "title") {
  std::cout << titled(text);
} else if (command == "mirror") {
  std::cout << (isMirror(text) ? "yes" : "no");
} else if (command == "secret") {
  std::cout << secret(text);
} else {
  std::cout << "Unknown command";
}`),
      hints: [
        t('`std::cin >> command;` then `std::getline(std::cin >> std::ws, text);`', '`std::cin >> command;` وبعدها `std::getline(std::cin >> std::ws, text);`'),
        t('An `if` / `else if` chain, with one call in each branch.', 'سلسلة `if` / `else if`، وفي كل فرع نداء واحد.'),
      ],
      check: { cases: [
        { input: 'title hello from cairo', output: 'Hello From Cairo' },
        { input: 'count to be or not to be', output: '6' },
        { input: 'mirror Never odd or even', output: 'yes' },
        { input: 'mirror not this one', output: 'no' },
        { input: 'secret meet me at the zoo', output: 'phhw ph dw wkh crr' },
        { input: 'dance now', output: 'Unknown command' },
      ] },
      done: t('Read your `main` out loud. It almost sounds like the description of the program. That is what good functions do.', 'اقرا `main` بصوت عالي. تقريبًا بتوصف البرنامج بالكلام. وده اللي الدوال الكويسة بتعمله.'),
    },
    {
      id: 'yours',
      kind: 'code',
      mode: 'play',
      from: 'program',
      title: t('Add your own tool', 'ضيف أداة من عندك'),
      body: t('The kit is easy to extend: one new function, and one new `else if`. Ideas:\n- `loud` turns everything into capitals\n- `vowels` counts a, e, i, o, u\n- `reveal` undoes `secret`\n- `longest` finds the longest word', 'العدة سهل تكبر: دالة جديدة، و`else if` جديدة. كام فكرة:\n- `loud` تخلي كله كابيتال\n- `vowels` تعد a وe وi وo وu\n- `reveal` تفك `secret`\n- `longest` تجيب أطول كلمة'),
      start: '',
      input: 'reveal phhw ph dw wkh crr',
      solution: all([SECRET], cpp`std::string command;
std::string text;
std::cin >> command;
std::getline(std::cin >> std::ws, text);
if (command == "reveal") {
  std::cout << secret(text, -3);
} else {
  std::cout << secret(text);
}`),
      hints: [t('`reveal` needs no new function: `secret(text, -3)`.', '`reveal` مش محتاجة دالة جديدة: `secret(text, -3)`.')],
      check: { differentFrom: 'Unknown command' },
      done: t('Nothing old broke when you added something new. That is the real reward for small functions.', 'ضفت حاجة جديدة والقديم ماتكسرش. ودي المكافأة الحقيقية للدوال الصغيرة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 4, done', 'الفصل الرابع خلص'),
      points: [
        t('You split a big job into small functions and tested each one alone.', 'قسمت شغلانة كبيرة لدوال صغيرة، وجربت كل واحدة لوحدها.'),
        t('You chose between a copy, `&` and `const &` for good reasons.', 'اخترت بين النسخة و`&` و`const &` وإنت عارف ليه.'),
        t('You wrote a function that uses another one you wrote.', 'كتبت دالة بتستخدم دالة تانية من كتابتك.'),
        t('Your `main` now reads like a plan.', 'الـ `main` بتاعتك بقت بتتقري كأنها خطة.'),
      ],
      next: t('Next chapter: arrays and vectors, for many values under one name.', 'الفصل الجاي: الـ arrays والـ vectors، قيم كتير تحت اسم واحد.'),
    },
  ],
};
