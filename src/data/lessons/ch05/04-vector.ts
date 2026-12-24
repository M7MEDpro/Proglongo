import type { Lesson } from '../types.ts';
import { mainWith, p, t } from '../write.ts';

const main = mainWith('vector');

export const vectors: Lesson = {
  id: 'c5-vector',
  title: t('vector: a list that grows', 'الـ vector: قايمة بتكبر'),
  shortTitle: 'vector',
  goal: t('Use the list C++ programmers reach for first.', 'استخدم القايمة اللي أي مبرمج C++ بيبدأ بيها.'),
  xp: 65,
  steps: [
    {
      id: 'why',
      kind: 'idea',
      title: t('A shopping list has no size', 'قايمة الطلبات ملهاش عدد'),
      body: p(
        [
          'Before you go shopping, how many things will be on the list? You do not know. You add one, remember another, and cross one off.',
          'An array cannot do that: its size is fixed before the program starts. A **`std::vector`** can. It starts empty or not, as you like, and grows whenever you add.',
          'The rule professionals use: **take a `vector` unless you have a reason not to.**',
        ],
        [
          'قبل ما تنزل تشتري، القايمة هيبقى فيها كام حاجة؟ مش عارف. بتضيف حاجة، وتفتكر حاجة، وتشطب حاجة.',
          'الـ array ماتعرفش تعمل كده: عددها ثابت من قبل ما البرنامج يبدأ. لكن **`std::vector`** تعرف. بتبدأ فاضية أو مليانة زي ما تحب، وتكبر كل ما تضيف.',
          'القاعدة عند المحترفين: **استخدم `vector` إلا لو عندك سبب.**',
        ],
      ),
    },
    {
      id: 'grow',
      kind: 'watch',
      title: t('Watch it grow', 'شوفها وهي بتكبر'),
      body: t('Look at **Memory** after each line. New boxes appear at the end and disappear from the end.', 'بص على **الذاكرة** بعد كل سطر. الصناديق بتظهر في الآخر وبتختفي من الآخر.'),
      code: mainWith('string', 'vector')`
std::vector<std::string> cart;
cart.push_back("milk");
cart.push_back("eggs");
cart.push_back("tea");
cart.pop_back();
std::cout << cart.size() << " things, last: " << cart.back();`,
      after: t('`push_back` adds at the end, `pop_back` removes from the end. The list keeps count by itself.', '`push_back` بتضيف في الآخر، و`pop_back` بتشيل من الآخر. والقايمة بتعدّ لوحدها.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('How to say it', 'بتتكتب إزاي'),
      body: t('"A vector **of** int." Read the `< >` as the word "of".', '"‏vector **من** int." اقرا الـ `< >` كأنها كلمة "من".'),
      parts: [
        { code: 'std::vector', name: t('A list', 'قايمة'), says: t('Needs `#include <vector>`.', 'محتاجة `#include <vector>`.') },
        { code: '<int>', name: t('Of what?', 'من إيه؟'), says: t('One type for all items. `<std::string>`, `<double>`, anything. There is no size here.', 'نوع واحد لكل العناصر. `<std::string>` أو `<double>` أو أي حاجة. ومفيش عدد هنا.') },
        { code: ' scores', name: t('Name', 'الاسم'), says: t('Stop here with a `;` and you get an empty list, ready to use. No rubbish inside.', 'لو وقفت هنا بـ `;` هتاخد قايمة فاضية وجاهزة، ومن غير أي زبالة.') },
        { code: ' = {90, 85}', name: t('First items', 'العناصر الأولى'), says: t('Optional. The list can still grow afterwards.', 'اختيارية. والقايمة تقدر تكبر بعدها عادي.') },
        { code: ';', name: t('Done', 'خلصنا'), says: t('And `scores[0]` works exactly like with arrays.', 'و`scores[0]` شغالة زي الـ arrays بالظبط.') },
      ],
    },
    {
      id: 'round-or-curly',
      kind: 'predict',
      title: t('Round or curly?', 'أقواس مدورة ولا معكوفة؟'),
      body: t('Same numbers, different brackets.', 'نفس الأرقام، بس الأقواس مختلفة.'),
      code: main`
std::vector<int> a(4, 7);
std::vector<int> b{4, 7};
std::cout << a.size() << " " << b.size();`,
      options: [
        { screen: '2 2', why: t('True for `{4, 7}`. With `( )` the first number is a count.', 'صح مع `{4, 7}`. إنما مع `( )` أول رقم هو العدد.') },
        { screen: '4 2', why: t('`(4, 7)` means "4 boxes, each holding 7". `{4, 7}` means "these two items: 4 and 7".', '`(4, 7)` يعني "4 صناديق، في كل واحد 7". و`{4, 7}` يعني "العنصرين دول: 4 و7".') },
        { screen: '4 4', why: t('Curly brackets list the items themselves.', 'الأقواس المعكوفة بتكتب جواها العناصر نفسها.') },
      ],
      answer: 1,
    },
    {
      id: 'collect',
      kind: 'code',
      mode: 'write',
      title: t('Until the user is done', 'لحد ما اليوزر يخلص'),
      body: t('Read numbers until a `0` comes. Keep them in a vector (without the 0). Then print how many there are, and the last one. For `4 8 15 0` print `3 15`.', 'اقرا أرقام لحد ما ييجي `0`. حطهم في vector (من غير الـ 0). وبعدها اطبع هما كام، وآخر واحد. مع `4 8 15 0` اطبع `3 15`.'),
      start: main`
std::vector<int> numbers;
int n = 0;
// Read and add until 0
`,
      input: '4 8 15 0',
      solution: main`
std::vector<int> numbers;
int n = 0;
std::cin >> n;
while (n != 0) {
  numbers.push_back(n);
  std::cin >> n;
}
std::cout << numbers.size() << " " << numbers.back();`,
      hints: [t('Read one before the loop. Inside: add it, then read the next.', 'اقرا واحد قبل الـ loop. وجواها: ضيفه، وبعدين اقرا اللي بعده.'), t('`numbers.push_back(n);` and at the end `numbers.back()`.', '`numbers.push_back(n);` وفي الآخر `numbers.back()`.')],
      check: { cases: [{ input: '4 8 15 0', output: '3 15' }, { input: '7 0', output: '1 7' }, { input: '-1 -2 -3 -4 0', output: '4 -4' }], uses: [{ code: 'push_back', say: t('Add each number to the vector with `push_back`.', 'ضيف كل رقم للـ vector بـ `push_back`.') }] },
      done: t('No array can do this. You did not know the count, and you did not need to.', 'مفيش array تعرف تعمل كده. إنت ماكنتش عارف العدد، ولا كنت محتاج تعرفه.'),
    },
    {
      id: 'empty-back',
      kind: 'code',
      mode: 'fix',
      title: t('Nothing to take', 'مفيش حاجة تتاخد'),
      body: t('The queue is empty, but the program still asks who is last. It should print `Nobody is waiting`. When there **is** somebody, it should print the last name.', 'الطابور فاضي، بس البرنامج لسه بيسأل مين الأخير. المفروض يطبع `Nobody is waiting`. ولو **فيه** حد، يطبع آخر اسم.'),
      start: mainWith('string', 'vector')`
std::vector<std::string> queue;
std::cout << queue.back();`,
      solution: mainWith('string', 'vector')`
std::vector<std::string> queue;
if (queue.empty()) {
  std::cout << "Nobody is waiting";
} else {
  std::cout << queue.back();
}`,
      hints: [t('`queue.empty()` answers true or false.', '`queue.empty()` بترد بـ true أو false.')],
      check: { cases: [{ output: 'Nobody is waiting' }], uses: [{ code: ['empty', 'size'], say: t('Ask the list whether it is empty.', 'اسأل القايمة هي فاضية ولا لأ.') }] },
      done: t('`.back()`, `.front()`, `.pop_back()` and `[0]` all need at least one item. Ask `.empty()` first.', '`.back()` و`.front()` و`.pop_back()` و`[0]` كلهم محتاجين عنصر واحد على الأقل. اسأل `.empty()` الأول.'),
    },
    {
      id: 'loop',
      kind: 'code',
      mode: 'write',
      title: t('Loop up to .size()', 'لف لحد .size()'),
      body: t('Double every price in the vector, then print them, each followed by a space: `10 24 6 `.', 'اضرب كل سعر في الـ vector في 2، وبعدها اطبعهم، وبعد كل واحد مسافة: `10 24 6 `.'),
      start: main`
std::vector<int> prices = {5, 12, 3};
`,
      solution: main`
std::vector<int> prices = {5, 12, 3};
for (std::size_t i = 0; i < prices.size(); i++) {
  prices[i] *= 2;
  std::cout << prices[i] << " ";
}`,
      hints: [t('`for (std::size_t i = 0; i < prices.size(); i++)`', '`for (std::size_t i = 0; i < prices.size(); i++)`'), t('`std::size_t` is the type of sizes: a whole number that is never negative.', '`std::size_t` هو نوع الأعداد والأحجام: رقم صحيح عمره ما يبقى سالب.')],
      check: { cases: [{ output: '10 24 6' }], uses: [{ code: 'prices.size()', say: t('Ask the list for its size instead of typing 3. Then the loop still works when the list grows.', 'اسأل القايمة عن عددها بدل ما تكتب 3. ساعتها الـ loop هتفضل شغالة لما القايمة تكبر.') }] },
      done: t('Add a fourth price to the braces and run again. The loop did not need to change.', 'ضيف سعر رابع في الأقواس وشغّل تاني. الـ loop ماحتاجتش أي تغيير.'),
    },
    {
      id: 'unsigned-trap',
      kind: 'predict',
      title: t('The size of nothing, minus one', 'عدد ولا حاجة، ناقص واحد'),
      body: t('A `size` can never be negative. So what is `0 - 1` for it?', 'الـ `size` عمره ما يبقى سالب. طب `0 - 1` عنده بكام؟'),
      code: main`
std::vector<int> list;
if (list.size() - 1 > 100) {
  std::cout << "huge";
} else {
  std::cout << "small";
}`,
      options: [
        { screen: 'small', why: t('On paper -1 is small. But this type has no minus numbers.', 'على الورق الـ -1 صغير. بس النوع ده مفيهوش أرقام سالبة أصلًا.') },
        { screen: 'huge', why: t('Going below 0 wraps around to the biggest number there is, about 18 quintillion. So write `i + 1 < list.size()` instead of `i < list.size() - 1`.', 'لما بينزل تحت الـ 0 بيلف ويبقى أكبر رقم ممكن، حوالي 18 وقدامها 18 صفر. عشان كده اكتب `i + 1 < list.size()` بدل `i < list.size() - 1`.') },
      ],
      answer: 1,
    },
    {
      id: 'undo',
      kind: 'code',
      mode: 'build',
      title: t('An undo button', 'زرار undo'),
      body: t('Read words until `done`. The word `undo` removes the last word you kept (if there is one). Anything else is added. Then print what is left, each followed by a space.\n\nFor `I like cats undo dogs done` print `I like dogs `.', 'اقرا كلمات لحد `done`. كلمة `undo` بتشيل آخر كلمة اتحفظت (لو فيه). وأي حاجة تانية بتتضاف. وبعدها اطبع اللي فاضل، وبعد كل كلمة مسافة.\n\nمع `I like cats undo dogs done` اطبع `I like dogs `.'),
      start: mainWith('string', 'vector')`
std::vector<std::string> words;
std::string word;
`,
      input: 'I like cats undo dogs done',
      solution: mainWith('string', 'vector')`
std::vector<std::string> words;
std::string word;
while (std::cin >> word) {
  if (word == "done") {
    break;
  }
  if (word == "undo") {
    if (!words.empty()) {
      words.pop_back();
    }
  } else {
    words.push_back(word);
  }
}
for (std::size_t i = 0; i < words.size(); i++) {
  std::cout << words[i] << " ";
}`,
      hints: [
        t('`while (std::cin >> word)` with a `break` when the word is `"done"`.', '`while (std::cin >> word)` ومعاها `break` لما الكلمة تبقى `"done"`.'),
        t('`undo` on an empty list must not call `pop_back()`.', 'لو القايمة فاضية، `undo` ماينفعش تنادي `pop_back()`.'),
      ],
      check: { cases: [{ input: 'I like cats undo dogs done', output: 'I like dogs' }, { input: 'undo undo hi done', output: 'hi' }, { input: 'a b undo undo c done', output: 'c' }] },
      done: t('Last in, first out. This idea is called a **stack**, and real undo buttons work this way.', 'اللي دخل آخر واحد بيخرج أول واحد. الفكرة دي اسمها **stack**، وزراير الـ undo الحقيقية شغالة كده.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::vector<int> v;` is an empty list that can grow.', '`std::vector<int> v;` قايمة فاضية تقدر تكبر.'),
        t('`push_back`, `pop_back`, `back`, `front`, `size`, `empty`, `clear`.', '`push_back` و`pop_back` و`back` و`front` و`size` و`empty` و`clear`.'),
        t('`(4, 7)` is four sevens. `{4, 7}` is a four and a seven.', '`(4, 7)` أربع سبعات. و`{4, 7}` أربعة وسبعة.'),
        t('Check `.empty()` before taking, and be careful with `size() - 1`.', 'اسأل `.empty()` قبل ما تاخد، وخد بالك من `size() - 1`.'),
      ],
      next: t('Next: a loop with no numbers in it at all.', 'اللي جاي: loop من غير ولا رقم.'),
    },
  ],
};
