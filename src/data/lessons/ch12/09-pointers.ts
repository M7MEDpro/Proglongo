import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

export const twoPointers: Lesson = {
  id: 'c12-window',
  title: t('Two fingers on one row', 'صباعين على نفس الصف'),
  shortTitle: 'Two pointers & sliding window',
  goal: t('Turn two nested loops into a single one.', 'حوّل اتنين loop جوه بعض لواحدة بس.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Do not start over every time', 'ماتبدأش من الأول كل مرة'),
      body: p(
        [
          'Many questions are about **pairs** or **stretches** of a row: "which two add up to 100?", "which 7 days in a row were the warmest?". The first idea is always two loops inside each other. With 100,000 numbers that is 10 billion steps.',
          'The trick: hold two positions, like two fingers on the row, and move them so that **neither ever goes back**. Then together they take at most `2 * n` steps.',
        ],
        [
          'أسئلة كتير بتبقى عن **اتنينات** أو عن **حتة ورا بعض** من صف: "أنهي اتنين مجموعهم 100؟"، "أنهي 7 أيام ورا بعض كانوا الأسخن؟". أول فكرة دايمًا اتنين loop جوه بعض. ومع 100,000 رقم دي 10 مليار خطوة.',
          'الحركة: امسك مكانين، كإنهم صباعين على الصف، وحرّكهم بحيث **محدش فيهم يرجع لورا أبدًا**. كده الاتنين مع بعض بياخدوا بالكتير `2 * n` خطوة.',
        ],
      ),
    },
    {
      id: 'pair',
      kind: 'watch',
      title: t('From both ends', 'من الناحيتين'),
      body: t('The row is **sorted**. Too much? Then the right finger must move left. Too little? Then the left one moves right.', 'الصف **مترتب**. المجموع كبير؟ يبقى الصباع اليمين ييجي شمال. قليل؟ يبقى الشمال يروح يمين.'),
      code: mainWith('vector')`std::vector<int> v{1, 4, 6, 9, 13};
int target = 15;

int left = 0;
int right = static_cast<int>(v.size()) - 1;
while (left < right) {
  int sum = v[left] + v[right];
  if (sum == target) break;
  if (sum > target) right--;
  else left++;
}

std::cout << v[left] << " + " << v[right];`,
      after: t('Why may we drop the 13 for good? Even with the **smallest** possible partner it was more than fine, and every other partner is larger still. That is what the sorting is for.', 'ليه نقدر نرمي رقم زي 13 نهائي لما المجموع يكبر؟ لأنه كبير حتى مع **أصغر** شريك فاضل، وأي شريك تاني أكبر منه. وعشان كده لازم الترتيب.'),
    },
    {
      id: 'steps',
      kind: 'predict',
      title: t('How many rounds?', 'كام لفة؟'),
      body: t('No pair fits here. How often does the loop run?', 'مفيش اتنين يناسبوا هنا. الـ loop هتلف كام مرة؟'),
      code: mainWith('vector')`std::vector<int> v{1, 2, 3, 4, 5, 6};
int left = 0;
int right = 5;
int rounds = 0;
while (left < right) {
  rounds++;
  if (v[left] + v[right] > 100) right--;
  else left++;
}
std::cout << rounds;`,
      options: [
        { screen: '15', why: t('That is the number of all pairs. Two loops would need that many.', 'ده عدد كل الاتنينات. اتنين loop كانوا هيحتاجوا كده.') },
        { screen: '5', why: t('Each round moves one finger by one, and they started 5 apart.', 'كل لفة بتحرّك صباع واحد خطوة، وهما بادئين وبينهم 5.') },
        { screen: '6', why: t('When both stand on the same place, it is over.', 'لما الاتنين يقفوا على نفس المكان، خلصت.') },
      ],
      answer: 1,
    },
    {
      id: 'palindrome',
      kind: 'code',
      mode: 'write',
      title: t('Same from both sides', 'زي بعضها من الناحيتين'),
      body: t('Write `isPalindrome(s)`: does the text read the same backwards? Skip everything that is not a letter, and ignore capitals. Two fingers! Expected: `1 0`.', 'اكتب `isPalindrome(s)`: النص بيتقري زي بعضه بالعكس؟ فوّت أي حاجة مش حرف، وماتفرقش capital من small. بصباعين! المتوقع: `1 0`.'),
      start: program(cpp`bool isPalindrome(const std::string& s) {
  int left = 0;
  int right = static_cast<int>(s.size()) - 1;

  return true;
}`, cpp`std::cout << isPalindrome("Never odd or even") << " " << isPalindrome("hello");`, 'cctype', 'string'),
      solution: program(cpp`bool isPalindrome(const std::string& s) {
  int left = 0;
  int right = static_cast<int>(s.size()) - 1;
  while (left < right) {
    unsigned char a = static_cast<unsigned char>(s[left]);
    unsigned char b = static_cast<unsigned char>(s[right]);
    if (!std::isalpha(a)) left++;
    else if (!std::isalpha(b)) right--;
    else {
      if (std::tolower(a) != std::tolower(b)) return false;
      left++;
      right--;
    }
  }
  return true;
}`, cpp`std::cout << isPalindrome("Never odd or even") << " " << isPalindrome("hello");`, 'cctype', 'string'),
      hints: [t('In the loop there are three cases: left is no letter, right is no letter, both are letters.', 'جوه الـ loop فيه تلات حالات: الشمال مش حرف، اليمين مش حرف، الاتنين حروف.'), t('Compare with `std::tolower(…)`. Different → `return false;`', 'قارن بـ `std::tolower(…)`. مختلفين ← `return false;`')],
      check: { cases: [{ output: '1 0' }], calls: [{ code: 'std::cout << isPalindrome("") << isPalindrome("a") << isPalindrome("Ab") << isPalindrome("..a") << isPalindrome("A man, a plan, a canal: Panama!") << isPalindrome("abca");', prints: '110110' }] },
      done: t('Compared without making a reversed copy. No extra memory.', 'قارنت من غير ما تعمل نسخة معكوسة. يعني من غير ذاكرة زيادة.'),
    },
    {
      id: 'window',
      kind: 'idea',
      title: t('The sliding window', 'الشباك اللي بيتزحلق'),
      body: p(
        [
          'You look at a long row through a window that shows 3 numbers. Now you slide it one to the right. What changed? **One** came in on the right, **one** went out on the left. The middle is the same.',
          'So do not add up all three again. `sum += in; sum -= out;` is enough, no matter whether the window is 3 or 3,000 wide.',
        ],
        [
          'إنت باصص على صف طويل من شباك بيوريك 3 أرقام. زحلقته واحد يمين. إيه اللي اتغير؟ **واحد** دخل من اليمين، و**واحد** خرج من الشمال. والنص زي ما هو.',
          'فماتجمعش التلاتة من الأول. `sum += in; sum -= out;` كفاية، سواء الشباك عرضه 3 أو 3000.',
        ],
      ),
      code: mainWith('algorithm', 'vector')`std::vector<int> v{2, 9, 1, 7, 6, 3};
int width = 3;
int sum = 0;
int best = 0;

for (int i = 0; i < static_cast<int>(v.size()); i++) {
  sum += v[i];                        // comes in
  if (i >= width) sum -= v[i - width];  // goes out
  if (i >= width - 1) best = std::max(best, sum);
}

std::cout << best;`,
      after: t('The best window is `9 1 7`: 17. Step through it and watch `sum`.', 'أحسن شباك هو `9 1 7`: ‏17. امشي فيها خطوة خطوة وراقب `sum`.'),
    },
    {
      id: 'warm',
      kind: 'code',
      mode: 'write',
      title: t('The best days in a row', 'أحسن أيام ورا بعض'),
      body: t('Write `bestSum(v, k)`: the largest sum of `k` neighbours. There may be **negative** numbers, so `best` must not start at 0! `k` is at least 1 and at most `v.size()`. Expected: `11 -3`.', 'اكتب `bestSum(v, k)`: أكبر مجموع لـ `k` عناصر جنب بعض. ممكن يكون فيه أرقام **سالبة**، فـ `best` ماينفعش تبدأ بـ 0! و`k` من 1 لحد `v.size()`. المتوقع: `11 -3`.'),
      start: program(cpp`int bestSum(const std::vector<int>& v, int k) {
  return 0;
}`, cpp`std::cout << bestSum({4, 1, 6, 5}, 2) << " " << bestSum({-9, -1, -2}, 2);`, 'algorithm', 'vector'),
      solution: program(cpp`int bestSum(const std::vector<int>& v, int k) {
  int sum = 0;
  for (int i = 0; i < k; i++) sum += v[i];
  int best = sum;
  for (int i = k; i < static_cast<int>(v.size()); i++) {
    sum += v[i] - v[i - k];
    best = std::max(best, sum);
  }
  return best;
}`, cpp`std::cout << bestSum({4, 1, 6, 5}, 2) << " " << bestSum({-9, -1, -2}, 2);`, 'algorithm', 'vector'),
      hints: [t('First add up the first `k`. That is the first `best`.', 'الأول اجمع أول `k`. وده أول `best`.'), t('Then from `i = k`: `sum += v[i] - v[i - k];`', 'وبعدها من `i = k`: ‏`sum += v[i] - v[i - k];`')],
      check: { cases: [{ output: '11 -3' }], calls: [{ code: 'std::cout << bestSum({5}, 1) << " " << bestSum({1, 2, 3, 4}, 4) << " " << bestSum({3, -5, 8, 0, 1}, 3) << " " << bestSum({9, 1, 1}, 1);', prints: '5 10 9 9' }] },
      done: t('`O(n)`, no matter how wide the window is.', '`O(n)`، مهما كان عرض الشباك.'),
    },
    {
      id: 'breathing',
      kind: 'watch',
      title: t('A window that breathes', 'شباك بيتنفس'),
      body: t('How long is the longest stretch **without a repeated letter**? The right finger always moves on. If something appears twice, the left one catches up until it fits again.', 'أطول حتة **من غير حرف متكرر** طولها كام؟ الصباع اليمين دايمًا ماشي. ولو حاجة اتكررت، الشمال بيلحق لحد ما تظبط تاني.'),
      code: mainWith('algorithm', 'set', 'string')`std::string s = "abcab";
std::set<char> inside;
int left = 0;
int best = 0;

for (int right = 0; right < static_cast<int>(s.size()); right++) {
  while (inside.contains(s[right])) {
    inside.erase(s[left]);
    left++;
  }
  inside.insert(s[right]);
  best = std::max(best, right - left + 1);
}

std::cout << best;`,
      after: t('A loop inside a loop, and still `O(n)`: `left` only ever moves forward, so the inner one runs at most `n` times **altogether**. This question comes up in a great many job interviews.', 'loop جوه loop، ومع ذلك `O(n)`: ‏`left` بتتحرك لقدام بس، فاللي جوه بتلف بالكتير `n` مرة **في المجموع كله**. والسؤال ده بييجي في إنترفيوهات كتير جدًا.'),
    },
    {
      id: 'budget',
      kind: 'code',
      mode: 'build',
      title: t('Songs for the way', 'أغاني للسكة'),
      body: t('Your way takes `limit` minutes. Write `mostSongs(lengths, limit)`: how many songs **in a row** fit in at most? Expected: `3`.', 'السكة بتاخد `limit` دقيقة. اكتب `mostSongs(lengths, limit)`: أكتر عدد أغاني **ورا بعض** يكفّيهم الوقت كام؟ المتوقع: `3`.'),
      start: program(cpp`int mostSongs(const std::vector<int>& lengths, int limit) {
  return 0;
}`, cpp`std::cout << mostSongs({4, 6, 2, 3, 5, 9}, 11);`, 'algorithm', 'vector'),
      solution: program(cpp`int mostSongs(const std::vector<int>& lengths, int limit) {
  int left = 0;
  int sum = 0;
  int best = 0;
  for (int right = 0; right < static_cast<int>(lengths.size()); right++) {
    sum += lengths[right];
    while (sum > limit) {
      sum -= lengths[left];
      left++;
    }
    best = std::max(best, right - left + 1);
  }
  return best;
}`, cpp`std::cout << mostSongs({4, 6, 2, 3, 5, 9}, 11);`, 'algorithm', 'vector'),
      hints: [t('Take the new song in: `sum += lengths[right];`', 'دخّل الأغنية الجديدة: `sum += lengths[right];`'), t('Too long? `while (sum > limit) { sum -= lengths[left]; left++; }`', 'طويلة زيادة؟ `while (sum > limit) { sum -= lengths[left]; left++; }`'), t('The window holds `right - left + 1` songs.', 'الشباك فيه `right - left + 1` أغنية.')],
      check: { cases: [{ output: '3' }], calls: [{ code: 'std::cout << mostSongs({}, 5) << mostSongs({9, 9}, 5) << mostSongs({1, 1, 1, 1}, 9) << mostSongs({5, 1, 1, 9, 1}, 2);', prints: '0042' }] },
      done: t('Take in, shrink until it fits, measure. The same three steps solve dozens of problems.', 'دخّل، صغّر لحد ما تظبط، قيس. نفس التلات خطوات بتحل عشرات المسائل.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('A pair in sorted data: one finger from each end.', 'اتنين في بيانات مترتبة: صباع من كل ناحية.'),
        t('A stretch of fixed width: add one, take one away.', 'حتة بعرض ثابت: زوّد واحد وشيل واحد.'),
        t('The longest stretch that fits: the right goes on, the left catches up.', 'أطول حتة تنفع: اليمين ماشي، والشمال بيلحق.'),
        t('No finger ever goes back → `O(n)`.', 'مفيش صباع بيرجع لورا ← `O(n)`.'),
      ],
      next: t('Next: trying everything, but cleverly.', 'اللي جاي: تجرّب كل حاجة، بس بذكاء.'),
    },
  ],
};
