import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const TABLE = (eat: string) => `#include <chrono>
#include <iostream>
#include <mutex>
#include <thread>

using namespace std::chrono_literals;

std::timed_mutex fork1, fork2;

${eat}

int main() {
  bool ali = false, mona = false;
  std::thread a([&] { ali = eat(fork1, fork2); });
  std::thread b([&] { mona = eat(fork2, fork1); });
  a.join();
  b.join();
  std::cout << (ali && mona ? "both have eaten" : "stuck") << "\\n";
}
`;

export const atomicLesson: Lesson = {
  id: 'c16-atomic',
  title: t('Without a lock, and locked out', 'من غير قفل، ومقفول بره'),
  shortTitle: 'std::atomic & deadlocks',
  goal: t('Count safely without a mutex, and avoid two threads waiting for each other forever.', 'عد بأمان من غير mutex، وتجنّب إن اتنين threads يستنوا بعض للأبد.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('One single, indivisible step', 'خطوة واحدة ماتتقسمش'),
      body: p(
        [
          'For one number a mutex is like a security guard for one coin. The processor itself can do "read, add, write" in **one** step that nobody can cut into.',
          '`std::atomic<int> counter = 0;` Now `counter++` is safe, from as many threads as you like, and much faster than a lock.',
          'Atom comes from Greek: indivisible.',
        ],
        [
          'الـ mutex لرقم واحد زي حارس أمن على جنيه. المعالج نفسه يعرف يعمل "اقرا وزوّد واكتب" في خطوة **واحدة** محدش يقدر يدخل في نصها.',
          '`std::atomic<int> counter = 0;` ودلوقتي `counter++` أمان، من أي عدد threads، وأسرع بكتير من القفل.',
          'وكلمة atom أصلها يوناني: الحاجة اللي ماتتقسمش.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Counting and signalling', 'عد وإشارة'),
      body: t('The two everyday uses: a counter and a flag ("stop now", "ready").', 'أشهر استخدامين: عداد، وعلم ("اقف"، "جاهز").'),
      code: program('', cpp`std::atomic<int> visitors = 0;
std::atomic<bool> open = true;
{
  std::jthread door1([&] { for (int i = 0; i < 3; i++) visitors++; });
  std::jthread door2([&] { visitors += 2; });
}
open = false;

int before = visitors.exchange(0);
std::cout << before << " came, now " << visitors << (open ? " open" : " closed");`, 'atomic', 'thread'),
      after: t('`exchange` puts a new value in and hands out the old one, in one step.', '`exchange` بتحط قيمة جديدة وتطلّعلك القديمة، في خطوة واحدة.'),
    },
    {
      id: 'trap',
      kind: 'predict',
      title: t('Atomic, and still wrong', 'atomic، ولسه غلط'),
      body: t('Ten threads call this function, and there is 1 ticket. `tickets` is atomic. Is everything fine?', 'عشر threads بينادوا الدالة دي، وفيه تذكرة واحدة. و`tickets` ‏atomic. كله تمام؟'),
      code: '#include <atomic>\n\nstd::atomic<int> tickets = 1;\n\nbool buy() {\n  if (tickets > 0) {\n    tickets--;\n    return true;\n  }\n  return false;\n}\n',
      shown: true,
      options: [
        { label: t('No: several could get in', 'لأ: ممكن كذا واحد يدخل'), why: t('Every single step is atomic, but between the question and the `--` there is a gap. Two ask, both see 1, both buy, and `tickets` is -1. For question **and** action together you need a mutex.', 'كل خطوة لوحدها atomic، بس بين السؤال والـ `--` فيه فراغ. اتنين يسألوا، والاتنين يشوفوا 1، والاتنين يشتروا، و`tickets` تبقى -1. للسؤال **و**الفعل مع بعض محتاج mutex.') },
        { label: t('Yes, it is atomic', 'آه، ما هي atomic'), why: t('Only each step for itself.', 'كل خطوة لوحدها بس.') },
      ],
      answer: 0,
    },
    {
      id: 'dead',
      kind: 'idea',
      title: t('Two forks, two hungry people', 'شوكتين واتنين جعانين'),
      body: p(
        [
          'To eat, you need both forks. Ali takes the left one and waits for the right. Mona takes the right one and waits for the left. Both are polite, nobody lets go. They are still sitting there today.',
          'That is a **deadlock**: thread A holds lock 1 and wants 2, thread B holds 2 and wants 1. The program does not crash. It simply does nothing any more.',
          'Three ways out:\n- Take all locks **at once**: `std::scoped_lock both(m1, m2);`\n- Everybody takes them in the **same order**\n- Best of all: never hold two at the same time',
        ],
        [
          'عشان تاكل محتاج الشوكتين. علي خد الشمال ومستني اليمين. ومنى خدت اليمين ومستنية الشمال. والاتنين مؤدبين ومحدش بيسيب. وهم قاعدين لحد النهارده.',
          'ده اسمه **deadlock**: ‏thread A ماسك قفل 1 وعايز 2، و thread B ماسك 2 وعايز 1. البرنامج مش بيقع. هو بس مابيعملش حاجة تاني.',
          'تلات طرق للخروج:\n- خد كل الأقفال **مرة واحدة**: `std::scoped_lock both(m1, m2);`\n- كله ياخدهم **بنفس الترتيب**\n- والأحسن من كله: ماتمسكش اتنين في نفس الوقت أصلًا',
        ],
      ),
    },
    {
      id: 'table',
      kind: 'terminal',
      title: t('Sit down at the table', 'اقعد على الترابيزة'),
      body: t('So that the program does not hang forever, they give up here after 300 ms (`std::timed_mutex`).', 'عشان البرنامج مايعلقش للأبد، هنا بيستسلموا بعد 300 ms (‏`std::timed_mutex`).'),
      files: { 'main.cpp': TABLE('bool eat(std::timed_mutex& first, std::timed_mutex& second) {\n  std::lock_guard one(first);\n  std::this_thread::sleep_for(100ms);\n  std::unique_lock two(second, 300ms);\n  return two.owns_lock();\n}') },
      commands: [
        { ask: t('Build it as C++20 with `-pthread` into `app`', 'ابنيه كـ ‎C++20‎ بـ `-pthread` لـ `app`'), run: 'g++ -std=c++20 -pthread main.cpp -o app', prints: '', says: t('Again no warning.', 'تاني من غير تحذير.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'stuck', says: t('With an ordinary mutex you would have had to press Ctrl+C now.', 'مع mutex عادي كنت هتدوس Ctrl+C دلوقتي.') },
        { ask: t('Now both forks at once, with `std::scoped_lock`. Build again', 'دلوقتي الشوكتين مرة واحدة بـ `std::scoped_lock`. ابني تاني'), run: 'g++ -std=c++20 -pthread main.cpp -o app', edit: { file: 'main.cpp', text: TABLE('bool eat(std::timed_mutex& first, std::timed_mutex& second) {\n  std::scoped_lock both(first, second);\n  std::this_thread::sleep_for(100ms);\n  return true;\n}') }, prints: '', says: t('`scoped_lock` never holds one and waits for the other.', '`scoped_lock` عمره ما بيمسك واحد ويستنى التاني.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'both have eaten', says: t('One after the other, but both.', 'واحد ورا التاني، بس الاتنين.') },
      ],
      done: t('Two locks → `std::scoped_lock`. Always.', 'قفلين ← `std::scoped_lock`. دايمًا.'),
    },
    {
      id: 'fix',
      kind: 'code',
      mode: 'fix',
      title: t('The bank hangs', 'البنك علّق'),
      body: t('Transferring to **yourself** locks the same mutex twice: a deadlock with only one thread. Repair `transfer`: return at once if both are the same account, and take both locks with a single `std::scoped_lock`. Expected: `70 80`.', 'لو حوّلت **لنفسك** هتقفل نفس الـ mutex مرتين: deadlock بـ thread واحد بس. صلّح `transfer`: ارجع على طول لو نفس الحساب، وخد القفلين بـ `std::scoped_lock` واحدة. المتوقع: `70 80`.'),
      start: program(cpp`struct Account {
  std::mutex m;
  int money;
  explicit Account(int start) : money(start) {}
};

void transfer(Account& from, Account& to, int amount) {
  std::lock_guard one(from.m);
  std::lock_guard two(to.m);
  from.money -= amount;
  to.money += amount;
}`, cpp`Account ali(100), mona(50);
transfer(ali, mona, 30);
transfer(ali, ali, 10);
std::cout << ali.money << " " << mona.money;`, 'mutex'),
      solution: program(cpp`struct Account {
  std::mutex m;
  int money;
  explicit Account(int start) : money(start) {}
};

void transfer(Account& from, Account& to, int amount) {
  if (&from == &to) return;
  std::scoped_lock both(from.m, to.m);
  from.money -= amount;
  to.money += amount;
}`, cpp`Account ali(100), mona(50);
transfer(ali, mona, 30);
transfer(ali, ali, 10);
std::cout << ali.money << " " << mona.money;`, 'mutex'),
      hints: [t('Same object? Compare the addresses: `&from == &to`.', 'نفس الـ object؟ قارن العناوين: `&from == &to`.'), t('`std::scoped_lock both(from.m, to.m);`', '`std::scoped_lock both(from.m, to.m);`')],
      check: { cases: [{ output: '70 80' }], uses: [{ code: 'std::scoped_lock', say: t('Take both locks with one `std::scoped_lock`.', 'خد القفلين بـ `std::scoped_lock` واحدة.') }] },
      done: t('And `transfer(a, b)` at the same time as `transfer(b, a)` is safe now, too. That was the second deadlock hiding here.', 'وكمان `transfer(a, b)` في نفس الوقت مع `transfer(b, a)` بقت أمان. ده كان الـ deadlock التاني المستخبي هنا.'),
    },
    {
      id: 'cas',
      kind: 'watch',
      title: t('For the curious: compare and swap', 'للفضوليين: قارن وبدّل'),
      body: t('How do you keep the highest score without a lock? "If it is still `old`, replace it. Otherwise tell me the new value and I try again."', 'إزاي تحتفظ بأعلى سكور من غير قفل؟ "لو لسه `old` بدّلها. غير كده قولي القيمة الجديدة وأجرّب تاني."'),
      code: program(cpp`void record(std::atomic<int>& best, int score) {
  int old = best;
  while (score > old && !best.compare_exchange_weak(old, score)) {
  }
}`, cpp`std::atomic<int> best = 0;
{
  std::vector<std::jthread> players;
  for (int score : {40, 90, 70}) players.emplace_back([&best, score] { record(best, score); });
}
std::cout << best;`, 'atomic', 'thread', 'vector'),
      after: t('Whole data structures can be built without locks this way. That is work for experts: a mutex is almost always good enough.', 'وبالطريقة دي تتعمل data structures كاملة من غير أقفال. بس دي شغلانة خبراء: الـ mutex كفاية تقريبًا دايمًا.'),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('Progress of the download', 'التحميل وصل فين'),
      body: t('Write a class `Progress(total)` with atomics: `add(n)`, `percent()` (whole number, never over 100), `cancel()` and `cancelled()`. Expected: `50 100 1`.', 'اكتب class ‏`Progress(total)` بالـ atomics: ‏`add(n)` و`percent()` (رقم صحيح، وعمره ما يعدي 100) و`cancel()` و`cancelled()`. المتوقع: `50 100 1`.'),
      start: program('', cpp`Progress file(200);
{
  std::jthread a([&] { file.add(60); }), b([&] { file.add(40); });
}
std::cout << file.percent() << " ";
file.add(500);
file.cancel();
std::cout << file.percent() << " " << file.cancelled();`, 'algorithm', 'atomic', 'thread'),
      solution: program(cpp`class Progress {
public:
  explicit Progress(int total) : total(total) {}
  void add(int n) { done += n; }
  int percent() const { return std::min(100, done.load() * 100 / total); }
  void cancel() { stop = true; }
  bool cancelled() const { return stop; }

private:
  int total;
  std::atomic<int> done = 0;
  std::atomic<bool> stop = false;
};`, cpp`Progress file(200);
{
  std::jthread a([&] { file.add(60); }), b([&] { file.add(40); });
}
std::cout << file.percent() << " ";
file.add(500);
file.cancel();
std::cout << file.percent() << " " << file.cancelled();`, 'algorithm', 'atomic', 'thread'),
      hints: [t('`std::atomic<int> done = 0;` and `std::atomic<bool> stop = false;`', '`std::atomic<int> done = 0;` و`std::atomic<bool> stop = false;`'), t('`std::min(100, done.load() * 100 / total)`: `load()` gives the plain `int`.', '`std::min(100, done.load() * 100 / total)`: ‏`load()` بتدي `int` عادي.')],
      check: { cases: [{ output: '50 100 1' }], calls: [{ code: 'Progress p(3); std::cout << p.percent() << p.cancelled(); p.add(1); std::cout << p.percent(); p.add(2); std::cout << p.percent();', prints: '0033100' }], uses: [{ code: 'std::atomic<', say: t('Use `std::atomic`.', 'استخدم `std::atomic`.') }] },
      done: t('That is exactly how a window shows the progress of a thread, and stops it with a button.', 'وده بالظبط اللي بيخلي شباك يعرض thread وصل فين، ويوقفه بزرار.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('One number or flag → `std::atomic`. Several things that belong together → mutex.', 'رقم واحد أو علم ← `std::atomic`. كذا حاجة مرتبطة ببعض ← ‏mutex.'),
        t('Asking and acting separately is a gap, even with atomics.', 'السؤال لوحده والفعل لوحده فيه فراغ، حتى مع الـ atomics.'),
        t('Deadlock: everybody holds one and waits for the other.', 'الـ deadlock: كل واحد ماسك واحد ومستني التاني.'),
        t('Several locks → `std::scoped_lock`.', 'كذا قفل ← `std::scoped_lock`.'),
      ],
      next: t('Next: sleeping until the bell rings.', 'اللي جاي: تنام لحد ما الجرس يرن.'),
    },
  ],
};
