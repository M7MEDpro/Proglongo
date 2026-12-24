import type { Lesson } from '../types.ts';
import { cpp, main, mainWith, p, program, t } from '../write.ts';

export const nullAndDangling: Lesson = {
  id: 'c7-null',
  title: t('nullptr and dangling pointers', 'nullptr والـ pointers التايهة'),
  shortTitle: 'nullptr & dangling',
  goal: t('Spot the two kinds of bad address before they crash your program.', 'اكشف نوعين العناوين الوحشة قبل ما يوقّعوا برنامجك.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('No address at all', 'مفيش عنوان أصلًا'),
      body: p(
        [
          'Sometimes there is nothing to point at yet: the player has no weapon, the search found nobody. For that there is a special value: `nullptr`, "null pointer".',
          'A null pointer is an empty note. That is perfectly fine, as long as nobody tries to go there. `*p` on a null pointer crashes the program.',
          'Tony Hoare, who invented it in 1965, calls it his "billion-dollar mistake". Half of all crashes you have ever seen were probably this one.',
        ],
        [
          'ساعات مفيش حاجة تشاور عليها لسه: اللاعب مامعاهوش سلاح، والبحث مالقاش حد. عشان كده فيه قيمة مخصوصة: `nullptr`، يعني "null pointer".',
          'الـ null pointer ورقة فاضية. وده عادي جدًا، طول ما محدش بيحاول يروح هناك. ‏`*p` على null pointer بتوقّع البرنامج.',
          'Tony Hoare اللي اخترعها سنة 1965 بيسميها "غلطة المليار دولار". وغالبًا نص البرامج اللي وقعت قدامك في حياتك كان سببها دي.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Ask first', 'اسأل الأول'),
      body: t('A pointer can stand in a condition by itself: null counts as `false`, everything else as `true`.', 'الـ pointer ينفع يتحط في الشرط لوحده: الـ null بيتحسب `false`، وأي حاجة غيره `true`.'),
      code: main`
int sword = 30;
int* weapon = nullptr;

if (weapon) {
  std::cout << "Damage " << *weapon << "\n";
} else {
  std::cout << "Bare hands\n";
}

weapon = &sword;
if (weapon != nullptr) {
  std::cout << "Damage " << *weapon << "\n";
}`,
      after: t('`if (weapon)` and `if (weapon != nullptr)` ask exactly the same thing.', '`if (weapon)` و`if (weapon != nullptr)` بيسألوا نفس السؤال بالظبط.'),
    },
    {
      id: 'crash',
      kind: 'code',
      mode: 'fix',
      title: t('The classic crash', 'الوقعة الكلاسيكية'),
      body: t('`printScore` works for a real score and falls over for a player who has none. Run it, then fix the function. It should print `Score 50` and then `No score`.', '`printScore` شغالة مع سكور حقيقي وبتقع مع لاعب ماعندوش. شغّلها، وبعدين صلّح الدالة. المفروض تطبع `Score 50` وبعدها `No score`.'),
      start: program(cpp`void printScore(const int* score) {
  std::cout << "Score " << *score << "\n";
}`, cpp`int nour = 50;
printScore(&nour);
printScore(nullptr);`),
      solution: program(cpp`void printScore(const int* score) {
  if (score == nullptr) {
    std::cout << "No score\n";
    return;
  }
  std::cout << "Score " << *score << "\n";
}`, cpp`int nour = 50;
printScore(&nour);
printScore(nullptr);`),
      hints: [t('Before the star, check: `if (score == nullptr)`', 'قبل النجمة اتأكد: `if (score == nullptr)`'), t('Print `No score` and leave with `return;`.', 'اطبع `No score` واخرج بـ `return;`.')],
      check: { cases: [{ output: 'Score 50\nNo score' }], calls: [{ code: 'printScore(nullptr); int x = 3; printScore(&x);', prints: 'No score\nScore 3' }] },
      done: t('That is a **guard**: deal with the strange case first, then write the normal one in peace.', 'دي اسمها **guard**: خلّص الحالة الغريبة الأول، وبعدها اكتب العادية وإنت مرتاح.'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('Order matters', 'الترتيب بيفرق'),
      body: t('`&&` stops at the first `false`. So is this safe?', '`&&` بتقف عند أول `false`. يبقى ده أمان؟'),
      code: main`
int* p = nullptr;
if (p != nullptr && *p > 10) {
  std::cout << "big";
} else {
  std::cout << "small or nothing";
}`,
      options: [
        { label: t('It crashes', 'بيقع'), why: t('It would, if the two sides were swapped: `*p > 10 && p != nullptr`.', 'كان هيقع لو الناحيتين معكوسين: `*p > 10 && p != nullptr`.') },
        { screen: 'small or nothing', why: t('`p != nullptr` is false, so `*p` is never looked at. This is the line you will write a thousand times.', '`p != nullptr` طلعت false، فـ `*p` محدش بص عليها أصلًا. والسطر ده هتكتبه ألف مرة.') },
        { screen: 'big', why: t('There is no number to be big.', 'مفيش رقم أصلًا عشان يبقى كبير.') },
      ],
      answer: 1,
    },
    {
      id: 'find',
      kind: 'code',
      mode: 'write',
      title: t('Found, or not', 'لقيناه أو لأ'),
      body: t('Write `find(numbers, wanted)`: return the **address** of the first box that holds `wanted`, or `nullptr` if there is none.\n\n`main` uses it to replace the 7. It should print `4 70 9` and `not here`.', 'اكتب `find(numbers, wanted)`: ترجّع **عنوان** أول صندوق فيه `wanted`، أو `nullptr` لو مفيش.\n\n‏`main` بتستخدمها تبدّل الـ 7. المفروض تطبع `4 70 9` و`not here`.'),
      start: program(cpp`// Write find here`, cpp`std::vector<int> list = {4, 7, 9};
int* seven = find(list, 7);
if (seven) {
  *seven = 70;
}
std::cout << list[0] << " " << list[1] << " " << list[2] << "\n";
if (find(list, 100) == nullptr) {
  std::cout << "not here\n";
}`, 'vector'),
      solution: program(cpp`int* find(std::vector<int>& numbers, int wanted) {
  for (int& n : numbers) {
    if (n == wanted) {
      return &n;
    }
  }
  return nullptr;
}`, cpp`std::vector<int> list = {4, 7, 9};
int* seven = find(list, 7);
if (seven) {
  *seven = 70;
}
std::cout << list[0] << " " << list[1] << " " << list[2] << "\n";
if (find(list, 100) == nullptr) {
  std::cout << "not here\n";
}`, 'vector'),
      hints: [t('Take the vector with `&`, otherwise you point into a copy that dies with the function.', 'خد الـ vector بـ `&`، وإلا هتشاور جوه نسخة بتموت مع الدالة.'), t('Same thing in the loop: `for (int& n : numbers)`, then `return &n;`', 'ونفس الكلام في الـ loop: `for (int& n : numbers)` وبعدها `return &n;`'), t('After the loop: `return nullptr;`', 'بعد الـ loop: `return nullptr;`')],
      check: { cases: [{ output: '4 70 9\nnot here' }], calls: [{ code: 'std::vector<int> v = {5, 5, 1}; *find(v, 5) = 0; std::vector<int> none; std::cout << v[0] << v[1] << (find(none, 1) == nullptr) << (find(v, 1) == &v[2]);', prints: '0511' }] },
      done: t('`nullptr` as "nothing found" is everywhere. A reference could never say that.', '`nullptr` بمعنى "مالقيتش" موجودة في كل حتة. والـ reference عمره ما يقدر يقولها.'),
    },
    {
      id: 'dangling',
      kind: 'idea',
      title: t('Worse than nothing', 'أسوأ من ولا حاجة'),
      body: p(
        [
          'A null pointer at least admits that it is empty. A **dangling** pointer looks healthy, but the box it leads to is gone. You drive to the address, and somebody else lives there now.',
          'It happens when the pointer outlives the box: a local variable whose function ended, a block that closed, a vector that moved to a bigger place.',
          'You cannot test for it. `if (p)` says "yes, there is an address". So you have to avoid it: **the box must live longer than every pointer to it.**',
        ],
        [
          'الـ null pointer على الأقل بيعترف إنه فاضي. الـ **dangling** pointer (التايه) شكله سليم، بس الصندوق اللي بيوصّله مابقاش موجود. تسوق لحد العنوان، تلاقي حد غريب ساكن هناك.',
          'بيحصل لما الـ pointer يعيش أكتر من الصندوق: متغير محلي ودالته خلصت، أو بلوك اتقفل، أو vector عزّل لمكان أكبر.',
          'ومفيش اختبار يكشفه. ‏`if (p)` هتقول "آه فيه عنوان". فلازم تتجنبه: **الصندوق لازم يعيش أكتر من كل pointer بيشاور عليه.**',
        ],
      ),
    },
    {
      id: 'local',
      kind: 'code',
      mode: 'fix',
      title: t('The address of something dead', 'عنوان حاجة ماتت'),
      body: t('`makeScore` returns the address of its own local variable. When the function ends, its boxes are thrown away. Run it and read the message.\n\nThe best fix is boring: return the **value**. It should print `42`.', '`makeScore` بترجّع عنوان متغير محلي بتاعها. ولما الدالة بتخلص صناديقها بتترمي. شغّلها واقرا الرسالة.\n\nوأحسن حل ممل: رجّع **القيمة**. المفروض يطبع `42`.'),
      start: program(cpp`int* makeScore() {
  int score = 42;
  int* p = &score;
  return p;
}`, cpp`int* result = makeScore();
std::cout << *result;`),
      solution: program(cpp`int makeScore() {
  int score = 42;
  return score;
}`, cpp`int result = makeScore();
std::cout << result;`),
      hints: [t('The return type becomes `int`, and `main` stores an `int`.', 'النوع اللي بيرجع يبقى `int`، و`main` تخزّن `int`.')],
      check: { cases: [{ output: '42' }] },
      done: t('In real C++ this often prints 42 on Monday and garbage on Tuesday. That is what makes dangling pointers so nasty.', 'في ‎C++‎ الحقيقي ده ساعات يطبع 42 يوم الاتنين وزبالة يوم التلات. وده اللي بيخلي الـ dangling pointers رخمين كده.'),
    },
    {
      id: 'moved',
      kind: 'code',
      mode: 'fix',
      title: t('The vector moved house', 'الـ vector عزّل'),
      body: t('A vector keeps its items next to each other. When it runs out of room it takes a bigger place, moves everything and leaves the old one. Pointers to the old place are now dangling.\n\nFix the order, so that it prints `Nour 4`.', 'الـ vector بيحط عناصره جنب بعض. ولما المكان يخلص بياخد مكان أكبر وينقل كل حاجة ويسيب القديم. والـ pointers اللي كانت على المكان القديم بقت تايهة.\n\nظبّط الترتيب عشان يطبع `Nour 4`.'),
      start: mainWith('string', 'vector')`
std::vector<std::string> names = {"Nour", "Omar", "Mona"};
std::string* first = &names[0];
names.push_back("Ali");
std::cout << *first << " " << names.size();`,
      solution: mainWith('string', 'vector')`
std::vector<std::string> names = {"Nour", "Omar", "Mona"};
names.push_back("Ali");
std::string* first = &names[0];
std::cout << *first << " " << names.size();`,
      hints: [t('Take the address **after** the vector has stopped growing.', 'خد العنوان **بعد** ما الـ vector يبطّل يكبر.')],
      check: { cases: [{ output: 'Nour 4' }] },
      done: t('Safer still: remember the **place** (`0`), not the address. `names[0]` works wherever the vector lives.', 'والأأمن: افتكر **المكان** (`0`) مش العنوان. `names[0]` شغالة مهما الـ vector عزّل.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Start a pointer with an address or with `nullptr`, never with nothing.', 'ابدأ الـ pointer بعنوان أو بـ `nullptr`، وعمرك ما تسيبه فاضي.'),
        t('`if (p)` before `*p`.', '`if (p)` قبل `*p`.'),
        t('Never return the address of a local variable.', 'ماترجّعش عنوان متغير محلي أبدًا.'),
        t('A growing vector moves, and pointers into it die.', 'الـ vector وهو بيكبر بيعزّل، والـ pointers اللي جواه بتموت.'),
      ],
      next: t('Next: what an array really is.', 'اللي جاي: الـ array في الحقيقة إيه.'),
    },
  ],
};
