import type { Lesson } from '../types.ts';
import { cpp, main, p, program, t } from '../write.ts';

export const cleanCode: Lesson = {
  id: 'c6-clean',
  title: t('Names, comments & clean code', 'الأسماء والـ comments والكود النضيف'),
  shortTitle: 'Clean code',
  goal: t('Write code that you still understand in six months.', 'اكتب كود تفهمه إنت نفسك بعد 6 شهور.'),
  xp: 55,
  steps: [
    {
      id: 'riddle',
      kind: 'predict',
      title: t('A riddle', 'فزورة'),
      body: t('This code is correct. What does it print, and how long did it take you to find out?', 'الكود ده صح. هيطبع إيه؟ وأخدت وقت قد إيه عشان تعرف؟'),
      code: program(cpp`int f(int a, int b) {
  int x = a;
  if (a > 10) x = a - b;
  return x;
}`, cpp`std::cout << f(12, 2) << " " << f(8, 2);`),
      options: [
        { screen: '10 8', why: t('Right. But what is it **for**? The names `f`, `a`, `b` and `x` keep that a secret.', 'صح. بس ده **بيعمل إيه** أصلًا؟ الأسماء `f` و`a` و`b` و`x` مخبيين السر.') },
        { screen: '10 6', why: t('8 is not more than 10, so nothing is taken off.', '8 مش أكبر من 10، فمفيش حاجة هتتخصم.') },
        { screen: '12 8', why: t('12 is more than 10, so 2 is taken off.', '12 أكبر من 10، فهيتخصم 2.') },
      ],
      answer: 0,
    },
    {
      id: 'same',
      kind: 'watch',
      title: t('The same code, with names', 'نفس الكود، بس بأسماء'),
      body: t('Exactly the same instructions. Now you can read it like a sentence.', 'نفس التعليمات بالظبط. بس دلوقتي بتتقري كأنها جملة.'),
      code: program(cpp`const int FREE_LIMIT = 10;

int priceAfterCoupon(int price, int coupon) {
  if (price > FREE_LIMIT) {
    return price - coupon;
  }
  return price;
}`, cpp`std::cout << priceAfterCoupon(12, 2);`),
      after: t('Code is written once and read ten times, mostly by you. Names are free, so spend them well.', 'الكود بيتكتب مرة ويتقري عشرة، وغالبًا إنت اللي هتقراه. والأسماء ببلاش، فاختارها كويس.'),
    },
    {
      id: 'names',
      kind: 'idea',
      title: t('How to choose a name', 'تختار اسم إزاي'),
      body: p(
        [
          '- **Things** get a noun: `price`, `playerName`, `openTickets`.\n- **Functions** get a verb: `printBoard`, `readAge`, `countWords`.\n- **Yes or no** gets a question: `isOpen`, `hasTicket`, `canMove`.\n- **Constants** stand out: `MAX_PLAYERS`.',
          'Say the unit when there is one: `delaySeconds` beats `delay`. Short names are fine in tiny places, like `i` in a loop.',
          'C++ does not care whether you write `playerName` or `player_name`. Pick one style and stay with it in the whole project.',
        ],
        [
          '- **الحاجات** اسم: `price` و`playerName` و`openTickets`.\n- **الدوال** فعل: `printBoard` و`readAge` و`countWords`.\n- **آه أو لأ** سؤال: `isOpen` و`hasTicket` و`canMove`.\n- **الثوابت** تبان من بعيد: `MAX_PLAYERS`.',
          'لو فيه وحدة قياس اكتبها: `delaySeconds` أحسن من `delay`. والأسماء القصيرة عادي في الأماكن الصغيرة، زي `i` في loop.',
          'C++ مش فارق معاها `playerName` ولا `player_name`. اختار ستايل واحد وامشي عليه في المشروع كله.',
        ],
      ),
    },
    {
      id: 'magic',
      kind: 'code',
      mode: 'fix',
      title: t('Magic numbers', 'أرقام سحرية'),
      body: t('The ticket price went up from 50 to 60. Somebody changed two places and forgot the third. Put the price in **one** constant called `TICKET_PRICE` and use it everywhere. The right screen is `60 180 540`.', 'التذكرة غليت من 50 لـ 60. حد غيّر مكانين ونسي التالت. حط السعر في constant **واحد** اسمه `TICKET_PRICE` واستخدمه في كل حتة. الشاشة الصح `60 180 540`.'),
      start: main`
std::cout << 60 << " ";
std::cout << 60 * 3 << " ";
std::cout << 50 * 10 - 50;`,
      solution: main`
const int TICKET_PRICE = 60;
std::cout << TICKET_PRICE << " ";
std::cout << TICKET_PRICE * 3 << " ";
std::cout << TICKET_PRICE * 10 - TICKET_PRICE;`,
      hints: [t('`const int TICKET_PRICE = 60;` at the top of `main`.', '`const int TICKET_PRICE = 60;` في أول `main`.')],
      check: { cases: [{ output: '60 180 540' }], uses: [{ code: 'TICKET_PRICE * 3', say: t('Use `TICKET_PRICE` in place of the number everywhere.', 'استخدم `TICKET_PRICE` مكان الرقم في كل حتة.') }] },
      done: t('Next time the price changes, you change one line. A number without a name is called a **magic number**.', 'المرة الجاية لما السعر يتغير هتغيّر سطر واحد. والرقم اللي من غير اسم بيسموه **magic number**.'),
    },
    {
      id: 'liar',
      kind: 'predict',
      title: t('Who do you believe?', 'هتصدّق مين؟'),
      body: t('The comment says one thing. What does the screen say?', 'الـ comment بيقول حاجة. الشاشة هتقول إيه؟'),
      code: main`
int price = 200;
// Take 10 percent off
price = price - price / 5;
std::cout << price;`,
      options: [
        { screen: '180', why: t('That is what the comment promises, but the computer never reads comments. `200 / 5` is 40.', 'ده اللي الـ comment بيوعد بيه، بس الكمبيوتر مابيقراش comments. و`200 / 5` بـ 40.') },
        { screen: '160', why: t('Somebody changed the discount and forgot the comment. A comment that lies is worse than no comment.', 'حد غيّر الخصم ونسي الـ comment. والـ comment الكداب أوحش من مفيش.') },
        { screen: '195', why: t('`price / 5` is a fifth of the price, not the number 5.', '`price / 5` يعني خُمس السعر، مش الرقم 5.') },
      ],
      answer: 1,
    },
    {
      id: 'comments',
      kind: 'idea',
      title: t('Comments say why', 'الـ comment بيقول ليه'),
      body: p(
        [
          'The code already says **what** happens. A good comment says what the code cannot: **why**.',
          '- Bad: `i++; // add one to i`\n- Good: `i++; // row 0 is the title`',
          'When you want to write a comment that explains a confusing line, first try a better name. Often the comment becomes unnecessary.',
          'And delete old code instead of putting it in comments. You will learn a tool that remembers old versions for you at the end of this chapter.',
        ],
        [
          'الكود لوحده بيقول **إيه** اللي بيحصل. الـ comment الحلو بيقول اللي الكود مش عارف يقوله: **ليه**.',
          '- وحش: `i++; // add one to i`\n- حلو: `i++; // row 0 is the title`',
          'لما تلاقي نفسك عايز تكتب comment يشرح سطر ملخبط، جرّب الأول اسم أحسن. كتير هتلاقي الـ comment مالوش لازمة.',
          'والكود القديم امسحه بدل ما تحطه في comments. في آخر الفصل هتتعلم أداة بتفتكرلك النسخ القديمة.',
        ],
      ),
      code: program(cpp`// The shop closes for one hour, so 13 is not a working hour.
bool isOpen(int hour) {
  return hour >= 9 && hour < 18 && hour != 13;
}`, cpp`std::cout << isOpen(12) << isOpen(13);`),
    },
    {
      id: 'repeat',
      kind: 'code',
      mode: 'fix',
      title: t('Say it once', 'قولها مرة واحدة'),
      body: t('The same three lines appear twice, and one copy has a mistake. Write a function `printTitle(text)` that prints a line of 10 dashes, the text, and 10 dashes again. Then use it for both titles.', 'نفس التلات سطور مكتوبين مرتين، ونسخة منهم فيها غلطة. اكتب دالة `printTitle(text)` تطبع سطر فيه 10 شرطات، وبعده الكلام، وبعده 10 شرطات تاني. واستخدمها للعنوانين.'),
      start: program(cpp`// Write printTitle here`, cpp`std::cout << "----------\n";
std::cout << "Menu\n";
std::cout << "----------\n";
std::cout << "Tea 10\n";
std::cout << "----------\n";
std::cout << "Bill\n";
std::cout << "---------\n";`, 'string'),
      solution: program(cpp`void printTitle(const std::string& text) {
  const std::string line = "----------";
  std::cout << line << "\n" << text << "\n" << line << "\n";
}`, cpp`printTitle("Menu");
std::cout << "Tea 10\n";
printTitle("Bill");`, 'string'),
      hints: [
        t('It prints and returns nothing: `void printTitle(const std::string& text)`.', 'بتطبع ومابترجعش حاجة: `void printTitle(const std::string& text)`.'),
        t('In `main`: `printTitle("Menu");`, then the tea, then `printTitle("Bill");`.', 'في `main`: `printTitle("Menu");`، وبعدها الشاي، وبعدها `printTitle("Bill");`.'),
      ],
      check: {
        cases: [{ output: '----------\nMenu\n----------\nTea 10\n----------\nBill\n----------' }],
        calls: [{ code: 'printTitle("Hello");', prints: '----------\nHello\n----------' }],
      },
      done: t('Copied code gets fixed in one place and stays broken in the other. A function cannot do that.', 'الكود المنسوخ بتصلّحه في مكان ويفضل بايظ في التاني. الدالة مابيحصلش فيها كده.'),
    },
    {
      id: 'early',
      kind: 'code',
      mode: 'fix',
      title: t('Leave early', 'امشي بدري'),
      body: t('Three `if`s inside each other, and somewhere in there a wrong answer: a person who is banned gets in. Turn it around: handle every "no" first with `return false;`, and end with one `return true;`.\n\nYou get in when you are 18 or older, have a ticket, and are not banned.', 'تلات `if` جوه بعض، وفي النص إجابة غلط: اللي ممنوع بيدخل. اقلبها: خلّص كل "لأ" الأول بـ `return false;`، وفي الآخر `return true;` واحدة.\n\nبتدخل لو عندك 18 أو أكتر، ومعاك تذكرة، ومش ممنوع.'),
      start: program(cpp`bool canEnter(int age, bool hasTicket, bool isBanned) {
  bool result = false;
  if (age >= 18) {
    if (hasTicket) {
      if (!isBanned) {
        result = true;
      } else {
        result = true;
      }
    }
  }
  return result;
}`, cpp`std::cout << canEnter(20, true, false) << canEnter(20, true, true);`),
      solution: program(cpp`bool canEnter(int age, bool hasTicket, bool isBanned) {
  if (age < 18) {
    return false;
  }
  if (!hasTicket) {
    return false;
  }
  if (isBanned) {
    return false;
  }
  return true;
}`, cpp`std::cout << canEnter(20, true, false) << canEnter(20, true, true);`),
      hints: [t('First line: `if (age < 18) { return false; }`', 'أول سطر: `if (age < 18) { return false; }`'), t('Then the same for "no ticket" and "banned".', 'وبعدها نفس الفكرة لـ "مفيش تذكرة" و"ممنوع".')],
      check: {
        cases: [{ output: '10' }],
        calls: [
          { code: 'std::cout << canEnter(18, true, false) << canEnter(17, true, false) << canEnter(30, false, false) << canEnter(30, false, true);', prints: '1000' },
        ],
      },
      done: t('Flat code is easy to check: read down, one reason at a time. This is called an **early return**.', 'الكود المفرود سهل تراجعه: انزل بعينك، سبب ورا سبب. ده اسمه **early return**.'),
    },
    {
      id: 'one-job',
      kind: 'code',
      mode: 'fix',
      title: t('One function, one job', 'دالة واحدة، شغلانة واحدة'),
      body: t('`average` calculates **and** prints, so nobody can use the number. Make it only **return** the average, and print in `main`. The screen stays `Average: 7.5`.', '`average` بتحسب **و**بتطبع، فمحدش يعرف يستخدم الرقم. خليها **ترجّع** المتوسط بس، واطبع في `main`. الشاشة تفضل `Average: 7.5`.'),
      start: program(cpp`void average(int a, int b) {
  std::cout << "Average: " << (a + b) / 2.0;
}`, cpp`average(7, 8);`),
      solution: program(cpp`double average(int a, int b) {
  return (a + b) / 2.0;
}`, cpp`std::cout << "Average: " << average(7, 8);`),
      hints: [t('Change `void` to `double` and `std::cout << ...` to `return`.', 'غيّر `void` لـ `double`، و`std::cout << ...` لـ `return`.')],
      check: { cases: [{ output: 'Average: 7.5' }], calls: [{ code: 'std::cout << average(1, 2) + 1 << " " << average(4, 4);', prints: '2.5 4' }] },
      done: t('If you need the word "and" to describe a function, it is probably two functions.', 'لو محتاج كلمة "و" عشان توصف الدالة، يبقى غالبًا دي دالتين.'),
    },
    {
      id: 'format',
      kind: 'idea',
      title: t('Let the editor tidy up', 'سيب الـ editor يرتّب'),
      body: p(
        [
          'Spaces and line breaks mean nothing to C++, and a lot to eyes. Things inside `{ }` move to the right, and every step of the thought gets its own line.',
          'You do not have to do it by hand. In VS Code press **Shift + Alt + F** (on a Mac **Shift + Option + F**) and the whole file is tidied. You can also turn on **Format On Save** in the settings and never think about it again.',
        ],
        [
          'المسافات والسطور مش فارقة مع C++، بس فارقة أوي مع العين. اللي جوه `{ }` بيتزق لجوه، وكل خطوة في التفكير ليها سطر.',
          'ومش لازم تعمل ده بإيدك. في VS Code دوس **Shift + Alt + F** (وعلى الـ Mac ‏**Shift + Option + F**) والملف كله يترتب. وممكن تشغّل **Format On Save** من الـ settings وتنسى الموضوع خالص.',
        ],
      ),
      code: main`
int points = 7;
if (points > 5) {
  std::cout << "Well done!";
}`,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Nouns for things, verbs for functions, questions for `bool`.', 'اسم للحاجات، وفعل للدوال، وسؤال للـ `bool`.'),
        t('No magic numbers: give them a name with `const`.', 'مفيش magic numbers: اديها اسم بـ `const`.'),
        t('Comments say **why**. The code says what.', 'الـ comments بتقول **ليه**. والكود بيقول إيه.'),
        t('Say it once, leave early, one job per function.', 'قولها مرة، وامشي بدري، وشغلانة واحدة لكل دالة.'),
      ],
      next: t('Next: what the compiler does with all of this.', 'اللي جاي: الـ compiler بيعمل إيه بكل ده.'),
    },
  ],
};
