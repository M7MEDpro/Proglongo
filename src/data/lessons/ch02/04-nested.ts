import type { Lesson } from '../types.ts';
import { main, t } from '../write.ts';

export const nested: Lesson = {
  id: 'c2-nested',
  title: t('Decisions inside decisions', 'قرارات جوه قرارات'),
  shortTitle: 'Nested if & ternary',
  goal: t('Put one decision inside another, know where variables live, and write tiny decisions in one line.', 'حط قرار جوه قرار، واعرف المتغير بيعيش فين، واكتب القرارات الصغيرة في سطر واحد.'),
  xp: 55,
  steps: [
    {
      id: 'inside',
      kind: 'watch',
      title: t('A question that only makes sense after another', 'سؤال ملوش معنى غير بعد سؤال'),
      body: t('An ATM asks for the amount only if the PIN is right. Type a PIN, a balance and an amount. Try `1234 500 200`, `1234 100 200` and `1 500 200`.', 'ماكينة الـ ATM مش هتبص على المبلغ غير لو الـ PIN صح. اكتب الـ PIN والرصيد والمبلغ. جرب `1234 500 200` و`1234 100 200` و`1 500 200`.'),
      code: main`
int pin = 0;
int balance = 0;
int amount = 0;
std::cin >> pin >> balance >> amount;
if (pin == 1234) {
  if (amount <= balance) {
    std::cout << "Take your cash";
  } else {
    std::cout << "Not enough money";
  }
} else {
  std::cout << "Wrong PIN";
}`,
      input: '1234 100 200',
      after: t('Three endings from two questions. With `&&` you could not tell the last two apart, and the customer would not know what went wrong.', 'تلات نهايات من سؤالين. لو استخدمت `&&` مش هتعرف تفرّق بين آخر اتنين، والعميل مش هيعرف المشكلة فين.'),
    },
    {
      id: 'dangling',
      kind: 'predict',
      title: t('Whose else is it?', 'الـ else دي بتاعة مين؟'),
      body: t('No braces this time. The spaces suggest the `else` belongs to the first `if`.', 'المرة دي مفيش أقواس. والمسافات بتوحي إن الـ `else` بتاعة أول `if`.'),
      code: main`
bool raining = false;
bool umbrella = false;
if (raining)
  if (umbrella)
    std::cout << "Go out. ";
else
  std::cout << "Sunny! ";
std::cout << "End";`,
      options: [
        { screen: 'Sunny! End', why: t('It looks that way, but C++ does not read the spaces.', 'شكلها كده، بس C++ مش بتقرا المسافات.') },
        { screen: 'End', why: t('An `else` joins the **nearest** `if` above it, so it belongs to `umbrella`. Since it is not raining, all of that was skipped.', 'الـ `else` بتروح لـ **أقرب** `if` فوقها، يعني بتاعة `umbrella`. وعشان مفيش مطر، كل ده اتعدّى.') },
        { screen: 'Go out. End', why: t('`raining` is false, so nothing inside runs.', '`raining` بـ false، فمفيش حاجة جواها هتتنفذ.') },
      ],
      answer: 1,
    },
    {
      id: 'braces-fix',
      kind: 'code',
      mode: 'fix',
      title: t('Say what you mean', 'وضّح قصدك'),
      body: t('Add braces so the `else` belongs to `raining`. Input is two numbers, 1 for yes and 0 for no: raining, then umbrella.\n- `0 0` prints `Sunny`\n- `1 1` prints `Go out`\n- `1 0` prints nothing but `End`', 'حط أقواس عشان الـ `else` تبقى بتاعة `raining`. المدخل رقمين، 1 يعني آه و0 يعني لأ: مطر، وبعدها شمسية.\n- `0 0` تطبع `Sunny`\n- `1 1` تطبع `Go out`\n- `1 0` تطبع `End` بس'),
      start: main`
bool raining = false;
bool umbrella = false;
std::cin >> raining >> umbrella;
if (raining)
  if (umbrella)
    std::cout << "Go out\n";
else
  std::cout << "Sunny\n";
std::cout << "End";`,
      input: '0 0',
      solution: main`
bool raining = false;
bool umbrella = false;
std::cin >> raining >> umbrella;
if (raining) {
  if (umbrella) {
    std::cout << "Go out\n";
  }
} else {
  std::cout << "Sunny\n";
}
std::cout << "End";`,
      hints: [t('Close the first block with `}` right before the `else`.', 'اقفل البلوك الأول بـ `}` قبل الـ `else` على طول.')],
      check: { cases: [{ input: '0 0', output: 'Sunny\nEnd' }, { input: '1 1', output: 'Go out\nEnd' }, { input: '1 0', output: 'End' }] },
      done: t('Braces everywhere, even around one line. This bug then becomes impossible.', 'أقواس في كل حتة حتى لو سطر واحد، وساعتها الغلطة دي مستحيل تحصل.'),
    },
    {
      id: 'scope',
      kind: 'watch',
      title: t('Boxes disappear at `}`', 'الصناديق بتختفي عند `}`'),
      body: t('A variable created inside a block lives only until that block closes. Watch `bonus` in the memory panel.', 'المتغير اللي بيتعمل جوه بلوك بيعيش لحد ما البلوك يقفل بس. راقب `bonus` في لوحة الذاكرة.'),
      code: main`
int score = 80;
if (score > 50) {
  int bonus = 20;
  score += bonus;
}
std::cout << score;`,
      after: t('`score` was created outside, so its change survived. `bonus` is gone. The region where a name exists is called its **scope**.', '`score` معمولة بره، فالتغيير فضل. و`bonus` اختفت. المنطقة اللي الاسم عايش فيها اسمها **scope**.'),
    },
    {
      id: 'scope-fix',
      kind: 'code',
      mode: 'fix',
      title: t('Out of reach', 'بره المتناول'),
      body: t('The last line cannot see `price`. Create it in the right place. Members pay 50, everyone else 80.', 'آخر سطر مش شايف `price`. اعملها في المكان الصح. الأعضاء بيدفعوا 50 والباقي 80.'),
      start: main`
bool member = false;
std::cin >> member;
if (member) {
  int price = 50;
} else {
  int price = 80;
}
std::cout << price;`,
      input: '1',
      solution: main`
bool member = false;
std::cin >> member;
int price = 80;
if (member) {
  price = 50;
}
std::cout << price;`,
      hints: [
        t('Create `price` before the `if`.', 'اعمل `price` قبل الـ `if`.'),
        t('Inside the block, write `price = 50;` without `int`. With `int` you would create a second box.', 'جوه البلوك اكتب `price = 50;` من غير `int`. لو كتبت `int` هتعمل صندوق تاني.'),
      ],
      check: { cases: [{ input: '1', output: '50' }, { input: '0', output: '80' }] },
      done: t('Create it where everyone who needs it can see it.', 'اعمله في مكان كل اللي محتاجينه شايفينه.'),
    },
    {
      id: 'shadow',
      kind: 'predict',
      title: t('Two boxes, one name', 'صندوقين بنفس الاسم'),
      body: t('Look closely at line 6.', 'ركز في سطر 6.'),
      code: main`
int lives = 3;
if (lives > 0) {
  int lives = 10;
  std::cout << lives << " ";
}
std::cout << lives;`,
      options: [
        { screen: '10 10', why: t('`int` on line 6 made a new box. The outer one was not touched.', 'الـ `int` في سطر 6 عملت صندوق جديد، واللي بره محدش لمسه.') },
        { screen: '10 3', why: t('Inside, the new `lives` hides the old one. This is **shadowing**, and it is nearly always an accident.', 'جوه البلوك `lives` الجديدة غطت على القديمة. ده اسمه **shadowing**، وغالبًا بيحصل بالغلط.') },
        { screen: '3 3', why: t('Inside the block, the nearest `lives` is the one holding 10.', 'جوه البلوك أقرب `lives` هي اللي فيها 10.') },
      ],
      answer: 1,
    },
    {
      id: 'ternary',
      kind: 'anatomy',
      title: t('A decision in one line', 'قرار في سطر واحد'),
      body: t('When both roads only pick a **value**, there is a shorter form called the **ternary**: `int price = member ? 50 : 80;`', 'لما الطريقين كل اللي بيعملوه إنهم يختاروا **قيمة**، فيه شكل أقصر اسمه **ternary**: `int price = member ? 50 : 80;`'),
      parts: [
        { code: 'int price = ', name: t('Where the value goes', 'القيمة رايحة فين'), says: t('An `if` cannot sit on the right of an `=`. A ternary can, because it **is** a value.', 'الـ `if` ماينفعش تتحط على يمين `=`. الـ ternary ينفع، لأنه هو نفسه **قيمة**.') },
        { code: 'member', name: t('The question', 'السؤال'), says: t('Anything you could put in the brackets of an `if`.', 'أي حاجة ينفع تتحط بين أقواس الـ `if`.') },
        { code: ' ? ', name: t('If yes', 'لو آه'), says: t('Like the question mark after a question.', 'زي علامة الاستفهام بعد السؤال.') },
        { code: '50', name: t('The value for yes', 'قيمة الـ آه'), says: t('Only this side is worked out when the answer is yes.', 'لو الإجابة آه، الناحية دي بس هي اللي بتتحسب.') },
        { code: ' : ', name: t('Otherwise', 'وإلا'), says: t('Does the job of `else`.', 'بتعمل شغل الـ `else`.') },
        { code: '80', name: t('The value for no', 'قيمة الـ لأ'), says: t('It should be the same type as the other one.', 'المفروض تبقى نفس نوع التانية.') },
      ],
    },
    {
      id: 'plural',
      kind: 'code',
      mode: 'write',
      title: t('1 item, 2 items', '1 item و 2 items'),
      body: t('Read a count. Print `1 item` for one, and `3 items` or `0 items` for the rest. Use a ternary for the last word.', 'اقرا العدد. لو واحد اطبع `1 item`، والباقي زي `3 items` أو `0 items`. استخدم ternary لآخر كلمة.'),
      start: main`
int count = 0;
std::cin >> count;
`,
      input: '3',
      solution: main`
int count = 0;
std::cin >> count;
std::cout << count << (count == 1 ? " item" : " items");`,
      hints: [
        t('Inside `cout`, wrap the whole ternary in brackets.', 'جوه `cout` حوّط الـ ternary كله بأقواس.'),
        t('`(count == 1 ? " item" : " items")`', '`(count == 1 ? " item" : " items")`'),
      ],
      check: { cases: [{ input: '3', output: '3 items' }, { input: '1', output: '1 item' }, { input: '0', output: '0 items' }], uses: [{ code: '?', say: t('Use the `? :` form.', 'استخدم شكل `? :`.') }] },
      done: t('Next time an app says "1 items", you will know which line they forgot.', 'المرة الجاية لما تلاقي أبلكيشن كاتب "1 items" هتعرف أنهي سطر نسيوه.'),
    },
    {
      id: 'taste',
      kind: 'idea',
      title: t('Which one should I use?', 'أستخدم أنهي؟'),
      body: t('- Picking between two values: ternary\n- Doing different things: `if`\n- Two questions with one result: `&&`\n- Different message for each failure: nested `if` or `else if`\n\nIf you catch yourself putting a ternary inside a ternary, stop and write an `if`. Code is read far more often than it is written.', '- بتختار بين قيمتين: ternary\n- بتعمل حاجات مختلفة: `if`\n- سؤالين ونتيجة واحدة: `&&`\n- رسالة مختلفة لكل مشكلة: `if` جوه `if` أو `else if`\n\nلو لقيت نفسك بتحط ternary جوه ternary، وقف واكتب `if`. الكود بيتقري أكتر بكتير ما بيتكتب.'),
    },
    {
      id: 'biggest',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: biggest of three', 'تحدي: الأكبر في تلاتة'),
      body: t('Read three whole numbers and print the biggest. It must work with equal numbers and with negative ones.', 'اقرا تلات أرقام صحيحة واطبع أكبرهم. ولازم يشتغل لو فيه أرقام متساوية أو سالبة.'),
      start: main`
int a = 0;
int b = 0;
int c = 0;
std::cin >> a >> b >> c;
`,
      input: '4 9 2',
      solution: main`
int a = 0;
int b = 0;
int c = 0;
std::cin >> a >> b >> c;
int biggest = a;
if (b > biggest) {
  biggest = b;
}
if (c > biggest) {
  biggest = c;
}
std::cout << biggest;`,
      hints: [
        t('Do not compare everything with everything. Start with a guess: `int biggest = a;`', 'ماتقارنش كله بكله. ابدأ بتخمين: `int biggest = a;`'),
        t('Then let `b` and `c` challenge it, one after the other, with two separate `if`s.', 'وبعدين خلي `b` و`c` يتحدّوه واحد ورا التاني، بـ `if` منفصلة لكل واحد.'),
      ],
      check: {
        cases: [
          { input: '4 9 2', output: '9' }, { input: '9 4 2', output: '9' }, { input: '2 4 9', output: '9' },
          { input: '5 5 1', output: '5' }, { input: '-8 -3 -5', output: '-3' },
        ],
      },
      done: t('"Current champion, next challenger" also works for a million numbers. You will see it again with loops.', '"البطل الحالي ضد اللي بعده" تنفع حتى لمليون رقم. هتقابلها تاني مع الـ loops.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('An `if` can live inside another when the second question depends on the first.', 'الـ `if` ممكن تبقى جوه `if` لما السؤال التاني معتمد على الأول.'),
        t('An `else` belongs to the nearest `if`. Braces remove the doubt.', 'الـ `else` بتروح لأقرب `if`، والأقواس بتشيل الشك.'),
        t('A variable dies at the `}` of the block it was born in.', 'المتغير بيموت عند `}` بتاعة البلوك اللي اتولد فيه.'),
        t('`question ? yes : no` picks a value.', '`سؤال ? آه : لأ` بتختار قيمة.'),
      ],
      next: t('Next: one value, many possible matches.', 'اللي جاي: قيمة واحدة واحتمالات كتير.'),
    },
  ],
};
