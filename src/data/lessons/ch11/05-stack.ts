import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const stackQueue: Lesson = {
  id: 'c11-stack',
  title: t('Who is next?', 'مين اللي عليه الدور؟'),
  shortTitle: 'stack, queue & priority_queue',
  goal: t('Serve the last one, the first one, or the most important one.', 'اخدم آخر واحد، أو أول واحد، أو الأهم.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Plates, a bakery, an emergency room', 'أطباق، وفرن عيش، وطوارئ'),
      body: p(
        [
          'Three ways of deciding who comes next:',
          '- **stack**, a pile of plates: you take the one you put down **last**. Undo works like this.\n- **queue**, the line at the bakery: whoever came **first** is served first.\n- **priority_queue**, the emergency room: the most **urgent** case, no matter when it arrived.',
          'All three deliberately let you do little: in, look, out. No loop, no `[ ]`. Less can also go wrong that way, and whoever reads your code knows at once what is going on.',
        ],
        [
          '3 طرق تقرر مين الجاي:',
          '- **stack**، كومة أطباق: بتاخد **آخر** واحد حطيته. الـ undo شغال كده.\n- **queue**، طابور العيش: اللي جه **الأول** يتخدم الأول.\n- **priority_queue**، الطوارئ: الحالة **الأخطر**، مهما كان جه إمتى.',
          'التلاتة قاصدين يسيبولك حاجات قليلة: دخّل، بص، طلّع. لا loop ولا `[ ]`. وكده الغلط أقل، واللي يقرا كودك هيفهم على طول إيه اللي بيحصل.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('The same three guests', 'نفس التلات ضيوف'),
      body: t('1, 2, 3 go in. Watch in which order they come out.', '1 و2 و3 بيدخلوا. اتفرج بيطلعوا بأنهي ترتيب.'),
      code: program('', cpp`std::stack<int> s;
std::queue<int> q;
for (int i = 1; i <= 3; i++) {
  s.push(i);
  q.push(i);
}
while (!s.empty()) {
  std::cout << s.top() << q.front() << " ";
  s.pop();
  q.pop();
}`, 'queue', 'stack'),
      after: t('Stack: `top()`. Queue: `front()` (and `back()`). And `pop()` returns **nothing**: look first, then remove.', 'الـ stack: ‏`top()`. والـ queue: ‏`front()` (و`back()`). و`pop()` مش بترجّع **حاجة**: بص الأول وبعدها شيل.'),
    },
    {
      id: 'pop',
      kind: 'predict',
      title: t('Take it out', 'طلّعه'),
      body: t('In many other languages this works.', 'في لغات تانية كتير ده بيشتغل.'),
      code: program('', cpp`std::stack<int> s;
s.push(7);
int x = s.pop();
std::cout << x;`, 'stack'),
      options: [
        { screen: '7', why: t('Not in C++. `pop` is `void`.', 'مش في ‎C++‎. ‏`pop` نوعها `void`.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('`pop()` returns nothing. You write `int x = s.top(); s.pop();`.', '`pop()` مش بترجّع حاجة. بتكتب `int x = s.top(); s.pop();`.') },
        { screen: '0', why: t('Nothing is quietly turned into 0.', 'مفيش حاجة بتتحول 0 في السر.') },
      ],
      answer: 1,
    },
    {
      id: 'brackets',
      kind: 'code',
      mode: 'write',
      title: t('Do the brackets match?', 'الأقواس مظبوطة؟'),
      body: t('Every editor does this. Write `balanced(text)` for `( )` and `[ ]`: an opening bracket goes onto the stack; a closing one has to match the top.\n\nExpected: `1 0 0`.', 'كل editor بيعمل ده. اكتب `balanced(text)` لـ `( )` و`[ ]`: قوس بيفتح يتحط على الـ stack، وقوس بيقفل لازم يناسب اللي فوق.\n\nالمتوقع: `1 0 0`.'),
      start: program(cpp`bool balanced(const std::string& text) {
  std::stack<char> open;
  for (char c : text) {

  }
  return true;
}`, 'std::cout << balanced("f(a[1])") << " " << balanced("(]") << " " << balanced("(()");', 'stack', 'string'),
      solution: program(cpp`bool balanced(const std::string& text) {
  std::stack<char> open;
  for (char c : text) {
    if (c == '(' || c == '[') {
      open.push(c);
    } else if (c == ')' || c == ']') {
      char wanted = c == ')' ? '(' : '[';
      if (open.empty() || open.top() != wanted) return false;
      open.pop();
    }
  }
  return open.empty();
}`, 'std::cout << balanced("f(a[1])") << " " << balanced("(]") << " " << balanced("(()");', 'stack', 'string'),
      hints: [t('For a closing bracket: is the stack empty, or does something else lie on top? Then `return false;`.', 'مع القوس اللي بيقفل: الـ stack فاضية، أو اللي فوق حاجة تانية؟ يبقى `return false;`.'), t('If it fits: `open.pop();`', 'لو مناسب: `open.pop();`'), t('At the end nothing may be left: `return open.empty();`', 'وفي الآخر ماينفعش يفضل حاجة: `return open.empty();`')],
      check: { cases: [{ output: '1 0 0' }], calls: [{ code: 'std::cout << balanced("") << balanced(")") << balanced("([)]") << balanced("[()()]") << balanced("abc");', prints: '10011' }] },
      done: t('The last one opened is the first one to be closed. Whenever you hear that sentence, think of a stack.', 'آخر واحد اتفتح هو أول واحد يتقفل. كل ما تسمع الجملة دي، فكّر في stack.'),
    },
    {
      id: 'empty',
      kind: 'code',
      mode: 'fix',
      title: t('Nobody in line', 'محدش في الطابور'),
      body: t('`front()` and `top()` on an empty container are undefined behaviour. Serve only while somebody is there. Expected: `A B closed`.', '`front()` و`top()` على حاجة فاضية undefined behaviour. اخدم بس طول ما فيه حد. المتوقع: `A B closed`.'),
      start: program('', cpp`std::queue<char> line;
line.push('A');
line.push('B');
for (int i = 0; i < 3; i++) {
  std::cout << line.front() << " ";
  line.pop();
}
std::cout << "closed";`, 'queue'),
      solution: program('', cpp`std::queue<char> line;
line.push('A');
line.push('B');
while (!line.empty()) {
  std::cout << line.front() << " ";
  line.pop();
}
std::cout << "closed";`, 'queue'),
      hints: [t('`while (!line.empty())`', '`while (!line.empty())`')],
      check: { cases: [{ output: 'A B closed' }] },
      done: t('`while (!q.empty())`, look, `pop`. The three always belong together.', '`while (!q.empty())` وبص و`pop`. التلاتة دايمًا مع بعض.'),
    },
    {
      id: 'priority',
      kind: 'idea',
      title: t('The most important first', 'الأهم الأول'),
      body: p(
        [
          '`std::priority_queue<int>` always has the **biggest** on top. Pairs are handy: `{priority, name}`, because pairs compare the first value first.',
          'You want the **smallest** on top? The type becomes a bit longer: `std::priority_queue<int, std::vector<int>, std::greater<int>>`. "Store it in a vector, and turn the comparison around."',
        ],
        [
          '`std::priority_queue<int>` دايمًا **الأكبر** فوق. والـ pairs مفيدة هنا: `{priority, name}`، لأن الـ pairs بتقارن أول قيمة الأول.',
          'عايز **الأصغر** فوق؟ النوع هيطول شوية: `std::priority_queue<int, std::vector<int>, std::greater<int>>`. يعني "خزّن في vector، واقلب المقارنة".',
        ],
      ),
      code: program('', cpp`std::priority_queue<std::pair<int, std::string>> er;
er.push({2, "cough"});
er.push({9, "heart"});
er.push({5, "broken arm"});
while (!er.empty()) {
  std::cout << er.top().second << "\n";
  er.pop();
}
std::priority_queue<int, std::vector<int>, std::greater<int>> small;
for (int x : {8, 3, 5}) small.push(x);
std::cout << small.top();`, 'functional', 'queue', 'string', 'utility', 'vector'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('In and out, mixed', 'داخل طالع مع بعض'),
      body: t('Follow it with your finger.', 'امشي معاها بصباعك.'),
      code: program('', cpp`std::priority_queue<int> pq;
pq.push(4);
pq.push(9);
std::cout << pq.top();
pq.pop();
pq.push(6);
pq.push(1);
while (!pq.empty()) {
  std::cout << pq.top();
  pq.pop();
}`, 'queue'),
      options: [
        { screen: '9641', why: t('9 goes out first. Of 4, 6 and 1, the biggest comes each time.', '9 بتطلع الأول. ومن 4 و6 و1 بيطلع الأكبر كل مرة.') },
        { screen: '9461', why: t('That would be the order in which they came in. That is the job of a queue.', 'ده ترتيب الدخول. ودي شغلة الـ queue.') },
        { screen: '4961', why: t('The biggest stands on top right from the start.', 'الأكبر واقف فوق من أول لحظة.') },
      ],
      answer: 0,
    },
    {
      id: 'undo',
      kind: 'code',
      mode: 'write',
      title: t('Undo', 'رجوع خطوة'),
      body: t('Write a small editor. Every input word is added to the text, but `undo` takes away the last one (and does nothing if there is none). Print the words that are left, in the order they were written.\n\nWith `one two undo three`: `one three`.', 'اكتب editor صغير. كل كلمة في الـ input بتتضاف، بس `undo` بتشيل آخر واحدة (ولو مفيش مابتعملش حاجة). واطبع الكلمات اللي فضلت بترتيب كتابتها.\n\nمع `one two undo three`: ‏`one three`.'),
      start: program('', cpp`std::stack<std::string> words;
std::string word;
while (std::cin >> word) {

}

`, 'stack', 'string'),
      solution: program('', cpp`std::stack<std::string> words;
std::string word;
while (std::cin >> word) {
  if (word != "undo") {
    words.push(word);
  } else if (!words.empty()) {
    words.pop();
  }
}

std::stack<std::string> turned;
while (!words.empty()) {
  turned.push(words.top());
  words.pop();
}
while (!turned.empty()) {
  std::cout << turned.top() << " ";
  turned.pop();
}`, 'stack', 'string'),
      input: 'one two undo three\n',
      hints: [t('For `undo`: only `pop` if it is not empty.', 'مع `undo`: اعمل `pop` بس لو مش فاضية.'), t('A stack comes out backwards. Pour it into a second stack, then it is the right way round again.', 'الـ stack بتطلع بالعكس. صبّها في stack تانية، وهترجع مظبوطة.')],
      check: { cases: [{ input: 'one two undo three\n', output: 'one three' }, { input: 'undo a b undo undo undo c\n', output: 'c' }, { input: 'x y z\n', output: 'x y z' }] },
      done: t('Turning something around with a second stack is an old trick. If you often need to walk through all of it, a vector with `push_back` and `pop_back` is the better stack.', 'إنك تقلب حاجة بـ stack تانية حيلة قديمة. ولو كتير بتحتاج تلف عليهم كلهم، يبقى vector بـ `push_back` و`pop_back` هو stack أحسن.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`stack`: the last one in comes out first, `top()`.', '`stack`: آخر داخل أول طالع، `top()`.'),
        t('`queue`: the first one in comes out first, `front()`.', '`queue`: أول داخل أول طالع، `front()`.'),
        t('`priority_queue`: the biggest first.', '`priority_queue`: الأكبر الأول.'),
        t('Check `empty()`, look, then `pop()`.', 'اتأكد بـ `empty()`، بص، وبعدها `pop()`.'),
      ],
      next: t('Next: why some code is fast with ten items and dies with a million.', 'اللي جاي: ليه فيه كود سريع مع 10 عناصر وبيموت مع مليون.'),
    },
  ],
};
