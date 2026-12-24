import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const ENTRY = cpp`struct Entry {
  std::string text;
  int amount = 0;
};`;
const account = (inside: string, data: string) => cpp`class Account {
 public:
${inside}

 private:
${data}
};`;
const DATA1 = cpp`  std::string owner;
  int balance = 0;`;
const DATA = cpp`  std::string owner;
  int balance = 0;
  std::vector<Entry> history;`;
const DATA_ID = cpp`  int id;
  std::string owner;
  int balance = 0;
  std::vector<Entry> history;
  inline static int nextId = 1000;`;
const BASIC = cpp`  explicit Account(const std::string& owner) : owner{owner} {}

  bool deposit(int amount) {
    if (amount <= 0) return false;
    balance += amount;
    return true;
  }
  bool withdraw(int amount) {
    if (amount <= 0 || amount > balance) return false;
    balance -= amount;
    return true;
  }
  int getBalance() const { return balance; }
  const std::string& getOwner() const { return owner; }`;
const LOGGED = cpp`  explicit Account(const std::string& owner) : owner{owner} {}

  bool deposit(int amount) {
    if (amount <= 0) return false;
    balance += amount;
    history.push_back({"in", amount});
    return true;
  }
  bool withdraw(int amount) {
    if (amount <= 0 || amount > balance) return false;
    balance -= amount;
    history.push_back({"out", amount});
    return true;
  }
  int getBalance() const { return balance; }
  const std::string& getOwner() const { return owner; }`;
const PRINT = cpp`  void print() const {
    for (const Entry& e : history) {
      std::cout << e.text << " " << e.amount << "\n";
    }
    std::cout << "= " << balance << "\n";
  }`;
const WITH_ID = `${LOGGED.replace(': owner{owner}', ': id{nextId++}, owner{owner}')}\n  int getId() const { return id; }\n${PRINT}`;

const V1 = account(BASIC, DATA1);
const V2 = `${ENTRY}\n\n${account(`${LOGGED}\n${PRINT}`, DATA)}`;
const V3 = `${ENTRY}\n\n${account(WITH_ID, DATA_ID)}`;
const OUT = cpp`std::ostream& operator<<(std::ostream& out, const Account& a) {
  return out << "#" << a.getId() << " " << a.getOwner() << ": " << a.getBalance() << " EGP";
}`;
const V4 = `${V3}\n\n${OUT}`;
const BANK_START = cpp`class Bank {
 public:
  // open, find and transfer

 private:
  std::vector<Account> accounts;
};`;
const BANK = cpp`class Bank {
 public:
  int open(const std::string& owner) {
    accounts.push_back(Account{owner});
    return accounts.back().getId();
  }
  Account* find(int id) {
    for (Account& a : accounts) {
      if (a.getId() == id) return &a;
    }
    return nullptr;
  }
  bool transfer(int from, int to, int amount) {
    Account* a = find(from);
    Account* b = find(to);
    if (a == nullptr || b == nullptr || a == b) return false;
    if (!a->withdraw(amount)) return false;
    b->deposit(amount);
    return true;
  }

 private:
  std::vector<Account> accounts;
};`;

const MAIN1 = cpp`Account a{"Nour"};
std::cout << a.deposit(100) << a.deposit(-5);
std::cout << a.withdraw(30) << a.withdraw(500) << "\n";
std::cout << a.getOwner() << " " << a.getBalance() << "\n";`;
const MAIN2 = cpp`Account a{"Nour"};
a.deposit(100);
a.withdraw(999);
a.withdraw(30);
a.print();`;
const MAIN3 = cpp`Account a{"Nour"};
Account b{"Ali"};
a.deposit(250);
std::cout << a << "\n" << b << "\n";`;
const MAIN4 = cpp`Bank bank;
int nour = bank.open("Nour");
int ali = bank.open("Ali");
bank.find(nour)->deposit(100);
std::cout << bank.transfer(nour, ali, 60);
std::cout << bank.transfer(nour, ali, 60);
std::cout << bank.transfer(nour, 5, 1) << "\n";
std::cout << *bank.find(nour) << "\n";
std::cout << *bank.find(ali) << "\n";`;
const MAIN5 = cpp`Bank bank;
std::string command;
while (std::cin >> command) {
  if (command == "open") {
    std::string name;
    std::cin >> name;
    std::cout << "Account " << bank.open(name) << "\n";
  } else if (command == "in" || command == "out") {
    int id = 0;
    int amount = 0;
    std::cin >> id >> amount;
    Account* a = bank.find(id);
    bool ok = a != nullptr && (command == "in" ? a->deposit(amount) : a->withdraw(amount));
    std::cout << (ok ? "ok" : "refused") << "\n";
  } else if (command == "show") {
    int id = 0;
    std::cin >> id;
    if (Account* a = bank.find(id)) {
      std::cout << *a << "\n";
    } else {
      std::cout << "no account\n";
    }
  }
}`;
const MAIN5_START = cpp`Bank bank;
std::string command;
while (std::cin >> command) {
  if (command == "open") {
    std::string name;
    std::cin >> name;
    std::cout << "Account " << bank.open(name) << "\n";
  }
  // in, out and show
}`;

const H = ['string', 'vector'];

export const bankProject: Lesson = {
  id: 'c8-project',
  title: t('Project: a bank', 'مشروع: بنك'),
  shortTitle: 'Project: bank account',
  goal: t('Build accounts that cannot be cheated, and a bank that moves money between them.', 'ابني حسابات محدش يعرف يغشها، وبنك بيحوّل فلوس بينها.'),
  xp: 130,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('Three types, three jobs', '3 أنواع و3 شغلانات'),
      body: p(
        [
          'A bank must never lose a pound. So we do not hope that everybody is careful, we build it so that mistakes **cannot be written**.',
          '- `Entry`: one line on the bank statement. Any values are fine, so a simple `struct`.\n- `Account`: guards the promise "never below zero". A `class` with private data.\n- `Bank`: owns all accounts, finds them and transfers.',
          'One more decision, made by real banks too: money is stored as a whole number (here pounds). `double` cannot hold 0.10 exactly, as you saw in chapter 7.',
        ],
        [
          'البنك ممنوع يضيّع جنيه. فمش هنقعد نتمنى إن الكل ياخد باله، هنبنيه بحيث الغلط **ماينفعش يتكتب**.',
          '- `Entry`: سطر واحد في كشف الحساب. أي قيم فيه تمام، يبقى `struct` بسيطة.\n- `Account`: بيحرس الوعد "عمره ما ينزل تحت الصفر". يبقى `class` ببيانات private.\n- `Bank`: صاحب كل الحسابات، بيدوّر عليها ويحوّل بينها.',
          'وقرار كمان، والبنوك الحقيقية بتاخده: الفلوس بتتخزن كرقم صحيح (هنا جنيهات). الـ `double` مش بيعرف يشيل 0.10 بالظبط، زي ما شفت في فصل 7.',
        ],
      ),
    },
    {
      id: 'account',
      kind: 'code',
      mode: 'build',
      title: t('1. The account', '1. الحساب'),
      body: t('Write `Account`: it is created with the name of the owner. `deposit` refuses 0 and negative amounts, `withdraw` also refuses more than there is. Both return whether it worked. Add `getBalance` and `getOwner`.\n\nExpected: `1010`, then `Nour 70`.', 'اكتب `Account`: بيتعمل باسم صاحبه. ‏`deposit` بترفض الصفر والسالب، و`withdraw` بترفض كمان أكتر من الموجود. والاتنين بيرجّعوا نجحوا ولا لأ. وزوّد `getBalance` و`getOwner`.\n\nالمتوقع: `1010` وبعدها `Nour 70`.'),
      start: program(cpp`class Account {
 public:

 private:
  std::string owner;
  int balance = 0;
};`, MAIN1, 'string'),
      solution: program(V1, MAIN1, 'string'),
      hints: [t('`explicit Account(const std::string& owner) : owner{owner} {}`', '`explicit Account(const std::string& owner) : owner{owner} {}`'), t('Check first: `if (amount <= 0 || amount > balance) return false;`', 'افحص الأول: `if (amount <= 0 || amount > balance) return false;`'), t('The two getters only look, so they are `const`.', 'الاتنين getters بيتفرجوا بس، يبقوا `const`.')],
      check: { cases: [{ output: '1010\nNour 70' }], calls: [{ code: 'Account a{"X"}; const Account& c = a; std::cout << a.withdraw(1) << a.deposit(0) << a.deposit(5) << a.withdraw(0) << a.withdraw(5) << c.getBalance() << c.getOwner();', prints: '001010X' }] },
      done: t('Try to write a line that makes the balance negative. You cannot, and neither can anybody else.', 'جرب تكتب سطر يخلي الرصيد بالسالب. مش هتعرف، ولا أي حد غيرك.'),
    },
    {
      id: 'history',
      kind: 'code',
      mode: 'build',
      title: t('2. The statement', '2. كشف الحساب'),
      body: t('Every move that **worked** becomes an `Entry`: `in` or `out` with the amount. `print()` shows them line by line and the balance at the end.\n\nExpected: `in 100`, `out 30`, `= 70`.', 'كل حركة **نجحت** بتتسجل `Entry`: ‏`in` أو `out` ومعاها المبلغ. و`print()` بتعرضهم سطر سطر والرصيد في الآخر.\n\nالمتوقع: `in 100` و`out 30` و`= 70`.'),
      start: program(`${ENTRY}\n\n${account(BASIC, DATA)}`, MAIN2, ...H),
      solution: program(V2, MAIN2, ...H),
      hints: [t('Right after the balance changes: `history.push_back({"in", amount});`', 'بعد ما الرصيد يتغير على طول: `history.push_back({"in", amount});`'), t('`void print() const` with a loop over `const Entry& e : history`, then `"= "` and the balance.', '`void print() const` فيها loop على `const Entry& e : history` وبعدها `"= "` والرصيد.')],
      check: { cases: [{ output: 'in 100\nout 30\n= 70' }], calls: [{ code: 'Account a{"X"}; a.print(); a.deposit(-1); a.deposit(2); const Account& c = a; c.print();', prints: '= 0\nin 2\n= 2' }] },
      done: t('There is no way to change the balance without leaving a trace: both happen inside the same function.', 'مفيش طريقة تغيّر الرصيد من غير ما تسيب أثر: الاتنين بيحصلوا جوه نفس الدالة.'),
    },
    {
      id: 'number',
      kind: 'code',
      mode: 'build',
      title: t('3. Account numbers', '3. أرقام الحسابات'),
      body: t('Two people may be called Ali. Give every account a number of its own, starting at 1000, handed out by the class itself. Add `getId()`, and an `operator<<` below the class.\n\nExpected: `#1000 Nour: 250 EGP`, then `#1001 Ali: 0 EGP`.', 'ممكن اتنين يبقى اسمهم علي. ادّي كل حساب رقم خاص بيه بيبدأ من 1000، والـ class نفسها هي اللي بتوزّعه. وزوّد `getId()`، و`operator<<` تحت الـ class.\n\nالمتوقع: `#1000 Nour: 250 EGP` وبعدها `#1001 Ali: 0 EGP`.'),
      start: program(V2, MAIN3, ...H),
      solution: program(V4, MAIN3, ...H),
      hints: [t('Two new private members: `int id;` and `inline static int nextId = 1000;`', 'عضوين private جداد: `int id;` و`inline static int nextId = 1000;`'), t('In the constructor list: `id{nextId++}, owner{owner}`', 'في الـ constructor list: ‏`id{nextId++}, owner{owner}`'), t('`std::ostream& operator<<(std::ostream& out, const Account& a)` uses the getters, so it needs no `friend`.', '`std::ostream& operator<<(std::ostream& out, const Account& a)` بتستخدم الـ getters، فمش محتاجة `friend`.')],
      check: { cases: [{ output: '#1000 Nour: 250 EGP\n#1001 Ali: 0 EGP' }], calls: [{ code: 'Account a{"X"}; Account b{"Y"}; std::cout << b.getId() - a.getId() << " " << b;', prints: '1 #1001 Y: 0 EGP' }] },
      done: t('`nextId++` hands out the old value and then counts on. Exactly the ticket machine.', '`nextId++` بتدي القيمة القديمة وبعدها تعد. هي هي مكنة التذاكر.'),
    },
    {
      id: 'why-pointer',
      kind: 'predict',
      title: t('Think first: what should find return?', 'فكّر الأول: find ترجّع إيه؟'),
      body: t('The bank looks for an account and changes it. Here `find` returns an `Entry` by value. What is left in the list?', 'البنك بيدوّر على حساب ويغيّره. هنا `find` بترجّع `Entry` بالقيمة. إيه اللي هيفضل في القايمة؟'),
      code: program(cpp`${ENTRY}

Entry find(std::vector<Entry>& all, const std::string& text) {
  for (Entry& e : all) {
    if (e.text == text) return e;
  }
  return {};
}`, cpp`std::vector<Entry> all = {{"rent", 10}, {"food", 20}};
Entry e = find(all, "food");
e.amount += 5;
std::cout << all[1].amount;`, ...H),
      options: [
        { screen: '25', why: t('The 5 went into a copy.', 'الـ 5 راحت لنسخة.') },
        { screen: '20', why: t('Returned by value means: a copy. The bank would pay money into thin air. We need the address of the real one, and `nullptr` when there is none.', 'رجوع بالقيمة يعني نسخة. والبنك كده هيودع فلوس في الهوا. إحنا محتاجين عنوان الأصلي، و`nullptr` لو مش موجود.') },
        { screen: '0', why: t('The entry was found. It just was not the original.', 'الـ entry اتلاقت. بس ماكنتش الأصلية.') },
      ],
      answer: 1,
    },
    {
      id: 'bank',
      kind: 'code',
      mode: 'build',
      title: t('4. The bank', '4. البنك'),
      body: t('Write `Bank`:\n\n- `open(owner)` creates an account and returns its number.\n- `find(id)` returns a **pointer** to the account, or `nullptr`.\n- `transfer(from, to, amount)` moves money, or changes **nothing at all** and returns `false`.\n\nExpected: `100`, `#1000 Nour: 40 EGP`, `#1001 Ali: 60 EGP`.', 'اكتب `Bank`:\n\n- `open(owner)` بتعمل حساب وترجّع رقمه.\n- `find(id)` بترجّع **pointer** على الحساب، أو `nullptr`.\n- `transfer(from, to, amount)` بتحوّل فلوس، أو **مابتغيّرش أي حاجة** وترجّع `false`.\n\nالمتوقع: `100` و`#1000 Nour: 40 EGP` و`#1001 Ali: 60 EGP`.'),
      start: program(`${V4}\n\n${BANK_START}`, MAIN4, ...H),
      solution: program(`${V4}\n\n${BANK}`, MAIN4, ...H),
      hints: [
        t('`accounts.push_back(Account{owner});`, then `return accounts.back().getId();`', '`accounts.push_back(Account{owner});` وبعدها `return accounts.back().getId();`'),
        t('In `find`: `for (Account& a : accounts)` with `&`, and `return &a;`', 'في `find`: ‏`for (Account& a : accounts)` بالـ `&`، و`return &a;`'),
        t('In `transfer` check both accounts first. Then `if (!a->withdraw(amount)) return false;`, and only then the deposit.', 'في `transfer` اتأكد من الحسابين الأول. وبعدها `if (!a->withdraw(amount)) return false;` وبعدها بس الإيداع.'),
      ],
      check: { cases: [{ output: '100\n#1000 Nour: 40 EGP\n#1001 Ali: 60 EGP' }], calls: [{ code: 'Bank b; int x = b.open("X"); int y = b.open("Y"); b.find(x)->deposit(10); std::cout << b.transfer(x, 99, 5) << b.transfer(99, x, 5) << b.transfer(x, x, 5) << b.transfer(x, y, -5) << b.transfer(x, y, 10) << " " << b.find(x)->getBalance() << b.find(y)->getBalance() << (b.find(3) == nullptr);', prints: '00001 0101' }] },
      done: t('Money is taken out first and paid in second. If the first step is refused, nothing has happened yet.', 'الفلوس بتتسحب الأول وبعدين تتودع. ولو أول خطوة اترفضت يبقى لسه مفيش حاجة حصلت.'),
    },
    {
      id: 'counter',
      kind: 'code',
      mode: 'build',
      title: t('5. Open the counter', '5. افتح الشباك'),
      body: t('Now people may talk to it. `open Name` is ready. Add `in id amount`, `out id amount` (answers `ok` or `refused`, also for an unknown number) and `show id` (the account, or `no account`).', 'دلوقتي الناس تقدر تكلّمه. ‏`open Name` جاهزة. زوّد `in id amount` و`out id amount` (الرد `ok` أو `refused`، وبرضه لو الرقم مش معروف) و`show id` (الحساب، أو `no account`).'),
      start: program(`${V4}\n\n${BANK}`, MAIN5_START, ...H),
      solution: program(`${V4}\n\n${BANK}`, MAIN5, ...H),
      input: 'open Nour\nin 1000 50\nout 1000 80\nshow 1000\nshow 7\n',
      hints: [t('Read `int id` and `int amount`, then `Account* a = bank.find(id);`', 'اقرا `int id` و`int amount` وبعدها `Account* a = bank.find(id);`'), t('Before the arrow comes the check: `a != nullptr && a->deposit(amount)`', 'قبل السهم لازم الفحص: `a != nullptr && a->deposit(amount)`'), t('`std::cout << *a` prints the account itself. `<< a` would print its address.', '`std::cout << *a` بتطبع الحساب نفسه. أما `<< a` فهتطبع عنوانه.')],
      check: {
        cases: [
          { input: 'open Nour\nin 1000 50\nout 1000 80\nshow 1000\nshow 7\n', output: 'Account 1000\nok\nrefused\n#1000 Nour: 50 EGP\nno account' },
          { input: 'open A\nopen B\nin 1001 9\nout 1001 4\nin 3 3\nout 3 3\nshow 1001\nshow 1000\n', output: 'Account 1000\nAccount 1001\nok\nok\nrefused\nrefused\n#1001 B: 5 EGP\n#1000 A: 0 EGP' },
        ],
      },
      done: t('Look at your `main`: it only talks. All the rules live in the classes, and a phone app could use the very same ones tomorrow.', 'بص على `main` بتاعتك: بتتكلم بس. كل القواعد ساكنة في الـ classes، وبكرة تطبيق موبايل يقدر يستخدم نفسها.'),
    },
    {
      id: 'more',
      kind: 'idea',
      title: t('Make it yours', 'خليه بتاعك'),
      body: p(
        [
          'Ideas to go on with on your own computer:',
          '- Put `transfer to #1001` into the statement of both accounts.\n- A savings account with a monthly interest.\n- A PIN with three tries, like the door from lesson 4.\n- Split everything into `account.h`, `account.cpp`, `bank.h`, `bank.cpp`.',
          'One trap you know already: `find` returns an address **into the vector**. After the next `open` the vector may have moved, and the old pointer is worthless. Ask again instead of keeping it.',
        ],
        [
          'أفكار تكمّل بيها على جهازك:',
          '- سجّل `transfer to #1001` في كشف الحسابين.\n- حساب توفير بفايدة كل شهر.\n- رقم سري بتلات محاولات، زي الباب بتاع الدرس الرابع.\n- قسّم كل ده على `account.h` و`account.cpp` و`bank.h` و`bank.cpp`.',
          'وفخ إنت عارفه من قبل: `find` بترجّع عنوان **جوه الـ vector**. وبعد أي `open` جديدة ممكن الـ vector يكون عزّل، والـ pointer القديم مالوش قيمة. اسأل تاني بدل ما تحتفظ بيه.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 8 done', 'خلّصت فصل 8'),
      points: [
        t('You design types: data, rules and actions in one place.', 'إنت بتصمم أنواع: البيانات والقواعد والأفعال في مكان واحد.'),
        t('Private data makes wrong states impossible.', 'البيانات الـ private بتخلي الحالات الغلط مستحيلة.'),
        t('Constructors make every object right from the start.', 'الـ constructors بتخلي كل object سليم من البداية.'),
        t('Operators make it pleasant to use.', 'والـ operators بتخلي استخدامه مريح.'),
      ],
      next: t('Chapter 9: what happens when an object dies, is copied, or moves out.', 'فصل 9: إيه اللي بيحصل لما object يموت، أو يتنسخ، أو يعزّل.'),
    },
  ],
};
