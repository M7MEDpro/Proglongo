import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const LIGHT = cpp`enum class Light { Red, Yellow, Green };`;
const NEXT = cpp`Light next(Light now) {
  switch (now) {
    case Light::Red: return Light::Green;
    case Light::Green: return Light::Yellow;
    case Light::Yellow: return Light::Red;
  }
  return Light::Red;
}`;
const NAME = cpp`std::string name(Light light) {
  switch (light) {
    case Light::Red: return "red";
    case Light::Yellow: return "yellow";
    case Light::Green: return "green";
  }
  return "?";
}`;

export const enumClass: Lesson = {
  id: 'c6-enum',
  title: t('enum class: a type made of names', 'enum class: نوع معمول من أسماء'),
  shortTitle: 'enum class',
  goal: t('Replace mystery numbers with names the compiler can check.', 'بدّل الأرقام الغامضة بأسماء الـ compiler يعرف يراجعها.'),
  xp: 55,
  steps: [
    {
      id: 'mystery',
      kind: 'predict',
      title: t('What is a 3?', 'يعني إيه 3؟'),
      body: t('Somebody saved the traffic light as a number: 0 is red, 1 is yellow, 2 is green. Will C++ notice the problem?', 'حد سجّل إشارة المرور كرقم: 0 أحمر، و1 أصفر، و2 أخضر. ‏C++ هتلاحظ المشكلة؟'),
      code: program(cpp`void show(int light) {
  if (light == 0) {
    std::cout << "stop";
  } else {
    std::cout << "go";
  }
}`, cpp`show(3);`),
      options: [
        { screen: 'go', why: t('A light that does not exist, and the cars drive. An `int` can be anything, so nobody complains.', 'إشارة مش موجودة أصلًا، والعربيات بتمشي. الـ `int` ينفع يبقى أي حاجة، فمحدش هيشتكي.') },
        { label: t('It does not compile', 'مش هيتعمله compile'), why: t('Sadly 3 is a perfectly good `int`.', 'للأسف 3 رقم `int` سليم جدًا.') },
        { screen: 'stop', why: t('Only 0 says stop.', 'الـ 0 بس اللي بيقول stop.') },
      ],
      answer: 0,
    },
    {
      id: 'idea',
      kind: 'idea',
      title: t('Write the choices down', 'اكتب الاختيارات'),
      body: p(
        [
          'With `enum class` you invent a **new type**, and you list every value it may have.',
          'A `Light` can be `Light::Red`, `Light::Yellow` or `Light::Green`. Nothing else exists. Writing `Light x = 3;` does not even compile.',
          'Use it whenever the answer is **one of a few things**: a direction, a difficulty, the state of a game, a day of the week.',
        ],
        [
          'بـ `enum class` بتخترع **نوع جديد**، وبتكتب كل القيم اللي ينفع ياخدها.',
          'الـ `Light` ممكن تبقى `Light::Red` أو `Light::Yellow` أو `Light::Green`. مفيش غيرهم. ولو كتبت `Light x = 3;` مش هيتعملها compile أصلًا.',
          'استخدمه كل ما الإجابة تكون **واحدة من كام حاجة**: اتجاه، أو مستوى صعوبة، أو حالة لعبة، أو يوم في الأسبوع.',
        ],
      ),
      code: program(LIGHT, cpp`Light light = Light::Red;
if (light == Light::Red) {
  std::cout << "stop";
}`),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('How to write one', 'بتتكتب إزاي'),
      body: t('It stands above `main`, or in a header.', 'مكانها فوق `main`، أو في header.'),
      parts: [
        { code: 'enum class ', name: t('Two keywords', 'كلمتين'), says: t('Short for "enumeration": a counted list.', 'اختصار "enumeration"، يعني قايمة معدودة.') },
        { code: 'Light ', name: t('The name of your type', 'اسم النوع بتاعك'), says: t('Types you make yourself usually start with a capital letter.', 'الأنواع اللي إنت بتعملها غالبًا بتبدأ بحرف كبير.') },
        { code: '{ Red, Yellow, Green }', name: t('All the values', 'كل القيم'), says: t('Names without quotes, because they are not text. Separated by commas.', 'أسماء من غير quotes، لأنها مش نص. وبينهم فاصلة.') },
        { code: ';', name: t('Do not forget it', 'اوعى تنساها'), says: t('A type needs a `;` after the `}`. A function does not.', 'النوع محتاج `;` بعد الـ `}`. الدالة لأ.') },
      ],
    },
    {
      id: 'direction',
      kind: 'code',
      mode: 'write',
      title: t('Your first type', 'أول نوع ليك'),
      body: t('Write an `enum class` called `Direction` with `Up`, `Down`, `Left` and `Right`, in this order. The rest of the program is ready. The screen: `jump`.', 'اكتب `enum class` اسمه `Direction` فيه `Up` و`Down` و`Left` و`Right` بالترتيب ده. باقي البرنامج جاهز. الشاشة: `jump`.'),
      start: program(cpp`// Your type here`, cpp`Direction move = Direction::Up;
if (move == Direction::Up) {
  std::cout << "jump";
}
if (move == Direction::Down) {
  std::cout << "duck";
}`),
      solution: program(cpp`enum class Direction { Up, Down, Left, Right };`, cpp`Direction move = Direction::Up;
if (move == Direction::Up) {
  std::cout << "jump";
}
if (move == Direction::Down) {
  std::cout << "duck";
}`),
      hints: [t('`enum class Direction { Up, ... };`', '`enum class Direction { Up, ... };`')],
      check: { cases: [{ output: 'jump' }], calls: [{ code: 'Direction d = Direction::Left;\n  std::cout << (d == Direction::Right) << static_cast<int>(Direction::Right);', prints: '03' }] },
      done: t('You just taught C++ a new word.', 'إنت لسه معلّم C++ كلمة جديدة.'),
    },
    {
      id: 'last-name',
      kind: 'code',
      mode: 'fix',
      title: t('The last name again', 'اسم العيلة تاني'),
      body: t('Two mistakes, both about how values are written. Run it, read, fix. The screen: `slow down`.', 'غلطتين، والاتنين في طريقة كتابة القيم. شغّل واقرا وصلّح. الشاشة: `slow down`.'),
      start: program(LIGHT, cpp`Light light = Yellow;
if (light == 1) {
  std::cout << "slow down";
}`),
      solution: program(LIGHT, cpp`Light light = Light::Yellow;
if (light == Light::Yellow) {
  std::cout << "slow down";
}`),
      hints: [t('Always the full name: `Light::Yellow`.', 'دايمًا الاسم كامل: `Light::Yellow`.'), t('A `Light` is compared with a `Light`, not with a number.', 'الـ `Light` بتتقارن بـ `Light`، مش برقم.')],
      check: { cases: [{ output: 'slow down' }] },
      done: t('Because of the last name, `Light::Red` and `Wine::Red` can live in the same program.', 'وبسبب اسم العيلة، `Light::Red` و`Wine::Red` يعيشوا في نفس البرنامج عادي.'),
    },
    {
      id: 'switch',
      kind: 'code',
      mode: 'write',
      title: t('Best friends: enum and switch', 'أصحاب: enum وswitch'),
      body: t('Write `next(now)`. It returns the light that comes after: red → green → yellow → red.', 'اكتب `next(now)`. بترجّع الإشارة اللي بعدها: أحمر ← أخضر ← أصفر ← أحمر.'),
      start: program(`${LIGHT}\n\n// Write next here`, cpp`Light light = Light::Red;
light = next(light);
std::cout << (light == Light::Green);`),
      solution: program(`${LIGHT}\n\n${NEXT}`, cpp`Light light = Light::Red;
light = next(light);
std::cout << (light == Light::Green);`),
      hints: [
        t('It takes a `Light` and returns a `Light`: `Light next(Light now)`', 'بتاخد `Light` وبترجّع `Light`: ‏`Light next(Light now)`'),
        t('`case Light::Red: return Light::Green;`', '`case Light::Red: return Light::Green;`'),
      ],
      check: {
        cases: [{ output: '1' }],
        calls: [{ code: 'std::cout << (next(Light::Green) == Light::Yellow) << (next(Light::Yellow) == Light::Red) << (next(next(next(Light::Red))) == Light::Red);', prints: '111' }],
      },
      done: t('With `return` in every case there is no `break` to forget.', 'لما كل case فيها `return` مفيش `break` تنساها.'),
    },
    {
      id: 'print',
      kind: 'code',
      mode: 'fix',
      title: t('The screen does not know your type', 'الشاشة ماتعرفش النوع بتاعك'),
      body: t('`std::cout` can print numbers and text, but nobody told it what a `Light` looks like. Write `name(light)`, which returns the text `red`, `yellow` or `green`, and print that. The screen: `yellow`.', '`std::cout` بتعرف تطبع أرقام ونصوص، بس محدش قالها `Light` شكلها إيه. اكتب `name(light)` ترجّع النص `red` أو `yellow` أو `green`، واطبعه. الشاشة: `yellow`.'),
      start: program(`${LIGHT}`, cpp`Light light = Light::Yellow;
std::cout << light;`, 'string'),
      solution: program(`${LIGHT}\n\n${NAME}`, cpp`Light light = Light::Yellow;
std::cout << name(light);`, 'string'),
      hints: [t('A `switch` again, this time returning a `std::string`.', '`switch` تاني، بس المرة دي بترجّع `std::string`.'), t('In `main`: `std::cout << name(light);`', 'في `main`: `std::cout << name(light);`')],
      check: { cases: [{ output: 'yellow' }], calls: [{ code: 'std::cout << name(Light::Red) << " " << name(Light::Green);', prints: 'red green' }] },
      done: t('Almost every enum gets a small `name` function next to it.', 'تقريبًا كل enum بيبقى جنبه دالة `name` صغيرة.'),
    },
    {
      id: 'forgotten',
      kind: 'code',
      mode: 'fix',
      title: t('The compiler counts for you', 'الـ compiler بيعدّ بدالك'),
      body: t('A new level `Insane` was added, but the `switch` does not know it. Run it and look at the **warning**: the compiler sees which name is missing. `Insane` gives 100 points. The screen: `100`.', 'اتضاف مستوى جديد `Insane`، بس الـ `switch` ماتعرفوش. شغّلها وبص على **التحذير**: الـ compiler شايف أنهي اسم ناقص. و`Insane` بـ 100 نقطة. الشاشة: `100`.'),
      start: program(cpp`enum class Level { Easy, Hard, Insane };

int points(Level level) {
  switch (level) {
    case Level::Easy: return 10;
    case Level::Hard: return 50;
  }
  return 0;
}`, cpp`std::cout << points(Level::Insane);`),
      solution: program(cpp`enum class Level { Easy, Hard, Insane };

int points(Level level) {
  switch (level) {
    case Level::Easy: return 10;
    case Level::Hard: return 50;
    case Level::Insane: return 100;
  }
  return 0;
}`, cpp`std::cout << points(Level::Insane);`),
      hints: [t('One more `case`.', '`case` كمان واحدة.')],
      check: { cases: [{ output: '100' }], calls: [{ code: 'std::cout << points(Level::Easy) << " " << points(Level::Insane);', prints: '10 100' }] },
      done: t('This only works **without** `default`. With a `default`, the compiler thinks you covered everything and stays quiet.', 'ده بيشتغل بس **من غير** `default`. لو فيه `default` الـ compiler بيفتكر إنك غطيت كل حاجة ويسكت.'),
    },
    {
      id: 'numbers',
      kind: 'idea',
      title: t('Numbers underneath', 'تحت الغطا أرقام'),
      body: p(
        [
          'In memory each name is still a number: 0, 1, 2 and so on. You can choose them yourself: `enum class Coin { Half = 50, Pound = 100 };`',
          'It never turns into a number **by itself**. When you want that, say so: `static_cast<int>(coin)`. The other way round: `static_cast<Coin>(100)`. Be careful with that one, because nobody checks whether the number is in the list.',
          'There is also the old `enum` without `class`. Its names have no last name and silently turn into numbers. Read it when you meet it, write `enum class`.',
        ],
        [
          'في الذاكرة كل اسم لسه رقم: 0 و1 و2 وهكذا. وممكن تختارهم إنت: `enum class Coin { Half = 50, Pound = 100 };`',
          'وعمره ما بيتحول لرقم **لوحده**. لو عايز ده قوله: `static_cast<int>(coin)`. والعكس: `static_cast<Coin>(100)`. وخد بالك من دي، لأن محدش بيراجع إن الرقم في القايمة.',
          'وفيه كمان `enum` القديمة من غير `class`. أسماؤها من غير اسم عيلة وبتتحول لأرقام في السكوت. لو قابلتها اقراها، بس إنت اكتب `enum class`.',
        ],
      ),
      code: program(cpp`enum class Coin { Half = 50, Pound = 100 };`, cpp`Coin coin = Coin::Half;
std::cout << static_cast<int>(coin) * 3;`),
    },
    {
      id: 'state',
      kind: 'code',
      mode: 'write',
      title: t('A machine with states', 'مكنة ليها حالات'),
      body: t('A door is `Open`, `Closed` or `Locked`. Write `push(door)`:\n\n- a closed door opens\n- an open door closes\n- a locked door stays locked\n\nThis "one of a few states" idea runs elevators, games and vending machines.', 'الباب يا `Open` يا `Closed` يا `Locked`. اكتب `push(door)`:\n\n- الباب المقفول بيتفتح\n- الباب المفتوح بيتقفل\n- الباب المقفول بالمفتاح بيفضل زي ما هو\n\nفكرة "واحدة من كام حالة" دي مشغّلة الأسانسيرات والألعاب ومكن البيع.'),
      start: program(cpp`enum class Door { Open, Closed, Locked };

// Write push here`, cpp`Door door = Door::Closed;
door = push(door);
std::cout << (door == Door::Open);`),
      solution: program(cpp`enum class Door { Open, Closed, Locked };

Door push(Door door) {
  switch (door) {
    case Door::Open: return Door::Closed;
    case Door::Closed: return Door::Open;
    case Door::Locked: return Door::Locked;
  }
  return door;
}`, cpp`Door door = Door::Closed;
door = push(door);
std::cout << (door == Door::Open);`),
      hints: [t('`Door push(Door door)` with a `switch`, just like the light.', '`Door push(Door door)` وجواها `switch`، زي الإشارة بالظبط.')],
      check: { cases: [{ output: '1' }], calls: [{ code: 'std::cout << (push(Door::Open) == Door::Closed) << (push(Door::Locked) == Door::Locked) << (push(push(Door::Open)) == Door::Open);', prints: '111' }] },
      done: t('A **state machine**. With an enum there is no way to be open and locked at the same time.', 'دي **state machine**. ومع الـ enum مستحيل الباب يبقى مفتوح ومقفول بالمفتاح في نفس الوقت.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`enum class Light { Red, Green };` makes a new type. Mind the `;`.', '`enum class Light { Red, Green };` بتعمل نوع جديد. وخد بالك من الـ `;`.'),
        t('Always `Light::Red`, never just `Red` or `0`.', 'دايمًا `Light::Red`، مش `Red` لوحدها ولا `0`.'),
        t('`switch` without `default` warns about forgotten names.', '`switch` من غير `default` بتحذّرك من الأسماء اللي نسيتها.'),
        t('Print it through a function that returns text.', 'اطبعه عن طريق دالة بترجّع نص.'),
      ],
      next: t('Next: dice, cards and surprises.', 'اللي جاي: زهر وكوتشينة ومفاجآت.'),
    },
  ],
};
