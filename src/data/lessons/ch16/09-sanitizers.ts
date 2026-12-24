import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const sanitizersLesson: Lesson = {
  id: 'c16-sanitizers',
  title: t('X-rays for programs', 'أشعة للبرامج'),
  shortTitle: 'Sanitizers & warnings',
  goal: t('Let tools find the bugs that hide: bad memory, undefined behavior, data races.', 'خلي الأدوات تلاقي الـ bugs المستخبية: ذاكرة بايظة، و undefined behavior، و data races.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Healthy on the outside', 'من بره زي الفل'),
      body: p(
        [
          'Your program runs, the result is right, all tests are green. And still it reads one box too far, every time. By chance there was a 0 there. On your customer\'s computer there is something else.',
          'In our practice box the machine catches such things. A real computer does not say a word. But there are glasses for it: the **sanitizers**. The compiler builds in a guard for every access; the program becomes 2 to 3 times slower, but every mistake is reported with its line.',
          'They cost you one word when building. Professionals run all their tests with them.',
        ],
        [
          'برنامجك شغال، والناتج صح، وكل الـ tests خضرا. ومع ذلك كل مرة بيقرا صندوق زيادة عن حده. بالصدفة كان فيه 0. وعند الزبون فيه حاجة تانية.',
          'في صندوق التدريب بتاعنا المكنة بتمسك الحاجات دي. الكمبيوتر بجد مابينطقش. بس فيه نضارة ليها: الـ **sanitizers**. الـ compiler بيحط حارس على كل قراية وكتابة؛ البرنامج بيبقى أبطأ مرتين تلاتة، بس كل غلطة بتطلع برقم سطرها.',
          'وبيكلفوك كلمة واحدة وإنت بتبني. والمحترفين بيشغّلوا كل الـ tests بيهم.',
        ],
      ),
    },
    {
      id: 'tools',
      kind: 'anatomy',
      stacked: true,
      title: t('Three guards', 'تلات حراس'),
      body: t('Work with `g++` and `clang++` on Linux and macOS. On Windows: Visual Studio has the first one (`/fsanitize=address`), or use WSL, a Linux inside Windows. The usual `g++` for Windows does not bring them along.', 'شغالين مع `g++` و`clang++` على Linux و macOS. على Windows: ‏Visual Studio عنده الأول (`/fsanitize=address`)، أو استخدم WSL، ده Linux جوه Windows. والـ `g++` العادي بتاع Windows مش بييجي بيهم.'),
      parts: [
        { code: '-fsanitize=address', name: t('Memory', 'الذاكرة'), says: t('Too far, already deleted, deleted twice, never deleted. The most important one.', 'زيادة عن الحد، اتمسح خلاص، اتمسح مرتين، ماتمسحش أصلًا. ده أهم واحد.') },
        { code: '-fsanitize=undefined', name: t('Undefined behavior', 'سلوك مش محدد'), says: t('`int` overflow, `nullptr` followed, shifted too far. May be combined with the first one.', '`int` عدّت حدها، مشي ورا `nullptr`، شيفت زيادة. وينفع مع الأول.') },
        { code: '-fsanitize=thread', name: t('Data races', 'خناقة على متغير'), says: t('Two threads at the same variable without a lock. Only on its own, not together with `address`.', 'اتنين threads على نفس المتغير من غير قفل. لوحده بس، مش مع `address`.') },
      ],
    },
    {
      id: 'report',
      kind: 'anatomy',
      stacked: true,
      title: t('Reading a report', 'إزاي تقرا التقرير'),
      body: t('It looks frightening, 40 lines long. You need three of them.', 'شكله يخوّف، 40 سطر. إنت محتاج تلاتة منهم.'),
      parts: [
        { code: 'ERROR: AddressSanitizer: heap-use-after-free', name: t('What', 'إيه'), says: t('Used something on the heap that was already deleted.', 'استخدم حاجة على الـ heap بعد ما اتمسحت.') },
        { code: '#0 0x4f1a2c in printName(User*) main.cpp:12', name: t('Where', 'فين'), says: t('Line 12 used it. Below it stand the functions that called it, just like in the debugger.', 'سطر 12 هو اللي استخدمها. وتحته الدوال اللي نادته، زي الـ debugger بالظبط.') },
        { code: 'freed by thread T0 here:  #1 in main main.cpp:20', name: t('Who is to blame', 'مين السبب'), says: t('And line 20 had deleted it. Now you have both ends of the story.', 'وسطر 20 هو اللي كان مسحها. كده معاك طرفين الحكاية.') },
      ],
    },
    {
      id: 'which',
      kind: 'predict',
      title: t('Which guard reports it?', 'أنهي حارس هيبلّغ؟'),
      body: t('A real report begins like this: `runtime error: signed integer overflow: 2147483647 + 1 cannot be represented in type \'int\'`.', 'تقرير حقيقي بيبدأ كده: `runtime error: signed integer overflow: 2147483647 + 1 cannot be represented in type \'int\'`.'),
      code: '#include <limits>\n\nint main() {\n  int score = std::numeric_limits<int>::max();\n  score++;\n}\n',
      shown: true,
      options: [
        { label: t('`-fsanitize=undefined`', '‏`-fsanitize=undefined`'), why: t('Overflow of an `int` is undefined behavior. No memory is touched wrongly.', '‏`int` لما تعدي حدها ده undefined behavior. ومفيش ذاكرة اتلمست غلط.') },
        { label: t('`-fsanitize=address`', '‏`-fsanitize=address`'), why: t('That one only watches memory.', 'ده بيراقب الذاكرة بس.') },
        { label: t('`-fsanitize=thread`', '‏`-fsanitize=thread`'), why: t('There is only one thread here.', 'هنا فيه thread واحد بس.') },
      ],
      answer: 0,
    },
    {
      id: 'optimizer',
      kind: 'terminal',
      title: t('Why undefined is worse than wrong', 'ليه undefined أوحش من غلط'),
      body: t('Somebody checks very cleverly: "If `x + 1` is smaller than `x`, then `x` was the largest number." Try it with the largest `int`.', 'حد بيشيّك بذكاء: "لو `x + 1` أصغر من `x`، يبقى `x` كان أكبر رقم." جرّبها مع أكبر `int`.'),
      files: { 'main.cpp': '#include <iostream>\n\nbool isBiggest(int x) {\n  return x + 1 < x;\n}\n\nint main() {\n  std::cout << (isBiggest(2147483647) ? "biggest" : "not the biggest") << "\\n";\n}\n' },
      commands: [
        { ask: t('Build it as `app`, with `-O2`', 'ابنيه باسم `app` بـ `-O2`'), run: 'g++ -O2 main.cpp -o app', prints: '', says: t('No complaint.', 'من غير شكوى.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'not the biggest', says: t('The compiler thinks: "`int` overflow is forbidden, so it never happens, so `x + 1 < x` is always false." And deletes your check.', 'الـ compiler بيفكر: "الـ `int` ممنوع تعدي حدها، يبقى عمرها ما هتعدي، يبقى `x + 1 < x` دايمًا غلط." ومسح الشرط بتاعك.') },
        { ask: t('Now honestly, with `numeric_limits`. Build again', 'دلوقتي بالطريقة الصح بـ `numeric_limits`. ابني تاني'), run: 'g++ -O2 main.cpp -o app', edit: { file: 'main.cpp', text: '#include <iostream>\n#include <limits>\n\nbool isBiggest(int x) {\n  return x == std::numeric_limits<int>::max();\n}\n\nint main() {\n  std::cout << (isBiggest(2147483647) ? "biggest" : "not the biggest") << "\\n";\n}\n' }, prints: '', says: t('Ask **before** something overflows, not afterwards.', 'اسأل **قبل** ما الحاجة تعدي حدها، مش بعدها.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'biggest', says: t('Right, with every compiler.', 'صح، مع أي compiler.') },
      ],
      done: t('Undefined behavior means: the compiler may assume that it never happens.', 'معنى undefined behavior: الـ compiler من حقه يفترض إنه عمره ما بيحصل.'),
    },
    {
      id: 'hunt',
      kind: 'code',
      mode: 'fix',
      title: t('Be the sanitizer', 'خليك إنت الـ sanitizer'),
      body: t('Three hidden mistakes: one box too far, a sum that nobody started, and a reference to something that has moved away. Expected: `sum 60, first 10`.', 'تلات غلطات مستخبية: صندوق زيادة عن الحد، ومجموع محدش بدأه، و reference على حاجة عزّلت. المتوقع: `sum 60, first 10`.'),
      start: program('', cpp`std::vector<int> v{10, 20};
int& first = v[0];
v.push_back(30);

int sum;
for (std::size_t i = 0; i <= v.size(); i++) sum += v[i];
std::cout << "sum " << sum << ", first " << first;`, 'vector'),
      solution: program('', cpp`std::vector<int> v{10, 20};
v.push_back(30);
int& first = v[0];

int sum = 0;
for (std::size_t i = 0; i < v.size(); i++) sum += v[i];
std::cout << "sum " << sum << ", first " << first;`, 'vector'),
      hints: [t('Run it, repair what the message says, run it again.', 'شغّله، وصلّح اللي الرسالة بتقوله، وشغّله تاني.'), t('`push_back` may move everything. Take the reference only afterwards.', '`push_back` ممكن تعزّل بكله. خد الـ reference بعدها بس.')],
      check: { cases: [{ output: 'sum 60, first 10' }] },
      done: t('On a real computer this program might well have printed the right thing. That is exactly what makes these bugs so nasty.', 'على كمبيوتر بجد البرنامج ده كان ممكن جدًا يطبع الصح. وده بالظبط اللي مخلي الـ bugs دي سخيفة.'),
    },
    {
      id: 'free',
      kind: 'idea',
      title: t('Your safety net, from cheap to thorough', 'شبكة الأمان بتاعتك، من الرخيص للتقيل'),
      body: p(
        [
          '1. **Warnings**, always: `-Wall -Wextra`. Treat each of them as a mistake. `-Werror` forces you to.\n2. **Checked library**: `-D_GLIBCXX_ASSERTIONS`. Then even `v[3]` stops with `Assertion \'__n < this->size()\' failed`. Works everywhere with `g++`, on Windows too, and costs almost nothing.\n3. **Sanitizers** while testing.\n4. **Static analysis**: `clang-tidy` reads your code without running it and says "this could be `const`", "moved from here, used there".\n5. **Tests**, so that all these tools have something to look at. A sanitizer only sees lines that really run.',
          'In CMake one line for your test build:\n\n`target_compile_options(app PRIVATE -Wall -Wextra -fsanitize=address,undefined)`\n\nand the same `-fsanitize` in `target_link_options`.',
        ],
        [
          '1. **التحذيرات**، دايمًا: `-Wall -Wextra`. واعتبر كل واحد فيهم غلطة. و`-Werror` بتجبرك على كده.\n2. **مكتبة بتراجع**: `-D_GLIBCXX_ASSERTIONS`. كده حتى `v[3]` بتقف بـ `Assertion \'__n < this->size()\' failed`. وشغالة في كل حتة مع `g++`، على Windows كمان، ومابتكلفش حاجة تقريبًا.\n3. **الـ sanitizers** وإنت بتعمل tests.\n4. **تحليل من غير تشغيل**: ‏`clang-tidy` بيقرا كودك من غير ما يشغّله ويقولك "دي ممكن تبقى `const`"، "هنا اتعملها move وهناك استخدمتها".\n5. **الـ tests**، عشان الأدوات دي كلها تلاقي حاجة تبص عليها. الـ sanitizer بيشوف بس السطور اللي بتشتغل بجد.',
          'في CMake سطر واحد لنسخة الـ tests:\n\n`target_compile_options(app PRIVATE -Wall -Wextra -fsanitize=address,undefined)`\n\nونفس الـ `-fsanitize` في `target_link_options`.',
        ],
      ),
    },
    {
      id: 'warn',
      kind: 'terminal',
      title: t('The cheapest guard', 'أرخص حارس'),
      body: t('With at most 1 product left, "too few" should appear. It never does. The compiler knows why.', 'لو فاضل منتج واحد بالكتير، المفروض تظهر "too few". وعمرها ما بتظهر. والـ compiler عارف ليه.'),
      files: { 'main.cpp': '#include <iostream>\n\nint main() {\n  unsigned count = 1;\n  if (count - 2 < 0) std::cout << "too few\\n";\n  std::cout << "done\\n";\n}\n' },
      commands: [
        { ask: t('Build it without warnings, as `app`', 'ابنيه من غير تحذيرات، باسم `app`'), run: 'g++ main.cpp -o app', prints: '', says: t('Silence.', 'سكوت.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'done', says: t('"too few" is missing: an `unsigned` cannot be negative, `1 - 2` becomes 4294967295.', '"too few" مش موجودة: ‏`unsigned` ماينفعش تبقى سالب، و`1 - 2` بتبقى 4294967295.') },
        { ask: t('Again with `-Wall -Wextra`', 'تاني بـ `-Wall -Wextra`'), run: 'g++ -Wall -Wextra main.cpp -o app', prints: "main.cpp: In function 'int main()':\nmain.cpp:5:17: warning: comparison of unsigned expression in '< 0' is always false [-Wtype-limits]\n    5 |   if (count - 2 < 0) std::cout << \"too few\\n\";\n      |       ~~~~~~~~~~^~~", says: t('"always false". There is your bug, without a debugger, in one second.', '"always false". أهو الـ bug بتاعك، من غير debugger، في ثانية.') },
      ],
      done: t('Right would be: `if (count < 2)`.', 'الصح: `if (count < 2)`.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('"It works" does not prove that it is right.', '"شغال" مش دليل إنه صح.'),
        t('`address`, `undefined`, `thread`: one word each when building.', '`address` و`undefined` و`thread`: كلمة واحدة لكل واحد وإنت بتبني.'),
        t('In the report: what, where, and who deleted it.', 'في التقرير: إيه، وفين، ومين مسحها.'),
        t('Always `-Wall -Wextra`, on every project.', 'دايمًا `-Wall -Wextra`، في أي مشروع.'),
      ],
      next: t('Next: where do you go from here?', 'اللي جاي: تروح على فين من هنا؟'),
    },
  ],
};
