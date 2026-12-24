import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const pair = (word: string) => cpp`struct Base {
  ${word}~Base() { std::cout << "base "; }
};
struct Game : Base {
  std::string save = "level 9";
  ~Game() { std::cout << "game "; }
};`;

export const virtualDestructors: Lesson = {
  id: 'c10-destructor',
  title: t('Who cleans up the top floor?', 'مين ينضّف الدور اللي فوق؟'),
  shortTitle: 'Virtual destructors',
  goal: t('Understand the one line every base class needs.', 'افهم السطر اللي كل base class محتاجاه.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Delete through the base', 'مسح عن طريق الـ base'),
      body: p(
        [
          'A `Base*` points at a `Game`. Now it is deleted. The compiler sees `Base*`, and the destructor is a function like any other: **without `virtual` the type of the pointer decides**.',
          'So only the ground floor is torn down. The `Game` part, with its strings, files and memory, stays behind. Officially this is even undefined behaviour: anything may happen.',
        ],
        [
          'عندك `Base*` بيشاور على `Game`. ودلوقتي اتمسح. الـ compiler شايف `Base*`، والـ destructor دالة زي أي دالة: **من غير `virtual` نوع الـ pointer هو اللي بيقرر**.',
          'فبيتهد الدور الأرضي بس. أما الجزء بتاع `Game`، بالـ strings والملفات والذاكرة، فبيفضل مكانه. ورسميًا ده undefined behaviour كمان: أي حاجة ممكن تحصل.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('With virtual: both floors', 'مع virtual: الدورين'),
      body: t('The owner knows only `Base`. Watch the two destructors at the end.', 'المالك يعرف `Base` بس. اتفرج على الـ 2 destructors في الآخر.'),
      code: program(pair('virtual '), cpp`{
  std::unique_ptr<Base> p = std::make_unique<Game>();
  std::cout << "play ";
}
std::cout << "done";`, 'memory', 'string'),
      after: t('First the top, then the bottom, as it should be. The table told it which destructor is the right one.', 'اللي فوق الأول وبعده اللي تحت، زي ما المفروض. والجدول هو اللي قال أنهي destructor الصح.'),
    },
    {
      id: 'fix',
      kind: 'code',
      mode: 'fix',
      title: t('The save is lost', 'الـ save ضاع'),
      body: t('The `Logger` should print `saved` when it ends. It is deleted through a `Device*`, and nothing is printed. Repair the base. Expected: `write saved`.', 'الـ `Logger` المفروض يطبع `saved` لما يخلص. بس هو بيتمسح عن طريق `Device*`، ومفيش حاجة بتتطبع. صلّح الـ base. المتوقع: `write saved`.'),
      start: program(cpp`struct Device {
  virtual void write() { std::cout << "nothing "; }
};
struct Logger : Device {
  void write() override { std::cout << "write "; }
  ~Logger() { std::cout << "saved"; }
};`, cpp`Device* d = new Logger;
d->write();
delete d;`),
      solution: program(cpp`struct Device {
  virtual void write() { std::cout << "nothing "; }
  virtual ~Device() = default;
};
struct Logger : Device {
  void write() override { std::cout << "write "; }
  ~Logger() { std::cout << "saved"; }
};`, cpp`Device* d = new Logger;
d->write();
delete d;`),
      hints: [t('The missing line belongs into `Device`.', 'السطر الناقص مكانه `Device`.'), t('`virtual ~Device() = default;`', '`virtual ~Device() = default;`')],
      check: { cases: [{ output: 'write saved' }] },
      done: t('`= default` is enough: the base itself has nothing to clean up. It only has to be `virtual`.', '`= default` كفاية: الـ base نفسها معندهاش حاجة تنضّفها. المهم بس تبقى `virtual`.'),
    },
    {
      id: 'rule',
      kind: 'idea',
      title: t('The rule', 'القاعدة'),
      body: p(
        [
          '**Does your class have a `virtual` function? Then write `virtual ~Name() = default;`.** Do it as a reflex. g++ reminds you with `-Wall` (well, with `-Wnon-virtual-dtor`).',
          'No virtual functions? Then leave it. `std::string` and `std::vector` have no virtual destructor, and that is a hint: they are not meant to be inherited from. Take them as members instead.',
        ],
        [
          '**الـ class بتاعتك فيها `virtual` function؟ يبقى اكتب `virtual ~Name() = default;`.** خليها رد فعل تلقائي. والـ g++ بيفكّرك لو شغّلت `-Wnon-virtual-dtor`.',
          'مفيش virtual functions؟ يبقى سيبه. ‏`std::string` و`std::vector` معندهمش virtual destructor، وده تلميح: مش معمولين عشان تورث منهم. خدهم أعضاء أحسن.',
        ],
      ),
    },
    {
      id: 'three',
      kind: 'predict',
      title: t('Only at the bottom', 'في الأساس بس'),
      body: t('Only `A` says `virtual`. Is that enough for three floors?', '`A` بس هي اللي كاتبة `virtual`. كفاية لـ 3 أدوار؟'),
      code: program(cpp`struct A { virtual ~A() { std::cout << "A"; } };
struct B : A { ~B() { std::cout << "B"; } };
struct C : B { ~C() { std::cout << "C"; } };`, cpp`std::unique_ptr<A> x = std::make_unique<C>();
std::unique_ptr<A> y = std::make_unique<B>();
x.reset();
std::cout << "|";`, 'memory'),
      options: [
        { screen: 'CBA|BA', why: t('Once virtual, always virtual. Every object starts at its real top floor and goes down to the ground.', 'virtual مرة يعني على طول. كل object بيبدأ من دوره الأخير الحقيقي وينزل للأرض.') },
        { screen: 'A|A', why: t('That would happen without `virtual`.', 'دي بتحصل من غير `virtual`.') },
        { screen: 'ABC|AB', why: t('Destructors run from the top down.', 'الـ destructors بتشتغل من فوق لتحت.') },
      ],
      answer: 0,
    },
    {
      id: 'shared',
      kind: 'idea',
      title: t('Two things to keep in mind', 'حاجتين تفتكرهم'),
      body: p(
        [
          '- **Rule of five:** a destructor you write yourself switches off the automatic move, even with `= default`. For a base class that is usually fine, because such objects are held by pointers and not moved around.\n- **Do not call virtual functions in constructors or destructors.** While `Base` is being built, there is no `Game` yet. So the call ends up in the version of `Base`.',
        ],
        [
          '- **قاعدة الخمسة:** أي destructor تكتبه بيقفل الـ move التلقائي، حتى لو `= default`. مع الـ base class ده عادي غالبًا، لأن الـ objects دي بتتمسك بـ pointers ومش بتتنقل.\n- **ماتناديش virtual functions من constructor ولا destructor.** والـ `Base` بتتبني لسه مفيش `Game` أصلًا. فالنداء بيروح لنسخة `Base`.',
        ],
      ),
      code: program(cpp`struct Base {
  Base() { hello(); }
  virtual ~Base() = default;
  virtual void hello() const { std::cout << "base "; }
};
struct Game : Base {
  void hello() const override { std::cout << "game "; }
};`, cpp`Game g;
g.hello();`),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Plugins that say goodbye', 'إضافات بتقول باي'),
      body: t('Write the abstract class `Plugin` with `run()`. `Sound` prints `beep` in `run` and `sound off` at its end. `Light` prints `flash` and `light off`. `main` holds them as `unique_ptr<Plugin>`.\n\nExpected: `beep flash light off sound off `.', 'اكتب الـ abstract class ‏`Plugin` فيها `run()`. ‏`Sound` بتطبع `beep` في `run` و`sound off` لما تخلص. و`Light` بتطبع `flash` و`light off`. و`main` ماسكاهم كـ `unique_ptr<Plugin>`.\n\nالمتوقع: `beep flash light off sound off `.'),
      start: program(cpp`// Write Plugin, Sound and Light here`, cpp`std::unique_ptr<Plugin> a = std::make_unique<Sound>();
std::unique_ptr<Plugin> b = std::make_unique<Light>();
a->run();
b->run();`, 'memory'),
      solution: program(cpp`struct Plugin {
  virtual ~Plugin() = default;
  virtual void run() = 0;
};
struct Sound : Plugin {
  ~Sound() { std::cout << "sound off "; }
  void run() override { std::cout << "beep "; }
};
struct Light : Plugin {
  ~Light() { std::cout << "light off "; }
  void run() override { std::cout << "flash "; }
};`, cpp`std::unique_ptr<Plugin> a = std::make_unique<Sound>();
std::unique_ptr<Plugin> b = std::make_unique<Light>();
a->run();
b->run();`, 'memory'),
      hints: [t('Two lines in `Plugin`: the virtual destructor and `virtual void run() = 0;`', 'سطرين في `Plugin`: الـ virtual destructor و`virtual void run() = 0;`'), t('Put a space after every word, for example `"beep "`.', 'حط مسافة بعد كل كلمة، زي `"beep "`.')],
      check: { cases: [{ output: 'beep flash light off sound off' }], calls: [{ code: 'Plugin* p = new Light; p->run(); delete p;', prints: 'flash light off' }] },
      done: t('`b` was created last, so it goes first.', '`b` اتعملت آخر واحدة، فبتمشي أول واحدة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Deleting through a base pointer needs a virtual destructor.', 'المسح عن طريق pointer للـ base محتاج virtual destructor.'),
        t('A virtual function in the class? Then `virtual ~Name() = default;`.', 'فيه virtual function؟ يبقى `virtual ~Name() = default;`.'),
        t('Once is enough, in the base.', 'مرة واحدة كفاية، في الـ base.'),
        t('No virtual calls in constructors.', 'ماتناديش virtual functions في الـ constructors.'),
      ],
      next: t('Next: the cat that lost everything that made her a cat.', 'اللي جاي: القطة اللي ضاع منها كل اللي مخليها قطة.'),
    },
  ],
};
