import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

const FIND = cpp`int indexOf(const std::vector<int>& list, int wanted) {
  for (std::size_t i = 0; i < list.size(); i++) {
    if (list[i] == wanted) {
      return static_cast<int>(i);
    }
  }
  return -1;
}`;

const BINARY = cpp`int binarySearch(const std::vector<int>& list, int wanted) {
  int low = 0;
  int high = static_cast<int>(list.size()) - 1;
  while (low <= high) {
    int middle = low + (high - low) / 2;
    if (list[middle] == wanted) {
      return middle;
    }
    if (list[middle] < wanted) {
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return -1;
}`;

export const searching: Lesson = {
  id: 'c5-search',
  title: t('Searching: one by one, or half by half', 'البحث: واحد واحد، ولا نص نص'),
  shortTitle: 'Searching',
  goal: t('Write two ways to find something, and feel why one of them is a thousand times faster.', 'اكتب طريقتين للبحث، وحس بنفسك ليه واحدة أسرع ألف مرة.'),
  xp: 65,
  steps: [
    {
      id: 'linear',
      kind: 'watch',
      title: t('Open every box', 'افتح كل صندوق'),
      body: t('This is **linear search**: start at the beginning and look until you find it.', 'ده اسمه **linear search**: ابدأ من الأول وفضل بص لحد ما تلاقيه.'),
      code: program(FIND, cpp`std::vector<int> lockers = {42, 7, 19, 3};
std::cout << indexOf(lockers, 19);`, 'vector'),
      after: t('It returns as soon as it finds the number. If the loop ends, nothing was found, so it returns `-1`: a position that cannot exist.', 'بترجع أول ما تلاقي الرقم. ولو الـ loop خلصت، يبقى مفيش، فبترجع `-1`: مكان مستحيل يكون موجود.'),
    },
    {
      id: 'minus-one',
      kind: 'code',
      mode: 'fix',
      title: t('Nobody is called Sara', 'مفيش حد اسمه Sara'),
      body: t('The search answers `-1` and the program uses it as a position. Print `Not in the list` in that case.', 'البحث رد بـ `-1` والبرنامج استخدمها كأنها مكان. في الحالة دي اطبع `Not in the list`.'),
      start: program(cpp`int find(const std::vector<std::string>& names, const std::string& wanted) {
  for (std::size_t i = 0; i < names.size(); i++) {
    if (names[i] == wanted) {
      return static_cast<int>(i);
    }
  }
  return -1;
}`, cpp`std::vector<std::string> names = {"Adam", "Laila"};
std::vector<std::string> phones = {"0100", "0122"};
std::string who;
std::cin >> who;
std::cout << phones[find(names, who)];`, 'string', 'vector'),
      input: 'Sara',
      solution: program(cpp`int find(const std::vector<std::string>& names, const std::string& wanted) {
  for (std::size_t i = 0; i < names.size(); i++) {
    if (names[i] == wanted) {
      return static_cast<int>(i);
    }
  }
  return -1;
}`, cpp`std::vector<std::string> names = {"Adam", "Laila"};
std::vector<std::string> phones = {"0100", "0122"};
std::string who;
std::cin >> who;
int place = find(names, who);
if (place == -1) {
  std::cout << "Not in the list";
} else {
  std::cout << phones[place];
}`, 'string', 'vector'),
      hints: [t('Store the answer first: `int place = find(names, who);` Then ask about `-1`.', 'خزّن الإجابة الأول: `int place = find(names, who);` وبعدين اسأل عن `-1`.')],
      check: { cases: [{ input: 'Sara', output: 'Not in the list' }, { input: 'Laila', output: '0122' }, { input: 'Adam', output: '0100' }] },
      done: t('Never use the answer of a search before you have checked it.', 'أوعى تستخدم إجابة أي بحث قبل ما تتأكد منها.'),
    },
    {
      id: 'halves',
      kind: 'idea',
      title: t('How do you use a dictionary?', 'بتدوّر في القاموس إزاي؟'),
      body: p(
        [
          'Looking for "mango", you do not start at page 1. You open the middle. Too far? Forget the whole second half, and open the middle of what is left.',
          'Every look throws away **half**. This is **binary search**. It has one condition: the list must be **sorted**, or else you cannot know which half to throw away.',
          'For a million items: one by one can take 1,000,000 looks. Half by half takes 20.',
        ],
        [
          'لو بتدوّر على "mango"، مش هتبدأ من صفحة 1. هتفتح من النص. عدّيتها؟ انسى النص التاني كله، وافتح نص اللي فاضل.',
          'كل بصة بترمي **نص** القايمة. وده اسمه **binary search**. وليه شرط واحد: القايمة تكون **مترتبة**، وإلا مش هتعرف ترمي أنهي نص.',
          'مع مليون عنصر: واحد واحد ممكن توصل لـ 1,000,000 بصة. نص نص بتاخد 20.',
        ],
      ),
    },
    {
      id: 'binary',
      kind: 'watch',
      title: t('low, high, middle', 'low و high و middle'),
      body: t('`low` and `high` are the borders of what is still possible. Watch them close in on 23.', '`low` و`high` هما حدود اللي لسه ممكن. بص عليهم وهما بيقفلوا على 23.'),
      code: program(BINARY, cpp`std::vector<int> ages = {4, 9, 12, 18, 23, 31, 40};
std::cout << binarySearch(ages, 23);`, 'vector'),
      after: t('3 looks instead of 5. When `low` passes `high`, nothing is left, and the number is not there.', '3 بصات بدل 5. ولما `low` تعدّي `high` يبقى مفيش حاجة فاضلة، والرقم مش موجود.'),
    },
    {
      id: 'unsorted',
      kind: 'predict',
      title: t('What if it is not sorted?', 'طب لو مش مترتبة؟'),
      body: t('The 5 is clearly there, at position 0.', 'الـ 5 موجودة قدامك في المكان 0.'),
      code: program(BINARY, cpp`std::vector<int> mixed = {5, 1, 4, 2, 3};
std::cout << binarySearch(mixed, 5);`, 'vector'),
      options: [
        { screen: '0', why: t('It never looks there. The middle is 4, and "5 is bigger, so go right" throws away the half that has it.', 'عمرها ما هتبص هناك. النص فيه 4، فـ "الـ 5 أكبر، روح يمين" رمت النص اللي هي فيه.') },
        { screen: '-1', why: t('It threw away the half that held the 5. No error, just a wrong answer. Sort first!', 'رمت النص اللي فيه الـ 5. ومفيش error، بس إجابة غلط. رتّب الأول!') },
        { label: t('It stops with an error', 'هيقف بـ error'), why: t('C++ cannot know that your list should have been sorted.', 'C++ ماتعرفش إن القايمة كان لازم تبقى مترتبة.') },
      ],
      answer: 1,
    },
    {
      id: 'write-it',
      kind: 'code',
      mode: 'fix',
      title: t('Complete the halving', 'كمّل التنصيص'),
      body: t('This search never ends for some numbers, because the borders do not move past `middle`. We already know that `middle` is wrong!', 'البحث ده مش بيخلص مع بعض الأرقام، لأن الحدود مش بتعدّي `middle`. وإحنا أصلًا عارفين إن `middle` مش هو!'),
      start: program(BINARY.replace('middle + 1', 'middle').replace('middle - 1', 'middle'), cpp`std::cout << binarySearch({2, 4, 6, 8}, 8);`, 'vector'),
      solution: program(BINARY, cpp`std::cout << binarySearch({2, 4, 6, 8}, 8);`, 'vector'),
      hints: [t('Too small: the answer can only start at `middle + 1`.', 'صغير زيادة: الإجابة أقل حاجة تبدأ من `middle + 1`.'), t('Too big: it must end at `middle - 1`.', 'كبير زيادة: لازم تخلص عند `middle - 1`.')],
      check: {
        cases: [{ output: '3' }],
        calls: [{ code: 'std::cout << binarySearch({2, 4, 6, 8}, 2) << binarySearch({2, 4, 6, 8}, 5) << binarySearch({}, 1) << binarySearch({7}, 7);', prints: '0-1-10' }],
      },
      done: t('Famous for being small and easy to get wrong. Always test the first item, the last one, a missing one, and an empty list.', 'مشهورة إنها صغيرة وسهل تغلط فيها. جرّب دايمًا أول عنصر، وآخر عنصر، وواحد مش موجود، وقايمة فاضية.'),
    },
    {
      id: 'count-looks',
      kind: 'code',
      mode: 'write',
      title: t('Count the looks yourself', 'عدّ البصات بنفسك'),
      body: t('How many times can you halve a list until one item is left? Read `n`, and print how many halvings it takes to get down to 1. `1000000` gives `19`.', 'تقدر تقسم القايمة نصين كام مرة لحد ما يفضل عنصر واحد؟ اقرا `n` واطبع محتاج كام تنصيف لحد ما توصل لـ 1. مع `1000000` الإجابة `19`.'),
      start: mainWith()`
int n = 0;
std::cin >> n;
`,
      input: '1000000',
      solution: mainWith()`
int n = 0;
std::cin >> n;
int times = 0;
while (n > 1) {
  n /= 2;
  times++;
}
std::cout << times;`,
      hints: [t('`while (n > 1)`: halve it and count.', '`while (n > 1)`: اقسم على 2 وعدّ.')],
      check: { cases: [{ input: '1000000', output: '19' }, { input: '1', output: '0' }, { input: '16', output: '4' }, { input: '2000000000', output: '30' }] },
      done: t('2 billion items need only 30 steps. This number has a name, the **logarithm**, and you will meet it again as O(log n).', '2 مليار عنصر محتاجين 30 خطوة بس. الرقم ده اسمه logarithm، وهتقابله تاني باسم O(log n).'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Linear search works on any list and may look at everything.', 'الـ linear search شغالة على أي قايمة، وممكن تبص على كله.'),
        t('Binary search needs a sorted list and halves it with every look.', 'الـ binary search محتاجة قايمة مترتبة، وبتقسمها نصين مع كل بصة.'),
        t('`-1` means "not found". Check it before you use it.', '`-1` يعني "مش موجود". اتأكد منها قبل ما تستخدمها.'),
        t('Test the edges: first, last, missing, empty.', 'اختبر الأطراف: الأول، والأخير، واللي مش موجود، والفاضية.'),
      ],
      next: t('Next: putting the list in order.', 'اللي جاي: نرتب القايمة.'),
    },
  ],
};
