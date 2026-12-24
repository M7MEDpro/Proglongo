import type { Lesson } from '../types.ts';
import { main, mainWith, p, t } from '../write.ts';

const pretty = mainWith('iomanip');

export const project: Lesson = {
  id: 'w1-l4',
  title: t('Project: cash register', 'مشروع: كاشير'),
  shortTitle: 'Project: cash register',
  goal: t('Build a real cash register, one working piece at a time.', 'ابني كاشير حقيقي، حتة شغالة ورا حتة.'),
  xp: 100,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('Plan before you type', 'خطط قبل ما تكتب'),
      body: p(
        [
          'You are building the program behind a shop counter. It reads a price and a quantity, adds tax, and prints a receipt.',
          'Nobody writes a program like this in one go. Programmers build one small piece, **run it**, and only then add the next:\n- print the shop name\n- read the numbers and show a subtotal\n- add tax and a total\n- make it look like a receipt',
          'Your code travels with you from step to step.',
        ],
        [
          'هتبني البرنامج اللي ورا الكاونتر في أي محل. بيقرا السعر والكمية، يضيف الضريبة، ويطبع الإيصال.',
          'محدش بيكتب برنامج زي ده مرة واحدة. المبرمجين بيبنوا حتة صغيرة، **يشغّلوها**، وبعدين يزودوا اللي بعدها:\n- اطبع اسم المحل\n- اقرا الأرقام واطبع المجموع\n- زوّد الضريبة والإجمالي\n- خلي شكله إيصال بجد',
          'والكود بتاعك هينتقل معاك من خطوة لخطوة.',
        ],
      ),
    },
    {
      id: 'banner',
      kind: 'code',
      mode: 'build',
      title: t('Piece 1: the shop name', 'حتة 1: اسم المحل'),
      body: t('Print `== CORNER SHOP ==` on a line of its own, so the next thing starts on a new line.', 'اطبع `== CORNER SHOP ==` في سطر لوحده، بحيث اللي بعده يبدأ في سطر جديد.'),
      start: main`
`,
      solution: main`std::cout << "== CORNER SHOP ==\n";`,
      hints: [t('End the text with `\\n`.', 'انهي النص بـ `\\n`.')],
      check: { cases: [{ output: '== CORNER SHOP ==' }], uses: [{ code: 'cout', say: t('Print it with `std::cout`.', 'اطبعه بـ `std::cout`.') }] },
      done: t('Small, but it runs. Always have something that runs.', 'حاجة صغيرة بس شغالة. خلي عندك دايمًا حاجة شغالة.'),
    },
    {
      id: 'subtotal',
      kind: 'code',
      mode: 'build',
      from: 'banner',
      title: t('Piece 2: price and quantity', 'حتة 2: السعر والكمية'),
      body: t('Read a price (`double`) and then a quantity (`int`). Under the banner, print `Subtotal: ` and price times quantity.\n\nFor `12.5 4`, the second line is `Subtotal: 50`.', 'اقرا السعر (`double`) وبعده الكمية (`int`). وتحت اسم المحل اطبع `Subtotal: ` وبعدها السعر في الكمية.\n\nلو المدخل `12.5 4`، السطر التاني يبقى `Subtotal: 50`.'),
      start: main`std::cout << "== CORNER SHOP ==\n";`,
      input: '12.5 4',
      solution: main`
double price = 0;
int quantity = 0;
std::cin >> price >> quantity;
double subtotal = price * quantity;
std::cout << "== CORNER SHOP ==\n";
std::cout << "Subtotal: " << subtotal << "\n";`,
      hints: [
        t('Create the variables, read them, then calculate.', 'اعمل المتغيرات، اقراهم، وبعدين احسب.'),
        t('Store the result in its own variable. The next piece will need it.', 'خزن الناتج في متغير لوحده، الحتة الجاية هتحتاجه.'),
      ],
      check: {
        cases: [
          { input: '12.5 4', output: '== CORNER SHOP ==\nSubtotal: 50' },
          { input: '3 7', output: '== CORNER SHOP ==\nSubtotal: 21' },
        ],
      },
      done: t('It already does something a calculator would. Next, tax.', 'بقى بيعمل شغل آلة حاسبة. اللي بعده الضريبة.'),
    },
    {
      id: 'tax',
      kind: 'code',
      mode: 'build',
      from: 'subtotal',
      title: t('Piece 3: tax and total', 'حتة 3: الضريبة والإجمالي'),
      body: t('Tax is 14%. Name it with a `const double TAX`, then add two more lines: `Tax: ` and `Total: `.\n\nFor `12.5 4`:\n- `Subtotal: 50`\n- `Tax: 7`\n- `Total: 57`', 'الضريبة 14%. سمّيها بـ `const double TAX`، وزوّد سطرين: `Tax: ` و`Total: `.\n\nلو المدخل `12.5 4`:\n- `Subtotal: 50`\n- `Tax: 7`\n- `Total: 57`'),
      start: '',
      input: '12.5 4',
      solution: main`
const double TAX = 0.14;
double price = 0;
int quantity = 0;
std::cin >> price >> quantity;
double subtotal = price * quantity;
double tax = subtotal * TAX;
std::cout << "== CORNER SHOP ==\n";
std::cout << "Subtotal: " << subtotal << "\n";
std::cout << "Tax: " << tax << "\n";
std::cout << "Total: " << subtotal + tax << "\n";`,
      hints: [
        t('14% as a number is `0.14`.', '14% كرقم هي `0.14`.'),
        t('`TAX` is the rate. `tax` can be the amount: `subtotal * TAX`.', '`TAX` هي النسبة. و`tax` ممكن تبقى المبلغ: `subtotal * TAX`.'),
      ],
      check: {
        cases: [
          { input: '12.5 4', output: '== CORNER SHOP ==\nSubtotal: 50\nTax: 7\nTotal: 57' },
          { input: '100 1', output: '== CORNER SHOP ==\nSubtotal: 100\nTax: 14\nTotal: 114' },
        ],
        uses: [{ code: ['const double TAX', 'constexpr double TAX', 'double const TAX', 'const auto TAX'], say: t('Name the tax rate with `const double TAX`.', 'سمّي نسبة الضريبة بـ `const double TAX`.') }],
      },
      done: t('If the tax changes tomorrow, you edit one line.', 'لو الضريبة اتغيرت بكرة، هتعدّل سطر واحد.'),
    },
    {
      id: 'two-decimals',
      kind: 'watch',
      title: t('Money needs two decimals', 'الفلوس محتاجة رقمين بعد العلامة'),
      body: t('Shops write `57.00`, not `57`. The library `<iomanip>` controls how numbers look. Step through.', 'المحلات بتكتب `57.00` مش `57`. ومكتبة `<iomanip>` بتتحكم في شكل الأرقام. امشي خطوة خطوة.'),
      code: pretty`
double total = 57;
std::cout << total << "\n";
std::cout << std::fixed << std::setprecision(2);
std::cout << total << "\n";
std::cout << 3.14159 << "\n";`,
      after: t('`std::fixed` means "always show the decimals", and `std::setprecision(2)` says how many. They print nothing themselves, and they stay on until you change them. Only the display changes: the value in memory is still 3.14159.', '`std::fixed` يعني "اعرض الكسر دايمًا"، و`std::setprecision(2)` بتقول كام رقم. هما نفسهم مش بيطبعوا حاجة، وبيفضلوا شغالين لحد ما تغيرهم. واللي بيتغير الشكل بس: القيمة في الذاكرة لسه 3.14159.'),
    },
    {
      id: 'receipt',
      kind: 'code',
      mode: 'build',
      from: 'tax',
      title: t('Piece 4: a proper receipt', 'حتة 4: إيصال بجد'),
      body: t('Show every amount with exactly two decimals. Remember the extra `#include`.\n\nFor `12.5 4`:\n- `Subtotal: 50.00`\n- `Tax: 7.00`\n- `Total: 57.00`', 'اعرض كل المبالغ برقمين بعد العلامة بالظبط. وماتنساش الـ `#include` الزيادة.\n\nلو المدخل `12.5 4`:\n- `Subtotal: 50.00`\n- `Tax: 7.00`\n- `Total: 57.00`'),
      start: '',
      input: '12.5 4',
      solution: pretty`
const double TAX = 0.14;
double price = 0;
int quantity = 0;
std::cin >> price >> quantity;
double subtotal = price * quantity;
double tax = subtotal * TAX;
std::cout << std::fixed << std::setprecision(2);
std::cout << "== CORNER SHOP ==\n";
std::cout << "Subtotal: " << subtotal << "\n";
std::cout << "Tax: " << tax << "\n";
std::cout << "Total: " << subtotal + tax << "\n";`,
      hints: [
        t('Add `#include <iomanip>` at the top.', 'حط `#include <iomanip>` فوق.'),
        t('One line before the prints is enough: `std::cout << std::fixed << std::setprecision(2);`', 'سطر واحد قبل الطباعة كفاية: `std::cout << std::fixed << std::setprecision(2);`'),
      ],
      check: {
        cases: [
          { input: '12.5 4', output: '== CORNER SHOP ==\nSubtotal: 50.00\nTax: 7.00\nTotal: 57.00' },
          { input: '19.99 3', output: '== CORNER SHOP ==\nSubtotal: 59.97\nTax: 8.40\nTotal: 68.37' },
        ],
      },
      done: t('That is a cash register. You built it.', 'ده كاشير بجد، وإنت اللي بنيته.'),
    },
    {
      id: 'change',
      kind: 'code',
      mode: 'write',
      title: t('Boss piece: giving change', 'الحتة الصعبة: الباقي'),
      body: t('A new program. The customer is owed some change, a whole number. Read it and print how many notes of 50, 10 and 1 to hand over, using as few as possible.\n\nFor `87`:\n- `50: 1`\n- `10: 3`\n- `1: 7`', 'برنامج جديد. الزبون ليه باقي، رقم صحيح. اقراه واطبع هتديله كام ورقة من فئة 50 و10 و1، بأقل عدد ورق ممكن.\n\nلو المدخل `87`:\n- `50: 1`\n- `10: 3`\n- `1: 7`'),
      start: main`
int change = 0;
std::cin >> change;
`,
      input: '87',
      solution: main`
int change = 0;
std::cin >> change;
std::cout << "50: " << change / 50 << "\n";
change %= 50;
std::cout << "10: " << change / 10 << "\n";
std::cout << "1: " << change % 10 << "\n";`,
      hints: [
        t('How many 50s fit? That is `/`. What is left? That is `%`.', 'كام 50 تدخل؟ دي `/`. ويتبقى كام؟ دي `%`.'),
        t('After giving the 50s, only the remainder matters: `change %= 50;`', 'بعد ما تدي الـ 50ات، اللي يهمك الباقي بس: `change %= 50;`'),
        t('Do the same with 10. What is left after that is in ones.', 'اعمل نفس الحكاية مع الـ 10، واللي يتبقى بعدها كله واحدات.'),
      ],
      check: {
        cases: [
          { input: '87', output: '50: 1\n10: 3\n1: 7' },
          { input: '50', output: '50: 1\n10: 0\n1: 0' },
          { input: '9', output: '50: 0\n10: 0\n1: 9' },
          { input: '249', output: '50: 4\n10: 4\n1: 9' },
        ],
      },
      done: t('Real ATMs and tills solve this same puzzle.', 'ماكينات الـ ATM والكاشيرات الحقيقية بتحل نفس اللغز ده.'),
    },
    {
      id: 'yours',
      kind: 'code',
      mode: 'play',
      from: 'receipt',
      title: t('Now make it yours', 'دلوقتي خليه بتاعك'),
      body: t('No right answer here. Some ideas:\n- your own shop name\n- read the item name with `std::getline`\n- a discount before the tax\n- a second item', 'هنا مفيش إجابة صح. كام فكرة:\n- اسم محلك إنت\n- اقرا اسم المنتج بـ `std::getline`\n- خصم قبل الضريبة\n- منتج تاني'),
      start: '',
      input: '12.5 4',
      solution: pretty`
double price = 0;
int quantity = 0;
std::cin >> price >> quantity;
std::cout << std::fixed << std::setprecision(2);
std::cout << "== MY SHOP ==\n";
std::cout << "Total: " << price * quantity << "\n";`,
      hints: [t('Change one thing, run it, then change the next.', 'غيّر حاجة واحدة، شغّل، وبعدين غيّر اللي بعدها.')],
      check: { differentFrom: '== CORNER SHOP ==\nSubtotal: 50.00\nTax: 7.00\nTotal: 57.00' },
      done: t('Programs you change for fun teach you the most.', 'أكتر حاجة هتعلمك هي البرامج اللي بتلعب فيها بمزاجك.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 1, done', 'الفصل الأول خلص'),
      points: [
        t('You built a program in small steps that each ran.', 'بنيت برنامج على خطوات صغيرة، وكل خطوة كانت شغالة.'),
        t('You used output, variables, types, maths, input and constants together.', 'استخدمت الطباعة والمتغيرات والأنواع والحسابات والمدخلات والثوابت مع بعض.'),
        t('You can read an error and know where to look.', 'بتعرف تقرا الـ error وتعرف تبص فين.'),
      ],
      next: t('Next chapter: programs that make decisions.', 'الفصل الجاي: برامج بتاخد قرارات.'),
    },
  ],
};
