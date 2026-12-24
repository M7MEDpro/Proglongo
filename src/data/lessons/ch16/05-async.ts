import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const asyncLesson: Lesson = {
  id: 'c16-async',
  title: t('Take a number', 'خد رقمك'),
  shortTitle: 'std::async & futures',
  goal: t('Start a job in the background and pick up its result later, errors included.', 'ابدأ شغلانة في الخلفية واستلم نتيجتها بعدين، حتى لو طلعت غلطة.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The ticket at the kebab shop', 'رقم الدور عند الكبابجي'),
      body: p(
        [
          'You order, and get a ticket. While your food is on the grill, you go for a drink. Then you hand in the ticket and get your food, or wait another moment.',
          '`std::future<int> ticket = std::async(std::launch::async, calculate, 5);`\n\n`int result = ticket.get();`',
          'No mutex, no `join()`, no shared variable: the result comes to you through the ticket.',
        ],
        [
          'بتطلب، وبتاخد رقم. وأكلك على الفحم إنت بتجيب حاجة تشربها. وبعدين تسلّم الرقم وتاخد أكلك، أو تستنى لحظة كمان.',
          '`std::future<int> ticket = std::async(std::launch::async, calculate, 5);`\n\n`int result = ticket.get();`',
          'من غير mutex، ومن غير `join()`، ومن غير متغير مشترك: النتيجة بتجيلك عن طريق الرقم.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Order, go on, collect', 'اطلب، كمّل، استلم'),
      body: t('`auto` saves you from writing the type. `get()` works only once.', '`auto` بتريحك من كتابة النوع. و`get()` بتشتغل مرة واحدة بس.'),
      code: program(cpp`int sumTo(int n) {
  int sum = 0;
  for (int i = 1; i <= n; i++) sum += i;
  return sum;
}`, cpp`auto ticket = std::async(std::launch::async, sumTo, 5);
int mine = sumTo(3);

std::cout << "mine: " << mine << "\n";
std::cout << "ticket: " << ticket.get() << "\n";
std::cout << (ticket.valid() ? "still valid" : "used up");`, 'future'),
      after: t('`std::launch::async` says: really in another thread. Without it C++ may also wait until `get()` before it starts working.', '`std::launch::async` بتقول: في thread تاني بجد. من غيرها ‎C++‎ ممكن تستنى لحد `get()` وبعدها تبدأ الشغل.'),
    },
    {
      id: 'error',
      kind: 'watch',
      title: t('Even errors come through the ticket', 'حتى الغلطة بتيجي مع الرقم'),
      body: t('In a `std::thread` an exception ends the program. Here it waits in the ticket and flies out at `get()`, right where you can catch it.', 'في `std::thread` الـ exception بتنهي البرنامج. هنا بتستنى جوه الرقم، وبتطير عند `get()`، في المكان اللي تقدر تمسكها فيه.'),
      code: program(cpp`int load(const std::string& file) {
  if (file.empty()) throw std::runtime_error("no file name");
  return file.size();
}`, cpp`auto good = std::async(std::launch::async, load, "map.txt");
auto bad = std::async(std::launch::async, load, "");

std::cout << good.get() << "\n";
try {
  std::cout << bad.get();
} catch (const std::exception& e) {
  std::cout << "problem: " << e.what();
}`, 'future', 'stdexcept', 'string'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('Three jobs', 'تلات شغلانات'),
      body: t('The jobs take different amounts of time. In which order does it print?', 'كل شغلانة بتاخد وقت مختلف. هيطبع بأنهي ترتيب؟'),
      code: program(cpp`using namespace std::chrono_literals;

int work(int n) {
  std::this_thread::sleep_for(n * 10ms);
  return n;
}`, cpp`std::vector<std::future<int>> jobs;
for (int n : {3, 1, 2}) jobs.push_back(std::async(std::launch::async, work, n));
for (auto& job : jobs) std::cout << job.get();`, 'chrono', 'future', 'thread', 'vector'),
      options: [
        { screen: '312', why: t('You collect in the order of your tickets, no matter who finishes first. The 1 was ready long ago and simply waited.', 'بتستلم بترتيب الأرقام بتاعتك، أيًا كان مين خلص الأول. الـ 1 كانت جاهزة من بدري ومستنية وبس.') },
        { screen: '123', why: t('That would be the order in which they finish.', 'ده الترتيب اللي بيخلصوا بيه.') },
        { screen: '321', why: t('Look at the order in the list `{3, 1, 2}`.', 'بص على الترتيب في القايمة `{3, 1, 2}`.') },
      ],
      answer: 0,
    },
    {
      id: 'trap',
      kind: 'predict',
      title: t('The ticket in the bin', 'الرقم في الزبالة'),
      body: t('Nobody stores the future. How long does this take?', 'محدش خزّن الـ future. ده هياخد قد إيه؟'),
      code: '#include <chrono>\n#include <future>\n#include <thread>\n\nusing namespace std::chrono_literals;\n\nvoid sleep() { std::this_thread::sleep_for(1s); }\n\nint main() {\n  std::async(std::launch::async, sleep);\n  std::async(std::launch::async, sleep);\n}\n',
      shown: true,
      options: [
        { label: t('2 seconds', 'ثانيتين'), why: t('The destructor of this future **waits** for the result. The first one dies at its `;`, so the second starts only afterwards. Always store the ticket: `auto a = …; auto b = …;`, then it takes one second.', 'الـ destructor بتاع الـ future دي **بيستنى** النتيجة. الأولى بتموت عند الـ `;` بتاعتها، فالتانية بتبدأ بعدها بس. دايمًا خزّن الرقم: `auto a = …; auto b = …;`، وساعتها ثانية واحدة.') },
        { label: t('1 second', 'ثانية واحدة'), why: t('Only if you store both futures.', 'بس لو خزنت الاتنين.') },
        { label: t('No time at all', 'ولا أي وقت'), why: t('A future from `async` never leaves its work alone.', 'الـ future بتاعة `async` عمرها ما بتسيب شغلها.') },
      ],
      answer: 0,
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Divide the work', 'قسّم الشغل'),
      body: t('Write `sum(v)`: the first half with `std::async` in the background, the second half you calculate yourself, then add both. `part` is there already. Expected: `5050`.', 'اكتب `sum(v)`: النص الأول بـ `std::async` في الخلفية، والنص التاني احسبه إنت، وبعدها اجمع الاتنين. و`part` موجودة جاهزة. المتوقع: `5050`.'),
      start: program(cpp`long long part(const std::vector<int>& v, std::size_t from, std::size_t to) {
  return std::accumulate(v.begin() + from, v.begin() + to, 0LL);
}

long long sum(const std::vector<int>& v) {
  return 0;
}`, cpp`std::vector<int> v(100);
std::iota(v.begin(), v.end(), 1);
std::cout << sum(v);`, 'functional', 'future', 'numeric', 'vector'),
      solution: program(cpp`long long part(const std::vector<int>& v, std::size_t from, std::size_t to) {
  return std::accumulate(v.begin() + from, v.begin() + to, 0LL);
}

long long sum(const std::vector<int>& v) {
  std::size_t half = v.size() / 2;
  auto first = std::async(std::launch::async, part, std::cref(v), 0, half);
  long long second = part(v, half, v.size());
  return first.get() + second;
}`, cpp`std::vector<int> v(100);
std::iota(v.begin(), v.end(), 1);
std::cout << sum(v);`, 'functional', 'future', 'numeric', 'vector'),
      hints: [t('`auto first = std::async(std::launch::async, part, std::cref(v), 0, half);`', '`auto first = std::async(std::launch::async, part, std::cref(v), 0, half);`'), t('Call `get()` only **after** you have done your own half. Otherwise you just wait.', 'نادي `get()` **بعد** ما تعمل نصك إنت. غير كده إنت بتستنى وبس.')],
      check: { cases: [{ output: '5050' }], calls: [{ code: 'std::cout << sum({}) << "," << sum({7}) << "," << sum({1, 2, 3});', prints: '0,7,6' }], uses: [{ code: 'std::async', say: t('Use `std::async`.', 'استخدم `std::async`.') }] },
      done: t('`std::cref(v)`: without it the whole vector would be copied for the thread.', '`std::cref(v)`: من غيرها الـ vector كلها كانت هتتنسخ للـ thread.'),
    },
    {
      id: 'promise',
      kind: 'watch',
      title: t('The other end: promise', 'الناحية التانية: promise'),
      body: t('`std::async` makes the ticket for you. If you want to fill it yourself, at any moment from any thread: `std::promise`.', '`std::async` بتعملك الرقم لوحدها. ولو عايز تملاه بنفسك، في أي لحظة ومن أي thread: ‏`std::promise`.'),
      code: program('', cpp`std::promise<std::string> letter;
std::future<std::string> answer = letter.get_future();

std::jthread friendOfMine([&letter] {
  letter.set_value("see you at eight");
});

std::cout << "waiting...\n";
std::cout << answer.get();`, 'future', 'string', 'thread'),
      after: t('One promise, one value, once. For many values take the channel from the last lesson.', '‏promise واحد، قيمة واحدة، مرة واحدة. ولقيم كتير خد القناة بتاعة الدرس اللي فات.'),
    },
    {
      id: 'build',
      kind: 'code',
      mode: 'build',
      title: t('Compare the shops', 'قارن المحلات'),
      body: t('Write `cheapest(shops)`: asks for the price in **all** shops at the same time (`std::async` for each), and returns the lowest price as `std::optional<int>`. A shop whose `price` throws is skipped; if none answers: empty. Expected: `80 0`.', 'اكتب `cheapest(shops)`: بتسأل عن السعر في **كل** المحلات في نفس الوقت (‏`std::async` لكل واحد)، وبترجّع أقل سعر كـ `std::optional<int>`. والمحل اللي `price` بتاعته بترمي يتفوت؛ ولو محدش رد: فاضية. المتوقع: `80 0`.'),
      start: program(cpp`int price(const std::string& shop) {
  if (shop == "Nile") return 95;
  if (shop == "Corner") return 80;
  throw std::runtime_error("no answer from " + shop);
}`, cpp`std::cout << cheapest({"Nile", "Moon", "Corner"}).value() << " " << cheapest({"Moon"}).has_value();`, 'algorithm', 'future', 'optional', 'stdexcept', 'string', 'vector'),
      solution: program(cpp`int price(const std::string& shop) {
  if (shop == "Nile") return 95;
  if (shop == "Corner") return 80;
  throw std::runtime_error("no answer from " + shop);
}

std::optional<int> cheapest(const std::vector<std::string>& shops) {
  std::vector<std::future<int>> tickets;
  for (const std::string& shop : shops) tickets.push_back(std::async(std::launch::async, price, shop));

  std::optional<int> best;
  for (auto& ticket : tickets) {
    try {
      int p = ticket.get();
      if (!best || p < *best) best = p;
    } catch (const std::exception&) {
    }
  }
  return best;
}`, cpp`std::cout << cheapest({"Nile", "Moon", "Corner"}).value() << " " << cheapest({"Moon"}).has_value();`, 'algorithm', 'future', 'optional', 'stdexcept', 'string', 'vector'),
      hints: [t('Two loops: first start **all**, then collect all. With one loop you would ask one shop after the other.', 'اتنين loops: الأول ابدأ **كلهم**، وبعدها استلم كلهم. بـ loop واحدة كنت هتسأل محل ورا محل.'), t('Put `try` around the single `get()`, inside the loop.', 'حط `try` حوالين الـ `get()` الواحدة، جوه الـ loop.')],
      check: { cases: [{ output: '80 0' }], calls: [{ code: 'std::cout << cheapest({}).has_value() << cheapest({"Nile"}).value() << cheapest({"Corner", "Nile"}).value();', prints: '09580' }], uses: [{ code: 'std::async', say: t('Ask with `std::async`.', 'اسأل بـ `std::async`.') }] },
      done: t('Ten shops at half a second each? With this it is half a second, not five.', 'عشر محلات وكل واحد نص ثانية؟ كده نص ثانية، مش خمسة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`auto f = std::async(std::launch::async, work, args…);`', '`auto f = std::async(std::launch::async, work, args…);` بتبدأ شغلانة'),
        t('`f.get()` waits, hands over the result once, and throws again what was thrown.', '`f.get()` بتستنى، وتسلّم النتيجة مرة، وترمي تاني اللي اترمى.'),
        t('Always store the future.', 'دايمًا خزّن الـ future.'),
        t('Start all first, then collect.', 'ابدأ كلهم الأول، وبعدها استلم.'),
      ],
      next: t('Next: is it really faster? Measure instead of guessing.', 'اللي جاي: هو أسرع فعلًا؟ قيس بدل ما تخمّن.'),
    },
  ],
};
