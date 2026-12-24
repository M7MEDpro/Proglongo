import type { Lesson } from '../types.ts';
import { p, t } from '../write.ts';

const NUMBERS = `#pragma once
#include <coroutine>

class Numbers {
public:
  struct promise_type {
    int value = 0;
    Numbers get_return_object() { return Numbers(Handle::from_promise(*this)); }
    std::suspend_always initial_suspend() { return {}; }
    std::suspend_always final_suspend() noexcept { return {}; }
    std::suspend_always yield_value(int v) { value = v; return {}; }
    void return_void() {}
    void unhandled_exception() { throw; }
  };
  using Handle = std::coroutine_handle<promise_type>;

  explicit Numbers(Handle h) : handle(h) {}
  Numbers(const Numbers&) = delete;
  ~Numbers() { handle.destroy(); }

  bool next() { handle.resume(); return !handle.done(); }
  int value() const { return handle.promise().value; }

private:
  Handle handle;
};
`;
const COUNT = `#include <generator>
#include <iostream>

std::generator<int> countdown(int from) {
  std::cout << "[start] ";
  for (int i = from; i > 0; i--) co_yield i;
  std::cout << "[end]";
}

int main() {
  for (int x : countdown(3)) std::cout << x << " ";
}
`;

export const coroutinesLesson: Lesson = {
  id: 'c15-coroutines',
  title: t('To be continued', 'يُتبع'),
  shortTitle: 'Coroutines',
  goal: t('Understand functions that pause and continue later, and use `std::generator`.', 'افهم الدوال اللي بتقف وتكمّل بعدين، واستخدم `std::generator`.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A series, not a film', 'مسلسل مش فيلم'),
      body: p(
        [
          'An ordinary function is a film: it starts, runs to the end, and everything it knew is forgotten.',
          'A **coroutine** (C++20) is a series: after every episode it pauses. All its variables stay where they were, and tomorrow it goes on at exactly the same spot.',
          'You recognize it by one of three words:\n- `co_yield x`: here is a value, and now pause\n- `co_await x`: pause until `x` is ready (a download, for example)\n- `co_return`: end of the series',
        ],
        [
          'الدالة العادية فيلم: بتبدأ، وتكمّل للآخر، وبتنسى كل اللي كانت تعرفه.',
          'الـ **coroutine** (من ‎C++20‎) مسلسل: بعد كل حلقة بتقف. وكل متغيراتها بتفضل مكانها، وبكرة بتكمّل من نفس النقطة بالظبط.',
          'وبتعرفها من كلمة من تلاتة:\n- `co_yield x`: خد قيمة، وأنا وقفت\n- `co_await x`: وقفت لحد ما `x` تجهز (تحميل ملف مثلًا)\n- `co_return`: آخر حلقة',
        ],
      ),
    },
    {
      id: 'terminal',
      kind: 'terminal',
      title: t('Your first series', 'أول مسلسل ليك'),
      body: t('`std::generator` came with C++23. Watch where `[start]` and `[end]` appear.', '`std::generator` جت مع ‎C++23‎. بص `[start]` و`[end]` بيظهروا فين.'),
      files: { 'main.cpp': COUNT },
      commands: [
        { ask: t('Build it as C++23 into `app`', 'ابنيه كـ ‎C++23‎ لـ `app`'), run: 'g++ -std=c++23 main.cpp -o app', also: 'g\\+\\+ main\\.cpp -std=c\\+\\+23 -o app', prints: '', says: t('A coroutine is compiled like any other function.', 'الـ coroutine بيتعملها compile زي أي دالة.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: '[start] 3 2 1 [end]', says: t('The loop asks for one number, the coroutine runs up to `co_yield`, hands it over and pauses. Back and forth.', 'الـ loop بتطلب رقم، والـ coroutine بتمشي لحد `co_yield` وتسلّمه وتقف. رايح جاي.') },
        { ask: t('Now endless: `while (true)`, and the caller stops at some point. Build again', 'دلوقتي من غير نهاية: `while (true)`، واللي بينادي هو اللي بيقف. ابني تاني'), run: 'g++ -std=c++23 main.cpp -o app', edit: { file: 'main.cpp', text: '#include <generator>\n#include <iostream>\n#include <ranges>\n\nstd::generator<int> fibonacci() {\n  int a = 0, b = 1;\n  while (true) {\n    co_yield a;\n    int next = a + b;\n    a = b;\n    b = next;\n  }\n}\n\nint main() {\n  for (int x : fibonacci() | std::views::take(10)) std::cout << x << " ";\n}\n' }, prints: '', says: t('Nobody complains about `while (true)`.', 'محدش اعترض على `while (true)`.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: '0 1 1 2 3 5 8 13 21 34', says: t('An endless loop, and yet the program ends. `a` and `b` survive between the episodes.', 'loop مابتخلصش، ومع ذلك البرنامج بيخلص. و`a` و`b` بيعيشوا بين الحلقات.') },
      ],
      done: t('A generator is a range: `|` from the ranges lesson works right away.', 'الـ generator هو range: يعني `|` بتاعة درس الـ ranges شغالة معاه على طول.'),
    },
    {
      id: 'who',
      kind: 'predict',
      title: t('Who prints when?', 'مين بيطبع إمتى؟'),
      body: t('Pay attention to the `break`.', 'ركّز في `break`.'),
      code: '#include <generator>\n#include <iostream>\n\nstd::generator<int> f() {\n  std::cout << "a";\n  co_yield 1;\n  std::cout << "b";\n  co_yield 2;\n  std::cout << "c";\n}\n\nint main() {\n  for (int x : f()) {\n    std::cout << x;\n    break;\n  }\n}\n',
      shown: 'c++23',
      options: [
        { screen: 'a1', why: t('After the first value nobody asks any more. The rest of the series is never filmed.', 'بعد أول قيمة محدش طلب تاني. باقي المسلسل مااتصورش أصلًا.') },
        { screen: 'a1b', why: t('To print `b`, somebody would have to ask for a second value.', 'عشان `b` تتطبع لازم حد يطلب القيمة التانية.') },
        { screen: 'abc1', why: t('That would be an ordinary function that runs to the end first.', 'دي دالة عادية بتخلص الأول.') },
      ],
      answer: 0,
    },
    {
      id: 'inside',
      kind: 'terminal',
      title: t('What is behind it', 'اللي وراها'),
      body: t('C++20 delivers only the engine, without the car: the return type must have a `promise_type` that says what happens when pausing. This is what `std::generator` looks like inside, much simplified. You do not have to be able to write it, just to have seen it.', '‎C++20‎ جابت الموتور بس من غير العربية: النوع الراجع لازم جواه `promise_type` بيقول إيه اللي يحصل عند الوقوف. ودي `std::generator` من جوه بشكل مبسط جدًا. مش لازم تعرف تكتبها، يكفي إنك شفتها.'),
      files: { 'numbers.h': NUMBERS, 'main.cpp': '#include <iostream>\n#include "numbers.h"\n\nNumbers countdown(int from) {\n  std::cout << "[start]\\n";\n  for (int i = from; i > 0; i--) co_yield i;\n  std::cout << "[end]\\n";\n}\n\nint main() {\n  Numbers n = countdown(2);\n  std::cout << "nothing yet\\n";\n  while (n.next()) std::cout << "got " << n.value() << "\\n";\n}\n' },
      commands: [
        { ask: t('Read `numbers.h`', 'اقرا `numbers.h`'), run: 'cat numbers.h', prints: NUMBERS.trimEnd(), says: t('`resume()` plays the next episode, `done()` asks if the series is over, `destroy()` clears away the variables it remembered. RAII from chapter 9 again!', '`resume()` بتشغّل الحلقة الجاية، و`done()` بتسأل خلص ولا لسه، و`destroy()` بتمسح المتغيرات اللي كان فاكرها. RAII بتاعة فصل 9 تاني!') },
        { ask: t('Build it as C++20', 'ابنيه كـ ‎C++20‎'), run: 'g++ -std=c++20 main.cpp -o app', also: 'g\\+\\+ main\\.cpp -std=c\\+\\+20 -o app', prints: '', says: t('C++20 is enough for this one.', 'دي يكفيها C++20.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: 'nothing yet\n[start]\ngot 2\ngot 1\n[end]', says: t('`countdown(2)` alone does nothing at all. Only `resume()` starts it.', '`countdown(2)` لوحدها مابتعملش أي حاجة. ‏`resume()` هي اللي بتبدأها.') },
      ],
      done: t('In everyday life you use finished types: `std::generator`, or those of a library like Asio or cppcoro.', 'في الشغل العادي بتستخدم أنواع جاهزة: `std::generator`، أو بتاعة مكتبة زي Asio أو cppcoro.'),
    },
    {
      id: 'await',
      kind: 'idea',
      title: t('co_await: the waiter', 'co_await: الجرسون'),
      body: p(
        [
          'A waiter takes an order, brings it to the kitchen, and does not stand next to the pot. He serves other tables and comes back when the food is ready. One waiter, twenty tables.',
          'That is what servers do: `std::string page = co_await download(url);`. The function pauses, the thread does something else, and when the answer is there, it goes on.',
          'The code reads from top to bottom like quite ordinary code. For it to work you need a library that knows what to wait for (Asio for networks, for example). The standard does not bring one along yet.',
        ],
        [
          'الجرسون بياخد الأوردر ويوديه المطبخ، ومابيقفش جنب الحلة. بيخدم ترابيزات تانية ويرجع لما الأكل يجهز. جرسون واحد لعشرين ترابيزة.',
          'وده اللي بتعمله الـ servers: ‏`std::string page = co_await download(url);`. الدالة بتقف، والـ thread بيعمل حاجة تانية، ولما الرد ييجي بتكمّل.',
          'والكود بيتقري من فوق لتحت زي أي كود عادي. بس محتاج مكتبة عارفة بيستنى إيه (زي Asio للشبكات). والـ standard لسه مافيهوش واحدة.',
        ],
      ),
    },
    {
      id: 'trap',
      kind: 'predict',
      title: t('The classic trap', 'الفخ الكلاسيك'),
      body: t('It compiles. And yet something is badly wrong here. What?', 'بيعمل compile. ومع ذلك فيه مصيبة هنا. إيه هي؟'),
      code: '#include <generator>\n#include <iostream>\n#include <string>\n\nstd::generator<char> letters(const std::string& text) {\n  for (char c : text) co_yield c;\n}\n\nint main() {\n  auto g = letters(std::string("abc"));\n  for (char c : g) std::cout << c;\n}\n',
      shown: true,
      options: [
        { label: t('The text is already gone', 'النص راح خلاص'), why: t('The coroutine remembers only the **reference**. The temporary text dies at the `;`, before the first episode. Take parameters of coroutines **by value**!', 'الـ coroutine فاكرة الـ **reference** بس. والنص المؤقت بيموت عند الـ `;`، قبل أول حلقة. خد parameters الـ coroutines ‏**by value**!') },
        { label: t('Nothing', 'مفيش غلط'), why: t('It looks harmless, that is what makes it so dangerous.', 'شكلها بريئة، وده اللي مخليها خطيرة.') },
        { label: t('`char` cannot be yielded', '`char` ماينفعش معاها `co_yield`'), why: t('Every type works.', 'أي نوع بينفع.') },
      ],
      answer: 0,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`co_yield`, `co_await`, `co_return` turn a function into a coroutine.', '`co_yield` و`co_await` و`co_return` بيحوّلوا الدالة لـ coroutine.'),
        t('`std::generator<T>` (C++23): values one after another, only when asked.', '`std::generator<T>` (من ‎C++23‎): قيم ورا بعض، ولما حد يطلب بس.'),
        t('Parameters by value.', 'الـ parameters ‏by value.'),
        t('For networks and files: a library plus `co_await`.', 'للشبكات والملفات: مكتبة مع `co_await`.'),
      ],
      next: t('Next, the project: an old program gets a makeover.', 'اللي جاي المشروع: برنامج قديم هيتجدد.'),
    },
  ],
};
