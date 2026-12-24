import type { Lesson } from '../types.ts';
import { main, t } from '../write.ts';

export const nestedLoops: Lesson = {
  id: 'c3-nested',
  title: t('Loops inside loops', 'loop جوه loop'),
  shortTitle: 'Nested loops',
  goal: t('Use two loops together to draw shapes and build tables.', 'استخدم اتنين loops مع بعض عشان ترسم أشكال وتعمل جداول.'),
  xp: 60,
  steps: [
    {
      id: 'clock',
      kind: 'watch',
      title: t('Like the hands of a clock', 'زي عقارب الساعة'),
      body: t('The minute hand goes all the way around before the hour hand moves once. Step through: the inner loop finishes **completely** on every round of the outer one.', 'عقرب الدقايق بيلف لفة كاملة قبل ما عقرب الساعات يتحرك مرة. امشي خطوة خطوة: الـ loop اللي جوه بتخلص **كلها** في كل لفة من اللي بره.'),
      code: main`
for (int hour = 1; hour <= 2; hour++) {
  for (int minute = 0; minute < 3; minute++) {
    std::cout << hour << ":" << minute << "  ";
  }
  std::cout << "\n";
}`,
      after: t('2 outer rounds, 3 inner rounds each: 6 prints. And `minute` was born again at 0 every time.', 'لفتين بره، وفي كل واحدة 3 جوه: 6 طبعات. و`minute` اتولدت من جديد بـ 0 كل مرة.'),
    },
    {
      id: 'count',
      kind: 'predict',
      title: t('How many stars?', 'كام نجمة؟'),
      body: t('Multiply before you answer.', 'اضرب قبل ما تجاوب.'),
      code: main`
int stars = 0;
for (int i = 0; i < 4; i++) {
  for (int j = 0; j < 5; j++) {
    stars++;
  }
}
std::cout << stars;`,
      options: [
        { screen: '9', why: t('That is adding. Each of the 4 rounds does 5.', 'ده جمع. كل لفة من الـ 4 بتعمل 5.') },
        { screen: '20', why: t('4 times 5. This is why loops inside loops get slow with big numbers: 1000 inside 1000 is a million.', '4 في 5. وعشان كده loop جوه loop بتبطّأ مع الأرقام الكبيرة: 1000 جوه 1000 يعني مليون.') },
        { screen: '5', why: t('`stars` was created outside, so it is not reset.', '`stars` معمولة بره، فمش بترجع للصفر.') },
      ],
      answer: 1,
    },
    {
      id: 'anatomy',
      kind: 'anatomy',
      stacked: true,
      title: t('Rows and columns', 'صفوف وعواميد'),
      body: t('Everything you draw with text follows this skeleton.', 'أي حاجة هترسمها بالنص بتمشي على الهيكل ده.'),
      parts: [
        { code: 'for (int row = 1; row <= 3; row++) {', name: t('Each row', 'كل صف'), says: t('The outer loop goes down the page.', 'الـ loop اللي بره بتنزل لتحت في الصفحة.') },
        { code: '  for (int col = 1; col <= 5; col++) {', name: t('Each column', 'كل عمود'), says: t('The inner loop goes across one row. Use a different name than the outer one. Two variables called `i` will confuse you.', 'الـ loop اللي جوه بتمشي بالعرض في صف واحد. اديها اسم مختلف، لأن اتنين `i` هيلخبطوك.') },
        { code: '    std::cout << "*";', name: t('One cell', 'خانة واحدة'), says: t('No new line here: the row is not finished yet.', 'من غير سطر جديد هنا: الصف لسه ماخلصش.') },
        { code: '  }', name: t('End of the row', 'نهاية الصف'), says: t('The inner loop is done.', 'الـ loop اللي جوه خلصت.') },
        { code: '  std::cout << "\\n";', name: t('Go down', 'انزل سطر'), says: t('**After** the inner loop, **inside** the outer one. Most pattern bugs are this line in the wrong place.', '**بعد** اللي جوه، و**جوه** اللي بره. أغلب غلطات الأشكال سببها السطر ده في المكان الغلط.') },
        { code: '}', name: t('Next row', 'الصف اللي بعده'), says: t('Back to the outer question.', 'ارجع لسؤال الـ loop اللي بره.') },
      ],
    },
    {
      id: 'box',
      kind: 'code',
      mode: 'write',
      title: t('Draw a box', 'ارسم مستطيل'),
      body: t('Read a height and a width. Draw a filled rectangle of `#`. For `2 4`:\n\n`####`\n`####`', 'اقرا الطول والعرض. وارسم مستطيل مليان بـ `#`. مع `2 4`:\n\n`####`\n`####`'),
      start: main`
int height = 0;
int width = 0;
std::cin >> height >> width;
`,
      input: '2 4',
      solution: main`
int height = 0;
int width = 0;
std::cin >> height >> width;
for (int row = 0; row < height; row++) {
  for (int col = 0; col < width; col++) {
    std::cout << "#";
  }
  std::cout << "\n";
}`,
      hints: [t('First write a loop that draws **one** row of `width` signs.', 'اكتب الأول loop بترسم **صف** واحد فيه `width` علامة.'), t('Then wrap it in a loop that runs `height` times.', 'وبعدين حوّطها بـ loop بتلف `height` مرة.')],
      check: { cases: [{ input: '2 4', output: '####\n####' }, { input: '3 1', output: '#\n#\n#' }, { input: '1 6', output: '######' }] },
      done: t('One row first, then repeat it. Always build from the inside out.', 'صف واحد الأول، وبعدين كرره. ابني دايمًا من جوه لبره.'),
    },
    {
      id: 'triangle-predict',
      kind: 'predict',
      title: t('The inner loop looks at the outer one', 'اللي جوه بتبص على اللي بره'),
      body: t('The inner question uses `row`, not a fixed number.', 'السؤال اللي جوه بيستخدم `row`، مش رقم ثابت.'),
      code: main`
for (int row = 1; row <= 3; row++) {
  for (int col = 1; col <= row; col++) {
    std::cout << "*";
  }
  std::cout << "\n";
}`,
      options: [
        { screen: '***\n***\n***\n', why: t('That would need `col <= 3`.', 'دي محتاجة `col <= 3`.') },
        { screen: '***\n**\n*\n', why: t('`row` grows, so the lines get longer.', '`row` بتزيد، فالسطور بتطول.') },
        { screen: '*\n**\n***\n', why: t('Row 1 has 1 star, row 2 has 2, row 3 has 3.', 'الصف 1 فيه نجمة، والصف 2 فيه 2، والصف 3 فيه 3.') },
      ],
      answer: 2,
    },
    {
      id: 'grid-fix',
      kind: 'code',
      mode: 'fix',
      title: t('Everything on one line', 'كله في سطر واحد'),
      body: t('It should be a 3 by 3 grid:\n\n`1 2 3 `\n`2 4 6 `\n`3 6 9 `\n\nThe numbers are right. The shape is not.', 'المفروض جدول 3 في 3:\n\n`1 2 3 `\n`2 4 6 `\n`3 6 9 `\n\nالأرقام صح. الشكل هو اللي غلط.'),
      start: main`
for (int row = 1; row <= 3; row++) {
  for (int col = 1; col <= 3; col++) {
    std::cout << row * col << " ";
  }
}
std::cout << "\n";`,
      solution: main`
for (int row = 1; row <= 3; row++) {
  for (int col = 1; col <= 3; col++) {
    std::cout << row * col << " ";
  }
  std::cout << "\n";
}`,
      hints: [t('The new line is there, but one `}` too late.', 'السطر الجديد موجود، بس متأخر `}` واحدة.')],
      check: { cases: [{ output: '1 2 3 \n2 4 6 \n3 6 9 ' }] },
      done: t('Ask of every line: how many times should this happen? Per cell, per row, or once?', 'اسأل عن كل سطر: المفروض يحصل كام مرة؟ لكل خانة، لكل صف، ولا مرة واحدة؟'),
    },
    {
      id: 'tab',
      kind: 'code',
      mode: 'write',
      title: t('A real multiplication table', 'جدول ضرب بجد'),
      body: t('Read `n` and print the table from 1 to `n`. Put a tab, `\\t`, after **every** number, so the columns line up even when numbers have two digits.', 'اقرا `n` واطبع الجدول من 1 لـ `n`. وحط tab، يعني `\\t`، بعد **كل** رقم، عشان العواميد تفضل مظبوطة حتى مع الأرقام اللي من خانتين.'),
      start: main`
int n = 0;
std::cin >> n;
`,
      input: '5',
      solution: main`
int n = 0;
std::cin >> n;
for (int row = 1; row <= n; row++) {
  for (int col = 1; col <= n; col++) {
    std::cout << row * col << "\t";
  }
  std::cout << "\n";
}`,
      hints: [t('It is the program you just fixed, with `n` and `"\\t"`.', 'هو نفس البرنامج اللي لسه مصلّحه، بس بـ `n` و`"\\t"`.')],
      check: { cases: [{ input: '3', output: '1\t2\t3\t\n2\t4\t6\t\n3\t6\t9\t' }, { input: '1', output: '1\t' }, { input: '4', output: '1\t2\t3\t4\t\n2\t4\t6\t8\t\n3\t6\t9\t12\t\n4\t8\t12\t16\t' }] },
      done: t('Try 12. That is the poster from your primary school wall, in seven lines.', 'جرب 12. ده البوستر اللي كان على حيطة المدرسة، في سبع سطور.'),
    },
    {
      id: 'inner-break',
      kind: 'predict',
      title: t('Breaking out of the inner one', 'break من اللي جوه'),
      body: t('Remember which loop `break` belongs to.', 'افتكر `break` بتاعة أنهي loop.'),
      code: main`
for (int i = 1; i <= 2; i++) {
  for (int j = 1; j <= 3; j++) {
    if (j == 2) {
      break;
    }
    std::cout << i << j << " ";
  }
}`,
      options: [
        { screen: '11 ', why: t('Only the inner loop stopped. The outer one moved on to 2.', 'اللي جوه بس هي اللي وقفت. واللي بره كمّلت على 2.') },
        { screen: '11 21 ', why: t('To leave both, use a flag, or put the loops in a function and `return`. Functions are the next chapter.', 'عشان تخرج من الاتنين استخدم flag، أو حطهم في دالة واعمل `return`. والدوال هي الفصل الجاي.') },
        { screen: '11 13 21 23 ', why: t('That is `continue`.', 'ده اللي `continue` تعمله.') },
      ],
      answer: 1,
    },
    {
      id: 'pyramid',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: the pyramid', 'تحدي: الهرم'),
      body: t('Read a height and draw a pyramid. For 3, with dots showing where the spaces go:\n\n`..*`\n`.***`\n`*****`\n\nUse real spaces instead of the dots, and none after the stars.', 'اقرا الارتفاع وارسم هرم. مع 3، والنقط هنا مكان المسافات:\n\n`..*`\n`.***`\n`*****`\n\nاستخدم مسافات بجد مكان النقط، ومن غير مسافات بعد النجوم.'),
      start: main`
int height = 0;
std::cin >> height;
`,
      input: '3',
      solution: main`
int height = 0;
std::cin >> height;
for (int row = 1; row <= height; row++) {
  for (int i = 0; i < height - row; i++) {
    std::cout << " ";
  }
  for (int i = 0; i < 2 * row - 1; i++) {
    std::cout << "*";
  }
  std::cout << "\n";
}`,
      hints: [
        t('Make a small table on paper: row, spaces, stars. For height 3: (1, 2, 1), (2, 1, 3), (3, 0, 5).', 'اعمل جدول صغير على ورقة: صف، مسافات، نجوم. لارتفاع 3: ‏(1, 2, 1) و(2, 1, 3) و(3, 0, 5).'),
        t('Spaces are `height - row`. Stars are `2 * row - 1`.', 'المسافات `height - row`. والنجوم `2 * row - 1`.'),
        t('So each row has two small loops, one after the other.', 'يبقى كل صف فيه اتنين loops صغيرين ورا بعض.'),
      ],
      check: { cases: [{ input: '3', output: '  *\n ***\n*****' }, { input: '1', output: '*' }, { input: '5', output: '    *\n   ***\n  *****\n *******\n*********' }] },
      done: t('The hard part was not the loops. It was finding the rule on paper first, and you did.', 'الصعب ماكانش الـ loops. كان إنك تلاقي القاعدة على الورق الأول، وإنت لقيتها.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('The inner loop finishes completely for every outer round.', 'اللي جوه بتخلص كلها في كل لفة من اللي بره.'),
        t('Rounds multiply: 4 by 5 is 20.', 'اللفات بتتضرب: 4 في 5 بـ 20.'),
        t('Outer for rows, inner for columns, new line in between.', 'اللي بره للصفوف، واللي جوه للعواميد، والسطر الجديد بينهم.'),
        t('Find the rule on paper before you type.', 'لاقي القاعدة على الورق قبل ما تكتب.'),
      ],
      next: t('Next: what to do when a loop is almost right.', 'اللي جاي: تعمل إيه لما الـ loop تبقى صح إلا حتة.'),
    },
  ],
};
