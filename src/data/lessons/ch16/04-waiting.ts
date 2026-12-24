import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const BOX = cpp`template <typename T>
class Channel {
public:
  void send(T item) {
    {
      std::lock_guard lock(m);
      items.push(std::move(item));
    }
    bell.notify_one();
  }

  void close() {
    {
      std::lock_guard lock(m);
      closed = true;
    }
    bell.notify_all();
  }

  std::optional<T> receive() {
    std::unique_lock lock(m);
    bell.wait(lock, [this] { return !items.empty() || closed; });
    if (items.empty()) return std::nullopt;
    T item = std::move(items.front());
    items.pop();
    return item;
  }

private:
  std::mutex m;
  std::condition_variable bell;
  std::queue<T> items;
  bool closed = false;
};`;

export const waitingLesson: Lesson = {
  id: 'c16-waiting',
  title: t('Ring when it is ready', 'رن الجرس لما يجهز'),
  shortTitle: 'condition_variable',
  goal: t('Let threads wait for each other without wasting power, and build a safe queue between them.', 'خلي الـ threads تستنى بعض من غير ما تحرق المعالج، وابني طابور أمان بينهم.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Are we there yet?', 'وصلنا؟'),
      body: p(
        [
          'The waiter wants to serve. He runs into the kitchen: "Ready?" No. "Ready?" No. "Ready?" A thousand times per second. That is `while (!ready) {}`: it works and burns a whole processor core for nothing.',
          'Better: a **bell**. The waiter sits down and sleeps. The cook puts the plate on the counter and rings. Only then does the waiter get up.',
          'That is `std::condition_variable`. It always comes as a trio: a **mutex**, a **condition** (is there something on the counter?), and the **bell**.',
        ],
        [
          'الجرسون عايز يقدّم. بيجري على المطبخ: "جهز؟" لأ. "جهز؟" لأ. "جهز؟" ألف مرة في الثانية. دي `while (!ready) {}`: شغالة، بس بتحرق core كامل على الفاضي.',
          'أحسن: **جرس**. الجرسون يقعد وينام. والطباخ يحط الطبق على الكاونتر ويرن. ساعتها بس الجرسون يقوم.',
          'دي `std::condition_variable`. ودايمًا بتيجي تلاتة مع بعض: ‏**mutex**، و**شرط** (فيه حاجة على الكاونتر؟)، و**الجرس**.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Cook and waiter', 'الطباخ والجرسون'),
      body: t('The cook puts three dishes on the counter and says when he is done. The waiter serves until nothing comes any more.', 'الطباخ بيحط تلات أطباق على الكاونتر ويقول لما يخلص. والجرسون بيقدّم لحد ما مفيش حاجة جاية تاني.'),
      code: program('', cpp`std::mutex m;
std::condition_variable bell;
std::queue<std::string> counter;
bool closed = false;

std::jthread cook([&] {
  for (std::string dish : {"soup", "rice", "cake"}) {
    { std::lock_guard lock(m); counter.push(dish); }
    bell.notify_one();
  }
  { std::lock_guard lock(m); closed = true; }
  bell.notify_one();
});

while (true) {
  std::unique_lock lock(m);
  bell.wait(lock, [&] { return !counter.empty() || closed; });
  if (counter.empty()) break;
  std::cout << "serving " << counter.front() << "\n";
  counter.pop();
}`, 'condition_variable', 'mutex', 'queue', 'string', 'thread'),
      after: t('No sleeping for a fixed time, no "should be ready by now". It wakes up exactly when there is something.', 'من غير نوم لوقت ثابت، ومن غير "المفروض يكون جهز". بيصحى بالظبط لما يبقى فيه حاجة.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('The trio, line by line', 'التلاتة سطر سطر'),
      body: t('You will find these lines in almost every program with threads.', 'السطور دي هتلاقيها في أي برنامج فيه threads تقريبًا.'),
      parts: [
        { code: 'std::unique_lock lock(m);', name: t('Lock that can let go', 'قفل بيعرف يسيب'), says: t('Not `lock_guard`: while sleeping the key must hang on the hook, otherwise the cook could not get in.', 'مش `lock_guard`: وهو نايم المفتاح لازم يبقى متعلق، غير كده الطباخ مش هيعرف يدخل.') },
        { code: 'bell.wait(lock, [&] { return !counter.empty(); });', name: t('Sleep until', 'نام لحد'), says: t('Asks the condition. If `false`: hang up the key, sleep, wake up, take the key, ask again.', 'بيسأل الشرط. لو `false`: علّق المفتاح، نام، اصحى، خد المفتاح، واسأل تاني.') },
        { code: 'bell.notify_one();', name: t('Ring', 'رن'), says: t('Wakes one sleeper. `notify_all()` wakes all of them, for "we are closing" for example.', 'بيصحّي واحد نايم. و`notify_all()` بتصحّي الكل، زي "هنقفل".') },
      ],
    },
    {
      id: 'why',
      kind: 'predict',
      title: t('Why the condition?', 'ليه الشرط؟'),
      body: t('Somebody writes only `bell.wait(lock);`, without the lambda. The cook has already rung **before** the waiter sat down. What happens?', 'حد كتب `bell.wait(lock);` بس، من غير الـ lambda. والطباخ رن **قبل** ما الجرسون يقعد. إيه اللي هيحصل؟'),
      code: '#include <condition_variable>\n#include <mutex>\n\nstd::mutex m;\nstd::condition_variable bell;\n\nvoid waiter() {\n  std::unique_lock lock(m);\n  bell.wait(lock);\n  // serve\n}\n',
      shown: true,
      options: [
        { label: t('He sleeps forever', 'هينام للأبد'), why: t('The bell does not remember anything. With the condition he would have looked at the counter first and not gone to sleep at all. And sometimes `wait` even wakes up for no reason ("spurious wakeup"); the condition protects against that, too.', 'الجرس مابيفتكرش حاجة. بالشرط كان هيبص على الكاونتر الأول ومش هينام أصلًا. وكمان `wait` ساعات بتصحى من غير سبب ("spurious wakeup")، والشرط بيحمي من ده كمان.') },
        { label: t('He wakes up at once', 'هيصحى على طول'), why: t('A ring that nobody hears is gone.', 'رنة محدش سمعها راحت.') },
        { label: t('It throws an exception', 'هيرمي exception'), why: t('It just waits, quite silently.', 'هيستنى في سكوت وبس.') },
      ],
      answer: 0,
    },
    {
      id: 'real',
      kind: 'terminal',
      title: t('For real', 'على جهاز بجد'),
      body: t('Here the cook needs 100 ms per dish, so the waiter really has to wait.', 'هنا الطباخ محتاج 100 ms لكل طبق، فالجرسون لازم يستنى بجد.'),
      files: { 'main.cpp': '#include <chrono>\n#include <condition_variable>\n#include <iostream>\n#include <mutex>\n#include <queue>\n#include <thread>\n\nusing namespace std::chrono_literals;\n\nint main() {\n  std::mutex m;\n  std::condition_variable bell;\n  std::queue<int> counter;\n\n  std::jthread waiter([&] {\n    for (int served = 0; served < 3; served++) {\n      std::unique_lock lock(m);\n      bell.wait(lock, [&] { return !counter.empty(); });\n      std::cout << "dish " << counter.front() << "\\n";\n      counter.pop();\n    }\n  });\n\n  for (int dish = 1; dish <= 3; dish++) {\n    std::this_thread::sleep_for(100ms);\n    { std::lock_guard lock(m); counter.push(dish); }\n    bell.notify_one();\n  }\n}\n' },
      commands: [
        { ask: t('Build it as C++20 with `-pthread` into `app`', 'ابنيه كـ ‎C++20‎ بـ `-pthread` لـ `app`'), run: 'g++ -std=c++20 -pthread main.cpp -o app', prints: '', says: t('This time the waiter starts first.', 'المرة دي الجرسون بيبدأ الأول.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'dish 1\ndish 2\ndish 3', says: t('He was already asleep when the first dish came, and used no processor time while waiting.', 'كان نايم أصلًا لما أول طبق جه، ومااستهلكش المعالج وهو مستني.') },
      ],
      done: t('Who starts first no longer matters. The condition decides.', 'مين يبدأ الأول مابقاش يفرق. الشرط هو اللي بيحكم.'),
    },
    {
      id: 'arrange',
      kind: 'arrange',
      title: t('The receiving side', 'الناحية اللي بتستلم'),
      body: t('Put `receive()` in order: lock, wait, take, remove, hand over.', 'رتّب `receive()`: اقفل، استنى، خد، شيل، سلّم.'),
      lines: true,
      before: program(cpp`std::mutex m;
std::condition_variable bell;
std::queue<int> items;`, '').replace(/int main\(\)[^]*$/, 'int receive() {\n').replace('#include <iostream>\n', '#include <condition_variable>\n#include <iostream>\n#include <mutex>\n#include <queue>\n'),
      pieces: ['  std::unique_lock lock(m);', '  bell.wait(lock, [] { return !items.empty(); });', '  int item = items.front();', '  items.pop();', '  return item;'],
      after: '}\n\nint main() {\n  items.push(7);\n  items.push(8);\n  std::cout << receive() << receive();\n}\n',
      done: t('And at the `}` the lock is released all by itself.', 'وعند الـ `}` القفل بيتفتح لوحده.'),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('A channel between threads', 'قناة بين الـ threads'),
      body: t('Complete `Channel<T>`: `send(item)` puts it in and rings, `close()` says "nothing more is coming" and wakes everybody, `receive()` waits and returns a `std::optional<T>`: empty as soon as it is closed **and** nothing is left. Expected: `1 2 3 done`.', 'كمّل `Channel<T>`: ‏`send(item)` بتحط وترن، و`close()` بتقول "مفيش حاجة جاية تاني" وتصحّي الكل، و`receive()` بتستنى وترجّع `std::optional<T>`: فاضية لما تتقفل **و**مايبقاش فيه حاجة. المتوقع: `1 2 3 done`.'),
      start: program(cpp`template <typename T>
class Channel {
public:

private:
  std::mutex m;
  std::condition_variable bell;
  std::queue<T> items;
  bool closed = false;
};`, cpp`Channel<int> line;
std::jthread producer([&line] {
  for (int i = 1; i <= 3; i++) line.send(i);
  line.close();
});
for (auto item = line.receive(); item; item = line.receive()) std::cout << *item << " ";
std::cout << "done";`, 'condition_variable', 'mutex', 'optional', 'queue', 'string', 'thread', 'utility'),
      solution: program(BOX, cpp`Channel<int> line;
std::jthread producer([&line] {
  for (int i = 1; i <= 3; i++) line.send(i);
  line.close();
});
for (auto item = line.receive(); item; item = line.receive()) std::cout << *item << " ";
std::cout << "done";`, 'condition_variable', 'mutex', 'optional', 'queue', 'string', 'thread', 'utility'),
      hints: [t('`send` and `close`: a small `{ }` with `std::lock_guard`, and ring after it.', '`send` و`close`: ‏`{ }` صغيرة فيها `std::lock_guard`، ورن بعدها.'), t('`receive`: `bell.wait(lock, [this] { return !items.empty() || closed; });`, then `if (items.empty()) return std::nullopt;`', '`receive`: ‏`bell.wait(lock, [this] { return !items.empty() || closed; });`، وبعدها `if (items.empty()) return std::nullopt;`')],
      check: { cases: [{ output: '1 2 3 done' }], calls: [{ code: 'Channel<std::string> c; c.send("a"); c.send("b"); c.close(); std::cout << c.receive().value() << *c.receive() << c.receive().has_value() << c.receive().has_value();', prints: 'ab00' }] },
      done: t('This little class is the backbone of many servers and games: producers here, consumers there, and nobody has to know the other.', 'الـ class الصغيرة دي هي العمود الفقري في servers وألعاب كتير: اللي بينتج هنا، واللي بيستهلك هناك، ومحدش محتاج يعرف التاني.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`bell.wait(lock, condition)` sleeps until the condition is true.', '`bell.wait(lock, condition)` بتنام لحد ما الشرط يبقى صح.'),
        t('Always with a condition, always with `std::unique_lock`.', 'دايمًا بشرط، ودايمًا بـ `std::unique_lock`.'),
        t('Change under the lock, then `notify_one()` or `notify_all()`.', 'غيّر تحت القفل، وبعدها `notify_one()` أو `notify_all()`.'),
        t('A queue plus a bell connects threads cleanly.', 'طابور مع جرس بيوصّل الـ threads بشكل نضيف.'),
      ],
      next: t('Next: a much shorter way when you only want one result.', 'اللي جاي: طريقة أقصر بكتير لما تكون عايز نتيجة واحدة بس.'),
    },
  ],
};
