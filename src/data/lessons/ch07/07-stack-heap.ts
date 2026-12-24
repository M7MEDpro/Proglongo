import type { Lesson } from '../types.ts';
import { cpp, main, p, program, t } from '../write.ts';

export const stackAndHeap: Lesson = {
  id: 'c7-heap',
  title: t('The stack, the heap and new', 'الـ stack والـ heap وnew'),
  shortTitle: 'Stack & heap',
  goal: t('Know the two places where variables live, and create one that outlives its function.', 'اعرف المكانين اللي المتغيرات بتعيش فيهم، واعمل واحد يعيش بعد ما دالته تخلص.'),
  xp: 60,
  steps: [
    {
      id: 'stack',
      kind: 'idea',
      title: t('A pile of plates', 'رصّة أطباق'),
      body: p(
        [
          'Every variable so far lived on the **stack**. Think of a pile of plates: when a function is called, a plate with its variables goes on top. When it returns, the plate is taken away with everything on it.',
          'It is extremely fast and nobody has to clean up. But it has two limits: the boxes **die with their function**, and the pile is small, a few megabytes. Endless recursion piles up plates until it falls over. That is the real *stack overflow*, the one the website is named after.',
        ],
        [
          'كل المتغيرات لحد دلوقتي عاشت على الـ **stack**. تخيل رصّة أطباق: لما دالة تتنادى، طبق بمتغيراتها بيتحط فوق. ولما ترجع، الطبق بيتشال بكل اللي عليه.',
          'سريع جدًا، ومحدش محتاج ينضف. بس ليه حدّين: الصناديق **بتموت مع دالتها**، والرصّة صغيرة، كام ميجا. والـ recursion اللي مابيخلصش بيرص أطباق لحد ما تقع. وده الـ *stack overflow* الأصلي اللي الموقع متسمي عليه.',
        ],
      ),
    },
    {
      id: 'plates',
      kind: 'watch',
      title: t('Watch the plates', 'اتفرج على الأطباق'),
      body: t('Step through and look at the memory: `area` gets its own plate, and it is gone after the `return`.', 'امشي خطوة خطوة وبص على الذاكرة: `area` بتاخد طبق لوحدها، وبيختفي بعد الـ `return`.'),
      code: program(cpp`int area(int w, int h) {
  int result = w * h;
  return result;
}`, cpp`int room = area(4, 5);
int hall = area(10, 6);
std::cout << room + hall;`),
      after: t('Both calls got a fresh plate. `result` from the first call no longer exists during the second one.', 'كل نداء خد طبق جديد. و`result` بتاع أول نداء مش موجود أصلًا وقت التاني.'),
    },
    {
      id: 'heap',
      kind: 'idea',
      title: t('The warehouse next door', 'المخزن اللي جنبنا'),
      body: p(
        [
          'The other place is the **heap**: a huge warehouse. You can rent a box there at any time, of any size, and it stays yours until **you** give it back. No function takes it away.',
          '`new int(5)` rents a box, puts 5 in it, and gives you the only thing you get: its **address**. Boxes on the heap have no name. Lose the address, and you will never find that box again.',
          '`delete p` gives it back.',
        ],
        [
          'المكان التاني هو الـ **heap**: مخزن ضخم. تقدر تأجّر فيه صندوق في أي وقت وبأي حجم، ويفضل بتاعك لحد ما **إنت** ترجّعه. مفيش دالة هتاخده منك.',
          '`new int(5)` بتأجّر صندوق، وتحط فيه 5، وتديك الحاجة الوحيدة اللي بتاخدها: **عنوانه**. الصناديق اللي على الـ heap مالهاش أسماء. لو ضيّعت العنوان، عمرك ما هتلاقي الصندوق ده تاني.',
          '`delete p` بترجّعه.',
        ],
      ),
    },
    {
      id: 'rent',
      kind: 'watch',
      title: t('Rent, use, give back', 'أجّر، استخدم، رجّع'),
      body: t('A new part shows up in the memory panel: the heap. Watch the box appear and disappear, while `p` itself stays on the stack.', 'هيظهر جزء جديد في الذاكرة: الـ heap. اتفرج على الصندوق وهو بيظهر ويختفي، و`p` نفسه قاعد على الـ stack.'),
      code: main`
int* p = new int(5);
*p = *p + 1;
std::cout << *p << "\n";
delete p;
p = nullptr;
std::cout << "given back\n";`,
      after: t('`delete p` gives back the **box**, not the pointer. `p` still holds the old address, so we set it to `nullptr` to be honest about it.', '`delete p` بترجّع **الصندوق** مش الـ pointer. و`p` لسه شايل العنوان القديم، فبنخليه `nullptr` عشان نبقى صرحا.'),
    },
    {
      id: 'outlive',
      kind: 'code',
      mode: 'fix',
      title: t('A box that survives', 'صندوق بيعيش'),
      body: t('You know this bug: the address of a local variable. This time the box really has to outlive the function. Let `makePlayer` rent it on the heap.\n\nIt should print `100`. `main` already gives it back.', 'إنت عارف الـ bug ده: عنوان متغير محلي. بس المرة دي الصندوق فعلًا لازم يعيش بعد الدالة. خلي `makePlayer` تأجّره من الـ heap.\n\nالمفروض يطبع `100`. و`main` أصلًا بترجّعه.'),
      start: program(cpp`int* makePlayer() {
  int health = 100;
  int* address = &health;
  return address;
}`, cpp`int* player = makePlayer();
std::cout << *player;
delete player;`),
      solution: program(cpp`int* makePlayer() {
  return new int(100);
}`, cpp`int* player = makePlayer();
std::cout << *player;
delete player;`),
      hints: [t('`return new int(100);` is all you need.', '`return new int(100);` هي كل اللي محتاجه.')],
      check: { cases: [{ output: '100' }], uses: [{ code: 'new int', say: t('Take the box from the heap with `new int`.', 'خد الصندوق من الـ heap بـ `new int`.') }] },
      done: t('One function rented it, another gave it back. Now think of a program with a thousand of these, and you know why chapter 9 exists.', 'دالة أجّرته ودالة تانية رجّعته. تخيل بقى برنامج فيه ألف واحد من دول، وهتعرف فصل 9 معمول ليه.'),
    },
    {
      id: 'array',
      kind: 'anatomy',
      stacked: true,
      title: t('A whole row of boxes', 'صف صناديق كامل'),
      body: t('A plain array needs its size before the program runs. On the heap the size may be a variable.', 'الـ array العادية لازم حجمها يبقى معروف قبل التشغيل. على الـ heap الحجم ينفع يبقى متغير.'),
      parts: [
        { code: 'int* a = new int[n];', name: t('Rent a row', 'أجّر صف'), says: t('`n` boxes next to each other. You get the address of the first. They hold garbage until you fill them.', '`n` صناديق جنب بعض. وبتاخد عنوان أولهم. وفيهم زبالة لحد ما تملاهم.') },
        { code: 'int* a = new int[n]{};', name: t('Rent it clean', 'أجّره نضيف'), says: t('The same, but every box starts at 0.', 'نفس الكلام، بس كل صندوق بيبدأ بـ 0.') },
        { code: 'a[2] = 7;', name: t('Use it', 'استخدمه'), says: t('Like any array.', 'زي أي array.') },
        { code: 'delete[] a;', name: t('Give it back', 'رجّعه'), says: t('With `[]`! A row that came from `new[]` goes back with `delete[]`. Mixing them up is undefined behaviour.', 'بـ `[]`! الصف اللي جه من `new[]` يرجع بـ `delete[]`. ولو لخبطت بينهم يبقى undefined behaviour.') },
      ],
    },
    {
      id: 'marks',
      kind: 'code',
      mode: 'write',
      title: t('As many as you like', 'قد ما تحب'),
      body: t('The user types how many marks there are, and then the marks. Rent exactly that many boxes, read them, print the sum, and give them back.', 'المستخدم بيكتب فيه كام درجة وبعدها الدرجات. أجّر العدد ده بالظبط، واقراهم، واطبع المجموع، ورجّعهم.'),
      start: main`
int n;
std::cin >> n;
// Rent n boxes, read, add up, give back
`,
      solution: main`
int n;
std::cin >> n;
int* marks = new int[n];
int sum = 0;
for (int i = 0; i < n; i++) {
  std::cin >> marks[i];
  sum += marks[i];
}
std::cout << sum;
delete[] marks;`,
      input: '3 70 80 95',
      hints: [t('`int* marks = new int[n];`', '`int* marks = new int[n];`'), t('One loop is enough: `std::cin >> marks[i];` and add it.', 'loop واحدة تكفي: `std::cin >> marks[i];` واجمعها.'), t('At the end `delete[] marks;`', 'في الآخر `delete[] marks;`')],
      check: { cases: [{ input: '3 70 80 95', output: '245' }, { input: '1 5', output: '5' }], uses: [{ code: 'new int[', say: t('Rent the row with `new int[n]`.', 'أجّر الصف بـ `new int[n]`.') }, { code: 'delete[]', say: t('Give the row back with `delete[]`.', 'رجّع الصف بـ `delete[]`.') }] },
      done: t('That is what `std::vector<int> marks(n);` does for you, including the giving back.', 'ده اللي `std::vector<int> marks(n);` بتعملهولك، وبترجّعه كمان.'),
    },
    {
      id: 'choose',
      kind: 'predict',
      title: t('Who is still alive?', 'مين لسه عايش؟'),
      body: t('`make` ends after the first line of `main`. What does this print?', '`make` بتخلص بعد أول سطر في `main`. ده هيطبع إيه؟'),
      code: program(cpp`int* make(int start) {
  int copy = start;
  int* box = new int(copy);
  copy = 99;
  return box;
}`, cpp`int* a = make(1);
int* b = make(2);
std::cout << *a << " " << *b;
delete a;
delete b;`),
      options: [
        { screen: '99 99', why: t('`copy` is a different box. The heap box got its value and nobody touched it after that.', '`copy` صندوق تاني. وصندوق الـ heap خد قيمته ومحدش لمسه بعدها.') },
        { screen: '1 2', why: t('Every `new` rents another box. `copy` and `box` die with the function, the two heap boxes do not.', 'كل `new` بتأجّر صندوق جديد. ‏`copy` و`box` بيموتوا مع الدالة، وصناديق الـ heap لأ.') },
        { screen: '2 2', why: t('The second call rents a new box. It does not reuse the first.', 'النداء التاني بيأجّر صندوق جديد. مش بيستخدم الأول.') },
      ],
      answer: 1,
    },
    {
      id: 'when',
      kind: 'idea',
      title: t('Which one do I use?', 'أستخدم أنهي؟'),
      body: p(
        [
          'The stack, almost always. A normal variable is faster, shorter and cannot be forgotten.',
          'You need the heap when something must outlive its function, when its size is only known while running, or when it is very big. And even then, in modern C++ you let `std::vector`, `std::string` or a smart pointer do the renting.',
          'So why learn `new` at all? Because all of those are built on it, and because one day you will have to find a bug in code that uses it.',
        ],
        [
          'الـ stack، تقريبًا دايمًا. المتغير العادي أسرع وأقصر وماينفعش يتنسي.',
          'بتحتاج الـ heap لما حاجة لازم تعيش بعد دالتها، أو حجمها مش معروف غير وقت التشغيل، أو كبيرة جدًا. وحتى ساعتها، في ‎C++‎ الحديثة بتسيب `std::vector` أو `std::string` أو smart pointer يأجّروا بدالك.',
          'أمال نتعلم `new` ليه؟ عشان كل دول مبنيين عليها، وعشان في يوم هتدوّر على bug في كود بيستخدمها.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Stack: automatic, fast, small, dies with the function.', 'الـ stack: لوحده، سريع، صغير، وبيموت مع الدالة.'),
        t('Heap: huge, and lives until you give it back.', 'الـ heap: ضخم، وبيعيش لحد ما ترجّعه.'),
        t('`new` with `delete`, `new[]` with `delete[]`.', '`new` مع `delete`، و`new[]` مع `delete[]`.'),
        t('The pointer lives on the stack, the box on the heap.', 'الـ pointer على الـ stack، والصندوق على الـ heap.'),
      ],
      next: t('Next: everything that can go wrong with that, and how to notice.', 'اللي جاي: كل اللي ممكن يبوظ في ده، وتكشفه إزاي.'),
    },
  ],
};
