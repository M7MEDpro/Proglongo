import type { Lesson } from '../types.ts';
import { main, mainWith, p, t } from '../write.ts';

const withString = mainWith('string');

export const input: Lesson = {
  id: 'w1-l3',
  title: t('Listening to the user', 'اسمع اليوزر'),
  shortTitle: 'Reading input',
  goal: t('Read numbers, words and whole lines from the keyboard, and avoid the classic traps.', 'اقرا أرقام وكلمات وسطور كاملة من الكيبورد، وابعد عن الفخاخ المشهورة.'),
  xp: 55,
  steps: [
    {
      id: 'first-input',
      kind: 'watch',
      title: t('A program that asks', 'برنامج بيسأل'),
      body: t('Until now the values were frozen in the code. Type any age in the **keyboard** box, run, and step through.', 'لحد دلوقتي القيم كانت متثبتة في الكود. اكتب أي سن في خانة **الكيبورد**، شغّل، وامشي خطوة خطوة.'),
      code: main`
int age = 0;
std::cout << "How old are you? ";
std::cin >> age;
std::cout << "Next year: " << age + 1;`,
      input: '20',
      after: t('Try another age. The code did not change, but the program did something different. That is what makes software useful to other people.', 'جرب سن تاني. الكود ماتغيرش، بس البرنامج عمل حاجة مختلفة. وده اللي بيخلي البرامج تفيد ناس غيرك.'),
    },
    {
      id: 'cin-parts',
      kind: 'anatomy',
      title: t('The reading line', 'سطر القراية'),
      body: t('It mirrors the printing line. Open each piece.', 'هو عكس سطر الطباعة. افتح كل حتة.'),
      parts: [
        { code: 'std::cin', name: t('The keyboard', 'الكيبورد'), says: t('**Character input**, read "see-in". The program pauses here until someone types and presses Enter.', '**Character input**، وبتتنطق "سي إن". البرنامج بيقف هنا لحد ما حد يكتب ويدوس Enter.') },
        { code: ' >> ', name: t('Into the variable', 'جوه المتغير'), says: t('The arrows point the way the data goes: out of the keyboard, into `age`. With `cout` it flows into the screen, so the arrows are reversed.', 'الأسهم بتشاور على طريق الداتا: طالعة من الكيبورد وداخلة على `age`. مع `cout` الداتا داخلة على الشاشة، فالأسهم معكوسة.') },
        { code: 'age', name: t('Where to keep it', 'هتتحفظ فين'), says: t('It must be a variable that already exists. Its type tells `cin` what to look for: an `int` means "read a whole number".', 'لازم متغير موجود قبل كده. ونوعه بيقول لـ `cin` تدور على إيه: `int` يعني "اقري رقم صحيح".') },
        { code: ';', name: t('Done', 'خلصنا'), says: t('As always.', 'زي كل مرة.') },
      ],
    },
    {
      id: 'double-it',
      kind: 'code',
      mode: 'write',
      title: t('Double it', 'اضربه في 2'),
      body: t('Read a whole number and print it multiplied by 2. Print only the result.\n\nYour program will be tested with several numbers, so it has to really calculate.', 'اقرا رقم صحيح واطبعه مضروب في 2. اطبع الناتج بس.\n\nبرنامجك هيتجرب على كذا رقم، فلازم يحسب بجد.'),
      start: main`
int number = 0;
`,
      input: '7',
      solution: main`
int number = 0;
std::cin >> number;
std::cout << number * 2;`,
      hints: [t('Two instructions: read into `number`, then print `number * 2`.', 'أمرين: اقرا في `number`، وبعدين اطبع `number * 2`.')],
      check: { cases: [{ input: '7', output: '14' }, { input: '50', output: '100' }, { input: '-3', output: '-6' }] },
      done: t('Three different inputs, three right answers, one program.', 'تلات مدخلات مختلفة، تلات إجابات صح، وبرنامج واحد.'),
    },
    {
      id: 'too-early',
      kind: 'code',
      mode: 'fix',
      title: t('The answer that never changes', 'الإجابة اللي مش بتتغير'),
      body: t('Whatever you type, the total is 0. There is no error. Step through it, find the line that runs too early, and fix the order.', 'مهما تكتب، الـ total بيطلع 0، ومفيش أي error. امشي فيه خطوة خطوة، ولاقي السطر اللي اشتغل بدري، وظبّط الترتيب.'),
      start: main`
int price = 0;
int total = price * 3;
std::cin >> price;
std::cout << total;`,
      input: '20',
      solution: main`
int price = 0;
std::cin >> price;
int total = price * 3;
std::cout << total;`,
      hints: [
        t('When `total` was calculated, what was in `price`?', 'لما `total` اتحسبت، كان فيه إيه في `price`؟'),
        t('`total` is not a formula that updates itself. It is a box that was filled once.', '`total` مش معادلة بتحدّث نفسها. ده صندوق اتملى مرة واحدة.'),
      ],
      check: { cases: [{ input: '20', output: '60' }, { input: '5', output: '15' }] },
      done: t('Read first, calculate second, print last. Most small programs have that shape.', 'اقرا الأول، احسب بعدها، اطبع في الآخر. معظم البرامج الصغيرة ماشية كده.'),
    },
    {
      id: 'two-values',
      kind: 'code',
      mode: 'write',
      title: t('Two values at once', 'قيمتين مع بعض'),
      body: p(
        ['You can chain `>>` just like `<<`: `std::cin >> a >> b;`. Between values, `cin` skips spaces and new lines, so `4 5` on one line or two makes no difference.', 'Read a width and a height, both `double`, and print the area.'],
        ['تقدر توصّل `>>` ورا بعض زي `<<`: `std::cin >> a >> b;`. وبين القيم `cin` بتعدّي المسافات والسطور، فمش فارقة `4 5` في سطر واحد ولا سطرين.', 'اقرا العرض والطول، الاتنين `double`، واطبع المساحة.'],
      ),
      start: main`
`,
      input: '4 2.5',
      solution: main`
double width = 0;
double height = 0;
std::cin >> width >> height;
std::cout << width * height;`,
      hints: [t('Create both variables first. Then one reading line and one printing line.', 'اعمل المتغيرين الأول. وبعدها سطر قراية وسطر طباعة.')],
      check: { cases: [{ input: '4 2.5', output: '10' }, { input: '3\n3', output: '9' }, { input: '0.5 7', output: '3.5' }] },
      done: t('Because they are `double`, both `3` and `2.5` are accepted.', 'عشان هما `double`، بيقبلوا `3` ويقبلوا `2.5`.'),
    },
    {
      id: 'one-word',
      kind: 'predict',
      title: t('Reading a full name', 'قراية اسم كامل'),
      body: t('The user types `Sara Ali` and presses Enter.', 'اليوزر كتب `Sara Ali` وداس Enter.'),
      code: withString`
std::string name;
std::cin >> name;
std::cout << "Hello, " << name;`,
      input: 'Sara Ali',
      options: [
        { screen: 'Hello, Sara Ali', why: t('`>>` stops at the first space.', '`>>` بتقف عند أول مسافة.') },
        { screen: 'Hello, Sara', why: t('`>>` reads one word. ` Ali` stays waiting in the keyboard line for the next `std::cin`.', '`>>` بتقرا كلمة واحدة. و` Ali` فضلت واقفة في الطابور مستنية الـ `std::cin` اللي بعدها.') },
        { screen: 'Hello, Ali', why: t('It starts from the beginning, not the end.', 'بتبدأ من الأول مش من الآخر.') },
      ],
      answer: 1,
    },
    {
      id: 'getline',
      kind: 'code',
      mode: 'fix',
      title: t('The whole line', 'السطر كله'),
      body: t('`std::getline(std::cin, name);` reads everything up to Enter, spaces included. Use it to greet people by their full name.', '`std::getline(std::cin, name);` بتقرا كل حاجة لحد Enter، بالمسافات. استخدمها عشان تسلّم على الناس باسمهم كامل.'),
      start: withString`
std::string name;
std::cin >> name;
std::cout << "Hello, " << name << "!";`,
      input: 'Sara Ali',
      solution: withString`
std::string name;
std::getline(std::cin, name);
std::cout << "Hello, " << name << "!";`,
      hints: [t('Replace the whole `std::cin >> name;` line.', 'شيل سطر `std::cin >> name;` كله وحط مكانه.')],
      check: { cases: [{ input: 'Sara Ali', output: 'Hello, Sara Ali!' }, { input: 'Omar', output: 'Hello, Omar!' }] },
      done: t('`>>` for one word or number, `std::getline` for a whole line.', '`>>` لكلمة أو رقم، و`std::getline` لسطر كامل.'),
    },
    {
      id: 'leftover',
      kind: 'code',
      mode: 'fix',
      title: t('The famous skipped question', 'السؤال اللي بيتفوّت'),
      body: p(
        [
          'Mix the two and something odd happens: the name comes out empty. Run it and see.',
          'After typing `20` and Enter, `>>` takes the 20 but leaves the Enter behind. Then `getline` finds that Enter first and thinks: an empty line, done!',
          'The cure is `std::ws`, which throws away leftover spaces and new lines: `std::getline(std::cin >> std::ws, name);`',
        ],
        [
          'لو خلطت الاتنين هتحصل حاجة غريبة: الاسم بيطلع فاضي. شغّل وشوف.',
          'لما تكتب `20` وتدوس Enter، `>>` بتاخد الـ 20 وتسيب الـ Enter وراها. فتيجي `getline` تلاقي الـ Enter ده الأول وتقول: سطر فاضي، خلصت!',
          'الحل `std::ws`، بترمي المسافات والسطور اللي متبقية: `std::getline(std::cin >> std::ws, name);`',
        ],
      ),
      start: withString`
int age = 0;
std::string name;
std::cin >> age;
std::getline(std::cin, name);
std::cout << name << " is " << age;`,
      input: '20\nMona Adel',
      solution: withString`
int age = 0;
std::string name;
std::cin >> age;
std::getline(std::cin >> std::ws, name);
std::cout << name << " is " << age;`,
      hints: [t('Only the `getline` line changes.', 'سطر `getline` بس هو اللي هيتغير.')],
      check: { cases: [{ input: '20\nMona Adel', output: 'Mona Adel is 20' }, { input: '31\nAli', output: 'Ali is 31' }] },
      done: t('This one bug has cost beginners thousands of hours. You will recognise it in seconds.', 'الـ bug ده ضيّع آلاف الساعات من ناس كتير في البداية. وإنت هتعرفه في ثواني.'),
    },
    {
      id: 'bad-input',
      kind: 'watch',
      title: t('When people type nonsense', 'لما حد يكتب أي كلام'),
      body: t('The keyboard box holds `ten`, but the program wants an `int`. Step through and see what ends up in `count`.', 'خانة الكيبورد فيها `ten`، والبرنامج عايز `int`. امشي خطوة خطوة وشوف إيه اللي دخل في `count`.'),
      code: main`
int count = 5;
std::cin >> count;
std::cout << "Count: " << count;`,
      input: 'ten',
      after: t('No crash. `cin` stores 0 and refuses to read anything else until it is repaired. After the chapter on loops, you will be able to ask again until the answer makes sense.', 'البرنامج ماوقعش. `cin` حطت 0 ورفضت تقرا أي حاجة تاني لحد ما تتصلح. بعد فصل الـ loops هتقدر تسأل تاني لحد ما الإجابة تبقى معقولة.'),
    },
    {
      id: 'trip',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: split the bill', 'تحدي: قسّم الفاتورة'),
      body: t('Read two whole numbers: the total bill, then how many people. Print two lines:\n\n- `Each pays X`, the exact amount with decimals\n- `Whole coins: Q, left: R`, using whole-number division and the remainder\n\nFor `25 4` the screen shows:\n- `Each pays 6.25`\n- `Whole coins: 6, left: 1`', 'اقرا رقمين صحيحين: إجمالي الفاتورة، وبعده عدد الناس. واطبع سطرين:\n\n- `Each pays X`، المبلغ بالظبط بالكسر\n- `Whole coins: Q, left: R`، باستخدام قسمة الأرقام الصحيحة والباقي\n\nلو المدخل `25 4` الشاشة تبقى:\n- `Each pays 6.25`\n- `Whole coins: 6, left: 1`'),
      start: main`
`,
      input: '25 4',
      solution: main`
int bill = 0;
int people = 0;
std::cin >> bill >> people;
std::cout << "Each pays " << static_cast<double>(bill) / people << "\n";
std::cout << "Whole coins: " << bill / people << ", left: " << bill % people;`,
      hints: [
        t('The first line needs `static_cast<double>`.', 'السطر الأول محتاج `static_cast<double>`.'),
        t('The second line is `/` and `%` on the original ints.', 'السطر التاني هو `/` و`%` على الـ ints الأصلية.'),
      ],
      check: {
        cases: [
          { input: '25 4', output: 'Each pays 6.25\nWhole coins: 6, left: 1' },
          { input: '100 5', output: 'Each pays 20\nWhole coins: 20, left: 0' },
          { input: '7 2', output: 'Each pays 3.5\nWhole coins: 3, left: 1' },
        ],
      },
      done: t('Input, types, casting and remainder, together in one real program.', 'مدخلات وأنواع و casting وباقي قسمة، كلهم في برنامج واحد حقيقي.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::cin >> x` waits, then stores what was typed in `x`.', '`std::cin >> x` بتستنى، وبعدين تخزن اللي اتكتب في `x`.'),
        t('`>>` reads one word or number and skips spaces.', '`>>` بتقرا كلمة أو رقم واحد، وبتعدّي المسافات.'),
        t('`std::getline` reads a full line. After a `>>`, add `>> std::ws`.', '`std::getline` بتقرا سطر كامل. ولو قبلها `>>`، زوّد `>> std::ws`.'),
        t('Calculate after you read, never before.', 'احسب بعد ما تقرا، مش قبل.'),
      ],
      next: t('Next: values that must not change, and letting C++ pick the type.', 'اللي جاي: قيم ممنوع تتغير، وإزاي تسيب C++ تختار النوع.'),
    },
  ],
};
