import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const LAMP = cpp`struct Lamp {
  bool isOn = false;
  int brightness = 5;

  void press() {
    isOn = !isOn;
  }
  void show() {
    std::cout << (isOn ? "on " : "off ") << brightness << "\n";
  }
};`;

export const memberFunctions: Lesson = {
  id: 'c8-methods',
  title: t('Things that can do something', 'حاجات بتعرف تعمل حاجة'),
  shortTitle: 'Member functions',
  goal: t('Put the functions next to the data they work on.', 'حط الدوال جنب البيانات اللي بتشتغل عليها.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A lamp has a switch', 'اللمبة عليها زرار'),
      body: p(
        [
          'You have been calling functions with a dot for a long time: `text.size()`, `numbers.push_back(5)`. The function belongs to the thing it works on.',
          'Your own types can do that too. A function written **inside** the struct is a **member function**, also called a **method**. It is the button on the lamp: you press it on one particular lamp, and only that one lights up.',
        ],
        [
          'إنت بقالك كتير بتنادي دوال بنقطة: `text.size()` و`numbers.push_back(5)`. الدالة بتاعة الحاجة اللي بتشتغل عليها.',
          'والأنواع بتاعتك تقدر تعمل كده برضه. الدالة اللي بتتكتب **جوه** الـ struct اسمها **member function**، أو **method**. دي زي زرار اللمبة: بتدوس على لمبة بعينها، وهي بس اللي بتنوّر.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Press one of two lamps', 'دوس على واحدة من لمبتين'),
      body: t('Inside `press` there is no parameter, yet it knows `isOn`. Which `isOn`? The one of the lamp **before the dot**.', 'جوه `press` مفيش parameter، ومع ذلك عارفة `isOn`. أنهي `isOn`؟ بتاعة اللمبة اللي **قبل النقطة**.'),
      code: program(LAMP, cpp`Lamp desk;
Lamp hall;
desk.press();
desk.show();
hall.show();`),
      after: t('One function, written once, and every lamp uses it on its own values.', 'دالة واحدة اتكتبت مرة واحدة، وكل لمبة بتستخدمها على قيمها هي.'),
    },
    {
      id: 'outside',
      kind: 'predict',
      title: t('Who is being asked?', 'بتكلّم مين؟'),
      body: t('What does this print?', 'ده هيطبع إيه؟'),
      code: program(cpp`struct Counter {
  int value = 0;
  void add(int n) {
    value += n;
  }
};`, cpp`Counter a;
Counter b = a;
a.add(5);
b.add(2);
a.add(b.value);
std::cout << a.value << " " << b.value;`),
      options: [
        { screen: '7 2', why: t('`a` gets 5, `b` gets 2, then `a` gets the 2 from `b` on top.', '`a` خدت 5، و`b` خدت 2، وبعدها `a` خدت الـ 2 بتوع `b` فوقهم.') },
        { screen: '7 7', why: t('`b` was a copy made at the start. They do not share a value.', '`b` كانت نسخة اتعملت في الأول. مش بيشاركوا بعض في القيمة.') },
        { screen: '5 2', why: t('The last call counts too: `a.add(b.value)`.', 'آخر نداء محسوب برضه: `a.add(b.value)`.') },
      ],
      answer: 0,
    },
    {
      id: 'move-in',
      kind: 'code',
      mode: 'fix',
      title: t('Move the function in', 'دخّل الدالة جوه'),
      body: t('`area` stands outside and takes the box as a parameter. Make it a member, so that `room.area()` works. It prints `12`.', '`area` واقفة بره وبتاخد الصندوق parameter. خليها member بحيث `room.area()` تشتغل. الناتج `12`.'),
      start: program(cpp`struct Room {
  int width = 0;
  int length = 0;
};

int area(const Room& r) {
  return r.width * r.length;
}`, cpp`Room room{3, 4};
std::cout << room.area();`),
      solution: program(cpp`struct Room {
  int width = 0;
  int length = 0;

  int area() {
    return width * length;
  }
};`, cpp`Room room{3, 4};
std::cout << room.area();`),
      hints: [t('Move it between the braces of `Room`, below the members.', 'انقلها بين أقواس `Room` تحت الأعضاء.'), t('No parameter any more. Write `width`, not `r.width`.', 'مفيش parameter تاني. اكتب `width` مش `r.width`.')],
      check: { cases: [{ output: '12' }], calls: [{ code: 'Room a{5, 5}; a.width = 2; std::cout << a.area();', prints: '10' }] },
      done: t('Shorter inside, shorter outside. And whoever types `room.` in an editor now sees `area` in the list.', 'أقصر من جوه وأقصر من بره. واللي يكتب `room.` في الـ editor هيشوف `area` في القايمة.'),
    },
    {
      id: 'battery',
      kind: 'code',
      mode: 'write',
      title: t('A phone battery', 'بطارية موبايل'),
      body: t('Finish `Battery`. `use(n)` takes away `n` percent, `charge(n)` adds `n`. It never goes below 0 or above 100. `isLow()` says whether less than 20 is left.\n\nExpected: `15 1`, then `100 0`.', 'كمّل `Battery`. `use(n)` بتشيل `n` في المية، و`charge(n)` بتزوّد `n`. عمرها ما تنزل عن 0 ولا تعدي 100. و`isLow()` بتقول لو الباقي أقل من 20.\n\nالناتج: `15 1` وبعدها `100 0`.'),
      start: program(cpp`struct Battery {
  int percent = 100;

  // use, charge and isLow
};`, cpp`Battery b;
b.use(85);
std::cout << b.percent << " " << b.isLow() << "\n";
b.charge(500);
std::cout << b.percent << " " << b.isLow() << "\n";`),
      solution: program(cpp`struct Battery {
  int percent = 100;

  void use(int n) {
    percent -= n;
    if (percent < 0) percent = 0;
  }
  void charge(int n) {
    percent += n;
    if (percent > 100) percent = 100;
  }
  bool isLow() {
    return percent < 20;
  }
};`, cpp`Battery b;
b.use(85);
std::cout << b.percent << " " << b.isLow() << "\n";
b.charge(500);
std::cout << b.percent << " " << b.isLow() << "\n";`),
      hints: [t('`void use(int n)` changes `percent` directly.', '`void use(int n)` بتغيّر `percent` على طول.'), t('`bool isLow() { return percent < 20; }`', '`bool isLow() { return percent < 20; }`')],
      check: { cases: [{ output: '15 1\n100 0' }], calls: [{ code: 'Battery b; b.use(80); std::cout << b.isLow(); b.use(1); std::cout << b.isLow(); b.use(500); std::cout << b.percent; b.charge(30); std::cout << b.percent;', prints: '01030' }] },
      done: t('The rule "0 to 100" lives in one place now, right next to the number it protects.', 'قاعدة "من 0 لـ 100" بقت ساكنة في مكان واحد، جنب الرقم اللي بتحميه.'),
    },
    {
      id: 'call-each-other',
      kind: 'watch',
      title: t('They may call each other', 'ينفع ينادوا بعض'),
      body: t('`celebrate` calls `levelUp` without a dot: "on the same object". And `levelUp` stands **below** it. Inside a struct the order of the functions does not matter.', '`celebrate` بتنادي `levelUp` من غير نقطة: يعني "على نفس الـ object". و`levelUp` مكتوبة **تحتها**. جوه الـ struct ترتيب الدوال مش فارق.'),
      code: program(cpp`struct Hero {
  int level = 1;

  void celebrate() {
    levelUp();
    levelUp();
    std::cout << "Level " << level << "!\n";
  }
  void levelUp() {
    level++;
  }
};`, cpp`Hero h;
h.celebrate();`),
      after: t('The compiler first reads the whole struct, then the insides of its functions.', 'الـ compiler بيقرا الـ struct كلها الأول، وبعدين يدخل جوه الدوال.'),
    },
    {
      id: 'colons',
      kind: 'idea',
      title: t('Inside or below', 'جوه ولا تحت'),
      body: p(
        [
          'Long functions make the struct hard to read. So you may leave only the promise inside, and write the body below with `Lamp::` in front. You know `::` from namespaces: "the `press` that belongs to `Lamp`".',
          'That is also how it gets split into a header and a `.cpp` file. We do that at the end of the chapter.',
        ],
        [
          'الدوال الطويلة بتخلي الـ struct صعبة القراية. فممكن تسيب جواها الوعد بس، وتكتب الجسم تحت وقبله `Lamp::`. إنت عارف `::` من الـ namespaces: "الـ `press` بتاعة `Lamp`".',
          'وهي دي برضه الطريقة اللي بيتقسم بيها على header وملف `.cpp`. هنعملها في آخر الفصل.',
        ],
      ),
      code: program(cpp`struct Lamp {
  bool isOn = false;
  void press();
};

void Lamp::press() {
  isOn = !isOn;
}`, cpp`Lamp desk;
desk.press();
std::cout << desk.isOn;`),
    },
    {
      id: 'missing',
      kind: 'code',
      mode: 'fix',
      title: t('Whose function is this?', 'الدالة دي بتاعة مين؟'),
      body: t('The body stands below, but the compiler says it does not know `total`. What is missing in front of `add`? It prints `8`.', 'الجسم مكتوب تحت، بس الـ compiler بيقول مايعرفش `total`. إيه اللي ناقص قبل `add`؟ الناتج `8`.'),
      start: program(cpp`struct Cart {
  int total = 0;
  void add(int price);
};

void add(int price) {
  total += price;
}`, cpp`Cart c;
c.add(5);
c.add(3);
std::cout << c.total;`),
      solution: program(cpp`struct Cart {
  int total = 0;
  void add(int price);
};

void Cart::add(int price) {
  total += price;
}`, cpp`Cart c;
c.add(5);
c.add(3);
std::cout << c.total;`),
      hints: [t('Without a prefix it is an ordinary free function, and a free function has no `total`.', 'من غير حاجة قبلها هي دالة عادية سايبة، والدالة السايبة معندهاش `total`.'), t('`void Cart::add(int price)`', '`void Cart::add(int price)`')],
      check: { cases: [{ output: '8' }] },
      done: t('If you forget it in a real project, you often get the famous "undefined reference to Cart::add" from the linker instead.', 'لو نسيتها في مشروع حقيقي غالبًا هتقابل الجملة المشهورة "undefined reference to Cart::add" من الـ linker.'),
    },
    {
      id: 'stack',
      kind: 'code',
      mode: 'write',
      title: t('A playlist', 'قايمة أغاني'),
      body: t('A member may be a vector, and your methods may use all of its functions. Write `add(song)`, `count()` and `next()`. `next` returns the current song and moves on. After the last one it starts again from the first.\n\nExpected: `2 A B A`.', 'العضو ممكن يبقى vector، والـ methods بتاعتك تستخدم كل دواله. اكتب `add(song)` و`count()` و`next()`. الـ `next` بترجّع الأغنية الحالية وتتحرك للي بعدها. وبعد الأخيرة ترجع للأولى.\n\nالناتج: `2 A B A`.'),
      start: program(cpp`struct Playlist {
  std::vector<std::string> songs;
  int at = 0;

  // add, count and next
};`, cpp`Playlist p;
p.add("A");
p.add("B");
std::cout << p.count();
for (int i = 0; i < 3; i++) {
  std::cout << " " << p.next();
}`, 'string', 'vector'),
      solution: program(cpp`struct Playlist {
  std::vector<std::string> songs;
  int at = 0;

  void add(const std::string& song) {
    songs.push_back(song);
  }
  int count() {
    return static_cast<int>(songs.size());
  }
  std::string next() {
    std::string song = songs[at];
    at = (at + 1) % count();
    return song;
  }
};`, cpp`Playlist p;
p.add("A");
p.add("B");
std::cout << p.count();
for (int i = 0; i < 3; i++) {
  std::cout << " " << p.next();
}`, 'string', 'vector'),
      hints: [t('In `next`: keep the song first, then move `at`, then return what you kept.', 'في `next`: احفظ الأغنية الأول، وبعدها حرّك `at`، وبعدها رجّع اللي حفظته.'), t('`at = (at + 1) % count();` wraps around.', '`at = (at + 1) % count();` بتلف وترجع للأول.')],
      check: { cases: [{ output: '2 A B A' }], calls: [{ code: 'Playlist q; q.add("x"); std::cout << q.next() << q.next(); q.add("y"); std::cout << q.next() << q.next() << q.next() << q.count();', prints: 'xxxyx2' }] },
      done: t('From outside nobody sees `at` or `%`. They just say `next()`. That is the real gain.', 'من بره محدش شايف `at` ولا `%`. بيقولوا `next()` وخلاص. وده المكسب الحقيقي.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('A function inside a struct works on the object before the dot.', 'الدالة اللي جوه الـ struct بتشتغل على الـ object اللي قبل النقطة.'),
        t('It uses the members by their plain names.', 'بتستخدم الأعضاء بأساميهم على طول.'),
        t('The body may stand below, as `Type::function`.', 'الجسم ممكن يتكتب تحت، بالشكل `Type::function`.'),
        t('Rules about the data live next to the data.', 'القواعد بتاعة البيانات بتسكن جنب البيانات.'),
      ],
      next: t('Next: nobody may break those rules from outside.', 'اللي جاي: محدش يقدر يكسر القواعد دي من بره.'),
    },
  ],
};
