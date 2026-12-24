import type { Lesson } from '../types.ts';
import { cpp, files, p, program, t } from '../write.ts';

const GRADE_H = cpp`#pragma once
#include <string>

std::string grade(int points);`;
const GRADE = cpp`#include "grade.h"

std::string grade(int points) {
  if (points >= 85) {
    return "excellent";
  }
  if (points >= 50) {
    return "pass";
  }
  return "fail";
}`;
const GRADE_TESTS = cpp`#include <cassert>
#include <iostream>
#include "grade.h"

int main() {
  assert(grade(100) == "excellent");
  assert(grade(85) == "excellent");
  assert(grade(84) == "pass");
  assert(grade(50) == "pass");
  assert(grade(49) == "fail");
  assert(grade(0) == "fail");
  std::cout << "All tests passed\n";
  return 0;
}`;

export const testing: Lesson = {
  id: 'c6-tests',
  title: t('assert & writing tests', 'assert وكتابة الاختبارات'),
  shortTitle: 'Tests',
  goal: t('Let the computer check your code, every time, in a second.', 'خلي الكمبيوتر يراجع كودك، كل مرة، في ثانية.'),
  xp: 55,
  steps: [
    {
      id: 'why',
      kind: 'idea',
      title: t('Checking by eye gets old', 'المراجعة بالعين بتزهّق'),
      body: p(
        [
          'You write a function, print a few results, and look: seems right. Next week you change one line. Do you check all the old results again? Nobody does.',
          'So write down what you expect **as code**. `assert(half(10) == 5);` means: "I am sure this is true. If not, stop everything and tell me where."',
          'Run it after every change. This is how professionals dare to touch old code.',
        ],
        [
          'بتكتب دالة وتطبع كام نتيجة وتبص: شكلها صح. الأسبوع الجاي بتغيّر سطر. هتراجع كل النتايج القديمة تاني؟ محدش بيعمل كده.',
          'يبقى اكتب اللي متوقعه **ككود**. `assert(half(10) == 5);` معناها: "أنا متأكد إن دي true. لو لأ، وقّف كل حاجة وقولي فين."',
          'وشغّلها بعد كل تغيير. كده المحترفين بيتجرأوا يلمسوا كود قديم.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('When all is well, silence', 'لما كله تمام، سكوت'),
      body: t('`assert` comes from `<cassert>`. Step through: each one asks its question and, if the answer is `true`, simply goes on.', '`assert` جاية من `<cassert>`. امشي خطوة خطوة: كل واحدة بتسأل سؤالها، ولو الإجابة `true` بتكمّل عادي.'),
      code: program(cpp`int half(int x) {
  return x / 2;
}`, cpp`assert(half(10) == 5);
assert(half(0) == 0);
assert(half(7) == 3);
std::cout << "All tests passed";`, 'cassert'),
      after: t('The last line is only reached when every check was true. That is your green light.', 'آخر سطر مش هتوصله إلا لو كل المراجعات true. ده الضوء الأخضر بتاعك.'),
    },
    {
      id: 'alarm',
      kind: 'code',
      mode: 'fix',
      title: t('The alarm goes off', 'جرس الإنذار ضرب'),
      body: t('Run it and read which check failed. The tests are right, so fix the **function**: `biggest` returns the largest of three numbers.', 'شغّلها واقرا أنهي check وقع. الاختبارات صح، فصلّح **الدالة**: `biggest` بترجّع أكبر رقم من تلاتة.'),
      start: program(cpp`int biggest(int a, int b, int c) {
  if (a > b && a > c) {
    return a;
  }
  if (b > c) {
    return b;
  }
  return a;
}`, cpp`assert(biggest(9, 2, 3) == 9);
assert(biggest(1, 8, 3) == 8);
assert(biggest(1, 2, 7) == 7);
assert(biggest(5, 5, 1) == 5);
std::cout << "All tests passed";`, 'cassert'),
      solution: program(cpp`int biggest(int a, int b, int c) {
  if (a > b && a > c) {
    return a;
  }
  if (b > c) {
    return b;
  }
  return c;
}`, cpp`assert(biggest(9, 2, 3) == 9);
assert(biggest(1, 8, 3) == 8);
assert(biggest(1, 2, 7) == 7);
assert(biggest(5, 5, 1) == 5);
std::cout << "All tests passed";`, 'cassert'),
      hints: [t('The third check fails: 7 is the last number. What is returned at the end?', 'المراجعة التالتة وقعت: 7 هو آخر رقم. إيه اللي بيرجع في الآخر؟')],
      check: { cases: [{ output: 'All tests passed' }], calls: [{ code: 'std::cout << biggest(4, 4, 9) << biggest(3, 3, 3) << biggest(-5, -2, -9);', prints: '93-2' }] },
      done: t('The first two checks passed. Without the third, this bug would have gone home with you.', 'أول اتنين عدّوا. ومن غير التالتة الـ bug دي كانت هتروّح معاك البيت.'),
    },
    {
      id: 'message',
      kind: 'anatomy',
      title: t('What it prints on your computer', 'بتطبع إيه على جهازك'),
      body: t('On Linux a failed check looks like this. On Windows and Mac the same facts come in another order.', 'على Linux المراجعة اللي وقعت شكلها كده. على Windows وMac نفس المعلومات بترتيب تاني.'),
      parts: [
        { code: 'main.cpp:', name: t('File', 'الملف'), says: t('Where the check is written.', 'المراجعة مكتوبة فين.') },
        { code: '18: ', name: t('Line', 'السطر'), says: t('Go there, and then into the function it calls.', 'روح هناك، وبعدها للدالة اللي بيناديها.') },
        { code: 'int main(): ', name: t('Function', 'الدالة'), says: t('Which function contained the check.', 'المراجعة كانت جوه أنهي دالة.') },
        { code: "Assertion `biggest(1, 2, 7) == 7' failed.", name: t('Your own words', 'كلامك إنت'), says: t('The question exactly as you typed it. The program ends right here.', 'السؤال زي ما كتبته بالظبط. والبرنامج بينتهي هنا.') },
      ],
    },
    {
      id: 'edges',
      kind: 'idea',
      title: t('Which values to try', 'تجرّب أنهي قيم'),
      body: p(
        [
          'You cannot test every number. But bugs like to live in certain places:',
          '- **A normal case**, so you know the basics work.\n- **The edges**: if 50 is a pass, try 50 **and** 49.\n- **Nothing**: 0, an empty text, an empty list.\n- **One**: a list with a single item.\n- **Strange but possible**: negative numbers, all equal, already sorted, backwards.',
          'And each time you find a bug by accident, first write a test that fails because of it. Then fix it. That bug can never come back unnoticed.',
        ],
        [
          'مش هتقدر تجرّب كل الأرقام. بس الـ bugs بتحب تسكن في أماكن معينة:',
          '- **حالة عادية**، عشان تعرف إن الأساس شغال.\n- **الحدود**: لو الـ 50 نجاح، جرّب 50 **و**49.\n- **ولا حاجة**: صفر، أو نص فاضي، أو قايمة فاضية.\n- **واحد**: قايمة فيها عنصر واحد.\n- **غريب بس ممكن**: أرقام سالبة، أو كلهم زي بعض، أو مترتبين أصلًا، أو بالعكس.',
          'وكل ما تلاقي bug بالصدفة، اكتب الأول test بيقع بسببها. وبعدها صلّحها. كده الـ bug دي عمرها ما هترجع من غير ما تعرف.',
        ],
      ),
    },
    {
      id: 'tests-first',
      kind: 'code',
      mode: 'write',
      title: t('Tests first', 'الاختبارات الأول'),
      body: t('The tests are ready, the function is not. They say everything you need to know: `clamp` keeps a number between a lowest and a highest value. Write it until the program says `All tests passed`.', 'الاختبارات جاهزة والدالة لأ. وهي بتقولك كل اللي محتاجه: `clamp` بتخلي الرقم بين أقل قيمة وأعلى قيمة. اكتبها لحد ما البرنامج يقول `All tests passed`.'),
      start: program(cpp`int clamp(int x, int low, int high) {
  return 0;
}`, cpp`assert(clamp(5, 0, 10) == 5);
assert(clamp(-3, 0, 10) == 0);
assert(clamp(99, 0, 10) == 10);
assert(clamp(0, 0, 10) == 0);
assert(clamp(10, 0, 10) == 10);
std::cout << "All tests passed";`, 'cassert'),
      solution: program(cpp`int clamp(int x, int low, int high) {
  if (x < low) {
    return low;
  }
  if (x > high) {
    return high;
  }
  return x;
}`, cpp`assert(clamp(5, 0, 10) == 5);
assert(clamp(-3, 0, 10) == 0);
assert(clamp(99, 0, 10) == 10);
assert(clamp(0, 0, 10) == 0);
assert(clamp(10, 0, 10) == 10);
std::cout << "All tests passed";`, 'cassert'),
      hints: [t('Too small? Return `low`. Too big? Return `high`.', 'صغير أوي؟ رجّع `low`. كبير أوي؟ رجّع `high`.'), t('Otherwise return `x`.', 'غير كده رجّع `x`.')],
      check: { cases: [{ output: 'All tests passed' }], calls: [{ code: 'std::cout << clamp(7, 20, 30) << " " << clamp(-7, -5, -1) << " " << clamp(4, 4, 4);', prints: '20 -5 4' }] },
      done: t('Writing the tests before the code is called **test-driven development**, TDD for short.', 'لما تكتب الاختبارات قبل الكود ده اسمه **test-driven development**، أو TDD.'),
    },
    {
      id: 'missing-test',
      kind: 'code',
      mode: 'fix',
      title: t('A test that was forgotten', 'اختبار محدش كتبه'),
      body: t('All tests pass, and still there is a bug: `isLeap(1900)` should be `false`. Add the missing check to `main`, see it fail, then fix the function.\n\nA leap year can be divided by 4. But a year that can be divided by 100 is not one, unless it can also be divided by 400.', 'كل الاختبارات ناجحة، ومع ذلك فيه bug: `isLeap(1900)` المفروض `false`. ضيف المراجعة الناقصة في `main`، وشوفها وهي بتقع، وبعدها صلّح الدالة.\n\nالسنة الكبيسة بتقبل القسمة على 4. بس اللي بتقبل القسمة على 100 مش كبيسة، إلا لو بتقبل على 400 كمان.'),
      start: program(cpp`bool isLeap(int year) {
  return year % 4 == 0;
}`, cpp`assert(isLeap(2024));
assert(!isLeap(2023));
assert(isLeap(2000));
std::cout << "All tests passed";`, 'cassert'),
      solution: program(cpp`bool isLeap(int year) {
  if (year % 400 == 0) {
    return true;
  }
  if (year % 100 == 0) {
    return false;
  }
  return year % 4 == 0;
}`, cpp`assert(isLeap(2024));
assert(!isLeap(2023));
assert(isLeap(2000));
assert(!isLeap(1900));
std::cout << "All tests passed";`, 'cassert'),
      hints: [t('The check: `assert(!isLeap(1900));`', 'المراجعة: `assert(!isLeap(1900));`'), t('In the function, ask about 400 first, then 100, then 4.', 'في الدالة اسأل عن 400 الأول، وبعدها 100، وبعدها 4.')],
      check: {
        cases: [{ output: 'All tests passed' }],
        uses: [{ code: ['isLeap(1900)', 'isLeap(1900) == false'], say: t('Add a check for 1900 to `main`.', 'ضيف مراجعة لسنة 1900 في `main`.') }],
        calls: [{ code: 'std::cout << isLeap(1900) << isLeap(2100) << isLeap(1600) << isLeap(2028);', prints: '0011' }],
      },
      done: t('Passing tests do not prove that there are no bugs. They prove that **these** cases work.', 'نجاح الاختبارات مش دليل إن مفيش bugs. ده دليل إن الحالات **دي** شغالة.'),
    },
    {
      id: 'own-file',
      kind: 'terminal',
      title: t('Tests get their own program', 'الاختبارات ليها برنامج لوحدها'),
      body: t('In a real project the tests live in their own file with their own `main`. The function stays in `grade.cpp`, and both programs use it.', 'في المشروع الحقيقي الاختبارات في ملف لوحدها بـ `main` بتاعتها. والدالة بتفضل في `grade.cpp`، والبرنامجين بيستخدموها.'),
      files: { 'tests.cpp': `${GRADE_TESTS}\n`, 'grade.h': `${GRADE_H}\n`, 'grade.cpp': `${GRADE}\n`, 'main.cpp': cpp`#include <iostream>
#include "grade.h"

int main() {
  std::cout << grade(72) << "\n";
  return 0;
}
` },
      commands: [
        { ask: t('Build the tests: `tests.cpp` and `grade.cpp` into `tests`', 'ابني الاختبارات: `tests.cpp` و`grade.cpp` في `tests`'), run: 'g++ tests.cpp grade.cpp -o tests', also: 'g\\+\\+ (?:grade\\.cpp tests\\.cpp -o tests|-o tests tests\\.cpp grade\\.cpp|-o tests grade\\.cpp tests\\.cpp)', prints: '', says: t('Not `main.cpp`: a program can only have one `main`.', 'من غير `main.cpp`: البرنامج مالوش غير `main` واحدة.') },
        { ask: t('Run them', 'شغّلها'), run: './tests', prints: 'All tests passed', says: t('Green. Now you may build the real thing.', 'أخضر. دلوقتي ابني البرنامج الحقيقي.') },
        { ask: t('Build the program: `main.cpp` and `grade.cpp` into `app`', 'ابني البرنامج: `main.cpp` و`grade.cpp` في `app`'), run: 'g++ main.cpp grade.cpp -o app', also: 'g\\+\\+ (?:grade\\.cpp main\\.cpp -o app|-o app main\\.cpp grade\\.cpp|-o app grade\\.cpp main\\.cpp)', prints: '', says: t('The same `grade.cpp`, tested a moment ago.', 'نفس `grade.cpp` اللي لسه مختبرينه.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'pass', says: t('Tested and working.', 'متجرّب وشغال.') },
      ],
      done: t('This is why logic belongs in its own `.cpp` and not in `main`. You cannot test what is stuck inside `main`.', 'عشان كده المنطق مكانه `.cpp` لوحده مش `main`. اللي محبوس جوه `main` ماينفعش تختبره.'),
    },
    {
      id: 'not-for-users',
      kind: 'idea',
      title: t('assert is not for users', 'assert مش للمستخدمين'),
      body: p(
        [
          '`assert` is for things that can only be wrong if **the programmer** made a mistake.',
          'A user who types a wrong age is not a mistake in your code, it is Tuesday. Handle that with an `if` and a friendly message.',
          'There is a technical reason too: with the flag `-DNDEBUG`, used for finished programs, every `assert` vanishes. So never put real work inside one: `assert(save());` would not save any more.',
        ],
        [
          '`assert` للحاجات اللي ماتبقاش غلط إلا لو **المبرمج** غلط.',
          'المستخدم اللي كتب سن غلط دي مش غلطة في كودك، ده يوم عادي. اتعامل معاها بـ `if` ورسالة لطيفة.',
          'وفيه سبب تقني كمان: مع `-DNDEBUG`، اللي بتتستخدم للبرامج النهائية، كل `assert` بتختفي. فاوعى تحط شغل حقيقي جواها: `assert(save());` مش هتعمل save ساعتها.',
        ],
      ),
      code: program(cpp`double pricePerPerson(double bill, int people) {
  assert(people > 0);
  return bill / people;
}`, cpp`int people = 4;
if (people <= 0) {
  std::cout << "Nobody is paying?";
} else {
  std::cout << pricePerPerson(200, people);
}`, 'cassert'),
    },
    {
      id: 'project',
      kind: 'code',
      mode: 'write',
      title: t('Make them all pass', 'خليهم كلهم ينجحوا'),
      body: t('`isPalindrome(text)` answers: is the text the same backwards? The tests in `tests.cpp` are ready. Write the function in `text.cpp`.', '`isPalindrome(text)` بتجاوب: النص بيتقري زي بعضه من الناحيتين؟ الاختبارات في `tests.cpp` جاهزة. اكتب الدالة في `text.cpp`.'),
      start: files({
        'text.cpp': '#include "text.h"\n\nbool isPalindrome(const std::string& text) {\n  return true;\n}',
        'text.h': '#pragma once\n#include <string>\n\nbool isPalindrome(const std::string& text);',
        'tests.cpp': cpp`#include <cassert>
#include <iostream>
#include "text.h"

int main() {
  assert(isPalindrome("level"));
  assert(isPalindrome("abba"));
  assert(isPalindrome("x"));
  assert(isPalindrome(""));
  assert(!isPalindrome("hello"));
  assert(!isPalindrome("abca"));
  std::cout << "All tests passed";
  return 0;
}`,
      }),
      solution: files({
        'text.cpp': cpp`#include "text.h"

bool isPalindrome(const std::string& text) {
  for (int i = 0; i < static_cast<int>(text.size()) / 2; i++) {
    if (text[i] != text[text.size() - 1 - i]) {
      return false;
    }
  }
  return true;
}`,
        'text.h': '#pragma once\n#include <string>\n\nbool isPalindrome(const std::string& text);',
        'tests.cpp': cpp`#include <cassert>
#include <iostream>
#include "text.h"

int main() {
  assert(isPalindrome("level"));
  assert(isPalindrome("abba"));
  assert(isPalindrome("x"));
  assert(isPalindrome(""));
  assert(!isPalindrome("hello"));
  assert(!isPalindrome("abca"));
  std::cout << "All tests passed";
  return 0;
}`,
      }),
      hints: [t('Compare the first with the last character, the second with the one before the last, and so on.', 'قارن أول حرف بآخر حرف، والتاني باللي قبل الأخير، وهكذا.'), t('The partner of `text[i]` is `text[text.size() - 1 - i]`.', 'اللي قصاد `text[i]` هو `text[text.size() - 1 - i]`.')],
      check: { cases: [{ output: 'All tests passed' }], calls: [{ code: 'std::cout << isPalindrome("racecar") << isPalindrome("ab") << isPalindrome("abcda");', prints: '100' }] },
      done: t('Notice how the empty text and `x` were in the tests. Those are the edges.', 'خد بالك إن النص الفاضي و`x` كانوا في الاختبارات. دول الحدود.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`assert(question);` stops the program when the answer is `false`.', '`assert(question);` بتوقف البرنامج لو الإجابة `false`.'),
        t('Test the normal case, the edges, nothing and one.', 'اختبر الحالة العادية والحدود وولا حاجة وواحد.'),
        t('Bug found? Write the failing test first.', 'لقيت bug؟ اكتب الاختبار اللي بيقع الأول.'),
        t('`assert` for programmers, `if` for users.', '`assert` للمبرمجين، و`if` للمستخدمين.'),
      ],
      next: t('Next: build a big project with one command.', 'اللي جاي: تبني مشروع كبير بأمر واحد.'),
    },
  ],
};
