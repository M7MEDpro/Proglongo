import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const GUEST = cpp`class Guest {
 public:
  explicit Guest(const std::string& n) : name{n} {
    std::cout << name << " comes in\n";
  }
  ~Guest() {
    std::cout << name << " leaves\n";
  }

 private:
  std::string name;
};`;

export const destructors: Lesson = {
  id: 'c9-destructor',
  title: t('The last thing an object does', 'آخر حاجة الـ object بيعملها'),
  shortTitle: 'Destructors & lifetime',
  goal: t('Write the function that runs when an object ends, and let it clean up for you.', 'اكتب الدالة اللي بتشتغل لما الـ object يخلص، وخليها تنضّف بدالك.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Lights off when you leave', 'اطفي النور وإنت خارج'),
      body: p(
        [
          'A good hotel room switches the light off by itself when the guest leaves. Nobody has to remember it.',
          'The constructor runs when an object is born. The **destructor** runs when it dies. Its name is the class with a `~` in front: `~Guest()`. No parameters, no return type, and **you never call it yourself**. C++ calls it, at a moment you can point at with your finger: the closing brace.',
        ],
        [
          'أوضة الفندق الحلوة بتطفي النور لوحدها لما النزيل يخرج. ومحدش محتاج يفتكر.',
          'الـ constructor بيشتغل لما الـ object يتولد. والـ **destructor** بيشتغل لما يموت. اسمه اسم الـ class وقبله `~`: ‏`~Guest()`. من غير parameters ولا نوع رجوع، و**عمرك ما بتناديه بنفسك**. ‎C++‎ هي اللي بتناديه، في لحظة تقدر تحط صباعك عليها: القوس اللي بيقفل.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Who leaves when?', 'مين بيمشي إمتى؟'),
      body: t('Watch the two closing braces. And look at the order at the end.', 'ركّز على القوسين اللي بيقفلوا. وبص على الترتيب في الآخر.'),
      code: program(GUEST, cpp`Guest a{"Nour"};
Guest b{"Ali"};
{
  Guest c{"Mona"};
  std::cout << "-- inner block\n";
}
std::cout << "-- end of main\n";`, 'string'),
      after: t('Last in, first out: Ali leaves before Nour. Like plates on a stack, because later objects may be using earlier ones.', 'آخر واحد دخل أول واحد يخرج: علي بيمشي قبل نور. زي الأطباق فوق بعض، لأن اللي اتعمل بعدين ممكن يكون بيستخدم اللي قبله.'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('A loop has a brace too', 'الـ loop ليها قوس برضه'),
      body: t('The object is created **inside** the loop.', 'الـ object بيتعمل **جوه** الـ loop.'),
      code: program(cpp`struct Ping {
  Ping() { std::cout << "("; }
  ~Ping() { std::cout << ")"; }
};`, cpp`for (int i = 0; i < 3; i++) {
  Ping p;
  std::cout << i;
}`),
      options: [
        { screen: '(0(1(2)))', why: t('That would mean all three are alive at once. But every round has its own opening and closing brace.', 'ده معناه إن التلاتة عايشين مع بعض. بس كل لفة ليها قوس بيفتح وقوس بيقفل.') },
        { screen: '(0)(1)(2)', why: t('Born in every round, and gone at the end of that same round.', 'بيتولد في كل لفة، ويمشي في آخر نفس اللفة.') },
        { screen: '(012)', why: t('For that, `Ping p;` would have to stand above the loop.', 'عشان كده تحصل كان لازم `Ping p;` تبقى فوق الـ loop.') },
      ],
      answer: 1,
    },
    {
      id: 'raii',
      kind: 'idea',
      title: t('The best idea in C++', 'أحسن فكرة في ‎C++‎'),
      body: p(
        [
          'Remember chapter 7: every `new` needs a `delete`, and an early `return` is enough to forget it. Now put the two together: **take it in the constructor, give it back in the destructor.** The destructor cannot be forgotten, so neither can the `delete`.',
          'This is called **RAII**: *Resource Acquisition Is Initialization*. An awful name for "whoever gets something also returns it, automatically". Memory, open files, locks, connections: all of them work this way in C++. `std::vector` and `std::string` have done it for you all along.',
        ],
        [
          'فاكر فصل 7: كل `new` محتاجة `delete`، و`return` بدري كفاية عشان تنساها. دلوقتي اجمع الاتنين: **خد في الـ constructor، ورجّع في الـ destructor.** والـ destructor مستحيل يتنسي، فالـ `delete` كمان مستحيل تتنسي.',
          'الفكرة دي اسمها **RAII**، يعني *Resource Acquisition Is Initialization*. اسم فظيع لحاجة بسيطة: "اللي بياخد حاجة بيرجّعها، ولوحده". الذاكرة، الملفات المفتوحة، الأقفال، الاتصالات: كلهم ماشيين كده في ‎C++‎. و`std::vector` و`std::string` بيعملوا ده بدالك من زمان.',
        ],
      ),
    },
    {
      id: 'buffer',
      kind: 'watch',
      title: t('A row that returns itself', 'صف بيرجّع نفسه'),
      body: t('`Row` rents memory when it is born. Follow the heap box until the closing brace.', '`Row` بيأجّر ذاكرة لما يتولد. تابع صندوق الـ heap لحد القوس اللي بيقفل.'),
      code: program(cpp`class Row {
 public:
  explicit Row(int size) : data{new int[size]{}} {}
  ~Row() {
    delete[] data;
  }
  int& at(int i) {
    return data[i];
  }

 private:
  int* data;
};

int work(int n) {
  Row r{3};
  r.at(0) = n;
  if (n > 5) return -1;
  return r.at(0) * 2;
}`, cpp`std::cout << work(4) << " " << work(9);`),
      after: t('Two ways out of `work`, not a single `delete` in it, and no leak on either of them.', 'طريقين للخروج من `work`، ومفيهاش ولا `delete`، ومفيش leak في أي طريق.'),
    },
    {
      id: 'leak',
      kind: 'code',
      mode: 'fix',
      title: t('The forgetful class', 'الـ class اللي بتنسى'),
      body: t('`Photo` rents memory and never returns it. The run shows a warning. Give the class what is missing: it should also print `freed`.\n\nExpected: `4 pixels`, then `freed`.', '`Photo` بتأجّر ذاكرة وعمرها ما بترجّعها. والتشغيل بيطلع warning. ادّي الـ class اللي ناقصها، وكمان تطبع `freed`.\n\nالمتوقع: `4 pixels` وبعدها `freed`.'),
      start: program(cpp`class Photo {
 public:
  explicit Photo(int n) : count{n}, pixels{new int[n]{}} {}
  void show() const {
    std::cout << count << " pixels\n";
  }

 private:
  int count;
  int* pixels;
};`, cpp`Photo p{4};
p.show();`),
      solution: program(cpp`class Photo {
 public:
  explicit Photo(int n) : count{n}, pixels{new int[n]{}} {}
  ~Photo() {
    delete[] pixels;
    std::cout << "freed\n";
  }
  void show() const {
    std::cout << count << " pixels\n";
  }

 private:
  int count;
  int* pixels;
};`, cpp`Photo p{4};
p.show();`),
      hints: [t('`~Photo() { … }` in the public part.', '`~Photo() { … }` في الجزء الـ public.'), t('It was `new int[n]`, so it is `delete[] pixels;`', 'كانت `new int[n]` يبقى `delete[] pixels;`')],
      check: { cases: [{ output: '4 pixels\nfreed' }], uses: [{ code: ['delete [ ] pixels', 'delete[] pixels'], say: t('Give the memory back: `delete[] pixels;`', 'رجّع الذاكرة: `delete[] pixels;`') }] },
      done: t('You wrote `delete[]` once. From now on every photo in the whole program is covered.', 'كتبت `delete[]` مرة واحدة. ومن هنا ورايح أي صورة في البرنامج كله متأمّنة.'),
    },
    {
      id: 'timer',
      kind: 'code',
      mode: 'write',
      title: t('Not only memory', 'مش الذاكرة بس'),
      body: t('Anything that must be undone fits. Write `Tag`: the constructor prints `<name>`, the destructor `</name>`. Then nesting blocks writes correct HTML by itself.\n\nExpected: `<b>hi<i>you</i></b>`.', 'أي حاجة لازم تتقفل بعد ما تتفتح تنفع. اكتب `Tag`: الـ constructor بيطبع `<name>` والـ destructor بيطبع `</name>`. وكده البلوكات اللي جوه بعض بتكتب HTML مظبوط لوحدها.\n\nالمتوقع: `<b>hi<i>you</i></b>`.'),
      start: program(cpp`class Tag {

};`, cpp`Tag bold{"b"};
std::cout << "hi";
{
  Tag italic{"i"};
  std::cout << "you";
}`, 'string'),
      solution: program(cpp`class Tag {
 public:
  explicit Tag(const std::string& n) : name{n} {
    std::cout << "<" << name << ">";
  }
  ~Tag() {
    std::cout << "</" << name << ">";
  }

 private:
  std::string name;
};`, cpp`Tag bold{"b"};
std::cout << "hi";
{
  Tag italic{"i"};
  std::cout << "you";
}`, 'string'),
      hints: [t('Keep the name in a private member, the destructor needs it later.', 'احفظ الاسم في عضو private، الـ destructor هيحتاجه بعدين.'), t('`~Tag() { std::cout << "</" << name << ">"; }`', '`~Tag() { std::cout << "</" << name << ">"; }`')],
      check: { cases: [{ output: '<b>hi<i>you</i></b>' }], calls: [{ code: 'Tag a{"p"}; Tag b{"u"}; std::cout << "x";', prints: '<p><u>x</u></p>' }] },
      done: t('Real programs use this trick to measure time, unlock doors for other threads and undo half-finished work.', 'البرامج الحقيقية بتستخدم الحيلة دي عشان تقيس وقت، وتفتح أقفال، وترجّع شغل ماكملش.'),
    },
    {
      id: 'heap',
      kind: 'predict',
      title: t('And on the heap?', 'وعلى الـ heap؟'),
      body: t('One guest is rented with `new`.', 'واحد من النزلاء اتعمل بـ `new`.'),
      code: program(cpp`struct Guest {
  char letter;
  ~Guest() { std::cout << letter; }
};`, cpp`Guest* a = new Guest{'A'};
Guest b{'B'};
{
  Guest c{'C'};
}
delete a;
std::cout << "-";`),
      options: [
        { screen: 'CA-B', why: t('`c` at its brace, `a` exactly at the `delete`, `b` at the end of `main`. On the heap you decide the moment.', '`c` عند القوس بتاعه، و`a` عند الـ `delete` بالظبط، و`b` في آخر `main`. على الـ heap إنت اللي بتحدد اللحظة.') },
        { screen: 'C-BA', why: t('`delete a` runs the destructor right away, not at the end.', '`delete a` بتشغّل الـ destructor فورًا مش في الآخر.') },
        { screen: 'C-B', why: t('That happens if the `delete` is forgotten: no brace ends a heap object.', 'دي بتحصل لو نسيت الـ `delete`: مفيش قوس بينهي object على الـ heap.') },
      ],
      answer: 0,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`~Name()` runs by itself when the object ends.', '`~Name()` بيشتغل لوحده لما الـ object يخلص.'),
        t('Objects end at the closing brace, in reverse order.', 'الـ objects بتخلص عند القوس اللي بيقفل، وبالعكس.'),
        t('RAII: take in the constructor, return in the destructor.', 'الـ RAII: خد في الـ constructor ورجّع في الـ destructor.'),
        t('`delete` runs the destructor first, then returns the memory.', '`delete` بتشغّل الـ destructor الأول وبعدها ترجّع الذاكرة.'),
      ],
      next: t('Next: what happens to all this when you copy an object?', 'اللي جاي: كل ده بيحصل له إيه لما تنسخ object؟'),
    },
  ],
};
