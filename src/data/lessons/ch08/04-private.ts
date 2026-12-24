import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const ACCOUNT = cpp`class Account {
 public:
  void deposit(int amount) {
    if (amount > 0) balance += amount;
  }
  bool withdraw(int amount) {
    if (amount <= 0 || amount > balance) return false;
    balance -= amount;
    return true;
  }
  int getBalance() {
    return balance;
  }

 private:
  int balance = 0;
};`;

export const publicPrivate: Lesson = {
  id: 'c8-private',
  title: t('What others may touch', 'اللي الناس مسموح لها تلمسه'),
  shortTitle: 'public & private',
  goal: t('Lock the data away, and leave only the doors you want open.', 'اقفل على البيانات، وسيب مفتوح بس الأبواب اللي إنت عايزها.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The coffee machine', 'مكنة القهوة'),
      body: p(
        [
          'A coffee machine has two buttons on the outside, and boiling water, wires and gears inside. You use the buttons. You are not supposed to reach into the wires, and the case makes sure you do not.',
          'So far your structs had no case. Anybody could write `account.balance = -5000;` and skip every rule you built into `withdraw`. The word `private:` puts the case on.',
        ],
        [
          'مكنة القهوة من بره عليها زرارين، ومن جوه فيها مية بتغلي وسلوك وتروس. إنت بتستخدم الزراير. ومش المفروض تمد إيدك في السلوك، والغطا هو اللي بيضمن ده.',
          'لحد دلوقتي الـ structs بتاعتك من غير غطا. أي حد يقدر يكتب `account.balance = -5000;` ويعدّي كل القواعد اللي حطيتها في `withdraw`. كلمة `private:` هي اللي بتركّب الغطا.',
        ],
      ),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('Two sections', 'قسمين'),
      body: t('Everything below such a word belongs to it, until the next one comes.', 'كل اللي تحت الكلمة تبعها، لحد ما ييجي اللي بعدها.'),
      parts: [
        { code: 'class Account {', name: t('A new word', 'كلمة جديدة'), says: t('`class` and `struct` are the same thing with one difference: in a `class` everything is **private** until you say otherwise, in a `struct` everything is public.', '`class` و`struct` نفس الحاجة بفرق واحد: في الـ `class` كل حاجة **private** لحد ما تقول غير كده، وفي الـ `struct` كل حاجة public.') },
        { code: ' public:', name: t('The buttons', 'الزراير'), says: t('Everybody may use what stands below. This is the **interface** of the class.', 'أي حد يستخدم اللي تحتها. ده الـ **interface** بتاع الـ class.') },
        { code: '  bool withdraw(int amount);', name: t('A door with a guard', 'باب عليه حارس'), says: t('The only way to take money out, so the only place where the rule has to stand.', 'الطريق الوحيد إنك تسحب فلوس، فهو المكان الوحيد اللي القاعدة لازم تتكتب فيه.') },
        { code: ' private:', name: t('The wires', 'السلوك'), says: t('Only the functions of this same class may touch what stands below.', 'دوال نفس الـ class بس هي اللي تلمس اللي تحتها.') },
        { code: '  int balance = 0;', name: t('Locked data', 'بيانات مقفول عليها'), says: t('Nobody outside can read or change it directly.', 'محدش من بره يقدر يقراه أو يغيّره مباشرةً.') },
      ],
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Knock on the door', 'خبّط على الباب'),
      body: t('Try to take out more than there is. The lock in the memory panel is gone from nobody: `balance` is there, only you cannot reach it.', 'حاول تسحب أكتر من اللي موجود. ‏`balance` باينة في الذاكرة عادي، بس إنت مش هتعرف توصلها بنفسك.'),
      code: program(ACCOUNT, cpp`Account a;
a.deposit(100);
if (!a.withdraw(500)) {
  std::cout << "Not enough\n";
}
a.withdraw(30);
std::cout << a.getBalance();`),
      after: t('`getBalance` is a **getter**: it lets people look without letting them change.', '`getBalance` اسمها **getter**: بتخلي الناس تتفرج من غير ما تغيّر.'),
    },
    {
      id: 'blocked',
      kind: 'predict',
      title: t('A quick shortcut', 'سكة مختصرة'),
      body: t('Somebody is in a hurry.', 'واحد مستعجل.'),
      code: program(ACCOUNT, cpp`Account a;
a.balance = 1000000;
std::cout << a.getBalance();`),
      options: [
        { screen: '1000000', why: t('That would be the end of the bank.', 'كده البنك يقفل.') },
        { screen: '0', why: t('It does not get to run at all.', 'مش بيشتغل أصلًا.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('`balance` is private in this context. The check costs nothing at run time: the program with the shortcut simply never exists.', '`balance` هنا private. والفحص ده مش بيكلّف حاجة وقت التشغيل: البرنامج اللي فيه السكة المختصرة عمره ما بيتولد.') },
      ],
      answer: 2,
    },
    {
      id: 'word',
      kind: 'code',
      mode: 'fix',
      title: t('Nobody can use it', 'محدش عارف يستخدمها'),
      body: t('Even `press` is refused. Which word is missing? The number itself must stay locked. It prints `2`.', 'حتى `press` مرفوضة. أنهي كلمة ناقصة؟ بس الرقم نفسه لازم يفضل مقفول. الناتج `2`.'),
      start: program(cpp`class Clicker {
  int clicks = 0;

  void press() {
    clicks++;
  }
  int count() {
    return clicks;
  }
};`, cpp`Clicker c;
c.press();
c.press();
std::cout << c.count();`),
      solution: program(cpp`class Clicker {
  int clicks = 0;

 public:
  void press() {
    clicks++;
  }
  int count() {
    return clicks;
  }
};`, cpp`Clicker c;
c.press();
c.press();
std::cout << c.count();`),
      hints: [t('In a `class`, everything starts private.', 'في الـ `class` كل حاجة بتبدأ private.'), t('`public:` above `press`, but below `clicks`.', '`public:` فوق `press` بس تحت `clicks`.')],
      check: { cases: [{ output: '2' }], uses: [{ code: ['public :', 'public:'], say: t('Add a `public:` line. Changing `class` to `struct` would open the number too.', 'زوّد سطر `public:`. لو غيّرت `class` لـ `struct` هتفتح الرقم كمان.') }] },
      done: t('With `struct` it would have compiled, but `c.clicks = 999` would too.', 'مع `struct` كانت هتـ compile، بس `c.clicks = 999` كمان كانت هتعدي.'),
    },
    {
      id: 'thermostat',
      kind: 'code',
      mode: 'write',
      title: t('A setter with rules', 'setter بقواعد'),
      body: t('Write the class `Thermostat` with a private `degrees` that starts at 21. `set(d)` accepts only 5 to 30 and returns whether it worked. `get()` tells the value.\n\nExpected: `1 25`, then `0 25`.', 'اكتب الـ class ‏`Thermostat` وفيها `degrees` private بتبدأ بـ 21. ‏`set(d)` بتقبل من 5 لـ 30 بس، وبترجّع اشتغلت ولا لأ. و`get()` بتقول القيمة.\n\nالناتج: `1 25` وبعدها `0 25`.'),
      start: program(cpp`class Thermostat {

};`, cpp`Thermostat t;
bool ok = t.set(25);
std::cout << ok << " " << t.get() << "\n";
ok = t.set(90);
std::cout << ok << " " << t.get() << "\n";`),
      solution: program(cpp`class Thermostat {
 public:
  bool set(int d) {
    if (d < 5 || d > 30) return false;
    degrees = d;
    return true;
  }
  int get() {
    return degrees;
  }

 private:
  int degrees = 21;
};`, cpp`Thermostat t;
bool ok = t.set(25);
std::cout << ok << " " << t.get() << "\n";
ok = t.set(90);
std::cout << ok << " " << t.get() << "\n";`),
      hints: [t('First the check with `return false;`, then the change with `return true;`.', 'الأول الفحص مع `return false;` وبعده التغيير مع `return true;`.'), t('`public:` for `set` and `get`, `private:` for `int degrees = 21;`', '`public:` لـ `set` و`get`، و`private:` لـ `int degrees = 21;`')],
      check: { cases: [{ output: '1 25\n0 25' }], calls: [{ code: 'Thermostat t; std::cout << t.get() << t.set(5) << t.set(30) << t.set(4) << t.set(31) << t.get();', prints: '21110030' }], uses: [{ code: 'private', say: t('Keep `degrees` private.', 'خلي `degrees` private.') }] },
      done: t('From now on it is **impossible** for a thermostat to hold 90. You do not have to check it anywhere else.', 'من هنا ورايح **مستحيل** يبقى فيه thermostat جواها 90. ومش محتاج تتأكد في أي مكان تاني.'),
    },
    {
      id: 'invariant',
      kind: 'idea',
      title: t('Struct or class?', 'struct ولا class؟'),
      body: p(
        [
          'Such a promise that always holds is called an **invariant**: "the balance is never negative", "the temperature is between 5 and 30". Ask yourself: is there any combination of values that would be wrong?',
          '**No** (a point with any `x` and `y` is fine): use a `struct` with everything open. **Yes**: use a `class`, lock the data, and let functions guard the promise.',
          'And do not write a getter and a setter for every member just because. A `setBalance(int)` without a rule is an open door with extra steps. Better ask what people want to **do**: `deposit`, `withdraw`.',
        ],
        [
          'الوعد اللي بيفضل صح على طول اسمه **invariant**: "الرصيد عمره ما يبقى بالسالب"، "الحرارة بين 5 و30". اسأل نفسك: هل فيه أي قيم مع بعض تبقى غلط؟',
          '**لأ** (أي نقطة بأي `x` و`y` تمام): استخدم `struct` وكل حاجة مفتوحة. **آه**: استخدم `class`، واقفل على البيانات، وخلي الدوال تحرس الوعد.',
          'وماتكتبش getter وsetter لكل عضو كده وخلاص. ‏`setBalance(int)` من غير قاعدة هي باب مفتوح بس بلفّة. الأحسن تسأل الناس عايزة **تعمل** إيه: `deposit` و`withdraw`.',
        ],
      ),
    },
    {
      id: 'same-class',
      kind: 'predict',
      title: t('Two accounts, one class', 'حسابين وclass واحدة'),
      body: t('`takeAllFrom` reaches into the private `balance` of **another** account. May it?', '`takeAllFrom` بتمد إيدها في `balance` الـ private بتاعة حساب **تاني**. مسموح لها؟'),
      code: program(cpp`class Account {
 public:
  Account& add(int n) {
    balance += n;
    return *this;
  }
  void takeAllFrom(Account& other) {
    balance += other.balance;
    other.balance = 0;
  }
  void show() {
    std::cout << balance << " ";
  }

 private:
  int balance = 0;
};`, cpp`Account a;
Account b;
a.add(10);
b.add(5);
a.takeAllFrom(b);
a.show();
b.show();`),
      options: [
        { label: t('It does not compile', 'مش هيـ compile'), why: t('Private means "only code of this class", not "only this one object".', 'الـ private معناها "كود الـ class دي بس"، مش "الـ object ده بس".') },
        { screen: '15 5 ', why: t('`other` is a reference, so the original `b` is emptied.', '`other` عبارة عن reference، فالـ `b` الأصلية هي اللي فضيت.') },
        { screen: '15 0 ', why: t('The lock is around the **class**. Its own functions may look into every object of the same class.', 'القفل حوالين الـ **class**. دوالها هي تقدر تبص جوه أي object من نفس الـ class.') },
      ],
      answer: 2,
    },
    {
      id: 'helper',
      kind: 'code',
      mode: 'write',
      title: t('A private helper', 'مساعد private'),
      body: t('Functions can be private too: helpers that are nobody else\'s business. Write `Door` with `open(code)`. It opens only for `4711`, and after **3 wrong tries** it stays locked for good. Put the test "is it blocked?" into a private `isBlocked()`.\n\nExpected: `0 0 1`, then `0 0 0 0`.', 'الدوال كمان ممكن تبقى private: مساعدين مالهمش دعوة بحد بره. اكتب `Door` فيها `open(code)`. بتفتح بس لـ `4711`، وبعد **3 محاولات غلط** بتقفل خالص. وحط سؤال "هي اتقفلت؟" في `isBlocked()` private.\n\nالناتج: `0 0 1` وبعدها `0 0 0 0`.'),
      start: program(cpp`class Door {
 public:
  bool open(int code) {

  }

 private:
  int wrong = 0;
};`, cpp`Door a;
std::cout << a.open(1) << " " << a.open(2);
std::cout << " " << a.open(4711) << "\n";
Door b;
std::cout << b.open(1) << " " << b.open(2);
std::cout << " " << b.open(3) << " " << b.open(4711) << "\n";`),
      solution: program(cpp`class Door {
 public:
  bool open(int code) {
    if (isBlocked()) return false;
    if (code == 4711) {
      wrong = 0;
      return true;
    }
    wrong++;
    return false;
  }

 private:
  int wrong = 0;

  bool isBlocked() {
    return wrong >= 3;
  }
};`, cpp`Door a;
std::cout << a.open(1) << " " << a.open(2);
std::cout << " " << a.open(4711) << "\n";
Door b;
std::cout << b.open(1) << " " << b.open(2);
std::cout << " " << b.open(3) << " " << b.open(4711) << "\n";`),
      hints: [t('First line of `open`: `if (isBlocked()) return false;`', 'أول سطر في `open`: `if (isBlocked()) return false;`'), t('Wrong code: `wrong++; return false;`. In `private:` add `bool isBlocked() { return wrong >= 3; }`', 'كود غلط: `wrong++; return false;`. وفي `private:` زوّد `bool isBlocked() { return wrong >= 3; }`')],
      check: { cases: [{ output: '0 0 1\n0 0 0 0' }], calls: [{ code: 'Door d; d.open(1); d.open(1); std::cout << d.open(4711) << d.open(4711); d.open(5); d.open(5); d.open(5); std::cout << d.open(4711);', prints: '110' }], uses: [{ code: 'isBlocked', say: t('Write the private helper `isBlocked()`.', 'اكتب المساعد الـ private ‏`isBlocked()`.') }] },
      done: t('Tomorrow you may rename or rebuild `isBlocked`, and no code outside can break: nobody else could ever use it.', 'بكرة ممكن تغيّر اسم `isBlocked` أو تعيد كتابتها، ومفيش كود بره هيتكسر: محدش كان يقدر يستخدمها أصلًا.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`public:` is the buttons, `private:` is the wires.', '`public:` هي الزراير، و`private:` هي السلوك.'),
        t('`class` starts private, `struct` starts public. That is the only difference.', '`class` بتبدأ private و`struct` بتبدأ public. وده الفرق الوحيد.'),
        t('A promise that always holds is an invariant. Private data protects it.', 'الوعد اللي بيفضل صح على طول اسمه invariant. والبيانات الـ private بتحميه.'),
        t('Offer actions with rules, not a setter for everything.', 'قدّم أفعال ليها قواعد، مش setter لكل حاجة.'),
      ],
      next: t('Next: how to make sure an object is right from its very first moment.', 'اللي جاي: إزاي تضمن إن الـ object يبقى سليم من أول لحظة.'),
    },
  ],
};
