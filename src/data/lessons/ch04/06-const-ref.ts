import type { Lesson } from '../types.ts';
import { cpp, program, t } from '../write.ts';

export const constReferences: Lesson = {
  id: 'c4-const-ref',
  title: t('const &: look, but do not touch', 'الـ const reference: بص بس ماتلمسش'),
  shortTitle: 'const &',
  goal: t('Pass text without copying it, and choose the right kind of parameter every time.', 'ابعت النصوص من غير ما تنسخها، واختار نوع الـ parameter الصح كل مرة.'),
  xp: 55,
  steps: [
    {
      id: 'two-ways',
      kind: 'watch',
      title: t('Copy or look?', 'تنسخ ولا تبص؟'),
      body: t('Two functions print the same text. Compare **Memory** inside each one.', 'دالتين بيطبعوا نفس النص. قارن **الذاكرة** جوه كل واحدة.'),
      code: program(
        cpp`void byCopy(std::string s) {
  std::cout << s << "\n";
}

void byLook(const std::string& s) {
  std::cout << s << "\n";
}`,
        cpp`std::string story = "Once upon a time...";
byCopy(story);
byLook(story);`,
        'string',
      ),
      after: t('`byCopy` built a second full text. `byLook` only looked at the first one. If the story were a whole book, `byCopy` would copy the book on every call.', '`byCopy` عملت نص كامل تاني. و`byLook` بصّت على الأول بس. ولو القصة دي كتاب، `byCopy` كانت هتنسخ الكتاب كله في كل نداء.'),
    },
    {
      id: 'choose',
      kind: 'idea',
      title: t('Three ways, one question each', 'تلات طرق، وكل واحدة بسؤال'),
      body: t('**Must the function change my variable?**\nThen use `&`:\n`void heal(int& health)`\n\n**Is it something small, like `int`, `double`, `char` or `bool`?**\nThen a copy is the fastest thing there is:\n`bool isEven(int n)`\n\n**Is it something that can be big, like `std::string`?**\nThen look without copying:\n`int countWords(const std::string& text)`\n\nThis is how most C++ code in the world is written.', '**الدالة لازم تغيّر المتغير بتاعي؟**\nاستخدم `&`:\n`void heal(int& health)`\n\n**حاجة صغيرة زي `int` أو `double` أو `char` أو `bool`؟**\nالنسخة أسرع حاجة:\n`bool isEven(int n)`\n\n**حاجة ممكن تبقى كبيرة زي `std::string`؟**\nبص من غير ما تنسخ:\n`int countWords(const std::string& text)`\n\nومعظم كود C++ في العالم مكتوب كده.'),
    },
    {
      id: 'locked',
      kind: 'predict',
      title: t('Breaking the rule', 'لو كسرنا القاعدة'),
      body: t('The function promised to only look, then tries to add something.', 'الدالة وعدت إنها هتبص بس، وبعدين حاولت تزود حاجة.'),
      code: program(
        cpp`void shout(const std::string& s) {
  s += "!";
  std::cout << s;
}`,
        cpp`std::string word = "Hey";
shout(word);`,
        'string',
      ),
      options: [
        { screen: 'Hey!', why: t('That is what it would do without the `const`, and `word` would change too.', 'ده اللي كان هيحصل من غير `const`، و`word` كانت هتتغير كمان.') },
        { screen: 'Hey', why: t('C++ does not skip the line quietly. It refuses the whole program.', 'C++ مش هتفوّت السطر وتسكت. دي بترفض البرنامج كله.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('The compiler enforces the promise. Anyone calling `shout` can be sure their text is safe.', 'الـ compiler هو اللي بيحمي الوعد. وأي حد ينادي `shout` متأكد إن النص بتاعه في أمان.') },
      ],
      answer: 2,
    },
    {
      id: 'arrange',
      kind: 'arrange',
      title: t('Write the first line', 'اكتب أول سطر'),
      body: t('`contains` tells you whether a letter is in a text. It only looks. One piece is a trap.', '`contains` بتقولك الحرف موجود في النص ولا لأ. وهي بتبص بس. وفيه حتة منهم فخ.'),
      pieces: ['bool', 'contains', '(', 'const std::string& text', ',', 'char letter', ')'],
      extras: ['std::string& text'],
      before: '#include <iostream>\n#include <string>\n\n',
      after: ' {\n  for (std::size_t i = 0; i < text.size(); i++) {\n    if (text[i] == letter) {\n      return true;\n    }\n  }\n  return false;\n}\n\nint main() {\n  std::cout << contains("hello", \'e\');\n  return 0;\n}\n',
      done: t('The trap fails for a second reason too: a plain `&` cannot take `"hello"`, because it is not a variable. `const &` accepts it.', 'والفخ بيقع لسبب تاني كمان: الـ `&` العادية ماتقدرش تاخد `"hello"` لأنها مش متغير. إنما `const &` بتقبلها.'),
    },
    {
      id: 'refuses',
      kind: 'code',
      mode: 'fix',
      title: t('Why does it refuse?', 'ليه بترفض؟'),
      body: t('`banner` never changes the text, but the call does not compile. Fix the **function**, not the call. It should print `*** Welcome ***`.', '`banner` مش بتغيّر النص، ومع ذلك النداء مش بيعمل compile. صلّح **الدالة** مش النداء. المفروض تطبع `*** Welcome ***`.'),
      start: program(
        cpp`void banner(std::string& text) {
  std::cout << "*** " << text << " ***\n";
}`,
        cpp`banner("Welcome");`,
        'string',
      ),
      solution: program(
        cpp`void banner(const std::string& text) {
  std::cout << "*** " << text << " ***\n";
}`,
        cpp`banner("Welcome");`,
        'string',
      ),
      hints: [t('One word is missing. It says "I will not change it".', 'ناقص كلمة واحدة، بتقول "أنا مش هغيّره".')],
      check: { cases: [{ output: '*** Welcome ***' }], calls: [{ code: 'const std::string name = "Sara";\n  banner(name);\n  banner(name + "!");', prints: '*** Sara ***\n*** Sara! ***' }] },
      done: t('`const &` takes anything: a variable, a constant, or text typed on the spot.', '`const &` بتاخد أي حاجة: متغير أو ثابت أو نص مكتوب في ساعتها.'),
    },
    {
      id: 'count',
      kind: 'code',
      mode: 'write',
      title: t('Count a letter', 'عِد حرف'),
      body: t('You solved this in the loops chapter. Now make it a function you can keep: `countLetter` takes a text and a letter, and returns how many times it appears.', 'إنت حليت دي في فصل الـ loops. دلوقتي خليها دالة تفضل معاك: `countLetter` بتاخد نص وحرف، وترجع اتكرر كام مرة.'),
      start: program(
        cpp`// Write countLetter here`,
        cpp`std::cout << countLetter("banana", 'a');`,
        'string',
      ),
      solution: program(
        cpp`int countLetter(const std::string& text, char letter) {
  int found = 0;
  for (std::size_t i = 0; i < text.size(); i++) {
    if (text[i] == letter) {
      found++;
    }
  }
  return found;
}`,
        cpp`std::cout << countLetter("banana", 'a');`,
        'string',
      ),
      hints: [t('`int countLetter(const std::string& text, char letter)`', '`int countLetter(const std::string& text, char letter)`'), t('`return found;` goes after the loop.', '`return found;` مكانها بعد الـ loop.')],
      check: { cases: [{ output: '3' }], calls: [{ code: "std::cout << countLetter(\"\", 'x');", prints: '0' }, { code: "std::cout << countLetter(\"Mississippi\", 's') + countLetter(\"zoo\", 'o');", prints: '6' }] },
      done: t('Text is looked at, the letter is copied. Both choices are right.', 'النص بنبص عليه، والحرف بننسخه. والاختيارين صح.'),
    },
    {
      id: 'letters',
      kind: 'watch',
      title: t('When you do want a copy', 'لما تبقى عايز نسخة فعلًا'),
      body: t('`loud` returns a changed text and leaves the original alone. It needs something to work on, so here a plain copy is exactly right.\n\n`std::toupper` from `<cctype>` gives the capital form of a letter, as a number. `static_cast<char>` turns it back into a letter.', '`loud` بترجع نص متعدّل وتسيب الأصل في حاله. وهي محتاجة حاجة تشتغل عليها، فالنسخة هنا هي الصح بالظبط.\n\n`std::toupper` من `<cctype>` بتجيب الشكل الكابيتال للحرف بس كرقم. و`static_cast<char>` بترجّعه حرف.'),
      code: program(
        cpp`std::string loud(std::string text) {
  for (std::size_t i = 0; i < text.size(); i++) {
    text[i] = static_cast<char>(std::toupper(text[i]));
  }
  return text;
}`,
        cpp`std::string word = "ok go";
std::cout << loud(word) << "\n";
std::cout << word;`,
        'string', 'cctype',
      ),
      after: t('The space went through `toupper` too and came out as a space. Only letters change.', 'المسافة كمان عدّت على `toupper` وطلعت مسافة. الحروف بس اللي بتتغير.'),
    },
    {
      id: 'same',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: are they the same word?', 'تحدي: هما نفس الكلمة؟'),
      body: t('`"YES" == "yes"` is false, which annoys every user. Write two functions:\n- `quiet` returns a text in small letters (`std::tolower`)\n- `sameWord` returns true if two texts are equal when capitals are ignored', '`"YES" == "yes"` إجابتها false، وده بيضايق أي يوزر. اكتب دالتين:\n- `quiet` ترجع النص بحروف سمول (`std::tolower`)\n- `sameWord` ترجع true لو النصين زي بعض من غير ما نبص على الكابيتال'),
      start: program(
        cpp`// Write quiet, then sameWord`,
        cpp`std::cout << quiet("HeLLo") << "\n";
std::cout << sameWord("YES", "yes") << sameWord("yes", "no");`,
        'string', 'cctype',
      ),
      solution: program(
        cpp`std::string quiet(std::string text) {
  for (std::size_t i = 0; i < text.size(); i++) {
    text[i] = static_cast<char>(std::tolower(text[i]));
  }
  return text;
}

bool sameWord(const std::string& a, const std::string& b) {
  return quiet(a) == quiet(b);
}`,
        cpp`std::cout << quiet("HeLLo") << "\n";
std::cout << sameWord("YES", "yes") << sameWord("yes", "no");`,
        'string', 'cctype',
      ),
      hints: [
        t('`quiet` is `loud` with one word changed.', '`quiet` هي `loud` بعد تغيير كلمة واحدة.'),
        t('Do not write another loop in `sameWord`. Let `quiet` do the work, twice.', 'ماتكتبش loop تانية في `sameWord`. سيب الشغل لـ `quiet`، مرتين.'),
      ],
      check: { cases: [{ output: 'hello\n10' }], calls: [{ code: 'std::cout << sameWord("C++ Rocks", "c++ rocks") << sameWord("a", "ab") << sameWord("", "");', prints: '101' }, { code: 'std::cout << quiet("A1 b!");', prints: 'a1 b!' }] },
      done: t('The second function is one line because the first one already exists. That is how big programs are built.', 'التانية سطر واحد لأن الأولى موجودة. والبرامج الكبيرة بتتبني كده.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Small values: pass a copy.', 'القيم الصغيرة: ابعت نسخة.'),
        t('Text you only read: `const std::string&`.', 'نص هتقراه بس: `const std::string&`.'),
        t('Something you must change: `&`.', 'حاجة لازم تغيّرها: `&`.'),
        t('Text you will change and return: take a copy and work on it.', 'نص هتعدّله وترجعه: خد نسخة واشتغل عليها.'),
      ],
      next: t('Next: several functions with one name.', 'اللي جاي: كذا دالة بنفس الاسم.'),
    },
  ],
};
