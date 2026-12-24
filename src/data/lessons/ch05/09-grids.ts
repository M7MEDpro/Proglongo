import type { Lesson } from '../types.ts';
import { cpp, main, mainWith, p, program, t } from '../write.ts';

const vec = mainWith('vector');

export const grids: Lesson = {
  id: 'c5-grid',
  title: t('Grids: rows and columns', 'الشبكات: صفوف وعواميد'),
  shortTitle: 'Grids (2D)',
  goal: t('Store a table, a map or a game board, and visit every cell.', 'خزّن جدول أو خريطة أو لوحة لعبة، وعدّي على كل خانة.'),
  xp: 65,
  steps: [
    {
      id: 'watch',
      kind: 'watch',
      title: t('An array of arrays', 'array جواها arrays'),
      body: t('A cinema has rows, and each row has seats. Follow the marked box: first number is the row, second is the seat.', 'السينما فيها صفوف، وكل صف فيه كراسي. تابع الصندوق المتعلّم: أول رقم هو الصف، والتاني هو الكرسي.'),
      code: main`
int seats[2][3] = {
  {1, 0, 1},
  {0, 0, 1}
};
std::cout << seats[0][2] << "\n";
seats[1][0] = 1;
std::cout << seats[1][0];`,
      after: t('`seats[1]` is a whole row. `seats[1][0]` is one seat in it.', '`seats[1]` صف كامل. و`seats[1][0]` كرسي واحد جواه.'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('Row first or column first?', 'الصف الأول ولا العمود؟'),
      body: t('Find the cell in the picture before you answer.', 'هات الخانة من الرسمة قبل ما تجاوب.'),
      code: main`
int g[2][3] = {
  {1, 2, 3},
  {4, 5, 6}
};
std::cout << g[1][2] << g[0][1];`,
      options: [
        { screen: '62', why: t('Row 1 is `4 5 6`, position 2 in it is 6. Row 0, position 1 is 2. **Down first, then right.**', 'صف 1 هو `4 5 6`، والمكان 2 فيه 6. وصف 0، المكان 1 فيه 2. **لتحت الأول، وبعدين يمين.**') },
        { screen: '24', why: t('Those are row and column swapped. The first number picks the row.', 'كده الصف والعمود معكوسين. أول رقم هو اللي بيختار الصف.') },
        { screen: '51', why: t('Both numbers count from 0.', 'الرقمين بيعدوا من 0.') },
      ],
      answer: 0,
    },
    {
      id: 'walk',
      kind: 'anatomy',
      stacked: true,
      title: t('Visit every cell', 'عدّي على كل خانة'),
      body: t('The loop inside a loop you know from chapter 3, now with data.', 'الـ loop جوه loop بتاعة فصل 3، بس المرة دي ومعاها داتا.'),
      parts: [
        { code: 'for (int row = 0; row < 2; row++) {', name: t('Down', 'لتحت'), says: t('One round for each row. Call it `row`, not `i`: you will thank yourself later.', 'لفة لكل صف. سمّيها `row` مش `i`: هتشكر نفسك بعدين.') },
        { code: '  for (int col = 0; col < 3; col++) {', name: t('Right', 'يمين'), says: t('Goes through one row from left to right.', 'بتمشي في صف واحد من الشمال لليمين.') },
        { code: '    std::cout << g[row][col] << " ";', name: t('One cell', 'خانة واحدة'), says: t('Row first, column second. Always.', 'الصف الأول، والعمود التاني. دايمًا.') },
        { code: '  }', name: t('Row done', 'الصف خلص'), says: t('All its columns were visited.', 'عدينا على كل عواميده.') },
        { code: '  std::cout << "\\n";', name: t('New line', 'سطر جديد'), says: t('After the row, not after each cell.', 'بعد الصف، مش بعد كل خانة.') },
        { code: '}', name: t('Next row', 'الصف اللي بعده'), says: t('And again.', 'ونعيد تاني.') },
      ],
    },
    {
      id: 'totals',
      kind: 'code',
      mode: 'write',
      title: t('Total of each row', 'مجموع كل صف'),
      body: t('Each row is a student with 3 marks. Print the total of each student on its own line: `24`, `18`, `30`.', 'كل صف طالب ليه 3 درجات. اطبع مجموع كل طالب في سطر: `24` و`18` و`30`.'),
      start: main`
int marks[3][3] = {
  {8, 9, 7},
  {5, 6, 7},
  {10, 10, 10}
};
`,
      solution: main`
int marks[3][3] = {
  {8, 9, 7},
  {5, 6, 7},
  {10, 10, 10}
};
for (int student = 0; student < 3; student++) {
  int total = 0;
  for (int exam = 0; exam < 3; exam++) {
    total += marks[student][exam];
  }
  std::cout << total << "\n";
}`,
      hints: [t('The total belongs **inside** the outer loop, so that every student starts at 0.', 'المجموع مكانه **جوه** الـ loop اللي بره، عشان كل طالب يبدأ من 0.')],
      check: { cases: [{ output: '24\n18\n30' }], uses: [{ code: 'for', say: t('Let loops do the adding.', 'خلي الـ loops هي اللي تجمع.') }] },
      done: t('For the total of each **exam** instead, swap the two loops and keep `marks[student][exam]` as it is.', 'ولو عايز مجموع كل **امتحان**، بدّل الـ loops الاتنين وسيب `marks[student][exam]` زي ما هي.'),
    },
    {
      id: 'vector-grid',
      kind: 'idea',
      title: t('A grid whose size you learn later', 'شبكة حجمها ييجي بعدين'),
      body: p(
        [
          'When the user chooses the size, use a **vector of vectors**. Read the type from the inside out: `std::vector<char>` is one row, and a vector of those is the grid.',
          'The line `(rows, std::vector<char>(cols, \'.\'))` says: "make `rows` copies of a row that has `cols` dots".',
          'If each cell is one character, `std::vector<std::string>` is even simpler: every row is a text.',
        ],
        [
          'لما اليوزر هو اللي يختار الحجم، استخدم **vector جواه vectors**. اقرا النوع من جوه لبره: `std::vector<char>` ده صف، وvector من الصفوف دي هي الشبكة.',
          'السطر `(rows, std::vector<char>(cols, \'.\'))` معناه: "اعمل `rows` نسخة من صف فيه `cols` نقطة".',
          'ولو كل خانة حرف واحد، `std::vector<std::string>` أسهل كمان: كل صف عبارة عن نص.',
        ],
      ),
      code: vec`
int rows = 2;
int cols = 5;
std::vector<std::vector<char>> map(rows, std::vector<char>(cols, '.'));
map[1][3] = 'X';
for (const auto& row : map) {
  for (char cell : row) {
    std::cout << cell;
  }
  std::cout << "\n";
}`,
      after: t('With `for each` you cannot mix up rows and columns.', 'مع الـ `for each` مستحيل تلخبط الصفوف بالعواميد.'),
    },
    {
      id: 'treasure',
      kind: 'code',
      mode: 'write',
      title: t('Find the treasure', 'دوّر على الكنز'),
      body: t('Somewhere on this map is an `X`. Print its row and column: `2 4`.', 'في حتة ما في الخريطة دي فيه `X`. اطبع صفه وعموده: `2 4`.'),
      start: mainWith('string', 'vector')`
std::vector<std::string> map = {
  "......",
  ".~~...",
  "....X.",
  "~~...."
};
`,
      solution: mainWith('string', 'vector')`
std::vector<std::string> map = {
  "......",
  ".~~...",
  "....X.",
  "~~...."
};
for (std::size_t row = 0; row < map.size(); row++) {
  for (std::size_t col = 0; col < map[row].size(); col++) {
    if (map[row][col] == 'X') {
      std::cout << row << " " << col;
    }
  }
}`,
      hints: [t('Rows: `map.size()`. Columns: `map[row].size()`.', 'الصفوف: `map.size()`. والعواميد: `map[row].size()`.'), t('You need the positions, so this is a job for index loops.', 'إنت محتاج أرقام الأماكن، يبقى دي شغلانة loops بأرقام.')],
      check: { cases: [{ output: '2 4' }], uses: [{ code: ['map[', 'map.', ': map'], say: t('Search the map itself.', 'دوّر في الخريطة نفسها.') }] },
      done: t('Move the `X` somewhere else in the text and run again. Your code still finds it.', 'انقل الـ `X` في حتة تانية في النص وشغّل تاني. الكود بتاعك هيلاقيه برضه.'),
    },
    {
      id: 'edges',
      kind: 'code',
      mode: 'fix',
      title: t('Falling off the map', 'وقعنا بره الخريطة'),
      body: t('`mines` counts the `*` around a cell (up to 8 neighbours), like in Minesweeper. In the middle it works. In a corner it leaves the grid. The answer for the corner is `2`.', '`mines` بتعدّ الـ `*` حوالين خانة (لحد 8 جيران) زي لعبة Minesweeper. في النص شغالة. وفي الركن بتطلع بره الشبكة. إجابة الركن `2`.'),
      start: program(cpp`int mines(const std::vector<std::string>& grid, int row, int col) {
  int count = 0;
  for (int r = row - 1; r <= row + 1; r++) {
    for (int c = col - 1; c <= col + 1; c++) {
      if (grid[r][c] == '*') {
        count++;
      }
    }
  }
  return count;
}`, cpp`std::vector<std::string> field = {
  ".*.",
  "*..",
  "..*"
};
std::cout << mines(field, 0, 0);`, 'string', 'vector'),
      solution: program(cpp`bool inside(const std::vector<std::string>& grid, int row, int col) {
  int rows = static_cast<int>(grid.size());
  int cols = static_cast<int>(grid[0].size());
  return row >= 0 && row < rows && col >= 0 && col < cols;
}

int mines(const std::vector<std::string>& grid, int row, int col) {
  int count = 0;
  for (int r = row - 1; r <= row + 1; r++) {
    for (int c = col - 1; c <= col + 1; c++) {
      if (inside(grid, r, c) && grid[r][c] == '*') {
        count++;
      }
    }
  }
  return count;
}`, cpp`std::vector<std::string> field = {
  ".*.",
  "*..",
  "..*"
};
std::cout << mines(field, 0, 0);`, 'string', 'vector'),
      hints: [
        t('Before you touch `grid[r][c]`, make sure that `r` and `c` are at least 0 and smaller than the size.', 'قبل ما تلمس `grid[r][c]`، اتأكد إن `r` و`c` مش أقل من 0 وأصغر من الحجم.'),
        t('Put the check **first** in the condition: `if (r >= 0 && r < 3 && c >= 0 && c < 3 && grid[r][c] == \'*\')`. `&&` stops at the first false.', 'حط الاختبار **الأول** في الشرط: `if (r >= 0 && r < 3 && c >= 0 && c < 3 && grid[r][c] == \'*\')`. الـ `&&` بتقف عند أول false.'),
      ],
      check: {
        cases: [{ output: '2' }],
        calls: [{ code: 'std::vector<std::string> f = {".*.", "*..", "..*"};\n  std::cout << mines(f, 1, 1) << mines(f, 2, 2) << mines(f, 0, 2);', prints: '311' }],
      },
      done: t('Nearly every game board needs an "am I still inside?" check. Keep it in a small function.', 'تقريبًا كل لوحة لعبة محتاجة سؤال "أنا لسه جوه؟". خليه في دالة صغيرة.'),
    },
    {
      id: 'columns',
      kind: 'code',
      mode: 'build',
      title: t('A tidy times table', 'جدول ضرب مرتب'),
      body: t('`std::setw(4)` from `<iomanip>` makes the **next** thing 4 characters wide, so columns line up. Read `n`, then print an `n` by `n` times table where every number is 4 wide. For `3`:\n\n`   1   2   3`\n`   2   4   6`\n`   3   6   9`', '`std::setw(4)` من `<iomanip>` بتخلي الحاجة **اللي بعدها** عرضها 4 حروف، فالعواميد تتظبط. اقرا `n` واطبع جدول ضرب `n` في `n`، وكل رقم عرضه 4. مع `3`:\n\n`   1   2   3`\n`   2   4   6`\n`   3   6   9`'),
      start: mainWith('iomanip')`
int n = 0;
std::cin >> n;
std::cout << std::setw(4) << 1 << std::setw(4) << 25 << "\n";
`,
      input: '3',
      solution: mainWith('iomanip')`
int n = 0;
std::cin >> n;
for (int row = 1; row <= n; row++) {
  for (int col = 1; col <= n; col++) {
    std::cout << std::setw(4) << row * col;
  }
  std::cout << "\n";
}`,
      hints: [t('`std::cout << std::setw(4) << row * col;` in the inner loop.', '`std::cout << std::setw(4) << row * col;` في الـ loop اللي جوه.'), t('Write `setw` before **every** number. It is forgotten after one use.', 'اكتب `setw` قبل **كل** رقم. بتتنسي بعد استخدام واحد.')],
      check: { cases: [{ input: '3', output: '   1   2   3\n   2   4   6\n   3   6   9' }, { input: '1', output: '   1' }, { input: '4', output: '   1   2   3   4\n   2   4   6   8\n   3   6   9  12\n   4   8  12  16' }] },
      done: t('No grid was stored at all. If you can calculate a cell, you do not have to keep it.', 'ماخزنّاش أي شبكة أصلًا. لو تقدر تحسب الخانة، مش محتاج تحتفظ بيها.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`g[row][col]`: down first, then right.', '`g[row][col]`: لتحت الأول وبعدين يمين.'),
        t('Two loops visit every cell. The outer one is the row.', 'اتنين loops بيعدّوا على كل خانة. واللي بره هي الصف.'),
        t('`std::vector<std::vector<char>>` or `std::vector<std::string>` when the size is not fixed.', '`std::vector<std::vector<char>>` أو `std::vector<std::string>` لما الحجم مش ثابت.'),
        t('Looking at neighbours? Check the edges first.', 'هتبص على الجيران؟ اتأكد من الحدود الأول.'),
      ],
      next: t('Next: finding things, slowly and then very fast.', 'اللي جاي: ندوّر على حاجة، ببطء وبعدين بسرعة رهيبة.'),
    },
  ],
};
