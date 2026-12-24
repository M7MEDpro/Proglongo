import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const chronoLesson: Lesson = {
  id: 'c15-chrono',
  title: t('5 what?', '5 إيه؟'),
  shortTitle: 'std::chrono',
  goal: t('Calculate with time and dates without mixing up units.', 'احسب بالوقت والتواريخ من غير ما تلخبط الوحدات.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('wait(5)', 'استنى 5'),
      body: p(
        [
          '`wait(5)`. Five what? Seconds? Milliseconds? In 1999 NASA lost a Mars probe because one team calculated in pounds and the other in newtons. A plain `int` does not know its unit.',
          '`std::chrono` gives time a **type**: `std::chrono::seconds`, `milliseconds`, `minutes`, `hours`. They convert into each other by themselves, and wherever something would be lost, the compiler says no.',
          'With `using namespace std::chrono_literals;` you write `5s`, `200ms`, `2h`.',
        ],
        [
          '`wait(5)`. خمسة إيه؟ ثواني؟ مللي ثانية؟ سنة 1999 ناسا ضيّعت مركبة عند المريخ عشان فريق كان بيحسب بالباوند والتاني بالنيوتن. الـ `int` العادي مايعرفش وحدته.',
          '`std::chrono` بتدي الوقت **نوع**: `std::chrono::seconds` و`milliseconds` و`minutes` و`hours`. وبيتحوّلوا لبعض لوحدهم، ولو فيه حاجة هتضيع الـ compiler بيقول لأ.',
          'ومع `using namespace std::chrono_literals;` بتكتب `5s` و`200ms` و`2h`.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Units that take care of themselves', 'وحدات بتاخد بالها من نفسها'),
      body: t('`count()` gives the bare number.', '`count()` بتدي الرقم لوحده.'),
      code: program(cpp`using namespace std::chrono_literals;

void wait(std::chrono::milliseconds time) {
  std::cout << "waiting " << time.count() << " ms\n";
}`, cpp`wait(200ms);
wait(3s);
wait(1min + 500ms);

std::chrono::seconds film = 1h + 45min;
std::cout << film.count() << "\n";
std::cout << (90s == 1min + 30s);`, 'chrono'),
      after: t('`wait(5)` does not compile any more. You have to say which unit.', '`wait(5)` مابقاش يعمل compile. لازم تقول أنهي وحدة.'),
    },
    {
      id: 'loss',
      kind: 'predict',
      title: t('The other direction', 'الاتجاه التاني'),
      body: t('Milliseconds into seconds: 1500 ms are one and a half.', 'مللي ثانية لثواني: ‏1500 ms يعني واحدة ونص.'),
      code: program('using namespace std::chrono_literals;', cpp`std::chrono::seconds s = 1500ms;
std::cout << s.count();`, 'chrono'),
      options: [
        { screen: '1', why: t('Half a second would vanish without a word. chrono does not allow that.', 'نص ثانية كانت هتختفي من غير كلمة. وchrono مابتسمحش بده.') },
        { screen: '1.5', why: t('`seconds` counts whole seconds.', '`seconds` بتعد ثواني كاملة.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('Something could get lost, so you have to say it on purpose: `duration_cast`. Coming right up.', 'فيه حاجة ممكن تضيع، فلازم تقولها بقصد: `duration_cast`. جاية حالًا.') },
      ],
      answer: 2,
    },
    {
      id: 'cast',
      kind: 'watch',
      title: t('Losing on purpose', 'بتضيّع بقصد'),
      body: t('`duration_cast` cuts off. If you want the decimals: `std::chrono::duration<double>` are seconds with a decimal point.', '`duration_cast` بتقص. ولو عايز الكسور: `std::chrono::duration<double>` هي ثواني بعلامة عشرية.'),
      code: program('using namespace std::chrono_literals;', cpp`auto time = 5025s;
auto h = std::chrono::duration_cast<std::chrono::hours>(time);
auto m = std::chrono::duration_cast<std::chrono::minutes>(time - h);
auto s = time - h - m;
std::cout << h.count() << ":" << m.count() << ":" << s.count() << "\n";

std::chrono::duration<double> exact = 1500ms;
std::cout << exact.count();`, 'chrono'),
    },
    {
      id: 'stopwatch',
      kind: 'terminal',
      title: t('Stopwatch', 'ساعة إيقاف'),
      body: t('`steady_clock` never jumps, even when somebody changes the computer\'s time. That is the clock for measuring. `sleep_for` pauses the program.', '`steady_clock` عمرها ما بتنط، حتى لو حد غيّر ساعة الجهاز. دي الساعة بتاعة القياس. و`sleep_for` بتوقف البرنامج شوية.'),
      files: { 'main.cpp': '#include <chrono>\n#include <iostream>\n#include <thread>\n\nusing namespace std::chrono_literals;\n\nint main() {\n  auto start = std::chrono::steady_clock::now();\n  std::this_thread::sleep_for(200ms);\n  auto end = std::chrono::steady_clock::now();\n\n  auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(end - start);\n  std::cout << (ms >= 200ms ? "slept long enough" : "too short") << "\\n";\n}\n' },
      commands: [
        { ask: t('Build it into `app` as C++20', 'ابنيه لـ `app` كـ ‎C++20‎'), run: 'g++ -std=c++20 main.cpp -o app', also: 'g\\+\\+ main\\.cpp -std=c\\+\\+20 -o app', prints: '', says: t('Now it is ready to measure.', 'جاهز يقيس.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'slept long enough', says: t('Point in time minus point in time gives a duration. You will need these three lines in chapter 16.', 'لحظة ناقص لحظة بتدي مدة. والتلات سطور دول هتحتاجهم في فصل 16.') },
      ],
      done: t('`now()` before, `now()` after, subtract. That is all measuring is.', '`now()` قبل و`now()` بعد واطرح. القياس كله كده.'),
    },
    {
      id: 'dates',
      kind: 'watch',
      title: t('Real dates', 'تواريخ بجد'),
      body: t('C++20 knows the calendar, leap years included. `sys_days` counts days, that is how you calculate with dates.', '‎C++20‎ عارفة التقويم، بالسنين الكبيسة. و`sys_days` بتعد أيام، وكده بتحسب بالتواريخ.'),
      code: program(cpp`using namespace std::chrono_literals;
using std::chrono::sys_days;`, cpp`std::chrono::year_month_day today{2026y, std::chrono::February, 26d};
std::cout << today << "\n";

std::chrono::year_month_day later = sys_days(today) + std::chrono::days(5);
std::cout << later << " is a " << std::chrono::weekday(sys_days(later)) << "\n";

auto left = sys_days(2026y / 12 / 31) - sys_days(today);
std::cout << left.count() << " days left\n";
std::cout << (2028y).is_leap() << (2030y / 2 / 30).ok();`, 'chrono'),
      after: t('`ok()` says whether the date exists. 30 February does not.', '`ok()` بتقولك التاريخ ده موجود ولا لأ. و30 فبراير مش موجود.'),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Readable time', 'وقت مقروء'),
      body: t('Write `readable(time)`: takes `std::chrono::seconds` and returns `2h 5m 9s`. Hours only if there are any, minutes and seconds always. Expected: `2h 5m 9s | 0m 42s`.', 'اكتب `readable(time)`: بتاخد `std::chrono::seconds` وترجّع `2h 5m 9s`. الساعات بس لو موجودة، والدقايق والثواني دايمًا. المتوقع: `2h 5m 9s | 0m 42s`.'),
      start: program(cpp`using namespace std::chrono_literals;

std::string readable(std::chrono::seconds time) {
  return "";
}`, cpp`std::cout << readable(2h + 5min + 9s) << " | " << readable(42s);`, 'chrono', 'string'),
      solution: program(cpp`using namespace std::chrono_literals;

std::string readable(std::chrono::seconds time) {
  auto h = std::chrono::duration_cast<std::chrono::hours>(time);
  auto m = std::chrono::duration_cast<std::chrono::minutes>(time - h);
  auto s = time - h - m;
  std::string text;
  if (h > 0h) text += std::to_string(h.count()) + "h ";
  return text + std::to_string(m.count()) + "m " + std::to_string(s.count()) + "s";
}`, cpp`std::cout << readable(2h + 5min + 9s) << " | " << readable(42s);`, 'chrono', 'string'),
      hints: [t('First the hours with `duration_cast`, subtract them, then the minutes.', 'الأول الساعات بـ `duration_cast`، واطرحهم، وبعدين الدقايق.'), t('`if (h > 0h) …`', '`if (h > 0h) …`')],
      check: { cases: [{ output: '2h 5m 9s | 0m 42s' }], calls: [{ code: 'std::cout << readable(1h) << "," << readable(3599s) << "," << readable(0s);', prints: '1h 0m 0s,59m 59s,0m 0s' }] },
      done: t('And whoever calls it may hand over minutes or hours. It fits by itself.', 'واللي بيناديها يقدر يديها دقايق أو ساعات. بتظبط لوحدها.'),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('Days until the exam', 'كام يوم على الامتحان'),
      body: t('Write `daysUntil(from, to)` for two `std::chrono::year_month_day` (returns an `int`), and `nextFriday(date)`: the first Friday **after** that date. Expected: `56 2026-05-15`.', 'اكتب `daysUntil(from, to)` لاتنين `std::chrono::year_month_day` (بترجّع `int`)، و`nextFriday(date)`: أول جمعة **بعد** التاريخ ده. المتوقع: `56 2026-05-15`.'),
      start: program(cpp`using namespace std::chrono_literals;
using std::chrono::sys_days;
using std::chrono::year_month_day;`, cpp`std::cout << daysUntil(2026y / 4 / 20, 2026y / 6 / 15) << " " << nextFriday(2026y / 5 / 8);`, 'chrono'),
      solution: program(cpp`using namespace std::chrono_literals;
using std::chrono::sys_days;
using std::chrono::year_month_day;

int daysUntil(year_month_day from, year_month_day to) {
  return (sys_days(to) - sys_days(from)).count();
}

year_month_day nextFriday(year_month_day date) {
  sys_days day = sys_days(date) + std::chrono::days(1);
  while (std::chrono::weekday(day) != std::chrono::Friday) day += std::chrono::days(1);
  return day;
}`, cpp`std::cout << daysUntil(2026y / 4 / 20, 2026y / 6 / 15) << " " << nextFriday(2026y / 5 / 8);`, 'chrono'),
      hints: [t('Turn both into `sys_days` and subtract, then `.count()`.', 'حوّل الاتنين لـ `sys_days` واطرح، وبعدها `.count()`.'), t('Start with the next day and go on until `std::chrono::weekday(day) == std::chrono::Friday`.', 'ابدأ من اليوم اللي بعده وكمّل لحد ما `std::chrono::weekday(day) == std::chrono::Friday`.')],
      check: { cases: [{ output: '56 2026-05-15' }], calls: [{ code: 'std::cout << daysUntil(2028y / 2 / 28, 2028y / 3 / 1) << daysUntil(2026y / 1 / 1, 2025y / 12 / 31) << nextFriday(2026y / 12 / 26);', prints: '2-12027-01-01' }] },
      done: t('Leap years, months with 30 and 31 days, New Year: all handled, and you wrote none of it.', 'سنين كبيسة، وشهور 30 و31، وراس السنة: كله محسوب، وإنت ماكتبتش منه حاجة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('A time as a parameter gets a type: `std::chrono::milliseconds`.', 'الوقت كـ parameter بياخد نوع: `std::chrono::milliseconds`.'),
        t('Into finer units by itself, into coarser ones only with `duration_cast`.', 'للوحدات الأصغر لوحدها، وللأكبر بـ `duration_cast` بس.'),
        t('`steady_clock::now()` for measuring.', '`steady_clock::now()` للقياس.'),
        t('`year_month_day` to show, `sys_days` to calculate.', '`year_month_day` للعرض، و`sys_days` للحساب.'),
      ],
      next: t('Next: pipelines through which data flows.', 'اللي جاي: مواسير الداتا بتمشي فيها.'),
    },
  ],
};
