import type { Lesson } from '../types.ts';
import { main, p, t } from '../write.ts';

export const variables: Lesson = {
  id: 'w1-l2',
  title: t('Variables: giving the program a memory', 'المتغيرات: ذاكرة للبرنامج'),
  shortTitle: 'Variables',
  goal: t('Store a value, read it, change it, and see exactly what happens in memory.', 'خزّن قيمة واقراها وغيّرها، وشوف بعينك إيه اللي بيحصل في الذاكرة.'),
  xp: 45,
  steps: [
    {
      id: 'why',
      kind: 'watch',
      title: t('A box with a name', 'صندوق عليه اسم'),
      body: p(
        ['So far your programs forget everything the moment it is printed. A game has to remember the score.', 'A **variable** is a box in the computer\'s memory with a name on it. Walk through this and watch the **Memory** panel.'],
        ['برامجك لحد دلوقتي بتنسى كل حاجة أول ما تطبعها. بس أي لعبة لازم تفتكر السكور.', 'الـ **variable** صندوق في ذاكرة الكمبيوتر عليه اسم. امشي في البرنامج وراقب لوحة **الذاكرة**.'],
      ),
      code: main`
int score = 10;
std::cout << score << "\n";
score = 25;
std::cout << score << "\n";`,
      after: t('Lines 5 and 7 are identical, but they printed different things. `score` means "whatever is in the box right now".', 'سطر 5 وسطر 7 نفس الكلام بالحرف، بس طبعوا حاجتين مختلفتين. `score` معناها "اللي في الصندوق دلوقتي".'),
    },
    {
      id: 'declare',
      kind: 'anatomy',
      title: t('Making the box', 'إزاي بتعمل الصندوق'),
      body: t('Creating a variable is called **declaring** it. Open each piece.', 'لما تعمل متغير ده اسمه **declare**. افتح كل حتة.'),
      parts: [
        { code: 'int ', name: t('What kind of thing goes in', 'نوع اللي هيتحط جواه'), says: t('Short for **integer**: a whole number, like 7, 0 or -40. You choose the type once, and it never changes.', 'اختصار **integer**، يعني رقم صحيح زي 7 أو 0 أو -40. بتختار النوع مرة واحدة ومش بيتغير بعدها.') },
        { code: 'score ', name: t('The name', 'الاسم'), says: t('Your choice. Pick one that says what is inside: `score` beats `s` or `x`.', 'إنت اللي بتختاره. خليه يقول إيه اللي جواه: `score` أحسن من `s` أو `x`.') },
        { code: '= ', name: t('Put into', 'حط جوه'), says: t('Not "equals" as in maths! It is an action: take the value on the right and put it in the box on the left. Read it as "gets".', 'مش "يساوي" بتاعة الرياضة! ده فعل: خد القيمة اللي على اليمين وحطها في الصندوق اللي على الشمال. اقراها "تاخد".') },
        { code: '10', name: t('The first value', 'أول قيمة'), says: t('Giving a variable its first value is called **initializing** it. Always do it.', 'أول قيمة بتحطها اسمها **initialization**. اعملها دايمًا.') },
        { code: ';', name: t('Done', 'خلصنا'), says: t('An instruction like any other, so it ends the same way.', 'أمر زي أي أمر، فبيخلص بنفس الطريقة.') },
      ],
    },
    {
      id: 'make-one',
      kind: 'code',
      mode: 'write',
      title: t('Make your own', 'اعمل واحد بنفسك'),
      body: t('Create an `int` called `lives` that holds 3. Then print `Lives: 3`, taking the 3 from the variable.', 'اعمل `int` اسمه `lives` وفيه 3. وبعدين اطبع `Lives: 3`، بس الـ 3 تيجي من المتغير.'),
      start: main`
// 1. create the variable

// 2. print it
`,
      solution: main`
int lives = 3;
std::cout << "Lives: " << lives;`,
      hints: [
        t('Type, name, `=`, value, `;`', 'النوع، الاسم، `=`، القيمة، `;`'),
        t('Print the text in quotes, then the name without quotes.', 'اطبع الكلام جوه علامات تنصيص، وبعده الاسم من غيرها.'),
      ],
      check: { cases: [{ output: 'Lives: 3' }], uses: [{ code: 'int lives', say: t('Create it with `int lives`.', 'اعمله بـ `int lives`.') }, { code: '<< lives', say: t('Print the variable itself: `<< lives`.', 'اطبع المتغير نفسه: `<< lives`.') }] },
      done: t('One box created and read.', 'عملت صندوق وقريت اللي فيه.'),
    },
    {
      id: 'name-or-text',
      kind: 'predict',
      title: t('The name or what is inside?', 'الاسم ولا اللي جواه؟'),
      body: t('Look at the quotes carefully.', 'ركز في علامات التنصيص.'),
      code: main`
int age = 20;
std::cout << "age" << age;`,
      options: [
        { screen: '2020', why: t('`"age"` is in quotes, so it is just three letters.', '`"age"` جوه علامات تنصيص، فهي تلات حروف وخلاص.') },
        { screen: 'ageage', why: t('The second one has no quotes, so C++ opens the box.', 'التانية من غير علامات تنصيص، فـ C++ بتفتح الصندوق.') },
        { screen: 'age20', why: t('With quotes: the letters a, g, e. Without: the value inside the box.', 'بعلامات تنصيص: حروف a و g و e. من غيرها: القيمة اللي جوه الصندوق.') },
      ],
      answer: 2,
    },
    {
      id: 'copy',
      kind: 'predict',
      title: t('Does the copy follow?', 'النسخة بتتغير معاه؟'),
      body: t('`b` gets the value of `a`. Then `a` changes. What about `b`?', '`b` خدت قيمة `a`. وبعدها `a` اتغيرت. طب `b`؟'),
      code: main`
int a = 5;
int b = a;
a = 100;
std::cout << a << " " << b;`,
      options: [
        { screen: '100 100', why: t('That would need the two boxes to be connected. They are not.', 'كده لازم الصندوقين يبقوا مربوطين ببعض، وهما مش مربوطين.') },
        { screen: '100 5', why: t('`int b = a;` copied the 5 at that moment. After that they are two separate boxes.', '`int b = a;` نسخت الـ 5 في اللحظة دي. بعد كده كل صندوق في حاله.') },
        { screen: '5 5', why: t('`a` was changed on line 6, before printing.', '`a` اتغيرت في سطر 6 قبل الطباعة.') },
      ],
      answer: 1,
    },
    {
      id: 'self-update',
      kind: 'watch',
      title: t('Changing it based on itself', 'تغيّره بناءً على نفسه'),
      body: t('`coins = coins + 5` would be impossible in maths. In code it is everyday. Remember: right side first, then store.', '`coins = coins + 5` في الرياضة مستحيلة، بس في الكود عادية جدًا. افتكر: اليمين بيتحسب الأول، وبعدين يتخزن.'),
      code: main`
int coins = 20;
coins = coins + 5;
coins = coins + 5;
coins = coins - 12;
std::cout << coins;`,
      after: t('Each time, C++ read the old value, did the maths, and put the result back in the same box.', 'في كل مرة C++ قرت القيمة القديمة، حسبت، ورجّعت الناتج في نفس الصندوق.'),
    },
    {
      id: 'names',
      kind: 'code',
      mode: 'fix',
      title: t('Rules for names', 'قواعد الأسماء'),
      body: p(
        [
          'A name can use letters, digits and `_`.\n- It cannot start with a digit\n- It cannot contain a space\n- It cannot be a word C++ already uses, like `int` or `return`\n- `Score` and `score` are two different names',
          'Every line here breaks a rule. Repair them so the program prints `3 90`.',
        ],
        [
          'الاسم ممكن يبقى فيه حروف وأرقام و `_`.\n- ماينفعش يبدأ برقم\n- ماينفعش يبقى فيه مسافة\n- ماينفعش يبقى كلمة C++ بتستخدمها زي `int` أو `return`\n- `Score` و`score` اسمين مختلفين',
          'كل سطر هنا كاسر قاعدة. صلحهم عشان البرنامج يطبع `3 90`.',
        ],
      ),
      start: main`
int 1st_level = 3;
int top score = 90;
std::cout << 1st_level << " " << Top_score;`,
      solution: main`
int first_level = 3;
int top_score = 90;
std::cout << first_level << " " << top_score;`,
      hints: [t('Try `first_level` and `top_score`, and use the same spelling on the last line.', 'جرب `first_level` و`top_score`، واكتبهم بنفس الشكل في آخر سطر.')],
      check: { cases: [{ output: '3 90' }] },
      done: t('Two common styles: `top_score` and `topScore`. Pick one and stick with it.', 'فيه شكلين مشهورين: `top_score` و`topScore`. اختار واحد وامشي عليه.'),
    },
    {
      id: 'garbage',
      kind: 'code',
      mode: 'fix',
      title: t('The empty box is not empty', 'الصندوق الفاضي مش فاضي'),
      body: p(
        [
          '`int total;` without a value is allowed. But memory is reused all the time, so the box still holds leftovers from something else: a random number.',
          'Real C++ would not stop you. You would see a wild number like `-1840700`, maybe a different one each time. This site stops and tells you. Run it, then fix it so it prints `50`.',
        ],
        [
          '`int total;` من غير قيمة مسموحة. بس الذاكرة بتتستخدم على طول، فالصندوق لسه فيه بواقي من حاجة تانية: رقم عشوائي.',
          'C++ الحقيقي مش هيوقفك. هتلاقي رقم غريب زي `-1840700`، ويمكن يتغير كل مرة. الموقع هنا هيوقف ويقولك. شغّله، وصلحه عشان يطبع `50`.',
        ],
      ),
      start: main`
int total;
total = total + 50;
std::cout << total;`,
      solution: main`
int total = 0;
total = total + 50;
std::cout << total;`,
      hints: [t('Counting always starts from a known number. Which one makes sense here?', 'أي عدّ لازم يبدأ من رقم معروف. إيه الرقم المنطقي هنا؟')],
      check: { cases: [{ output: '50' }] },
      done: t('Habit for life: every variable gets a value the moment it is born.', 'خليها عادة: أي متغير ياخد قيمة في نفس اللحظة اللي بيتعمل فيها.'),
    },
    {
      id: 'swap-trap',
      kind: 'predict',
      title: t('The swap trap', 'فخ التبديل'),
      body: t('Someone wants to swap the drinks in two cups. Does this work?', 'حد عايز يبدّل اللي في كوبايتين. الكود ده هينفع؟'),
      code: main`
int left = 1;
int right = 2;
left = right;
right = left;
std::cout << left << right;`,
      options: [
        { screen: '21', why: t('That was the plan, but the 1 was lost on line 6.', 'دي كانت الخطة، بس الـ 1 ضاعت في سطر 6.') },
        { screen: '22', why: t('Line 6 poured 2 over the 1. Nothing remembers the 1 any more, so line 7 copies 2 back.', 'سطر 6 كب الـ 2 فوق الـ 1. خلاص محدش فاكر الـ 1، فسطر 7 نسخ 2 تاني.') },
        { screen: '12', why: t('`left` was definitely changed on line 6.', '`left` اتغيرت أكيد في سطر 6.') },
      ],
      answer: 1,
    },
    {
      id: 'swap',
      kind: 'arrange',
      title: t('Swap them properly', 'بدّلهم صح'),
      body: t('You need a third cup. Order the lines so `left` ends with 2 and `right` with 1. One line is a trick.', 'محتاج كوباية تالتة. رتب السطور عشان `left` تبقى 2 و`right` تبقى 1. وفيه سطر زيادة ضحك عليك.'),
      lines: true,
      pieces: ['int spare = left;', 'left = right;', 'right = spare;'],
      extras: ['right = left;'],
      before: '#include <iostream>\n\nint main() {\n  int left = 1;\n  int right = 2;\n',
      after: '\n  std::cout << left << right;\n  return 0;\n}\n',
      done: t('Save the value before you overwrite it. You will use this trick for years.', 'احفظ القيمة قبل ما تكتب فوقها. الحركة دي هتفضل تستخدمها سنين.'),
    },
    {
      id: 'scoreboard',
      kind: 'code',
      mode: 'write',
      title: t('A match in five instructions', 'ماتش في خمس أوامر'),
      body: t('Make `home` and `away`, both starting at 0. The home team scores. The away team scores. The home team scores again. Update the variables after each goal, then print `2 - 1` from the variables.', 'اعمل `home` و`away` والاتنين يبدأوا بـ 0. صاحب الأرض جاب جول. الضيف جاب جول. صاحب الأرض جاب تاني. حدّث المتغيرات بعد كل جول، وفي الآخر اطبع `2 - 1` من المتغيرات.'),
      start: main`
`,
      solution: main`
int home = 0;
int away = 0;
home = home + 1;
away = away + 1;
home = home + 1;
std::cout << home << " - " << away;`,
      hints: [t('A goal is `home = home + 1;`', 'الجول هو `home = home + 1;`')],
      check: { cases: [{ output: '2 - 1' }], uses: [{ code: ['+ 1', '++', '+= 1'], say: t('Add 1 for each goal.', 'زوّد 1 مع كل جول.') }] },
      done: t('Step back through your own program and watch the score climb.', 'ارجع في برنامجك خطوة خطوة وشوف السكور وهو بيزيد.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`int score = 10;` makes a box, names it and fills it.', '`int score = 10;` بتعمل صندوق وتسميه وتملاه.'),
        t('`=` is an action: right side first, then into the left.', '`=` فعل: اليمين يتحسب الأول، وبعدين يدخل في الشمال.'),
        t('Write the type only once, when you create it.', 'النوع بيتكتب مرة واحدة بس، وإنت بتعمله.'),
        t('Copying a variable copies its value. The two stay separate.', 'لما تنسخ متغير بتنسخ قيمته بس، والاتنين منفصلين.'),
        t('Always give a starting value.', 'دايمًا إدي قيمة من البداية.'),
      ],
      next: t('Next: boxes for prices, letters, names and yes/no answers.', 'اللي جاي: صناديق للأسعار والحروف والأسامي و"آه ولا لأ".'),
    },
  ],
};
