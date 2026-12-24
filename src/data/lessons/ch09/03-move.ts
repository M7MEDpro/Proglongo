import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const BAG = cpp`class Bag {
 public:
  explicit Bag(int n) : size{n}, data{new int[n]{}} {}
  ~Bag() {
    delete[] data;
  }
  Bag(const Bag& other) : size{other.size}, data{new int[other.size]} {
    std::cout << "copy " << size << "\n";
    for (int i = 0; i < size; i++) data[i] = other.data[i];
  }
  Bag(Bag&& other) noexcept : size{other.size}, data{other.data} {
    std::cout << "move\n";
    other.size = 0;
    other.data = nullptr;
  }
  int count() const { return size; }

 private:
  int size;
  int* data;
};`;

export const moving: Lesson = {
  id: 'c9-move',
  title: t('Moving instead of copying', 'عزّل بدل ما تنسخ'),
  shortTitle: 'Moving objects',
  goal: t('Hand over the inside of an object without copying a single item.', 'سلّم اللي جوه الـ object من غير ما تنسخ ولا عنصر.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Hand over the key', 'سلّم المفتاح'),
      body: p(
        [
          'Your friend wants your flat, and you are leaving anyway. Would you build an identical house, carry copies of all the furniture over, and then tear the old one down? No. You hand over **the key**.',
          'That is a **move**: the new object takes the pointer of the old one, and the old one gets `nullptr`. Two assignments, whether there are three items inside or three million.',
        ],
        [
          'صاحبك عايز شقتك، وإنت كده كده ماشي. هتبني بيت زيه بالظبط، وتنسخ العفش كله، وبعدها تهد القديم؟ لأ. هتديله **المفتاح**.',
          'ده الـ **move**: الـ object الجديد بياخد الـ pointer بتاع القديم، والقديم بيبقى معاه `nullptr`. عمليتين بس، سواء جواه 3 عناصر أو 3 مليون.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Copy and move side by side', 'النسخ والنقل جنب بعض'),
      body: t('Look at the heap: `b` gets a block of its own. For `c` no new block appears, it takes over the one of `a`.', 'بص على الـ heap: ‏`b` خدت حتة خاصة بيها. أما مع `c` مفيش حتة جديدة ظهرت، دي خدت بتاعة `a`.'),
      code: program(BAG, cpp`Bag a{4};
Bag b = a;
Bag c = std::move(a);
std::cout << a.count() << b.count() << c.count();`, 'utility'),
      after: t('`a` is still alive, only empty. Its destructor deletes `nullptr`, and that is harmless.', '`a` لسه عايشة، بس فاضية. والـ destructor بتاعها هيمسح `nullptr`، وده مش بيضر.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('The move constructor', 'الـ move constructor'),
      body: t('It looks like the copy constructor, with three differences.', 'شبه الـ copy constructor بس بـ 3 فروق.'),
      parts: [
        { code: 'Bag(Bag&& other)', name: t('Two ampersands', 'علامتين &'), says: t('`Bag&&` accepts only things that are about to go: a value without a name, or one you released with `std::move`. No `const`, because we want to empty it.', '`Bag&&` بتقبل بس الحاجات اللي ماشية: قيمة من غير اسم، أو حاجة إنت اتنازلت عنها بـ `std::move`. ومفيش `const` لأننا عايزين نفضّيها.') },
        { code: ' noexcept', name: t('Cannot fail', 'مستحيل يفشل'), says: t('A promise. `std::vector` only moves your objects when it is there, otherwise it plays safe and copies.', 'وعد. ‏`std::vector` مش بينقل الـ objects بتاعتك إلا لو موجودة، غير كده بيختار الأمان وينسخ.') },
        { code: '  : size{other.size}, data{other.data} {', name: t('Take the key', 'خد المفتاح'), says: t('The address itself, no `new`.', 'العنوان نفسه، من غير `new`.') },
        { code: '  other.data = nullptr; }', name: t('Leave the old one empty', 'سيب القديم فاضي'), says: t('Never forget this line. Otherwise both would delete the same memory.', 'أوعى تنسى السطر ده. غير كده الاتنين هيمسحوا نفس الذاكرة.') },
      ],
    },
    {
      id: 'std-move',
      kind: 'predict',
      title: t('std::move moves nothing', 'std::move مش بتنقل حاجة'),
      body: t('The name lies. `std::move(text)` only says: "you may take it". Here nobody does.', 'الاسم كداب. ‏`std::move(text)` بتقول بس: "ممكن تاخده". وهنا محدش خد حاجة.'),
      code: program(cpp`void look(const std::string& s) {
  std::cout << s.size() << " ";
}`, cpp`std::string text = "hello";
look(std::move(text));
std::cout << text.size() << " ";
std::string other = std::move(text);
std::cout << text.size();`, 'string', 'utility'),
      options: [
        { screen: '5 0 0', why: t('`look` only reads through a `const&`. It has no right to take anything.', '`look` بتقرا بس عن طريق `const&`. مالهاش حق تاخد حاجة.') },
        { screen: '5 5 0', why: t('Only `other` really takes the text, because it is being built from it. The permission alone changes nothing.', '`other` بس هي اللي خدت النص بجد، لأنها بتتبني منه. الإذن لوحده مش بيغيّر حاجة.') },
        { screen: '5 5 5', why: t('The last line does hand it over: `text` is empty afterwards.', 'آخر سطر سلّمه فعلًا: `text` فاضية بعده.') },
      ],
      answer: 1,
    },
    {
      id: 'push',
      kind: 'code',
      mode: 'write',
      title: t('Into the vector without a copy', 'جوه الـ vector من غير نسخ'),
      body: t('`big` is not needed after this. Put it into `all` **without copying** it. The screen should show `move`, then `1 0`.', '`big` مش محتاجينها بعد كده. حطها في `all` **من غير نسخ**. والشاشة تطلع `move` وبعدها `1 0`.'),
      start: program(BAG, cpp`std::vector<Bag> all;
Bag big{1000};
all.push_back(big);
std::cout << all.size() << " " << big.count();`, 'utility', 'vector'),
      solution: program(BAG, cpp`std::vector<Bag> all;
Bag big{1000};
all.push_back(std::move(big));
std::cout << all.size() << " " << big.count();`, 'utility', 'vector'),
      hints: [t('Tell `push_back` that it may take `big`.', 'قول لـ `push_back` إنها ممكن تاخد `big`.'), t('`all.push_back(std::move(big));`', '`all.push_back(std::move(big));`')],
      check: { cases: [{ output: 'move\n1 0' }] },
      done: t('1000 numbers changed their owner with three assignments.', 'ألف رقم غيّروا صاحبهم بـ 3 عمليات بس.'),
    },
    {
      id: 'after',
      kind: 'idea',
      title: t('The rules of the empty flat', 'قواعد الشقة الفاضية'),
      body: p(
        [
          'After a move the old object is "valid, but with unknown content". You may give it a new value or let it end. Do **not** read from it and rely on something: for some types it is empty, for others not.',
          'Where you do **not** need `std::move`: `return result;` from a function. A local variable that is being returned gets moved by itself, or is even built directly at its destination. Writing `return std::move(result);` only gets in the way of that.',
        ],
        [
          'بعد الـ move الـ object القديم بيبقى "سليم، بس محتواه مش مضمون". ممكن تديله قيمة جديدة، أو تسيبه يخلص. بس **ماتقراش** منه وتعتمد على حاجة: فيه أنواع بتفضى وأنواع لأ.',
          'والمكان اللي **مش** محتاج فيه `std::move`: هو `return result;` من دالة. المتغير المحلي اللي راجع بيتنقل لوحده، أو بيتبني في مكانه النهائي أصلًا. ولو كتبت `return std::move(result);` هتعطّل ده بس.',
        ],
      ),
      code: program(BAG + cpp`

Bag pack() {
  Bag result{3};
  return result;
}`, cpp`Bag b = pack();
std::cout << b.count();`),
      after: t('No `copy` and no `move` on the screen.', 'مفيش `copy` ولا `move` على الشاشة.'),
    },
    {
      id: 'forgot',
      kind: 'code',
      mode: 'fix',
      title: t('Two owners after all', 'طلعوا مالكين اتنين برضه'),
      body: t('This move constructor forgets one line, and the program dies at the end. Expected: `9`.', 'الـ move constructor ده ناسي سطر، والبرنامج بيقع في الآخر. المتوقع: `9`.'),
      start: program(cpp`class Note {
 public:
  explicit Note(int v) : value{new int{v}} {}
  Note(Note&& other) noexcept : value{other.value} {}
  ~Note() { delete value; }
  int get() const { return *value; }

 private:
  int* value;
};`, cpp`Note a{9};
Note b = std::move(a);
std::cout << b.get();`, 'utility'),
      solution: program(cpp`class Note {
 public:
  explicit Note(int v) : value{new int{v}} {}
  Note(Note&& other) noexcept : value{other.value} {
    other.value = nullptr;
  }
  ~Note() { delete value; }
  int get() const { return *value; }

 private:
  int* value;
};`, cpp`Note a{9};
Note b = std::move(a);
std::cout << b.get();`, 'utility'),
      hints: [t('Which address does `a` still hold when it ends?', '`a` لسه شايلة أنهي عنوان وهي بتخلص؟'), t('In the body: `other.value = nullptr;`', 'في الجسم: `other.value = nullptr;`')],
      check: { cases: [{ output: '9' }] },
      done: t('Take, then empty. `std::exchange(other.value, nullptr)` does both in one step, you will see it often.', 'خد، وبعدها فضّي. و`std::exchange(other.value, nullptr)` بتعمل الاتنين في خطوة، وهتشوفها كتير.'),
    },
    {
      id: 'move-assign',
      kind: 'code',
      mode: 'write',
      title: t('Move into something old', 'انقل جوه حاجة موجودة'),
      body: t('`b = std::move(a)` needs the **move assignment**. The neat way: **swap** the two pointers. What `b` had now belongs to `a`, and `a` cleans it up at its end.\n\nWrite `Note& operator=(Note&& other) noexcept` with `std::swap`. Expected: `9 end end`.', '`b = std::move(a)` محتاجة الـ **move assignment**. والطريقة الشيك: **بدّل** الـ 2 pointers. اللي كان مع `b` بقى بتاع `a`، و`a` هتنضّفه لما تخلص.\n\nاكتب `Note& operator=(Note&& other) noexcept` بـ `std::swap`. المتوقع: `9 end end`.'),
      start: program(cpp`class Note {
 public:
  explicit Note(int v) : value{new int{v}} {}
  Note(const Note&) = delete;
  ~Note() {
    std::cout << " end";
    delete value;
  }
  int get() const { return *value; }

 private:
  int* value;
};`, cpp`Note a{9};
Note b{1};
b = std::move(a);
std::cout << b.get();`, 'utility'),
      solution: program(cpp`class Note {
 public:
  explicit Note(int v) : value{new int{v}} {}
  Note(const Note&) = delete;
  Note& operator=(Note&& other) noexcept {
    std::swap(value, other.value);
    return *this;
  }
  ~Note() {
    std::cout << " end";
    delete value;
  }
  int get() const { return *value; }

 private:
  int* value;
};`, cpp`Note a{9};
Note b{1};
b = std::move(a);
std::cout << b.get();`, 'utility'),
      hints: [t('`std::swap(value, other.value);`', '`std::swap(value, other.value);`'), t('Then `return *this;`', 'وبعدها `return *this;`')],
      check: { cases: [{ output: '9 end end' }], calls: [{ code: 'Note a{1}, b{2}, c{3}; a = std::move(b); c = std::move(a); std::cout << c.get();', prints: '2 end end end' }] },
      done: t('No `delete`, no `nullptr`, no check for `a = a`: swapping makes all of it unnecessary.', 'لا `delete` ولا `nullptr` ولا فحص لـ `a = a`: التبديل خلّى كل ده مالوش لازمة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Moving hands over the pointer and leaves the old object empty.', 'النقل بيسلّم الـ pointer ويسيب القديم فاضي.'),
        t('`T(T&& other) noexcept` and `operator=(T&&)` do it.', '`T(T&& other) noexcept` و`operator=(T&&)` هما اللي بيعملوه.'),
        t('`std::move` only gives permission.', '`std::move` بتدي إذن بس.'),
        t('Write a plain `return result;`.', 'اكتب `return result;` عادي.'),
      ],
      next: t('Next: five functions for one pointer? There is an easier way.', 'اللي جاي: 5 دوال عشان pointer واحد؟ فيه طريقة أسهل.'),
    },
  ],
};
