import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const viewsLesson: Lesson = {
  id: 'c15-views',
  title: t('A window, not a copy', 'شباك مش نسخة'),
  shortTitle: 'string_view & span',
  goal: t('Look at parts of texts and lists without copying them, and know the danger.', 'بص على أجزاء من نصوص وقوايم من غير نسخ، واعرف الخطر فين.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Just looking', 'بنتفرج بس'),
      body: p(
        [
          'You want to show a friend one line in a book. Do you copy the page by hand? You put your fingers on it: "from here to here".',
          '- `std::string_view`: fingers on a piece of **text**\n- `std::span<T>`: fingers on a piece of a **row**: vector, `std::array` or plain array',
          'Inside there are only two things: where it starts, and how long it is. That costs the same for ten letters as for ten million. But the book has to stay open: a view **owns nothing**.',
        ],
        [
          'عايز توري صاحبك سطر في كتاب. هتنقل الصفحة بإيدك؟ هتحط صوابعك عليها: "من هنا لهنا".',
          '- `std::string_view`: صوابعك على حتة **نص**\n- `std::span<T>`: صوابعك على حتة من **صف**: ‏vector أو `std::array` أو array عادية',
          'جواها حاجتين بس: بتبدأ منين، وطولها كام. ودي نفس التكلفة لعشر حروف أو عشرة مليون. بس الكتاب لازم يفضل مفتوح: الـ view **مش مالكة حاجة**.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Move the fingers', 'حرّك صوابعك'),
      body: t('`remove_prefix` moves the first finger, `remove_suffix` the second. The text itself does not change.', '`remove_prefix` بتحرّك الصباع الأول، و`remove_suffix` التاني. والنص نفسه مابيتغيرش.'),
      code: program('', cpp`std::string line = "   name = Mona  ";
std::string_view v = line;

while (v.starts_with(' ')) v.remove_prefix(1);
while (v.ends_with(' ')) v.remove_suffix(1);
std::cout << "[" << v << "]\n";

std::size_t at = v.find('=');
std::cout << "[" << v.substr(at + 2) << "]\n";
std::cout << line.size();`, 'string', 'string_view'),
      after: t('`substr` of a `std::string` makes a new text. `substr` of a `string_view` only moves the fingers.', '`substr` بتاعة `std::string` بتعمل نص جديد. و`substr` بتاعة `string_view` بتحرّك الصوابع بس.'),
    },
    {
      id: 'param',
      kind: 'watch',
      title: t('The best use: parameters', 'أحسن استخدام: الـ parameters'),
      body: t('A function that only reads text takes a `std::string_view`, by value. It accepts everything.', 'دالة بتقرا نص بس تاخد `std::string_view`، ‏by value. وبتقبل أي حاجة.'),
      code: program(cpp`int count(std::string_view text, char c) {
  int n = 0;
  for (char x : text) {
    if (x == c) n++;
  }
  return n;
}`, cpp`std::string s = "banana";
std::cout << count(s, 'a') << count("panama", 'a') << count(std::string_view(s).substr(0, 3), 'a');`, 'string', 'string_view'),
      after: t('With `const std::string&`, `"panama"` would first be copied into a new `std::string`. Here nothing is copied at all.', 'مع `const std::string&`، ‏`"panama"` كانت هتتنسخ في `std::string` جديدة الأول. هنا مفيش أي نسخ.'),
    },
    {
      id: 'dangling',
      kind: 'predict',
      title: t('The book is closed', 'الكتاب اتقفل'),
      body: t('The function returns a view of its own text. Is this good?', 'الدالة بترجّع view على نص بتاعها هي. ده تمام؟'),
      code: program(cpp`std::string_view greeting(const std::string& name) {
  std::string text = "Hello " + name;
  return text;
}`, cpp`std::cout << greeting("Mona").size();`, 'string', 'string_view'),
      options: [
        { screen: '10', why: t('The **length** is stored in the view, so this happens to work. But the text is already gone. Print the view itself and you get garbage or a crash.', '**الطول** متخزن جوه الـ view، فالسطر ده شغال بالصدفة. بس النص راح خلاص. اطبع الـ view نفسها وهتلاقي زبالة أو crash.') },
        { screen: '0', why: t('The view does not notice that its text is gone.', 'الـ view مابتحسش إن النص بتاعها راح.') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('If only! The compiler lets it through.', 'يا ريت! الـ compiler بيعديها.') },
      ],
      answer: 0,
    },
    {
      id: 'rules',
      kind: 'idea',
      title: t('Three rules for views', 'تلات قواعد للـ views'),
      body: p(
        [
          '1. As a **parameter**: always good.\n2. As a **return value**: only if it points into something the caller owns (into a view it gave you, for example).\n3. **Stored** in a class or variable: only if you are sure that the owner lives longer.',
          'And never `std::string_view v = makeText();`: the text dies at the `;`.',
          'If you want to keep it, make a real text from it: `std::string mine(v);`. You have to say it on purpose, since it copies.',
        ],
        [
          '1. كـ **parameter**: دايمًا تمام.\n2. كـ **قيمة راجعة**: بس لو بتشاور على حاجة ملك اللي نادى (زي view هو اللي ادّاهالك).\n3. **متخزنة** في class أو متغير: بس لو متأكد إن المالك عايش أكتر منها.',
          'وعمرك ما تكتب `std::string_view v = makeText();`: النص بيموت عند الـ `;`.',
          'ولو عايز تحتفظ بيه، اعمل منه نص حقيقي: `std::string mine(v);`. ولازم تقولها بنفسك، لأنها بتنسخ.',
        ],
      ),
    },
    {
      id: 'span',
      kind: 'watch',
      title: t('The same for rows', 'نفس الحاجة للصفوف'),
      body: t('One function for all three kinds of rows. And with `std::span<int>` it can change them.', 'دالة واحدة للتلات أنواع من الصفوف. ومع `std::span<int>` تقدر تغيّر فيهم.'),
      code: program(cpp`int total(std::span<const int> row) {
  int sum = 0;
  for (int x : row) sum += x;
  return sum;
}

void clear(std::span<int> row) {
  for (int& x : row) x = 0;
}`, cpp`std::vector<int> v{1, 2, 3, 4};
std::array<int, 3> a{5, 5, 5};
int plain[2] = {7, 8};
std::cout << total(v) << " " << total(a) << " " << total(plain) << "\n";

clear(std::span<int>(v).first(2));
for (int x : v) std::cout << x << " ";`, 'array', 'span', 'vector'),
      after: t('`first(n)`, `last(n)`, `subspan(from, n)` cut out a piece. `const int` in the brackets means: only look.', '`first(n)` و`last(n)` و`subspan(from, n)` بيقطعوا حتة. و`const int` جوه الأقواس معناها: بص بس.'),
    },
    {
      id: 'split',
      kind: 'code',
      mode: 'write',
      title: t('Split without copying', 'قسّم من غير نسخ'),
      body: t('Write `split(text, separator)`: a `std::vector<std::string_view>` with the parts between the separators, empty ones too. Expected: `[a][bc][][d]`.', 'اكتب `split(text, separator)`: ‏`std::vector<std::string_view>` فيها الأجزاء اللي بين الفواصل، والفاضية كمان. المتوقع: `[a][bc][][d]`.'),
      start: program(cpp`std::vector<std::string_view> split(std::string_view text, char separator) {
  return {};
}`, cpp`std::string line = "a,bc,,d";
for (std::string_view part : split(line, ',')) std::cout << "[" << part << "]";`, 'string', 'string_view', 'vector'),
      solution: program(cpp`std::vector<std::string_view> split(std::string_view text, char separator) {
  std::vector<std::string_view> parts;
  while (true) {
    std::size_t at = text.find(separator);
    parts.push_back(text.substr(0, at));
    if (at == std::string_view::npos) return parts;
    text.remove_prefix(at + 1);
  }
}`, cpp`std::string line = "a,bc,,d";
for (std::string_view part : split(line, ',')) std::cout << "[" << part << "]";`, 'string', 'string_view', 'vector'),
      hints: [t('In a loop: `find` the separator, take `text.substr(0, at)`, then `text.remove_prefix(at + 1)`.', 'في loop: ‏`find` للفاصل، وخد `text.substr(0, at)`، وبعدها `text.remove_prefix(at + 1)`.'), t('If `find` returns `npos`, that was the last part. `substr(0, npos)` is simply everything.', 'لو `find` رجّعت `npos` يبقى ده آخر جزء. و`substr(0, npos)` هي كله ببساطة.')],
      check: { cases: [{ output: '[a][bc][][d]' }], calls: [{ code: 'std::cout << split("", \',\').size() << split("x", \',\').size() << split("1-2-", \'-\').size() << split("ab cd", \' \')[1];', prints: '113cd' }] },
      done: t('The parts point into `line`: as long as `line` lives, that is the fastest way there is.', 'الأجزاء بتشاور جوه `line`: وطول ما `line` عايشة، دي أسرع طريقة موجودة.'),
    },
    {
      id: 'window',
      kind: 'code',
      mode: 'build',
      title: t('The warmest three days', 'أدفى تلات أيام'),
      body: t('Write `warmest(days, n)`: takes a `std::span<const int>` and returns the piece of `n` days in a row with the highest sum, as a `std::span<const int>` too (the first one in case of a tie). `n` always fits. Expected: `30 34 31`.', 'اكتب `warmest(days, n)`: بتاخد `std::span<const int>` وبترجّع الـ `n` أيام اللي ورا بعض ومجموعهم أعلى، وبرضه كـ `std::span<const int>` (ولو تساوى، أول واحدة). و`n` دايمًا مناسبة. المتوقع: `30 34 31`.'),
      start: program('', cpp`std::vector<int> days{22, 25, 30, 34, 31, 20, 28};
for (int t : warmest(days, 3)) std::cout << t << " ";`, 'span', 'vector'),
      solution: program(cpp`int sum(std::span<const int> row) {
  int total = 0;
  for (int x : row) total += x;
  return total;
}

std::span<const int> warmest(std::span<const int> days, std::size_t n) {
  std::span<const int> best = days.first(n);
  for (std::size_t from = 1; from + n <= days.size(); from++) {
    std::span<const int> now = days.subspan(from, n);
    if (sum(now) > sum(best)) best = now;
  }
  return best;
}`, cpp`std::vector<int> days{22, 25, 30, 34, 31, 20, 28};
for (int t : warmest(days, 3)) std::cout << t << " ";`, 'span', 'vector'),
      hints: [t('Start with `days.first(n)`, then try every `days.subspan(from, n)`.', 'ابدأ بـ `days.first(n)`، وبعدها جرّب كل `days.subspan(from, n)`.'), t('A little helper `sum(std::span<const int>)` makes it readable.', 'دالة مساعدة صغيرة `sum(std::span<const int>)` بتخليها مقروءة.')],
      check: { cases: [{ output: '30 34 31 ' }], calls: [{ code: 'int a[]{5, 1, 5, 1}; auto w = warmest(a, 2); std::cout << w.size() << w[0] << w[1] << warmest(a, 4).size() << (&warmest(a, 1)[0] == &a[0]);', prints: '25141' }] },
      done: t('Returning the view is fine here: the days belong to the caller.', 'إنك ترجّع view هنا تمام: الأيام ملك اللي نادى.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`std::string_view` for text you only read, `std::span` for rows.', '`std::string_view` للنص اللي بتقراه بس، و`std::span` للصفوف.'),
        t('Pass them **by value**, they are tiny.', 'ابعتهم **by value**، دول صغيرين جدًا.'),
        t('They own nothing: the owner must live longer.', 'مش مالكين حاجة: المالك لازم يعيش أكتر.'),
        t('To keep the text: `std::string mine(v);`', 'عشان تحتفظ بالنص: `std::string mine(v);`'),
      ],
      next: t('Next: a box that holds one of several types.', 'اللي جاي: علبة فيها نوع من كذا نوع.'),
    },
  ],
};
