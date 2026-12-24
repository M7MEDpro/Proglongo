import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

const main = mainWith('random');
const ROLL = cpp`int roll(std::mt19937& gen) {
  std::uniform_int_distribution<int> die(1, 6);
  return die(gen);
}`;

export const randomNumbers: Lesson = {
  id: 'c6-random',
  title: t('Random numbers', 'الأرقام العشوائية'),
  shortTitle: 'Random numbers',
  goal: t('Roll dice, shuffle cards and pick a winner, and know why it works.', 'ارمي زهر وفنّط كوتشينة واختار كسبان، وافهم ده بيحصل إزاي.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A computer cannot roll dice', 'الكمبيوتر مابيعرفش يرمي زهر'),
      body: p(
        [
          'A computer does exactly what it is told. So how can it surprise you?',
          'It cheats. A **generator** is a machine that calculates the next number from the last one, with a formula so wild that the result **looks** random.',
          'The machine needs a number to start with: the **seed**. The same seed always gives the same numbers. That sounds like a weakness, but it is very useful: in Minecraft you give a friend your seed, and they get your world.',
        ],
        [
          'الكمبيوتر بينفذ اللي بيتقاله بالحرف. أمال إزاي ممكن يفاجئك؟',
          'بيغش. الـ **generator** مكنة بتحسب الرقم اللي بعده من الرقم اللي قبله، بمعادلة مجنونة لدرجة إن الناتج **شكله** عشوائي.',
          'والمكنة محتاجة رقم تبدأ منه: الـ **seed** (البذرة). ونفس الـ seed بيديك دايمًا نفس الأرقام. شكلها نقطة ضعف، بس دي مفيدة جدًا: في Minecraft بتدي صاحبك الـ seed بتاعك، فيطلعله نفس العالم.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Three throws', '3 رميات'),
      body: t('Two things work together: `gen` makes wild numbers, and `die` squeezes them into 1 to 6.', 'حاجتين بيشتغلوا مع بعض: `gen` بيطلّع أرقام مجنونة، و`die` بيحوّلها لرقم من 1 لـ 6.'),
      code: main`
std::mt19937 gen(42);
std::uniform_int_distribution<int> die(1, 6);
for (int i = 0; i < 3; i++) {
  std::cout << die(gen) << "\n";
}`,
      after: t('Run it again. The same three numbers, because the seed is always 42.', 'شغّلها تاني. نفس الـ 3 أرقام، لأن الـ seed دايمًا 42.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('Long names, simple jobs', 'أسماء طويلة وشغل بسيط'),
      body: t('You do not have to know these by heart. You have to recognise them.', 'مش لازم تحفظهم. بس لازم تعرفهم لما تشوفهم.'),
      parts: [
        { code: '#include <random>', name: t('The library', 'المكتبة'), says: t('Everything random lives here.', 'كل حاجة عشوائية عايشة هنا.') },
        { code: 'std::mt19937 gen(42);', name: t('The generator', 'المولّد'), says: t('"mt" stands for Mersenne Twister, the name of the formula. 42 is the seed.', '"mt" اختصار Mersenne Twister، اسم المعادلة. و42 هو الـ seed.') },
        { code: 'std::uniform_int_distribution<int> die(1, 6);', name: t('The distribution', 'التوزيع'), says: t('Whole numbers from 1 **to and including** 6. "Uniform" means that all are equally likely.', 'أرقام صحيحة من 1 لـ 6، **والـ 6 داخلة**. و"uniform" يعني كلهم ليهم نفس الفرصة.') },
        { code: 'die(gen)', name: t('One throw', 'رمية واحدة'), says: t('Give the generator to the distribution, get a number back. Every call gives the next one.', 'ادي الـ generator للـ distribution وخد رقم. وكل نداء بيجيب اللي بعده.') },
      ],
    },
    {
      id: 'twins',
      kind: 'predict',
      title: t('Twin machines', 'مكنتين توأم'),
      body: t('Two generators with the same seed. Are their first two numbers equal?', '2 generators بنفس الـ seed. أول رقمين منهم زي بعض؟'),
      code: main`
std::mt19937 a(2024);
std::mt19937 b(2024);
std::cout << (a() == b());
std::cout << (a() == b());`,
      options: [
        { screen: '00', why: t('They are not random like the weather. They follow a formula from the same starting point.', 'هما مش عشوائيين زي الجو. هما ماشيين بمعادلة ومن نفس نقطة البداية.') },
        { screen: '10', why: t('Equal once and equal forever, as long as both are asked equally often.', 'لو اتساووا مرة هيفضلوا كده، طول ما بنسألهم نفس عدد المرات.') },
        { screen: '11', why: t('Same seed, same numbers, for as long as you like. Great for tests and for repeating a bug.', 'نفس الـ seed يبقى نفس الأرقام، قد ما تحب. ممتازة للاختبارات ولتكرار bug.') },
      ],
      answer: 2,
    },
    {
      id: 'roll',
      kind: 'code',
      mode: 'write',
      title: t('A function that rolls', 'دالة بترمي'),
      body: t('Write `roll(gen)`: it gets the generator and returns a number from 1 to 6. The generator has to move on with every call, so take it with `&`.\n\nWith seed 42 the screen shows `3 5 6 2 5 `.', 'اكتب `roll(gen)`: بتاخد الـ generator وترجّع رقم من 1 لـ 6. ولازم الـ generator يتقدم مع كل نداء، فخده بـ `&`.\n\nمع seed بـ 42 الشاشة هتطلع `3 5 6 2 5 `.'),
      start: program(cpp`// Write roll here`, cpp`std::mt19937 gen(42);
for (int i = 0; i < 5; i++) {
  std::cout << roll(gen) << " ";
}`, 'random'),
      solution: program(ROLL, cpp`std::mt19937 gen(42);
for (int i = 0; i < 5; i++) {
  std::cout << roll(gen) << " ";
}`, 'random'),
      hints: [t('`int roll(std::mt19937& gen)`', '`int roll(std::mt19937& gen)`'), t('Inside: make the distribution `die(1, 6)` and `return die(gen);`', 'جواها: اعمل التوزيع `die(1, 6)` وبعدها `return die(gen);`')],
      check: {
        cases: [{ output: '3 5 6 2 5' }],
        calls: [{ code: 'std::mt19937 gen(7);\n  for (int i = 0; i < 6; i++) {\n    std::cout << roll(gen);\n  }', prints: '125236' }],
      },
      done: t('Different compilers may turn the same seed into different throws, because each writes the distribution its own way. On one computer it always repeats.', 'compiler تاني ممكن يطلّع رميات مختلفة من نفس الـ seed، لأن كل واحد كاتب الـ distribution بطريقته. بس على نفس الجهاز دايمًا بتتكرر.'),
    },
    {
      id: 'stuck',
      kind: 'code',
      mode: 'fix',
      title: t('Always the same number', 'دايمًا نفس الرقم'),
      body: t('Somebody plays with a broken die: `3 3 3 3 `. Where is the generator born? It should print `3 5 6 2 `.', 'حد بيلعب بزهر مضروب: `3 3 3 3 `. الـ generator بيتولد فين؟ المفروض يطبع `3 5 6 2 `.'),
      start: main`
for (int i = 0; i < 4; i++) {
  std::mt19937 gen(42);
  std::uniform_int_distribution<int> die(1, 6);
  std::cout << die(gen) << " ";
}`,
      solution: main`
std::mt19937 gen(42);
std::uniform_int_distribution<int> die(1, 6);
for (int i = 0; i < 4; i++) {
  std::cout << die(gen) << " ";
}`,
      hints: [t('A new machine with seed 42 in every round always starts from the beginning.', 'مكنة جديدة بـ seed بـ 42 كل لفة، يعني دايمًا بتبدأ من الأول.'), t('Create it once, before the loop.', 'اعملها مرة واحدة، قبل الـ loop.')],
      check: { cases: [{ output: '3 5 6 2' }] },
      done: t('**One** generator for the whole program, created once. The same bug appears when a function takes it without `&`: every call rolls with a copy.', 'generator **واحد** للبرنامج كله، ويتعمل مرة. ونفس الـ bug بتظهر لو الدالة بتاخده من غير `&`: كل نداء بيرمي بنسخة.'),
    },
    {
      id: 'surprise',
      kind: 'code',
      mode: 'play',
      title: t('A real surprise', 'مفاجأة بجد'),
      body: t('For a game you want different numbers every time. `std::random_device` asks the operating system for real randomness, and we use it **as the seed**.\n\nRun it a few times. Then change it to a die with 20 sides, or let it roll twice.', 'في لعبة إنت عايز أرقام مختلفة كل مرة. `std::random_device` بتطلب من نظام التشغيل عشوائية بجد، وإحنا بنستخدمها **كـ seed**.\n\nشغّلها كذا مرة. وبعدها خليها زهر بـ 20 وش، أو خليها ترمي مرتين.'),
      start: main`
std::random_device rd;
std::mt19937 gen(rd());
std::uniform_int_distribution<int> die(1, 6);
std::cout << "You rolled a die\n";`,
      solution: main`
std::random_device rd;
std::mt19937 gen(rd());
std::uniform_int_distribution<int> die(1, 20);
int number = die(gen);
std::cout << "In range: " << (number >= 1 && number <= 20);`,
      hints: [t('Print the throw: `std::cout << die(gen);`', 'اطبع الرمية: `std::cout << die(gen);`')],
      check: { differentFrom: 'You rolled a die' },
      done: t('While you hunt a bug, use a fixed seed. For players, use `random_device`.', 'وإنت بتدوّر على bug استخدم seed ثابت. وللاعبين استخدم `random_device`.'),
    },
    {
      id: 'pick',
      kind: 'code',
      mode: 'fix',
      title: t('And the winner is...', 'والكسبان هو...'),
      body: t('`pick` should return a random name from the list. But sometimes the program crashes. Which numbers can the distribution give, and which places does the list have?', '`pick` المفروض ترجّع اسم عشوائي من القايمة. بس ساعات البرنامج بيقع. التوزيع ممكن يطلّع أنهي أرقام؟ والقايمة فيها أنهي أماكن؟'),
      start: program(cpp`std::string pick(const std::vector<std::string>& names, std::mt19937& gen) {
  std::uniform_int_distribution<int> place(1, names.size());
  return names.at(place(gen));
}`, cpp`std::vector<std::string> names = {"Nour", "Omar", "Mona"};
std::mt19937 gen(1);
for (int i = 0; i < 4; i++) {
  std::cout << pick(names, gen) << " ";
}`, 'random', 'string', 'vector'),
      solution: program(cpp`std::string pick(const std::vector<std::string>& names, std::mt19937& gen) {
  std::uniform_int_distribution<int> place(0, names.size() - 1);
  return names.at(place(gen));
}`, cpp`std::vector<std::string> names = {"Nour", "Omar", "Mona"};
std::mt19937 gen(1);
for (int i = 0; i < 4; i++) {
  std::cout << pick(names, gen) << " ";
}`, 'random', 'string', 'vector'),
      hints: [t('Places start at 0 and end at size minus 1.', 'الأماكن بتبدأ من 0 وتخلص عند العدد ناقص 1.')],
      check: {
        cases: [{ output: 'Omar Mona Mona Mona' }],
        calls: [{ code: 'std::mt19937 gen(4);\n  std::vector<std::string> one = {"only"};\n  std::cout << pick(one, gen) << pick({"a", "b", "c"}, gen);', prints: 'onlyc' }],
      },
      done: t('Both ends of the distribution are included, so the last place is `size() - 1`.', 'طرفين التوزيع الاتنين داخلين، فآخر مكان هو `size() - 1`.'),
    },
    {
      id: 'shuffle',
      kind: 'code',
      mode: 'write',
      title: t('Shuffle the cards', 'فنّط الكوتشينة'),
      body: t('`std::shuffle` from `<algorithm>` mixes a list. It takes the start, the end and the generator, like `std::sort` with one more thing.\n\nShuffle `cards` with `gen`, then print all of them. With this seed: `Jack Ace King Queen `.', '`std::shuffle` من `<algorithm>` بتلخبط القايمة. بتاخد البداية والنهاية والـ generator، يعني زي `std::sort` وعليها حاجة.\n\nفنّط `cards` بـ `gen` واطبعهم كلهم. مع الـ seed ده: `Jack Ace King Queen `.'),
      start: mainWith('algorithm', 'random', 'string', 'vector')`
std::vector<std::string> cards = {"Ace", "King", "Queen", "Jack"};
std::mt19937 gen(5);
`,
      solution: mainWith('algorithm', 'random', 'string', 'vector')`
std::vector<std::string> cards = {"Ace", "King", "Queen", "Jack"};
std::mt19937 gen(5);
std::shuffle(cards.begin(), cards.end(), gen);
for (const std::string& card : cards) {
  std::cout << card << " ";
}`,
      hints: [t('`std::shuffle(cards.begin(), cards.end(), gen);`', '`std::shuffle(cards.begin(), cards.end(), gen);`')],
      check: { cases: [{ output: 'Jack Ace King Queen' }], uses: [{ code: 'std::shuffle', say: t('Let `std::shuffle` do the mixing.', 'سيب `std::shuffle` هي اللي تفنّط.') }] },
      done: t('Shuffle and take from the front: that is how you deal cards **without** getting the same one twice.', 'فنّط وخد من الأول: كده بتوزّع كوتشينة **من غير** ما نفس الكارت يطلع مرتين.'),
    },
    {
      id: 'old',
      kind: 'idea',
      title: t('rand() in old code', 'rand() في الكود القديم'),
      body: p(
        [
          'In older code and in school books you will find `srand(time(0));` and `rand() % 6 + 1`.',
          'It works, but it is worse: `rand` is often weak, and `%` makes some numbers a little more likely than others. Read it when you meet it. Write the `<random>` version.',
          'One warning: `mt19937` is for games and experiments, never for **passwords** or secret codes. Somebody who sees enough of its numbers can work out the next ones.',
        ],
        [
          'في الكود القديم وكتب المدرسة هتلاقي `srand(time(0));` و`rand() % 6 + 1`.',
          'بتشتغل، بس أوحش: `rand` كتير بتبقى ضعيفة، و`%` بتخلي أرقام تطلع أكتر من غيرها شوية. لو قابلتها اقراها، بس إنت اكتب بـ `<random>`.',
          'وتحذير: `mt19937` للألعاب والتجارب، وعمره ما يبقى **للباسوردات** أو الأكواد السرية. اللي يشوف منه أرقام كفاية يقدر يحسب اللي جاي.',
        ],
      ),
    },
    {
      id: 'race',
      kind: 'code',
      mode: 'write',
      title: t('First to 20', 'أول واحد يوصل 20'),
      body: t('Write `throwsUntil(goal, gen)`: roll the die and add up, until the sum is `goal` or more. Return **how many throws** it took. `roll` is ready.\n\nWith seed 42 the throws are 3, 5, 6, 2, 5, so for 20 the answer is 5.', 'اكتب `throwsUntil(goal, gen)`: ارمي الزهر واجمع، لحد ما المجموع يبقى `goal` أو أكتر. ورجّع **عدد الرميات**. ‏`roll` جاهزة.\n\nمع seed بـ 42 الرميات 3 و5 و6 و2 و5، فمع 20 الإجابة 5.'),
      start: program(`${ROLL}\n\n// Write throwsUntil here`, cpp`std::mt19937 gen(42);
std::cout << throwsUntil(20, gen);`, 'random'),
      solution: program(`${ROLL}\n\n${cpp`int throwsUntil(int goal, std::mt19937& gen) {
  int sum = 0;
  int count = 0;
  while (sum < goal) {
    sum += roll(gen);
    count++;
  }
  return count;
}`}`, cpp`std::mt19937 gen(42);
std::cout << throwsUntil(20, gen);`, 'random'),
      hints: [t('Two counters: the sum and the number of throws.', 'عدّادين: المجموع وعدد الرميات.'), t('`while (sum < goal)`, because you do not know how many rounds it takes.', '`while (sum < goal)`، لأنك مش عارف هتاخد كام لفة.')],
      check: {
        cases: [{ output: '5' }],
        calls: [{ code: 'std::mt19937 gen(42);\n  std::cout << throwsUntil(3, gen) << throwsUntil(12, gen) << throwsUntil(0, gen);', prints: '130' }],
      },
      done: t('Run something like this a million times and you have a **simulation**. That is how people estimate weather, traffic and risk.', 'كرر حاجة زي دي مليون مرة وهيبقى عندك **simulation**. كده الناس بتقدّر الجو والزحمة والمخاطر.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('One `std::mt19937` for the program, passed with `&`.', '`std::mt19937` واحد للبرنامج، وبيتبعت بـ `&`.'),
        t('A distribution chooses the range, both ends included.', 'الـ distribution بيحدد من كام لكام، والطرفين داخلين.'),
        t('Same seed, same numbers. `std::random_device` for a surprise.', 'نفس الـ seed يبقى نفس الأرقام. و`std::random_device` للمفاجأة.'),
        t('`std::shuffle` mixes a list.', '`std::shuffle` بتلخبط القايمة.'),
      ],
      next: t('Next: catch bugs red-handed.', 'اللي جاي: نمسك الـ bugs متلبسة.'),
    },
  ],
};
