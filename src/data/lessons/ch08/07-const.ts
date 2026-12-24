import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const constMembers: Lesson = {
  id: 'c8-const-methods',
  title: t('Promise not to touch', 'أوعدك مش هلمس'),
  shortTitle: 'const member functions',
  goal: t('Mark the functions that only look, so they also work on things nobody may change.', 'علّم على الدوال اللي بتتفرج بس، عشان تشتغل كمان على حاجات ممنوع تتغير.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The guard at the museum', 'حارس المتحف'),
      body: p(
        [
          'A function takes `const Account& a`: look, but do not touch. Then it calls `a.getBalance()`. The compiler stops it! Why? It sees a function being called on something untouchable, and nobody has said that `getBalance` keeps its hands off.',
          'You have to put that promise into writing: the word `const` **after** the parentheses. It means: this function does not change the object.',
        ],
        [
          'عندك دالة بتاخد `const Account& a`: بص وماتلمسش. وبعدين بتنادي `a.getBalance()`. فالـ compiler يوقّفها! ليه؟ هو شايف دالة بتتنادى على حاجة ممنوع لمسها، ومحدش قاله إن `getBalance` مش هتمد إيدها.',
          'لازم تكتبله الوعد ده: كلمة `const` **بعد** الأقواس. ومعناها: الدالة دي مش بتغيّر الـ object.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('With the promise', 'بالوعد'),
      body: t('`print` may only look at the account, and `getBalance` promised to do nothing else.', '`print` مسموح لها تتفرج على الحساب بس، و`getBalance` وعدت إنها مش هتعمل غير كده.'),
      code: program(cpp`class Account {
 public:
  void deposit(int n) {
    balance += n;
  }
  int getBalance() const {
    return balance;
  }

 private:
  int balance = 0;
};

void print(const Account& a) {
  std::cout << "Balance: " << a.getBalance() << "\n";
}`, cpp`Account mine;
mine.deposit(50);
print(mine);`),
      after: t('`mine` itself is not const, so `deposit` is fine there. A const function may be called on **everything**, a normal one only on things that may change.', '`mine` نفسها مش const، فـ `deposit` شغالة عليها عادي. الدالة الـ const بتتنادى على **أي حاجة**، والعادية بس على اللي مسموح يتغير.'),
    },
    {
      id: 'positions',
      kind: 'anatomy',
      stacked: true,
      title: t('Three places for one word', 'كلمة واحدة في 3 أماكن'),
      body: t('`const std::string& name(const int& i) const;` Each `const` promises something else.', '`const std::string& name(const int& i) const;` كل `const` بتوعد بحاجة مختلفة.'),
      parts: [
        { code: 'const std::string& name(', name: t('At the front', 'في الأول'), says: t('What you get back may not be changed.', 'اللي هترجعلك مش مسموح تغيّره.') },
        { code: 'const int& i', name: t('Inside the parentheses', 'جوه الأقواس'), says: t('The function does not change what you hand over.', 'الدالة مش هتغيّر اللي بتديهولها.') },
        { code: ') const;', name: t('At the end', 'في الآخر'), says: t('The function does not change **the object** it is called on. Technically: `this` points at something const.', 'الدالة مش هتغيّر **الـ object** اللي بتتنادى عليه. تقنيًا: `this` بتشاور على حاجة const.') },
      ],
    },
    {
      id: 'fix-one',
      kind: 'code',
      mode: 'fix',
      title: t('One word is missing', 'ناقصة كلمة'),
      body: t('`describe` is not allowed to call `area`. Give the right function its promise, and change nothing else. It prints `Area: 12`.', '`describe` مش مسموح لها تنادي `area`. ادّي الدالة الصح وعدها، ومن غير ما تغيّر حاجة تانية. الناتج `Area: 12`.'),
      start: program(cpp`struct Room {
  int width = 0;
  int length = 0;
  int area() {
    return width * length;
  }
};

void describe(const Room& r) {
  std::cout << "Area: " << r.area();
}`, cpp`describe({3, 4});`),
      solution: program(cpp`struct Room {
  int width = 0;
  int length = 0;
  int area() const {
    return width * length;
  }
};

void describe(const Room& r) {
  std::cout << "Area: " << r.area();
}`, cpp`describe({3, 4});`),
      hints: [t('Removing `const` from `describe` would be the wrong way round.', 'لو شلت `const` من `describe` تبقى ماشي بالعكس.'), t('`int area() const {`', '`int area() const {`')],
      check: { cases: [{ output: 'Area: 12' }], uses: [{ code: 'const Room & r', say: t('Leave `describe` as it is: `const Room& r`.', 'سيب `describe` زي ما هي: `const Room& r`.') }] },
      done: t('g++ calls this "discards qualifiers". Now you know what it means: somewhere a promise is missing.', 'الـ g++ بيسمّيها "discards qualifiers". دلوقتي إنت عارف معناها: فيه وعد ناقص في حتة.'),
    },
    {
      id: 'broken-promise',
      kind: 'predict',
      title: t('Promised, but…', 'وعد، بس…'),
      body: t('`peek` promises to change nothing.', '`peek` وعدت إنها مش هتغيّر حاجة.'),
      code: program(cpp`struct Counter {
  int value = 5;
  int peek() const {
    value++;
    return value;
  }
};`, cpp`Counter c;
std::cout << c.peek();`),
      options: [
        { screen: '6', why: t('That would be a broken promise.', 'كده يبقى وعد مكسور.') },
        { screen: '5', why: t('The increase is not skipped silently.', 'الزيادة مش بتتفوّت في السر.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('Inside a const function every member counts as const. The compiler does not trust the promise, it checks it.', 'جوه الدالة الـ const كل الأعضاء بتتعامل كأنها const. الـ compiler مش بيصدّق الوعد، ده بيتأكد منه.') },
      ],
      answer: 2,
    },
    {
      id: 'which',
      kind: 'code',
      mode: 'write',
      title: t('Which ones only look?', 'مين فيهم بيتفرج بس؟'),
      body: t('`report` only gets a `const Playlist&`. Add `const` to **every function that does not change anything**, and to no other. Expected: `2 songs, first: A`.', '`report` معاها `const Playlist&` بس. زوّد `const` على **كل دالة مش بتغيّر حاجة**، ومش على غيرها. الناتج: `2 songs, first: A`.'),
      start: program(cpp`class Playlist {
 public:
  void add(const std::string& s) { songs.push_back(s); }
  int count() { return static_cast<int>(songs.size()); }
  std::string first() { return songs[0]; }
  void clear() { songs.clear(); }
  bool isEmpty() { return songs.empty(); }

 private:
  std::vector<std::string> songs;
};

void report(const Playlist& p) {
  if (p.isEmpty()) {
    std::cout << "nothing";
    return;
  }
  std::cout << p.count() << " songs, first: " << p.first();
}`, cpp`Playlist p;
p.add("A");
p.add("B");
report(p);`, 'string', 'vector'),
      solution: program(cpp`class Playlist {
 public:
  void add(const std::string& s) { songs.push_back(s); }
  int count() const { return static_cast<int>(songs.size()); }
  std::string first() const { return songs[0]; }
  void clear() { songs.clear(); }
  bool isEmpty() const { return songs.empty(); }

 private:
  std::vector<std::string> songs;
};

void report(const Playlist& p) {
  if (p.isEmpty()) {
    std::cout << "nothing";
    return;
  }
  std::cout << p.count() << " songs, first: " << p.first();
}`, cpp`Playlist p;
p.add("A");
p.add("B");
report(p);`, 'string', 'vector'),
      hints: [t('`count`, `first` and `isEmpty` only look.', '`count` و`first` و`isEmpty` بيتفرجوا بس.'), t('`int count() const { … }`', '`int count() const { … }`')],
      check: { cases: [{ output: '2 songs, first: A' }], calls: [{ code: 'Playlist p; report(p); p.add("x"); p.clear(); const Playlist& q = p; std::cout << q.isEmpty() << q.count();', prints: 'nothing10' }] },
      done: t('Make it a habit: write `const` first, and take it away only if the function really has to change something.', 'خليها عادة: اكتب `const` الأول، وماتشيلهاش إلا لو الدالة فعلًا لازم تغيّر حاجة.'),
    },
    {
      id: 'two-versions',
      kind: 'watch',
      title: t('Two versions of one door', 'نسختين من نفس الباب'),
      body: t('`const` counts for overloading. `at` exists twice: a normal box gives you a reference you may write to, a const box only lets you read. `std::vector` does exactly the same.', 'الـ `const` بتتحسب في الـ overloading. ‏`at` موجودة مرتين: الصندوق العادي بيديك reference تكتب فيه، والـ const بيسيبك تقرا بس. و`std::vector` بيعمل كده بالظبط.'),
      code: program(cpp`class Row {
 public:
  int& at(int i) {
    std::cout << "[write] ";
    return items[i];
  }
  const int& at(int i) const {
    std::cout << "[read] ";
    return items[i];
  }

 private:
  int items[3] = {1, 2, 3};
};

void show(const Row& r) {
  std::cout << r.at(0) << "\n";
}`, cpp`Row r;
r.at(0) = 9;
show(r);`),
    },
    {
      id: 'mutable',
      kind: 'idea',
      title: t('A small exception: mutable', 'استثناء صغير: mutable'),
      body: p(
        [
          'Sometimes a function only looks, but wants to keep a note for itself: how often it was asked, or an answer that took long to work out. For the outside world nothing changed.',
          'Such a member gets the word `mutable`: "this one may change even in const functions". Use it for notes like these and for nothing else.',
        ],
        [
          'ساعات الدالة بتتفرج بس، لكن عايزة تسيب ملحوظة لنفسها: اتسألت كام مرة، أو إجابة خدت وقت على ما اتحسبت. وبالنسبة للي بره مفيش حاجة اتغيرت.',
          'العضو ده بياخد كلمة `mutable`: "ده مسموح يتغير حتى في الدوال الـ const". استخدمها للملحوظات دي وبس.',
        ],
      ),
      code: program(cpp`class Secret {
 public:
  int read() const {
    timesRead++;
    return 42;
  }
  int count() const {
    return timesRead;
  }

 private:
  mutable int timesRead = 0;
};`, cpp`const Secret s;
s.read();
s.read();
std::cout << s.count();`),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`int size() const` promises: I do not change this object.', '`int size() const` بتوعد: أنا مش هغيّر الـ object ده.'),
        t('Through a `const&` you can call only such functions.', 'عن طريق `const&` تقدر تنادي الدوال دي بس.'),
        t('The compiler checks the promise.', 'الـ compiler بيتأكد من الوعد.'),
        t('Every function that only looks gets `const`.', 'أي دالة بتتفرج بس تاخد `const`.'),
      ],
      next: t('Next: a value that all objects share.', 'اللي جاي: قيمة كل الـ objects بيشاركوا فيها.'),
    },
  ],
};
