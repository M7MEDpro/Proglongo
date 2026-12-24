import type { Lesson } from '../types.ts';
import { cpp, main, mainWith, p, program, t } from '../write.ts';

export const characters: Lesson = {
  id: 'c5-chars',
  title: t('Letters are numbers', 'الحروف أصلها أرقام'),
  shortTitle: 'char & C-strings',
  goal: t('Understand what a `char` really holds, test and change letters, and recognise old C text.', 'افهم الـ `char` فيه إيه بجد، واختبر الحروف وغيّرها، واتعرف على نصوص C القديمة.'),
  xp: 55,
  steps: [
    {
      id: 'numbers',
      kind: 'watch',
      title: t('Behind the letter', 'ورا الحرف'),
      body: t('Memory only stores numbers, so every character has one. The table is called **ASCII**.', 'الذاكرة مش بتخزن غير أرقام، فكل حرف ليه رقم. والجدول ده اسمه **ASCII**.'),
      code: main`
char letter = 'A';
std::cout << letter << "\n";
std::cout << static_cast<int>(letter) << "\n";
letter++;
std::cout << letter << "\n";
std::cout << static_cast<char>(100);`,
      after: t('`A` is 65, `B` is 66, `a` is 97. Letters are in order, so `letter++` is the next letter.', '`A` رقمها 65 و`B` رقمها 66 و`a` رقمها 97. الحروف مترتبة، فـ `letter++` هي الحرف اللي بعده.'),
    },
    {
      id: 'digit',
      kind: 'predict',
      title: t("'7' is not 7", "'7' مش 7"),
      body: t('The character `7` and the number 7 are two different things.', 'الحرف `7` والرقم 7 حاجتين مختلفتين.'),
      code: main`
char c = '7';
std::cout << c + 1 << " " << c - '0';`,
      options: [
        { screen: '8 7', why: t('`c` holds the code of the character, 55. So `c + 1` is 56.', '`c` جواها كود الحرف، يعني 55. فـ `c + 1` بـ 56.') },
        { screen: '56 7', why: t("The characters `0` to `9` stand next to each other in the table: 48 to 57. Taking away `'0'` gives the real digit.", "الحروف من `0` لـ `9` جنب بعض في الجدول: من 48 لـ 57. ولما تطرح `'0'` بيطلع الرقم الحقيقي.") },
        { screen: '71 70', why: t('`+` with a `char` and an `int` calculates. It does not glue.', 'الـ `+` بين `char` و`int` بتحسب، مش بتلزق.') },
      ],
      answer: 1,
    },
    {
      id: 'sum-digits',
      kind: 'code',
      mode: 'write',
      title: t('Add up the digits', 'اجمع أرقام الرقم'),
      body: t('Read a long number **as text** and print the sum of its digits. For `9041` print `14`.', 'اقرا رقم طويل **كنص** واطبع مجموع أرقامه. مع `9041` اطبع `14`.'),
      start: mainWith('string')`
std::string number;
std::cin >> number;
`,
      input: '9041',
      solution: mainWith('string')`
std::string number;
std::cin >> number;
int sum = 0;
for (char c : number) {
  sum += c - '0';
}
std::cout << sum;`,
      hints: [t("Each character minus `'0'` is a digit.", "كل حرف ناقص `'0'` بيبقى رقم.")],
      check: { cases: [{ input: '9041', output: '14' }, { input: '5', output: '5' }, { input: '99999999999999999999999999', output: '234' }] },
      done: t('We tried it with 26 nines. No number type could hold that, but text has no limit.', 'جربناه بـ 26 تسعة. مفيش نوع أرقام يشيل ده، بس النص ملوش حدود.'),
    },
    {
      id: 'cctype',
      kind: 'idea',
      title: t('Ask about a character', 'اسأل عن الحرف'),
      body: p(
        [
          'The library `<cctype>` answers common questions:',
          '- `std::isdigit(c)`: is it 0 to 9?\n- `std::isalpha(c)`: is it a letter?\n- `std::isspace(c)`: is it a space or a new line?\n- `std::isupper(c)` and `std::islower(c)`: capital or small?',
          'And two that change: `std::toupper(c)` and `std::tolower(c)`. Careful: they give back an `int`, so put the result in a `char` before you print it.',
        ],
        [
          'مكتبة `<cctype>` بترد على الأسئلة المشهورة:',
          '- `std::isdigit(c)`: ده رقم من 0 لـ 9؟\n- `std::isalpha(c)`: ده حرف؟\n- `std::isspace(c)`: دي مسافة أو سطر جديد؟\n- `std::isupper(c)` و`std::islower(c)`: كابيتال ولا سمول؟',
          'واتنين بيغيّروا: `std::toupper(c)` و`std::tolower(c)`. خد بالك: بيرجعوا `int`، فحط النتيجة في `char` قبل ما تطبعها.',
        ],
      ),
      code: mainWith('cctype')`
char c = 'q';
if (std::isalpha(c)) {
  char big = static_cast<char>(std::toupper(c));
  std::cout << c << " -> " << big;
}`,
    },
    {
      id: 'password',
      kind: 'code',
      mode: 'write',
      title: t('Is it a strong password?', 'الباسورد ده قوي؟'),
      body: t('Write `isStrong(password)`. It returns `true` when the password has **at least 8** characters, a digit, **and** a capital letter.', 'اكتب `isStrong(password)`. بترجع `true` لما الباسورد يبقى فيه **8 حروف على الأقل** ورقم **و**حرف كابيتال.'),
      start: program(cpp`bool isStrong(const std::string& password) {
  // Look for a digit and a capital letter
  return false;
}`, cpp`std::cout << (isStrong("Cairo2025") ? "strong" : "weak");`, 'cctype', 'string'),
      solution: program(cpp`bool isStrong(const std::string& password) {
  bool digit = false;
  bool capital = false;
  for (char c : password) {
    if (std::isdigit(c)) {
      digit = true;
    }
    if (std::isupper(c)) {
      capital = true;
    }
  }
  return password.size() >= 8 && digit && capital;
}`, cpp`std::cout << (isStrong("Cairo2025") ? "strong" : "weak");`, 'cctype', 'string'),
      hints: [t('Two `bool` flags that start `false`. The loop can only turn them on.', 'اتنين `bool` بيبدأوا `false`. والـ loop تقدر تشغّلهم بس.'), t('Decide after the loop: `return password.size() >= 8 && digit && capital;`', 'قرر بعد الـ loop: `return password.size() >= 8 && digit && capital;`')],
      check: {
        cases: [{ output: 'strong' }],
        calls: [
          { code: 'std::cout << isStrong("Ab1") << isStrong("abcdefg1") << isStrong("Abcdefgh") << isStrong("1234567A") << isStrong("");', prints: '00010' },
        ],
      },
      done: t('Flags like `digit` are how loops answer "did it happen **anywhere**?"', 'المتغيرات اللي زي `digit` هي طريقة الـ loop تجاوب بيها على "هل ده حصل **في أي مكان**؟"'),
    },
    {
      id: 'c-string',
      kind: 'watch',
      title: t('Text from the old days', 'النص بتاع زمان'),
      body: t('Before `std::string` there were only arrays of `char`. How does anyone know where the text ends? Look at the last box.', 'قبل `std::string` مكانش فيه غير arrays من `char`. طب إزاي حد هيعرف النص بيخلص فين؟ بص على آخر صندوق.'),
      code: mainWith('string')`
char word[] = "hey";
std::cout << std::size(word) << "\n";
word[0] = 'H';
std::string modern = word;
std::cout << modern.size();`,
      after: t("3 letters, 4 boxes. The last one is `'\\0'`, a zero that means \"stop here\". Every text in double quotes ends with one, even if you never see it.", "3 حروف في 4 صناديق. الأخير هو `'\\0'`، صفر معناه \"اقف هنا\". أي نص بين double quotes بيخلص بواحد منهم حتى لو مش شايفه."),
    },
    {
      id: 'forgot-end',
      kind: 'code',
      mode: 'fix',
      title: t('Where does it stop?', 'هيقف فين؟'),
      body: t('This was meant to print `Hi`. Real C++ would print `Hi` and then whatever comes next in memory. Make it safe.', 'المفروض يطبع `Hi`. C++ الحقيقي هيطبع `Hi` وبعدها أي حاجة موجودة وراها في الذاكرة. خليه آمن.'),
      start: mainWith('string')`
char word[2] = {'H', 'i'};
std::cout << word;`,
      solution: mainWith('string')`
std::string word = "Hi";
std::cout << word;`,
      hints: [t('Three ways to fix it: `char word[3] = {\'H\', \'i\', \'\\0\'};`, or `char word[] = "Hi";`, or simply `std::string`.', '3 طرق للحل: `char word[3] = {\'H\', \'i\', \'\\0\'};` أو `char word[] = "Hi";` أو ببساطة `std::string`.')],
      check: { cases: [{ output: 'Hi' }], uses: [{ code: 'word', say: t('Keep the variable `word`.', 'خلي المتغير `word` موجود.') }] },
      done: t('In your own code, always use `std::string`. Know the old kind so that you recognise it in other people\'s code and in libraries written in C.', 'في الكود بتاعك استخدم `std::string` دايمًا. واعرف القديم عشان لما تقابله في كود غيرك أو في مكتبات مكتوبة بـ C.'),
    },
    {
      id: 'arabic',
      kind: 'idea',
      title: t('What about Arabic and emoji?', 'طب والعربي والإيموجي؟'),
      body: p(
        [
          'A `char` is one byte: 256 possibilities. Enough for English, far too few for all the languages of the world.',
          'So other letters take **several** bytes each. This system is called **UTF-8**. An Arabic letter takes 2 bytes, and most emoji take 4.',
          'What it means for you: `.size()` counts **bytes**, not letters, and `s[1]` may be half of a letter. Printing and joining work fine. Counting letters needs a special library.',
        ],
        [
          'الـ `char` عبارة عن byte واحد: 256 احتمال. كفاية للإنجليزي، وقليل جدًا على كل لغات العالم.',
          'عشان كده باقي الحروف بتاخد **كذا** byte للحرف الواحد. النظام ده اسمه **UTF-8**. الحرف العربي بياخد 2 byte، وأغلب الإيموجي بياخدوا 4.',
          'ده معناه إيه ليك؟ `.size()` بتعدّ **bytes** مش حروف، و`s[1]` ممكن تبقى نص حرف. الطباعة واللزق شغالين تمام. إنما عدّ الحروف محتاج مكتبة مخصوصة.',
        ],
      ),
      code: mainWith('string')`
std::string en = "salam";
std::string ar = "سلام";
std::cout << en.size() << " " << ar.size();`,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t("A `char` is a small number with a picture. `c - '0'` turns a digit into its value.", "الـ `char` رقم صغير ليه شكل. و`c - '0'` بتحوّل الحرف لقيمته كرقم."),
        t('`<cctype>` has `isdigit`, `isalpha`, `isupper`, `toupper` and friends.', '`<cctype>` فيها `isdigit` و`isalpha` و`isupper` و`toupper` وقرايبهم.'),
        t("Old C text is a `char` array that ends with `'\\0'`.", "نصوص C القديمة هي array من `char` بتخلص بـ `'\\0'`."),
        t('`.size()` of a `std::string` counts bytes.', '`.size()` بتاعة `std::string` بتعدّ bytes.'),
      ],
      next: t('Next: lists inside lists, for maps, tables and games.', 'اللي جاي: قوايم جوه قوايم، للخرايط والجداول والألعاب.'),
    },
  ],
};
