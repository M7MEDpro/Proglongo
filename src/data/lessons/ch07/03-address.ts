import type { Lesson } from '../types.ts';
import { cpp, main, p, program, t } from '../write.ts';

export const firstPointers: Lesson = {
  id: 'c7-pointers',
  title: t('Addresses and pointers', 'العناوين والـ pointers'),
  shortTitle: 'Pointers',
  goal: t('Ask a variable where it lives, write that down, and visit it later.', 'اسأل المتغير عايش فين، واكتب عنوانه، وروحله بعدين.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('A note with an address', 'ورقة فيها عنوان'),
      body: p(
        [
          'Pointers have a scary name. The idea is not scary at all: a pointer is a **note with an address on it**.',
          'You can put a house in your pocket? No. But you can write down where it is. With that note, anybody can go there, look inside, and repaint the door.',
          'You have the two halves already: every box has an address, and a variable can hold a number. A pointer is a variable whose number is an address.',
        ],
        [
          'الـ pointers اسمهم يخوّف. بس الفكرة نفسها مش مخيفة خالص: الـ pointer **ورقة مكتوب فيها عنوان**.',
          'تقدر تحط بيت في جيبك؟ لأ. بس تقدر تكتب عنوانه. وبالورقة دي أي حد يروح هناك ويبص جواه ويدهن الباب.',
          'وإنت معاك النصين خلاص: كل صندوق ليه عنوان، والمتغير بيشيل رقم. والـ pointer متغير الرقم اللي فيه عنوان.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Write it down, go there', 'اكتبه وروح هناك'),
      body: t('Two symbols do everything. `&coins` asks "where do you live?" and `*p` says "go to that address". Watch the memory panel: each box now shows its address.', 'رمزين بيعملوا كل حاجة. `&coins` بتسأل "ساكن فين؟" و`*p` بتقول "روح للعنوان ده". وبص على الذاكرة: كل صندوق بقى بيبان عنوانه.'),
      code: main`
int coins = 5;
int* p = &coins;
std::cout << *p << "\n";
*p = 100;
std::cout << coins << "\n";`,
      after: t('Nobody wrote `coins = ...` after the first line, and still it changed. Two ways lead to the same box: its name, and its address.', 'محدش كتب `coins = ...` بعد أول سطر، ومع ذلك اتغير. فيه طريقين لنفس الصندوق: اسمه وعنوانه.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('Read it from right to left', 'اقراها من اليمين للشمال'),
      body: t('"`p` is a pointer to an `int`, and it starts with the address of `coins`."', '"`p` عبارة عن pointer لـ `int`، وبيبدأ بعنوان `coins`."'),
      parts: [
        { code: 'int', name: t('What lives there', 'مين ساكن هناك'), says: t('Memory is only bytes. The type tells C++ how many bytes to read at that address, and how.', 'الذاكرة bytes وبس. والنوع هو اللي بيقول لـ ‎C++‎ تقرا كام byte من العنوان ده، وتقراهم إزاي.') },
        { code: '*', name: t('Pointer', 'يعني pointer'), says: t('In a declaration the star is part of the type: "a pointer to".', 'وإنت بتعمل المتغير، النجمة جزء من النوع: "pointer لـ".') },
        { code: ' p', name: t('The name', 'الاسم'), says: t('A variable like any other. It has its own box, 8 bytes on a modern computer.', 'متغير زي أي متغير. وليه صندوق بتاعه هو، 8 bytes على الأجهزة الحديثة.') },
        { code: ' = ', name: t('Gets', 'بياخد'), says: t('Puts the address into `p`.', 'بتحط العنوان في `p`.') },
        { code: '&coins', name: t('Address of', 'عنوان'), says: t('"Where does `coins` live?" In front of a variable, `&` means "the address of".', '"‏`coins` ساكن فين؟" لما `&` تيجي قبل متغير معناها "عنوان".') },
        { code: ';', name: t('Done', 'خلص'), says: t('End of the instruction.', 'نهاية الأمر.') },
      ],
    },
    {
      id: 'two-jobs',
      kind: 'predict',
      title: t('The note or the house?', 'الورقة ولا البيت؟'),
      body: t('`p = ...` changes the note. `*p = ...` changes the house. Follow it step by step.', '`p = ...` بتغيّر الورقة. و`*p = ...` بتغيّر البيت. امشي معاها خطوة خطوة.'),
      code: main`
int a = 1;
int b = 2;
int* p = &a;
*p = 10;
p = &b;
*p = 20;
std::cout << a << " " << b;`,
      options: [
        { screen: '1 20', why: t('The first `*p = 10` really went to `a`. Moving the note later does not undo it.', 'أول `*p = 10` راحت لـ `a` فعلًا. ولما الورقة اتغيرت بعدها ده مالغاش حاجة.') },
        { screen: '20 2', why: t('After `p = &b;` the note shows a different address.', 'بعد `p = &b;` الورقة بقى فيها عنوان تاني.') },
        { screen: '10 20', why: t('First `p` leads to `a`, then somebody writes a new address on the note and it leads to `b`.', 'في الأول `p` بتوصّل لـ `a`، وبعدين اتكتب في الورقة عنوان جديد فبقت بتوصّل لـ `b`.') },
      ],
      answer: 2,
    },
    {
      id: 'star-meanings',
      kind: 'idea',
      title: t('One symbol, several jobs', 'رمز واحد وكذا شغلانة'),
      body: p(
        [
          'Most confusion about pointers is really about spelling. The same symbols do different jobs, depending on where they stand:',
          'After a type, `int* p` and `int& r` **build a type**: pointer, reference. In front of a value, `*p` and `&x` **do something**: go there, give the address. Between two values, `a * b` multiplies.',
          'When you get lost, ask: is this line creating a variable, or using one?',
        ],
        [
          'أغلب اللخبطة في الـ pointers سببها الكتابة مش الفكرة. نفس الرموز بتعمل حاجات مختلفة حسب مكانها:',
          'بعد نوع، `int* p` و`int& r` **بيعملوا نوع**: pointer أو reference. وقبل قيمة، `*p` و`&x` **بيعملوا فعل**: روح هناك، أو هات العنوان. وبين قيمتين، `a * b` ضرب.',
          'ولو تهت اسأل نفسك: السطر ده بيعمل متغير جديد ولا بيستخدم واحد موجود؟',
        ],
      ),
    },
    {
      id: 'first',
      kind: 'code',
      mode: 'write',
      title: t('Heal the hero', 'عالج البطل'),
      body: t('Make a pointer called `target` that holds the address of `health`. Then add 25 **through the pointer**, and print `health`: `75`.', 'اعمل pointer اسمه `target` فيه عنوان `health`. وبعدها زوّد 25 **من خلال الـ pointer**، واطبع `health`: ‏`75`.'),
      start: main`
int health = 50;
// Your pointer here

std::cout << health;`,
      solution: main`
int health = 50;
int* target = &health;
*target += 25;
std::cout << health;`,
      hints: [t('`int* target = &health;`', '`int* target = &health;`'), t('"The value there, plus 25": `*target += 25;`', '"القيمة اللي هناك زائد 25": `*target += 25;`')],
      check: { cases: [{ output: '75' }], uses: [{ code: ['*target', '* target'], say: t('Change it through the pointer: `*target`.', 'غيّرها من خلال الـ pointer: `*target`.') }, { code: '&health', say: t('Take the address of `health` with `&`.', 'خد عنوان `health` بـ `&`.') }] },
      done: t('`target` could be the health of the hero, of a monster, of anybody. The line `*target += 25;` never has to change.', '`target` ممكن يبقى صحة البطل أو الوحش أو أي حد. والسطر `*target += 25;` مش محتاج يتغير.'),
    },
    {
      id: 'missing-amp',
      kind: 'code',
      mode: 'fix',
      title: t('The compiler complains', 'الـ compiler زعلان'),
      body: t('Two mistakes everybody makes in the first week. Read the messages and fix both. It should print `8`.', 'غلطتين كل الناس بتعملهم في أول أسبوع. اقرا الرسايل وصلّح الاتنين. المفروض يطبع `8`.'),
      start: main`
int number = 7;
int* p = number;
p = 8;
std::cout << number;`,
      solution: main`
int number = 7;
int* p = &number;
*p = 8;
std::cout << number;`,
      hints: [t('A pointer wants an address, not the number itself.', 'الـ pointer عايز عنوان، مش الرقم نفسه.'), t('`p = 8` tries to write "8" on the note. You want to change the house: `*p = 8`.', '`p = 8` بتحاول تكتب "8" في الورقة. إنت عايز تغيّر البيت: `*p = 8`.')],
      check: { cases: [{ output: '8' }], uses: [{ code: '*p', say: t('Go through the pointer with `*p`.', 'اتحرك من خلال الـ pointer بـ `*p`.') }] },
      done: t('Address into the pointer, value into `*pointer`. When the types do not match, the compiler tells you.', 'العنوان بيدخل الـ pointer، والقيمة بتدخل `*pointer`. ولو الأنواع مش راكبة، الـ compiler بيقولك.'),
    },
    {
      id: 'swap',
      kind: 'code',
      mode: 'write',
      title: t('Swap, the old way', 'بدّل بالطريقة القديمة'),
      body: t('A function gets copies, so it cannot change your variables. Unless you tell it where they live.\n\nWrite `swapThem(int* a, int* b)` that swaps the two values. The call passes addresses.', 'الدالة بتاخد نسخ، فمابتقدرش تغيّر متغيراتك. إلا لو قلتلها هما ساكنين فين.\n\nاكتب `swapThem(int* a, int* b)` تبدّل القيمتين. والنداء بيبعت عناوين.'),
      start: program(cpp`void swapThem(int* a, int* b) {

}`, cpp`int left = 1;
int right = 2;
swapThem(&left, &right);
std::cout << left << " " << right;`),
      solution: program(cpp`void swapThem(int* a, int* b) {
  int keep = *a;
  *a = *b;
  *b = keep;
}`, cpp`int left = 1;
int right = 2;
swapThem(&left, &right);
std::cout << left << " " << right;`),
      hints: [t('You need a third box so that nothing gets lost: `int keep = *a;`', 'محتاج صندوق تالت عشان مفيش حاجة تضيع: `int keep = *a;`'), t('Stars everywhere. `a = b` would only change the notes inside the function.', 'نجوم في كل حتة. `a = b` هتغيّر الورق اللي جوه الدالة بس.')],
      check: { cases: [{ output: '2 1' }], calls: [{ code: 'int x = -5; int y = 9; swapThem(&x, &y); swapThem(&x, &x); std::cout << x << y;', prints: '9-5' }] },
      done: t('In C this is the only way. In C++ a reference `int&` does the same without stars.', 'في لغة C دي الطريقة الوحيدة. وفي ‎C++‎ الـ reference `int&` بيعمل نفس الشغل من غير نجوم.'),
    },
    {
      id: 'versus',
      kind: 'idea',
      title: t('Pointer or reference?', 'pointer ولا reference؟'),
      body: p(
        [
          'Both lead to a box that belongs to somebody else. A **reference** is a second name: it is tied to one box forever and always has one. Use it whenever you can.',
          'A **pointer** can do two things a reference cannot: point to **nothing**, and be moved to **another** box later. Use it when you need one of those.',
          'You will still read pointers every day: in C libraries, in game engines, in older code, and hidden inside `std::vector` and `std::string`.',
        ],
        [
          'الاتنين بيوصّلوا لصندوق بتاع حد تاني. الـ **reference** اسم تاني: مربوط بصندوق واحد للأبد، ودايمًا ليه صندوق. استخدمه كل ما تقدر.',
          'والـ **pointer** بيعمل حاجتين الـ reference مابيعملهمش: يشاور على **ولا حاجة**، ويتنقل بعدين لصندوق **تاني**. استخدمه لما تحتاج واحدة من دول.',
          'وبرضه هتقرا pointers كل يوم: في مكتبات C، ومحركات الألعاب، والكود القديم، ومستخبيين جوه `std::vector` و`std::string`.',
        ],
      ),
    },
    {
      id: 'bigger',
      kind: 'code',
      mode: 'write',
      title: t('Point at the winner', 'شاور على الكسبان'),
      body: t('Write `winner(a, b)`: it gets two addresses and returns the **address** of the bigger number. When they are equal, return the first.\n\nThe caller then gives the winner 100 extra points: `130 20`.', 'اكتب `winner(a, b)`: بتاخد عنوانين وترجّع **عنوان** الرقم الأكبر. ولو متساويين رجّع الأول.\n\nوبعدها اللي نادى بيدي الكسبان 100 نقطة زيادة: `130 20`.'),
      start: program(cpp`// Write winner here`, cpp`int nour = 30;
int omar = 20;
int* best = winner(&nour, &omar);
*best += 100;
std::cout << nour << " " << omar;`),
      solution: program(cpp`int* winner(int* a, int* b) {
  if (*a >= *b) {
    return a;
  }
  return b;
}`, cpp`int nour = 30;
int omar = 20;
int* best = winner(&nour, &omar);
*best += 100;
std::cout << nour << " " << omar;`),
      hints: [t('The return type is a pointer too: `int* winner(int* a, int* b)`', 'اللي بيرجع pointer برضه: `int* winner(int* a, int* b)`'), t('Compare the values `*a` and `*b`, but return `a` or `b`.', 'قارن القيم `*a` و`*b`، بس رجّع `a` أو `b`.')],
      check: { cases: [{ output: '130 20' }], calls: [{ code: 'int x = 1; int y = 5; *winner(&x, &y) = 0; int z = 3; int w = 3; *winner(&z, &w) = 9; std::cout << x << y << z << w;', prints: '1093' }] },
      done: t('You gave back **which one**, not only how much. That is what pointers are for.', 'إنت رجّعت **أنهي واحد**، مش كام بس. وده بالظبط شغل الـ pointers.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`&x` is the address of `x`.', '`&x` عنوان `x`.'),
        t('`int* p` is a box that holds the address of an `int`.', '`int* p` صندوق شايل عنوان `int`.'),
        t('`*p` is the box at that address, to read or to change.', '`*p` الصندوق اللي في العنوان ده، تقراه أو تغيّره.'),
        t('Prefer a reference. Take a pointer when "nothing" or "another one" must be possible.', 'فضّل الـ reference. وخد pointer لو لازم ينفع "ولا حاجة" أو "واحد تاني".'),
      ],
      next: t('Next: a note without an address, and a note to a house that was torn down.', 'اللي جاي: ورقة من غير عنوان، وورقة لبيت اتهد.'),
    },
  ],
};
