import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const STUDENT = cpp`struct Student {
  std::string name;
  int grade = 0;
};`;
const CLASS = cpp`std::vector<Student> all = {{"Nour", 91}, {"Ali", 58}, {"Mona", 97}};`;

export const structsInLists: Lesson = {
  id: 'c8-struct-use',
  title: t('Lists of your own things', 'قوايم من حاجاتك'),
  shortTitle: 'Structs in vectors',
  goal: t('Put structs into vectors, hand them to functions, and get them back.', 'حط structs في vectors، وابعتهم لدوال، ورجّعهم منها.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Two lists that drift apart', 'قايمتين بيبعدوا عن بعض'),
      body: p(
        [
          'Names in one vector, grades in another, and place 3 in both means the same student. That works until you sort one of them. Suddenly everybody has the grade of somebody else, and no compiler in the world warns you.',
          'One vector **of students** cannot fall apart like that. Name and grade travel together.',
        ],
        [
          'الأسامي في vector، والدرجات في vector تاني، والمكان رقم 3 في الاتنين بتاع نفس الطالب. ماشية لحد ما ترتّب واحدة فيهم. فجأة كل واحد معاه درجة حد تاني، ومفيش compiler في الدنيا هينبّهك.',
          'لكن vector واحد **من الطلبة** مستحيل يتفكك كده. الاسم والدرجة بيتحركوا مع بعض.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('A vector of students', 'vector من الطلبة'),
      body: t('Each box of the vector now holds a whole student. First pick the place, then the member: `all[1].grade`.', 'كل صندوق في الـ vector بقى جواه طالب كامل. اختار المكان الأول وبعدها العضو: `all[1].grade`.'),
      code: program(STUDENT, cpp`${CLASS}
all[1].grade += 5;
all.push_back({"Omar", 70});
for (const Student& s : all) {
  std::cout << s.name << ": " << s.grade << "\n";
}`, 'string', 'vector'),
      after: t('`push_back({"Omar", 70})` builds a student right there. The vector knows its boxes are students, so the braces are enough.', '`push_back({"Omar", 70})` بتعمل طالب في ساعتها. الـ vector عارف إن صناديقه طلبة، فالأقواس كفاية.'),
    },
    {
      id: 'copy',
      kind: 'predict',
      title: t('A kind teacher', 'مدرّس طيب'),
      body: t('The teacher gives everybody 10 points. Do they arrive?', 'المدرّس بيدي كل واحد 10 درجات. هيوصلوا؟'),
      code: program(STUDENT, cpp`${CLASS}
for (Student s : all) {
  s.grade += 10;
}
std::cout << all[1].grade;`, 'string', 'vector'),
      options: [
        { screen: '68', why: t('That needs `Student& s`. Here `s` is a copy of each student.', 'دي محتاجة `Student& s`. هنا `s` نسخة من كل طالب.') },
        { screen: '58', why: t('`Student s` copies each student, changes the copy and throws it away. The same trap as with numbers, only copying is more expensive now.', '`Student s` بتنسخ كل طالب، وتغيّر النسخة، وترميها. نفس فخ الأرقام، بس النسخ بقى أغلى دلوقتي.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('It is perfectly legal, and that is what makes it dangerous.', 'ده قانوني تمامًا، وده اللي بيخليه خطر.') },
      ],
      answer: 1,
    },
    {
      id: 'params',
      kind: 'anatomy',
      stacked: true,
      title: t('Three ways to hand one over', '3 طرق تسلّم بيهم'),
      body: t('The same rules you know from strings and vectors.', 'نفس القواعد اللي تعرفها من الـ strings والـ vectors.'),
      parts: [
        { code: 'void show(const Student& s)', name: t('Only look', 'بص بس'), says: t('The usual one. No copy, and it cannot change anything.', 'دي المعتادة. من غير نسخ، ومش هتقدر تغيّر حاجة.') },
        { code: 'void raise(Student& s)', name: t('Change it', 'غيّره'), says: t('Works on the original of the caller.', 'بتشتغل على الأصلي بتاع اللي نادى.') },
        { code: 'Student best(const std::vector<Student>& all)', name: t('Give one back', 'رجّع واحد'), says: t('A function returns only one value. But that one value may be a struct with ten members inside.', 'الدالة بترجّع قيمة واحدة بس. لكن القيمة الواحدة دي ممكن تبقى struct جواها عشر أعضاء.') },
      ],
    },
    {
      id: 'best',
      kind: 'code',
      mode: 'write',
      title: t('The best of the class', 'الأول على الفصل'),
      body: t('Write `best(all)`: return the student with the highest grade. The first one wins a tie. The list is never empty. It prints `Mona 97`.', 'اكتب `best(all)`: رجّع الطالب صاحب أعلى درجة. ولو اتعادلوا الأول هو اللي يكسب. والقايمة عمرها ما بتبقى فاضية. الناتج `Mona 97`.'),
      start: program(cpp`${STUDENT}

Student best(const std::vector<Student>& all) {
  return all[0];
}`, cpp`${CLASS}
Student top = best(all);
std::cout << top.name << " " << top.grade;`, 'string', 'vector'),
      solution: program(cpp`${STUDENT}

Student best(const std::vector<Student>& all) {
  Student top = all[0];
  for (const Student& s : all) {
    if (s.grade > top.grade) top = s;
  }
  return top;
}`, cpp`${CLASS}
Student top = best(all);
std::cout << top.name << " " << top.grade;`, 'string', 'vector'),
      hints: [t('Start with `Student top = all[0];`', 'ابدأ بـ `Student top = all[0];`'), t('In the loop: `if (s.grade > top.grade) top = s;`', 'جوه الـ loop: `if (s.grade > top.grade) top = s;`')],
      check: { cases: [{ output: 'Mona 97' }], calls: [{ code: 'Student a = best({{"A", 5}, {"B", 9}, {"C", 9}}); Student b = best({{"Z", -3}, {"Y", -8}}); std::cout << a.name << a.grade << b.name << b.grade;', prints: 'B9Z-3' }] },
      done: t('Assigning a whole struct in one line: `top = s`. No name forgotten, no grade mixed up.', 'نسخت struct كاملة في سطر: `top = s`. من غير ما تنسى الاسم أو تلخبط الدرجة.'),
    },
    {
      id: 'result',
      kind: 'code',
      mode: 'write',
      title: t('Two answers from one function', 'إجابتين من دالة واحدة'),
      body: t('In chapter 4 a function could give back only one value. Here is the clean way out: a small struct for the answer.\n\nWrite `range(numbers)` so that it returns a `Range` with the smallest and the largest number. It prints `2 to 9`.', 'في فصل 4 الدالة كانت بترجّع قيمة واحدة بس. والحل النضيف أهو: struct صغيرة للإجابة.\n\nاكتب `range(numbers)` بحيث ترجّع `Range` فيها أصغر وأكبر رقم. الناتج `2 to 9`.'),
      start: program(cpp`struct Range {
  int low = 0;
  int high = 0;
};

Range range(const std::vector<int>& numbers) {
  Range r;

  return r;
}`, cpp`Range r = range({4, 9, 2, 7});
std::cout << r.low << " to " << r.high;`, 'vector'),
      solution: program(cpp`struct Range {
  int low = 0;
  int high = 0;
};

Range range(const std::vector<int>& numbers) {
  Range r{numbers[0], numbers[0]};
  for (int n : numbers) {
    if (n < r.low) r.low = n;
    if (n > r.high) r.high = n;
  }
  return r;
}`, cpp`Range r = range({4, 9, 2, 7});
std::cout << r.low << " to " << r.high;`, 'vector'),
      hints: [t('Do not start at 0. All numbers could be above it, or below.', 'ماتبدأش من 0. ممكن كل الأرقام تبقى أكبر منه أو أصغر.'), t('`Range r{numbers[0], numbers[0]};`, then compare every number with both.', '`Range r{numbers[0], numbers[0]};` وبعدها قارن كل رقم بالاتنين.')],
      check: { cases: [{ output: '2 to 9' }], calls: [{ code: 'Range a = range({-5, -2, -9}); Range b = range({3}); std::cout << a.low << a.high << b.low << b.high;', prints: '-9-233' }] },
      done: t('The caller reads `r.low` and `r.high`. Nobody has to remember which one came first.', 'اللي نادى بيقرا `r.low` و`r.high`. ومحدش محتاج يفتكر مين فيهم الأول.'),
    },
    {
      id: 'unpack',
      kind: 'watch',
      title: t('Unpack it on arrival', 'فكّه أول ما يوصل'),
      body: t('`auto [low, high]` takes a struct apart into two names, in the order of the members. It is called a **structured binding**.', '`auto [low, high]` بتفك الـ struct لاسمين، بترتيب الأعضاء. اسمها **structured binding**.'),
      code: program(cpp`struct Range {
  int low = 0;
  int high = 0;
};

Range around(int n) {
  return {n - 1, n + 1};
}`, cpp`auto [low, high] = around(10);
std::cout << low << " " << high << "\n";
std::cout << high - low;`),
      after: t('Look at `return {n - 1, n + 1};`. The function promised a `Range`, so the braces know what to build.', 'بص على `return {n - 1, n + 1};`. الدالة وعدت بـ `Range`، فالأقواس عارفة هتبني إيه.'),
    },
    {
      id: 'sort',
      kind: 'code',
      mode: 'write',
      title: t('Sort them your way', 'رتّبهم بطريقتك'),
      body: t('`std::sort` can compare numbers, but which of two students is "smaller"? Only you can say. Give it a function that answers: **does `a` come before `b`?**\n\nWrite `higherFirst` so the best grade comes first. Expected: `Mona Nour Ali `.', '`std::sort` بتعرف تقارن أرقام، بس مين "الأصغر" في طالبين؟ إنت بس اللي تقول. اديها دالة بتجاوب: **هل `a` ييجي قبل `b`؟**\n\nاكتب `higherFirst` بحيث أعلى درجة تيجي الأول. الناتج: `Mona Nour Ali `.'),
      start: program(cpp`${STUDENT}

// Write higherFirst here`, cpp`${CLASS}
std::sort(all.begin(), all.end(), higherFirst);
for (const Student& s : all) {
  std::cout << s.name << " ";
}`, 'string', 'vector', 'algorithm'),
      solution: program(cpp`${STUDENT}

bool higherFirst(const Student& a, const Student& b) {
  return a.grade > b.grade;
}`, cpp`${CLASS}
std::sort(all.begin(), all.end(), higherFirst);
for (const Student& s : all) {
  std::cout << s.name << " ";
}`, 'string', 'vector', 'algorithm'),
      hints: [t('It returns `bool` and takes two `const Student&`.', 'بترجّع `bool` وبتاخد 2 من `const Student&`.'), t('`return a.grade > b.grade;`', '`return a.grade > b.grade;`')],
      check: { cases: [{ output: 'Mona Nour Ali' }], calls: [{ code: 'Student a{"A", 5}, b{"B", 6}; std::cout << higherFirst(a, b) << higherFirst(b, a) << higherFirst(a, a);', prints: '010' }] },
      done: t('Never use `>=` in such a function. Two equal students must both answer "no", otherwise `std::sort` may crash.', 'عمرك ما تستخدم `>=` في دالة زي دي. الطالبين المتساويين لازم الإجابة تبقى "لا" في الاتجاهين، وإلا `std::sort` ممكن تقع.'),
    },
    {
      id: 'compare',
      kind: 'predict',
      title: t('Are these two equal?', 'الاتنين دول متساويين؟'),
      body: t('Two points with the same numbers.', 'نقطتين بنفس الأرقام.'),
      code: program(cpp`struct Point {
  int x = 0;
  int y = 0;
};`, cpp`Point a{1, 2};
Point b{1, 2};
std::cout << (a == b);`),
      options: [
        { screen: '1', why: t('It would make sense, but nobody told the compiler what "equal" means for a `Point`.', 'منطقية، بس محدش قال للـ compiler يعني إيه "متساويين" في الـ `Point`.') },
        { screen: '0', why: t('It never gets that far.', 'مش بيوصل لحد هناك أصلًا.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('Copying works by itself, comparing does not. You could write a function `same(a, b)`. In a few lessons you will teach `==` itself.', 'النسخ بيشتغل لوحده، المقارنة لأ. ممكن تكتب دالة `same(a, b)`. وبعد كام درس هتعلّم `==` نفسها.') },
      ],
      answer: 2,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('One vector of structs instead of many vectors side by side.', 'vector واحد من structs بدل كذا vector جنب بعض.'),
        t('`const Student&` to look, `Student&` to change, also in loops.', '`const Student&` للفرجة، و`Student&` للتغيير، وفي الـ loops برضه.'),
        t('Return a struct when there is more than one answer.', 'رجّع struct لما يبقى فيه أكتر من إجابة.'),
        t('`std::sort` with a function that answers "does `a` come first?".', '`std::sort` مع دالة بتجاوب "هل `a` ييجي الأول؟".'),
      ],
      next: t('Next: things that can do something themselves.', 'اللي جاي: حاجات بتعرف تعمل حاجة بنفسها.'),
    },
  ],
};
