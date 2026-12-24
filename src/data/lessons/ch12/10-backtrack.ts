import type { Lesson } from '../types.ts';
import { cpp, mainWith, p, program, t } from '../write.ts';

export const backtracking: Lesson = {
  id: 'c12-backtrack',
  title: t('Try, step back, try again', 'جرّب، ارجع، جرّب تاني'),
  shortTitle: 'Backtracking',
  goal: t('Let the computer try every possibility, and stop early on dead ends.', 'خلي الكمبيوتر يجرّب كل الاحتمالات، ويوقف بدري في السكك المسدودة.'),
  xp: 60,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('How do you get out of a maze?', 'إزاي تخرج من متاهة؟'),
      body: p(
        [
          'You go left. Dead end. You walk **back to the last junction** and try right. You do not start again from the entrance.',
          'That is **backtracking**, and in code it is always the same three lines inside a recursion:',
          '1. **choose**: take one possibility\n2. **explore**: call yourself for the rest\n3. **undo**: take the choice back, so the next one starts clean',
          'With it you can solve Sudoku, fill timetables and find every combination.',
        ],
        [
          'روحت شمال. سكة سد. بترجع **لآخر مفرق** وتجرّب يمين. مش بتبدأ من باب المتاهة من الأول.',
          'ده اسمه **backtracking**، وفي الكود دايمًا نفس التلات سطور جوه recursion:',
          '1. **choose**: خد احتمال\n2. **explore**: نادي نفسك على الباقي\n3. **undo**: رجّع الاختيار، عشان اللي بعده يبدأ على نضافة',
          'وبيها تقدر تحل Sudoku، وتعمل جداول، وتلاقي كل التركيبات.',
        ],
      ),
    },
    {
      id: 'coins',
      kind: 'watch',
      title: t('Every text of 0 and 1', 'كل نص من 0 و1'),
      body: t('At every place there are two choices. Watch `s` grow and shrink again.', 'عند كل مكان فيه اختيارين. راقب `s` وهي بتكبر وترجع تصغر.'),
      code: program(cpp`void build(std::string& s, int length) {
  if (static_cast<int>(s.size()) == length) {
    std::cout << s << " ";
    return;
  }
  for (char c : {'0', '1'}) {
    s.push_back(c);     // choose
    build(s, length);   // explore
    s.pop_back();       // undo
  }
}`, cpp`std::string s;
build(s, 2);`, 'string'),
      after: t('There is only **one** text `s` for the whole search. That is why every `push_back` needs its `pop_back`.', 'فيه نص `s` **واحد** بس للبحث كله. وعشان كده كل `push_back` لازم ليها `pop_back` بتاعتها.'),
    },
    {
      id: 'undo',
      kind: 'predict',
      title: t('Forgot to undo', 'نسي يرجّع الاختيار'),
      body: t('The same program, but without the last line. What comes out?', 'نفس البرنامج، بس من غير آخر سطر. هيطلع إيه؟'),
      code: program(cpp`void build(std::string& s, int length) {
  if (static_cast<int>(s.size()) >= length) {
    std::cout << s << " ";
    return;
  }
  for (char c : {'0', '1'}) {
    s.push_back(c);
    build(s, length);
  }
}`, cpp`std::string s;
build(s, 2);`, 'string'),
      options: [
        { screen: '00 01 10 11 ', why: t('For that, the choice has to be taken back.', 'عشان ده يحصل لازم الاختيار يرجع.') },
        { screen: '00 001 0011 ', why: t('The old choices stay in `s` and the text only gets longer.', 'الاختيارات القديمة فضلت في `s`، والنص بيطول وبس.') },
        { screen: '00 ', why: t('The loops of the callers still go on.', 'الـ loops بتاعة اللي نادوا لسه مكمّلة.') },
      ],
      answer: 1,
    },
    {
      id: 'subsets',
      kind: 'code',
      mode: 'write',
      title: t('With or without?', 'معاه ولا من غيره؟'),
      body: t('Pizza toppings: for each one, take it or leave it. Print every selection, first the way **with** it, then without. Expected for `ab`: `[ab][a][b][]`.', 'إضافات البيتزا: كل واحدة يا تاخدها يا تسيبها. اطبع كل الاختيارات، الأول **بيها** وبعدها من غيرها. المتوقع لـ `ab`: ‏`[ab][a][b][]`.'),
      start: program(cpp`void choose(const std::string& all, int at, std::string& taken) {
  if (at == static_cast<int>(all.size())) {
    std::cout << "[" << taken << "]";
    return;
  }

}`, cpp`std::string taken;
choose("ab", 0, taken);`, 'string'),
      solution: program(cpp`void choose(const std::string& all, int at, std::string& taken) {
  if (at == static_cast<int>(all.size())) {
    std::cout << "[" << taken << "]";
    return;
  }
  taken.push_back(all[at]);
  choose(all, at + 1, taken);
  taken.pop_back();
  choose(all, at + 1, taken);
}`, cpp`std::string taken;
choose("ab", 0, taken);`, 'string'),
      hints: [t('With: `taken.push_back(all[at]);`, then on with `at + 1`, then undo.', 'بيها: `taken.push_back(all[at]);`، وكمّل بـ `at + 1`، وبعدها رجّع.'), t('Without: just `choose(all, at + 1, taken);`', 'من غيرها: `choose(all, at + 1, taken);` وبس.')],
      check: { cases: [{ output: '[ab][a][b][]' }], calls: [{ code: 'std::string s; choose("", 0, s); choose("xyz", 0, s); std::cout << s.size();', prints: '[][xyz][xy][xz][x][yz][y][z][]0' }] },
      done: t('n toppings give 2ⁿ selections. With 20 that is over a million, so skip what you do not need.', 'n إضافات بيدّوا 2ⁿ اختيار. مع 20 يبقوا أكتر من مليون، فماتلفش على اللي مش محتاجه.'),
    },
    {
      id: 'perm',
      kind: 'watch',
      title: t('Every order, ready-made', 'كل الترتيبات، جاهزة'),
      body: t('For all orders of a row the library has `std::next_permutation`. It turns the row into the next larger order and says `false` when there is none left.', 'لكل ترتيبات صف، المكتبة عندها `std::next_permutation`. بتحوّل الصف للترتيب اللي بعده، وتقول `false` لما يخلصوا.'),
      code: mainWith('algorithm', 'string')`std::string s = "abc";
do {
  std::cout << s << " ";
} while (std::next_permutation(s.begin(), s.end()));`,
      after: t('Start **sorted**, otherwise the earlier orders are missing. n things have n! orders: 3 → 6, 10 → 3,628,800, 13 → over 6 billion.', 'ابدأ **مترتب**، وإلا الترتيبات اللي قبلها هتضيع. n حاجات ليهم n! ترتيب: 3 ← 6، و10 ← 3,628,800، و13 ← أكتر من 6 مليار.'),
    },
    {
      id: 'prune',
      kind: 'idea',
      title: t('Cut off early', 'اقطع بدري'),
      body: p(
        [
          'The real strength: do not even walk into a hopeless branch. You want amounts that add up to exactly 10, and have already collected 12? Then **no** further coin will help. `return`.',
          'This is called **pruning**, like cutting the branches of a tree. It often turns hours into milliseconds.',
        ],
        [
          'القوة الحقيقية: ماتدخلش أصلًا في سكة ميؤوس منها. عايز مبالغ مجموعها 10 بالظبط، ومعاك 12 خلاص؟ يبقى **مفيش** عملة هتنفعك. `return`.',
          'ده اسمه **pruning**، زي تقليم الشجر. وكتير بيحوّل ساعات لأجزاء من الثانية.',
        ],
      ),
      code: program(cpp`int ways(const std::vector<int>& coins, int from, int left) {
  if (left == 0) return 1;     // exactly right
  if (left < 0) return 0;      // too much: cut off
  int n = 0;
  for (int i = from; i < static_cast<int>(coins.size()); i++) {
    n += ways(coins, i, left - coins[i]);
  }
  return n;
}`, cpp`std::cout << ways({1, 5, 10}, 0, 10);`, 'vector'),
      after: t('Four ways: 10, 5+5, 5+five 1s, ten 1s. Here `left` is passed on as a value, so there is nothing to undo.', 'أربع طرق: 10، و5+5، و5 وخمس آحاد، وعشر آحاد. هنا `left` بتتبعت كقيمة، فمفيش حاجة ترجّعها.'),
    },
    {
      id: 'maze',
      kind: 'code',
      mode: 'build',
      title: t('Out of the maze', 'اخرج من المتاهة'),
      body: t('`#` is a wall, `E` the exit. Write `escape(maze, row, col)`: is there a way? Mark where you have been with `+`, so that you do not go round in circles. Expected: `1 0`.', '`#` حيطة، و`E` المخرج. اكتب `escape(maze, row, col)`: فيه سكة؟ علّم المكان اللي كنت فيه بـ `+` عشان ماتلفش حوالين نفسك. المتوقع: `1 0`.'),
      start: program(cpp`bool escape(std::vector<std::string>& maze, int row, int col) {
  if (row < 0 || row >= static_cast<int>(maze.size())) return false;
  if (col < 0 || col >= static_cast<int>(maze[row].size())) return false;

  return false;
}`, cpp`std::vector<std::string> open{"..#", "#..", "##E"};
std::vector<std::string> closed{".#.", "#..", "..E"};
std::cout << escape(open, 0, 0) << " " << escape(closed, 0, 0);`, 'string', 'vector'),
      solution: program(cpp`bool escape(std::vector<std::string>& maze, int row, int col) {
  if (row < 0 || row >= static_cast<int>(maze.size())) return false;
  if (col < 0 || col >= static_cast<int>(maze[row].size())) return false;
  if (maze[row][col] == 'E') return true;
  if (maze[row][col] != '.') return false;
  maze[row][col] = '+';
  return escape(maze, row + 1, col) || escape(maze, row, col + 1) ||
         escape(maze, row - 1, col) || escape(maze, row, col - 1);
}`, cpp`std::vector<std::string> open{"..#", "#..", "##E"};
std::vector<std::string> closed{".#.", "#..", "..E"};
std::cout << escape(open, 0, 0) << " " << escape(closed, 0, 0);`, 'string', 'vector'),
      hints: [
        t('First the simple cases: `E` → `true`, a wall or a `+` → `false`.', 'الأول الحالات السهلة: `E` ← `true`، وحيطة أو `+` ← `false`.'),
        t('Then mark it: `maze[row][col] = \'+\';`', 'وبعدها علّم: `maze[row][col] = \'+\';`'),
        t('And then all four directions, joined with `||`: `escape(maze, row + 1, col) || …`', 'وبعدها الأربع اتجاهات بـ `||`: ‏`escape(maze, row + 1, col) || …`'),
      ],
      check: { cases: [{ output: '1 0' }], calls: [{ code: 'std::vector<std::string> a{"E"}, b{"#E"}, c{"....", ".##.", "E##."}, d{"E#..", ".#..", "...#"}; std::cout << escape(a, 0, 0) << escape(b, 0, 0) << escape(c, 2, 3) << escape(d, 0, 3);', prints: '1011' }] },
      done: t('`||` stops at the first `true`, so as soon as one way works, nobody searches any further.', '`||` بتقف عند أول `true`، فأول ما سكة تنفع محدش بيكمّل تدوير.'),
    },
    {
      id: 'queens',
      kind: 'code',
      mode: 'build',
      title: t('The queens', 'الوزراء'),
      body: t('A classic: put `n` queens on an `n × n` board, one per row, so that none attacks another (same column or diagonal). `cols[r]` is the column of the queen in row `r`. Write `safe(cols, col)`: may the next queen stand in column `col`? Expected: `2 10`.', 'مسألة كلاسيك: حط `n` وزير على لوحة `n × n`، واحد في كل صف، ومحدش يهدد التاني (نفس العمود أو القطر). `cols[r]` هو عمود الوزير اللي في الصف `r`. اكتب `safe(cols, col)`: الوزير الجاي ينفع يقف في العمود `col`؟ المتوقع: `2 10`.'),
      start: program(cpp`bool safe(const std::vector<int>& cols, int col) {
  return true;
}

int solve(std::vector<int>& cols, int n) {
  if (static_cast<int>(cols.size()) == n) return 1;
  int found = 0;
  for (int col = 0; col < n; col++) {
    if (!safe(cols, col)) continue;
    cols.push_back(col);
    found += solve(cols, n);
    cols.pop_back();
  }
  return found;
}`, cpp`std::vector<int> cols;
std::cout << solve(cols, 4) << " " << solve(cols, 5);`, 'cstdlib', 'vector'),
      solution: program(cpp`bool safe(const std::vector<int>& cols, int col) {
  int row = static_cast<int>(cols.size());
  for (int r = 0; r < row; r++) {
    if (cols[r] == col) return false;
    if (std::abs(cols[r] - col) == row - r) return false;
  }
  return true;
}

int solve(std::vector<int>& cols, int n) {
  if (static_cast<int>(cols.size()) == n) return 1;
  int found = 0;
  for (int col = 0; col < n; col++) {
    if (!safe(cols, col)) continue;
    cols.push_back(col);
    found += solve(cols, n);
    cols.pop_back();
  }
  return found;
}`, cpp`std::vector<int> cols;
std::cout << solve(cols, 4) << " " << solve(cols, 5);`, 'cstdlib', 'vector'),
      hints: [
        t('The new row is `cols.size()`. Go through all queens so far.', 'الصف الجديد هو `cols.size()`. لف على كل الوزراء اللي قبله.'),
        t('Same column: `cols[r] == col`.', 'نفس العمود: `cols[r] == col`.'),
        t('Diagonal: as many columns apart as rows: `std::abs(cols[r] - col) == row - r`.', 'القطر: بينهم أعمدة قد ما بينهم صفوف: `std::abs(cols[r] - col) == row - r`.'),
      ],
      check: { cases: [{ output: '2 10' }], calls: [{ code: 'std::cout << safe({}, 3) << safe({0}, 0) << safe({0}, 1) << safe({0}, 2) << safe({1, 3}, 0) << safe({2, 0}, 0); std::vector<int> c; std::cout << " " << solve(c, 1) << solve(c, 3) << solve(c, 6);', prints: '100110 104' }] },
      done: t('Choose, explore, undo, with pruning by `safe`. A Sudoku solver looks nearly the same: only `safe` is a different one.', 'choose وexplore وundo، ومعاهم pruning بـ `safe`. وحل الـ Sudoku شكله تقريبًا نفس الكلام: `safe` بس اللي بتختلف.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Choose, explore, undo.', 'choose وexplore وundo.'),
        t('One shared state by reference means: every step must be taken back.', 'حالة واحدة مشتركة بالـ reference يعني: كل خطوة لازم ترجع.'),
        t('Prune hopeless branches as early as possible.', 'اقطع السكك الميؤوس منها بدري على قد ما تقدر.'),
        t('2ⁿ and n! grow frighteningly fast.', '2ⁿ وn! بيكبروا بشكل يخوّف.'),
      ],
      next: t('Next: your own little search engine.', 'اللي جاي: محرك بحث صغير بتاعك.'),
    },
  ],
};
