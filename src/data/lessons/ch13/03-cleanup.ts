import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const TRACE = cpp`struct Trace {
  std::string name;
  explicit Trace(const std::string& n) : name(n) { std::cout << "+" << name << " "; }
  ~Trace() { std::cout << "-" << name << " "; }
};`;

export const exceptionCleanup: Lesson = {
  id: 'c13-cleanup',
  title: t('Leave nothing behind', 'ماتسيبش حاجة وراك'),
  shortTitle: 'Exceptions & cleanup',
  goal: t('Write code that cleans up and stays intact, even in the middle of an error.', 'اكتب كود بينضّف ويفضل سليم حتى في نص غلطة.'),
  xp: 55,
  steps: [
    {
      id: 'leak',
      kind: 'idea',
      title: t('The line nobody reaches', 'السطر اللي محدش بيوصله'),
      body: p(
        [
          'You open something, work with it, close it. Clean code! Until something in the middle throws. Then the jump goes straight past the closing line.',
          '`int* data = new int[1000];`\n`work(data);      // throws`\n`delete[] data;   // never reached: leak`',
          'You could write a `try`/`catch` around everything. But C++ has something much better, and you already know it: the **destructor**.',
        ],
        [
          'بتفتح حاجة، تشتغل بيها، تقفلها. كود نضيف! لحد ما حاجة في النص ترمي. وساعتها النطة بتعدي من فوق سطر القفل.',
          '`int* data = new int[1000];`\n`work(data);      // throws`\n`delete[] data;   // never reached: leak`',
          'ممكن تحط `try`/`catch` حوالين كل حاجة. بس ‎C++‎ عندها حاجة أحسن بكتير، وإنت عارفها خلاص: الـ **destructor**.',
        ],
      ),
    },
    {
      id: 'unwind',
      kind: 'watch',
      title: t('Tidying up on the way out', 'بينضّف وهو خارج'),
      body: t('While an exception flies up, every object on the way is properly destroyed, in reverse order. This is called **stack unwinding**.', 'والـ exception طاير لفوق، كل object في السكة بيتدمّر صح، وبالعكس. وده اسمه **stack unwinding**.'),
      code: program(`${TRACE}

void inner() {
  Trace c("c");
  throw std::runtime_error("bang");
}
void outer() {
  Trace a("a");
  Trace b("b");
  inner();
  std::cout << "never ";
}`, cpp`try {
  outer();
} catch (const std::exception& e) {
  std::cout << e.what();
}`, 'stdexcept', 'string'),
      after: t('First `-c -b -a`, only then does the `catch` run. Whatever your destructor does **always** happens, whether by `return`, by the end of the block or by an exception.', 'الأول `-c -b -a`، وبعدها بس الـ `catch` بتشتغل. واللي الـ destructor بيعمله **دايمًا** بيحصل، سواء بـ `return` أو آخر الـ block أو exception.'),
    },
    {
      id: 'raii',
      kind: 'predict',
      title: t('Old and new', 'القديم والجديد'),
      body: t('One `Trace` with `new`, one with `std::unique_ptr`. Who gets cleaned up?', 'واحد `Trace` بـ `new`، وواحد بـ `std::unique_ptr`. مين هيتنضّف؟'),
      code: program(`${TRACE}

void work() {
  auto smart = std::make_unique<Trace>("smart");
  Trace local("local");
  throw 1;
}`, cpp`try {
  work();
} catch (int) {
  std::cout << "caught";
}`, 'memory', 'string'),
      options: [
        { screen: '+smart +local -local -smart caught', why: t('Both belong to a local variable, and its destructor always runs. A bare `new` would have stayed behind.', 'الاتنين ملك متغير محلي، والـ destructor بتاعه دايمًا بيشتغل. لو كانت `new` لوحدها كانت فضلت مرمية.') },
        { screen: '+smart +local caught', why: t('Then exceptions would make every program leak.', 'لو كده كان أي exception هيسرّب ذاكرة.') },
        { screen: '+smart +local caught-local -smart ', why: t('Cleaning up comes **before** the `catch`.', 'التنضيف بيحصل **قبل** الـ `catch`.') },
      ],
      answer: 0,
    },
    {
      id: 'guard',
      kind: 'code',
      mode: 'write',
      title: t('The light goes out by itself', 'النور بيتطفي لوحده'),
      body: t('`party()` switches the light on. If something throws, it stays on forever. Write `LightGuard`: it switches on in the constructor and off in the destructor. Expected: `on off ouch`.', '`party()` بتنوّر النور. ولو حاجة رمت، بيفضل منوّر للأبد. اكتب `LightGuard`: بتنوّر في الـ constructor وتطفي في الـ destructor. المتوقع: `on off ouch`.'),
      start: program(cpp`void lightOn() { std::cout << "on "; }
void lightOff() { std::cout << "off "; }

void party() {
  lightOn();
  throw std::runtime_error("ouch");
  lightOff();
}`, cpp`try {
  party();
} catch (const std::exception& e) {
  std::cout << e.what();
}`, 'stdexcept'),
      solution: program(cpp`void lightOn() { std::cout << "on "; }
void lightOff() { std::cout << "off "; }

class LightGuard {
 public:
  LightGuard() { lightOn(); }
  ~LightGuard() { lightOff(); }
  LightGuard(const LightGuard&) = delete;
  LightGuard& operator=(const LightGuard&) = delete;
};

void party() {
  LightGuard guard;
  throw std::runtime_error("ouch");
}`, cpp`try {
  party();
} catch (const std::exception& e) {
  std::cout << e.what();
}`, 'stdexcept'),
      hints: [t('`LightGuard() { lightOn(); }` and `~LightGuard() { lightOff(); }`', '`LightGuard() { lightOn(); }` و`~LightGuard() { lightOff(); }`'), t('In `party`: `LightGuard guard;` instead of the two calls. It needs a name, otherwise it would be gone at once!', 'في `party`: ‏`LightGuard guard;` بدل الندائين. ولازم يبقى ليه اسم، وإلا هيختفي على طول!')],
      check: { cases: [{ output: 'on off ouch' }], calls: [{ code: '{ LightGuard g; std::cout << "x "; } std::cout << "y";', prints: 'on x off y' }] },
      done: t('That is RAII from chapter 9 once more. Files, locks, timers and transactions are all handled this way.', 'ده الـ RAII بتاع فصل 9 تاني. الملفات والـ locks والـ timers والـ transactions كلهم بيتعملوا كده.'),
    },
    {
      id: 'half',
      kind: 'idea',
      title: t('Half done is worse than not done', 'نص شغل أسوأ من مفيش'),
      body: p(
        [
          'A transfer: 100 off my account, then a throw, and your account never got them. No memory was leaked, but the money is gone.',
          'So a good function makes a promise about what is left after an error:',
          '- **basic**: nothing leaks, everything can still be used, but something may have changed\n- **strong**: all or nothing. After an error everything is **exactly as before**\n- **nothrow**: never fails (`noexcept`)',
          'The recipe for "all or nothing": first do everything that can fail **on the side**, and only at the end switch over with steps that cannot fail.',
        ],
        [
          'تحويل فلوس: 100 اتخصمت من حسابي، وبعدها حاجة رمت، وحسابك ماوصلوش حاجة. مفيش ذاكرة اتسرّبت، بس الفلوس طارت.',
          'فالدالة الكويسة بتوعد باللي هيفضل بعد الغلطة:',
          '- **basic**: مفيش حاجة بتتسرّب، وكل حاجة لسه تنفع تتستخدم، بس ممكن حاجة تكون اتغيرت\n- **strong**: يا كله يا بلاش. بعد الغلطة كل حاجة **زي ما كانت بالظبط**\n- **nothrow**: عمرها ما بتفشل (`noexcept`)',
          'وصفة "يا كله يا بلاش": الأول اعمل كل اللي ممكن يفشل **على جنب**، وفي الآخر بس بدّل بخطوات ماينفعش تفشل.',
        ],
      ),
    },
    {
      id: 'swap',
      kind: 'watch',
      title: t('Copy, change, swap', 'انسخ، غيّر، بدّل'),
      body: t('All numbers must be positive, otherwise **none** is added.', 'كل الأرقام لازم تبقى موجبة، وإلا **ولا واحد** يتضاف.'),
      code: program(cpp`void addAll(std::vector<int>& v, const std::vector<int>& more) {
  std::vector<int> copy = v;
  for (int x : more) {
    if (x <= 0) throw std::invalid_argument("must be positive");
    copy.push_back(x);
  }
  std::swap(v, copy);
}`, cpp`std::vector<int> v{1};
addAll(v, {2, 3});
try {
  addAll(v, {4, -5, 6});
} catch (const std::invalid_argument& e) {
  std::cout << e.what() << ": ";
}
for (int x : v) std::cout << x << " ";`, 'stdexcept', 'utility', 'vector'),
      after: t('The 4 was already in, but only in the copy. `std::swap` of two vectors just exchanges three pointers and never throws.', 'الـ 4 كانت دخلت خلاص، بس في النسخة. و`std::swap` لاتنين vector بتبدّل تلات pointers بس وعمرها ما بترمي.'),
    },
    {
      id: 'transfer',
      kind: 'code',
      mode: 'fix',
      title: t('All or nothing', 'يا كله يا بلاش'),
      body: t('`transfer` loses money when `deposit` throws, because the receiver is locked. Make it so that after an error **both** accounts are as before. `Account` stays as it is. Expected: `locked 100 5`.', '`transfer` بتضيّع فلوس لما `deposit` ترمي عشان المستلم مقفول. خليها بحيث بعد الغلطة **الحسابين** يبقوا زي ما كانوا. و`Account` ماتلمسهاش. المتوقع: `locked 100 5`.'),
      start: program(cpp`struct Account {
  int balance;
  bool locked = false;
  void withdraw(int n) {
    if (n > balance) throw std::runtime_error("too little");
    balance -= n;
  }
  void deposit(int n) {
    if (locked) throw std::runtime_error("locked");
    balance += n;
  }
};

void transfer(Account& from, Account& to, int n) {
  from.withdraw(n);
  to.deposit(n);
}`, cpp`Account a{100};
Account b{5, true};
try {
  transfer(a, b, 30);
} catch (const std::exception& e) {
  std::cout << e.what() << " ";
}
std::cout << a.balance << " " << b.balance;`, 'stdexcept', 'utility'),
      solution: program(cpp`struct Account {
  int balance;
  bool locked = false;
  void withdraw(int n) {
    if (n > balance) throw std::runtime_error("too little");
    balance -= n;
  }
  void deposit(int n) {
    if (locked) throw std::runtime_error("locked");
    balance += n;
  }
};

void transfer(Account& from, Account& to, int n) {
  Account newFrom = from;
  Account newTo = to;
  newFrom.withdraw(n);
  newTo.deposit(n);
  std::swap(from, newFrom);
  std::swap(to, newTo);
}`, cpp`Account a{100};
Account b{5, true};
try {
  transfer(a, b, 30);
} catch (const std::exception& e) {
  std::cout << e.what() << " ";
}
std::cout << a.balance << " " << b.balance;`, 'stdexcept', 'utility'),
      hints: [t('Work on copies: `Account newFrom = from;`', 'اشتغل على نسخ: `Account newFrom = from;`'), t('When both have worked: `std::swap(from, newFrom);`', 'لما الاتنين ينجحوا: `std::swap(from, newFrom);`')],
      check: { cases: [{ output: 'locked 100 5' }], calls: [{ code: 'Account a{10}, b{0}; transfer(a, b, 4); std::cout << a.balance << b.balance; try { transfer(a, b, 7); } catch (const std::exception&) { std::cout << "!"; } std::cout << a.balance << b.balance;', prints: '64!64' }] },
      done: t('Databases call this a transaction. The idea is the same.', 'قواعد البيانات بتسمي ده transaction. ونفس الفكرة.'),
    },
    {
      id: 'constructor',
      kind: 'watch',
      title: t('Half-built objects', 'object نصه مبني'),
      body: t('May a constructor throw? Yes! It even is the right way to say "this object cannot exist". What was already built is destroyed again, but its **own** destructor does not run.', 'الـ constructor ينفع يرمي؟ أيوه! ودي الطريقة الصح كمان إنك تقول "الـ object ده ماينفعش يتعمل". واللي اتبنى خلاص بيتدمّر تاني، بس الـ destructor **بتاعه هو** مش بيشتغل.'),
      code: program(`${TRACE}

class Car {
 public:
  explicit Car(int wheels) : engine("engine") {
    if (wheels < 4) throw std::invalid_argument("not a car");
    std::cout << "car ";
  }
  ~Car() { std::cout << "-car "; }

 private:
  Trace engine;
};`, cpp`try {
  Car c(3);
} catch (const std::invalid_argument& e) {
  std::cout << e.what();
}`, 'stdexcept', 'string'),
      after: t('`-engine` but no `-car`: a `Car` never existed. That is why every resource should have an owner of its own instead of a bare pointer.', '`-engine` من غير `-car`: ‏`Car` عمره ما اتوجد. وعشان كده كل حاجة لازم يبقى ليها مالك لوحدها بدل pointer عادي.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('On the way up all local objects are destroyed.', 'في السكة لفوق كل الـ objects المحلية بتتدمّر.'),
        t('So clean up in destructors, never at the end of the function.', 'فنضّف في الـ destructors، مش في آخر الدالة.'),
        t('All or nothing: work on a copy, then swap.', 'يا كله يا بلاش: اشتغل على نسخة وبعدها بدّل.'),
        t('A constructor that cannot do its job throws.', 'الـ constructor اللي مش عارف يعمل شغله يرمي.'),
      ],
      next: t('Next: failing without throwing.', 'اللي جاي: تفشل من غير ما ترمي.'),
    },
  ],
};
