import type { Lesson } from '../types.ts';
import { cpp, main, mainWith, p, program, t } from '../write.ts';

export const bytesAndBits: Lesson = {
  id: 'c7-bytes',
  title: t('What is inside a variable', 'جوه المتغير فيه إيه'),
  shortTitle: 'Bits and bytes',
  goal: t('Look inside the boxes: bytes, bits, and why a type is a way of reading them.', 'بص جوه الصناديق: bytes وbits، وليه النوع هو طريقة قراية.'),
  xp: 55,
  steps: [
    {
      id: 'street',
      kind: 'idea',
      title: t('One very long street', 'شارع واحد طويل جدًا'),
      body: p(
        [
          'Until now a variable was "a box". Time to look at where the boxes stand.',
          'Memory (RAM) is one long street of tiny houses. Every house is a **byte**, and every byte has a number: its **address**. 8 GB of RAM is a street with more than 8 billion houses.',
          'Inside each byte are 8 switches called **bits**. A bit is on or off, 1 or 0. That is all a computer has. Your photos, your games and this sentence are switches.',
        ],
        [
          'لحد دلوقتي المتغير كان "صندوق". جه وقت نشوف الصناديق دي واقفة فين.',
          'الذاكرة (الـ RAM) شارع واحد طويل، كله بيوت صغننة. كل بيت اسمه **byte**، وكل byte ليه رقم: الـ **address** بتاعه (عنوانه). يعني RAM بـ 8 جيجا شارع فيه أكتر من 8 مليار بيت.',
          'وجوه كل byte فيه 8 مفاتيح نور اسمهم **bits**. الـ bit يا منوّر يا مطفي، 1 أو 0. وده كل اللي الكمبيوتر عنده. صورك وألعابك والجملة دي، كلها مفاتيح.',
        ],
      ),
    },
    {
      id: 'sizeof',
      kind: 'watch',
      title: t('How many houses does a box need?', 'الصندوق محتاج كام بيت؟'),
      body: t('`sizeof` answers in bytes. It works on a type and on a variable.', '`sizeof` بترد بالـ bytes. وبتشتغل على نوع وعلى متغير.'),
      code: main`
std::cout << "char      " << sizeof(char) << "\n";
std::cout << "bool      " << sizeof(bool) << "\n";
std::cout << "int       " << sizeof(int) << "\n";
std::cout << "long long " << sizeof(long long) << "\n";
std::cout << "double    " << sizeof(double) << "\n";
int score = 7;
std::cout << "score     " << sizeof(score) << "\n";`,
      after: t('A `bool` only needs 1 bit, but it still gets a whole byte. Only bytes have addresses, so nothing can be smaller than one.', 'الـ `bool` محتاج bit واحد بس، ومع ذلك بياخد byte كامل. الـ bytes بس هي اللي ليها عناوين، فمفيش حاجة تنفع تبقى أصغر من واحد.'),
    },
    {
      id: 'array-size',
      kind: 'predict',
      title: t('Four in a row', 'أربعة جنب بعض'),
      body: t('An `int` takes 4 bytes. What does this print?', 'الـ `int` بياخد 4 bytes. ده هيطبع إيه؟'),
      code: main`
int scores[5] = {10, 20, 30, 40, 50};
std::cout << sizeof(scores) << " ";
std::cout << sizeof(scores) / sizeof(scores[0]);`,
      options: [
        { screen: '5 5', why: t('`sizeof` counts bytes, not items.', '`sizeof` بتعد bytes مش عناصر.') },
        { screen: '20 5', why: t('5 boxes of 4 bytes each is 20. All bytes divided by the bytes of one item gives the number of items. You will meet this trick in older code; `std::size` is the modern way.', '5 صناديق كل واحد 4 bytes يبقوا 20. وكل الـ bytes على bytes العنصر الواحد بتديك عدد العناصر. الحركة دي هتقابلك في الكود القديم، والطريقة الحديثة `std::size`.') },
        { screen: '20 4', why: t('20 divided by 4 is 5: the number of boxes.', '20 على 4 يبقى 5: عدد الصناديق.') },
      ],
      answer: 1,
    },
    {
      id: 'binary',
      kind: 'idea',
      title: t('Counting with two fingers', 'العد بصباعين'),
      body: p(
        [
          'With only 0 and 1, each place is worth twice as much as the one to its right: 1, 2, 4, 8, 16, 32, 64, 128.',
          'So `1101` means 8 + 4 + 0 + 1 = 13. You add up the places that are switched on.',
          'All 8 switches on: 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. That is why 255 keeps showing up everywhere, from colours to old game scores.',
        ],
        [
          'لما يكون معاك 0 و1 بس، كل خانة قيمتها ضعف اللي على يمينها: 1، 2، 4، 8، 16، 32، 64، 128.',
          'يعني `1101` = 8 + 4 + 0 + 1 = 13. بتجمع الخانات اللي منوّرة وخلاص.',
          'والـ 8 مفاتيح كلهم منوّرين: 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. وعشان كده 255 بتطلعلك في كل حتة، من الألوان لحد سكور الألعاب القديمة.',
        ],
      ),
    },
    {
      id: 'see-bits',
      kind: 'code',
      mode: 'play',
      title: t('Look at the switches', 'شوف المفاتيح'),
      body: t('`std::bitset<8>` shows the 8 lowest bits of a number. Try 1, 2, 4, 8, then 3, 7 and 255. Which pattern do you see? What happens with 256?', '`std::bitset<8>` بتوريك أول 8 bits من الرقم. جرّب 1 و2 و4 و8، وبعدهم 3 و7 و255. واخد بالك من النمط؟ وإيه اللي بيحصل مع 256؟'),
      start: mainWith('bitset')`
int number = 13;
std::cout << std::bitset<8>(number) << "\n";`,
      solution: mainWith('bitset')`
int number = 255;
std::cout << std::bitset<8>(number) << "\n";`,
      hints: [t('Change the 13 and run again.', 'غيّر الـ 13 وشغّل تاني.')],
      check: { differentFrom: '00001101' },
      done: t('A power of two has exactly one switch on. And 256 needs a ninth switch, so 8 bits show only zeros.', 'قوى الـ 2 فيها مفتاح واحد بس منوّر. و256 محتاجة مفتاح تاسع، فالـ 8 bits بيبانوا أصفار.'),
    },
    {
      id: 'to-number',
      kind: 'code',
      mode: 'write',
      title: t('Read the switches yourself', 'اقرا المفاتيح بنفسك'),
      body: t('Write `toNumber(bits)`: it gets text like `"1101"` and returns the number, here 13.\n\nThere is a nice trick. Go from left to right. For each character: double what you have, and add 1 if it is a `\'1\'`.', 'اكتب `toNumber(bits)`: بتاخد نص زي `"1101"` وترجّع الرقم، هنا 13.\n\nفيه حركة حلوة. امشي من الشمال لليمين، ومع كل حرف: ضاعف اللي معاك، وزوّد 1 لو الحرف `\'1\'`.'),
      start: program(cpp`// Write toNumber here`, cpp`std::cout << toNumber("1101") << "\n";
std::cout << toNumber("11111111") << "\n";`, 'string'),
      solution: program(cpp`int toNumber(const std::string& bits) {
  int number = 0;
  for (char bit : bits) {
    number = number * 2;
    if (bit == '1') {
      number++;
    }
  }
  return number;
}`, cpp`std::cout << toNumber("1101") << "\n";
std::cout << toNumber("11111111") << "\n";`, 'string'),
      hints: [t('Start with `int number = 0;` and go over the text with `for (char bit : bits)`.', 'ابدأ بـ `int number = 0;` وامشي على النص بـ `for (char bit : bits)`.'), t('Inside: `number = number * 2;` and then the `if`.', 'جواها: `number = number * 2;` وبعدها الـ `if`.')],
      check: {
        cases: [{ output: '13\n255' }],
        calls: [{ code: 'std::cout << toNumber("0") << " " << toNumber("10000000") << " " << toNumber("101010");', prints: '0 128 42' }],
      },
      done: t('On "1101" it goes 1, 3, 6, 13. The same trick turns typed digits into numbers in base 10: times 10 instead of times 2.', 'مع "1101" بيمشي 1 و3 و6 و13. ونفس الحركة بتحوّل الأرقام المكتوبة لرقم عادي: اضرب في 10 بدل 2.'),
    },
    {
      id: 'hex',
      kind: 'anatomy',
      stacked: true,
      title: t('Three ways to write 255', '3 طرق تكتب بيهم 255'),
      body: t('Eight bits are hard to read, so people group them in fours. Four bits have 16 patterns, and one character stands for each: 0 to 9, then a to f. That is **hex**.', '8 bits صعب تتقري، فالناس بتقسمهم أربعات. والأربع bits ليهم 16 شكل، وكل شكل ليه حرف: من 0 لـ 9 وبعدها من a لـ f. ده اسمه **hex**.'),
      parts: [
        { code: '255', name: t('Decimal', 'العشري'), says: t('The way we count, with ten digits.', 'اللي بنعد بيه كلنا، بعشر أرقام.') },
        { code: '0b11111111', name: t('Binary', 'الـ binary'), says: t('`0b` in front: every digit is one bit.', '`0b` في الأول: كل خانة bit واحد.') },
        { code: '0xFF', name: t('Hex', 'الـ hex'), says: t('`0x` in front: every character is four bits. `F` is `1111`, which is 15. Two characters make exactly one byte.', '`0x` في الأول: كل حرف أربع bits. و`F` هي `1111` يعني 15. وحرفين يبقوا byte بالظبط.') },
        { code: 'std::cout << std::hex << 255;', name: t('Printing hex', 'طباعة hex'), says: t('Prints `ff`. It stays on until `std::dec`.', 'بيطبع `ff`. وبيفضل شغال لحد `std::dec`.') },
      ],
    },
    {
      id: 'colour',
      kind: 'code',
      mode: 'write',
      title: t('A web colour', 'لون من الويب'),
      body: t('Colours on the web look like `#FF8800`: red, green and blue, one byte each. This page is coloured that way.\n\nMake three `int` variables with hex numbers: red `FF`, green `88`, blue `00`. Print them as normal numbers: `255 136 0`.', 'الألوان في الويب شكلها `#FF8800`: أحمر وأخضر وأزرق، كل واحد byte. والصفحة دي متلونة كده.\n\nاعمل 3 متغيرات `int` بأرقام hex: الأحمر `FF` والأخضر `88` والأزرق `00`. واطبعهم أرقام عادية: `255 136 0`.'),
      start: main`
`,
      solution: main`
int red = 0xFF;
int green = 0x88;
int blue = 0x00;
std::cout << red << " " << green << " " << blue;`,
      hints: [t('Hex numbers start with `0x`: `int red = 0xFF;`', 'أرقام الـ hex بتبدأ بـ `0x`: `int red = 0xFF;`'), t('`std::cout` already prints normal numbers.', '`std::cout` أصلًا بتطبع أرقام عادية.')],
      check: { cases: [{ output: '255 136 0' }], uses: [{ code: ['0xFF', '0xff', '0XFF'], say: t('Write the red as a hex number: `0xFF`.', 'اكتب الأحمر برقم hex: `0xFF`.') }] },
      done: t('The box does not remember how you wrote the number. `0xFF` and `255` are the same switches.', 'الصندوق مش فاكر إنت كتبت الرقم إزاي. `0xFF` و`255` نفس المفاتيح بالظبط.'),
    },
    {
      id: 'same-bits',
      kind: 'predict',
      title: t('One byte, two readings', 'byte واحد وقرايتين'),
      body: t('Both variables hold the same switches: `01000001`. What does this print?', 'المتغيرين فيهم نفس المفاتيح: `01000001`. ده هيطبع إيه؟'),
      code: main`
char letter = 0b01000001;
int number = 0b01000001;
std::cout << letter << " " << number;`,
      options: [
        { screen: '65 65', why: t('A `char` is printed as a character, whatever is inside.', 'الـ `char` بيتطبع كحرف مهما كان اللي جواه.') },
        { screen: 'A 65', why: t('Same bits, different type, different reading. **A type is an agreement about how to read bits.** That is the most important sentence of this lesson.', 'نفس الـ bits، والنوع مختلف، فالقراية اختلفت. **النوع هو اتفاق على طريقة قراية الـ bits.** ودي أهم جملة في الدرس.') },
        { screen: 'A A', why: t('An `int` is always printed as a number.', 'الـ `int` دايمًا بيتطبع رقم.') },
      ],
      answer: 1,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Memory is a street of bytes. Every byte has an address and 8 bits.', 'الذاكرة شارع bytes. كل byte ليه address وفيه 8 bits.'),
        t('`sizeof` says how many bytes a type or variable takes.', '`sizeof` بتقولك النوع أو المتغير بياخد كام byte.'),
        t('`0b1101` is binary, `0xFF` is hex: other ways to write the same number.', '`0b1101` binary و`0xFF` hex: طرق تانية تكتب بيها نفس الرقم.'),
        t('The type decides how the bits are read.', 'النوع هو اللي بيحدد الـ bits تتقري إزاي.'),
      ],
      next: t('Next: a box has a fixed number of switches. What happens when a number does not fit?', 'اللي جاي: الصندوق مفاتيحه عددها محدود. طب لو الرقم ماكفّاش؟'),
    },
  ],
};
