import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const TIMER = cpp`double milliseconds(auto work) {
  auto start = std::chrono::steady_clock::now();
  work();
  std::chrono::duration<double, std::milli> time = std::chrono::steady_clock::now() - start;
  return time.count();
}`;

export const measureLesson: Lesson = {
  id: 'c16-measure',
  title: t('The stopwatch beats the gut feeling', 'الساعة أصدق من الإحساس'),
  shortTitle: 'Measuring speed',
  goal: t('Find out what is really slow before you change anything.', 'اعرف إيه البطيء بجد قبل ما تغيّر أي حاجة.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Where does the time go?', 'الوقت بيروح فين؟'),
      body: p(
        [
          'You are always late in the morning. So you buy faster shoes. But you spend 40 minutes in the bathroom and 3 minutes walking.',
          'Programmers do that all the time: they polish a line that takes 1% of the time. Even twice as fast, nobody notices. **Usually a few lines take almost all the time**, and they are almost never the ones you suspect.',
          'So always in this order:\n1. Is it right?\n2. Is it really too slow?\n3. **Measure** where\n4. Change one thing\n5. Measure again',
        ],
        [
          'كل يوم الصبح بتتأخر. فاشتريت كوتشي أسرع. بس إنت بتقعد 40 دقيقة في الحمام وبتمشي 3 دقايق.',
          'المبرمجين بيعملوا كده طول الوقت: يلمّعوا سطر واخد 1% من الوقت. ولو بقى أسرع مرتين محدش هياخد باله. **في العادة كام سطر بياخدوا الوقت كله تقريبًا**، وعمرهم تقريبًا ما بيكونوا اللي إنت شاكك فيهم.',
          'فدايمًا بالترتيب ده:\n1. صح؟\n2. بطيء بجد؟\n3. **قيس** فين\n4. غيّر حاجة واحدة\n5. قيس تاني',
        ],
      ),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('A stopwatch in four lines', 'ساعة في أربع سطور'),
      body: t('You know the parts from the lesson on `chrono`.', 'الحتت دي تعرفها من درس `chrono`.'),
      parts: [
        { code: 'auto start = std::chrono::steady_clock::now();', name: t('Start', 'ابدأ'), says: t('`steady_clock` only runs forward. `system_clock` may be put back while you are measuring.', '`steady_clock` بتمشي لقدام بس. ‏`system_clock` ممكن حد يرجّعها وإنت بتقيس.') },
        { code: 'work();', name: t('The work', 'الشغل'), says: t('Only what you want to measure. Printing takes a lot of time, so leave it outside.', 'اللي عايز تقيسه بس. الطباعة بتاخد وقت كتير، فسيبها بره.') },
        { code: 'std::chrono::duration<double, std::milli> time = std::chrono::steady_clock::now() - start;', name: t('Stop', 'وقّف'), says: t('The difference, as milliseconds with decimals.', 'الفرق، بالمللي ثانية وبكسور.') },
        { code: 'return time.count();', name: t('The number', 'الرقم'), says: t('As a plain `double`.', 'كـ `double` عادي.') },
      ],
    },
    {
      id: 'count',
      kind: 'watch',
      title: t('Counting steps', 'عد الخطوات'),
      body: t('The practice box is not a real processor, so milliseconds mean nothing here. But you can count how often something happens, and that is often even more useful.', 'صندوق التدريب مش معالج بجد، فالمللي ثانية هنا مالهاش معنى. بس تقدر تعد الحاجة بتحصل كام مرة، وده ساعات مفيد أكتر كمان.'),
      code: program('', cpp`std::vector<int> v{5, 3, 8, 1, 9, 2, 7, 4};
int compares = 0;
std::sort(v.begin(), v.end(), [&](int a, int b) {
  compares++;
  return a < b;
});
std::cout << (compares < 64 ? "fewer than 64 comparisons" : "64 or more");`, 'algorithm', 'vector'),
      after: t('Comparing everything with everything would be 8 × 8 = 64. Sorting needs fewer, and with a thousand items the difference is enormous.', 'لو قارنت كله بكله يبقوا 8 × 8 = 64. الترتيب محتاج أقل، ومع ألف عنصر الفرق رهيب.'),
    },
    {
      id: 'real',
      kind: 'terminal',
      title: t('A real race', 'سباق بجد'),
      body: t('5000 times: "is this number in there?" Once in a `vector` with 20000 numbers, once in an `unordered_set`.', '5000 مرة: "الرقم ده موجود؟" مرة في `vector` فيها 20000 رقم، ومرة في `unordered_set`.'),
      files: { 'main.cpp': `#include <algorithm>\n#include <chrono>\n#include <iostream>\n#include <unordered_set>\n#include <vector>\n\n${TIMER}\n\nint main() {\n  std::vector<int> list;\n  for (int i = 0; i < 20000; i++) list.push_back(i * 7);\n  std::unordered_set<int> set(list.begin(), list.end());\n\n  int a = 0, b = 0;\n  double slow = milliseconds([&] {\n    for (int i = 0; i < 5000; i++) a += std::count(list.begin(), list.end(), i);\n  });\n  double fast = milliseconds([&] {\n    for (int i = 0; i < 5000; i++) b += set.contains(i);\n  });\n\n  std::cout << "same answer: " << std::boolalpha << (a == b) << "\\n";\n  std::cout << "set more than 10 times faster: " << (slow > 10 * fast) << "\\n";\n}\n` },
      commands: [
        { ask: t('Build it with the optimizer: `g++ -std=c++20 -O2 main.cpp -o race`', 'ابنيه بالـ optimizer: `g++ -std=c++20 -O2 main.cpp -o race`'), run: 'g++ -std=c++20 -O2 main.cpp -o race', prints: '', says: t('`-O2`: the compiler may take its time and make the program fast. Always measure with it.', '`-O2`: الـ compiler ياخد وقته ويخلي البرنامج سريع. دايمًا قيس بيها.') },
        { ask: t('Run it', 'شغّله'), run: './race', prints: 'same answer: true\nset more than 10 times faster: true', says: t('On our computer it was several hundred times. No clever trick with a loop can do that, only the right container.', 'على جهازنا كانت كام مية مرة. ومفيش حيلة في loop تعمل كده، بس الـ container الصح.') },
      ],
      done: t('First the right algorithm, then the small stuff.', 'الأول الـ algorithm الصح، وبعدين الحاجات الصغيرة.'),
    },
    {
      id: 'trap',
      kind: 'predict',
      title: t('Suspiciously fast', 'أسرع من اللازم'),
      body: t('Somebody measures this with `-O2`: a billion additions in 0.0001 milliseconds. How?', 'حد قاس ده بـ `-O2`: مليار عملية جمع في 0.0001 مللي ثانية. إزاي؟'),
      code: 'void work() {\n  long long sum = 0;\n  for (int i = 0; i < 1\'000\'000\'000; i++) sum += i;\n}\n',
      shown: true,
      options: [
        { label: t('The loop was removed', 'الـ loop اتشالت'), why: t('Nobody uses `sum`. The compiler sees that and deletes everything. So always **use** the result, for example print it after the measurement.', '`sum` محدش بيستخدمها. والـ compiler شاف ده ومسح كله. فدايمًا **استخدم** النتيجة، اطبعها مثلًا بعد القياس.') },
        { label: t('Computers are that fast', 'الأجهزة سريعة كده'), why: t('A billion simple steps take a good part of a second.', 'مليار خطوة بسيطة بياخدوا جزء محترم من ثانية.') },
        { label: t('The clock is broken', 'الساعة بايظة'), why: t('The clock is fine. There was simply nothing to measure.', 'الساعة تمام. بس مكانش فيه حاجة تتقاس.') },
      ],
      answer: 0,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Your stopwatch', 'الساعة بتاعتك'),
      body: t('Write `milliseconds(work)`: runs `work` and returns how long it took, as a `double`. Expected: `slept`.', 'اكتب `milliseconds(work)`: بتشغّل `work` وترجّع خد قد إيه، كـ `double`. المتوقع: `slept`.'),
      start: program('', cpp`using namespace std::chrono_literals;

double time = milliseconds([] { std::this_thread::sleep_for(30ms); });
std::cout << (time >= 30 && time < 1000 ? "slept" : "wrong");`, 'chrono', 'ratio', 'thread'),
      solution: program(TIMER, cpp`using namespace std::chrono_literals;

double time = milliseconds([] { std::this_thread::sleep_for(30ms); });
std::cout << (time >= 30 && time < 1000 ? "slept" : "wrong");`, 'chrono', 'ratio', 'thread'),
      hints: [t('`double milliseconds(auto work)`, and call it with `work();`', '`double milliseconds(auto work)`، وناديها بـ `work();`'), t('`std::chrono::duration<double, std::milli> time = … - start;` and then `time.count()`.', '`std::chrono::duration<double, std::milli> time = … - start;` وبعدها `time.count()`.')],
      check: { cases: [{ output: 'slept' }], calls: [{ code: 'int n = 0; double t = milliseconds([&] { n++; }); std::cout << n << (t >= 0) << (t < 500);', prints: '111' }] },
      done: t('Keep this function. You can take it along into every project.', 'احتفظ بالدالة دي. تنفع معاك في أي مشروع.'),
    },
    {
      id: 'noise',
      kind: 'idea',
      title: t('Measure like a scientist', 'قيس زي العلماء'),
      body: p(
        [
          'Measure the same thing twice and you get two numbers. In the background the browser, the virus scanner and the battery saver are playing along.',
          '- Measure several times and take the **smallest**: it has the least disturbance in it.\n- With real amounts of data, not with three items.\n- With `-O2`, never with the debug build.\n- Change **one** thing at a time.',
          'And for a whole program there are **profilers**: they look many times a second at which function is running right now, and show you a ranking. In Visual Studio: Debug → Performance Profiler. On Linux: `perf record ./app`, then `perf report`. Apple: Instruments.',
        ],
        [
          'قيس نفس الحاجة مرتين هيطلعلك رقمين. في الخلفية المتصفح والأنتي فايرس وموفر البطارية بيلعبوا معاك.',
          '- قيس كذا مرة وخد **الأصغر**: ده أقل واحد فيه دوشة.\n- بكمية بيانات حقيقية، مش بتلات عناصر.\n- بـ `-O2`، وعمرك ما تقيس نسخة الـ debug.\n- غيّر حاجة **واحدة** في المرة.',
          'ولبرنامج كامل فيه **profilers**: بيبصوا مرات كتير في الثانية أنهي دالة شغالة دلوقتي، ويوروك ترتيب. في Visual Studio: ‏Debug ← ‏Performance Profiler. على Linux: ‏`perf record ./app` وبعدها `perf report`. و Apple: ‏Instruments.',
        ],
      ),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('The best of five', 'الأحسن من خمسة'),
      body: t('Write `best(times, work)`: calls `work()` that many times, each call returns a time, and gives you the smallest. Expected: `12 5`: the smallest time, and it was called 5 times.', 'اكتب `best(times, work)`: بتنادي `work()` العدد ده من المرات، وكل نداء بيرجّع وقت، وبتديك الأصغر. المتوقع: `12 5`: أصغر وقت، واتنادت 5 مرات.'),
      start: program('', cpp`std::vector<double> results{15, 13, 40, 12, 14};
int calls = 0;
double fastest = best(5, [&] { return results[calls++]; });
std::cout << fastest << " " << calls;`, 'algorithm', 'vector'),
      solution: program(cpp`template <typename F>
double best(int times, F work) {
  double smallest = work();
  for (int i = 1; i < times; i++) smallest = std::min(smallest, work());
  return smallest;
}`, cpp`std::vector<double> results{15, 13, 40, 12, 14};
int calls = 0;
double fastest = best(5, [&] { return results[calls++]; });
std::cout << fastest << " " << calls;`, 'algorithm', 'vector'),
      hints: [t('Begin with the first measurement, not with 0: nothing is smaller than 0.', 'ابدأ بأول قياس مش بـ 0: مفيش حاجة أصغر من 0.')],
      check: { cases: [{ output: '12 5' }], calls: [{ code: 'int n = 9; std::cout << best(1, [&] { return n * 1.0; }) << best(3, [&] { return n-- * 1.0; }) << n;', prints: '976' }] },
      done: t('Together: `best(5, [&] { return milliseconds(sortIt); })`.', 'ومع بعض: `best(5, [&] { return milliseconds(sortIt); })`.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('First right, then measure, then change one thing.', 'الأول صح، وبعدين قيس، وبعدين غيّر حاجة واحدة.'),
        t('`steady_clock`, `-O2`, several runs, take the smallest.', '`steady_clock` و`-O2` وكذا مرة، وخد الأصغر.'),
        t('Use the result, otherwise the work disappears.', 'استخدم النتيجة، غير كده الشغل بيختفي.'),
        t('For whole programs: a profiler.', 'للبرامج الكاملة: ‏profiler.'),
      ],
      next: t('Next: why the same calculation can be five times slower.', 'اللي جاي: ليه نفس الحسبة ممكن تبقى أبطأ خمس مرات.'),
    },
  ],
};
