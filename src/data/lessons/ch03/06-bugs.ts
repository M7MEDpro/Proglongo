import type { Lesson } from '../types.ts';
import { main, t } from '../write.ts';

export const loopBugs: Lesson = {
  id: 'c3-bugs',
  title: t('Hunting loop bugs', 'صيد غلطات الـ loops'),
  shortTitle: 'Finding loop bugs',
  goal: t('Find and fix the five mistakes that cause almost every broken loop.', 'اعرف وصلّح الخمس غلطات اللي ورا أي loop بايظة تقريبًا.'),
  xp: 60,
  steps: [
    {
      id: 'method',
      kind: 'idea',
      title: t('Do not stare. Trace.', 'ماتتفرجش. تتبّع.'),
      body: t('When a loop is wrong, most beginners stare at it and change things at random. There is a faster way:\n- choose a **tiny** input, like 2 or 3\n- write down what each variable holds on every round\n- compare with what you expected, and stop at the first difference\n\nThe step-by-step view on this site does the writing for you. In this lesson every program is broken. Step through before you touch anything.', 'لما loop تبقى غلط، أغلب المبتدئين بيبصوا لها ويغيّروا حاجات عشوائي. فيه طريقة أسرع:\n- اختار مدخل **صغير** زي 2 أو 3\n- اكتب كل متغير فيه إيه في كل لفة\n- قارن باللي كنت متوقعه، ووقف عند أول فرق\n\nوالعرض خطوة خطوة في الموقع ده بيكتبهم بدالك. في الدرس ده كل البرامج بايظة. امشي خطوة خطوة قبل ما تلمس حاجة.'),
    },
    {
      id: 'fence',
      kind: 'predict',
      title: t('Bug 1: the fence', 'غلطة 1: السور'),
      body: t('A fence 10 metres long has a post every 2 metres. How many posts? Do not guess, let the loop count them.', 'سور طوله 10 متر، وكل 2 متر عمود. كام عمود؟ ماتخمنش، خلي الـ loop تعدهم.'),
      code: main`
int posts = 0;
for (int metre = 0; metre <= 10; metre += 2) {
  posts++;
}
std::cout << posts;`,
      options: [
        { screen: '5', why: t('10 / 2 counts the **gaps**. There is also a post at the very beginning.', '10 / 2 بتعد **الفراغات**. وفيه كمان عمود في الأول خالص.') },
        { screen: '6', why: t('0, 2, 4, 6, 8, 10. Being wrong by exactly one is called an **off-by-one** error, and it is the most famous loop bug.', '0 و2 و4 و6 و8 و10. لما تغلط بواحد بالظبط ده اسمه **off-by-one**، وهي أشهر غلطة في الـ loops.') },
      ],
      answer: 1,
    },
    {
      id: 'off-by-one',
      kind: 'code',
      mode: 'fix',
      title: t('One too few', 'ناقص واحد'),
      body: t('This should add the numbers from 1 to `n`. For 4 the answer is 10, but it prints 6.', 'المفروض يجمع الأرقام من 1 لـ `n`. مع 4 الإجابة 10، بس بيطبع 6.'),
      start: main`
int n = 0;
std::cin >> n;
int sum = 0;
for (int i = 1; i < n; i++) {
  sum += i;
}
std::cout << sum;`,
      input: '4',
      solution: main`
int n = 0;
std::cin >> n;
int sum = 0;
for (int i = 1; i <= n; i++) {
  sum += i;
}
std::cout << sum;`,
      hints: [t('6 is 1 + 2 + 3. Which number is missing?', '6 هي 1 + 2 + 3. أنهي رقم ناقص؟')],
      check: { cases: [{ input: '4', output: '10' }, { input: '1', output: '1' }, { input: '100', output: '5050' }] },
      done: t('Check the first round and the last one. The middle takes care of itself.', 'راجع أول لفة وآخر لفة. النص بيمشي لوحده.'),
    },
    {
      id: 'reset',
      kind: 'code',
      mode: 'fix',
      title: t('Bug 2: the box that forgets', 'غلطة 2: الصندوق اللي بينسى'),
      body: t('It reads three prices and should print the total. For `10 20 30` it prints 30. Watch `total` in the memory panel.', 'بيقرا تلات أسعار والمفروض يطبع المجموع. مع `10 20 30` بيطبع 30. راقب `total` في لوحة الذاكرة.'),
      start: main`
int total = 0;
for (int i = 0; i < 3; i++) {
  int price = 0;
  std::cin >> price;
  total = 0;
  total += price;
}
std::cout << total;`,
      input: '10 20 30',
      solution: main`
int total = 0;
for (int i = 0; i < 3; i++) {
  int price = 0;
  std::cin >> price;
  total += price;
}
std::cout << total;`,
      hints: [t('How many times does `total = 0;` run?', '`total = 0;` بتتنفذ كام مرة؟')],
      check: { cases: [{ input: '10 20 30', output: '60' }, { input: '1 1 1', output: '3' }, { input: '5 0 0', output: '5' }] },
      done: t('What should survive goes outside. What starts fresh every round goes inside.', 'اللي لازم يفضل يتحط بره. واللي بيبدأ من جديد كل لفة يتحط جوه.'),
    },
    {
      id: 'opposite',
      kind: 'code',
      mode: 'fix',
      title: t('Bug 3: the box that never forgets', 'غلطة 3: الصندوق اللي مش بينسى'),
      body: t('The opposite problem. It should print the total of each row:\n\n`Row 1: 6`\n`Row 2: 12`\n\nThe second row comes out as 18.', 'المشكلة العكسية. المفروض يطبع مجموع كل صف:\n\n`Row 1: 6`\n`Row 2: 12`\n\nالصف التاني بيطلع 18.'),
      start: main`
int sum = 0;
for (int row = 1; row <= 2; row++) {
  for (int col = 1; col <= 3; col++) {
    sum += row * col;
  }
  std::cout << "Row " << row << ": " << sum << "\n";
}`,
      solution: main`
for (int row = 1; row <= 2; row++) {
  int sum = 0;
  for (int col = 1; col <= 3; col++) {
    sum += row * col;
  }
  std::cout << "Row " << row << ": " << sum << "\n";
}`,
      hints: [t('Each row needs its own fresh `sum`.', 'كل صف محتاج `sum` جديدة خاصة بيه.'), t('Move one line to a different place.', 'انقل سطر واحد لمكان تاني.')],
      check: { cases: [{ output: 'Row 1: 6\nRow 2: 12' }] },
      done: t('Same line as before, opposite answer. The right place depends on what the total is **of**.', 'نفس السطر بتاع المرة اللي فاتت والحل بالعكس. المكان الصح بيعتمد على إنت بتجمع **إيه**.'),
    },
    {
      id: 'direction',
      kind: 'code',
      mode: 'fix',
      title: t('Bug 4: walking away from the door', 'غلطة 4: ماشي في الاتجاه الغلط'),
      body: t('A countdown from 5 to 1 that never arrives. Run it and look at where `i` is going.', 'عد تنازلي من 5 لـ 1 وعمره ما بيوصل. شغّله وبص `i` رايحة فين.'),
      start: main`
for (int i = 5; i > 0; i++) {
  std::cout << i << " ";
}`,
      solution: main`
for (int i = 5; i > 0; i--) {
  std::cout << i << " ";
}`,
      hints: [t('The question says no when `i` reaches 0. Is `i` getting closer to 0?', 'السؤال هيقول لأ لما `i` توصل لـ 0. هل `i` بتقرّب من 0؟')],
      check: { cases: [{ output: '5 4 3 2 1 ' }] },
      done: t('For every loop, ask: does each round bring me closer to the no?', 'مع كل loop اسأل: كل لفة بتقرّبني من الـ لأ؟'),
    },
    {
      id: 'skipped-end',
      kind: 'predict',
      title: t('Jumping over the exit', 'نط من فوق باب الخروج'),
      body: t('With `!=`, the loop ends only at **exactly** 10. This one is safe because of its step. What does it print?', 'مع `!=` الـ loop بتقف عند 10 **بالظبط** بس. دي أمان بسبب خطوتها. هتطبع إيه؟'),
      code: main`
for (int i = 1; i != 10; i += 3) {
  std::cout << i << " ";
}`,
      options: [
        { screen: '1 4 7 10 ', why: t('At 10 the question already says no.', 'عند 10 السؤال بيقول لأ خلاص.') },
        { screen: '1 4 7 ', why: t('It landed on 10 by luck. With `i += 2` it would go 1, 3, 5, 7, 9, 11 and never stop. `i < 10` is safe either way.', 'وصلت لـ 10 بالحظ. لو الخطوة `i += 2` هتبقى 1 و3 و5 و7 و9 و11 وماتقفش. إنما `i < 10` أمان في الحالتين.') },
      ],
      answer: 1,
    },
    {
      id: 'semicolon',
      kind: 'code',
      mode: 'fix',
      title: t('Bug 5: the invisible body', 'غلطة 5: الـ loop الفاضية'),
      body: t('It should print `Hip ` three times and then `Hooray`. It prints `Hip ` once. Read the warning.', 'المفروض يطبع `Hip ` تلات مرات وبعدها `Hooray`. بس بيطبع `Hip ` مرة واحدة. اقرا التحذير.'),
      start: main`
for (int i = 0; i < 3; i++); {
  std::cout << "Hip ";
}
std::cout << "Hooray";`,
      solution: main`
for (int i = 0; i < 3; i++) {
  std::cout << "Hip ";
}
std::cout << "Hooray";`,
      hints: [t('Look at the end of the `for` line.', 'بص على آخر سطر الـ `for`.')],
      check: { cases: [{ output: 'Hip Hip Hip Hooray' }] },
      done: t('The `;` was the whole body: do nothing, three times. Then the block ran once, on its own.', 'الـ `;` كانت هي الـ body كلها: ماتعملش حاجة، تلات مرات. وبعدها البلوك اتنفذ مرة لوحده.'),
    },
    {
      id: 'spy',
      kind: 'idea',
      title: t('When you have no step-by-step view', 'لما مايبقاش عندك عرض خطوة خطوة'),
      body: t('On your own computer, put a spy line inside the loop:\n\n`std::cout << "i=" << i << " sum=" << sum << "\\n";`\n\nPrint what you **believe** and compare it with what you see. Delete the line when you are done.\n\nEditors like VS Code and Visual Studio also have a **debugger**, which steps line by line exactly as you do here.', 'على جهازك حط سطر جاسوس جوه الـ loop:\n\n`std::cout << "i=" << i << " sum=" << sum << "\\n";`\n\nاطبع اللي إنت **متأكد** منه وقارنه باللي شايفه. وامسح السطر لما تخلص.\n\nوبرامج زي VS Code و Visual Studio فيها **debugger**، بيمشي سطر سطر بالظبط زي ما بتعمل هنا.'),
    },
    {
      id: 'boss',
      kind: 'code',
      mode: 'fix',
      title: t('Challenge: three bugs at once', 'تحدي: تلات غلطات مرة واحدة'),
      body: t('This should read `n`, then `n` marks, and print the average. For `3 80 90 100` the answer is `90`. There are three bugs. Fix one, run, then look for the next.', 'المفروض يقرا `n`، وبعدها `n` درجات، ويطبع المتوسط. مع `3 80 90 100` الإجابة `90`. فيه تلات غلطات. صلّح واحدة وشغّل، وبعدين دور على اللي بعدها.'),
      start: main`
int n = 0;
std::cin >> n;
int sum = 1;
for (int i = 0; i <= n; i++) {
  int mark = 0;
  std::cin >> mark;
  sum += mark;
}
std::cout << sum / n;`,
      input: '3 80 90 100',
      solution: main`
int n = 0;
std::cin >> n;
int sum = 0;
for (int i = 0; i < n; i++) {
  int mark = 0;
  std::cin >> mark;
  sum += mark;
}
std::cout << 1.0 * sum / n;`,
      hints: [
        t('It asks for one mark too many. How many rounds is `i = 0; i <= n`?', 'بيطلب درجة زيادة. `i = 0; i <= n` كام لفة؟'),
        t('What should a sum start from?', 'المجموع المفروض يبدأ من كام؟'),
        t('Try `2 1 2`. The average is 1.5. Where did the half go?', 'جرب `2 1 2`. المتوسط 1.5. النص راح فين؟'),
      ],
      check: { cases: [{ input: '3 80 90 100', output: '90' }, { input: '2 1 2', output: '1.5' }, { input: '1 7', output: '7' }] },
      done: t('You found bugs in code you did not write. That is a big part of a programmer\'s day.', 'لقيت غلطات في كود مش إنت اللي كاتبه. وده جزء كبير من يوم أي مبرمج.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Your checklist', 'قايمة المراجعة بتاعتك'),
      points: [
        t('First and last round: is the edge right?', 'أول لفة وآخر لفة: الحد مظبوط؟'),
        t('Is each box created in the right place?', 'كل صندوق معمول في المكان الصح؟'),
        t('Does every round move towards the end?', 'كل لفة بتقرّب من النهاية؟'),
        t('Is there a stray `;` after the brackets?', 'فيه `;` زيادة بعد القوس؟'),
        t('Test with 0, 1 and 2 before you test with 100.', 'جرّب بـ 0 و1 و2 قبل ما تجرّب بـ 100.'),
      ],
      next: t('Next: a real game.', 'اللي جاي: لعبة بجد.'),
    },
  ],
};
