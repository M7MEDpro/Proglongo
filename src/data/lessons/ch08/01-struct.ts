import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const HERO = cpp`struct Hero {
  std::string name;
  int health = 100;
  int level = 1;
};`;

export const structs: Lesson = {
  id: 'c8-struct',
  title: t('Values that belong together', 'قيم ماشية مع بعض'),
  shortTitle: 'struct',
  goal: t('Build your own type out of smaller ones, and use it like any other type.', 'اعمل نوع بتاعك من أنواع أصغر، واستخدمه زي أي نوع تاني.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Three loose variables', '3 متغيرات سايبين'),
      body: p(
        [
          'A game has a hero with a name, health and a level. So far you would write three variables: `heroName`, `heroHealth`, `heroLevel`. Now add a second hero. And ten monsters. And a function that needs all three values of each of them.',
          'The values belong together, but the program does not know that. A `struct` tells it: **from today there is a new type called `Hero`, and every hero is made of these parts.**',
        ],
        [
          'عندك لعبة فيها بطل له اسم وصحة ومستوى. لحد دلوقتي هتكتب 3 متغيرات: `heroName` و`heroHealth` و`heroLevel`. طب زوّد بطل تاني. وعشر وحوش. ودالة محتاجة التلات قيم بتوع كل واحد فيهم.',
          'القيم دي ماشية مع بعض، بس البرنامج مايعرفش. الـ `struct` بتقوله: **من النهاردة فيه نوع جديد اسمه `Hero`، وأي بطل متكوّن من الحتت دي.**',
        ],
      ),
      code: program(HERO, cpp`// No hero exists yet.`, 'string'),
      after: t('This makes no hero yet. It is the drawing, not the house.', 'ده لسه ماعملش أي بطل. دي الرسمة، مش البيت.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('The drawing, line by line', 'الرسمة سطر سطر'),
      body: t('Open every piece. The last character is the one everybody forgets.', 'افتح كل حتة. وآخر حرف هو اللي كله بينساه.'),
      parts: [
        { code: 'struct Hero {', name: t('The name of the new type', 'اسم النوع الجديد'), says: t('Types you make usually start with a capital letter, so you can tell `Hero` (a type) from `hero` (a variable).', 'الأنواع اللي بتعملها بتبدأ بحرف كبير عادةً، عشان تفرّق `Hero` (نوع) من `hero` (متغير).') },
        { code: '  std::string name;', name: t('A member', 'عضو (member)'), says: t('Every hero gets a box of its own for this. A `std::string` starts empty by itself.', 'كل بطل بياخد صندوق خاص بيه للحتة دي. والـ `std::string` بتبدأ فاضية لوحدها.') },
        { code: '  int health = 100;', name: t('With a starting value', 'بقيمة بداية'), says: t('Every new hero starts with 100, unless you say otherwise. Without it an `int` would hold garbage.', 'أي بطل جديد بيبدأ بـ 100 إلا لو قلت حاجة تانية. من غيرها الـ `int` هيبقى فيه زبالة.') },
        { code: '};', name: t('Closed, with a semicolon', 'قفلة بـ semicolon'), says: t('Functions end with `}`. A struct ends with `};`. Forget it, and the compiler complains about the **next** line.', 'الدوال بتخلص بـ `}`. الـ struct بتخلص بـ `};`. لو نسيتها الـ compiler هيشتكي من السطر **اللي بعده**.') },
      ],
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Two heroes, one drawing', 'بطلين من رسمة واحدة'),
      body: t('Watch the memory: each hero is one box with three smaller boxes inside. The **dot** reaches into it: `nour.health` means "the health of nour".', 'بص على الذاكرة: كل بطل صندوق واحد جواه 3 صناديق أصغر. و**النقطة** بتدخلك جواه: `nour.health` يعني "صحة نور".'),
      code: program(HERO, cpp`Hero nour;
nour.name = "Nour";
nour.health -= 30;
Hero ali;
ali.name = "Ali";
ali.level = 5;
std::cout << nour.name << " " << nour.health << "\n";
std::cout << ali.name << " " << ali.health << "\n";`, 'string'),
      after: t('Hurting Nour did not touch Ali. Every object has its own copy of the members.', 'لما نور اتضرب علي ماحصلوش حاجة. كل object عنده نسخته من الأعضاء.'),
    },
    {
      id: 'braces',
      kind: 'idea',
      title: t('Fill it in one go', 'املاه مرة واحدة'),
      body: p(
        [
          'Curly braces fill the members **in the order they were written** in the struct. Members you leave out keep their starting value.',
          'With three numbers in a row nobody remembers which is which. Since C++20 you may name them with a dot. The order still has to match the struct.',
        ],
        [
          'الأقواس `{}` بتملا الأعضاء **بنفس ترتيب كتابتهم** في الـ struct. واللي تسيبه بيفضل على قيمة البداية.',
          'لما يبقوا 3 أرقام ورا بعض محدش بيفتكر مين فيهم مين. من أول ‎C++20‎ تقدر تكتب اسم كل واحد بنقطة قبله. بس الترتيب لازم يفضل زي الـ struct.',
        ],
      ),
      code: program(HERO, cpp`Hero a{"Nour", 80, 3};
Hero b{"Ali"};
Hero c{.name = "Mona", .level = 7};
std::cout << a.level << " " << b.health << " " << c.health << " " << c.level;`, 'string'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('Which number is which?', 'أنهي رقم بتاع مين؟'),
      body: t('The braces do not know what you meant. They only know the order.', 'الأقواس مش عارفة كان قصدك إيه. هي عارفة الترتيب وبس.'),
      code: program(cpp`struct Size {
  int width = 1;
  int height = 1;
};`, cpp`Size door{2};
door.height += door.width;
Size window = door;
window.width = 9;
std::cout << door.width << "x" << door.height;`),
      options: [
        { screen: '2x3', why: t('`{2}` fills only `width`. `height` starts at 1 and grows by 2. The window is a copy, so changing it leaves the door alone.', '`{2}` ملت `width` بس. و`height` بدأت بـ 1 وزادت 2. والـ window نسخة، فتغييرها مالوش دعوة بالـ door.') },
        { screen: '9x3', why: t('`window = door` copies every member. After that they are two separate things.', '`window = door` بتنسخ كل الأعضاء. وبعدها هما حاجتين منفصلين.') },
        { screen: '2x4', why: t('`{2}` does not fill both. The second member keeps its own starting value, 1.', '`{2}` مش بتملا الاتنين. العضو التاني فضل على قيمة البداية بتاعته: 1.') },
      ],
      answer: 0,
    },
    {
      id: 'semicolon',
      kind: 'code',
      mode: 'fix',
      title: t('The error is one line too late', 'الـ error متأخر سطر'),
      body: t('The compiler points at a line that looks fine. Look at what stands **before** it. It should print `Cairo 22`.', 'الـ compiler بيشاور على سطر شكله سليم. بص على اللي **قبله**. المفروض يطبع `Cairo 22`.'),
      start: program(cpp`struct City {
  std::string name;
  int people = 0;
}`, cpp`City c{"Cairo", 22};
std::cout << c.name << " " << c.people;`, 'string'),
      solution: program(cpp`struct City {
  std::string name;
  int people = 0;
};`, cpp`City c{"Cairo", 22};
std::cout << c.name << " " << c.people;`, 'string'),
      hints: [t('How does a struct end?', 'الـ struct بتخلص بإيه؟'), t('Put `;` right after the closing brace of `City`.', 'حط `;` بعد القوس اللي بيقفل `City` على طول.')],
      check: { cases: [{ output: 'Cairo 22' }] },
      done: t('Why does it exist? You may create variables right there: `struct City { … } a, b;`. The semicolon says "no, thanks".', 'هي موجودة ليه أصلًا؟ عشان تقدر تعمل متغيرات في نفس المكان: `struct City { … } a, b;`. والـ semicolon بتقول "لا، شكرًا".'),
    },
    {
      id: 'write',
      kind: 'code',
      mode: 'write',
      title: t('Your first own type', 'أول نوع من صنعك'),
      body: t('Write a struct `Book` with a `title` (text), `pages` (a whole number, starts at 0) and `isRead` (starts as `false`). The code in `main` is ready: it prints `Dune 412 0`, then `Notes 0 1`.', 'اكتب struct اسمها `Book` فيها `title` (نص) و`pages` (رقم صحيح بيبدأ من 0) و`isRead` (بتبدأ `false`). الكود في `main` جاهز: بيطبع `Dune 412 0` وبعدها `Notes 0 1`.'),
      start: program(cpp`// Write Book here`, cpp`Book a{"Dune", 412};
Book b;
b.title = "Notes";
b.isRead = true;
std::cout << a.title << " " << a.pages << " " << a.isRead << "\n";
std::cout << b.title << " " << b.pages << " " << b.isRead << "\n";`, 'string'),
      solution: program(cpp`struct Book {
  std::string title;
  int pages = 0;
  bool isRead = false;
};`, cpp`Book a{"Dune", 412};
Book b;
b.title = "Notes";
b.isRead = true;
std::cout << a.title << " " << a.pages << " " << a.isRead << "\n";
std::cout << b.title << " " << b.pages << " " << b.isRead << "\n";`, 'string'),
      hints: [t('`struct Book {`, then three members, then `};`', '`struct Book {` وبعدها 3 أعضاء وبعدها `};`'), t('The order matters: `{"Dune", 412}` needs `title` first and `pages` second.', 'الترتيب مهم: `{"Dune", 412}` محتاجة `title` الأول و`pages` التاني.')],
      check: { cases: [{ output: 'Dune 412 0\nNotes 0 1' }], calls: [{ code: 'Book x; std::cout << x.pages << x.isRead << x.title.size();', prints: '000' }] },
      done: t('`Book` now stands next to `int` and `std::string`. The language grew by one word, and you added it.', 'دلوقتي `Book` واقفة جنب `int` و`std::string`. اللغة زادت كلمة، وإنت اللي زوّدتها.'),
    },
    {
      id: 'inside',
      kind: 'watch',
      title: t('A struct inside a struct', 'struct جوه struct'),
      body: t('A member may be any type, including your own. Then you just use more dots: from the outside in.', 'العضو ممكن يبقى أي نوع، حتى الأنواع بتاعتك. وساعتها بتزود نقط وخلاص: من بره لجوه.'),
      code: program(cpp`struct Point {
  int x = 0;
  int y = 0;
};
struct Player {
  std::string name;
  Point at;
};`, cpp`Player p{"Nour", {3, 4}};
p.at.x += 10;
std::cout << p.name << " is at " << p.at.x << ", " << p.at.y;`, 'string'),
      after: t('`Point` has to stand above `Player`, because the compiler reads from top to bottom.', '`Point` لازم تبقى فوق `Player`، عشان الـ compiler بيقرا من فوق لتحت.'),
    },
    {
      id: 'arrow',
      kind: 'code',
      mode: 'write',
      title: t('Through a pointer: the arrow', 'عن طريق pointer: السهم'),
      body: t('With a pointer you first go to the object, then to the member: `(*target).health`. That is ugly, so there is an arrow for it: `target->health`.\n\nWrite `heal(target)`: add 20 health, but never above 100. Nothing happens for `nullptr`. It prints `70 100`.', 'لو معاك pointer بتروح للـ object الأول وبعدين للعضو: `(*target).health`. شكلها وحش، فعملوا لها سهم: `target->health`.\n\nاكتب `heal(target)`: زوّد 20 صحة بس عمرها ما تعدي 100. ولو `nullptr` مايحصلش حاجة. الناتج `70 100`.'),
      start: program(cpp`struct Hero {
  int health = 100;
};

void heal(Hero* target) {

}`, cpp`Hero a{50};
Hero b{95};
heal(&a);
heal(&b);
heal(nullptr);
std::cout << a.health << " " << b.health;`),
      solution: program(cpp`struct Hero {
  int health = 100;
};

void heal(Hero* target) {
  if (target == nullptr) return;
  target->health += 20;
  if (target->health > 100) target->health = 100;
}`, cpp`Hero a{50};
Hero b{95};
heal(&a);
heal(&b);
heal(nullptr);
std::cout << a.health << " " << b.health;`),
      hints: [t('First line: `if (target == nullptr) return;`', 'أول سطر: `if (target == nullptr) return;`'), t('`target->health += 20;`, then bring it back to 100 when it is more.', '`target->health += 20;` وبعدها رجّعها 100 لو زادت.')],
      check: { cases: [{ output: '70 100' }], calls: [{ code: 'Hero h{0}; heal(&h); heal(&h); std::cout << h.health; Hero g{81}; heal(&g); std::cout << " " << g.health;', prints: '40 100' }] },
      done: t('Dot for the object itself, arrow for its address. That is the whole rule.', 'النقطة للـ object نفسه، والسهم لعنوانه. هي دي القاعدة كلها.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`struct Name { members };` makes a new type. Mind the semicolon.', '`struct Name { members };` بتعمل نوع جديد. وخد بالك من الـ semicolon.'),
        t('Every object has its own members, and copying copies them all.', 'كل object عنده أعضاؤه، والنسخ بينسخهم كلهم.'),
        t('`{…}` fills them in order. Give each a starting value.', '`{…}` بتملاهم بالترتيب. وادّي كل واحد قيمة بداية.'),
        t('`object.member`, and `pointer->member`.', '`object.member` و`pointer->member`.'),
      ],
      next: t('Next: whole lists of them, and functions that work with them.', 'اللي جاي: قوايم كاملة منهم، ودوال بتشتغل عليهم.'),
    },
  ],
};
