import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const ruleOfZero: Lesson = {
  id: 'c9-rules',
  title: t('The rule of zero, three and five', 'قاعدة الصفر والتلاتة والخمسة'),
  shortTitle: 'Rule of zero, three & five',
  goal: t('Know which of the five special functions you need. Usually none.', 'اعرف محتاج أنهي من الخمس دوال الخاصة. وغالبًا ولا واحدة.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Five functions you may get for free', '5 دوال ممكن تاخدهم ببلاش'),
      body: p(
        [
          'Every class has five special functions: **destructor, copy constructor, copy assignment, move constructor, move assignment**. If you write none of them, the compiler writes them for you, member by member.',
          'For an `int` or a `std::string` that is exactly right. For a raw pointer that you rented with `new` it is exactly wrong. So the question is always the same: **does this class own something by hand?**',
        ],
        [
          'كل class ليها 5 دوال خاصة: **destructor وcopy constructor وcopy assignment وmove constructor وmove assignment**. ولو ماكتبتش ولا واحدة، الـ compiler بيكتبهم بدالك، عضو عضو.',
          'مع `int` أو `std::string` ده صح بالظبط. ومع raw pointer إنت مأجّره بـ `new` ده غلط بالظبط. فالسؤال دايمًا واحد: **الـ class دي ماسكة حاجة بإيدها؟**',
        ],
      ),
    },
    {
      id: 'rules',
      kind: 'anatomy',
      stacked: true,
      title: t('Three rules', '3 قواعد'),
      body: t('From the best to the most work.', 'من الأحسن للأكتر شغل.'),
      parts: [
        { code: 'Rule of zero', name: t('Write none', 'ماتكتبش حاجة'), says: t('Use members that look after themselves: `std::string`, `std::vector`, smart pointers. Then all five are right for free. **This is the goal for almost every class.**', 'استخدم أعضاء بتاخد بالها من نفسها: `std::string` و`std::vector` والـ smart pointers. ساعتها الخمسة بيطلعوا صح ببلاش. **وده الهدف مع كل class تقريبًا.**') },
        { code: 'Rule of three', name: t('Destructor? Then copy too', 'كتبت destructor؟ يبقى النسخ كمان'), says: t('If you need your own destructor, you almost certainly need both copy functions as well. Otherwise it dies twice.', 'لو احتجت destructor بتاعك، يبقى شبه أكيد محتاج دالتين النسخ كمان. غير كده هيموت مرتين.') },
        { code: 'Rule of five', name: t('And moving on top', 'والنقل فوقهم'), says: t('Since C++11 the two move functions belong to it. Without them your class still works, but it copies where it could move.', 'من أول ‎C++11‎ دالتين النقل بقوا تبعهم. من غيرهم الـ class شغالة عادي، بس بتنسخ في حتت كانت ممكن تنقل فيها.') },
      ],
    },
    {
      id: 'count',
      kind: 'predict',
      title: t('Is this class safe?', 'الـ class دي أمان؟'),
      body: t('No destructor, no copy function. What happens at the copy?', 'مفيش destructor ولا دالة نسخ. إيه اللي هيحصل مع النسخ؟'),
      code: program(cpp`struct Team {
  std::string name;
  std::vector<int> points;
};`, cpp`Team a{"Red", {1, 2, 3}};
Team b = a;
b.points[0] = 100;
b.name = "Blue";
std::cout << a.name << " " << a.points[0];`, 'string', 'vector'),
      options: [
        { screen: 'Red 1', why: t('The free copy copies every member, and string and vector know how to copy themselves properly. Rule of zero.', 'النسخة المجانية بتنسخ كل عضو، والـ string والـ vector عارفين ينسخوا نفسهم صح. دي قاعدة الصفر.') },
        { screen: 'Red 100', why: t('That happens with a raw pointer. A `std::vector` makes a deep copy.', 'دي بتحصل مع raw pointer. لكن `std::vector` بيعمل deep copy.') },
        { screen: 'Blue 100', why: t('`b` is an object of its own, not a reference.', '`b` ده object لوحده مش reference.') },
      ],
      answer: 0,
    },
    {
      id: 'to-zero',
      kind: 'code',
      mode: 'fix',
      title: t('Down to zero', 'نزّلها لصفر'),
      body: t('`Scores` manages an array by hand, and copying it crashes. Do not write four more functions. Replace the pointer with a `std::vector<int>` and throw away everything that is no longer needed.\n\nExpected: `1 7`.', '`Scores` ماسكة array بإيدها، ونسخها بيوقّع البرنامج. ماتكتبش 4 دوال زيادة. بدّل الـ pointer بـ `std::vector<int>` وارمي كل اللي مابقاش ليه لازمة.\n\nالمتوقع: `1 7`.'),
      start: program(cpp`class Scores {
 public:
  explicit Scores(int n) : data{new int[n]{}} {}
  ~Scores() {
    delete[] data;
  }
  int& at(int i) {
    return data[i];
  }

 private:
  int* data;
};`, cpp`Scores a{3};
a.at(0) = 1;
Scores b = a;
b.at(0) = 7;
std::cout << a.at(0) << " " << b.at(0);`, 'vector'),
      solution: program(cpp`class Scores {
 public:
  explicit Scores(int n) : data(n) {}
  int& at(int i) {
    return data[i];
  }

 private:
  std::vector<int> data;
};`, cpp`Scores a{3};
a.at(0) = 1;
Scores b = a;
b.at(0) = 7;
std::cout << a.at(0) << " " << b.at(0);`, 'vector'),
      hints: [t('`std::vector<int> data;` and in the constructor `data(n)` with round brackets: `n` items.', '`std::vector<int> data;` وفي الـ constructor ‏`data(n)` بأقواس مدورة: `n` عناصر.'), t('The destructor goes away completely.', 'الـ destructor يتشال خالص.')],
      check: { cases: [{ output: '1 7' }], calls: [{ code: 'Scores a{5}; Scores b{1}; a.at(4) = 3; b = a; std::cout << b.at(4) << b.at(0);', prints: '30' }], uses: [{ code: 'vector < int >', say: t('Let a `std::vector<int>` hold the numbers.', 'خلي `std::vector<int>` هو اللي يشيل الأرقام.') }] },
      done: t('Less code, and copying **and** moving work. The best destructor is the one you do not write.', 'كود أقل، والنسخ **والنقل** شغالين. أحسن destructor هو اللي ماتكتبوش.'),
    },
    {
      id: 'default',
      kind: 'idea',
      title: t('= default and = delete', '= default و = delete'),
      body: p(
        [
          'Sometimes you want to say it openly. `= default` means "compiler, write the usual one". `= delete` means "this does not exist for my class".',
          'You need `= default` because the rules for what is free are tricky: as soon as you write a destructor, the two **move** functions are no longer made. Then `std::move` silently copies. So: write none of the five, or say something about all five.',
        ],
        [
          'ساعات بتحب تقولها صراحةً. ‏`= default` معناها "يا compiler اكتب العادية". و`= delete` معناها "دي مش موجودة عندي".',
          'وبتحتاج `= default` عشان قواعد المجاني فيها لفة: أول ما تكتب destructor، دالتين الـ **move** مابيتعملوش تاني. وساعتها `std::move` بتنسخ في السر. يبقى: ماتكتبش ولا واحدة من الخمسة، أو اتكلم عن الخمسة كلهم.',
        ],
      ),
      code: program(cpp`class Logger {
 public:
  Logger() = default;
  ~Logger() { std::cout << "bye "; }
  Logger(const Logger&) = delete;
  Logger& operator=(const Logger&) = delete;
  Logger(Logger&&) = default;
  Logger& operator=(Logger&&) = default;
};`, cpp`Logger a;
Logger b = std::move(a);
std::cout << "two objects: ";`, 'utility'),
      after: t('It can be moved, but not copied. That is how an owner of something unique looks.', 'تتنقل بس ماتتنسخش. وده شكل أي حد مالك حاجة مالهاش غير نسخة واحدة.'),
    },
    {
      id: 'uncopyable',
      kind: 'predict',
      title: t('Hand over the only one', 'سلّم الوحيد اللي موجود'),
      body: t('`Ticket` may not be copied.', '`Ticket` ممنوع تتنسخ.'),
      code: program(cpp`struct Ticket {
  int seat = 0;
  explicit Ticket(int s) : seat{s} {}
  Ticket(const Ticket&) = delete;
  Ticket(Ticket&&) = default;
};

void check(Ticket t) {
  std::cout << t.seat;
}`, cpp`Ticket mine{12};
check(mine);`),
      options: [
        { screen: '12', why: t('`check` takes it by value, so `mine` would have to be copied.', '`check` بتاخدها بالقيمة، يعني `mine` لازم تتنسخ.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('"use of deleted function". You have to give it away knowingly: `check(std::move(mine));`. Or `check` takes a `const Ticket&` and only looks.', '"use of deleted function". لازم تتنازل عنها وإنت عارف: `check(std::move(mine));`. أو `check` تاخد `const Ticket&` وتتفرج بس.') },
        { screen: '0', why: t('Nothing is left empty here, because it does not even start.', 'مفيش حاجة هتفضى هنا، لأنه مش هيبدأ أصلًا.') },
      ],
      answer: 1,
    },
    {
      id: 'swap',
      kind: 'watch',
      title: t('Copy and swap', 'انسخ وبدّل'),
      body: t('If you really have to write all of it, here is a famous shortcut. `operator=` takes its parameter **by value**: the copy (or the move!) has already happened when it starts. Then just swap.', 'لو اضطريت تكتبهم كلهم، فيه اختصار مشهور. ‏`operator=` بتاخد الـ parameter **بالقيمة**: النسخ (أو النقل!) بيكون حصل خلاص لما تبدأ. وبعدها بدّل وبس.'),
      code: program(cpp`class Note {
 public:
  explicit Note(int v) : value{new int{v}} {}
  Note(const Note& o) : value{new int{*o.value}} {}
  Note(Note&& o) noexcept : value{std::exchange(o.value, nullptr)} {}
  Note& operator=(Note other) noexcept {
    std::swap(value, other.value);
    return *this;
  }
  ~Note() { delete value; }
  int get() const { return *value; }

 private:
  int* value;
};`, cpp`Note a{1};
Note b{2};
b = a;
std::cout << b.get();
b = Note{3};
std::cout << b.get();`, 'utility'),
      after: t('One `operator=` for both cases. `other` takes the old box along when it ends.', '`operator=` واحدة للحالتين. و`other` بتاخد الصندوق القديم معاها وهي ماشية.'),
    },
    {
      id: 'decide',
      kind: 'code',
      mode: 'write',
      title: t('A class that owns nothing', 'class مش مالكة حاجة'),
      body: t('Not every pointer is owned. `Player` only **points** at a team that belongs to `main`. How many of the five does it need? Write `Player` with a constructor and `score(n)`, which adds points to the team. Expected: `7`.', 'مش كل pointer معناه ملكية. ‏`Player` **بيشاور** بس على فريق بتاع `main`. محتاج كام من الخمسة؟ اكتب `Player` بـ constructor و`score(n)` اللي بتزوّد نقط الفريق. المتوقع: `7`.'),
      start: program(cpp`struct Team {
  int points = 0;
};

class Player {

};`, cpp`Team red;
Player a{&red};
Player b = a;
a.score(3);
b.score(4);
std::cout << red.points;`),
      solution: program(cpp`struct Team {
  int points = 0;
};

class Player {
 public:
  explicit Player(Team* t) : team{t} {}
  void score(int n) {
    team->points += n;
  }

 private:
  Team* team;
};`, cpp`Team red;
Player a{&red};
Player b = a;
a.score(3);
b.score(4);
std::cout << red.points;`),
      hints: [t('It did not `new` anything, so it must not `delete` anything.', 'هو ماعملش `new` لحاجة، يبقى ممنوع يعمل `delete` لحاجة.'), t('`explicit Player(Team* t) : team{t} {}`', '`explicit Player(Team* t) : team{t} {}`')],
      check: { cases: [{ output: '7' }], calls: [{ code: 'Team x, y; Player p{&x}; Player q{&y}; q = p; q.score(5); std::cout << x.points << y.points;', prints: '50' }] },
      done: t('None! Here copying the address is exactly right: both players are in the same team. The question is never "is there a pointer?" but "who has to delete?".', 'ولا واحدة! هنا نسخ العنوان هو الصح بالظبط: الاتنين في نفس الفريق. السؤال مش "فيه pointer؟"، السؤال "مين اللي عليه الـ delete؟".'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Rule of zero: members that clean up after themselves, and nothing to write.', 'قاعدة الصفر: أعضاء بتنضّف ورا نفسها، ومفيش حاجة تكتبها.'),
        t('Own destructor? Then think about all five.', 'كتبت destructor؟ يبقى فكّر في الخمسة.'),
        t('`= default` for the usual one, `= delete` for never.', '`= default` للعادية، و`= delete` للممنوع.'),
        t('A pointer that only looks needs none of this.', 'الـ pointer اللي بيشاور بس مش محتاج أي حاجة من ده.'),
      ],
      next: t('Next: a pointer that deletes by itself.', 'اللي جاي: pointer بيمسح لوحده.'),
    },
  ],
};
