import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const composition: Lesson = {
  id: 'c10-composition',
  title: t('Is it one, or does it have one?', 'هو منها ولا عنده منها؟'),
  shortTitle: 'Composition or inheritance?',
  goal: t('Choose between inheriting and simply having a member.', 'اختار بين إنك تورث وإنك تاخدها عضو وخلاص.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A car is not an engine', 'العربية مش موتور'),
      body: p(
        [
          'A car needs an engine. So `class Car : public Engine`? Say it out loud: "a car **is an** engine". Wrong. A car **has** an engine. That is a member, and it is called **composition**.',
          'Inheritance is a strong promise: "wherever an `Engine` is wanted, you may give me a car". You only want to say that if it is true.',
        ],
        [
          'العربية محتاجة موتور. يبقى `class Car : public Engine`؟ قولها بصوت عالي: "العربية **هي** موتور". غلط. العربية **عندها** موتور. ده عضو، واسمها **composition**.',
          'الوراثة وعد تقيل: "في أي مكان محتاج `Engine` ممكن تديني عربية". وده ماتقولوش إلا لو صح.',
        ],
      ),
      code: program(cpp`class Engine {
 public:
  void start() { std::cout << "brum "; }
};

class Car {
 public:
  void drive() {
    engine.start();
    std::cout << "off we go";
  }

 private:
  Engine engine;
};`, cpp`Car c;
c.drive();`),
      after: t('From outside you see only `drive()`. That there is an engine inside is nobody else\'s business.', 'من بره مش شايف غير `drive()`. وإن فيه موتور جوه ده مش شغل حد.'),
    },
    {
      id: 'stack',
      kind: 'predict',
      title: t('Too much inherited', 'ورثت زيادة عن اللزوم'),
      body: t('A stack may only be changed at the top. Somebody derives it from a list "to save work". What does this print?', 'الـ stack المفروض يتغير من فوق بس. حد ورّثها من list "عشان يوفّر شغل". ده هيطبع إيه؟'),
      code: program(cpp`struct List {
  std::vector<int> items;
  void add(int x) { items.push_back(x); }
  void clear() { items.clear(); }
};
struct Stack : List {
  int top() const { return items.back(); }
};`, cpp`Stack s;
s.add(1);
s.add(2);
s.items[1] = 77;
std::cout << s.top();`, 'vector'),
      options: [
        { screen: '2', why: t('Nobody protected it: `items` came along openly.', 'محدش حماها: `items` جت معاها على المكشوف.') },
        { screen: '77', why: t('With the inheritance came everything that a stack should **not** be able to do. As a private member this line would not compile.', 'مع الوراثة جه كل اللي الـ stack **مش** المفروض تعرف تعمله. لو كانت عضو private السطر ده ماكانش هيـ compile.') },
        { screen: '1', why: t('`back()` is the last one.', '`back()` هو الأخير.') },
      ],
      answer: 1,
    },
    {
      id: 'fix-stack',
      kind: 'code',
      mode: 'fix',
      title: t('Have a list instead of being one', 'خليها عندها list مش هي list'),
      body: t('Rebuild `Stack`: the vector becomes a **private member**, and only `push`, `pop`, `top` and `isEmpty` are open. No more base class. Expected: `2 1 1`.', 'ابني `Stack` من تاني: الـ vector يبقى **عضو private**، والمفتوح بس `push` و`pop` و`top` و`isEmpty`. ومن غير base class. المتوقع: `2 1 1`.'),
      start: program(cpp`struct List {
  std::vector<int> items;
  void add(int x) { items.push_back(x); }
};
struct Stack : List {
  int top() const { return items.back(); }
};`, cpp`Stack s;
s.push(1);
s.push(2);
std::cout << s.top() << " ";
s.pop();
std::cout << s.top() << " ";
s.pop();
std::cout << s.isEmpty();`, 'vector'),
      solution: program(cpp`class Stack {
 public:
  void push(int x) { items.push_back(x); }
  void pop() { items.pop_back(); }
  int top() const { return items.back(); }
  bool isEmpty() const { return items.empty(); }

 private:
  std::vector<int> items;
};`, cpp`Stack s;
s.push(1);
s.push(2);
std::cout << s.top() << " ";
s.pop();
std::cout << s.top() << " ";
s.pop();
std::cout << s.isEmpty();`, 'vector'),
      hints: [t('`class Stack { public: … private: std::vector<int> items; };`', '`class Stack { public: … private: std::vector<int> items; };`'), t('Every function is one line that passes the work on to `items`.', 'كل دالة سطر واحد بيسلّم الشغل لـ `items`.')],
      check: { cases: [{ output: '2 1 1' }], uses: [{ code: 'private', say: t('Lock the vector away: `private:`.', 'اقفل على الـ vector: ‏`private:`.') }] },
      done: t('A few more lines, and in return only those four things are possible. The real `std::stack` is built the same way.', 'كام سطر زيادة، وفي المقابل بس الأربع حاجات دول هم الممكنين. و`std::stack` الحقيقية مبنية كده برضه.'),
    },
    {
      id: 'square',
      kind: 'watch',
      title: t('Is a square a rectangle?', 'المربع مستطيل؟'),
      body: t('In maths: yes. In code: watch what `widen` relies on.', 'في الرياضة: آه. في الكود: بص `widen` معتمدة على إيه.'),
      code: program(cpp`class Rect {
 public:
  virtual ~Rect() = default;
  virtual void setWidth(int w) { width = w; }
  virtual void setHeight(int h) { height = h; }
  int area() const { return width * height; }

 protected:
  int width = 1;
  int height = 1;
};
class Square : public Rect {
 public:
  void setWidth(int w) override { width = height = w; }
  void setHeight(int h) override { width = height = h; }
};

void widen(Rect& r) {
  r.setHeight(2);
  r.setWidth(10);
  std::cout << "expected 20, got " << r.area() << "\n";
}`, cpp`Rect r;
Square s;
widen(r);
widen(s);`),
      after: t('The square breaks what every user of `Rect` believes: width and height are independent. "Is a" has to be true for the **behaviour**, not for the picture. This is the Liskov substitution principle.', 'المربع كسر حاجة كل اللي بيستخدم `Rect` مصدّقها: العرض والطول مستقلين. "هو منها" لازم تبقى صح في **السلوك** مش في الشكل. وده اسمه Liskov substitution principle.'),
    },
    {
      id: 'decide',
      kind: 'anatomy',
      stacked: true,
      title: t('Which one?', 'أنهي واحدة؟'),
      body: t('Four situations. Decide before you open them.', '4 مواقف. قرّر قبل ما تفتحهم.'),
      parts: [
        { code: 'Order … Address', name: t('Has one', 'عنده واحد'), says: t('An order has a delivery address. Member.', 'الطلب ليه عنوان توصيل. يبقى عضو.') },
        { code: 'Button … Widget', name: t('Is one', 'هو منها'), says: t('A button can stand wherever a widget can, and it draws itself in its own way. Inheritance.', 'الزرار ينفع في أي مكان الـ widget ينفع فيه، وبيرسم نفسه بطريقته. يبقى وراثة.') },
        { code: 'Student … std::string', name: t('Has one', 'عنده واحد'), says: t('A student has a name. Never inherit from library classes such as `std::string`.', 'الطالب ليه اسم. وعمرك ما تورث من classes المكتبة زي `std::string`.') },
        { code: 'FileLog, ScreenLog … Log', name: t('Each is one', 'كل واحد منهم هو منها'), says: t('One contract, two ways to fulfil it. An abstract class `Log`.', 'عقد واحد وطريقتين لتنفيذه. يبقى abstract class اسمها `Log`.') },
      ],
    },
    {
      id: 'explode',
      kind: 'idea',
      title: t('The best of both', 'الأحسن في الاتنين'),
      body: p(
        [
          'Heroes with a sword, with a bow, on foot, on a horse. With inheritance: `SwordHero`, `BowHero`, `SwordHorseHero`, `BowHorseHero`… Every new idea **doubles** the number of classes.',
          'Better: one `Hero` that **has** a weapon, and `Weapon` is an abstract class. Then he can even swap it in the middle of a fight. Remember it as: **prefer composition, use inheritance for contracts.**',
        ],
        [
          'أبطال بسيف، وبقوس، وماشيين، وراكبين حصان. مع الوراثة: `SwordHero` و`BowHero` و`SwordHorseHero` و`BowHorseHero`… كل فكرة جديدة **بتضاعف** عدد الـ classes.',
          'الأحسن: `Hero` واحد **عنده** سلاح، و`Weapon` ‏abstract class. وكده يقدر يغيّره في نص المعركة كمان. افتكرها كده: **فضّل الـ composition، واستخدم الوراثة للعقود.**',
        ],
      ),
    },
    {
      id: 'hero',
      kind: 'code',
      mode: 'write',
      title: t('Change the weapon', 'غيّر السلاح'),
      body: t('Finish `Hero`. He owns a weapon (`std::unique_ptr<Weapon>`), `take(weapon)` replaces it, and `attack()` returns its damage, or 1 without a weapon. Expected: `1 10 6`.', 'كمّل `Hero`. مالك سلاح (`std::unique_ptr<Weapon>`)، و`take(weapon)` بتبدّله، و`attack()` بترجّع الضرر بتاعه، أو 1 من غير سلاح. المتوقع: `1 10 6`.'),
      start: program(cpp`struct Weapon {
  virtual ~Weapon() = default;
  virtual int damage() const = 0;
};
struct Sword : Weapon {
  int damage() const override { return 10; }
};
struct Bow : Weapon {
  int damage() const override { return 6; }
};

class Hero {

};`, cpp`Hero h;
std::cout << h.attack() << " ";
h.take(std::make_unique<Sword>());
std::cout << h.attack() << " ";
h.take(std::make_unique<Bow>());
std::cout << h.attack();`, 'memory', 'utility'),
      solution: program(cpp`struct Weapon {
  virtual ~Weapon() = default;
  virtual int damage() const = 0;
};
struct Sword : Weapon {
  int damage() const override { return 10; }
};
struct Bow : Weapon {
  int damage() const override { return 6; }
};

class Hero {
 public:
  void take(std::unique_ptr<Weapon> w) {
    weapon = std::move(w);
  }
  int attack() const {
    return weapon ? weapon->damage() : 1;
  }

 private:
  std::unique_ptr<Weapon> weapon;
};`, cpp`Hero h;
std::cout << h.attack() << " ";
h.take(std::make_unique<Sword>());
std::cout << h.attack() << " ";
h.take(std::make_unique<Bow>());
std::cout << h.attack();`, 'memory', 'utility'),
      hints: [t('`take` gets the owner by value and moves it into the member: `weapon = std::move(w);`', '`take` بتاخد المالك بالقيمة وتنقله للعضو: `weapon = std::move(w);`'), t('`return weapon ? weapon->damage() : 1;`', '`return weapon ? weapon->damage() : 1;`')],
      check: { cases: [{ output: '1 10 6' }], calls: [{ code: 'Hero a; a.take(std::make_unique<Bow>()); a.take(nullptr); std::cout << a.attack(); Hero b; b.take(std::make_unique<Sword>()); std::cout << b.attack();', prints: '110' }] },
      done: t('The old weapon is deleted by itself when a new one comes in. Chapters 8, 9 and 10 in ten lines.', 'السلاح القديم بيتمسح لوحده لما ييجي الجديد. فصول 8 و9 و10 في عشر سطور.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('"Is a" means inherit, "has a" means member.', '"هو منها" يعني وراثة، و"عنده" يعني عضو.'),
        t('Inheritance brings along everything, wanted or not.', 'الوراثة بتجيب معاها كل حاجة، عايزها أو لأ.'),
        t('A derived class has to keep the promises of its base.', 'الـ derived class لازم تحافظ على وعود الـ base.'),
        t('Prefer composition, inherit contracts.', 'فضّل الـ composition، وورّث العقود.'),
      ],
      next: t('Next: a canvas full of shapes.', 'اللي جاي: لوحة مليانة أشكال.'),
    },
  ],
};
