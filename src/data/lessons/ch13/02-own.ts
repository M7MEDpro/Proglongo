import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const NO_MONEY = cpp`class NotEnoughMoney : public std::runtime_error {
 public:
  explicit NotEnoughMoney(int missing)
      : std::runtime_error("not enough money"), missing_(missing) {}
  int missing() const { return missing_; }

 private:
  int missing_;
};`;
const CRASH = cpp`#include <iostream>
#include <stdexcept>

void pay(int have, int price) {
  if (have < price) throw std::runtime_error("not enough money");
  std::cout << "paid\n";
}

int main() {
  pay(50, 20);
  pay(5, 20);
  std::cout << "bye\n";
}
`;
const QUIET = CRASH.replace('int price) {', 'int price) noexcept {').replace('  pay(50, 20);\n  pay(5, 20);', '  try {\n    pay(5, 20);\n  } catch (...) {\n    std::cout << "caught\\n";\n  }');

export const ownExceptions: Lesson = {
  id: 'c13-own',
  title: t('Your own alarm', 'جرس الإنذار بتاعك'),
  shortTitle: 'Your own exceptions & noexcept',
  goal: t('Write exception classes that carry data, and promise with `noexcept` not to throw.', 'اكتب exceptions شايلة بيانات، واوعد بـ `noexcept` إنك مش هترمي.'),
  xp: 55,
  steps: [
    {
      id: 'crash',
      kind: 'terminal',
      title: t('Nobody catches it', 'محدش مسكها'),
      body: t('First have a look at what happens on a real computer without any `catch`.', 'الأول بص إيه اللي بيحصل على كمبيوتر حقيقي من غير أي `catch`.'),
      files: { 'main.cpp': CRASH },
      commands: [
        { ask: t('Build it as `shop`', 'ابنيه باسم `shop`'), run: 'g++ main.cpp -o shop', also: 'g\\+\\+ -o shop main\\.cpp', prints: '', says: t('No warning. The compiler does not check whether somebody catches.', 'من غير تحذير. الـ compiler مابيراجعش هل حد بيمسك ولا لأ.') },
        { ask: t('Run it', 'شغّله'), run: './shop', prints: "paid\nterminate called after throwing an instance of 'std::runtime_error'\n  what():  not enough money", says: t('Type and message are there, but the program is gone. `bye` never came.', 'النوع والرسالة موجودين، بس البرنامج راح. و`bye` ماجتش أصلًا.') },
      ],
      done: t('When you see `terminate called after throwing`, look for the `throw` with that text.', 'لما تشوف `terminate called after throwing`، دوّر على الـ `throw` اللي فيها الكلام ده.'),
    },
    {
      id: 'idea',
      kind: 'idea',
      title: t('A name says more than a text', 'الاسم بيقول أكتر من الكلام'),
      body: p(
        [
          '`std::runtime_error("not enough money")` is only a text for people. A program cannot do much with it: How much is missing? Is it this problem or another one?',
          'So write your own class. It **inherits** from `std::runtime_error` (chapter 10!), gets a clear name, and carries whatever the one who catches it needs.',
        ],
        [
          '`std::runtime_error("not enough money")` مجرد كلام للبشر. البرنامج مش هيعرف يعمل بيه حاجة: ناقص كام؟ دي المشكلة دي ولا واحدة تانية؟',
          'فاكتب class بتاعتك. بت**ورث** من `std::runtime_error` (فصل 10!)، وليها اسم واضح، وشايلة أي حاجة اللي هيمسكها محتاجها.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('With a parcel inside', 'وجواها طرد'),
      body: t('The amount travels up together with the exception.', 'المبلغ بيسافر لفوق مع الـ exception.'),
      code: program(`${NO_MONEY}

void pay(int have, int price) {
  if (have < price) throw NotEnoughMoney(price - have);
  std::cout << "paid";
}`, cpp`try {
  pay(30, 45);
} catch (const NotEnoughMoney& e) {
  std::cout << e.what() << ", please add " << e.missing();
}`, 'stdexcept'),
      after: t('`what()` comes from the base class for free. Since it is a `std::runtime_error` and thereby a `std::exception`, everybody who catches those gets it too.', '`what()` جاية من الـ base class ببلاش. ولأنها `std::runtime_error` وبالتالي `std::exception`، أي حد بيمسك دول هيمسكها هي كمان.'),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Which line was it?', 'كان أنهي سطر؟'),
      body: t('Write `ParseError`: a `std::runtime_error` that takes a message **and** a line number, with `line()`. Expected: `line 7: missing ;`.', 'اكتب `ParseError`: نوع من `std::runtime_error` بياخد رسالة **و**رقم سطر، ومعاه `line()`. المتوقع: `line 7: missing ;`.'),
      start: program(cpp`class ParseError {

};`, cpp`try {
  throw ParseError("missing ;", 7);
} catch (const ParseError& e) {
  std::cout << "line " << e.line() << ": " << e.what();
}`, 'stdexcept', 'string'),
      solution: program(cpp`class ParseError : public std::runtime_error {
 public:
  ParseError(const std::string& message, int line)
      : std::runtime_error(message), line_(line) {}
  int line() const { return line_; }

 private:
  int line_;
};`, cpp`try {
  throw ParseError("missing ;", 7);
} catch (const ParseError& e) {
  std::cout << "line " << e.line() << ": " << e.what();
}`, 'stdexcept', 'string'),
      hints: [t('`class ParseError : public std::runtime_error`', '`class ParseError : public std::runtime_error`'), t('Hand the message on to the base: `: std::runtime_error(message), line_(line)`', 'سلّم الرسالة للـ base: ‏`: std::runtime_error(message), line_(line)`')],
      check: { cases: [{ output: 'line 7: missing ;' }], calls: [{ code: 'try { throw ParseError("a", 1); } catch (const std::runtime_error& e) { std::cout << e.what(); } try { throw ParseError("b", 2); } catch (const std::exception& e) { std::cout << e.what(); }', prints: 'ab' }] },
      done: t('That is all most exceptions need: a base, a message, one or two details.', 'معظم الـ exceptions مش محتاجة أكتر من كده: base ورسالة ومعلومة أو اتنين.'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('Who catches it?', 'مين هيمسكها؟'),
      body: t('Mind the order of the two `catch`es.', 'خد بالك من ترتيب الـ `catch`.'),
      code: program(cpp`struct NetError : std::runtime_error {
  NetError() : std::runtime_error("net") {}
};
struct Timeout : NetError {};`, cpp`try {
  throw Timeout();
} catch (const NetError&) {
  std::cout << "network";
} catch (const std::exception&) {
  std::cout << "general";
}`, 'stdexcept'),
      options: [
        { screen: 'network', why: t('A `Timeout` **is a** `NetError`, and that is the first one that fits.', 'الـ `Timeout` ‏**هي** `NetError`، ودي أول واحدة مناسبة.') },
        { screen: 'general', why: t('That would fit as well, but it is only asked second.', 'دي كمان مناسبة، بس بتتسأل التانية.') },
        { screen: 'networkgeneral', why: t('Only **one** `catch` ever runs.', '`catch` **واحدة** بس اللي بتشتغل.') },
      ],
      answer: 0,
    },
    {
      id: 'noexcept',
      kind: 'idea',
      title: t('noexcept: a promise', 'noexcept: وعد'),
      body: p(
        [
          'With `noexcept` behind the parameters you promise: **this function never lets an exception out**. That helps the reader, and it helps the library: a `std::vector` only moves its items when growing if their move constructor is `noexcept`. Otherwise it copies them, because half-moved items could not be saved.',
          'That is why in chapter 9 it stood there: `Buffer(Buffer&& other) noexcept`.',
          'Destructors are `noexcept` automatically. Never throw from one!',
        ],
        [
          'لما تكتب `noexcept` بعد الـ parameters إنت بتوعد: **الدالة دي عمرها ما هتخرّج exception**. ده بيساعد اللي بيقرا، وبيساعد المكتبة: ‏`std::vector` لما بتكبر بتنقل العناصر (move) بس لو الـ move constructor بتاعهم `noexcept`. غير كده بتنسخهم، لأن لو حاجة خربت في نص النقل مش هتعرف ترجّعها.',
          'وعشان كده كانت مكتوبة في فصل 9: ‏`Buffer(Buffer&& other) noexcept`.',
          'والـ destructors ‏`noexcept` لوحدها. عمرك ما ترمي من جوه واحد!',
        ],
      ),
      code: program(cpp`int twice(int x) noexcept { return 2 * x; }
int risky(int x) { return x; }`, cpp`std::cout << noexcept(twice(1)) << " " << noexcept(risky(1));`),
      after: t('`noexcept(…)` as a question: does this expression promise it? Nothing is executed for that.', '`noexcept(…)` كسؤال: هل التعبير ده بيوعد؟ ومفيش حاجة بتتنفذ عشان كده.'),
    },
    {
      id: 'broken',
      kind: 'terminal',
      title: t('A broken promise', 'وعد مكسور'),
      body: t('Here `pay` is `noexcept`, but throws anyway. In `main` there is even a `catch (...)`.', 'هنا `pay` عليها `noexcept`، بس بترمي برضه. وفي `main` فيه كمان `catch (...)`.'),
      files: { 'main.cpp': QUIET },
      commands: [
        { ask: t('Build it as `shop`, without warnings (`-w`)', 'ابنيه باسم `shop` من غير تحذيرات (`-w`)'), run: 'g++ -w main.cpp -o shop', also: 'g\\+\\+ (?:main\\.cpp -w -o shop|main\\.cpp -o shop -w|-o shop main\\.cpp -w|-w -o shop main\\.cpp)', prints: '', says: t('Normally g++ would warn you here. It compiles all the same.', 'في العادي g++ كان هيحذّرك هنا. بس برضه بيبني.') },
        { ask: t('Run it', 'شغّله'), run: './shop', prints: "terminate called after throwing an instance of 'std::runtime_error'\n  what():  not enough money", says: t('Not `caught`! The exception is stopped at the border of the `noexcept` function, and with it the program.', 'مش `caught`! الـ exception بيتوقف عند حدود الدالة الـ `noexcept`، ومعاه البرنامج كله.') },
      ],
      done: t('So only promise what you can keep. When in doubt, leave `noexcept` out.', 'فماتوعدش غير باللي تقدر عليه. ولو مش متأكد سيب `noexcept`.'),
    },
    {
      id: 'bank',
      kind: 'code',
      mode: 'build',
      title: t('A careful account', 'حساب حريص'),
      body: t('Write `withdraw(amount)`:\n\n- amount not positive → `std::invalid_argument("amount must be positive")`\n- too little on it → `NotEnoughMoney` with what is missing\n- otherwise take it off\n\nand mark `balance()` as `noexcept`. Expected: `missing 30, balance 50`.', 'اكتب `withdraw(amount)`:\n\n- المبلغ مش موجب ← `std::invalid_argument("amount must be positive")`\n- الرصيد مش كفاية ← `NotEnoughMoney` ومعاها الناقص\n- غير كده اخصمه\n\nوحط `noexcept` على `balance()`. المتوقع: `missing 30, balance 50`.'),
      start: program(`${NO_MONEY}

class Account {
 public:
  explicit Account(int start) : balance_(start) {}
  void withdraw(int amount) {
    balance_ -= amount;
  }
  int balance() const { return balance_; }

 private:
  int balance_;
};`, cpp`Account a(50);
try {
  a.withdraw(80);
} catch (const NotEnoughMoney& e) {
  std::cout << "missing " << e.missing() << ", ";
}
std::cout << "balance " << a.balance();`, 'stdexcept'),
      solution: program(`${NO_MONEY}

class Account {
 public:
  explicit Account(int start) : balance_(start) {}
  void withdraw(int amount) {
    if (amount <= 0) throw std::invalid_argument("amount must be positive");
    if (amount > balance_) throw NotEnoughMoney(amount - balance_);
    balance_ -= amount;
  }
  int balance() const noexcept { return balance_; }

 private:
  int balance_;
};`, cpp`Account a(50);
try {
  a.withdraw(80);
} catch (const NotEnoughMoney& e) {
  std::cout << "missing " << e.missing() << ", ";
}
std::cout << "balance " << a.balance();`, 'stdexcept'),
      hints: [t('First check everything, and only then change something.', 'الأول اتأكد من كل حاجة، وبعدها غيّر.'), t('`throw NotEnoughMoney(amount - balance_);`', '`throw NotEnoughMoney(amount - balance_);`'), t('`int balance() const noexcept { … }`', '`int balance() const noexcept { … }`')],
      check: { cases: [{ output: 'missing 30, balance 50' }], calls: [{ code: 'Account a(10); a.withdraw(4); std::cout << a.balance(); try { a.withdraw(0); } catch (const std::invalid_argument& e) { std::cout << e.what(); } try { a.withdraw(-3); } catch (const std::invalid_argument&) { std::cout << "!"; } a.withdraw(6); std::cout << a.balance() << noexcept(a.balance());', prints: '6amount must be positive!01' }] },
      done: t('Check first, then change: after an error the account is exactly as it was before. That leads right into the next lesson.', 'اتأكد الأول وبعدها غيّر: بعد أي غلطة الحساب زي ما كان بالظبط. وده بيدخّلنا على الدرس الجاي.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Inherit from `std::runtime_error`, hand it the message, add your data.', 'ورّث من `std::runtime_error`، واديها الرسالة، وزوّد بياناتك.'),
        t('A clear type lets the catcher decide.', 'النوع الواضح بيخلي اللي بيمسك يقرر.'),
        t('`noexcept` is a promise. Break it and the program ends.', '`noexcept` وعد. تكسره والبرنامج يخلص.'),
        t('`terminate called after throwing` = nobody caught it.', '`terminate called after throwing` = محدش مسكها.'),
      ],
      next: t('Next: who cleans up when everything flies apart?', 'اللي جاي: مين بينضّف لما كله يطير؟'),
    },
  ],
};
