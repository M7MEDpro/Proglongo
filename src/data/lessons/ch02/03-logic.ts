import type { Lesson } from '../types.ts';
import { main, t } from '../write.ts';

export const logic: Lesson = {
  id: 'c2-logic',
  title: t('and, or, not', 'و، أو، مش'),
  shortTitle: 'and, or, not',
  goal: t('Combine several questions into one, without falling into the usual traps.', 'اجمع كذا سؤال في سؤال واحد، من غير ما تقع في الفخاخ المعروفة.'),
  xp: 55,
  steps: [
    {
      id: 'both',
      kind: 'watch',
      title: t('Both must be true: `&&`', 'لازم الاتنين: `&&`'),
      body: t('To ride, you must be at least 140 cm **and** have a ticket. Type a height and a number of tickets. Try `150 0`, then `150 1`, then `120 1`.', 'عشان تركب اللعبة لازم طولك 140 على الأقل **و** معاك تذكرة. اكتب الطول وعدد التذاكر. جرب `150 0` وبعدين `150 1` وبعدين `120 1`.'),
      code: main`
int height = 0;
int tickets = 0;
std::cin >> height >> tickets;
if (height >= 140 && tickets > 0) {
  std::cout << "Get in!";
} else {
  std::cout << "Sorry";
}`,
      input: '150 0',
      after: t('`&&` is read "and". One no is enough to make the whole answer no.', '`&&` بتتقري "و". ولأ واحدة كفاية تخلي الإجابة كلها لأ.'),
    },
    {
      id: 'three',
      kind: 'anatomy',
      title: t('The three words', 'التلات كلمات'),
      body: t('Everything you can say with questions is built from these three.', 'أي حاجة عايز تقولها بالأسئلة بتتبني من التلاتة دول.'),
      parts: [
        { code: '&&', name: t('And', 'و'), says: t('True only when **both** sides are true. Typed twice: a single `&` means something else.', 'true بس لو **الناحيتين** true. بتتكتب مرتين، لأن `&` لوحدها ليها معنى تاني.') },
        { code: '||', name: t('Or', 'أو'), says: t('True when **at least one** side is true. Both is fine too. The `|` key is usually above Enter: Shift and `\\`.', 'true لو **ناحية واحدة على الأقل** true، والاتنين مع بعض ينفع برضه. زرار `|` غالبًا فوق Enter: ‏Shift مع `\\`.') },
        { code: '!', name: t('Not', 'مش'), says: t('Flips the answer: `!true` is `false`. `if (!ready)` reads "if not ready".', 'بتقلب الإجابة: `!true` تبقى `false`. و`if (!ready)` بتتقري "لو مش جاهز".') },
      ],
    },
    {
      id: 'maths-trap',
      kind: 'predict',
      title: t('Written like in maths', 'مكتوبة زي الرياضة'),
      body: t('Is 50 between 1 and 10? Clearly not.', 'هل 50 بين 1 و10؟ أكيد لأ.'),
      code: main`
int x = 50;
if (1 < x < 10) {
  std::cout << "inside";
} else {
  std::cout << "outside";
}`,
      options: [
        { screen: 'outside', why: t('That is what it should print. But follow it in C++ order, left to right.', 'ده اللي المفروض يتطبع. بس امشي فيها بترتيب C++ من الشمال لليمين.') },
        { screen: 'inside', why: t('`1 < x` is true, which counts as 1. Then `1 < 10` is true as well. It is **always** true, for any `x`.', '`1 < x` طلعت true، وقيمتها 1. وبعدين `1 < 10` برضه true. يعني **دايمًا** true مهما كانت `x`.') },
      ],
      answer: 1,
    },
    {
      id: 'range',
      kind: 'code',
      mode: 'fix',
      title: t('Between, the C++ way', 'بين رقمين، بطريقة C++'),
      body: t('Ask two full questions joined by `&&`. Print `valid` only for 1 to 10, with both ends included.', 'اسأل سؤالين كاملين بينهم `&&`. واطبع `valid` بس من 1 لـ 10، والطرفين محسوبين.'),
      start: main`
int x = 0;
std::cin >> x;
if (1 <= x <= 10) {
  std::cout << "valid";
} else {
  std::cout << "invalid";
}`,
      input: '50',
      solution: main`
int x = 0;
std::cin >> x;
if (x >= 1 && x <= 10) {
  std::cout << "valid";
} else {
  std::cout << "invalid";
}`,
      hints: [t('Repeat the variable: `x >= 1 && x <= 10`', 'كرر المتغير: `x >= 1 && x <= 10`')],
      check: { cases: [{ input: '50', output: 'invalid' }, { input: '0', output: 'invalid' }, { input: '1', output: 'valid' }, { input: '10', output: 'valid' }, { input: '11', output: 'invalid' }] },
      done: t('Each side of `&&` must be able to stand alone as a question.', 'كل ناحية من الـ `&&` لازم تنفع سؤال لوحدها.'),
    },
    {
      id: 'or-trap',
      kind: 'predict',
      title: t('Yes, please?', 'تكمّل؟'),
      body: t('The user answered `n`. Read the condition slowly.', 'اليوزر رد بـ `n`. اقرا الشرط براحة.'),
      code: main`
char answer = 'n';
if (answer == 'y' || 'Y') {
  std::cout << "Continue";
} else {
  std::cout << "Stop";
}`,
      options: [
        { screen: 'Stop', why: t("It reads that way in English, but C++ sees two questions: `answer == 'y'`, and just `'Y'`.", "بالكلام كده صح، بس C++ شايفة سؤالين: `answer == 'y'`، و`'Y'` لوحدها.") },
        { screen: 'Continue', why: t("`'Y'` on its own is a value that is not zero, and C++ treats anything but zero as true.", "`'Y'` لوحدها قيمة مش صفر، و C++ بتعتبر أي حاجة غير الصفر true.") },
      ],
      answer: 1,
    },
    {
      id: 'or-fix',
      kind: 'code',
      mode: 'fix',
      title: t('Say it in full', 'قولها كاملة'),
      body: t('Continue for `y` and for `Y`. Stop for anything else.', 'كمّل مع `y` ومع `Y`. وقف مع أي حاجة تانية.'),
      start: main`
char answer = ' ';
std::cin >> answer;
if (answer == 'y' || 'Y') {
  std::cout << "Continue";
} else {
  std::cout << "Stop";
}`,
      input: 'n',
      solution: main`
char answer = ' ';
std::cin >> answer;
if (answer == 'y' || answer == 'Y') {
  std::cout << "Continue";
} else {
  std::cout << "Stop";
}`,
      hints: [t('The part after `||` needs its own `answer ==`.', 'الجزء اللي بعد `||` محتاج `answer ==` خاصة بيه.')],
      check: { cases: [{ input: 'n', output: 'Stop' }, { input: 'y', output: 'Continue' }, { input: 'Y', output: 'Continue' }] },
      done: t('You will use this exact line every time you ask someone "again?".', 'السطر ده بالظبط هتستخدمه كل مرة تسأل حد "تاني؟".'),
    },
    {
      id: 'priority',
      kind: 'predict',
      title: t('Mixing them', 'لما تخلطهم'),
      body: t('The rule at the door: "members or guests, and only with a ticket". This visitor is a member without a ticket.', 'القاعدة على الباب: "أعضاء أو ضيوف، وبشرط معاهم تذكرة". والزائر ده عضو من غير تذكرة.'),
      code: main`
bool member = true;
bool guest = false;
bool ticket = false;
std::cout << (member || guest && ticket);
std::cout << ((member || guest) && ticket);`,
      options: [
        { screen: '00', why: t('`&&` goes before `||`, the way `*` goes before `+`. The first line lets members in without a ticket.', '`&&` بتتنفذ قبل `||`، زي ما `*` قبل `+`. فالسطر الأول بيدخّل الأعضاء من غير تذكرة.') },
        { screen: '10', why: t('The first line means "member, or a guest with a ticket". Brackets in the second one say what the rule really was.', 'السطر الأول معناه "عضو، أو ضيف معاه تذكرة". والأقواس في التاني هي اللي قالت القاعدة الحقيقية.') },
        { screen: '11', why: t('In the second line, `ticket` is false and `&&` needs both.', 'في السطر التاني `ticket` بـ false، و`&&` محتاجة الاتنين.') },
      ],
      answer: 1,
    },
    {
      id: 'short',
      kind: 'watch',
      title: t('C++ stops as soon as it knows', 'C++ بتقف أول ما تعرف'),
      body: t('Dividing by zero crashes a program. This one divides by `people`, which is 0. Step through: does it crash?', 'القسمة على صفر بتوقّع البرنامج. وده بيقسم على `people` وهي بصفر. امشي خطوة خطوة: هيقع؟'),
      code: main`
int people = 0;
int pizzas = 6;
if (people > 0 && pizzas / people >= 2) {
  std::cout << "Two each!";
} else {
  std::cout << "Not enough";
}`,
      after: t('The left side was already no, so the right side was **never calculated**. This is called **short-circuit**. With `||` it stops at the first yes. Put the safety check on the left.', 'الناحية الشمال قالت لأ، فاليمين **ماتحسبتش أصلًا**. ده اسمه **short-circuit**. ومع `||` بتقف عند أول آه. فحط شرط الأمان على الشمال.'),
    },
    {
      id: 'safe-order',
      kind: 'code',
      mode: 'fix',
      title: t('Swap the guard', 'الحارس في المكان الغلط'),
      body: t('Same idea, wrong order. It crashes when `people` is 0. Fix it without removing either question.', 'نفس الفكرة بس الترتيب غلط، وبيقع لما `people` تبقى 0. صلّحه من غير ما تشيل أي سؤال.'),
      start: main`
int people = 0;
std::cin >> people;
if (12 / people >= 3 && people != 0) {
  std::cout << "Enough";
} else {
  std::cout << "Not enough";
}`,
      input: '0',
      solution: main`
int people = 0;
std::cin >> people;
if (people != 0 && 12 / people >= 3) {
  std::cout << "Enough";
} else {
  std::cout << "Not enough";
}`,
      hints: [t('First make sure it is safe, then divide.', 'اتأكد إنه أمان الأول، وبعدين اقسم.')],
      check: { cases: [{ input: '0', output: 'Not enough' }, { input: '4', output: 'Enough' }, { input: '5', output: 'Not enough' }], uses: [{ code: ['&&', 'and'], say: t('Keep both questions joined by `&&`.', 'سيب السؤالين وبينهم `&&`.') }] },
      done: t('Real programs are full of this pattern: check it exists, then use it.', 'البرامج الحقيقية مليانة بالشكل ده: اتأكد إنه موجود، وبعدين استخدمه.'),
    },
    {
      id: 'not',
      kind: 'predict',
      title: t('Turning a question around', 'تقلب السؤال'),
      body: t('`!( ... )` flips everything inside the brackets.', '`!( ... )` بتقلب كل اللي جوه الأقواس.'),
      code: main`
int age = 15;
bool ticket = true;
std::cout << !(age >= 18 && ticket);
std::cout << (age < 18 || !ticket);`,
      options: [
        { screen: '10', why: t('They are the same rule written twice. If one is true, so is the other.', 'دول نفس القاعدة مكتوبة مرتين. لو واحدة true التانية كمان.') },
        { screen: '11', why: t('"Not (adult and ticket)" is the same as "not adult, or no ticket". Moving `!` inside flips each question and turns `&&` into `||`.', '"مش (كبير ومعاه تذكرة)" هي هي "مش كبير، أو معهوش تذكرة". لما تدخّل الـ `!` جوه، كل سؤال بيتقلب و`&&` بتبقى `||`.') },
        { screen: '00', why: t('The visitor is 15, so "adult with a ticket" is false, and `!` flips it.', 'الزائر عنده 15، فـ "كبير ومعاه تذكرة" بـ false، و`!` بتقلبها.') },
      ],
      answer: 1,
    },
    {
      id: 'leap',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: leap years', 'تحدي: السنة الكبيسة'),
      body: t('A year is a leap year if it divides by 4, **except** centuries, which must divide by 400.\n\nRead a year and print `leap` or `normal`. 2024 and 2000 are leap years. 2023 and 1900 are not.', 'السنة بتبقى كبيسة لو بتقبل القسمة على 4، **إلا** سنين القرون، دي لازم تقبل القسمة على 400.\n\nاقرا السنة واطبع `leap` أو `normal`. ‏2024 و2000 كبيسة. 2023 و1900 لأ.'),
      start: main`
int year = 0;
std::cin >> year;
`,
      input: '2024',
      solution: main`
int year = 0;
std::cin >> year;
if ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0) {
  std::cout << "leap";
} else {
  std::cout << "normal";
}`,
      hints: [
        t('"Divides by 4" is `year % 4 == 0`.', '"بتقبل القسمة على 4" هي `year % 4 == 0`.'),
        t('Say it in words first: (by 4 and not by 100) or by 400.', 'قولها بالكلام الأول: (على 4 ومش على 100) أو على 400.'),
      ],
      check: { cases: [{ input: '2024', output: 'leap' }, { input: '2023', output: 'normal' }, { input: '1900', output: 'normal' }, { input: '2000', output: 'leap' }] },
      done: t('Your phone runs this same rule to know whether February has 29 days.', 'موبايلك بيستخدم نفس القاعدة دي عشان يعرف فبراير 29 يوم ولا لأ.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`&&` needs both, `||` needs one, `!` flips.', '`&&` عايزة الاتنين، `||` كفاية واحدة، و`!` بتقلب.'),
        t('"Between" is two questions: `x >= 1 && x <= 10`.', '"بين رقمين" يعني سؤالين: `x >= 1 && x <= 10`.'),
        t("Every side is a full question: `a == 'y' || a == 'Y'`.", "كل ناحية سؤال كامل: `a == 'y' || a == 'Y'`."),
        t('Put the safety check first and C++ will skip the dangerous part.', 'حط شرط الأمان الأول، و C++ هتعدّي الجزء الخطر.'),
        t('When you mix `&&` and `||`, add brackets.', 'لو خلطت `&&` مع `||` حط أقواس.'),
      ],
      next: t('Next: decisions inside decisions.', 'اللي جاي: قرارات جوه قرارات.'),
    },
  ],
};
