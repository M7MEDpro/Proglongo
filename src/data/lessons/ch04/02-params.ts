import type { Lesson } from '../types.ts';
import { cpp, program, t } from '../write.ts';

export const parameters: Lesson = {
  id: 'c4-params',
  title: t('Parameters: give it something to work on', 'الـ parameters: إديها حاجة تشتغل عليها'),
  shortTitle: 'Parameters',
  goal: t('Write one function that handles many different values.', 'اكتب دالة واحدة تتعامل مع قيم كتير مختلفة.'),
  xp: 55,
  steps: [
    {
      id: 'greet',
      kind: 'watch',
      title: t('Same work, different name', 'نفس الشغل، اسم مختلف'),
      body: t('`greet` has a variable inside its brackets. Step through and keep an eye on **Memory** each time the function starts and ends.', '`greet` عندها متغير جوه القوسين. امشي خطوة خطوة، وعينك على **الذاكرة** كل ما الدالة تبدأ وتخلص.'),
      code: program(
        cpp`void greet(std::string name) {
  std::cout << "Hello, " << name << "!\n";
}`,
        cpp`greet("Mona");
greet("Omar");`,
        'string',
      ),
      after: t('Every call builds a fresh `name` box, fills it with what you passed, and throws it away at the `}`.', 'كل نداء بيعمل صندوق `name` جديد، ويحط فيه اللي إنت بعته، ويرميه عند الـ `}`.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('Inside the brackets', 'جوه القوسين'),
      body: t('This one takes two values. The call would look like `repeat("Ha", 3);`', 'دي بتاخد قيمتين. والنداء بيبقى `repeat("Ha", 3);`'),
      parts: [
        { code: 'void repeat', name: t('As before', 'زي ما هي'), says: t('Gives nothing back, and is called `repeat`.', 'مش بترجع حاجة، واسمها `repeat`.') },
        { code: '(', name: t('Open', 'فتحة'), says: t('The list of what it needs starts here.', 'هنا بداية قايمة اللي هي محتاجاه.') },
        { code: 'std::string word', name: t('First parameter', 'أول parameter'), says: t('A type and a name, exactly like creating a variable. The value arrives with the call.', 'نوع واسم، زي ما بتعمل متغير بالظبط. والقيمة بتيجي مع النداء.') },
        { code: ', ', name: t('Comma', 'فاصلة'), says: t('Separates them. Not a `;` like in `for`.', 'بتفصل بينهم. مش `;` زي الـ `for`.') },
        { code: 'int times', name: t('Second parameter', 'تاني parameter'), says: t('It needs its own type, even when both types are the same: `int a, int b`.', 'لازم نوع لوحده، حتى لو الاتنين نفس النوع: `int a, int b`.') },
        { code: ')', name: t('Close', 'قفلة'), says: t('Two words you will meet: the **parameter** is the box, the **argument** is the value you put in it.', 'كلمتين هتقابلهم: الـ **parameter** هو الصندوق، والـ **argument** هو القيمة اللي بتحطها فيه.') },
      ],
    },
    {
      id: 'arrange',
      kind: 'arrange',
      title: t('Build the first line', 'ركّب أول سطر'),
      body: t('Finish the function so it prints `HaHaHa`. One piece is a trap.', 'كمّل الدالة عشان تطبع `HaHaHa`. وفيه حتة منهم فخ.'),
      pieces: ['void', 'repeat', '(', 'std::string word', ',', 'int times', ')'],
      extras: ['times'],
      before: '#include <iostream>\n#include <string>\n\n',
      after: ' {\n  for (int i = 0; i < times; i++) {\n    std::cout << word;\n  }\n}\n\nint main() {\n  repeat("Ha", 3);\n  return 0;\n}\n',
      done: t('Each parameter has a type and a name of its own.', 'كل parameter له نوع واسم لوحده.'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('Names or places?', 'بالاسم ولا بالمكان؟'),
      body: t('Look carefully at the call: `b` goes first.', 'بص كويس على النداء: `b` هي الأولى.'),
      code: program(
        cpp`void subtract(int a, int b) {
  std::cout << a - b;
}`,
        cpp`int a = 2;
int b = 10;
subtract(b, a);`,
      ),
      options: [
        { screen: '-8', why: t('That would be true if C++ matched them by name. It does not look at names at all.', 'ده لو C++ بتوصّلهم بالاسم. وهي أصلًا مش بتبص على الأسماء.') },
        { screen: '8', why: t('Values go in by **place**. The first one, 10, lands in the first box, which happens to be called `a`.', 'القيم بتدخل **بالمكان**. الأولى، 10، نزلت في أول صندوق، اللي بالصدفة اسمه `a`.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('It is fine. `main` and `subtract` each have their own `a` and `b`.', 'عادي جدًا. `main` عندها `a` و`b`، و`subtract` عندها غيرهم.') },
      ],
      answer: 1,
    },
    {
      id: 'stars',
      kind: 'code',
      mode: 'write',
      title: t('A row of stars', 'صف نجوم'),
      body: t('Write `stars(int n)`. It prints `n` stars on one line, then a new line. We will also try it with numbers you do not see here.', 'اكتب `stars(int n)`. بتطبع `n` نجمة في سطر، وبعدها سطر جديد. وهنجربها كمان بأرقام مش قدامك.'),
      start: program(
        cpp`// Write stars here`,
        cpp`stars(3);
stars(5);`,
      ),
      solution: program(
        cpp`void stars(int n) {
  for (int i = 0; i < n; i++) {
    std::cout << "*";
  }
  std::cout << "\n";
}`,
        cpp`stars(3);
stars(5);`,
      ),
      hints: [t('A `for` loop inside the function, running `n` times.', '`for` جوه الدالة بتلف `n` مرة.'), t('The new line goes after the loop, not inside it.', 'السطر الجديد بعد الـ loop، مش جواها.')],
      check: { cases: [{ output: '***\n*****' }], calls: [{ code: 'stars(1);', prints: '*' }, { code: 'stars(8);\n  stars(2);', prints: '********\n**' }] },
      done: t('With this, a staircase is one line: `for (int i = 1; i <= 5; i++) stars(i);`', 'ودلوقتي السلّم بقى سطر واحد: `for (int i = 1; i <= 5; i++) stars(i);`'),
    },
    {
      id: 'mixed-up',
      kind: 'code',
      mode: 'fix',
      title: t('The wrong way round', 'بالعكس'),
      body: t('The menu should show:\n\n`Tea: 15`\n`Coffee: 40`\n\nThe function is right. The calls are not.', 'المنيو المفروض تبقى:\n\n`Tea: 15`\n`Coffee: 40`\n\nالدالة سليمة. النداءات هي اللي غلط.'),
      start: program(
        cpp`void item(std::string name, int price) {
  std::cout << name << ": " << price << "\n";
}`,
        cpp`item(15, "Tea");
item("Coffee");`,
        'string',
      ),
      solution: program(
        cpp`void item(std::string name, int price) {
  std::cout << name << ": " << price << "\n";
}`,
        cpp`item("Tea", 15);
item("Coffee", 40);`,
        'string',
      ),
      hints: [t('The name comes first, then the price.', 'الاسم الأول، وبعده السعر.'), t('Two parameters means two values, every time.', 'اتنين parameters يعني قيمتين، في كل مرة.')],
      check: { cases: [{ output: 'Tea: 15\nCoffee: 40' }] },
      done: t('Wrong order with **different** types is caught for you. With two `int` values nothing warns you, so choose clear names.', 'لو الترتيب غلط والأنواع **مختلفة**، الـ compiler بيمسكها. لكن لو الاتنين `int` محدش هينبهك، فاختار أسماء واضحة.'),
    },
    {
      id: 'squeeze',
      kind: 'predict',
      title: t('A decimal into an `int` box', 'كسر جوه صندوق `int`'),
      body: t('The box decides what fits.', 'الصندوق هو اللي بيحدد إيه اللي يدخل.'),
      code: program(
        cpp`void half(int n) {
  std::cout << n / 2.0;
}`,
        cpp`half(7.9);`,
      ),
      options: [
        { screen: '3.95', why: t('Only if `n` could hold 7.9. It is an `int`.', 'ده لو `n` تقدر تشيل 7.9. بس هي `int`.') },
        { screen: '4', why: t('Nothing is rounded. The decimals are cut off.', 'مفيش تقريب. الكسر بيتقطع.') },
        { screen: '3.5', why: t('7.9 becomes 7 on the way in, just like `int n = 7.9;`. Then 7 / 2.0 is 3.5.', '7.9 بقت 7 وهي داخلة، زي `int n = 7.9;` بالظبط. وبعدها 7 / 2.0 = 3.5.') },
      ],
      answer: 2,
    },
    {
      id: 'chart',
      kind: 'code',
      mode: 'write',
      title: t('A tiny chart', 'رسم بياني صغير'),
      body: t('Write `bar`. It takes a label and a number, and prints one row of a chart:\n\n`Sat ### 3`\n\nThat is the label, a space, one `#` for each unit, a space, then the number.', 'اكتب `bar`. بتاخد اسم ورقم، وتطبع صف واحد من الرسم:\n\n`Sat ### 3`\n\nيعني الاسم، مسافة، `#` لكل وحدة، مسافة، وبعدين الرقم.'),
      start: program(
        cpp`// Write bar here`,
        cpp`bar("Sat", 3);
bar("Sun", 7);
bar("Mon", 1);`,
        'string',
      ),
      solution: program(
        cpp`void bar(std::string label, int value) {
  std::cout << label << " ";
  for (int i = 0; i < value; i++) {
    std::cout << "#";
  }
  std::cout << " " << value << "\n";
}`,
        cpp`bar("Sat", 3);
bar("Sun", 7);
bar("Mon", 1);`,
        'string',
      ),
      hints: [
        t('Two parameters: a `std::string` first, then an `int`.', 'اتنين parameters: `std::string` الأول وبعدها `int`.'),
        t('Print the label, run the loop, then print the number and `\\n`.', 'اطبع الاسم، شغّل الـ loop، وبعدين اطبع الرقم و`\\n`.'),
      ],
      check: { cases: [{ output: 'Sat ### 3\nSun ####### 7\nMon # 1' }], calls: [{ code: 'bar("Friday", 5);', prints: 'Friday ##### 5' }] },
      done: t('Three clean lines in `main`, and all the drawing hidden behind one name.', 'تلات سطور نضاف في `main`، وكل الرسم مستخبي ورا اسم واحد.'),
    },
    {
      id: 'box',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: draw a frame', 'تحدي: ارسم برواز'),
      body: t('Write `frame(int width, int height, char c)`. It draws an **empty** box. `frame(5, 3, \'*\')` prints:\n\n`*****`\n`*   *`\n`*****`', 'اكتب `frame(int width, int height, char c)`. بترسم صندوق **فاضي من جوه**. ‏`frame(5, 3, \'*\')` تطبع:\n\n`*****`\n`*   *`\n`*****`'),
      start: program(
        cpp`// Write frame here`,
        cpp`frame(5, 3, '*');`,
      ),
      solution: program(
        cpp`void frame(int width, int height, char c) {
  for (int row = 1; row <= height; row++) {
    for (int col = 1; col <= width; col++) {
      if (row == 1 || row == height || col == 1 || col == width) {
        std::cout << c;
      } else {
        std::cout << " ";
      }
    }
    std::cout << "\n";
  }
}`,
        cpp`frame(5, 3, '*');`,
      ),
      hints: [
        t('Start with a full rectangle: a loop for rows, and a loop inside it for columns.', 'ابدأ بمستطيل مليان: loop للصفوف، وجواها loop للأعمدة.'),
        t('Print `c` on the first or last row, or the first or last column. Otherwise print a space.', 'اطبع `c` لو أول أو آخر صف، أو أول أو آخر عمود. غير كده اطبع مسافة.'),
      ],
      check: { cases: [{ output: '*****\n*   *\n*****' }], calls: [{ code: "frame(4, 4, '#');", prints: '####\n#  #\n#  #\n####' }, { code: "frame(2, 2, 'o');", prints: 'oo\noo' }] },
      done: t('Loops, a decision and three parameters. From now on a frame of any size costs you one line.', 'loops وقرار وتلاتة parameters. ومن هنا ورايح أي برواز بأي مقاس بسطر واحد.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Parameters are variables that the call fills in.', 'الـ parameters متغيرات بتتملي وقت النداء.'),
        t('Values match by place, not by name.', 'القيم بتتوزع بالمكان، مش بالاسم.'),
        t('Each call gets new boxes, and they disappear at the end.', 'كل نداء بياخد صناديق جديدة، وبتختفي في الآخر.'),
        t('Type and count must match, or it does not compile.', 'النوع والعدد لازم يتطابقوا، وإلا مش هيعمل compile.'),
      ],
      next: t('Next: functions that answer you.', 'اللي جاي: دوال بترد عليك.'),
    },
  ],
};
