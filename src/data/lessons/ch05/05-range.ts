import type { Lesson } from '../types.ts';
import { mainWith, p, t } from '../write.ts';

const main = mainWith('vector');
const words = mainWith('string', 'vector');

export const rangeFor: Lesson = {
  id: 'c5-range',
  title: t('for each: a loop without numbers', 'loop من غير أرقام'),
  shortTitle: 'Range-based for',
  goal: t('Visit every item of a list without an index you could get wrong.', 'عدّي على كل عنصر من غير رقم ممكن تغلط فيه.'),
  xp: 55,
  steps: [
    {
      id: 'watch',
      kind: 'watch',
      title: t('One by one', 'واحد واحد'),
      body: t('No `i`, no size, no `<`. Watch `price` take each value in turn.', 'مفيش `i` ولا عدد ولا `<`. بص على `price` وهي بتاخد القيم واحدة ورا التانية.'),
      code: main`
std::vector<int> prices = {20, 5, 12};
int total = 0;
for (int price : prices) {
  total += price;
}
std::cout << total;`,
      after: t('This is called a **range-based for**. It cannot start in the wrong place or run too far.', 'ده اسمه **range-based for**. مستحيل يبدأ غلط أو يعدّي النهاية.'),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      title: t('Read it as a sentence', 'اقراه كأنه جملة'),
      body: t('"For each int `price` in `prices`."', '"لكل int اسمه `price` جوه `prices`."'),
      parts: [
        { code: 'for (', name: t('Repeat', 'كرر'), says: t('The same word as before, but no `;` inside.', 'نفس كلمة زمان، بس من غير `;` جواها.') },
        { code: 'int price', name: t('This round\'s item', 'عنصر اللفة دي'), says: t('A new variable in every round. Name it as **one** thing: `price`, `name`, `student`.', 'متغير جديد كل لفة. سمّيه **مفرد**: `price` أو `name` أو `student`.') },
        { code: ' : ', name: t('"in"', '"من"'), says: t('Read the colon as "in".', 'اقرا النقطتين كأنهم "من" أو "جوه".') },
        { code: 'prices)', name: t('The whole list', 'القايمة كلها'), says: t('A vector, an array, a `std::string`, even `{1, 2, 3}`.', 'vector أو array أو `std::string`، وحتى `{1, 2, 3}`.') },
      ],
    },
    {
      id: 'longest',
      kind: 'code',
      mode: 'write',
      title: t('The longest word', 'أطول كلمة'),
      body: t('Print the longest word in the list. If two are equally long, the first one wins. Here: `elephant`.', 'اطبع أطول كلمة في القايمة. ولو اتنين نفس الطول، الأولى تكسب. هنا: `elephant`.'),
      start: words`
std::vector<std::string> animals = {"cat", "elephant", "dog", "antelope"};
std::string longest;
// For each animal...
`,
      solution: words`
std::vector<std::string> animals = {"cat", "elephant", "dog", "antelope"};
std::string longest;
for (std::string animal : animals) {
  if (animal.size() > longest.size()) {
    longest = animal;
  }
}
std::cout << longest;`,
      hints: [t('`for (std::string animal : animals)`', '`for (std::string animal : animals)`'), t('King of the hill again: compare `.size()`, and keep the longer one.', 'لعبة الملك تاني: قارن `.size()` وخلي الأطول.')],
      check: { cases: [{ output: 'elephant' }], uses: [{ code: ': animals', say: t('Use the new loop: `for (... : animals)`.', 'استخدم الـ loop الجديدة: `for (... : animals)`.') }] },
      done: t('An empty text has size 0, so the first word always becomes king. Starting empty is safe here.', 'النص الفاضي طوله 0، فأول كلمة دايمًا هتبقى الملك. البداية بالفاضي هنا أمان.'),
    },
    {
      id: 'copy',
      kind: 'predict',
      title: t('A 10 for everyone?', '10 لكل الناس؟'),
      body: t('The teacher is feeling generous.', 'المدرس حاسس بالكرم.'),
      code: main`
std::vector<int> marks = {4, 6, 5};
for (int mark : marks) {
  mark = 10;
}
std::cout << marks[0] << " " << marks[1] << " " << marks[2];`,
      options: [
        { screen: '10 10 10', why: t('`mark` is a **copy** of each item. Writing in the copy does not touch the list.', '`mark` **نسخة** من كل عنصر. لو كتبت في النسخة، القايمة مش هتحس.') },
        { screen: '4 6 5', why: t('Just like a function parameter without `&`: you changed a copy, and it was thrown away at the end of the round.', 'زي parameter من غير `&`: غيّرت نسخة، وبتترمي في آخر اللفة.') },
      ],
      answer: 1,
    },
    {
      id: 'reference',
      kind: 'code',
      mode: 'fix',
      title: t('Now really change them', 'دلوقتي غيّرهم بجد'),
      body: t('Prices should go up by 5: `15 25 35 `. One character is missing.', 'الأسعار المفروض تزيد 5: `15 25 35 `. ناقص حرف واحد.'),
      start: main`
std::vector<int> prices = {10, 20, 30};
for (int price : prices) {
  price += 5;
}
for (int price : prices) {
  std::cout << price << " ";
}`,
      solution: main`
std::vector<int> prices = {10, 20, 30};
for (int& price : prices) {
  price += 5;
}
for (int price : prices) {
  std::cout << price << " ";
}`,
      hints: [t('The same `&` you met in functions: another name for the original.', 'نفس الـ `&` اللي شفتها في الدوال: اسم تاني للأصل.')],
      check: { cases: [{ output: '15 25 35' }] },
      done: t('Step through it and look at the arrow in Memory: `price` points at a different box each round.', 'امشي فيها خطوة خطوة وبص على السهم في الذاكرة: `price` بتشاور على صندوق مختلف كل لفة.'),
    },
    {
      id: 'three',
      kind: 'idea',
      title: t('Which one do I write?', 'أكتب أنهي واحدة؟'),
      body: p(
        [
          'The same three choices as function parameters:',
          '- `for (int x : v)` copies. Good for small things like numbers.\n- `for (int& x : v)` changes the originals.\n- `for (const std::string& x : v)` only reads, without copying. Good for text and anything big.',
          'Lazy but fine: let `auto` find the type. `for (const auto& x : v)` is probably the most common loop in modern C++.',
        ],
        [
          'نفس الـ 3 اختيارات بتوع الـ parameters:',
          '- `for (int x : v)` بتنسخ. حلوة للحاجات الصغيرة زي الأرقام.\n- `for (int& x : v)` بتغيّر الأصل.\n- `for (const std::string& x : v)` بتقرا بس من غير نسخ. حلوة للنصوص وأي حاجة كبيرة.',
          'وفيه حل للكسلانين وهو تمام جدًا: خلي `auto` تجيب النوع. `for (const auto& x : v)` غالبًا أكتر loop منتشرة في C++ الحديثة.',
        ],
      ),
      code: words`
std::vector<std::string> team = {"Nour", "Omar"};
for (auto& name : team) {
  name += "!";
}
for (const auto& name : team) {
  std::cout << name << "\n";
}`,
    },
    {
      id: 'vowels',
      kind: 'code',
      mode: 'write',
      title: t('Text is a list too', 'النص كمان قايمة'),
      body: t('A `std::string` is a list of `char`. Read a word and print it with a `*` in place of every `a`. For `banana` print `b*n*n*`.', 'الـ `std::string` قايمة من `char`. اقرا كلمة واطبعها و`*` مكان كل `a`. مع `banana` اطبع `b*n*n*`.'),
      start: mainWith('string')`
std::string word;
std::cin >> word;
`,
      input: 'banana',
      solution: mainWith('string')`
std::string word;
std::cin >> word;
for (char& c : word) {
  if (c == 'a') {
    c = '*';
  }
}
std::cout << word;`,
      hints: [t('`for (char& c : word)`. The `&` lets you change the letters.', '`for (char& c : word)`. الـ `&` بتخليك تغيّر الحروف.'), t('A single character takes single quotes: `\'a\'`.', 'الحرف الواحد بياخد quotes مفردة: `\'a\'`.')],
      check: { cases: [{ input: 'banana', output: 'b*n*n*' }, { input: 'cherry', output: 'cherry' }, { input: 'aa', output: '**' }], uses: [{ code: ': word', say: t('Loop over the letters with `for (... : word)`.', 'لف على الحروف بـ `for (... : word)`.') }] },
      done: t('You could also print `*` instead of changing the word. Then a plain `char c` is enough.', 'ممكن كمان تطبع `*` بدل ما تغيّر الكلمة، وساعتها `char c` عادية كفاية.'),
    },
    {
      id: 'when-index',
      kind: 'code',
      mode: 'fix',
      title: t('When you still need i', 'إمتى لسه محتاج i'),
      body: t('This loop knows the item but not its **position**. The same problem comes up when you need neighbours (`v[i]` and `v[i + 1]`), want to go backwards, or walk over two lists at once.\n\nPrint the recipe with numbers:\n\n`1. mix`\n`2. bake`\n`3. eat`', 'الـ loop دي عارفة العنصر، بس مش عارفة **مكانه**. ونفس المشكلة لو محتاج الجيران (`v[i]` و`v[i + 1]`)، أو عايز تمشي بالعكس، أو على قايمتين مع بعض.\n\nاطبع الوصفة بأرقام:\n\n`1. mix`\n`2. bake`\n`3. eat`'),
      start: words`
std::vector<std::string> steps = {"mix", "bake", "eat"};
for (const auto& step : steps) {
  std::cout << step << "\n";
}`,
      solution: words`
std::vector<std::string> steps = {"mix", "bake", "eat"};
for (std::size_t i = 0; i < steps.size(); i++) {
  std::cout << i + 1 << ". " << steps[i] << "\n";
}`,
      hints: [t('Two good ways: go back to the usual `for` with `i`, or keep this loop and count in a variable next to it.', 'فيه طريقتين حلوين: ارجع للـ `for` العادية بـ `i`، أو سيب الـ loop دي وعدّ في متغير جنبها.')],
      check: { cases: [{ output: '1. mix\n2. bake\n3. eat' }], uses: [{ code: 'for', say: t('Let a loop print the lines.', 'خلي loop هي اللي تطبع السطور.') }] },
      done: t('Start with `for each`. Go back to `i` only when the position matters.', 'ابدأ بالـ `for each`، وارجع لـ `i` بس لما رقم المكان يفرق.'),
    },
    {
      id: 'growing',
      kind: 'code',
      mode: 'fix',
      title: t('Do not saw the branch', 'ماتقطعش الفرع اللي قاعد عليه'),
      body: t('We want to add the double of every number at the end: `1 2 3 2 4 6 `. But the loop walks over a list that changes under its feet.', 'عايزين نضيف ضعف كل رقم في الآخر: `1 2 3 2 4 6 `. بس الـ loop ماشية على قايمة بتتغير تحت رجليها.'),
      start: main`
std::vector<int> numbers = {1, 2, 3};
for (int n : numbers) {
  numbers.push_back(n * 2);
}
for (int n : numbers) {
  std::cout << n << " ";
}`,
      solution: main`
std::vector<int> numbers = {1, 2, 3};
std::vector<int> doubled;
for (int n : numbers) {
  doubled.push_back(n * 2);
}
for (int n : doubled) {
  numbers.push_back(n);
}
for (int n : numbers) {
  std::cout << n << " ";
}`,
      hints: [t('Collect the new numbers in a second vector.', 'اجمع الأرقام الجديدة في vector تاني.'), t('When that loop is over, add them to the first one.', 'ولما الـ loop دي تخلص، ضيفهم للأولى.')],
      check: { cases: [{ output: '1 2 3 2 4 6' }] },
      done: t('Rule: while a range-based for walks over a list, do not add to it or remove from it. Changing the **values** is fine.', 'القاعدة: طول ما الـ range-based for ماشية على قايمة، ماتضيفش فيها ولا تشيل منها. تغيير **القيم** عادي.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`for (int x : v)` means "for each x in v".', '`for (int x : v)` يعني "لكل x جوه v".'),
        t('Plain copies, `&` changes, `const &` reads without copying.', 'العادية بتنسخ، و`&` بتغيّر، و`const &` بتقرا من غير نسخ.'),
        t('It works on vectors, arrays and text.', 'شغالة على الـ vectors والـ arrays والنصوص.'),
        t('Need the position? Go back to `i`.', 'محتاج رقم المكان؟ ارجع لـ `i`.'),
      ],
      next: t('Next: functions that take lists and give lists back.', 'اللي جاي: دوال بتاخد قوايم وبترجع قوايم.'),
    },
  ],
};
