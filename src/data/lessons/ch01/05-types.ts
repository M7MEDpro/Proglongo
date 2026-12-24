import type { Lesson } from '../types.ts';
import { main, mainWith, p, t } from '../write.ts';

const withString = mainWith('string');

export const types: Lesson = {
  id: 'c1-types',
  title: t('Types: the right box for each value', 'الأنواع: لكل حاجة الصندوق بتاعها'),
  shortTitle: 'Types',
  goal: t('Choose between int, double, char, bool and string, and know the traps of each.', 'اختار صح بين int و double و char و bool و string، واعرف فخ كل واحد.'),
  xp: 50,
  steps: [
    {
      id: 'five',
      kind: 'watch',
      title: t('Five types cover almost everything', 'خمس أنواع بيغطوا كل حاجة تقريبًا'),
      body: p(
        ['C++ wants to know what kind of value each box holds. That is how it knows how much memory to use, and which operations make sense.', 'Step through and see how each one looks in memory.'],
        ['C++ عايزة تعرف كل صندوق هيشيل إيه بالظبط. كده بتعرف تحجز ذاكرة قد إيه، وإيه العمليات المنطقية عليه.', 'امشي خطوة خطوة وشوف شكل كل واحد في الذاكرة.'],
      ),
      code: withString`
int age = 21;
double price = 9.99;
char grade = 'A';
bool online = true;
std::string name = "Sara";`,
      after: t(
        '- `int`: whole numbers\n- `double`: numbers with decimals\n- `char`: exactly one character, in single quotes\n- `bool`: only `true` or `false`\n- `std::string`: text of any length, in double quotes. It needs `#include <string>`',
        '- `int`: أرقام صحيحة\n- `double`: أرقام فيها كسر\n- `char`: حرف واحد بالظبط، بين علامة مفردة\n- `bool`: يا `true` يا `false`\n- `std::string`: نص بأي طول، بين علامة مزدوجة، ومحتاج `#include <string>`',
      ),
    },
    {
      id: 'int-cuts',
      kind: 'predict',
      title: t('Pouring 4.9 into an `int`', 'لما تحط 4.9 في `int`'),
      body: t('A whole-number box receives a decimal. What happens?', 'صندوق أرقام صحيحة جاله رقم بكسر. هيحصل إيه؟'),
      code: main`
int stars = 4.9;
std::cout << stars;`,
      options: [
        { screen: '5', why: t('That would be rounding. C++ does not round here.', 'ده تقريب، وC++ مش بتقرّب هنا.') },
        { screen: '4', why: t('Everything after the point is cut off, however close it is to 5. C++ may warn you, but it still does it.', 'أي حاجة بعد العلامة بتتقص، مهما كانت قريبة من 5. ممكن C++ تحذرك، بس هتعملها برضه.') },
        { screen: '4.9', why: t('An `int` has no room for decimals.', 'الـ `int` مفيهوش مكان للكسر.') },
      ],
      answer: 1,
    },
    {
      id: 'use-double',
      kind: 'code',
      mode: 'fix',
      title: t('Save the decimals', 'أنقذ الكسر'),
      body: t('The coffee costs 3.75, but the program prints 3. Fix the cause.', 'القهوة بـ 3.75، بس البرنامج بيطبع 3. صلّح السبب.'),
      start: main`
int coffee = 3.75;
std::cout << coffee;`,
      solution: main`
double coffee = 3.75;
std::cout << coffee;`,
      hints: [t('Which type keeps the part after the point?', 'أنهي نوع بيحافظ على اللي بعد العلامة؟')],
      check: { cases: [{ output: '3.75' }], uses: [{ code: 'coffee =', say: t('Keep the variable `coffee`.', 'سيب المتغير `coffee`.') }] },
      done: t('`double` means "double precision": about 15 reliable digits. There is also `float`, smaller and less exact. Use `double` unless you have a reason.', '`double` يعني "دقة مضاعفة": حوالي 15 رقم مضبوطين. وفيه كمان `float` أصغر وأقل دقة. استخدم `double` إلا لو عندك سبب.'),
    },
    {
      id: 'char-or-string',
      kind: 'code',
      mode: 'fix',
      title: t('One quote or two?', 'علامة واحدة ولا اتنين؟'),
      body: t("`'A'` is one character. `\"A\"` is a piece of text that happens to be short. They are different types, and here they got mixed up.", "`'A'` حرف واحد. و`\"A\"` نص بس صدفة إنه قصير. دول نوعين مختلفين، وهنا اتلخبطوا في بعض."),
      start: withString`
char size = "M";
std::string city = 'Cairo';
std::cout << size << " " << city;`,
      solution: withString`
char size = 'M';
std::string city = "Cairo";
std::cout << size << " " << city;`,
      hints: [t('One character: single quotes. Text: double quotes.', 'حرف واحد: علامة مفردة. نص: علامة مزدوجة.')],
      check: { cases: [{ output: 'M Cairo' }] },
      done: t('Single for one, double for text. The compiler will always remind you.', 'مفردة للحرف، مزدوجة للنص. والـ compiler هيفكرك دايمًا.'),
    },
    {
      id: 'bool-print',
      kind: 'predict',
      title: t('Printing true', 'لما تطبع true'),
      body: t('`bool` is named after the mathematician George Boole. Watch what it prints.', '`bool` متسمية على اسم عالم الرياضيات George Boole. شوف بتطبع إيه.'),
      code: main`
bool raining = true;
bool sunny = false;
std::cout << raining << sunny;`,
      options: [
        { screen: 'truefalse', why: t('Sensible, but not the default.', 'منطقي، بس مش ده الطبيعي بتاعها.') },
        { screen: '10', why: t('`true` prints as 1 and `false` as 0. Send `std::boolalpha` to `std::cout` first if you want the words.', '`true` بتتطبع 1 و`false` بتتطبع 0. لو عايز الكلمة نفسها ابعت `std::boolalpha` لـ `std::cout` الأول.') },
        { screen: 'raining', why: t('The names are never printed, only the values.', 'الأسماء مش بتتطبع، القيم بس.') },
      ],
      answer: 1,
    },
    {
      id: 'strings',
      kind: 'watch',
      title: t('Text can grow', 'النص ممكن يكبر'),
      body: t('With strings, `+` means "stick together". And a string knows its own length: ask with `.size()`.', 'مع الـ string، علامة `+` معناها "الزقهم في بعض". والـ string عارف طوله: اسأله بـ `.size()`.'),
      code: withString`
std::string first = "Omar";
std::string full = first + " " + "Ali";
full = full + "!";
std::cout << full << "\n";
std::cout << full.size();`,
      after: t('9 characters: the space and the `!` count too. The dot means "ask this one": `full.size()` asks `full` for its size.', '9 حروف: المسافة والـ `!` محسوبين. والنقطة معناها "اسأل ده": `full.size()` بتسأل `full` طوله كام.'),
    },
    {
      id: 'digits-as-text',
      kind: 'predict',
      title: t('5 and "5"', '5 و "5"'),
      body: t('Same digit, two types.', 'نفس الرقم، بس نوعين.'),
      code: withString`
int number = 5;
std::string text = "5";
std::cout << number + number << " " << text + text;`,
      options: [
        { screen: '10 10', why: t('`text` is not a number, even though it looks like one.', '`text` مش رقم، حتى لو شكله رقم.') },
        { screen: '55 55', why: t('`number` is a real `int`, so it is added.', '`number` نوعه `int` بجد، فبيتجمع.') },
        { screen: '10 55', why: t('The type decides what `+` means: add for numbers, join for text.', 'النوع هو اللي بيحدد معنى `+`: جمع مع الأرقام، ولزق مع النصوص.') },
      ],
      answer: 2,
    },
    {
      id: 'mismatch',
      kind: 'code',
      mode: 'fix',
      title: t('The wrong value for the box', 'قيمة في صندوق مش بتاعها'),
      body: t('Each line stores something its type cannot hold. Read each message, then fix the **type or the value**, whichever makes sense.', 'كل سطر بيخزن حاجة نوعه مايقدرش يشيلها. اقرا كل رسالة، وصلّح **النوع أو القيمة** حسب المنطقي.'),
      start: withString`
int year = "2026";
int player = "Mona";
bool ready = "true";
std::cout << year << " " << player << " " << ready;`,
      solution: withString`
int year = 2026;
std::string player = "Mona";
bool ready = true;
std::cout << year << " " << player << " " << ready;`,
      hints: [
        t('A year is a number, so it loses its quotes.', 'السنة رقم، فتشيل علامات التنصيص.'),
        t('Mona is text, so the type has to change.', 'Mona نص، فالنوع هو اللي يتغير.'),
        t('`true` is a value, not a piece of text.', '`true` قيمة، مش كلام.'),
      ],
      check: { cases: [{ output: '2026 Mona 1' }] },
      done: t('C++ caught three mistakes before the program even started. That strictness is a feature.', 'C++ مسكت تلات غلطات قبل ما البرنامج يبدأ أصلًا. الشدة دي ميزة مش عيب.'),
    },
    {
      id: 'limits',
      kind: 'idea',
      title: t('Boxes have a size', 'الصناديق ليها حجم'),
      body: p(
        [
          'Memory is measured in **bytes**. On nearly every computer today:\n- `bool` and `char`: 1 byte\n- `int`: 4 bytes\n- `double`: 8 bytes\n- `long long`: 8 bytes, a bigger brother of `int`',
          '4 bytes can hold whole numbers from about -2.1 billion to 2.1 billion. YouTube once hit this limit: a video passed 2,147,483,647 views and they had to switch to a bigger type.',
          'Going past the limit is called **overflow**, and C++ does not promise what you get.',
        ],
        [
          'الذاكرة بتتقاس بالـ **byte**. وفي أغلب الأجهزة دلوقتي:\n- `bool` و`char`: 1 byte\n- `int`: 4 bytes\n- `double`: 8 bytes\n- `long long`: 8 bytes، الأخ الكبير لـ `int`',
          'الـ 4 bytes بيشيلوا أرقام من حوالي -2.1 مليار لـ 2.1 مليار. يوتيوب خبط في الحد ده قبل كده: فيديو عدّى 2,147,483,647 مشاهدة فاضطروا يغيروا لنوع أكبر.',
          'لما تعدي الحد ده اسمه **overflow**، وC++ مش بتضمنلك هيطلع إيه.',
        ],
      ),
    },
    {
      id: 'overflow',
      kind: 'code',
      mode: 'fix',
      title: t('The video that broke the counter', 'الفيديو اللي كسر العداد'),
      body: t('Run it and see the counter overflow. Then give `views` a bigger type so it prints `2147483648`.', 'شغّله وشوف العداد وهو بيعدّي حده. وبعدين إدي `views` نوع أكبر عشان يطبع `2147483648`.'),
      start: main`
int views = 2147483647;
views = views + 1;
std::cout << views;`,
      solution: main`
long long views = 2147483647;
views = views + 1;
std::cout << views;`,
      hints: [t('It is two words: `long long`.', 'النوع كلمتين: `long long`.')],
      check: { cases: [{ output: '2147483648' }], uses: [{ code: ['views + 1', 'views += 1', 'views++', '++views'], say: t('Keep the line that adds one view.', 'سيب السطر اللي بيزود مشاهدة.') }] },
      done: t('Use `int` by default, and `long long` when billions are possible.', 'استخدم `int` في العادي، و`long long` لو ممكن توصل لمليارات.'),
    },
    {
      id: 'player-card',
      kind: 'code',
      mode: 'write',
      title: t('Player card', 'كارت لاعب'),
      body: t('Create one variable of the right type for each fact, then print them from the variables:\n\n- `name` is Layla\n- `level` is 7\n- `accuracy` is 92.5\n- `rank` is the letter S\n\nThe screen should show:\n- line 1: `Layla [S]`\n- line 2: `Level 7, 92.5%`', 'اعمل متغير بالنوع الصح لكل معلومة، واطبعهم من المتغيرات:\n\n- `name` هو Layla\n- `level` هو 7\n- `accuracy` هو 92.5\n- `rank` هو الحرف S\n\nالشاشة المفروض تبقى:\n- سطر 1: `Layla [S]`\n- سطر 2: `Level 7, 92.5%`'),
      start: withString`
`,
      solution: withString`
std::string name = "Layla";
int level = 7;
double accuracy = 92.5;
char rank = 'S';
std::cout << name << " [" << rank << "]\n";
std::cout << "Level " << level << ", " << accuracy << "%";`,
      hints: [
        t('Four variables, four different types.', 'أربع متغيرات، أربع أنواع مختلفة.'),
        t('Line 1 is: name, `" ["`, rank, `"]\\n"`', 'سطر 1 هو: name وبعدها `" ["` وبعدها rank وبعدها `"]\\n"`'),
      ],
      check: {
        cases: [{ output: 'Layla [S]\nLevel 7, 92.5%' }],
        uses: [
          { code: 'string name', say: t('Use a `std::string` for `name`.', 'استخدم `std::string` لـ `name`.') },
          { code: 'int level', say: t('Use an `int` for `level`.', 'استخدم `int` لـ `level`.') },
          { code: 'double accuracy', say: t('Use a `double` for `accuracy`.', 'استخدم `double` لـ `accuracy`.') },
          { code: 'char rank', say: t('Use a `char` for `rank`.', 'استخدم `char` لـ `rank`.') },
        ],
      },
      done: t('Four kinds of information, each in the box made for it.', 'أربع أنواع معلومات، كل واحدة في الصندوق اللي معمول ليها.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`int`, `double`, `char`, `bool`, `std::string`: pick by asking what the value is.', '`int` و`double` و`char` و`bool` و`std::string`: اختار حسب القيمة نفسها إيه.'),
        t('An `int` cuts decimals, it never rounds.', 'الـ `int` بيقص الكسر، عمره ما بيقرّب.'),
        t("`'A'` and `\"A\"` are different types.", "`'A'` و`\"A\"` نوعين مختلفين."),
        t('The type decides what `+` does.', 'النوع هو اللي بيحدد `+` بتعمل إيه.'),
        t('Past about 2.1 billion, use `long long`.', 'لو هتعدي 2.1 مليار، استخدم `long long`.'),
      ],
      next: t('Next: maths, and the division that surprises everyone.', 'اللي جاي: الحسابات، والقسمة اللي بتفاجئ الكل.'),
    },
  ],
};
