import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const FILM = cpp`struct Film {
  std::string title;
  explicit Film(const std::string& t) : title{t} {}
  ~Film() { std::cout << title << " is off\n"; }
};`;

export const sharedPointers: Lesson = {
  id: 'c9-shared',
  title: t('Many owners: shared_ptr', 'كذا مالك: shared_ptr'),
  shortTitle: 'shared_ptr',
  goal: t('Share one object, and let the last owner clean up.', 'شارك object واحد، وخلي آخر مالك هو اللي ينضّف.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Last one out turns off the TV', 'آخر واحد يطلع يطفي التلفزيون'),
      body: p(
        [
          'Friends watch a film together. Some leave early. When does the TV go off? Not when the first one leaves, but when the **last** one does.',
          '`std::shared_ptr` counts its owners. Every copy raises the count by one, every owner that ends lowers it. At **0** the object is deleted.',
        ],
        [
          'شوية صحاب بيتفرجوا على فيلم. فيه ناس بتمشي بدري. التلفزيون يتطفي إمتى؟ مش لما أول واحد يمشي، لما **آخر** واحد يمشي.',
          '`std::shared_ptr` بيعد مالكينه. كل نسخة بتزوّد العداد واحد، وكل مالك يخلص بينقّصه واحد. وعند **0** الـ object بيتمسح.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Watch the counter', 'راقب العدّاد'),
      body: t('The number of owners stands in the memory panel, and `use_count()` tells it.', 'عدد المالكين مكتوب في الذاكرة، و`use_count()` بتقوله.'),
      code: program(FILM, cpp`auto nour = std::make_shared<Film>("Up");
{
  auto ali = nour;
  std::cout << ali->title << " " << nour.use_count() << "\n";
}
std::cout << nour.use_count() << "\n";
nour.reset();
std::cout << "good night\n";`, 'memory', 'string'),
      after: t('Unlike `unique_ptr`, copying is the whole idea here.', 'عكس `unique_ptr`، النسخ هنا هو الفكرة نفسها.'),
    },
    {
      id: 'count',
      kind: 'predict',
      title: t('How many owners?', 'كام مالك؟'),
      body: t('Careful with the reference.', 'خد بالك من الـ reference.'),
      code: program(cpp`void look(const std::shared_ptr<int>& p) {
  std::cout << p.use_count() << " ";
}
void hold(std::shared_ptr<int> p) {
  std::cout << p.use_count() << " ";
}`, cpp`auto a = std::make_shared<int>(1);
auto b = a;
look(a);
hold(a);
std::cout << a.use_count();`, 'memory'),
      options: [
        { screen: '2 3 2', why: t('A reference is not an owner. `hold` takes a copy, so there are three while it runs, and two again afterwards.', 'الـ reference مش مالك. و`hold` بتاخد نسخة، فبيبقوا 3 طول ما هي شغالة، وبعدها يرجعوا 2.') },
        { screen: '3 3 2', why: t('`look` only gets another name for `a`. Nothing is copied.', '`look` خدت اسم تاني لـ `a` بس. مفيش حاجة اتنسخت.') },
        { screen: '2 3 3', why: t('The copy inside `hold` ends together with the function.', 'النسخة اللي جوه `hold` بتخلص مع الدالة.') },
      ],
      answer: 0,
    },
    {
      id: 'playlist',
      kind: 'code',
      mode: 'write',
      title: t('Two playlists, one song', 'قايمتين وأغنية واحدة'),
      body: t('Both lists should hold **the same** song, not a copy. Create it once with `std::make_shared`, put it into `gym` and `car`, and set its `plays` to 1 through `gym`.\n\nExpected: `1 3`: `car` sees the play, and there are three owners.', 'القايمتين لازم يشيلوا **نفس** الأغنية مش نسخة. اعملها مرة واحدة بـ `std::make_shared`، وحطها في `gym` و`car`، وعن طريق `gym` خلي `plays` بـ 1.\n\nالمتوقع: `1 3`: ‏`car` شايفة التشغيلة، والمالكين 3.'),
      start: program(cpp`struct Song {
  std::string name;
  int plays = 0;
};`, cpp`std::vector<std::shared_ptr<Song>> gym;
std::vector<std::shared_ptr<Song>> car;

// Create the song and put it into both lists

std::cout << car[0]->plays << " " << car[0].use_count();`, 'memory', 'string', 'vector'),
      solution: program(cpp`struct Song {
  std::string name;
  int plays = 0;
};`, cpp`std::vector<std::shared_ptr<Song>> gym;
std::vector<std::shared_ptr<Song>> car;

auto song = std::make_shared<Song>();
song->name = "Tamally";
gym.push_back(song);
car.push_back(song);
gym[0]->plays++;

std::cout << car[0]->plays << " " << car[0].use_count();`, 'memory', 'string', 'vector'),
      hints: [t('`auto song = std::make_shared<Song>();`', '`auto song = std::make_shared<Song>();`'), t('`push_back(song)` twice, then `gym[0]->plays++;`. The variable `song` is the third owner.', '`push_back(song)` مرتين وبعدها `gym[0]->plays++;`. والمتغير `song` هو المالك التالت.')],
      check: { cases: [{ output: '1 3' }] },
      done: t('Clear one list, and the song stays for the other. Nobody has to ask who may delete it.', 'امسح قايمة، والأغنية تفضل للتانية. ومحدش محتاج يسأل مين اللي يمسحها.'),
    },
    {
      id: 'raw-twice',
      kind: 'code',
      mode: 'fix',
      title: t('Two counters for one object', 'عدّادين لـ object واحد'),
      body: t('Both owners were created from the same raw pointer. Neither knows about the other, both count to 1, and both delete. Make `b` a real co-owner. Expected: `7 2`.', 'المالكين الاتنين اتعملوا من نفس الـ raw pointer. مفيش واحد فيهم يعرف التاني، والاتنين عادّين 1، والاتنين هيمسحوا. خلي `b` شريك بجد. المتوقع: `7 2`.'),
      start: program('', cpp`int* raw = new int{7};
std::shared_ptr<int> a{raw};
std::shared_ptr<int> b{raw};
std::cout << *b << " " << a.use_count();`, 'memory'),
      solution: program('', cpp`std::shared_ptr<int> a = std::make_shared<int>(7);
std::shared_ptr<int> b = a;
std::cout << *b << " " << a.use_count();`, 'memory'),
      hints: [t('A second owner is always made from the **first owner**.', 'المالك التاني دايمًا بيتعمل من **المالك الأول**.'), t('`auto a = std::make_shared<int>(7);` and `auto b = a;`', '`auto a = std::make_shared<int>(7);` و`auto b = a;`')],
      check: { cases: [{ output: '7 2' }] },
      done: t('With `make_shared` there is no raw pointer lying around, so this mistake cannot even be written.', 'مع `make_shared` مفيش raw pointer مرمي أصلًا، فالغلطة دي ماينفعش تتكتب.'),
    },
    {
      id: 'price',
      kind: 'idea',
      title: t('Not the default', 'مش الاختيار الأول'),
      body: p(
        [
          'It sounds so comfortable that people use it everywhere. Better not. It is bigger, the counter has to be safe between threads, so each copy costs time. And above all, nobody can say any more **when** something ends and **who** is responsible.',
          'The order to try: **1.** a plain variable. **2.** `unique_ptr`. **3.** only if there truly is no single owner: `shared_ptr`. Changing from 2 to 3 later is one line: a `shared_ptr` can take over from a `unique_ptr`.',
        ],
        [
          'مريح لدرجة إن الناس بتستخدمه في كل حتة. بلاش. حجمه أكبر، والعدّاد لازم يبقى آمن بين الـ threads، فكل نسخة بتاخد وقت. والأهم إن محدش بقى عارف الحاجة هتخلص **إمتى** و**مين** المسؤول.',
          'الترتيب اللي تجربه: **1.** متغير عادي. **2.** ‏`unique_ptr`. **3.** بس لو فعلًا مفيش مالك واحد: `shared_ptr`. والتحويل من 2 لـ 3 بعدين سطر واحد: الـ `shared_ptr` يقدر يستلم من `unique_ptr`.',
        ],
      ),
      code: program('', cpp`std::unique_ptr<int> one = std::make_unique<int>(5);
std::shared_ptr<int> many = std::move(one);
auto more = many;
std::cout << *more << " " << more.use_count() << " " << (one == nullptr);`, 'memory', 'utility'),
    },
    {
      id: 'document',
      kind: 'code',
      mode: 'write',
      title: t('A shared document', 'مستند مشترك'),
      body: t('Several editors work on one document. Write `Editor`: it is created with a `std::shared_ptr<Document>` and keeps it. `type(text)` appends to the document. The document must live as long as **any** editor does.\n\nExpected: `Hello world`, then `closed`.', 'كذا editor شغالين على مستند واحد. اكتب `Editor`: بيتعمل بـ `std::shared_ptr<Document>` وبيحتفظ بيه. و`type(text)` بتزوّد في المستند. والمستند لازم يعيش طول ما فيه **أي** editor عايش.\n\nالمتوقع: `Hello world` وبعدها `closed`.'),
      start: program(cpp`struct Document {
  std::string text;
  ~Document() { std::cout << "closed\n"; }
};

class Editor {

};

Editor open() {
  auto doc = std::make_shared<Document>();
  Editor first{doc};
  Editor second{doc};
  first.type("Hello");
  second.type(" world");
  return first;
}`, cpp`Editor e = open();
std::cout << e.read() << "\n";`, 'memory', 'string'),
      solution: program(cpp`struct Document {
  std::string text;
  ~Document() { std::cout << "closed\n"; }
};

class Editor {
 public:
  explicit Editor(std::shared_ptr<Document> d) : doc{std::move(d)} {}
  void type(const std::string& more) {
    doc->text += more;
  }
  const std::string& read() const {
    return doc->text;
  }

 private:
  std::shared_ptr<Document> doc;
};

Editor open() {
  auto doc = std::make_shared<Document>();
  Editor first{doc};
  Editor second{doc};
  first.type("Hello");
  second.type(" world");
  return first;
}`, cpp`Editor e = open();
std::cout << e.read() << "\n";`, 'memory', 'string'),
      hints: [t('A private member `std::shared_ptr<Document> doc;`, filled in the constructor.', 'عضو private ‏`std::shared_ptr<Document> doc;` بيتملي في الـ constructor.'), t('`main` also calls `read()`: return `doc->text`.', '`main` بتنادي كمان `read()`: رجّع `doc->text`.')],
      check: { cases: [{ output: 'Hello world\nclosed' }], calls: [{ code: 'auto d = std::make_shared<Document>(); Editor a{d}, b{d}; b.type("x"); std::cout << a.read() << d.use_count() << "\\n";', prints: 'x3\nclosed' }] },
      done: t('The editor in `main` alone keeps the document alive, although the function that created it is long gone.', 'الـ editor اللي في `main` لوحده مخلّي المستند عايش، مع إن الدالة اللي عملته خلصت من زمان.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::make_shared<T>(…)`: every copy is one more owner.', '`std::make_shared<T>(…)`: كل نسخة مالك زيادة.'),
        t('The last owner deletes.', 'آخر مالك هو اللي بيمسح.'),
        t('Make new owners from an owner, never from a raw pointer.', 'اعمل المالك الجديد من مالك، مش من raw pointer.'),
        t('Plain variable first, then `unique_ptr`, `shared_ptr` last.', 'متغير عادي الأول، بعده `unique_ptr`، و`shared_ptr` في الآخر.'),
      ],
      next: t('Next: two owners that hold on to each other forever.', 'اللي جاي: مالكين ماسكين في بعض للأبد.'),
    },
  ],
};
