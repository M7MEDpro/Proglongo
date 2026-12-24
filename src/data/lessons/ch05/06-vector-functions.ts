import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

const main = mainWith('vector');
const SHOW = cpp`void show(const std::vector<int>& list) {
  for (int x : list) {
    std::cout << x << " ";
  }
  std::cout << "\n";
}`;

export const vectorFunctions: Lesson = {
  id: 'c5-vector-functions',
  title: t('Lists in, lists out', 'قوايم داخلة وقوايم خارجة'),
  shortTitle: 'vector & functions',
  goal: t('Pass vectors the right way, return new ones, and edit the middle of a list.', 'ابعت الـ vectors صح، ورجّع قوايم جديدة، وعدّل في نص القايمة.'),
  xp: 65,
  steps: [
    {
      id: 'copy',
      kind: 'predict',
      title: t('Array or vector?', 'array ولا vector؟'),
      body: t('An array parameter reached the original. What does a vector do?', 'الـ array كانت بتوصل للأصل. طب الـ vector؟'),
      code: program(
        cpp`void addGuest(std::vector<int> list) {
  list.push_back(99);
}`,
        cpp`std::vector<int> guests = {1, 2};
addGuest(guests);
std::cout << guests.size();`,
        'vector',
      ),
      options: [
        { screen: '2', why: t('A vector is copied in full, like an `int` or a `std::string`. The 99 went into the copy.', 'الـ vector بيتنسخ كله، زي الـ `int` والـ `std::string`. والـ 99 راحت للنسخة.') },
        { screen: '3', why: t('For that the parameter needs an `&`.', 'عشان ده يحصل الـ parameter محتاج `&`.') },
      ],
      answer: 0,
    },
    {
      id: 'rules',
      kind: 'idea',
      title: t('The rule for lists', 'القاعدة مع القوايم'),
      body: p(
        [
          'Copying a list with a million items takes time, and most functions only want to look. So:',
          '- Only reading: `const std::vector<int>& list`. This is what you want nine times out of ten.\n- Changing the original: `std::vector<int>& list`.\n- You need your own copy to play with: `std::vector<int> list`.',
          'And unlike plain arrays, the size always comes along.',
        ],
        [
          'نسخ قايمة فيها مليون عنصر بياخد وقت، وأغلب الدوال عايزة تبص بس. فالقاعدة:',
          '- هتقرا بس: `const std::vector<int>& list`. ودي اللي هتحتاجها 9 مرات من كل 10.\n- هتغيّر الأصل: `std::vector<int>& list`.\n- عايز نسخة تلعب فيها براحتك: `std::vector<int> list`.',
          'وعلى عكس الـ arrays العادية، العدد دايمًا جاي معاها.',
        ],
      ),
      code: program(SHOW, cpp`show({4, 8, 15});
std::vector<int> mine = {16, 23};
show(mine);`, 'vector'),
      after: t('`show({4, 8, 15})` works without creating a variable first.', '`show({4, 8, 15})` شغالة من غير ما تعمل متغير الأول.'),
    },
    {
      id: 'average',
      kind: 'code',
      mode: 'write',
      title: t('Average, for any list', 'متوسط أي قايمة'),
      body: t('Write `average`. It returns a `double`. For an empty list it returns `0`, because dividing by zero makes no sense.', 'اكتب `average` بترجع `double`. ومع القايمة الفاضية ترجع `0`، لأن القسمة على صفر ملهاش معنى.'),
      start: program(cpp`// Write average here`, cpp`std::cout << average({7, 8, 10, 9});`, 'vector'),
      solution: program(
        cpp`double average(const std::vector<int>& list) {
  if (list.empty()) {
    return 0;
  }
  double total = 0;
  for (int x : list) {
    total += x;
  }
  return total / list.size();
}`,
        cpp`std::cout << average({7, 8, 10, 9});`,
        'vector',
      ),
      hints: [t('`double average(const std::vector<int>& list)`', '`double average(const std::vector<int>& list)`'), t('Make `total` a `double` so the division keeps its decimals.', 'خلي `total` نوعها `double` عشان القسمة تحتفظ بالكسور.')],
      check: {
        cases: [{ output: '8.5' }],
        calls: [{ code: 'std::cout << average({});', prints: '0' }, { code: 'std::cout << average({3});', prints: '3' }, { code: 'std::cout << average({1, 2});', prints: '1.5' }],
      },
      done: t('Always ask yourself: "what if the list is empty?" It is the most forgotten case in programming.', 'اسأل نفسك دايمًا: "طب لو القايمة فاضية؟" دي أكتر حالة بتتنسي في البرمجة.'),
    },
    {
      id: 'filter',
      kind: 'watch',
      title: t('Build a new list and hand it back', 'اعمل قايمة جديدة ورجّعها'),
      body: t('The function starts with an empty list, picks what it likes, and returns it. The original stays as it was.', 'الدالة بتبدأ بقايمة فاضية، وتنقّي اللي يعجبها، وترجّعها. والأصل زي ما هو.'),
      code: program(
        cpp`std::vector<int> passed(const std::vector<int>& marks) {
  std::vector<int> result;
  for (int mark : marks) {
    if (mark >= 50) {
      result.push_back(mark);
    }
  }
  return result;
}`,
        cpp`std::vector<int> good = passed({80, 30, 55});
std::cout << good.size();`,
        'vector',
      ),
      after: t('Is returning a big list slow? No. C++ hands the list over without copying its items.', 'هو ترجيع قايمة كبيرة بطيء؟ لأ. C++ بتسلّم القايمة من غير ما تنسخ عناصرها.'),
    },
    {
      id: 'merge',
      kind: 'code',
      mode: 'write',
      title: t('Join two lists', 'ضم قايمتين'),
      body: t('Write `joined`. It returns a new list: all items of `a`, then all items of `b`. Neither original may change.', 'اكتب `joined`. بترجع قايمة جديدة فيها كل عناصر `a` وبعدها كل عناصر `b`. ومن غير ما الأصل يتغير.'),
      start: program(cpp`${SHOW}

// Write joined here`, cpp`show(joined({1, 2}, {3, 4, 5}));`, 'vector'),
      solution: program(cpp`${SHOW}

std::vector<int> joined(const std::vector<int>& a, const std::vector<int>& b) {
  std::vector<int> result = a;
  for (int x : b) {
    result.push_back(x);
  }
  return result;
}`, cpp`show(joined({1, 2}, {3, 4, 5}));`, 'vector'),
      hints: [t('A shortcut: `std::vector<int> result = a;` is already a copy of the first list.', 'اختصار: `std::vector<int> result = a;` نسخة جاهزة من الأولى.'), t('Then `push_back` everything from `b` and return `result`.', 'وبعدين `push_back` لكل اللي في `b`، ورجّع `result`.')],
      check: {
        cases: [{ output: '1 2 3 4 5' }],
        calls: [{ code: 'show(joined({}, {7}));', prints: '7' }, { code: 'std::vector<int> a = {1};\n  std::vector<int> b = joined(a, a);\n  std::cout << a.size() << b.size();', prints: '12' }],
      },
      done: t('One copy on purpose, zero copies by accident.', 'نسخة واحدة بمزاجك، ومفيش أي نسخة بالغلط.'),
    },
    {
      id: 'middle',
      kind: 'watch',
      title: t('In the middle of the queue', 'في نص الطابور'),
      body: t('`push_back` only knows the end. `insert` and `erase` work anywhere. Watch how the others move.', '`push_back` بتعرف الآخر بس. لكن `insert` و`erase` شغالين في أي مكان. بص على الباقي وهو بيتحرك.'),
      code: main`
std::vector<int> queue = {10, 20, 30};
queue.insert(queue.begin() + 1, 15);
queue.insert(queue.begin(), 5);
queue.erase(queue.begin() + 3);
std::cout << queue[0] << " " << queue[2];`,
      after: t('`begin()` is the first place, and `begin() + 1` is one step after it. Everybody behind has to move, so with a huge list this is slow. Adding at the end is always fast.', '`begin()` أول مكان، و`begin() + 1` بعده بخطوة. وكل اللي ورا لازم يتحرك، فمع قايمة ضخمة ده بطيء. إنما الإضافة في الآخر سريعة دايمًا.'),
    },
    {
      id: 'skip',
      kind: 'code',
      mode: 'fix',
      title: t('One zero survived', 'فيه صفر نجا'),
      body: t('This should remove **all** zeros and print `4 7 `. Step through it: after an `erase`, who is standing at position `i`?', 'المفروض يشيل **كل** الأصفار ويطبع `4 7 `. امشي خطوة خطوة: بعد `erase`، مين واقف في المكان `i`؟'),
      start: main`
std::vector<int> list = {4, 0, 0, 7};
for (std::size_t i = 0; i < list.size(); i++) {
  if (list[i] == 0) {
    list.erase(list.begin() + i);
  }
}
for (int x : list) {
  std::cout << x << " ";
}`,
      solution: main`
std::vector<int> list = {4, 0, 0, 7};
std::size_t i = 0;
while (i < list.size()) {
  if (list[i] == 0) {
    list.erase(list.begin() + i);
  } else {
    i++;
  }
}
for (int x : list) {
  std::cout << x << " ";
}`,
      hints: [
        t('The next item moves into the gap, and then `i++` jumps over it.', 'العنصر اللي بعده بيدخل مكان الفراغ، وبعدين `i++` بتنط من فوقه.'),
        t('Only move forward when nothing was erased. Or build a new list with the items you want to keep.', 'اتقدّم بس لو ماشلتش حاجة. أو اعمل قايمة جديدة باللي عايز تسيبه.'),
      ],
      check: { cases: [{ output: '4 7' }] },
      done: t('Building a new list with what you **keep** is often simpler than erasing. And faster.', 'إنك تعمل قايمة جديدة باللي **هتسيبه** غالبًا أسهل من المسح. وأسرع كمان.'),
    },
    {
      id: 'unique',
      kind: 'code',
      mode: 'build',
      title: t('No repeats', 'من غير تكرار'),
      body: t('Write two functions:\n- `contains(list, x)` returns whether `x` is in the list\n- `unique(list)` returns a new list without repeats, keeping the first of each\n\n`{3, 1, 3, 2, 1}` becomes `3 1 2 `.', 'اكتب دالتين:\n- `contains(list, x)` ترجع هل `x` موجودة في القايمة\n- `unique(list)` ترجع قايمة جديدة من غير تكرار، وتسيب أول ظهور\n\n`{3, 1, 3, 2, 1}` تبقى `3 1 2 `.'),
      start: program(cpp`${SHOW}

// Write contains, then unique
`, cpp`show(unique({3, 1, 3, 2, 1}));`, 'vector'),
      solution: program(cpp`${SHOW}

bool contains(const std::vector<int>& list, int wanted) {
  for (int x : list) {
    if (x == wanted) {
      return true;
    }
  }
  return false;
}

std::vector<int> unique(const std::vector<int>& list) {
  std::vector<int> result;
  for (int x : list) {
    if (!contains(result, x)) {
      result.push_back(x);
    }
  }
  return result;
}`, cpp`show(unique({3, 1, 3, 2, 1}));`, 'vector'),
      hints: [
        t('`contains`: `return true;` as soon as you see it, `return false;` after the loop.', '`contains`: `return true;` أول ما تلاقيها، و`return false;` بعد الـ loop.'),
        t('`unique` asks `contains` about the **new** list, not the old one.', '`unique` بتسأل `contains` عن القايمة **الجديدة** مش القديمة.'),
      ],
      check: {
        cases: [{ output: '3 1 2' }],
        calls: [{ code: 'show(unique({5, 5, 5}));', prints: '5' }, { code: 'std::cout << contains({1, 2}, 2) << contains({1, 2}, 9) << contains({}, 0);', prints: '100' }, { code: 'std::cout << unique({}).size();', prints: '0' }],
      },
      done: t('`return false;` belongs **after** the loop. Inside it, the function would give up after the first item.', '`return false;` مكانها **بعد** الـ loop. لو جواها، الدالة هتستسلم من أول عنصر.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Vectors are copied. Use `const std::vector<int>&` to read.', 'الـ vectors بتتنسخ. استخدم `const std::vector<int>&` للقراية.'),
        t('Returning a new list is normal and fast.', 'ترجيع قايمة جديدة عادي وسريع.'),
        t('`insert(v.begin() + 2, x)` and `erase(v.begin() + 2)` work in the middle.', '`insert(v.begin() + 2, x)` و`erase(v.begin() + 2)` بيشتغلوا في النص.'),
        t('After an `erase`, the next item is already at your position.', 'بعد `erase`، العنصر اللي بعده بقى في مكانك.'),
      ],
      next: t('Next: everything a text can do.', 'اللي جاي: كل اللي النص يقدر يعمله.'),
    },
  ],
};
