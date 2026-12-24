import type { Lesson } from '../types.ts';
import { main, t } from '../write.ts';

export const ticketMachine: Lesson = {
  id: 'c2-project',
  title: t('Project: ticket machine', 'مشروع: ماكينة تذاكر'),
  shortTitle: 'Project: ticket machine',
  goal: t('Build a ticket machine that handles choices, discounts and bad input.', 'ابني ماكينة تذاكر بتتعامل مع الاختيارات والخصومات والمدخلات الغلط.'),
  xp: 100,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('What does it have to decide?', 'هتاخد قرارات إيه؟'),
      body: t('Stand in front of a ticket machine and list its decisions:\n- which ticket? A choice from a list, so a `switch`\n- any discount? Ranges of age, so an `if` chain\n- enough money? One comparison, two endings\n- what if someone presses a button that does not exist?\n\nThat last one separates a toy from a program people can use. You will build one piece at a time, and your code moves with you.', 'تخيل نفسك واقف قدام ماكينة تذاكر، واكتب القرارات اللي بتاخدها:\n- أنهي تذكرة؟ اختيار من قايمة، يبقى `switch`\n- فيه خصم؟ مدى سن، يبقى سلسلة `if`\n- الفلوس كفاية؟ مقارنة واحدة بنهايتين\n- طب لو حد داس على زرار مش موجود؟\n\nالأخيرة دي هي الفرق بين لعبة وبرنامج الناس تقدر تستخدمه. هتبني حتة حتة، والكود بينتقل معاك.'),
    },
    {
      id: 'choice',
      kind: 'code',
      mode: 'build',
      title: t('Piece 1: which ticket?', 'حتة 1: أنهي تذكرة؟'),
      body: t('Read a choice and set a `double price`:\n- 1, bus: 10\n- 2, metro: 15\n- 3, tram: 8\n\nPrint `Price: 10`. For any other choice, print only `No such ticket`.', 'اقرا الاختيار وحدد `double price`:\n- 1، أتوبيس: 10\n- 2، مترو: 15\n- 3، ترام: 8\n\nاطبع `Price: 10`. ومع أي اختيار تاني اطبع `No such ticket` بس.'),
      start: main`
int choice = 0;
std::cin >> choice;
double price = 0;
`,
      input: '1',
      solution: main`
int choice = 0;
std::cin >> choice;
double price = 0;
switch (choice) {
  case 1:
    price = 10;
    break;
  case 2:
    price = 15;
    break;
  case 3:
    price = 8;
    break;
  default:
    std::cout << "No such ticket";
    return 0;
}
std::cout << "Price: " << price << "\n";`,
      hints: [
        t('Each `case` only sets the price. Print it once, after the `switch`.', 'كل `case` بتحدد السعر بس. واطبعه مرة واحدة بعد الـ `switch`.'),
        t('To stop early, `return 0;` ends `main` on the spot. Use it in `default`.', 'عشان تقف بدري، `return 0;` بتنهي `main` في مكانها. حطها في `default`.'),
      ],
      check: { cases: [{ input: '1', output: 'Price: 10' }, { input: '2', output: 'Price: 15' }, { input: '3', output: 'Price: 8' }, { input: '7', output: 'No such ticket' }] },
      done: t('Dealing with the bad case first and leaving early keeps the rest of the program simple.', 'لما تخلص من الحالة الغلط الأول وتخرج بدري، باقي البرنامج بيبقى بسيط.'),
    },
    {
      id: 'discount',
      kind: 'code',
      mode: 'build',
      from: 'choice',
      title: t('Piece 2: discounts', 'حتة 2: الخصومات'),
      body: t('After the choice, also read an age. Under 6 travels free. 60 or older pays half. Print the final price.\n\n- `2 70` prints `Price: 7.5`\n- `1 4` prints `Price: 0`', 'بعد الاختيار اقرا السن كمان. أقل من 6 ببلاش. و60 أو أكتر بنص السعر. اطبع السعر النهائي.\n\n- `2 70` تطبع `Price: 7.5`\n- `1 4` تطبع `Price: 0`'),
      start: '',
      input: '2 70',
      solution: main`
int choice = 0;
int age = 0;
std::cin >> choice >> age;
double price = 0;
switch (choice) {
  case 1:
    price = 10;
    break;
  case 2:
    price = 15;
    break;
  case 3:
    price = 8;
    break;
  default:
    std::cout << "No such ticket";
    return 0;
}
if (age < 6) {
  price = 0;
} else if (age >= 60) {
  price /= 2;
}
std::cout << "Price: " << price << "\n";`,
      hints: [t('Put the discount between the `switch` and the print.', 'حط الخصم بين الـ `switch` والطباعة.'), t('Half price is `price /= 2;`. It keeps the decimals because `price` is a `double`.', 'نص السعر هو `price /= 2;`، والكسر محفوظ عشان `price` نوعها `double`.')],
      check: {
        cases: [{ input: '2 70', output: 'Price: 7.5' }, { input: '1 4', output: 'Price: 0' }, { input: '3 30', output: 'Price: 8' }, { input: '1 60', output: 'Price: 5' }, { input: '1 6', output: 'Price: 10' }, { input: '9 30', output: 'No such ticket' }],
      },
      done: t('The ticket and the discount are two separate decisions, so they are two separate pieces of code.', 'التذكرة والخصم قرارين منفصلين، فبقوا حتتين كود منفصلين.'),
    },
    {
      id: 'payment',
      kind: 'code',
      mode: 'build',
      from: 'discount',
      title: t('Piece 3: payment', 'حتة 3: الدفع'),
      body: t('Read a third value: the money put in. Under the price, print one more line:\n- enough: `Change: 5`\n- not enough: `Need 2 more`\n\n`1 30 15` ends with `Change: 5`, and `1 30 8` with `Need 2 more`.', 'اقرا قيمة تالتة: الفلوس اللي اتحطت. وتحت السعر اطبع سطر كمان:\n- لو كفاية: `Change: 5`\n- لو مش كفاية: `Need 2 more`\n\n`1 30 15` تنتهي بـ `Change: 5`، و`1 30 8` بـ `Need 2 more`.'),
      start: '',
      input: '1 30 15',
      solution: main`
int choice = 0;
int age = 0;
double money = 0;
std::cin >> choice >> age >> money;
double price = 0;
switch (choice) {
  case 1:
    price = 10;
    break;
  case 2:
    price = 15;
    break;
  case 3:
    price = 8;
    break;
  default:
    std::cout << "No such ticket";
    return 0;
}
if (age < 6) {
  price = 0;
} else if (age >= 60) {
  price /= 2;
}
std::cout << "Price: " << price << "\n";
if (money >= price) {
  std::cout << "Change: " << money - price;
} else {
  std::cout << "Need " << price - money << " more";
}`,
      hints: [t('Paying exactly the price is enough.', 'لو دفع السعر بالظبط يبقى كفاية.'), t('The missing amount is `price - money`.', 'المبلغ الناقص هو `price - money`.')],
      check: {
        cases: [
          { input: '1 30 15', output: 'Price: 10\nChange: 5' }, { input: '1 30 8', output: 'Price: 10\nNeed 2 more' },
          { input: '1 30 10', output: 'Price: 10\nChange: 0' }, { input: '2 65 10', output: 'Price: 7.5\nChange: 2.5' }, { input: '4 30 10', output: 'No such ticket' },
        ],
      },
      done: t('Choice, discount, payment. That machine works.', 'اختيار وخصم ودفع. الماكينة دي شغالة.'),
    },
    {
      id: 'attack',
      kind: 'code',
      mode: 'build',
      from: 'payment',
      title: t('Piece 4: nonsense input', 'حتة 4: مدخلات مش منطقية'),
      body: t('What happens with an age of -5, or 300? Right after reading, refuse any age below 0 or above 120: print `Check your age` and stop.', 'إيه اللي يحصل مع سن -5 أو 300؟ بعد القراية على طول ارفض أي سن أقل من 0 أو أكبر من 120: اطبع `Check your age` ووقف.'),
      start: '',
      input: '1 -5 20',
      solution: main`
int choice = 0;
int age = 0;
double money = 0;
std::cin >> choice >> age >> money;
if (age < 0 || age > 120) {
  std::cout << "Check your age";
  return 0;
}
double price = 0;
switch (choice) {
  case 1:
    price = 10;
    break;
  case 2:
    price = 15;
    break;
  case 3:
    price = 8;
    break;
  default:
    std::cout << "No such ticket";
    return 0;
}
if (age < 6) {
  price = 0;
} else if (age >= 60) {
  price /= 2;
}
std::cout << "Price: " << price << "\n";
if (money >= price) {
  std::cout << "Change: " << money - price;
} else {
  std::cout << "Need " << price - money << " more";
}`,
      hints: [t('Is it `&&` or `||`? Can an age be below 0 **and** above 120?', '`&&` ولا `||`؟ فيه سن ينفع يبقى أقل من 0 **و** أكبر من 120؟')],
      check: {
        cases: [
          { input: '1 -5 20', output: 'Check your age' }, { input: '1 300 20', output: 'Check your age' },
          { input: '1 0 0', output: 'Price: 0\nChange: 0' }, { input: '1 120 20', output: 'Price: 5\nChange: 15' }, { input: '2 40 20', output: 'Price: 15\nChange: 5' },
        ],
      },
      done: t('Never trust input. Check it at the door, and the rest of the code can relax.', 'ماتثقش في أي مدخل. راجعه على الباب، وباقي الكود يشتغل وهو مطمن.'),
    },
    {
      id: 'yours',
      kind: 'code',
      mode: 'play',
      from: 'attack',
      title: t('Make it your city', 'خليها مدينتك'),
      body: t('Ideas:\n- real prices from where you live\n- a student discount\n- a return ticket that costs less than two\n- print a menu before reading', 'كام فكرة:\n- أسعار حقيقية من مدينتك\n- خصم للطلبة\n- تذكرة رايح جاي أرخص من اتنين\n- اطبع منيو قبل القراية'),
      start: '',
      input: '1 30 20',
      solution: main`
int choice = 0;
int age = 0;
double money = 0;
std::cout << "1 Bus  2 Metro  3 Tram\n";
std::cin >> choice >> age >> money;
std::cout << (choice == 2 ? "Metro" : "Other");`,
      hints: [t('Change one thing, run it, and check that the old inputs still work.', 'غيّر حاجة واحدة وشغّل، واتأكد إن المدخلات القديمة لسه شغالة.')],
      check: { differentFrom: 'Price: 10\nChange: 10' },
      done: t('Every program you use is a pile of small decisions like these.', 'أي برنامج بتستخدمه هو كومة قرارات صغيرة زي دي.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 2, done', 'الفصل التاني خلص'),
      points: [
        t('You split a problem into separate decisions.', 'قسمت المشكلة لقرارات منفصلة.'),
        t('You chose between `switch`, `if` chains and a single comparison, and knew why.', 'اخترت بين `switch` وسلسلة `if` ومقارنة واحدة، وإنت عارف ليه.'),
        t('You refused bad input before using it.', 'رفضت المدخل الغلط قبل ما تستخدمه.'),
      ],
      next: t('One thing is missing: the machine serves one customer and dies. Next chapter: loops.', 'فاضل حاجة: الماكينة بتخدم زبون واحد وتموت. الفصل الجاي: loops.'),
    },
  ],
};
