import type { Lesson } from '../types.ts';
import { cpp, main, mainWith, p, program, t } from '../write.ts';

export const numberLimits: Lesson = {
  id: 'c7-limits',
  title: t('When a number does not fit', 'لما الرقم مايكفيش'),
  shortTitle: 'Number limits',
  goal: t('Know how big a number may get, and what goes wrong after that.', 'اعرف الرقم يكبر لحد فين، وإيه اللي بيبوظ بعد كده.'),
  xp: 55,
  steps: [
    {
      id: 'story',
      kind: 'idea',
      title: t('A rocket and a music video', 'صاروخ وأغنية'),
      body: p(
        [
          'In 1996 the Ariane 5 rocket blew up 37 seconds after launch. A speed was copied into a box of 16 bits, and it did not fit.',
          'In 2014 the YouTube counter of "Gangnam Style" was heading for 2,147,483,647 views, the most an `int` can hold. YouTube had to change the type.',
          'Every number type has a fixed number of bits, so every number type has a **biggest value**. Going past it is called **overflow**.',
        ],
        [
          'سنة 1996 صاروخ Ariane 5 انفجر بعد 37 ثانية من الإطلاق. سرعة اتنقلت لصندوق 16 bit، وماكفّتش.',
          'وسنة 2014 عدّاد YouTube بتاع أغنية "Gangnam Style" كان داخل على 2,147,483,647 مشاهدة، أكبر رقم الـ `int` بيشيله. فـ YouTube اضطرت تغيّر النوع.',
          'كل نوع أرقام ليه عدد bits ثابت، يعني كل نوع ليه **أكبر قيمة**. ولو عدّيتها، ده اسمه **overflow**.',
        ],
      ),
    },
    {
      id: 'limits',
      kind: 'watch',
      title: t('Ask the type itself', 'اسأل النوع نفسه'),
      body: t('`std::numeric_limits<int>` from `<limits>` knows the edges of a type.', '`std::numeric_limits<int>` من `<limits>` عارفة حدود النوع.'),
      code: mainWith('limits')`
std::cout << std::numeric_limits<int>::min() << "\n";
std::cout << std::numeric_limits<int>::max() << "\n";
std::cout << std::numeric_limits<unsigned int>::max() << "\n";
std::cout << std::numeric_limits<long long>::max() << "\n";`,
      after: t('32 switches give about 4 billion patterns. An `int` spends half of them on negative numbers, an `unsigned int` spends none.', '32 مفتاح بيدّوك حوالي 4 مليار شكل. الـ `int` بيصرف نصهم على السالب، والـ `unsigned int` مش بيصرف حاجة عليه.'),
    },
    {
      id: 'too-many',
      kind: 'code',
      mode: 'fix',
      title: t('Seconds in a hundred years', 'كام ثانية في 100 سنة'),
      body: t('The answer is 3,153,600,000. Run it first and read what happens. Then fix it by choosing a type that is big enough.', 'الإجابة 3,153,600,000. شغّلها الأول واقرا اللي بيحصل. وبعدين صلّحها بنوع يكفي.'),
      start: main`
int secondsPerYear = 365 * 24 * 60 * 60;
int century = secondsPerYear * 100;
std::cout << century;`,
      solution: main`
long long secondsPerYear = 365 * 24 * 60 * 60;
long long century = secondsPerYear * 100;
std::cout << century;`,
      hints: [t('`long long` goes up to 9 quintillion.', '`long long` بيوصل لـ 9 وقدامها 18 صفر.'), t('Both variables have to change. If `secondsPerYear` stays an `int`, the multiplication itself is still done with ints.', 'المتغيرين لازم يتغيروا. لو `secondsPerYear` فضل `int`، الضرب نفسه هيفضل بيحصل بالـ int.')],
      check: { cases: [{ output: '3153600000' }] },
      done: t('Remember the trap: `long long x = a * b;` does not help when `a` and `b` are both `int`. The sum is worked out in the types **of the values**, before it goes into the box.', 'خد بالك من الفخ: `long long x = a * b;` مش هتنفعك لو `a` و`b` الاتنين `int`. الحساب بيحصل بنوع **القيم نفسها**، قبل ما الناتج يدخل الصندوق.'),
    },
    {
      id: 'ub',
      kind: 'idea',
      title: t('Undefined behaviour', 'يعني إيه undefined behaviour'),
      body: p(
        [
          'What does real C++ do when an `int` overflows? The rules say: **anything**. It is called *undefined behaviour*, UB for short.',
          'Often you get a huge negative number. But the compiler is also allowed to assume that it never happens, and to delete checks that only matter if it did. The program may look fine on your computer and break on another.',
          'Here we stop the program and tell you. Real C++ will not. You will meet UB a few more times in this chapter, always with the same rule: do not go there.',
        ],
        [
          'لما `int` يحصله overflow، ‎C++‎ الحقيقي بيعمل إيه؟ القواعد بتقول: **أي حاجة**. وده اسمه *undefined behaviour*، واختصاره UB.',
          'في الغالب بيطلعلك رقم سالب ضخم. بس الـ compiler كمان من حقه يفترض إن ده عمره ما بيحصل، ويمسح شروط كانت لازمة لو حصل. فالبرنامج يبان سليم عندك ويقع عند غيرك.',
          'هنا إحنا بنوقّف البرنامج ونقولك. ‎C++‎ الحقيقي مش هيقول. والـ UB هيقابلك كذا مرة في الفصل ده، والقاعدة دايمًا واحدة: ماتروحش هناك.',
        ],
      ),
    },
    {
      id: 'wrap',
      kind: 'predict',
      title: t('Unsigned goes round', 'الـ unsigned بيلف'),
      body: t('`unsigned` numbers are different: they are **guaranteed** to go round, like a car\'s kilometre counter. `unsigned char` goes from 0 to 255. What is printed?', 'أرقام الـ `unsigned` غير: **مضمون** إنها بتلف، زي عدّاد الكيلومترات في العربية. و`unsigned char` من 0 لـ 255. هيتطبع إيه؟'),
      code: main`
unsigned char lives = 0;
lives--;
std::cout << static_cast<int>(lives) << " ";
lives += 2;
std::cout << static_cast<int>(lives);`,
      options: [
        { screen: '-1 1', why: t('An unsigned box has no pattern for -1.', 'الصندوق الـ unsigned مافيهوش شكل لـ -1.') },
        { screen: '0 2', why: t('It does not stop at the edge. It goes round to the other end.', 'مابيقفش عند الحرف. بيلف للناحية التانية.') },
        { screen: '255 1', why: t('One step below 0 is 255, and two steps further we pass 0 again and land on 1. In an old game this gave you 255 lives.', 'خطوة تحت الـ 0 يبقى 255، وخطوتين كمان بنعدّي على 0 تاني ونقف على 1. وفي لعبة قديمة دي كانت بتديك 255 روح.') },
      ],
      answer: 2,
    },
    {
      id: 'size-bug',
      kind: 'code',
      mode: 'fix',
      title: t('The most famous unsigned bug', 'أشهر bug في الـ unsigned'),
      body: t('`isLast` should say whether `i` is the last place. For an empty vector the answer must be `false`. But `.size()` is unsigned, so what is `0 - 1`?\n\nFix it. It should print `1 0 0`.', '`isLast` المفروض تقول `i` هو آخر مكان ولا لأ. ومع vector فاضي الإجابة لازم `false`. بس `.size()` نوعه unsigned، يبقى `0 - 1` بكام؟\n\nصلّحها. المفروض تطبع `1 0 0`.'),
      start: program(cpp`bool hasNext(const std::vector<int>& items, int i) {
  return i < items.size() - 1;
}`, cpp`std::vector<int> three = {7, 8, 9};
std::vector<int> none;
std::cout << hasNext(three, 0) << " " << hasNext(three, 2) << " " << hasNext(none, 0);`, 'vector'),
      solution: program(cpp`bool hasNext(const std::vector<int>& items, int i) {
  return i + 1 < items.size();
}`, cpp`std::vector<int> three = {7, 8, 9};
std::vector<int> none;
std::cout << hasNext(three, 0) << " " << hasNext(three, 2) << " " << hasNext(none, 0);`, 'vector'),
      hints: [t('`none.size() - 1` is not -1. It is 18446744073709551615.', '`none.size() - 1` مش -1. دي 18446744073709551615.'), t('Do not subtract from an unsigned number. Add on the other side: `i + 1 < items.size()`.', 'ماتطرحش من رقم unsigned. اجمع في الناحية التانية: `i + 1 < items.size()`.')],
      check: { cases: [{ output: '1 0 0' }], calls: [{ code: 'std::cout << hasNext({}, 5) << hasNext({1, 2}, 0) << hasNext({1, 2}, 1);', prints: '010' }] },
      done: t('Never write `size() - 1` before you know that the list is not empty.', 'ماتكتبش `size() - 1` أبدًا قبل ما تتأكد إن القايمة مش فاضية.'),
    },
    {
      id: 'fixed',
      kind: 'anatomy',
      stacked: true,
      title: t('Types with the size in their name', 'أنواع حجمها في اسمها'),
      body: t('The rules only promise that an `int` has **at least** 16 bits. When the exact size matters, such as in files and networks, use `<cstdint>`.', 'القواعد بتوعدك إن الـ `int` فيه **على الأقل** 16 bit وبس. ولما الحجم بالظبط يفرق، زي الملفات والشبكات، استخدم `<cstdint>`.'),
      parts: [
        { code: 'std::int32_t views;', name: t('32 bits, with minus', '32 bit وفيه سالب'), says: t('About ±2 billion, on every computer.', 'حوالي ±2 مليار، على أي جهاز.') },
        { code: 'std::uint8_t red;', name: t('8 bits, no minus', '8 bits من غير سالب'), says: t('The `u` is for unsigned: 0 to 255. Careful, it is a kind of `char`, so `cout` prints it as a character.', 'الـ `u` يعني unsigned: من 0 لـ 255. وخد بالك، ده في الأصل نوع من `char`، فـ `cout` بتطبعه حرف.') },
        { code: 'std::int64_t bytesOnDisk;', name: t('64 bits', 'فيه 64 bit'), says: t('As big as a `long long`.', 'قد الـ `long long`.') },
        { code: 'std::size_t count;', name: t('For sizes', 'للأعداد'), says: t('What `.size()` and `sizeof` give you. Unsigned.', 'اللي `.size()` و`sizeof` بيرجّعوه. وهو unsigned.') },
      ],
    },
    {
      id: 'safe-add',
      kind: 'code',
      mode: 'write',
      title: t('Check before you add', 'اتأكد قبل ما تجمع'),
      body: t('Write `fits(a, b)`: can the two positive ints be added without overflow? Checking `a + b > max` is too late, because the overflow has already happened. Turn it around with subtraction.', 'اكتب `fits(a, b)`: ينفع نجمع الرقمين الموجبين من غير overflow؟ لو كتبت `a + b > max` يبقى الوقت فات، الـ overflow حصل خلاص. اقلبها لطرح.'),
      start: program(cpp`// Write fits here`, cpp`std::cout << fits(5, 6) << " ";
std::cout << fits(2000000000, 2000000000);`, 'limits'),
      solution: program(cpp`bool fits(int a, int b) {
  return a <= std::numeric_limits<int>::max() - b;
}`, cpp`std::cout << fits(5, 6) << " ";
std::cout << fits(2000000000, 2000000000);`, 'limits'),
      hints: [t('How much room is left after `b`? `max - b`.', 'فاضل مكان قد إيه بعد `b`؟ ‏`max - b`.'), t('`return a <= std::numeric_limits<int>::max() - b;`', '`return a <= std::numeric_limits<int>::max() - b;`')],
      check: { cases: [{ output: '1 0' }], calls: [{ code: 'std::cout << fits(2147483647, 0) << fits(2147483647, 1) << fits(1147483647, 1000000000);', prints: '101' }] },
      done: t('Banks and games really do this. "Is there room?" before "put it in".', 'البنوك والألعاب بيعملوا كده بجد. "فيه مكان؟" قبل "حطها".'),
    },
    {
      id: 'doubles',
      kind: 'predict',
      title: t('Decimals have limits too', 'الكسور كمان ليها حدود'),
      body: t('A `double` has 64 switches for infinitely many numbers. Something has to give. What does this print?', 'الـ `double` معاه 64 مفتاح لأرقام مالهاش آخر. فلازم حاجة تتضحّى بيها. ده هيطبع إيه؟'),
      code: mainWith('cmath')`
double sum = 0.1 + 0.2;
std::cout << (sum == 0.3) << " ";
std::cout << (std::abs(sum - 0.3) < 0.000001);`,
      options: [
        { screen: '1 1', why: t('0.1 has no exact pattern in binary, just as 1/3 has no end in decimal.', '0.1 مالهاش شكل مظبوط في الـ binary، زي ما 1/3 مابتخلصش في العشري.') },
        { screen: '0 1', why: t('The sum is 0.30000000000000004. So never compare doubles with `==`. Ask whether they are close enough.', 'المجموع 0.30000000000000004. فماتقارنش doubles بـ `==` أبدًا. اسأل: قريبين كفاية؟') },
        { screen: '0 0', why: t('The difference is far smaller than a millionth.', 'الفرق أصغر من واحد على مليون بكتير.') },
      ],
      answer: 1,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('An `int` ends at about 2 billion. Use `long long` for more.', 'الـ `int` آخره حوالي 2 مليار. ولأكتر من كده `long long`.'),
        t('Overflow of an `int` is undefined behaviour. Check before, not after.', 'الـ overflow في `int` يبقى undefined behaviour. اتأكد قبل مش بعد.'),
        t('Unsigned numbers go round: 0 minus 1 is the biggest one.', 'الـ unsigned بيلف: 0 ناقص 1 يبقى أكبر رقم.'),
        t('Compare doubles with "close enough", never with `==`.', 'قارن الـ doubles بـ "قريبين كفاية"، مش بـ `==`.'),
      ],
      next: t('Next: where do these boxes live, and who cleans them up?', 'اللي جاي: الصناديق دي عايشة فين؟ ومين بينضف وراها؟'),
    },
  ],
};
