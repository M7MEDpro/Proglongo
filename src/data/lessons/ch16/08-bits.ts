import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const bitsLesson: Lesson = {
  id: 'c16-bits',
  title: t('A panel full of switches', 'لوحة مفاتيح نور'),
  shortTitle: 'Bit tricks',
  goal: t('Switch, ask and pack single bits.', 'افتح واقفل واسأل وعبّي bits لوحدها.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Eight lights, one box', 'تمن لمض في صندوق واحد'),
      body: p(
        [
          'In chapter 7 you saw that a number is a row of switches. Now you put your finger on them.',
          'A `bool` takes a whole byte for one yes or no. In the same byte there is room for **eight**. Games, file permissions, network packets and drivers use that everywhere.',
          'There are six tools: `&` (both on), `|` (at least one on), `^` (exactly one on), `~` (turn all around), `<<` and `>>` (move).\n\nCareful: `&&` and `||` are about whole conditions, `&` and `|` about each switch.',
        ],
        [
          'في فصل 7 شفت إن الرقم صف مفاتيح. دلوقتي هتحط إيدك عليهم.',
          'الـ `bool` بياخد byte كامل عشان آه أو لأ واحدة. ونفس الـ byte يكفي **تمنية**. الألعاب وصلاحيات الملفات وباكتات الشبكة والـ drivers بيستخدموا ده في كل حتة.',
          'فيه ست أدوات: `&` (الاتنين مفتوحين)، `|` (واحد على الأقل)، `^` (واحد بالظبط)، `~` (اعكس كله)، `<<` و`>>` (حرّك).\n\nخد بالك: `&&` و`||` لشروط كاملة، و`&` و`|` لكل مفتاح لوحده.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Switch by switch', 'مفتاح مفتاح'),
      body: t('`std::bitset<4>` prints the four lowest switches.', '`std::bitset<4>` بتطبع أول أربع مفاتيح.'),
      code: program('', cpp`unsigned a = 0b1100;
unsigned b = 0b1010;

std::cout << "a & b  " << std::bitset<4>(a & b) << "\n";
std::cout << "a | b  " << std::bitset<4>(a | b) << "\n";
std::cout << "a ^ b  " << std::bitset<4>(a ^ b) << "\n";
std::cout << "~a     " << std::bitset<4>(~a) << "\n";
std::cout << "1 << 2 " << std::bitset<4>(1u << 2) << "\n";
std::cout << "a >> 2 " << std::bitset<4>(a >> 2);`, 'bitset'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('The four moves', 'الحركات الأربعة'),
      body: t('`1u << n` is a **mask**: only switch number `n` is on. With it you do everything. Counting starts at 0, from the right.', '`1u << n` دي **mask**: مفتاح رقم `n` بس مفتوح. وبيها بتعمل كل حاجة. والعد من 0، من اليمين.'),
      parts: [
        { code: 'x |= 1u << n;', name: t('On', 'افتح'), says: t('Switches it on, leaves all others alone.', 'بتفتحه وتسيب الباقي في حاله.') },
        { code: 'x &= ~(1u << n);', name: t('Off', 'اقفل'), says: t('`~` turns the mask around: all on except this one. `&` then keeps the others.', '`~` بتعكس الـ mask: كله مفتوح إلا ده. و`&` بتسيب الباقي زي ما هو.') },
        { code: 'x ^= 1u << n;', name: t('Flip', 'اعكس'), says: t('On becomes off, off becomes on.', 'المفتوح يتقفل، والمقفول يتفتح.') },
        { code: '(x >> n) & 1', name: t('Ask', 'اسأل'), says: t('Pushes it to the very right and looks only at that one: 1 or 0.', 'بتزقه لآخر اليمين وتبص عليه هو بس: 1 أو 0.') },
      ],
    },
    {
      id: 'trap',
      kind: 'predict',
      title: t('A missing pair of brackets', 'قوسين ناقصين'),
      body: t('Is the lowest switch of 6 off? 6 is `110`.', 'أول مفتاح في 6 مقفول؟ ‏6 هي `110`.'),
      code: program('', cpp`int x = 6;
std::cout << (x & 1 == 0) << ((x & 1) == 0);`),
      options: [
        { screen: '01', why: t('`==` comes **before** `&`! The first one calculates `x & (1 == 0)`, so `6 & 0`. Always put brackets around `&`, `|` and `^`. With `-Wall` the compiler warns you.', '`==` بتيجي **قبل** `&`! الأولى بتحسب `x & (1 == 0)`، يعني `6 & 0`. دايمًا حط أقواس حوالين `&` و`|` و`^`. ومع `-Wall` الـ compiler بينبهك.') },
        { screen: '11', why: t('You would think so. But the first one has no brackets.', 'ده اللي تتوقعه. بس الأولى من غير أقواس.') },
        { screen: '10', why: t('It is the other way around.', 'العكس.') },
      ],
      answer: 0,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('The lights in the house', 'لمض البيت'),
      body: t('Write the four functions with bit operations. Expected: `1 0 1010`.', 'اكتب الأربع دوال بعمليات الـ bits. المتوقع: `1 0 1010`.'),
      start: program(cpp`unsigned turnOn(unsigned lights, int n) { return lights; }
unsigned turnOff(unsigned lights, int n) { return lights; }
unsigned flip(unsigned lights, int n) { return lights; }
bool isOn(unsigned lights, int n) { return false; }`, cpp`unsigned house = 0;
house = turnOn(house, 1);
house = turnOn(house, 2);
house = turnOff(house, 2);
house = flip(house, 3);
std::cout << isOn(house, 1) << " " << isOn(house, 2) << " " << std::bitset<4>(house);`, 'bitset'),
      solution: program(cpp`unsigned turnOn(unsigned lights, int n) { return lights | (1u << n); }
unsigned turnOff(unsigned lights, int n) { return lights & ~(1u << n); }
unsigned flip(unsigned lights, int n) { return lights ^ (1u << n); }
bool isOn(unsigned lights, int n) { return (lights >> n) & 1; }`, cpp`unsigned house = 0;
house = turnOn(house, 1);
house = turnOn(house, 2);
house = turnOff(house, 2);
house = flip(house, 3);
std::cout << isOn(house, 1) << " " << isOn(house, 2) << " " << std::bitset<4>(house);`, 'bitset'),
      hints: [t('On: `lights | (1u << n)`. The others are in the previous step.', 'افتح: `lights | (1u << n)`. والباقي في الخطوة اللي فاتت.')],
      check: { cases: [{ output: '1 0 1010' }], calls: [{ code: 'std::cout << turnOn(5, 0) << turnOn(0, 31) << turnOff(5, 1) << turnOff(7, 0) << flip(1, 0) << isOn(8, 3) << isOn(8, 2);', prints: '5214748364856010' }] },
      done: t('`1u` instead of `1`: with switch 31 a signed `int` would run into its sign.', '`1u` بدل `1`: مع مفتاح 31 الـ `int` العادي كان هيدخل في الإشارة بتاعته.'),
    },
    {
      id: 'flags',
      kind: 'watch',
      title: t('Flags with names', 'أعلام بأسامي'),
      body: t('You have surely seen `openmode` in files: `std::ios::out | std::ios::app`. That is exactly this.', 'أكيد شفت ده في الملفات: `std::ios::out | std::ios::app`. هو ده بالظبط.'),
      code: program(cpp`constexpr unsigned read = 1u << 0;
constexpr unsigned write = 1u << 1;
constexpr unsigned share = 1u << 2;`, cpp`unsigned mona = read | write;
unsigned guest = read;

std::cout << "mona may write: " << ((mona & write) != 0) << "\n";
std::cout << "guest may write: " << ((guest & write) != 0) << "\n";
std::cout << "mona has both: " << ((mona & (read | write)) == (read | write));`),
      after: t('One number for a whole list of yes and no: easy to store, send and compare.', 'رقم واحد لقايمة كاملة من آه ولأ: سهل يتخزن ويتبعت ويتقارن.'),
    },
    {
      id: 'color',
      kind: 'code',
      mode: 'write',
      title: t('Pack a color', 'عبّي لون'),
      body: t('A pixel is one 32-bit number: red in bits 16 to 23, green in 8 to 15, blue in 0 to 7. Write `pack(r, g, b)`, and `green(color)`, which takes the green out again. Expected: `ff8000 128`.', 'البكسل رقم واحد 32 bit: الأحمر في bits ‏16 لـ 23، والأخضر 8 لـ 15، والأزرق 0 لـ 7. اكتب `pack(r, g, b)`، و`green(color)` بتطلّع الأخضر تاني. المتوقع: `ff8000 128`.'),
      start: program(cpp`std::uint32_t pack(unsigned r, unsigned g, unsigned b) {
  return 0;
}

unsigned green(std::uint32_t color) {
  return 0;
}`, cpp`std::uint32_t orange = pack(255, 128, 0);
std::cout << std::hex << orange << std::dec << " " << green(orange);`, 'cstdint'),
      solution: program(cpp`std::uint32_t pack(unsigned r, unsigned g, unsigned b) {
  return (r << 16) | (g << 8) | b;
}

unsigned green(std::uint32_t color) {
  return (color >> 8) & 0xFF;
}`, cpp`std::uint32_t orange = pack(255, 128, 0);
std::cout << std::hex << orange << std::dec << " " << green(orange);`, 'cstdint'),
      hints: [t('Move each one to its place and put them together with `|`.', 'حرّك كل واحد لمكانه واجمعهم بـ `|`.'), t('`0xFF` are eight switches that are on: `& 0xFF` keeps only the lowest byte.', '`0xFF` تمن مفاتيح مفتوحين: ‏`& 0xFF` بتسيب آخر byte بس.')],
      check: { cases: [{ output: 'ff8000 128' }], calls: [{ code: 'std::cout << pack(0, 0, 7) << " " << pack(1, 0, 0) << " " << green(pack(9, 77, 200)) << green(0xFFFFFFu);', prints: '7 65536 77255' }] },
      done: t('Every picture on your screen consists of millions of these numbers.', 'أي صورة على شاشتك عبارة عن ملايين الأرقام دي.'),
    },
    {
      id: 'tricks',
      kind: 'watch',
      title: t('Four famous tricks', 'أربع حيل مشهورة'),
      body: t('They come up in interviews and competitions. For the last two there are ready-made functions in `<bit>`.', 'دول بييجوا في الـ interviews والمسابقات. وآخر اتنين ليهم دوال جاهزة في `<bit>`.'),
      code: program('', cpp`int n = 7;
std::cout << (n & 1 ? "odd" : "even") << "\n";
std::cout << (1 << 10) << "\n";

int alone = 0;
for (int x : {4, 9, 4, 2, 9}) alone ^= x;
std::cout << alone << " has no twin\n";

unsigned x = 64;
std::cout << ((x & (x - 1)) == 0) << std::has_single_bit(x) << "\n";
std::cout << std::popcount(0b1011u) << " switches on";`, 'bit'),
      after: t('Every number `^` itself is 0, so all twins cancel each other out. And a power of two has exactly one switch on: `x & (x - 1)` switches off the lowest one, and nothing is left.', 'أي رقم `^` نفسه بيبقى 0، فكل توأم بيلغي بعضه. وأي قوة لـ 2 فيها مفتاح واحد بس مفتوح: `x & (x - 1)` بتقفل أول مفتاح مفتوح، فمايفضلش حاجة.'),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('All possible bags', 'كل الشنط الممكنة'),
      body: t('With 3 things there are 8 possible bags: every number from 0 to 7 is one, switch `i` says whether thing `i` is inside. Write `waysToReach(weights, target)`: in how many bags do the weights add up to exactly `target`? Expected: `2` (5+3 and 6+2).', 'مع 3 حاجات فيه 8 شنط ممكنة: كل رقم من 0 لـ 7 شنطة، ومفتاح `i` بيقول الحاجة `i` جواها ولا لأ. اكتب `waysToReach(weights, target)`: في كام شنطة مجموع الأوزان بالظبط `target`؟ المتوقع: `2` (‏5+3 و6+2).'),
      start: program('', 'std::cout << waysToReach({5, 3, 6, 2}, 8);', 'vector'),
      solution: program(cpp`int waysToReach(const std::vector<int>& weights, int target) {
  int ways = 0;
  int n = weights.size();
  for (unsigned bag = 0; bag < (1u << n); bag++) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
      if ((bag >> i) & 1) sum += weights[i];
    }
    if (sum == target) ways++;
  }
  return ways;
}`, 'std::cout << waysToReach({5, 3, 6, 2}, 8);', 'vector'),
      hints: [t('Outer loop: `for (unsigned bag = 0; bag < (1u << n); bag++)`', 'الـ loop اللي بره: `for (unsigned bag = 0; bag < (1u << n); bag++)`'), t('Inner loop over all `i`: `if ((bag >> i) & 1) sum += weights[i];`', 'والـ loop اللي جوه على كل `i`: `if ((bag >> i) & 1) sum += weights[i];`')],
      check: { cases: [{ output: '2' }], calls: [{ code: 'std::cout << waysToReach({}, 0) << waysToReach({1, 1, 1}, 2) << waysToReach({4}, 5) << waysToReach({1, 2, 3, 4, 5}, 5);', prints: '1303' }] },
      done: t('Without recursion, without backtracking: you simply count. That works well up to about 20 things.', 'من غير recursion ومن غير backtracking: بتعد وبس. وده ماشي كويس لحد حوالي 20 حاجة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('On `|`, off `& ~`, flip `^`, ask `>> n & 1`.', 'افتح `|`، اقفل `& ~`، اعكس `^`، اسأل `>> n & 1`.'),
        t('Always brackets, always `unsigned`.', 'دايمًا أقواس، ودايمًا `unsigned`.'),
        t('Flags and packed values: many small things in one number.', 'أعلام وقيم متعبية: حاجات صغيرة كتير في رقم واحد.'),
        t('Every number from 0 to 2ⁿ − 1 is a selection from n things.', 'كل رقم من 0 لـ 2ⁿ − 1 هو اختيار من n حاجات.'),
      ],
      next: t('Next: tools that catch the bugs you cannot see.', 'اللي جاي: أدوات بتمسك الـ bugs اللي مش شايفها.'),
    },
  ],
};
