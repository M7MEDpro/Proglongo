import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const row = (extra: string) => cpp`class Row {
 public:
  explicit Row(int n) : size{n}, data{new int[n]{}} {}
  ~Row() {
    delete[] data;
  }
${extra}
  int& at(int i) {
    return data[i];
  }

 private:
  int size;
  int* data;
};`;
const COPY = cpp`  Row(const Row& other) : size{other.size}, data{new int[other.size]} {
    for (int i = 0; i < size; i++) {
      data[i] = other.data[i];
    }
  }`;
const ASSIGN = cpp`  Row& operator=(const Row& other) {
    if (this == &other) return *this;
    int* fresh = new int[other.size];
    for (int i = 0; i < other.size; i++) {
      fresh[i] = other.data[i];
    }
    delete[] data;
    data = fresh;
    size = other.size;
    return *this;
  }`;

export const copying: Lesson = {
  id: 'c9-copy',
  title: t('Copying objects', 'نسخ الـ objects'),
  shortTitle: 'Copying objects',
  goal: t('See why a copied pointer is a disaster, and write a real copy.', 'شوف ليه نسخ pointer كارثة، واكتب نسخة بجد.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Two keys, one flat', 'مفتاحين لشقة واحدة'),
      body: p(
        [
          'You copy a struct, and every member is copied. For numbers and strings that is perfect. But what is copied when the member is a **pointer**? The address, not what lives there.',
          'That is like copying the key of a flat and calling it a second flat. Both believe the flat is theirs. The first one moves out and tears the house down. Then the second one comes home. This is a **shallow copy**.',
        ],
        [
          'لما بتنسخ struct كل عضو بيتنسخ. ومع الأرقام والـ strings ده تمام جدًا. بس بيتنسخ إيه لو العضو **pointer**؟ العنوان، مش اللي ساكن هناك.',
          'ده زي ما تطلّع نسخة من مفتاح شقة وتقول بقى عندي شقتين. الاتنين فاكرين إن الشقة بتاعتهم. الأول عزّل وهدّ البيت. وبعدين التاني راجع بيته. دي اسمها **shallow copy**.',
        ],
      ),
    },
    {
      id: 'crash',
      kind: 'code',
      mode: 'fix',
      title: t('Tear it down twice', 'اتهد مرتين'),
      body: t('Run it: `data` is deleted twice. `b` got the same address as `a`. For now, simply **forbid** copying: `Row(const Row&) = delete;` inside the class, and give `b` its own row instead of a copy. Expected: `7 0`.', 'شغّله: `data` بتتمسح مرتين. ‏`b` خدت نفس عنوان `a`. مؤقتًا **امنع** النسخ وخلاص: `Row(const Row&) = delete;` جوه الـ class، وادّي `b` صف جديد بدل النسخة. المتوقع: `7 0`.'),
      start: program(row(''), cpp`Row a{3};
a.at(0) = 7;
Row b = a;
std::cout << a.at(0) << " " << b.at(1);`),
      solution: program(row('  Row(const Row&) = delete;'), cpp`Row a{3};
a.at(0) = 7;
Row b{3};
std::cout << a.at(0) << " " << b.at(1);`),
      hints: [t('Put `Row(const Row&) = delete;` below the destructor and look at the new message.', 'حط `Row(const Row&) = delete;` تحت الـ destructor وبص على الرسالة الجديدة.'), t('In `main`: `Row b{3};`', 'في `main`: ‏`Row b{3};`')],
      check: { cases: [{ output: '7 0' }], uses: [{ code: ['Row ( const Row & ) = delete', 'Row(const Row&) = delete', 'Row(const Row& other) = delete'], say: t('Forbid copying with `Row(const Row&) = delete;`', 'امنع النسخ بـ `Row(const Row&) = delete;`') }] },
      done: t('`= delete` turns a crash at night into an error message at your desk. A very good trade.', '`= delete` بتحوّل crash بالليل لرسالة error وإنت قاعد على مكتبك. صفقة ممتازة.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('The copy constructor', 'الـ copy constructor'),
      body: t('The constructor that builds an object **from another one of the same class**. Here you decide what a copy means.', 'الـ constructor اللي بيبني object **من واحد تاني من نفس الـ class**. وهنا إنت اللي بتقرر النسخ يعني إيه.'),
      parts: [
        { code: 'Row(const Row& other)', name: t('From another one', 'من واحد تاني'), says: t('It has to be a reference. By value it would need a copy to make the copy.', 'لازم reference. لو بالقيمة كان هيحتاج نسخة عشان يعمل النسخة.') },
        { code: '  : size{other.size},', name: t('Plain values', 'القيم العادية'), says: t('Just take them over.', 'خدها زي ما هي.') },
        { code: '    data{new int[other.size]} {', name: t('A flat of its own', 'شقة خاصة بيه'), says: t('New memory, not the old address. This is the whole point.', 'ذاكرة جديدة، مش العنوان القديم. هي دي الفكرة كلها.') },
        { code: '  for (…) data[i] = other.data[i]; }', name: t('Move the furniture over', 'انقل العفش'), says: t('Copy what lives there. Now it is a **deep copy**.', 'انسخ اللي ساكن هناك. كده بقت **deep copy**.') },
      ],
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Two flats', 'شقتين'),
      body: t('Look at the heap: two blocks, and each object points at its own.', 'بص على الـ heap: حتتين، وكل object بيشاور على بتاعته.'),
      code: program(row(COPY), cpp`Row a{2};
a.at(0) = 7;
Row b = a;
b.at(0) = 99;
std::cout << a.at(0) << " " << b.at(0);`),
      after: t('`std::vector` and `std::string` copy exactly like this. Now you know why copying a big vector costs time.', '`std::vector` و`std::string` بيتنسخوا كده بالظبط. ودلوقتي عرفت ليه نسخ vector كبير بياخد وقت.'),
    },
    {
      id: 'when',
      kind: 'predict',
      title: t('Which lines copy?', 'أنهي سطور بتنسخ؟'),
      body: t('Every copy prints a `c`. Count them.', 'كل نسخة بتطبع `c`. عدّهم.'),
      code: program(cpp`struct Spy {
  Spy() {}
  Spy(const Spy&) { std::cout << "c"; }
};

void byValue(Spy s) {}
void byReference(const Spy& s) {}`, cpp`Spy a;
Spy b = a;
Spy c{a};
byValue(a);
byReference(a);
Spy& d = a;
std::cout << "!";`),
      options: [
        { screen: 'ccc!', why: t('`b`, `c` and the parameter of `byValue`. A reference is only another name, nothing is copied.', '`b` و`c` والـ parameter بتاع `byValue`. أما الـ reference فاسم تاني بس، ومفيش حاجة بتتنسخ.') },
        { screen: 'cc!', why: t('Handing over by value copies too. That is why we use `const&`.', 'التسليم بالقيمة بينسخ برضه. وعشان كده بنستخدم `const&`.') },
        { screen: 'cccc!', why: t('`d` is a reference: a second name for `a`.', '`d` عبارة عن reference: اسم تاني لـ `a`.') },
      ],
      answer: 0,
    },
    {
      id: 'write-copy',
      kind: 'code',
      mode: 'write',
      title: t('Write a deep copy', 'اكتب deep copy'),
      body: t('`Note` keeps one number on the heap. Write its copy constructor so that the two notes are independent. Expected: `5 8`.', '`Note` حافظة رقم واحد على الـ heap. اكتب الـ copy constructor بتاعها بحيث الاتنين يبقوا مستقلين. المتوقع: `5 8`.'),
      start: program(cpp`class Note {
 public:
  explicit Note(int v) : value{new int{v}} {}
  ~Note() { delete value; }

  void set(int v) { *value = v; }
  int get() const { return *value; }

 private:
  int* value;
};`, cpp`Note a{5};
Note b = a;
b.set(8);
std::cout << a.get() << " " << b.get();`),
      solution: program(cpp`class Note {
 public:
  explicit Note(int v) : value{new int{v}} {}
  Note(const Note& other) : value{new int{*other.value}} {}
  ~Note() { delete value; }

  void set(int v) { *value = v; }
  int get() const { return *value; }

 private:
  int* value;
};`, cpp`Note a{5};
Note b = a;
b.set(8);
std::cout << a.get() << " " << b.get();`),
      hints: [t('`Note(const Note& other) : value{…} {}`', '`Note(const Note& other) : value{…} {}`'), t('A new box with the old **value**: `new int{*other.value}`. Mind the star.', 'صندوق جديد فيه **القيمة** القديمة: `new int{*other.value}`. وخد بالك من النجمة.')],
      check: { cases: [{ output: '5 8' }], calls: [{ code: 'Note a{1}; Note b{a}; Note c = b; a.set(2); c.set(3); std::cout << a.get() << b.get() << c.get();', prints: '213' }] },
      done: t('Three notes, three boxes, three deletes. Everybody cleans up only after themselves.', '3 notes و3 صناديق و3 deletes. كل واحد بينضّف ورا نفسه بس.'),
    },
    {
      id: 'assign-idea',
      kind: 'idea',
      title: t('= on something that already lives', 'علامة = على حاجة عايشة أصلًا'),
      body: p(
        [
          '`Row b = a;` **builds** b: the copy constructor. But in `b = a;` b is already there, and it already rents memory! That is another function: `operator=`, the **copy assignment**.',
          'It has one more job: give the old memory back. And there is a trap: `a = a`. If you delete first, you throw away what you wanted to copy. The order that is always right: **make the new one, delete the old one, move in**.',
        ],
        [
          '`Row b = a;` بتبني b: ده الـ copy constructor. لكن في `b = a;` الـ b موجودة أصلًا ومأجّرة ذاكرة! دي دالة تانية: `operator=`، واسمها **copy assignment**.',
          'وعليها شغلانة زيادة: ترجّع الذاكرة القديمة. وفيه فخ: `a = a`. لو مسحت الأول هترمي اللي كنت عايز تنسخه. والترتيب اللي دايمًا صح: **اعمل الجديد، امسح القديم، وبعدها اسكن**.',
        ],
      ),
      code: program(row(`${COPY}\n${ASSIGN}`), cpp`Row a{2};
a.at(1) = 5;
Row b{9};
b = a;
a = a;
std::cout << b.at(1) << a.at(1);`),
    },
    {
      id: 'write-assign',
      kind: 'code',
      mode: 'write',
      title: t('Now the assignment', 'دلوقتي الـ assignment'),
      body: t('Add `operator=` to `Note`. The box is already there, so you do not even need a new one. Expected: `5 9 5`.', 'زوّد `operator=` لـ `Note`. الصندوق موجود أصلًا، فمش محتاج تعمل واحد جديد. المتوقع: `5 9 5`.'),
      start: program(cpp`class Note {
 public:
  explicit Note(int v) : value{new int{v}} {}
  Note(const Note& other) : value{new int{*other.value}} {}
  ~Note() { delete value; }

  void set(int v) { *value = v; }
  int get() const { return *value; }

 private:
  int* value;
};`, cpp`Note a{5};
Note b{1};
Note c{2};
c = b = a;
b.set(9);
std::cout << a.get() << " " << b.get() << " " << c.get();`),
      solution: program(cpp`class Note {
 public:
  explicit Note(int v) : value{new int{v}} {}
  Note(const Note& other) : value{new int{*other.value}} {}
  Note& operator=(const Note& other) {
    *value = *other.value;
    return *this;
  }
  ~Note() { delete value; }

  void set(int v) { *value = v; }
  int get() const { return *value; }

 private:
  int* value;
};`, cpp`Note a{5};
Note b{1};
Note c{2};
c = b = a;
b.set(9);
std::cout << a.get() << " " << b.get() << " " << c.get();`),
      hints: [t('`Note& operator=(const Note& other)`', '`Note& operator=(const Note& other)`'), t('`*value = *other.value;`, then `return *this;` so that `c = b = a` works.', '`*value = *other.value;` وبعدها `return *this;` عشان `c = b = a` تشتغل.')],
      check: { cases: [{ output: '5 9 5' }], calls: [{ code: 'Note a{4}; a = a; Note b{0}; b = a; a.set(1); std::cout << a.get() << b.get();', prints: '14' }] },
      done: t('Copying the **content** into the box you already have also survives `a = a` without a check.', 'لما بتنسخ **المحتوى** في الصندوق اللي معاك أصلًا، `a = a` بتعدي بسلام من غير فحص.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('A copied pointer is a second key to the same flat: shallow copy.', 'نسخ pointer يعني مفتاح تاني لنفس الشقة: shallow copy.'),
        t('`T(const T&)` builds a new object from an old one.', '`T(const T&)` بيبني object جديد من واحد قديم.'),
        t('`T& operator=(const T&)` replaces what is already there.', '`T& operator=(const T&)` بتبدّل اللي موجود أصلًا.'),
        t('`= delete` forbids copying altogether.', '`= delete` بتمنع النسخ خالص.'),
      ],
      next: t('Next: why copy, if the old one is no longer needed?', 'اللي جاي: ننسخ ليه أصلًا لو القديم مش محتاجينه؟'),
    },
  ],
};
