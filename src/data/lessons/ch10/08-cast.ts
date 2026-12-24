import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const ENEMY = cpp`struct Enemy {
  virtual ~Enemy() = default;
  virtual void attack() const { std::cout << "hits "; }
};
struct Wizard : Enemy {
  int mana = 3;
  void attack() const override { std::cout << "zaps "; }
  void drink() { mana += 5; }
};
struct Troll : Enemy {};`;

export const dynamicCast: Lesson = {
  id: 'c10-cast',
  title: t('Who are you really?', 'إنت مين بجد؟'),
  shortTitle: 'dynamic_cast',
  goal: t('Ask an object for its real type, and know when you should not.', 'اسأل الـ object عن نوعه الحقيقي، واعرف إمتى مايصحش تسأل.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Up is easy, down is a question', 'لفوق سهلة، ولتحت سؤال'),
      body: p(
        [
          'From `Wizard*` to `Enemy*` always works: every wizard is an enemy. The other way round is a guess. This enemy **might** be a wizard. Or a troll.',
          '`dynamic_cast<Wizard*>(enemy)` asks while the program is running. You get the address if it is true, and `nullptr` if it is not. It needs at least one virtual function in the base, since it looks into the same table.',
        ],
        [
          'من `Wizard*` لـ `Enemy*` شغالة دايمًا: كل ساحر عدو. أما العكس فتخمين. العدو ده **ممكن** يبقى ساحر. أو troll.',
          '`dynamic_cast<Wizard*>(enemy)` بتسأل والبرنامج شغال. بترجعلك العنوان لو صح، و`nullptr` لو لأ. ومحتاجة على الأقل virtual function واحدة في الـ base، لأنها بتبص في نفس الجدول.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Ask each of them', 'اسأل كل واحد'),
      body: t('Only wizards drink. The `if` with a variable does everything in one line.', 'السحرة بس اللي بيشربوا. والـ `if` اللي فيها متغير بتعمل كل ده في سطر.'),
      code: program(ENEMY, cpp`Wizard w;
Troll t;
Enemy* all[2] = {&w, &t};
for (Enemy* e : all) {
  e->attack();
  if (auto* wizard = dynamic_cast<Wizard*>(e)) {
    wizard->drink();
    std::cout << "mana " << wizard->mana;
  } else {
    std::cout << "no wizard";
  }
  std::cout << "\n";
}`),
      after: t('`attack()` needed no question at all. `drink()` exists only in `Wizard`, so there we had to ask.', '`attack()` مااحتاجتش أي سؤال. أما `drink()` فموجودة في `Wizard` بس، فكان لازم نسأل.'),
    },
    {
      id: 'casts',
      kind: 'anatomy',
      stacked: true,
      title: t('The family of casts', 'عيلة الـ casts'),
      body: t('You know the first one already.', 'أول واحد إنت عارفه أصلًا.'),
      parts: [
        { code: 'static_cast<int>(3.7)', name: t('The normal one', 'العادي'), says: t('Checked when compiling. Downwards in a hierarchy it simply **believes** you, and if you are wrong, it is undefined behaviour.', 'بيتراجع وقت الـ compile. ولو نازل لتحت في الوراثة فهو **بيصدّقك** وخلاص، ولو غلطت يبقى undefined behaviour.') },
        { code: 'dynamic_cast<Wizard*>(e)', name: t('The one that asks', 'اللي بيسأل'), says: t('Checked while running. With a reference (`Wizard&`) there is no `nullptr`, so it throws `std::bad_cast` instead.', 'بيتراجع وقت التشغيل. ومع reference (`Wizard&`) مفيش `nullptr`، فبيرمي `std::bad_cast`.') },
        { code: 'const_cast<int&>(x)', name: t('Takes const away', 'بيشيل const'), says: t('Almost always a sign that something was designed wrong.', 'تقريبًا دايمًا علامة إن فيه حاجة متصممة غلط.') },
        { code: 'reinterpret_cast<…>(…)', name: t('The dangerous one', 'الخطير'), says: t('"These bytes are something completely different." For hardware and file formats, not for you today.', '"الـ bytes دي حاجة تانية خالص." للأجهزة وصيغ الملفات، مش ليك النهاردة.') },
        { code: '(int)3.7', name: t('The old one from C', 'القديم من C'), says: t('Tries several of these until one works. You cannot see which. Avoid it.', 'بيجرب كذا واحد من دول لحد ما واحد ينفع. ومش هتعرف أنهي. ابعد عنه.') },
      ],
    },
    {
      id: 'result',
      kind: 'predict',
      title: t('What comes back?', 'هيرجع إيه؟'),
      body: t('`Archmage` is derived from `Wizard`.', '`Archmage` وارثة من `Wizard`.'),
      code: program(`${ENEMY}\nstruct Archmage : Wizard {};`, cpp`Archmage a;
Troll t;
Enemy* x = &a;
Enemy* y = &t;
std::cout << (dynamic_cast<Wizard*>(x) != nullptr);
std::cout << (dynamic_cast<Wizard*>(y) != nullptr);
std::cout << (dynamic_cast<Troll*>(x) != nullptr);`),
      options: [
        { screen: '000', why: t('An archmage is a wizard too, so the first question gets a yes.', 'الـ archmage ساحر برضه، فأول سؤال إجابته آه.') },
        { screen: '100', why: t('The question is "is it a wizard, **or something derived from it**?". The troll is not, and the archmage is no troll.', 'السؤال هو "ده ساحر، **أو حاجة وارثة منه**؟". الـ troll لأ، والـ archmage مش troll.') },
        { screen: '101', why: t('An archmage has nothing to do with `Troll`.', 'الـ archmage مالوش علاقة بـ `Troll`.') },
      ],
      answer: 1,
    },
    {
      id: 'smell',
      kind: 'idea',
      title: t('A chain of questions is a warning', 'سلسلة أسئلة يعني إنذار'),
      body: p(
        [
          'Somebody writes: is it a circle? Then this. Is it a square? Then that. Is it a… That is exactly the work `virtual` does for you. And with every new shape somebody has to find all those chains and extend them.',
          'Rule: first try a virtual function. `dynamic_cast` is right when something really belongs to **one** type only, and the base should not know about it.',
        ],
        [
          'حد كاتب: هو دايرة؟ يبقى كده. هو مربع؟ يبقى كده. هو… ده بالظبط الشغل اللي `virtual` بتعمله بدالك. ومع كل شكل جديد لازم حد يلاقي كل السلاسل دي ويزوّد فيها.',
          'القاعدة: جرّب virtual function الأول. و`dynamic_cast` صح لما الحاجة فعلًا تخص نوع **واحد** بس، والـ base مالهاش دعوة تعرف عنها.',
        ],
      ),
    },
    {
      id: 'replace',
      kind: 'code',
      mode: 'fix',
      title: t('Get rid of the chain', 'اخلص من السلسلة'),
      body: t('Somebody added `Triangle` and forgot `sides`. Replace the chain with a virtual function `sides()`, so that this cannot happen again. Expected: `4 0 3 `.', 'حد زوّد `Triangle` ونسي `sides`. بدّل السلسلة بـ virtual function اسمها `sides()` عشان ده مايحصلش تاني. المتوقع: `4 0 3 `.'),
      start: program(cpp`struct Shape { virtual ~Shape() = default; };
struct Square : Shape {};
struct Circle : Shape {};
struct Triangle : Shape {};

int sides(const Shape& s) {
  if (dynamic_cast<const Square*>(&s)) return 4;
  if (dynamic_cast<const Circle*>(&s)) return 0;
  return -1;
}`, cpp`Square a;
Circle b;
Triangle c;
const Shape* all[3] = {&a, &b, &c};
for (const Shape* s : all) std::cout << sides(*s) << " ";`),
      solution: program(cpp`struct Shape {
  virtual ~Shape() = default;
  virtual int sides() const = 0;
};
struct Square : Shape {
  int sides() const override { return 4; }
};
struct Circle : Shape {
  int sides() const override { return 0; }
};
struct Triangle : Shape {
  int sides() const override { return 3; }
};`, cpp`Square a;
Circle b;
Triangle c;
const Shape* all[3] = {&a, &b, &c};
for (const Shape* s : all) std::cout << s->sides() << " ";`),
      hints: [t('`virtual int sides() const = 0;` in `Shape`, and one `override` in each of the three.', '`virtual int sides() const = 0;` في `Shape`، و`override` في كل واحدة من التلاتة.'), t('In `main`: `s->sides()`', 'في `main`: ‏`s->sides()`')],
      check: { cases: [{ output: '4 0 3' }], uses: [{ code: 'override', say: t('Every shape should answer for itself, with `override`.', 'كل شكل يجاوب عن نفسه، بـ `override`.') }] },
      done: t('With `= 0` forgetting is impossible: a shape without `sides` cannot even be created.', 'مع `= 0` النسيان مستحيل: شكل من غير `sides` مش هيتعمل أصلًا.'),
    },
    {
      id: 'count',
      kind: 'code',
      mode: 'write',
      title: t('Only the wizards', 'السحرة بس'),
      body: t('Write `refill(all)`: every wizard drinks once, everybody else is left alone. Return how many wizards there were. Expected: `2 8`.', 'اكتب `refill(all)`: كل ساحر يشرب مرة، والباقي مالكش دعوة بيه. ورجّع كان فيه كام ساحر. المتوقع: `2 8`.'),
      start: program(`${ENEMY}\n${cpp`
int refill(const std::vector<Enemy*>& all) {
  return 0;
}`}`, cpp`Wizard a;
Troll b;
Wizard c;
int n = refill({&a, &b, &c});
std::cout << n << " " << c.mana;`, 'vector'),
      solution: program(`${ENEMY}\n${cpp`
int refill(const std::vector<Enemy*>& all) {
  int count = 0;
  for (Enemy* e : all) {
    if (auto* w = dynamic_cast<Wizard*>(e)) {
      w->drink();
      count++;
    }
  }
  return count;
}`}`, cpp`Wizard a;
Troll b;
Wizard c;
int n = refill({&a, &b, &c});
std::cout << n << " " << c.mana;`, 'vector'),
      hints: [t('`if (auto* w = dynamic_cast<Wizard*>(e))`', '`if (auto* w = dynamic_cast<Wizard*>(e))`'), t('Inside: `w->drink();` and count.', 'جواها: `w->drink();` وعدّ.')],
      check: { cases: [{ output: '2 8' }], calls: [{ code: 'Troll t; Wizard w; w.mana = 0; std::cout << refill({}) << refill({&t}) << refill({&w, &w}) << w.mana;', prints: '00210' }] },
      done: t('Here the question is fair: trolls have nothing to do with mana, and `Enemy` should not hear of it.', 'هنا السؤال في محله: الـ trolls مالهمش في الـ mana، و`Enemy` مالهاش دعوة بيها.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`dynamic_cast<D*>(b)` gives the address or `nullptr`.', '`dynamic_cast<D*>(b)` بتدي العنوان أو `nullptr`.'),
        t('It also says yes for everything derived from `D`.', 'وبتقول آه كمان لأي حاجة وارثة من `D`.'),
        t('A chain of casts wants to be a virtual function.', 'سلسلة casts نفسها تبقى virtual function.'),
        t('`static_cast` downwards believes you blindly.', '`static_cast` لتحت بيصدّقك وعينه مقفولة.'),
      ],
      next: t('Next: when you should not inherit at all.', 'اللي جاي: إمتى ماتورثش أصلًا.'),
    },
  ],
};
