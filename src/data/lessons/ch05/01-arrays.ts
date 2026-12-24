import type { Lesson } from '../types.ts';
import { main, p, t } from '../write.ts';

export const arrays: Lesson = {
  id: 'w4-l1',
  title: t('Arrays: one name, many boxes', 'الـ arrays: اسم واحد وصناديق كتير'),
  shortTitle: 'Arrays',
  goal: t('Keep many values under one name, and reach any of them by its number.', 'خزّن قيم كتير تحت اسم واحد، ووصّل لأي واحدة فيهم برقمها.'),
  xp: 55,
  steps: [
    {
      id: 'why',
      kind: 'idea',
      title: t('A hundred variables?', 'هتعمل 100 متغير؟'),
      body: p(
        [
          'You want to store the marks of 3 students. Fine: `mark1`, `mark2`, `mark3`.',
          'Now the class has 100 students. You will not type 100 names, and you could not loop over them anyway: C++ does not know that `mark7` comes after `mark6`. To C++ they are unrelated names.',
          'An **array** is a row of boxes with **one name**. Each box has a number, like flats in one building.',
        ],
        [
          'عايز تخزن درجات 3 طلبة. ماشي: `mark1` و`mark2` و`mark3`.',
          'طيب الفصل بقى فيه 100 طالب. مش هتكتب 100 اسم، ولو كتبتهم مش هتعرف تلف عليهم بـ loop: ‏C++ مش عارفة إن `mark7` بتيجي بعد `mark6`. دول عندها أسماء ملهاش علاقة ببعض.',
          'الـ **array** صف صناديق ليه **اسم واحد**، وكل صندوق ليه رقم. زي الشقق في عمارة واحدة.',
        ],
      ),
    },
    {
      id: 'row',
      kind: 'watch',
      title: t('Look at the boxes', 'بص على الصناديق'),
      body: t('Step through and watch **Memory**. Blue means "this line read the box". Orange means "this line changed it".', 'امشي سطر سطر وبص على **الذاكرة**. الأزرق يعني "السطر ده قرا الصندوق"، والبرتقاني يعني "السطر ده غيّره".'),
      code: main`
int marks[3] = {70, 85, 92};
std::cout << marks[0] << "\n";
std::cout << marks[2] << "\n";
marks[1] = 100;
std::cout << marks[1] << "\n";`,
      after: t('`marks[1]` behaves exactly like a normal variable: you can print it, change it, and calculate with it.', '`marks[1]` بتتصرف زي أي متغير عادي بالظبط: تطبعها، تغيّرها، وتحسب بيها.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('Take the line apart', 'فك السطر'),
      body: t('Two different jobs use the same `[ ]`: here it says **how many**, later it says **which one**.', 'الـ `[ ]` ليها شغلانتين: هنا بتقول **كام صندوق**، وبعد كده بتقول **أنهي صندوق**.'),
      parts: [
        { code: 'int', name: t('Type of every box', 'نوع كل الصناديق'), says: t('All the boxes hold the same type. No mixing of numbers and text in one array.', 'كل الصناديق نفس النوع. ماينفعش تخلط أرقام ونصوص في نفس الـ array.') },
        { code: ' marks', name: t('One name', 'اسم واحد'), says: t('Usually a plural, because it holds many: `marks`, `names`, `prices`.', 'غالبًا جمع عشان فيها كتير: `marks` و`names` و`prices`.') },
        { code: '[3]', name: t('How many boxes', 'كام صندوق'), says: t('Fixed forever. This array will never have a fourth box.', 'ثابت للأبد. الـ array دي عمرها ما هيبقى ليها صندوق رابع.') },
        { code: ' = {70, 85, 92}', name: t('First values', 'القيم الأولى'), says: t('In order: box 0 gets 70, box 1 gets 85, box 2 gets 92.', 'بالترتيب: صندوق 0 ياخد 70، وصندوق 1 ياخد 85، وصندوق 2 ياخد 92.') },
        { code: ';', name: t('Done', 'خلصنا'), says: t('It is an instruction like any other.', 'أمر زي أي أمر.') },
      ],
    },
    {
      id: 'from-zero',
      kind: 'predict',
      title: t('Which box is that?', 'ده أنهي صندوق؟'),
      body: t('Look carefully at the number.', 'ركّز في الرقم.'),
      code: main`
int floors[4] = {5, 10, 15, 20};
std::cout << floors[2];`,
      options: [
        { screen: '10', why: t('10 is the second value, but its number is 1. Counting starts at 0.', 'الـ 10 هي القيمة التانية، بس رقمها 1. العد بيبدأ من 0.') },
        { screen: '15', why: t('Read the number as "how many steps from the start". 0 steps: 5. 1 step: 10. 2 steps: 15.', 'اقرا الرقم على إنه "كام خطوة من الأول". 0 خطوة: 5. خطوة: 10. خطوتين: 15.') },
        { screen: '20', why: t('20 is `floors[3]`, the last one. With 4 boxes the numbers are 0, 1, 2, 3.', 'الـ 20 هي `floors[3]`، الأخيرة. مع 4 صناديق الأرقام 0 و1 و2 و3.') },
      ],
      answer: 1,
    },
    {
      id: 'swap-first-last',
      kind: 'code',
      mode: 'write',
      title: t('Change two boxes', 'غيّر صندوقين'),
      body: t('The first price goes up by 5 and the last one becomes 0. Then print the three prices with a space between them: `15 20 0`.', 'أول سعر يزيد 5، وآخر واحد يبقى 0. وبعدها اطبع الـ 3 أسعار وبينهم مسافة: `15 20 0`.'),
      start: main`
int prices[3] = {10, 20, 30};
// Change the first and the last, then print all three
`,
      solution: main`
int prices[3] = {10, 20, 30};
prices[0] += 5;
prices[2] = 0;
std::cout << prices[0] << " " << prices[1] << " " << prices[2];`,
      hints: [t('The first is `prices[0]`. With 3 boxes, the last is `prices[2]`.', 'الأول `prices[0]`. ومع 3 صناديق، الأخير `prices[2]`.'), t('`prices[0] += 5;` works like on any variable.', '`prices[0] += 5;` شغالة زي أي متغير.')],
      check: { cases: [{ output: '15 20 0' }], uses: [{ code: 'prices [', say: t('Change the boxes themselves with `prices[...]`.', 'غيّر الصناديق نفسها بـ `prices[...]`.') }] },
      done: t('Last box = number of boxes minus 1. You will use this rule hundreds of times.', 'آخر صندوق = عدد الصناديق ناقص 1. القاعدة دي هتستخدمها مئات المرات.'),
    },
    {
      id: 'too-far',
      kind: 'code',
      mode: 'fix',
      title: t('One step too far', 'خطوة زيادة'),
      body: t('This program wants the **last** temperature, `31`. Run it first and read what happens.', 'البرنامج ده عايز **آخر** درجة حرارة، `31`. شغّله الأول واقرا اللي هيحصل.'),
      start: main`
int temps[4] = {25, 28, 30, 31};
std::cout << temps[4];`,
      solution: main`
int temps[4] = {25, 28, 30, 31};
std::cout << temps[3];`,
      hints: [t('4 boxes: 0, 1, 2 and 3.', '4 صناديق: 0 و1 و2 و3.')],
      check: { cases: [{ output: '31' }], uses: [{ code: 'temps [', say: t('Read it from the array instead of typing 31.', 'هات القيمة من الـ array بدل ما تكتب 31.') }] },
      done: t('This site stops you. Real C++ **does not**: it reads whatever sits after the array and carries on. That is called **undefined behaviour**, and it is behind many famous security holes.', 'الموقع هنا بيوقفك. C++ الحقيقي **لأ**: بيقرا أي حاجة قاعدة بعد الـ array ويكمّل عادي. ده اسمه undefined behaviour، وهو سبب ثغرات أمنية مشهورة كتير.'),
    },
    {
      id: 'missing',
      kind: 'predict',
      title: t('Two values for five boxes', 'قيمتين لخمس صناديق'),
      body: t('The braces give only two values. What is in the rest?', 'الأقواس فيها قيمتين بس. والباقي فيه إيه؟'),
      code: main`
int a[5] = {7, 8};
std::cout << a[0] << a[1] << a[2] << a[3] << a[4];`,
      options: [
        { screen: '78000', why: t('Once you write `{ }`, every box you leave out becomes 0. So `int a[5] = {};` is the quick way to get five zeros.', 'طالما كتبت `{ }`، أي صندوق ماتكتبلوش قيمة بيبقى 0. يعني `int a[5] = {};` أسرع طريقة تعمل خمس أصفار.') },
        { screen: '78787', why: t('The values do not repeat.', 'القيم مش بتتكرر.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('Fewer values are fine. **More** values than boxes is an error.', 'أقل عادي. اللي بيعمل error هو إن القيم تبقى **أكتر** من الصناديق.') },
      ],
      answer: 0,
    },
    {
      id: 'garbage',
      kind: 'code',
      mode: 'fix',
      title: t('Boxes nobody filled', 'صناديق محدش ملاها'),
      body: t('We count how many people chose each of 3 answers. Two people chose answer 1. The screen should show `0 2 0`, but the boxes started with rubbish in them.', 'بنعدّ كام واحد اختار كل إجابة من 3. اتنين اختاروا إجابة 1. المفروض الشاشة `0 2 0`، بس الصناديق بادئة وفيها زبالة قديمة.'),
      start: main`
int votes[3];
votes[1]++;
votes[1]++;
std::cout << votes[0] << " " << votes[1] << " " << votes[2];`,
      solution: main`
int votes[3] = {};
votes[1]++;
votes[1]++;
std::cout << votes[0] << " " << votes[1] << " " << votes[2];`,
      hints: [t('Without `{ }`, a new array holds whatever was in memory. Look at the `?` marks.', 'من غير `{ }`، الـ array الجديدة بتبقى فيها أي حاجة كانت في الذاكرة. بص على علامات `?`.'), t('`int votes[3] = {};`', '`int votes[3] = {};`')],
      check: { cases: [{ output: '0 2 0' }] },
      done: t('Make it a habit: always write `= {}`, even when you plan to fill it later.', 'خليها عادة: اكتب `= {}` دايمًا، حتى لو ناوي تملاها بعدين.'),
    },
    {
      id: 'size-name',
      kind: 'idea',
      title: t('Give the size a name', 'ادّي العدد اسم'),
      body: p(
        [
          'The size must be known **before** the program runs. A number works, and so does a `const` number. A variable the user types does not.',
          'Use a `const` for it. When 3 days become 7 you change one line, not every loop. You can also leave the size out: `int days[] = {4, 8, 15};` and C++ counts the values itself.',
        ],
        [
          'العدد لازم يبقى معروف **قبل** ما البرنامج يشتغل. رقم ينفع، ورقم `const` ينفع. لكن متغير اليوزر بيكتبه لأ.',
          'اعمله `const`. لما الـ 3 أيام يبقوا 7 هتغيّر سطر واحد، مش كل الـ loops. وممكن تسيب العدد فاضي: `int days[] = {4, 8, 15};` وC++ هتعدّ القيم لوحدها.',
        ],
      ),
      code: main`
const int DAYS = 3;
double rain[DAYS] = {0.5, 0, 2.25};
std::cout << "Day " << DAYS << ": " << rain[DAYS - 1];`,
    },
    {
      id: 'podium',
      kind: 'code',
      mode: 'write',
      title: t('The podium', 'منصة التتويج'),
      body: t('Store the names `Nour`, `Ali` and `Mona` in one array of text. Print each with their place:\n\n`1. Nour`\n`2. Ali`\n`3. Mona`', 'خزّن الأسماء `Nour` و`Ali` و`Mona` في array واحدة من النصوص. واطبع كل واحد ومركزه:\n\n`1. Nour`\n`2. Ali`\n`3. Mona`'),
      start: `#include <iostream>\n#include <string>\n\nint main() {\n  // An array of std::string, then three lines\n\n  return 0;\n}\n`,
      solution: `#include <iostream>\n#include <string>\n\nint main() {\n  std::string winners[3] = {"Nour", "Ali", "Mona"};\n  for (int i = 0; i < 3; i++) {\n    std::cout << i + 1 << ". " << winners[i] << "\\n";\n  }\n  return 0;\n}\n`,
      hints: [t('`std::string winners[3] = {"Nour", "Ali", "Mona"};`', '`std::string winners[3] = {"Nour", "Ali", "Mona"};`'), t('Place 1 is box 0. If you use a loop, print `i + 1`.', 'المركز 1 هو صندوق 0. لو استخدمت loop، اطبع `i + 1`.')],
      check: { cases: [{ output: '1. Nour\n2. Ali\n3. Mona' }], uses: [{ code: ['[3]', '[]', '[0]'], say: t('Keep the three names in one array.', 'حط الـ 3 أسماء في array واحدة.') }] },
      done: t('People count from 1 and arrays from 0. The `+ 1` belongs in the **printing**, never in the array.', 'الناس بتعد من 1 والـ arrays من 0. الـ `+ 1` مكانها في **الطباعة**، مش جوه الـ array.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`int a[3] = {1, 2, 3};` makes three boxes with one name.', '`int a[3] = {1, 2, 3};` بتعمل 3 صناديق باسم واحد.'),
        t('Positions start at 0 and end at size minus 1.', 'الأماكن بتبدأ من 0 وبتخلص عند العدد ناقص 1.'),
        t('Outside that range, C++ gives no warning. Being careful is your job.', 'بره الأرقام دي C++ مش بتنبهك. إنت اللي لازم تاخد بالك.'),
        t('`= {}` fills with zeros. Nothing at all leaves rubbish.', '`= {}` بتملا أصفار. ولو ماكتبتش حاجة هتلاقي زبالة قديمة.'),
      ],
      next: t('Next: arrays and loops, the best pair in programming.', 'اللي جاي: الـ arrays مع الـ loops، أحلى اتنين في البرمجة.'),
    },
  ],
};
