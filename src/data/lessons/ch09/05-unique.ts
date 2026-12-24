import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const HERO = cpp`struct Hero {
  std::string name;
  int health = 100;
  explicit Hero(const std::string& n) : name{n} {}
  ~Hero() { std::cout << name << " gone\n"; }
};`;

export const uniquePointers: Lesson = {
  id: 'c9-unique',
  title: t('One owner: unique_ptr', 'مالك واحد: unique_ptr'),
  shortTitle: 'unique_ptr',
  goal: t('Never write delete again.', 'ماتكتبش delete تاني خالص.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The class you would write anyway', 'الـ class اللي كنت هتكتبها كده كده'),
      body: p(
        [
          'You now know the recipe: pointer in a private member, `delete` in the destructor, no copying, moving allowed. That is always the same class, so it exists ready-made: `std::unique_ptr<T>` from `<memory>`.',
          '**Unique** means: exactly one owner. When the owner goes, the thing goes. It is called a **smart pointer**. It is used like a pointer, and costs nothing extra at run time.',
        ],
        [
          'إنت دلوقتي عارف الوصفة: pointer في عضو private، و`delete` في الـ destructor، والنسخ ممنوع، والنقل مسموح. دي نفس الـ class كل مرة، فهي موجودة جاهزة: `std::unique_ptr<T>` من `<memory>`.',
          '**Unique** يعني: مالك واحد بالظبط. لما المالك يمشي، الحاجة تمشي. واسمه **smart pointer**. بيتستخدم زي الـ pointer، ومش بيكلّف أي زيادة وقت التشغيل.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Rented and returned', 'اتأجر واترجّع'),
      body: t('`std::make_unique<Hero>("Nour")` creates the hero on the heap and hands you the owner. Where is the `delete`?', '`std::make_unique<Hero>("Nour")` بتعمل البطل على الـ heap وتديك المالك. فين الـ `delete`؟'),
      code: program(HERO, cpp`{
  auto hero = std::make_unique<Hero>("Nour");
  hero->health -= 40;
  std::cout << hero->name << " " << (*hero).health << "\n";
}
std::cout << "after the block\n";`, 'memory', 'string'),
      after: t('In its destructor, at the closing brace. `->` and `*` work exactly as with a normal pointer.', 'في الـ destructor بتاعه، عند القوس اللي بيقفل. و`->` و`*` شغالين زي الـ pointer العادي بالظبط.'),
    },
    {
      id: 'tools',
      kind: 'anatomy',
      stacked: true,
      title: t('What it can do', 'بيعرف يعمل إيه'),
      body: t('Five things, and you will mostly need the first two.', '5 حاجات، وأغلب الوقت هتحتاج أول اتنين.'),
      parts: [
        { code: 'auto p = std::make_unique<Hero>("Nour");', name: t('Create', 'اعمل'), says: t('What stands in the parentheses goes to the constructor of `Hero`.', 'اللي بين الأقواس بيروح للـ constructor بتاع `Hero`.') },
        { code: 'if (p) { … }', name: t('Is there anything?', 'فيه حاجة؟'), says: t('An empty one counts as `false`, like `nullptr`.', 'الفاضي بيتحسب `false` زي `nullptr`.') },
        { code: 'Hero* look = p.get();', name: t('Only look', 'بص بس'), says: t('The plain address, for someone who does not own it. **Never** delete it.', 'العنوان العادي، لحد مش مالكه. وإياك تعمله `delete`.') },
        { code: 'p.reset();', name: t('End it now', 'خلّصه دلوقتي'), says: t('Deletes the thing right away and leaves the pointer empty.', 'بيمسح الحاجة فورًا ويسيب الـ pointer فاضي.') },
        { code: 'std::unique_ptr<int[]> row', name: t('A whole row', 'صف كامل'), says: t('Exists too, with `delete[]`. But `std::vector` is almost always better.', 'موجود برضه وبيعمل `delete[]`. بس `std::vector` أحسن في أغلب الأوقات.') },
      ],
    },
    {
      id: 'copy',
      kind: 'predict',
      title: t('Two owners?', 'مالكين اتنين؟'),
      body: t('What does the compiler say to the second line?', 'الـ compiler رأيه إيه في السطر التاني؟'),
      code: program('', cpp`std::unique_ptr<int> a = std::make_unique<int>(5);
std::unique_ptr<int> b = a;
std::cout << *a << *b;`, 'memory'),
      options: [
        { screen: '55', why: t('Then both would delete the same box at the end.', 'كده الاتنين هيمسحوا نفس الصندوق في الآخر.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('Copying is `= delete`. There can only be one owner. You may hand over ownership: `std::unique_ptr<int> b = std::move(a);`. After that `a` is empty.', 'النسخ `= delete`. المالك واحد بس. بس ممكن تسلّم الملكية: `std::unique_ptr<int> b = std::move(a);`. وبعدها `a` بتبقى فاضية.') },
        { screen: '05', why: t('Nothing is handed over silently. You have to say `std::move`.', 'مفيش حاجة بتتسلّم في السر. لازم تقول `std::move`.') },
      ],
      answer: 1,
    },
    {
      id: 'convert',
      kind: 'code',
      mode: 'fix',
      title: t('Get rid of new and delete', 'اخلص من new و delete'),
      body: t('This function leaks when the ticket is invalid. Rewrite it with `std::make_unique`, without `new` and without `delete`. Expected: `refused`, `seat 7`.', 'الدالة دي بتعمل leak لو التذكرة مش سليمة. اكتبها تاني بـ `std::make_unique` من غير `new` ولا `delete`. المتوقع: `refused` و`seat 7`.'),
      start: program(cpp`struct Ticket {
  int seat = 0;
};

void print(int seat) {
  Ticket* t = new Ticket{seat};
  if (t->seat < 1) {
    std::cout << "refused\n";
    return;
  }
  std::cout << "seat " << t->seat << "\n";
  delete t;
}`, cpp`print(-1);
print(7);`, 'memory'),
      solution: program(cpp`struct Ticket {
  int seat = 0;
};

void print(int seat) {
  auto t = std::make_unique<Ticket>();
  t->seat = seat;
  if (t->seat < 1) {
    std::cout << "refused\n";
    return;
  }
  std::cout << "seat " << t->seat << "\n";
}`, cpp`print(-1);
print(7);`, 'memory'),
      hints: [t('`auto t = std::make_unique<Ticket>();`, then fill `t->seat`.', '`auto t = std::make_unique<Ticket>();` وبعدها املا `t->seat`.'), t('The `delete` line simply disappears.', 'وسطر الـ `delete` بيختفي وخلاص.')],
      check: { cases: [{ output: 'refused\nseat 7' }], uses: [{ code: 'make_unique', say: t('Use `std::make_unique`.', 'استخدم `std::make_unique`.') }] },
      done: t('You can put as many `return`s as you like now. (`std::make_unique<Ticket>(seat)` works too, since C++20.)', 'دلوقتي حط `return` زي ما تحب. (وكمان `std::make_unique<Ticket>(seat)` شغالة من أول ‎C++20‎.)'),
    },
    {
      id: 'functions',
      kind: 'idea',
      title: t('The signature tells the story', 'شكل الدالة بيحكي القصة'),
      body: p(
        [
          'With smart pointers you can read from a function who owns what:',
          '- `std::unique_ptr<Hero> make()`: it makes one and **gives it to you**.\n- `void keep(std::unique_ptr<Hero> h)`: it **takes** yours, you have to `std::move` it in.\n- `void heal(Hero& h)` or `void heal(Hero* h)`: it only **uses** it. This is the usual case, no smart pointer needed.',
        ],
        [
          'مع الـ smart pointers تقدر تقرا من شكل الدالة مين مالك إيه:',
          '- `std::unique_ptr<Hero> make()`: بتعمل واحد و**بتديهولك**.\n- `void keep(std::unique_ptr<Hero> h)`: **بتاخد** بتاعك، ولازم تسلّمه بـ `std::move`.\n- `void heal(Hero& h)` أو `void heal(Hero* h)`: **بتستخدمه** بس. ودي الحالة المعتادة، ومش محتاجة smart pointer.',
        ],
      ),
      code: program(HERO + cpp`

std::unique_ptr<Hero> make(const std::string& name) {
  return std::make_unique<Hero>(name);
}

void heal(Hero& h) {
  h.health += 10;
}

void sendHome(std::unique_ptr<Hero> h) {
  std::cout << h->name << " goes home\n";
}`, cpp`auto a = make("Mona");
heal(*a);
std::cout << a->health << "\n";
sendHome(std::move(a));
std::cout << (a == nullptr) << "\n";`, 'memory', 'string', 'utility'),
    },
    {
      id: 'team',
      kind: 'code',
      mode: 'write',
      title: t('A team that owns its heroes', 'فريق مالك أبطاله'),
      body: t('`Team` keeps its heroes in a `std::vector<std::unique_ptr<Hero>>`. Write `add(name)`, `find(name)` (a plain `Hero*` or `nullptr`) and `count()`.\n\nExpected: `2 90`, then the two heroes leave.', '`Team` شايل أبطاله في `std::vector<std::unique_ptr<Hero>>`. اكتب `add(name)` و`find(name)` (بترجّع `Hero*` عادي أو `nullptr`) و`count()`.\n\nالمتوقع: `2 90` وبعدها البطلين بيمشوا.'),
      start: program(cpp`${HERO}

class Team {
 public:

 private:
  std::vector<std::unique_ptr<Hero>> heroes;
};`, cpp`Team t;
t.add("Nour");
t.add("Ali");
if (Hero* h = t.find("Ali")) h->health -= 10;
std::cout << t.count() << " " << t.find("Ali")->health << "\n";`, 'memory', 'string', 'vector'),
      solution: program(cpp`${HERO}

class Team {
 public:
  void add(const std::string& name) {
    heroes.push_back(std::make_unique<Hero>(name));
  }
  Hero* find(const std::string& name) {
    for (const auto& h : heroes) {
      if (h->name == name) return h.get();
    }
    return nullptr;
  }
  int count() const {
    return static_cast<int>(heroes.size());
  }

 private:
  std::vector<std::unique_ptr<Hero>> heroes;
};`, cpp`Team t;
t.add("Nour");
t.add("Ali");
if (Hero* h = t.find("Ali")) h->health -= 10;
std::cout << t.count() << " " << t.find("Ali")->health << "\n";`, 'memory', 'string', 'vector'),
      hints: [t('`heroes.push_back(std::make_unique<Hero>(name));`', '`heroes.push_back(std::make_unique<Hero>(name));`'), t('Loop with `const auto& h`: a `unique_ptr` cannot be copied. Return `h.get()`.', 'لف بـ `const auto& h`: الـ `unique_ptr` مابيتنسخش. ورجّع `h.get()`.')],
      check: { cases: [{ output: '2 90\nNour gone\nAli gone' }], calls: [{ code: 'Team t; std::cout << t.count() << (t.find("x") == nullptr); t.add("x"); std::cout << t.find("x")->health << "\\n";', prints: '01100\nx gone' }] },
      done: t('Even if the vector grows and moves house, the heroes stay where they are: only their owners move. So a `Hero*` stays good as long as the hero is in the team.', 'حتى لو الـ vector كبر وعزّل، الأبطال قاعدين مكانهم: المالكين بس هما اللي بيتنقلوا. فالـ `Hero*` بيفضل سليم طول ما البطل في الفريق.'),
    },
    {
      id: 'when',
      kind: 'idea',
      title: t('Do I need a pointer at all?', 'هو أنا محتاج pointer أصلًا؟'),
      body: p(
        [
          'Mostly not. `Hero h{"Nour"};` is simpler and faster. A `unique_ptr` pays off when:',
          '- the thing should outlive the block it was made in, and is too big or not able to move,\n- there may be nothing there ("no weapon yet"),\n- you do not know the exact type yet: a circle or a square? That is chapter 10, and there you will need them all the time.',
        ],
        [
          'غالبًا لأ. ‏`Hero h{"Nour"};` أبسط وأسرع. والـ `unique_ptr` بيفيد لما:',
          '- الحاجة لازم تعيش بعد البلوك اللي اتعملت فيه، وهي كبيرة أو ماتتنقلش،\n- ممكن مايبقاش فيه حاجة أصلًا ("لسه معندوش سلاح")،\n- مش عارف النوع بالظبط: دايرة ولا مربع؟ وده فصل 10، وهناك هتحتاجه طول الوقت.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::make_unique<T>(…)` creates, the closing brace deletes.', '`std::make_unique<T>(…)` بتعمل، والقوس اللي بيقفل بيمسح.'),
        t('One owner: no copy, but `std::move` hands it over.', 'مالك واحد: مفيش نسخ، بس `std::move` بتسلّمه.'),
        t('Functions that only use it take `T&` or `T*`.', 'الدوال اللي بتستخدمه بس بتاخد `T&` أو `T*`.'),
        t('In new code you write neither `new` nor `delete`.', 'في أي كود جديد مش هتكتب لا `new` ولا `delete`.'),
      ],
      next: t('Next: and if really several people own something together?', 'اللي جاي: طب ولو فعلًا كذا حد مالكين حاجة مع بعض؟'),
    },
  ],
};
