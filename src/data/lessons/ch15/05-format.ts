import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const formatLesson: Lesson = {
  id: 'c15-format',
  title: t('Fill in the blanks', 'املا الفراغات'),
  shortTitle: 'std::format',
  goal: t('Build text from a pattern with holes: numbers, columns, decimals.', 'اعمل نص من قالب فيه فراغات: أرقام وأعمدة وكسور.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A form instead of a train', 'استمارة بدل قطر'),
      body: p(
        [
          '`std::cout << "Hi " << name << ", you have " << n << " messages"`. A train of little wagons. What will the sentence look like in the end? You have to put it together in your head.',
          'With `std::format` (C++20) you write the sentence as it will look, with holes: `std::format("Hi {}, you have {} messages", name, n)`.',
          'You get back a `std::string`. Print it, store it, send it.',
        ],
        [
          '`std::cout << "Hi " << name << ", you have " << n << " messages"`. قطر عربياته صغيرة. الجملة شكلها إيه في الآخر؟ لازم تركّبها في دماغك.',
          'مع `std::format` (من ‎C++20‎) بتكتب الجملة زي ما هتطلع، وفيها فراغات: `std::format("Hi {}, you have {} messages", name, n)`.',
          'وبترجعلك `std::string`. اطبعها أو خزّنها أو ابعتها.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Holes', 'الفراغات'),
      body: t('`{}` takes the next value. `{0}`, `{1}` take a certain one, as often as you like.', '`{}` بتاخد القيمة اللي عليها الدور. و`{0}` و`{1}` بياخدوا واحدة معينة، وكام مرة زي ما تحب.'),
      code: program('', cpp`std::string name = "Mona";
std::cout << std::format("Hi {}, you have {} messages\n", name, 3);
std::cout << std::format("{0} and {1}, {1} and {0}\n", "Ali", "Nour");

std::string s = std::format("{} is {}", 7 > 5, 2.5);
std::cout << s << " (" << s.size() << " letters)\n";
std::cout << std::format("A brace: {{}}");`, 'format', 'string'),
      after: t('`true` comes out as `true`, not as `1`. And for a real brace you write it twice.', '`true` بتطلع `true` مش `1`. ولو عايز قوس بجد اكتبه مرتين.'),
    },
    {
      id: 'spec',
      kind: 'anatomy',
      title: t('After the colon: how it looks', 'بعد النقطتين: الشكل'),
      body: t('Everything is optional, but the order is fixed.', 'كله اختياري، بس الترتيب ثابت.'),
      parts: [
        { code: '{', name: t('The hole', 'الفراغ'), says: t('A number may stand here: which value.', 'ممكن رقم هنا: أنهي قيمة.') },
        { code: ':', name: t('Now the look', 'دلوقتي الشكل'), says: t('Everything after it describes the look.', 'كل اللي بعدها بيوصف الشكل.') },
        { code: '*>', name: t('Fill and side', 'الحشو والناحية'), says: t('`<` left, `>` right, `^` middle. Before it the character for the gaps.', '`<` شمال، `>` يمين، `^` في النص. وقبلها الحرف اللي بيملا الفراغ.') },
        { code: '8', name: t('Width', 'العرض'), says: t('At least this many characters.', 'على الأقل عدد الحروف ده.') },
        { code: '.2', name: t('Precision', 'الدقة'), says: t('Digits after the point. For text: how many letters at most.', 'أرقام بعد العلامة. وللنص: أقصى عدد حروف.') },
        { code: 'f', name: t('Kind', 'النوع'), says: t('`f` decimal, `x` hexadecimal, `b` binary, `e` with an exponent.', '`f` عشري، `x` ‏hexadecimal، ‏`b` ‏binary، ‏`e` بالأُس.') },
        { code: '}', name: t('Done', 'خلصنا'), says: t('`{:*>8.2f}` for 3.14159 becomes `****3.14`.', '`{:*>8.2f}` لـ 3.14159 بتطلع `****3.14`.') },
      ],
    },
    {
      id: 'table',
      kind: 'watch',
      title: t('A receipt', 'فاتورة'),
      body: t('Columns that line up, with one single line.', 'أعمدة واقفة صح، بسطر واحد بس.'),
      code: program(cpp`struct Item { std::string name; int count; double price; };`, cpp`std::vector<Item> items{{"Tea", 2, 5}, {"Chocolate cake", 1, 42.5}, {"Water", 10, 3.25}};
double total = 0;
for (const auto& [name, count, price] : items) {
  std::cout << std::format("{:<16}{:>3} x {:>6.2f}\n", name, count, price);
  total += count * price;
}
std::cout << std::format("{:->28}\n", "");
std::cout << std::format("{:<16}{:>12.2f}\n", "Total", total);`, 'format', 'string', 'vector'),
      after: t('`setw`, `setprecision`, `fixed`, `left`… all gone. And nothing stays switched on afterwards.', '`setw` و`setprecision` و`fixed` و`left`… كلهم راحوا. ومفيش حاجة بتفضل شغالة وراهم.'),
    },
    {
      id: 'predict',
      kind: 'predict',
      title: t('Read the pattern', 'اقرا القالب'),
      body: t('What comes out?', 'هيطلع إيه؟'),
      code: program('', cpp`std::cout << std::format("[{:04}][{:^5}][{:x}][{:.2}]", 42, "ab", 255, "hello");`, 'format'),
      options: [
        { screen: '[0042][ ab  ][ff][he]', why: t('Zeros up to four, middle in five, hexadecimal, and at most two letters.', 'أصفار لحد أربعة، وفي نص خمسة، و hexadecimal، وحرفين بالكتير.') },
        { screen: '[42][ab][255][hello]', why: t('Everything after the colon changes the look.', 'كل اللي بعد النقطتين بيغيّر الشكل.') },
        { screen: '[4200][  ab ][ff][he]', why: t('Zeros go in front, and the extra space of the middle goes to the right.', 'الأصفار قدام، والمسافة الزيادة بتاعة النص بتروح يمين.') },
      ],
      answer: 0,
    },
    {
      id: 'safe',
      kind: 'predict',
      title: t('One value too few', 'قيمة ناقصة'),
      body: t('Two holes, one value.', 'فراغين وقيمة واحدة.'),
      code: program('', cpp`std::cout << std::format("{} and {}", 1);`, 'format'),
      options: [
        { screen: '1 and ', why: t('It would never leave it silently empty.', 'عمرها ما هتسيبه فاضي وتسكت.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('The pattern is checked **while compiling**, `consteval` from chapter 14. The old `printf` from C would print garbage here.', 'القالب بيتراجع **وقت الـ compile**، ‏`consteval` من فصل 14. الـ `printf` القديمة بتاعة C كانت هتطبع زبالة هنا.') },
      ],
      answer: 1,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('A digital clock', 'ساعة ديجيتال'),
      body: t('Write `clock(seconds)`: `3725` becomes `01:02:05`.', 'اكتب `clock(seconds)`: ‏`3725` تبقى `01:02:05`.'),
      start: program(cpp`std::string clock(int seconds) {
  return "";
}`, 'std::cout << clock(3725);', 'format', 'string'),
      solution: program(cpp`std::string clock(int seconds) {
  return std::format("{:02}:{:02}:{:02}", seconds / 3600, seconds / 60 % 60, seconds % 60);
}`, 'std::cout << clock(3725);', 'format', 'string'),
      hints: [t('`{:02}` means: two characters, filled with zeros.', '`{:02}` معناها: خانتين، والفاضي أصفار.'), t('Hours `seconds / 3600`, minutes `seconds / 60 % 60`, seconds `seconds % 60`.', 'الساعات `seconds / 3600`، والدقايق `seconds / 60 % 60`، والثواني `seconds % 60`.')],
      check: { cases: [{ output: '01:02:05' }], calls: [{ code: 'std::cout << clock(0) << clock(59) << clock(86399);', prints: '00:00:0000:00:5923:59:59' }], uses: [{ code: 'std::format', say: t('Use `std::format`.', 'استخدم `std::format`.') }] },
      done: t('One pattern, and you can see the clock in it.', 'قالب واحد، والساعة باينة فيه.'),
    },
    {
      id: 'print',
      kind: 'terminal',
      title: t('C++23 goes one step further', '‎C++23‎ كمّلت خطوة'),
      body: t('`std::println` prints a pattern straight away and ends the line. No `cout` at all.', '`std::println` بتطبع القالب على طول وبتنهي السطر. من غير `cout` خالص.'),
      files: { 'main.cpp': '#include <print>\n#include <string>\n\nint main() {\n  std::string name = "Mona";\n  std::println("Hi {}, {:.1f}% done", name, 99.5);\n  std::print("same ");\n  std::println("line");\n}\n' },
      commands: [
        { ask: t('Build it as C++23: `g++ -std=c++23 main.cpp -o app -lstdc++exp`', 'ابنيه كـ ‎C++23‎: ‏`g++ -std=c++23 main.cpp -o app -lstdc++exp`'), run: 'g++ -std=c++23 main.cpp -o app -lstdc++exp', prints: '', says: t('`-lstdc++exp`: GCC keeps this young part in a library of its own. On Linux it often works without.', '`-lstdc++exp`: ‏GCC حاطة الجزء الجديد ده في مكتبة لوحده. وعلى Linux غالبًا بيشتغل من غيرها.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'Hi Mona, 99.5% done\nsame line', says: t('The same patterns as `std::format`, checked just as strictly.', 'نفس قوالب `std::format`، وبنفس المراجعة.') },
      ],
      done: t('In a new project with a new compiler: `std::println`. Otherwise `std::cout << std::format(…)`.', 'في مشروع جديد و compiler جديد: `std::println`. غير كده `std::cout << std::format(…)`.'),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('Progress bars', 'أشرطة التقدم'),
      body: t('Write `bar(name, percent)`: the name left in 8 characters, then `[`, ten characters with one `#` per full ten percent and `.` for the rest, `]`, and the percentage right in 4 characters followed by `%`. Expected:\n\n`Physics [#######...]  75%`\n\n`Art     [##########] 100%`', 'اكتب `bar(name, percent)`: الاسم على الشمال في 8 خانات، وبعده `[`، وعشر خانات فيهم `#` لكل عشرة في المية كاملة والباقي `.`، و`]`، والنسبة على اليمين في 4 خانات وبعدها `%`. المتوقع:\n\n`Physics [#######...]  75%`\n\n`Art     [##########] 100%`'),
      start: program('', cpp`std::cout << bar("Physics", 75) << "\n" << bar("Art", 100) << "\n";`, 'format', 'string'),
      solution: program(cpp`std::string bar(const std::string& name, int percent) {
  std::string filled(percent / 10, '#');
  return std::format("{:<8}[{:.<10}]{:>4}%", name, filled, percent);
}`, cpp`std::cout << bar("Physics", 75) << "\n" << bar("Art", 100) << "\n";`, 'format', 'string'),
      hints: [t('`std::string filled(percent / 10, \'#\');` makes the row of `#`.', '`std::string filled(percent / 10, \'#\');` بتعمل صف الـ `#`.'), t('Let `format` add the dots: `{:.<10}` fills with `.` up to ten.', 'خلي `format` تحط النقط: `{:.<10}` بتملا بـ `.` لحد عشرة.')],
      check: { cases: [{ output: 'Physics [#######...]  75%\nArt     [##########] 100%\n' }], calls: [{ code: 'std::cout << bar("C", 0) << bar("Geography", 9);', prints: 'C       [..........]   0%Geography[..........]   9%' }] },
      done: t('Name longer than eight? Then it simply takes more. A width is a minimum, nothing is cut off.', 'الاسم أطول من تمانية؟ هياخد أكتر وخلاص. العرض ده حد أدنى، ومفيش حاجة بتتقص.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::format("… {} …", x)` returns a `std::string`.', '`std::format("… {} …", x)` بترجّع `std::string`.'),
        t('`{:>8}` width and side, `{:.2f}` decimals, `{:04}` zeros, `{:x}` hexadecimal.', '`{:>8}` عرض وناحية، `{:.2f}` كسور، `{:04}` أصفار، `{:x}` ‏hexadecimal.'),
        t('Mistakes in the pattern show up while compiling.', 'الغلط في القالب بيبان وقت الـ compile.'),
        t('C++23: `std::println`.', 'C++23: ‏`std::println`.'),
      ],
      next: t('Next: time, with units that cannot be mixed up.', 'اللي جاي: الوقت، بوحدات ماتتلخبطش.'),
    },
  ],
};
