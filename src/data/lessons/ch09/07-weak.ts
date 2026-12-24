import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const person = (friend: string) => cpp`struct Person {
  std::string name;
  std::${friend}<Person> friendOf;
  explicit Person(const std::string& n) : name{n} {}
  ~Person() { std::cout << name << " gone\n"; }
};`;

export const weakPointers: Lesson = {
  id: 'c9-weak',
  title: t('Look without holding: weak_ptr', 'بص من غير ما تمسك: weak_ptr'),
  shortTitle: 'weak_ptr & cycles',
  goal: t('Break circles of owners, and ask safely whether something is still alive.', 'اكسر دواير المالكين، واسأل بأمان الحاجة لسه عايشة ولا لأ.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('After you! No, after you!', 'اتفضل إنت الأول! لأ إنت الأول!'),
      body: p(
        [
          'Two polite people stand at a door, and each waits for the other to go first. They will still be standing there tomorrow.',
          'That happens with `shared_ptr` when A owns B **and** B owns A. Each counter stays at 1 because of the other. Nobody ever reaches 0, and nothing is ever deleted. A leak, in spite of smart pointers.',
        ],
        [
          'اتنين مؤدبين واقفين قدام باب، وكل واحد مستني التاني يدخل الأول. هتلاقيهم واقفين لبكرة.',
          'ده بيحصل مع `shared_ptr` لما A مالك B **و**B مالك A. كل عدّاد واقف عند 1 بسبب التاني. محدش بيوصل 0، ومفيش حاجة بتتمسح. يعني leak مع إننا بنستخدم smart pointers.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('The circle', 'الدايرة'),
      body: t('Both should say "gone" at the end. Neither does, and a warning appears.', 'المفروض الاتنين يقولوا "gone" في الآخر. ولا واحد فيهم بيقولها، وبيظهر warning.'),
      code: program(person('shared_ptr'), cpp`auto a = std::make_shared<Person>("Nour");
auto b = std::make_shared<Person>("Ali");
a->friendOf = b;
b->friendOf = a;
std::cout << a.use_count() << b.use_count() << "\n";`, 'memory', 'string'),
      after: t('`a` and `b` end, the counters drop from 2 to 1, and there they stay forever.', '`a` و`b` بيخلصوا، والعدادين ينزلوا من 2 لـ 1، ويفضلوا هناك للأبد.'),
    },
    {
      id: 'weak',
      kind: 'idea',
      title: t('A visitor card', 'كارت زيارة'),
      body: p(
        [
          'A `std::weak_ptr` knows where the object is, but **does not own it**. It does not raise the counter. It is a visitor card, not a rental contract.',
          'Because it owns nothing, the object may be gone by the time you come. So you cannot use it directly. First you knock: `lock()` returns a `shared_ptr`. If the object still lives, you are a co-owner for a moment. If not, it is empty.',
        ],
        [
          'الـ `std::weak_ptr` عارف الـ object فين، بس **مش مالكه**. مش بيزوّد العداد. ده كارت زيارة مش عقد إيجار.',
          'ولأنه مش مالك حاجة، ممكن الـ object يكون مشي على ما توصل. فمش هينفع تستخدمه على طول. لازم تخبّط الأول: `lock()` بترجّع `shared_ptr`. لو لسه عايش بتبقى شريك للحظة. ولو لأ بيرجع فاضي.',
        ],
      ),
      code: program('', cpp`std::weak_ptr<int> card;
{
  auto owner = std::make_shared<int>(42);
  card = owner;
  if (auto p = card.lock()) std::cout << *p << "\n";
}
if (auto p = card.lock()) {
  std::cout << *p << "\n";
} else {
  std::cout << "nobody home\n";
}`, 'memory'),
    },
    {
      id: 'break',
      kind: 'code',
      mode: 'fix',
      title: t('Break the circle', 'اكسر الدايرة'),
      body: t('A friend does not own his friend. Change **one word** in `Person`, so both leave at the end. Expected: `11`, `Ali gone`, `Nour gone`.', 'الصاحب مش مالك صاحبه. غيّر **كلمة واحدة** في `Person` بحيث الاتنين يمشوا في الآخر. المتوقع: `11` و`Ali gone` و`Nour gone`.'),
      start: program(person('shared_ptr'), cpp`auto a = std::make_shared<Person>("Nour");
auto b = std::make_shared<Person>("Ali");
a->friendOf = b;
b->friendOf = a;
std::cout << a.use_count() << b.use_count() << "\n";`, 'memory', 'string'),
      solution: program(person('weak_ptr'), cpp`auto a = std::make_shared<Person>("Nour");
auto b = std::make_shared<Person>("Ali");
a->friendOf = b;
b->friendOf = a;
std::cout << a.use_count() << b.use_count() << "\n";`, 'memory', 'string'),
      hints: [t('`std::weak_ptr<Person> friendOf;`', '`std::weak_ptr<Person> friendOf;`')],
      check: { cases: [{ output: '11\nAli gone\nNour gone' }] },
      done: t('Rule of thumb for trees: parents own their children (`shared_ptr` or `unique_ptr`), children only know their parents (`weak_ptr` or a plain pointer).', 'قاعدة للأشجار: الأب مالك ولاده (`shared_ptr` أو `unique_ptr`)، والولاد عارفين أبوهم بس (`weak_ptr` أو pointer عادي).'),
    },
    {
      id: 'expired',
      kind: 'predict',
      title: t('Still there?', 'لسه موجود؟'),
      body: t('`expired()` asks whether the object is already gone.', '`expired()` بتسأل: الـ object مشي خلاص؟'),
      code: program('', cpp`auto a = std::make_shared<int>(5);
std::weak_ptr<int> w = a;
auto b = a;
a.reset();
std::cout << w.expired();
b.reset();
std::cout << w.expired() << w.use_count();`, 'memory'),
      options: [
        { screen: '010', why: t('After `a.reset()` there is still `b`. Only the last owner takes the object along. The card does not count.', 'بعد `a.reset()` لسه فيه `b`. آخر مالك بس هو اللي بياخد الـ object معاه. والكارت مش محسوب.') },
        { screen: '110', why: t('`reset` only ends **this one** ownership.', '`reset` بتنهي **الملكية دي** بس.') },
        { screen: '001', why: t('A `weak_ptr` keeps nothing alive.', 'الـ `weak_ptr` مش بيخلي حاجة عايشة.') },
      ],
      answer: 0,
    },
    {
      id: 'target',
      kind: 'code',
      mode: 'write',
      title: t('The target is gone', 'الهدف مشي'),
      body: t('A rocket follows a ship. Others may destroy the ship first. Write `fly()`: if the ship still lives, take 50 off its health and print `hit`, otherwise print `missed`.\n\nExpected: `hit 50`, then `missed`.', 'صاروخ ماشي ورا سفينة. وممكن حد تاني يدمر السفينة قبله. اكتب `fly()`: لو السفينة لسه عايشة نقّص 50 من صحتها واطبع `hit`، غير كده اطبع `missed`.\n\nالمتوقع: `hit 50` وبعدها `missed`.'),
      start: program(cpp`struct Ship {
  int health = 100;
};

class Rocket {
 public:
  explicit Rocket(const std::shared_ptr<Ship>& s) : target{s} {}
  void fly() {

  }

 private:
  std::weak_ptr<Ship> target;
};`, cpp`auto ship = std::make_shared<Ship>();
Rocket r{ship};
r.fly();
std::cout << " " << ship->health << "\n";
ship.reset();
r.fly();`, 'memory'),
      solution: program(cpp`struct Ship {
  int health = 100;
};

class Rocket {
 public:
  explicit Rocket(const std::shared_ptr<Ship>& s) : target{s} {}
  void fly() {
    if (auto ship = target.lock()) {
      ship->health -= 50;
      std::cout << "hit";
    } else {
      std::cout << "missed";
    }
  }

 private:
  std::weak_ptr<Ship> target;
};`, cpp`auto ship = std::make_shared<Ship>();
Rocket r{ship};
r.fly();
std::cout << " " << ship->health << "\n";
ship.reset();
r.fly();`, 'memory'),
      hints: [t('`if (auto ship = target.lock()) { … } else { … }`', '`if (auto ship = target.lock()) { … } else { … }`'), t('Inside, `ship` is a `shared_ptr`: `ship->health -= 50;`', 'جوه الـ if الـ `ship` عبارة عن `shared_ptr`: ‏`ship->health -= 50;`')],
      check: { cases: [{ output: 'hit 50\nmissed' }], calls: [{ code: 'auto s = std::make_shared<Ship>(); Rocket a{s}, b{s}; a.fly(); b.fly(); std::cout << s->health << s.use_count();', prints: 'hithit01' }] },
      done: t('With a raw pointer the second flight would have hit freed memory. Here it is a normal case with a normal answer.', 'مع raw pointer الطلعة التانية كانت هتضرب في ذاكرة اترجّعت. هنا بقت حالة عادية ليها رد عادي.'),
    },
    {
      id: 'choose',
      kind: 'anatomy',
      stacked: true,
      title: t('Which pointer, then?', 'يبقى أنهي pointer؟'),
      body: t('All four in one look. Ask: who is responsible for the end?', 'الأربعة في نظرة واحدة. اسأل: مين المسؤول عن النهاية؟'),
      parts: [
        { code: 'std::unique_ptr<T>', name: t('I alone', 'أنا لوحدي'), says: t('The normal case for anything on the heap.', 'الحالة العادية لأي حاجة على الـ heap.') },
        { code: 'std::shared_ptr<T>', name: t('We together', 'إحنا مع بعض'), says: t('No single owner can be named.', 'مش عارف تسمّي مالك واحد.') },
        { code: 'std::weak_ptr<T>', name: t('Not me, and it may be gone', 'مش أنا، وممكن يكون مشي'), says: t('Looks at something shared: caches, targets, the way back up in a tree.', 'بيبص على حاجة مشتركة: cache، أهداف، أو الطريق لفوق في شجرة.') },
        { code: 'T* / T&', name: t('Not me, but it certainly lives', 'مش أنا، بس أكيد عايش'), says: t('The usual thing for function parameters. `T*` if there may be nothing.', 'المعتاد في الـ parameters. و`T*` لو ممكن مايبقاش فيه حاجة.') },
      ],
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Two `shared_ptr` in a circle never end.', 'اتنين `shared_ptr` في دايرة عمرهم ما بيخلصوا.'),
        t('A `weak_ptr` watches without owning.', 'الـ `weak_ptr` بيتفرج من غير ما يملك.'),
        t('`if (auto p = w.lock())` asks and holds in one step.', '`if (auto p = w.lock())` بتسأل وتمسك في خطوة واحدة.'),
        t('Every pointer type answers "who is responsible?".', 'كل نوع pointer بيجاوب على "مين المسؤول؟".'),
      ],
      next: t('Next: you build `std::vector` yourself. For real this time.', 'اللي جاي: هتبني `std::vector` بنفسك. والمرة دي بجد.'),
    },
  ],
};
