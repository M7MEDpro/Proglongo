import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const ifWithVariable: Lesson = {
  id: 'c15-if',
  title: t('A helper just for this question', 'مساعد للسؤال ده بس'),
  shortTitle: 'if & switch with a variable',
  goal: t('Create a variable inside `if` or `switch`, so that it does not lie around afterwards.', 'اعمل متغير جوه `if` أو `switch`، عشان مايفضلش مرمي بعدها.'),
  xp: 45,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Clean up behind you', 'لمّ وراك'),
      body: p(
        [
          '`auto it = map.find("tea");`, then `if (it != map.end())`. You need `it` only for this question. But it lives on until the end of the function, and for the next search you need an `it2`, then an `it3`…',
          'A `for` loop has always done it better: `for (int i = 0; …)`. When the loop ends, `i` is gone. Since C++17, `if` and `switch` can do that too:',
          '`if (auto it = map.find("tea"); it != map.end()) { … }`',
          'First create, then `;`, then ask.',
        ],
        [
          '`auto it = map.find("tea");` وبعدها `if (it != map.end())`. إنت محتاج `it` للسؤال ده بس. بس هي بتفضل عايشة لآخر الدالة، والبحث اللي بعده محتاج `it2`، وبعده `it3`…',
          'الـ `for` طول عمرها أشطر: `for (int i = 0; …)`. لما الـ loop تخلص `i` بتروح. ومن ‎C++17‎ الـ `if` والـ `switch` بيعرفوا كده برضه:',
          '`if (auto it = map.find("tea"); it != map.end()) { … }`',
          'الأول اعمل، وبعدها `;`، وبعدها اسأل.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Gone after the else', 'راحت بعد الـ else'),
      body: t('Watch `it` in memory: it appears, and disappears after the `if`.', 'بص على `it` في الذاكرة: بتظهر، وبتختفي بعد الـ `if`.'),
      code: program('', cpp`std::map<std::string, int> stock{{"tea", 3}, {"milk", 0}};

if (auto it = stock.find("tea"); it != stock.end()) {
  std::cout << "tea: " << it->second << "\n";
}

if (auto it = stock.find("salt"); it != stock.end()) {
  std::cout << "salt: " << it->second << "\n";
} else {
  std::cout << "no salt\n";
}`, 'map', 'string'),
      after: t('Two times the same name `it`, and nobody gets in the way of the other. In the `else` it is still available, too.', 'نفس الاسم `it` مرتين، ومحدش بيخبط في التاني. وفي الـ `else` كمان لسه موجودة.'),
    },
    {
      id: 'scope',
      kind: 'predict',
      title: t('And afterwards?', 'وبعدها؟'),
      body: t('`n` is created in the `if`.', '`n` معمولة جوه الـ `if`.'),
      code: program('', cpp`std::string word = "hello";
if (std::size_t n = word.size(); n > 3) std::cout << "long ";
std::cout << n;`, 'string'),
      options: [
        { screen: 'long 5', why: t('After the `if` there is no `n` any more.', 'بعد الـ `if` مابقاش فيه `n`.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('`n` belongs to the `if` and its `else`. That is the whole point: nobody can use it by accident.', '`n` بتاعة الـ `if` والـ `else` بتاعها. وده المطلوب أصلًا: محدش يستخدمها بالغلط.') },
      ],
      answer: 1,
    },
    {
      id: 'switch',
      kind: 'watch',
      title: t('switch can do it as well', 'والـ switch كمان'),
      body: t('Calculate once, then choose.', 'احسب مرة واختار.'),
      code: program('', cpp`for (int score : {95, 72, 40}) {
  switch (int tens = score / 10; tens) {
    case 10:
    case 9:
      std::cout << "excellent (" << tens << ")\n";
      break;
    case 8:
    case 7:
      std::cout << "good (" << tens << ")\n";
      break;
    default:
      std::cout << "again (" << tens << ")\n";
  }
}`),
    },
    {
      id: 'fix',
      kind: 'code',
      mode: 'fix',
      title: t('Tidy up', 'رتّب'),
      body: t('Two iterators lie around in this function, and one gets mixed up: the second `if` asks about the wrong one! Move both into their `if`, both under the name `it`. Expected: `Mona: 90, Ali: absent`.', 'فيه اتنين iterators مرميين في الدالة، وواحد اتلخبط: الـ `if` التانية بتسأل عن الغلط! انقل كل واحد جوه الـ `if` بتاعته، والاتنين باسم `it`. المتوقع: `Mona: 90, Ali: absent`.'),
      start: program('', cpp`std::map<std::string, int> grades{{"Mona", 90}};

auto it1 = grades.find("Mona");
auto it2 = grades.find("Ali");
if (it1 != grades.end()) std::cout << "Mona: " << it1->second;
if (it1 == grades.end()) std::cout << ", Ali: absent";`, 'map', 'string'),
      solution: program('', cpp`std::map<std::string, int> grades{{"Mona", 90}};

if (auto it = grades.find("Mona"); it != grades.end()) std::cout << "Mona: " << it->second;
if (auto it = grades.find("Ali"); it == grades.end()) std::cout << ", Ali: absent";`, 'map', 'string'),
      hints: [t('`if (auto it = grades.find("Mona"); it != grades.end())`', '`if (auto it = grades.find("Mona"); it != grades.end())`')],
      check: { cases: [{ output: 'Mona: 90, Ali: absent' }], uses: [{ code: 'if (auto it = grades.find("Ali");', say: t('Create `it` inside the second `if`.', 'اعمل `it` جوه الـ `if` التانية.') }] },
      done: t('This kind of mix-up cannot happen any more: `it1` does not exist in the second question.', 'اللخبطة دي مابقتش ممكنة: `it1` مش موجودة أصلًا في السؤال التاني.'),
    },
    {
      id: 'both',
      kind: 'watch',
      title: t('Together with unpacking', 'مع تفضية الشنطة'),
      body: t('`map.insert` returns a pair: where it is, and whether it is new. A classic!', '`map.insert` بترجّع pair: مكانه فين، وهل هو جديد. ودي كلاسيك!'),
      code: program('', cpp`std::map<std::string, int> users;
for (std::string name : {"ali", "mona", "ali"}) {
  if (auto [it, isNew] = users.insert({name, 1}); isNew) {
    std::cout << "welcome " << name << "\n";
  } else {
    it->second++;
    std::cout << name << " again, visit " << it->second << "\n";
  }
}`, 'map', 'string'),
      after: t('Range `for` got it too in C++20: `for (int i = 1; const auto& x : items)`, if you want to count along.', 'والـ range `for` أخدتها كمان في ‎C++20‎: ‏`for (int i = 1; const auto& x : items)`، لو عايز تعد وإنت ماشي.'),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('Numbered list', 'قايمة مترقمة'),
      body: t('Write `withdraw(accounts, name, amount)`: `"unknown"` if the name is missing, `"too little"` if there is not enough, else take it off and return `"ok"`. Search with `if (auto it = …; …)`. Then print the accounts numbered, with a counting range `for`. Expected: `ok too little unknown 1.ali=30 2.mona=50`.', 'اكتب `withdraw(accounts, name, amount)`: ‏`"unknown"` لو الاسم مش موجود، و`"too little"` لو الفلوس مش مكفية، وغير كده اخصم ورجّع `"ok"`. دوّر بـ `if (auto it = …; …)`. وبعدها اطبع الحسابات مترقمة بـ range `for` بيعد. المتوقع: `ok too little unknown 1.ali=30 2.mona=50`.'),
      start: program(cpp`std::string withdraw(std::map<std::string, int>& accounts, const std::string& name, int amount) {
  return "";
}`, cpp`std::map<std::string, int> bank{{"ali", 100}, {"mona", 50}};
std::cout << withdraw(bank, "ali", 70) << " " << withdraw(bank, "mona", 70) << " " << withdraw(bank, "zain", 1);
// 1.ali=30 2.mona=50`, 'map', 'string'),
      solution: program(cpp`std::string withdraw(std::map<std::string, int>& accounts, const std::string& name, int amount) {
  if (auto it = accounts.find(name); it == accounts.end()) {
    return "unknown";
  } else if (it->second < amount) {
    return "too little";
  } else {
    it->second -= amount;
    return "ok";
  }
}`, cpp`std::map<std::string, int> bank{{"ali", 100}, {"mona", 50}};
std::cout << withdraw(bank, "ali", 70) << " " << withdraw(bank, "mona", 70) << " " << withdraw(bank, "zain", 1);
for (int i = 1; const auto& [name, money] : bank) {
  std::cout << " " << i << "." << name << "=" << money;
  i++;
}`, 'map', 'string'),
      hints: [t('`it` is also alive in `else if` and `else`.', '`it` عايشة في `else if` و`else` كمان.'), t('`for (int i = 1; const auto& [name, money] : bank)`, and `i++` at the end of the body.', '`for (int i = 1; const auto& [name, money] : bank)`، و`i++` في آخر الجسم.')],
      check: { cases: [{ output: 'ok too little unknown 1.ali=30 2.mona=50' }], calls: [{ code: 'std::map<std::string, int> m{{"x", 5}}; std::cout << withdraw(m, "x", 5) << m["x"] << withdraw(m, "x", 1) << withdraw(m, "y", 0) << m.size();', prints: 'ok0too littleunknown1' }] },
      done: t('One search, three answers, and nothing left lying around.', 'بحث واحد، وتلات إجابات، ومفيش حاجة مرمية وراك.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`if (create; ask)`: the variable lives until the end of the `else`.', '`if (اعمل; اسأل)`: المتغير عايش لآخر الـ `else`.'),
        t('`switch (create; choose)` works the same way.', '`switch (اعمل; اختار)` بنفس الطريقة.'),
        t('`for (int i = 1; auto& x : items)` for counting along.', '`for (int i = 1; auto& x : items)` عشان تعد وإنت ماشي.'),
      ],
      next: t('Next: looking at text and lists without copying them.', 'اللي جاي: تبص على نصوص وقوايم من غير ما تنسخها.'),
    },
  ],
};
