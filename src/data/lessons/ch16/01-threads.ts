import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const threadsLesson: Lesson = {
  id: 'c16-threads',
  title: t('A second pair of hands', 'إيدين زيادة'),
  shortTitle: 'std::thread & jthread',
  goal: t('Let several pieces of work run at the same time, and wait for them properly.', 'خلي كذا شغلانة تمشي في نفس الوقت، واستناهم صح.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('One cook, eight stoves', 'طباخ واحد وتمن بوتاجازات'),
      body: p(
        [
          'Every program so far had one cook: he does one thing after the other. But your computer has a kitchen with many stoves, most have 4 to 16 **cores**. Seven of them are standing idle.',
          'A **thread** is another cook in the same kitchen. He gets his own recipe (a function) and starts immediately, while you go on.',
          'Same kitchen means: same fridge. All threads see the same variables. That is their strength, and in the next lesson it is their problem.',
        ],
        [
          'كل البرامج لحد دلوقتي كان فيها طباخ واحد: بيعمل حاجة ورا التانية. بس جهازك مطبخ فيه بوتاجازات كتير، أغلب الأجهزة فيها من 4 لـ 16 **core**. وسبعة منهم واقفين فاضيين.',
          'الـ **thread** طباخ كمان في نفس المطبخ. بياخد وصفة لوحده (دالة) وبيبدأ على طول، وإنت مكمّل.',
          'نفس المطبخ يعني نفس التلاجة. كل الـ threads شايفة نفس المتغيرات. ودي قوتهم، وفي الدرس الجاي هتبقى مشكلتهم.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Start and wait', 'ابدأ واستنى'),
      body: t('`std::thread` starts the function. `join()` waits until it is done. Here in the practice box the threads run one after the other, so that you can follow them; on your computer they really run at the same time.', '`std::thread` بتبدأ الدالة. و`join()` بتستنى لحد ما تخلص. هنا في صندوق التدريب الـ threads بتمشي واحد ورا التاني عشان تعرف تتابعهم؛ على جهازك بيمشوا في نفس الوقت بجد.'),
      code: program(cpp`void add(const std::vector<int>& v, std::size_t from, std::size_t to, int& result) {
  for (std::size_t i = from; i < to; i++) result += v[i];
}`, cpp`std::vector<int> v{1, 2, 3, 4, 5, 6};
int left = 0, right = 0;

std::thread a(add, std::cref(v), 0, 3, std::ref(left));
std::thread b(add, std::cref(v), 3, 6, std::ref(right));
a.join();
b.join();

std::cout << left << " + " << right << " = " << left + right;`, 'functional', 'thread', 'vector'),
      after: t('First the function, then its arguments. Each thread has its **own** result, so they never get in each other\'s way.', 'الأول الدالة، وبعدها اللي بتاخده. وكل thread ليه ناتج **لوحده**، فمحدش بيخبط في التاني.'),
    },
    {
      id: 'real',
      kind: 'terminal',
      title: t('Really at the same time', 'في نفس الوقت بجد'),
      body: t('Two threads, each sleeps for 300 ms. One after the other that would be 600.', 'اتنين threads، كل واحد بينام 300 ms. ورا بعض كانوا هيبقوا 600.'),
      files: { 'main.cpp': '#include <chrono>\n#include <iostream>\n#include <thread>\n\nusing namespace std::chrono_literals;\n\nint main() {\n  auto start = std::chrono::steady_clock::now();\n  std::thread a([] { std::this_thread::sleep_for(300ms); });\n  std::thread b([] { std::this_thread::sleep_for(300ms); });\n  a.join();\n  b.join();\n  auto time = std::chrono::steady_clock::now() - start;\n  std::cout << (time < 550ms ? "together" : "one after the other") << "\\n";\n}\n' },
      commands: [
        { ask: t('Build it: `g++ -std=c++20 -pthread main.cpp -o app`', 'ابنيه: `g++ -std=c++20 -pthread main.cpp -o app`'), run: 'g++ -std=c++20 -pthread main.cpp -o app', prints: '', says: t('`-pthread` is needed on Linux for programs with threads. Get used to writing it.', '`-pthread` مطلوبة على Linux مع أي برنامج فيه threads. اتعود تكتبها.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'together', says: t('Two times 300 ms in about 300 ms.', 'مرتين 300 ms في حوالي 300 ms.') },
      ],
      done: t('This is where the time is won: work that does not depend on each other.', 'هنا الوقت بيتكسب: شغل مش معتمد على بعضه.'),
    },
    {
      id: 'join',
      kind: 'idea',
      title: t('Nobody goes home before closing time', 'محدش يروّح قبل القفل'),
      body: p(
        [
          'If a `std::thread` object disappears at the `}` and nobody has called `join()`, C++ stops the **whole program**: `terminate called without an active exception`. It does not know whether it should wait or not.',
          'And if an exception flies between start and `join()`, the `join()` is skipped, with the same result. Does that remind you of `new` and `delete`?',
          'The answer is the same as in chapter 9: RAII. **`std::jthread`** (C++20) joins by itself in its destructor. Always take this one, unless your compiler is too old.',
        ],
        [
          'لو object الـ `std::thread` اختفى عند الـ `}` ومحدش نادى `join()`، ‏‎C++‎ بتوقف **البرنامج كله**: `terminate called without an active exception`. مش عارفة تستنى ولا لأ.',
          'ولو exception طارت بين البداية و`join()`، الـ `join()` هتتفوت، ونفس النتيجة. ده مش بيفكرك بـ `new` و`delete`؟',
          'والحل هو هو بتاع فصل 9: ‏RAII. ‏**`std::jthread`** (من ‎C++20‎) بيعمل join لوحده في الـ destructor. خده دايمًا، إلا لو الـ compiler بتاعك قديم.',
        ],
      ),
    },
    {
      id: 'fix',
      kind: 'code',
      mode: 'fix',
      title: t('Somebody forgot something', 'حد نسي حاجة'),
      body: t('Run it and read the message. Then repair it in the shortest way there is: a single letter. Expected: `cooked 3`.', 'شغّله واقرا الرسالة. وبعدين صلّحه بأقصر طريقة: حرف واحد. المتوقع: `cooked 3`.'),
      start: program('', cpp`int dishes = 0;
{
  std::thread cook([&dishes] {
    for (int i = 0; i < 3; i++) dishes++;
  });
}
std::cout << "cooked " << dishes;`, 'thread'),
      solution: program('', cpp`int dishes = 0;
{
  std::jthread cook([&dishes] {
    for (int i = 0; i < 3; i++) dishes++;
  });
}
std::cout << "cooked " << dishes;`, 'thread'),
      hints: [t('`std::jthread` waits at the `}`.', '`std::jthread` بيستنى عند الـ `}`.')],
      check: { cases: [{ output: 'cooked 3' }] },
      done: t('The inner `{ }` decides when it waits. After it, `dishes` is complete.', 'الـ `{ }` اللي جوه هي اللي بتحدد بيستنى إمتى. وبعدها `dishes` كاملة.'),
    },
    {
      id: 'copy',
      kind: 'predict',
      title: t('What does a thread get?', 'الـ thread بياخد إيه؟'),
      body: t('`grow` wants a reference, and gets a plain `n`.', '`grow` عايزة reference، وبعتنالها `n` عادية.'),
      code: program('void grow(int& x) { x++; }', cpp`int n = 1;
std::jthread t(grow, n);
t.join();
std::cout << n;`, 'thread'),
      options: [
        { screen: '2', why: t('Only with `std::ref(n)`.', 'بس لو كانت `std::ref(n)`.') },
        { screen: '1', why: t('C++ does not even let it come to this.', '‎C++‎ مابتوصلناش للنقطة دي أصلًا.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('A thread always gets **copies**, because your variable could be gone before it starts. If you really want to share it, say so: `std::ref(n)`. Then you are responsible that `n` lives long enough.', 'الـ thread دايمًا بياخد **نسخ**، لأن المتغير بتاعك ممكن يروح قبل ما يبدأ. ولو فعلًا عايز تشاركه قولها: `std::ref(n)`. وساعتها إنت المسؤول إن `n` تعيش كفاية.') },
      ],
      answer: 2,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Two cooks, one table', 'اتنين طباخين وترابيزة'),
      body: t('Count the even numbers in `v` with two `std::jthread`: the first takes the front half, the second the rest. Everyone counts in a variable of his own. Expected: `4`.', 'عد الأرقام الزوجية في `v` باتنين `std::jthread`: الأول ياخد النص الأول، والتاني الباقي. وكل واحد يعد في متغير لوحده. المتوقع: `4`.'),
      start: program(cpp`int countEven(const std::vector<int>& v) {
  int a = 0, b = 0;
  std::size_t half = v.size() / 2;
  return a + b;
}`, 'std::cout << countEven({1, 2, 3, 4, 6, 7, 8});', 'thread', 'vector'),
      solution: program(cpp`int countEven(const std::vector<int>& v) {
  int a = 0, b = 0;
  std::size_t half = v.size() / 2;
  {
    std::jthread first([&] {
      for (std::size_t i = 0; i < half; i++) if (v[i] % 2 == 0) a++;
    });
    std::jthread second([&] {
      for (std::size_t i = half; i < v.size(); i++) if (v[i] % 2 == 0) b++;
    });
  }
  return a + b;
}`, 'std::cout << countEven({1, 2, 3, 4, 6, 7, 8});', 'thread', 'vector'),
      hints: [t('Lambdas with `[&]` need no `std::ref`.', 'الـ lambdas بـ `[&]` مش محتاجة `std::ref`.'), t('Put both threads into their own `{ }`, so that they are finished **before** the `return`.', 'حط الاتنين جوه `{ }` لوحدهم، عشان يخلصوا **قبل** الـ `return`.')],
      check: { cases: [{ output: '4' }], calls: [{ code: 'std::cout << countEven({}) << countEven({2}) << countEven({1, 3}) << countEven({2, 2, 2});', prints: '0103' }], uses: [{ code: 'std::jthread', say: t('Use `std::jthread`.', 'استخدم `std::jthread`.') }] },
      done: t('Without the inner `{ }` you would return `a + b` while the cooks are still counting.', 'من غير الـ `{ }` اللي جوه كنت هترجّع `a + b` والطباخين لسه بيعدوا.'),
    },
    {
      id: 'when',
      kind: 'idea',
      title: t('When is it worth it?', 'إمتى يستاهل؟'),
      body: p(
        [
          'Hiring a cook costs time too: starting a thread takes about as long as tens of thousands of simple calculations. For seven numbers it is a waste, for seven million it is a gain.',
          '- About as many threads as cores: `std::thread::hardware_concurrency()`. A hundred cooks at eight stoves only stand in each other\'s way.\n- Work that waits a lot (network, disk) profits even with one core.\n- An exception must not leave a thread. It would end the whole program.',
        ],
        [
          'تعيين طباخ كمان بياخد وقت: بداية thread بتاخد تقريبًا وقت عشرات الآلاف من الحسابات البسيطة. لسبع أرقام دي خسارة، ولسبعة مليون مكسب.',
          '- عدد الـ threads تقريبًا قد الـ cores: ‏`std::thread::hardware_concurrency()`. ومية طباخ على تمن بوتاجازات هيخبطوا في بعض وبس.\n- الشغل اللي بيستنى كتير (شبكة أو هارد) بيكسب حتى مع core واحد.\n- ممنوع exception تخرج من thread. دي بتنهي البرنامج كله.',
        ],
      ),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('As many as you like', 'أي عدد يعجبك'),
      body: t('Write `parallel(n, job)`: starts `n` threads, number `i` runs `job(i)`, and returns only when all are done. Then use it so that `squares[i] = i * i`. Expected: `0 1 4 9 16`.', 'اكتب `parallel(n, job)`: بتبدأ `n` threads، ورقم `i` بيشغّل `job(i)`، ومابترجعش غير لما كلهم يخلصوا. وبعدها استخدمها عشان `squares[i] = i * i`. المتوقع: `0 1 4 9 16`.'),
      start: program('', cpp`std::vector<int> squares(5);

for (int x : squares) std::cout << x << " ";`, 'thread', 'vector'),
      solution: program(cpp`template <typename F>
void parallel(int n, F job) {
  std::vector<std::jthread> team;
  for (int i = 0; i < n; i++) team.emplace_back(job, i);
}`, cpp`std::vector<int> squares(5);
parallel(5, [&](int i) { squares[i] = i * i; });

for (int x : squares) std::cout << x << " ";`, 'thread', 'vector'),
      hints: [t('`std::vector<std::jthread> team;` and `team.emplace_back(job, i);`', '`std::vector<std::jthread> team;` و`team.emplace_back(job, i);`'), t('At the end of the function the vector disappears, and every `jthread` joins.', 'في آخر الدالة الـ vector بتختفي، وكل `jthread` بيعمل join.')],
      check: { cases: [{ output: '0 1 4 9 16 ' }], calls: [{ code: 'std::vector<int> a(3); parallel(3, [&](int i) { a[i] = 10 - i; }); parallel(0, [&](int) { a[0] = 99; }); std::cout << a[0] << a[1] << a[2];', prints: '1098' }] },
      done: t('Every thread writes into a **different** box. That is allowed without any further precautions.', 'كل thread بيكتب في صندوق **مختلف**. وده مسموح من غير أي احتياطات.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::jthread t(f, a, b);` starts right away and joins by itself.', '`std::jthread t(f, a, b);` بيبدأ على طول وبيعمل join لوحده.'),
        t('`std::thread` without `join()` ends the program.', '`std::thread` من غير `join()` بينهي البرنامج.'),
        t('Arguments are copied; share with `std::ref` or `[&]`.', 'اللي بتبعته بيتنسخ؛ ولو عايز تشارك `std::ref` أو `[&]`.'),
        t('Everyone writes only into his own place.', 'كل واحد يكتب في مكانه بس.'),
      ],
      next: t('Next: what happens when two write into the same place.', 'اللي جاي: إيه اللي يحصل لما اتنين يكتبوا في نفس المكان.'),
    },
  ],
};
