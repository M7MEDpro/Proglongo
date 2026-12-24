import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const RACE = `#include <iostream>
#include <thread>

int main() {
  int counter = 0;
  auto work = [&] {
    for (int i = 0; i < 50'000'000; i++) counter++;
  };
  std::thread a(work), b(work);
  a.join();
  b.join();
  std::cout << (counter == 100'000'000 ? "all there" : "some are missing") << "\\n";
}
`;

export const mutexLesson: Lesson = {
  id: 'c16-mutex',
  title: t('Occupied!', 'مشغول!'),
  shortTitle: 'Data races & std::mutex',
  goal: t('Recognize a data race and protect shared data with a lock.', 'اعرف الـ data race، واحمي الداتا المشتركة بقفل.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Two at one piggy bank', 'اتنين على حصالة واحدة'),
      body: p(
        [
          'There are 100 pounds in the box, and a slip of paper says "100". Ali reads 100, Mona reads 100. Ali puts in 10 and writes "110". Mona puts in 10 and writes "110". There are 120 inside, but the slip says 110.',
          'That is a **data race**: two threads use the same variable at the same time, and at least one of them writes. In C++ this is not just a wrong number, it is **undefined behavior**: anything may happen.',
          'The worst thing about it: it goes well for days, and fails in front of the customer.',
        ],
        [
          'في الحصالة 100 جنيه، وورقة مكتوب عليها "100". علي قرا 100، ومنى قرت 100. علي حط 10 وكتب "110". ومنى حطت 10 وكتبت "110". جوه 120، بس الورقة بتقول 110.',
          'ده اسمه **data race**: اتنين threads بيستخدموا نفس المتغير في نفس الوقت، وواحد فيهم على الأقل بيكتب. وفي ‎C++‎ ده مش مجرد رقم غلط، ده **undefined behavior**: ممكن يحصل أي حاجة.',
          'وأوحش حاجة فيه: بيمشي تمام أيام، ويقع قدام الزبون.',
        ],
      ),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('counter++ is not one step', 'counter++ مش خطوة واحدة'),
      body: t('The processor needs three. Between any two of them the other thread can cut in.', 'المعالج محتاج تلاتة. وبين أي اتنين منهم الـ thread التاني ممكن يدخل.'),
      parts: [
        { code: 'load', name: t('Read', 'اقرا'), says: t('Fetch the value from memory: 100.', 'هات القيمة من الذاكرة: 100.') },
        { code: 'add 1', name: t('Calculate', 'احسب'), says: t('In the processor: 101. Memory still says 100!', 'جوه المعالج: 101. والذاكرة لسه بتقول 100!') },
        { code: 'store', name: t('Write', 'اكتب'), says: t('Back into memory. If the other one has written in the meantime, his work is lost.', 'رجّعها للذاكرة. ولو التاني كتب في الوقت ده، شغله ضاع.') },
      ],
    },
    {
      id: 'race',
      kind: 'terminal',
      title: t('See it happen', 'شوفها بتحصل'),
      body: t('Two threads, each counts to 50 million. The result should be 100 million.', 'اتنين threads، كل واحد بيعد لـ 50 مليون. المفروض الناتج 100 مليون.'),
      files: { 'main.cpp': RACE },
      commands: [
        { ask: t('Build it with `-pthread` into `app`', 'ابنيه بـ `-pthread` لـ `app`'), run: 'g++ -pthread main.cpp -o app', also: 'g\\+\\+ (?:-std=c\\+\\+20 )?-pthread main\\.cpp -o app', prints: '', says: t('No warning at all. The compiler does not see races.', 'من غير أي تحذير. الـ compiler مابيشوفش الـ races.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'some are missing', says: t('Millions were lost, and a different number each time. On a very busy computer it may even come out right once in a while: that is what makes races so treacherous.', 'ملايين ضاعوا، وكل مرة رقم مختلف. ولو الجهاز مشغول جدًا ممكن تطلع صح مرة بالصدفة، وده اللي مخلي الـ races غدّارة.') },
        { ask: t('Now with a mutex around `counter++`. Build it again', 'دلوقتي بـ mutex حوالين `counter++`. ابنيه تاني'), run: 'g++ -pthread main.cpp -o app', also: 'g\\+\\+ (?:-std=c\\+\\+20 )?-pthread main\\.cpp -o app', edit: { file: 'main.cpp', text: RACE.replace('#include <iostream>\n', '#include <iostream>\n#include <mutex>\n').replace('  int counter = 0;\n', '  int counter = 0;\n  std::mutex m;\n').replace("i++) counter++;", 'i++) {\n      std::lock_guard lock(m);\n      counter++;\n    }') }, prints: '', says: t('Only one thread at a time gets past the lock.', 'thread واحد بس في المرة بيعدي القفل.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'all there', says: t('Always, every time.', 'دايمًا، كل مرة.') },
      ],
      done: t('Shared **and** written → needs protection. Only read by all? Then not.', 'مشتركة **و**بتتكتب ← محتاجة حماية. كله بيقرا بس؟ يبقى لأ.'),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('The key on the hook', 'المفتاح على المسمار'),
      body: t('`std::mutex` is the key to a toilet. `std::lock_guard` takes it and hangs it back at the `}` by itself, even if an exception flies.', '`std::mutex` هو مفتاح الحمام. و`std::lock_guard` بياخده، وبيرجّعه لوحده عند الـ `}`، حتى لو exception طارت.'),
      code: program('', cpp`int money = 100;
std::mutex m;

auto deposit = [&](int n) {
  std::lock_guard lock(m);
  money += n;
};

std::jthread ali(deposit, 10);
std::jthread mona(deposit, 10);
ali.join();
mona.join();
std::cout << money;`, 'mutex', 'thread'),
      after: t('Never call `m.lock()` and `m.unlock()` yourself. One `return` in between, and the toilet is locked forever.', 'عمرك ما تنادي `m.lock()` و`m.unlock()` بإيدك. ‏`return` واحدة في النص، والحمام مقفول للأبد.'),
    },
    {
      id: 'scope',
      kind: 'predict',
      title: t('How long is it locked?', 'مقفول لحد إمتى؟'),
      body: t('`try_lock()` asks: is the key there? It returns `false` instead of waiting.', '`try_lock()` بتسأل: المفتاح موجود؟ وبترجّع `false` بدل ما تستنى.'),
      code: program('', cpp`std::mutex m;
{
  std::lock_guard lock(m);
  std::jthread t([&] { std::cout << m.try_lock(); });
}
std::cout << m.try_lock();`, 'mutex', 'thread'),
      options: [
        { screen: '01', why: t('Inside the block it is taken. After the `}` the key hangs on the hook again.', 'جوه البلوك متاخد. وبعد الـ `}` المفتاح رجع مكانه.') },
        { screen: '00', why: t('`lock_guard` gives it back at the `}`.', '`lock_guard` بيرجّعه عند الـ `}`.') },
        { screen: '11', why: t('While `lock` lives, nobody else gets the key.', 'طول ما `lock` عايش محدش تاني بياخد المفتاح.') },
      ],
      answer: 0,
    },
    {
      id: 'class',
      kind: 'idea',
      title: t('Data and lock belong together', 'الداتا والقفل مع بعض'),
      body: p(
        [
          'A lock only helps if **everybody** uses it. One single place that forgets it, and the race is back.',
          'So hide both in one class: the data `private`, the mutex next to it, and every member function locks first. Then nobody can forget it.',
          'The mutex is `mutable`: a `const` function that only reads also has to lock it.',
          'And keep it short: lock, take or put, release. Never calculate for long, print or wait for input while holding a lock. The others are queueing outside.',
        ],
        [
          'القفل بينفع بس لو **الكل** بيستخدمه. مكان واحد نسيه، والـ race رجعت.',
          'فخبي الاتنين في class واحدة: الداتا `private`، والـ mutex جنبها، وكل member function بتقفل الأول. كده محدش يقدر ينسى.',
          'والـ mutex ‏`mutable`: لأن دالة `const` بتقرا بس لازم تقفله هي كمان.',
          'وخليها قصيرة: اقفل، خد أو حط، وافتح. عمرك ما تحسب كتير أو تطبع أو تستنى input وإنت ماسك القفل. الباقي واقفين طابور بره.',
        ],
      ),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('A safe counter', 'عداد أمان'),
      body: t('Complete `Counter`: `add(n)` and `value()`, both protected by a `std::lock_guard`. Expected: `40`.', 'كمّل `Counter`: ‏`add(n)` و`value()`، والاتنين محميين بـ `std::lock_guard`. المتوقع: `40`.'),
      start: program(cpp`class Counter {
public:

private:
  mutable std::mutex m;
  int count = 0;
};`, cpp`Counter c;
{
  std::vector<std::jthread> team;
  for (int i = 0; i < 4; i++) {
    team.emplace_back([&c] { for (int k = 0; k < 10; k++) c.add(1); });
  }
}
std::cout << c.value();`, 'mutex', 'thread', 'vector'),
      solution: program(cpp`class Counter {
public:
  void add(int n) {
    std::lock_guard lock(m);
    count += n;
  }

  int value() const {
    std::lock_guard lock(m);
    return count;
  }

private:
  mutable std::mutex m;
  int count = 0;
};`, cpp`Counter c;
{
  std::vector<std::jthread> team;
  for (int i = 0; i < 4; i++) {
    team.emplace_back([&c] { for (int k = 0; k < 10; k++) c.add(1); });
  }
}
std::cout << c.value();`, 'mutex', 'thread', 'vector'),
      hints: [t('First line of both functions: `std::lock_guard lock(m);`', 'أول سطر في الدالتين: `std::lock_guard lock(m);`')],
      check: { cases: [{ output: '40' }], calls: [{ code: 'Counter c; c.add(5); c.add(-7); std::cout << c.value();', prints: '-2' }], uses: [{ code: 'std::lock_guard', say: t('Here it would also work without a lock, because the practice box runs threads one after the other. On a real computer it would not. Lock both functions with `std::lock_guard`.', 'هنا كان هيشتغل من غير قفل كمان، لأن صندوق التدريب بيمشّي الـ threads ورا بعض. على جهاز بجد لأ. اقفل الدالتين بـ `std::lock_guard`.') }] },
      done: t('Whoever uses `Counter` does not have to know anything about threads.', 'اللي بيستخدم `Counter` مش محتاج يعرف أي حاجة عن الـ threads.'),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('The last ticket', 'آخر تذكرة'),
      body: t('Write a class `Tickets(n)`: `buy(name)` returns `true` and remembers the name if one is left, otherwise `false`. `left()` and `buyers()` (a copy of the `std::vector<std::string>`). Checking **and** taking must happen under the same lock! Expected: `110 0 Ali Mona`.', 'اكتب class ‏`Tickets(n)`: ‏`buy(name)` بترجّع `true` وتفتكر الاسم لو فاضل، وغير كده `false`. و`left()` و`buyers()` (نسخة من الـ `std::vector<std::string>`). السؤال **و**الأخد لازم يحصلوا تحت نفس القفل! المتوقع: `110 0 Ali Mona`.'),
      start: program('', cpp`Tickets concert(2);
std::cout << concert.buy("Ali") << concert.buy("Mona") << concert.buy("Zain") << " " << concert.left();
for (const std::string& name : concert.buyers()) std::cout << " " << name;`, 'mutex', 'string', 'thread', 'vector'),
      solution: program(cpp`class Tickets {
public:
  explicit Tickets(int n) : free(n) {}

  bool buy(const std::string& name) {
    std::lock_guard lock(m);
    if (free == 0) return false;
    free--;
    names.push_back(name);
    return true;
  }

  int left() const {
    std::lock_guard lock(m);
    return free;
  }

  std::vector<std::string> buyers() const {
    std::lock_guard lock(m);
    return names;
  }

private:
  mutable std::mutex m;
  int free;
  std::vector<std::string> names;
};`, cpp`Tickets concert(2);
std::cout << concert.buy("Ali") << concert.buy("Mona") << concert.buy("Zain") << " " << concert.left();
for (const std::string& name : concert.buyers()) std::cout << " " << name;`, 'mutex', 'string', 'thread', 'vector'),
      hints: [t('In `buy`: lock, `if (free == 0) return false;`, then take. The lock is released with every `return`.', 'في `buy`: اقفل، و`if (free == 0) return false;`، وبعدها خد. والقفل بيتفتح مع أي `return`.'), t('`buyers()` returns a copy. A reference would be used outside without a lock.', '`buyers()` بترجّع نسخة. لو reference هتتستخدم بره من غير قفل.')],
      check: { cases: [{ output: '110 0 Ali Mona' }], calls: [{ code: 'Tickets t(0); std::cout << t.buy("a") << t.left() << t.buyers().size(); Tickets u(5); { std::jthread a([&] { u.buy("x"); u.buy("y"); }); } std::cout << u.left();', prints: '0003' }], uses: [{ code: 'std::lock_guard', say: t('Protect every function with a `std::lock_guard`.', 'احمي كل دالة بـ `std::lock_guard`.') }] },
      done: t('If you asked `left() > 0` first and bought afterwards, somebody could have snatched the last ticket in between.', 'لو سألت `left() > 0` الأول واشتريت بعدها، حد تاني ممكن يخطف آخر تذكرة في النص.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Shared and written at the same time → data race → undefined behavior.', 'مشترك وبيتكتب في نفس الوقت ← data race ← ‏undefined behavior.'),
        t('`std::lock_guard lock(m);` until the `}`.', '`std::lock_guard lock(m);` لحد الـ `}`.'),
        t('Data and mutex together in one class.', 'الداتا والـ mutex مع بعض في class واحدة.'),
        t('Ask and act under the same lock, and keep it short.', 'اسأل ونفّذ تحت نفس القفل، وخليها قصيرة.'),
      ],
      next: t('Next: one value without a lock, and two locks that block each other.', 'اللي جاي: قيمة من غير قفل، وقفلين بيعطلوا بعض.'),
    },
  ],
};
