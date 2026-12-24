import type { Lesson } from '../types.ts';
import { main, mainWith, t } from '../write.ts';

const withString = mainWith('string');

export const switchCase: Lesson = {
  id: 'w2-l2',
  title: t('switch: pick one from a list', 'switch: اختار واحد من قايمة'),
  shortTitle: 'switch',
  goal: t('Match one value against many fixed choices, and control where it stops.', 'طابق قيمة واحدة مع اختيارات كتير ثابتة، واتحكم تقف فين.'),
  xp: 50,
  steps: [
    {
      id: 'jump',
      kind: 'watch',
      title: t('Straight to the right floor', 'على الدور الصح على طول'),
      body: t('An `else if` chain asks one question after another. A `switch` looks at **one** value and jumps straight to the matching line, like a lift. Try 1, 2, 3 and 9.', 'سلسلة `else if` بتسأل سؤال ورا سؤال. الـ `switch` بتبص على قيمة **واحدة** وتنط على طول للسطر المناسب، زي الأسانسير. جرب 1 و2 و3 و9.'),
      code: main`
int choice = 0;
std::cin >> choice;
switch (choice) {
  case 1:
    std::cout << "New game";
    break;
  case 2:
    std::cout << "Load game";
    break;
  case 3:
    std::cout << "Quit";
    break;
  default:
    std::cout << "No such option";
}`,
      input: '2',
      after: t('It never checked `case 1` on the way. It jumped, printed, and `break` took it out.', 'ماعدّتش على `case 1` في السكة. نطت، طبعت، و`break` خرّجتها.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('The pieces', 'الحتت'),
      body: t('Two kinds of punctuation here: `:` after a label, `;` after an instruction.', 'هنا فيه علامتين مختلفتين: `:` بعد العنوان، و`;` بعد الأمر.'),
      parts: [
        { code: 'switch (choice) {', name: t('What to look at', 'نبص على إيه'), says: t('One value: a whole number or a single character. Not text, not decimals.', 'قيمة واحدة: رقم صحيح أو حرف واحد. مش نص ومش كسر.') },
        { code: '  case 1:', name: t('A label', 'عنوان'), says: t('"Come here if it is 1". It must be a fixed value, never a variable or a question like `> 5`. It ends with a colon.', '"تعالى هنا لو القيمة 1". لازم قيمة ثابتة، مش متغير ولا سؤال زي `> 5`. وبتنتهي بنقطتين.') },
        { code: '    std::cout << "New game";', name: t('What to do', 'اللي هيتعمل'), says: t('As many instructions as you like. No braces needed.', 'أي عدد أوامر إنت عايزه، ومن غير أقواس.') },
        { code: '    break;', name: t('Get out', 'اخرج'), says: t('Leaves the `switch`. Forget it and C++ keeps going into the next case.', 'بتخرج من الـ `switch`. لو نسيتها C++ هتكمّل في الـ case اللي بعدها.') },
        { code: '  default:', name: t('None of the above', 'ولا واحدة من دول'), says: t('Like the final `else`. Optional, but almost always a good idea.', 'زي `else` الأخيرة. مش إجبارية، بس وجودها أحسن في أغلب الأوقات.') },
        { code: '}', name: t('The end', 'النهاية'), says: t('This is where `break` lands.', 'هنا بتوصل لما `break` تشتغل.') },
      ],
    },
    {
      id: 'fall',
      kind: 'predict',
      title: t('Somebody forgot a `break`', 'حد نسي `break`'),
      body: t('`size` is 1. What prints?', '`size` بـ 1. هيتطبع إيه؟'),
      code: main`
int size = 1;
switch (size) {
  case 1:
    std::cout << "Small ";
  case 2:
    std::cout << "Medium ";
    break;
  case 3:
    std::cout << "Large ";
}
std::cout << "coffee";`,
      options: [
        { screen: 'Small coffee', why: t('There is nothing after "Small" telling it to stop.', 'مفيش حاجة بعد "Small" بتقولها تقف.') },
        { screen: 'Small Medium coffee', why: t('Labels only say where to **start**. Without a `break`, it falls into the next case. That is called **fallthrough**.', 'العناوين بتقول نبدأ **منين** بس. ومن غير `break` بنقع في الـ case اللي بعدها. ده اسمه **fallthrough**.') },
        { screen: 'Small Medium Large coffee', why: t('The `break` under "Medium" stopped it.', 'الـ `break` اللي تحت "Medium" وقفتها.') },
      ],
      answer: 1,
    },
    {
      id: 'fix-breaks',
      kind: 'code',
      mode: 'fix',
      title: t('Broken traffic light', 'إشارة مرور خربانة'),
      body: t("Every colour prints too much. Repair it: `r` is Stop, `y` is Wait, `g` is Go, anything else is `Broken`.", "كل لون بيطبع زيادة. صلّحها: `r` يعني Stop، و`y` يعني Wait، و`g` يعني Go، وأي حاجة تانية `Broken`."),
      start: main`
char light = ' ';
std::cin >> light;
switch (light) {
  case 'r':
    std::cout << "Stop";
  case 'y':
    std::cout << "Wait";
  case 'g':
    std::cout << "Go";
  default:
    std::cout << "Broken";
}`,
      input: 'r',
      solution: main`
char light = ' ';
std::cin >> light;
switch (light) {
  case 'r':
    std::cout << "Stop";
    break;
  case 'y':
    std::cout << "Wait";
    break;
  case 'g':
    std::cout << "Go";
    break;
  default:
    std::cout << "Broken";
}`,
      hints: [t('Three cases need a way out.', 'تلات cases محتاجين طريق خروج.')],
      check: { cases: [{ input: 'r', output: 'Stop' }, { input: 'y', output: 'Wait' }, { input: 'g', output: 'Go' }, { input: 'x', output: 'Broken' }] },
      done: t('Write the `break` at the same moment you write the `case`.', 'اكتب الـ `break` في نفس اللحظة اللي بتكتب فيها الـ `case`.'),
    },
    {
      id: 'share',
      kind: 'watch',
      title: t('Falling on purpose', 'نقع بمزاجنا'),
      body: t('Stacked labels share the same instructions. Day 1 is Sunday here. Try 6, 7 and 3.', 'العناوين اللي ورا بعض بتشترك في نفس الأوامر. اليوم 1 هنا هو الأحد. جرب 6 و7 و3.'),
      code: main`
int day = 0;
std::cin >> day;
switch (day) {
  case 6:
  case 7:
    std::cout << "Weekend";
    break;
  default:
    std::cout << "Work day";
}`,
      input: '6',
      after: t('`case 6:` has nothing in it, so 6 falls into 7. This is the one kind of fallthrough everyone agrees is fine.', '`case 6:` فاضية، فالـ 6 وقعت على 7. ده النوع الوحيد من الـ fallthrough اللي الكل متفق إنه عادي.'),
    },
    {
      id: 'month',
      kind: 'code',
      mode: 'write',
      title: t('Days in a month', 'الشهر كام يوم'),
      body: t('Read a month from 1 to 12 and print how many days it has. April, June, September and November (4, 6, 9, 11) have `30`. February has `28`. The others have `31`. Use a `switch`.', 'اقرا رقم الشهر من 1 لـ 12 واطبع فيه كام يوم. أبريل ويونيو وسبتمبر ونوفمبر (4 و6 و9 و11) فيهم `30`. وفبراير `28`. والباقي `31`. استخدم `switch`.'),
      start: main`
int month = 0;
std::cin >> month;
`,
      input: '4',
      solution: main`
int month = 0;
std::cin >> month;
switch (month) {
  case 4:
  case 6:
  case 9:
  case 11:
    std::cout << 30;
    break;
  case 2:
    std::cout << 28;
    break;
  default:
    std::cout << 31;
}`,
      hints: [t('Stack the four labels, one per line, then one print.', 'حط الأربع عناوين ورا بعض، كل واحد في سطر، وبعدهم طباعة واحدة.'), t('Do not write seven cases for 31. That is what `default` is for.', 'ماتكتبش سبع cases للـ 31. الـ `default` معمولة لكده.')],
      check: {
        cases: [{ input: '4', output: '30' }, { input: '2', output: '28' }, { input: '1', output: '31' }, { input: '11', output: '30' }, { input: '12', output: '31' }],
        uses: [{ code: 'switch', say: t('Solve this one with a `switch`.', 'حل دي بـ `switch`.') }],
      },
      done: t('Twelve months, three cases.', 'اتناشر شهر في تلات cases.'),
    },
    {
      id: 'text',
      kind: 'predict',
      title: t('Can it switch on text?', 'ينفع مع النصوص؟'),
      body: t('It works in some other languages.', 'في لغات تانية ده بينفع.'),
      code: withString`
std::string colour = "red";
switch (colour) {
  case "red":
    std::cout << "Stop";
    break;
}`,
      options: [
        { screen: 'Stop', why: t('Not in C++.', 'مش في C++.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('A `switch` only takes whole numbers and single characters. For text, use `if (colour == "red")`.', 'الـ `switch` بتاخد أرقام صحيحة أو حرف واحد بس. مع النصوص استخدم `if (colour == "red")`.') },
      ],
      answer: 1,
    },
    {
      id: 'choose',
      kind: 'idea',
      title: t('switch or if?', 'switch ولا if؟'),
      body: t('Use `switch` when you compare **one value** with a list of **exact** choices: menu numbers, letters, days.\n\nUse `if` for everything else:\n- ranges, like `age < 18`\n- text and decimals\n- several variables at once\n\nNeither is "faster" in a way you would notice. Pick the one that reads better.', 'استخدم `switch` لما تقارن **قيمة واحدة** بقايمة اختيارات **محددة**: أرقام منيو، حروف، أيام.\n\nواستخدم `if` في كل الباقي:\n- مدى، زي `age < 18`\n- نصوص وكسور\n- كذا متغير مع بعض\n\nومفيش واحدة "أسرع" بفرق هتحس بيه. اختار اللي قرايتها أوضح.'),
    },
    {
      id: 'calculator',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: a calculator', 'تحدي: آلة حاسبة'),
      body: t("Read a number, an operator and a number, like `6 * 7`. Print the result for `+`, `-`, `*` and `/`. For any other symbol print `Unknown`.\n\nUse `double` for the numbers and `char` for the operator.", "اقرا رقم وعلامة ورقم، زي `6 * 7`. واطبع الناتج مع `+` و`-` و`*` و`/`. ومع أي علامة تانية اطبع `Unknown`.\n\nاستخدم `double` للأرقام و`char` للعلامة."),
      start: main`
double a = 0;
char op = ' ';
double b = 0;
std::cin >> a >> op >> b;
`,
      input: '6 * 7',
      solution: main`
double a = 0;
char op = ' ';
double b = 0;
std::cin >> a >> op >> b;
switch (op) {
  case '+':
    std::cout << a + b;
    break;
  case '-':
    std::cout << a - b;
    break;
  case '*':
    std::cout << a * b;
    break;
  case '/':
    std::cout << a / b;
    break;
  default:
    std::cout << "Unknown";
}`,
      hints: [t("The labels are characters in single quotes: `case '+':`", "العناوين حروف بين علامة مفردة: `case '+':`"), t('Four cases, four `break`s and a `default`.', 'أربع cases، أربع `break`، و`default`.')],
      check: {
        cases: [{ input: '6 * 7', output: '42' }, { input: '9 - 4', output: '5' }, { input: '1.5 + 2', output: '3.5' }, { input: '7 / 2', output: '3.5' }, { input: '5 ? 5', output: 'Unknown' }],
        uses: [{ code: 'switch', say: t('Use a `switch` on `op`.', 'استخدم `switch` على `op`.') }],
      },
      done: t('A working calculator in one `switch`. What should it do for `5 / 0`? Try adding an `if` inside that case.', 'آلة حاسبة شغالة بـ `switch` واحدة. طب تعمل إيه مع `5 / 0`؟ جرب تحط `if` جوه الـ case دي.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`switch` jumps to the matching `case`.', '`switch` بتنط للـ `case` المناسبة.'),
        t('`break` gets you out. Without it you fall into the next case.', '`break` بتخرّجك. ومن غيرها بتقع في اللي بعدها.'),
        t('Stack labels to share one action.', 'حط العناوين ورا بعض عشان تشترك في نفس الأمر.'),
        t('`default` catches everything else.', '`default` بتمسك كل الباقي.'),
        t('Only whole numbers and characters, only exact values.', 'أرقام صحيحة وحروف بس، وقيم محددة بس.'),
      ],
      next: t('Next: a project with all of it.', 'اللي جاي: مشروع فيه كل ده.'),
    },
  ],
};
