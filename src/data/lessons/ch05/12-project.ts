import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const PRINT = cpp`void printBoard(const std::vector<std::string>& board) {
  for (const std::string& row : board) {
    std::cout << row << "\n";
  }
}`;

const PLACE = cpp`bool place(std::vector<std::string>& board, int row, int col, char player) {
  if (row < 0 || row > 2 || col < 0 || col > 2) {
    return false;
  }
  if (board[row][col] != '.') {
    return false;
  }
  board[row][col] = player;
  return true;
}`;

const WINS = cpp`bool wins(const std::vector<std::string>& b, char p) {
  for (int i = 0; i < 3; i++) {
    if (b[i][0] == p && b[i][1] == p && b[i][2] == p) {
      return true;
    }
    if (b[0][i] == p && b[1][i] == p && b[2][i] == p) {
      return true;
    }
  }
  if (b[0][0] == p && b[1][1] == p && b[2][2] == p) {
    return true;
  }
  return b[0][2] == p && b[1][1] == p && b[2][0] == p;
}`;

const FULL = cpp`bool isFull(const std::vector<std::string>& board) {
  for (const std::string& row : board) {
    for (char cell : row) {
      if (cell == '.') {
        return false;
      }
    }
  }
  return true;
}`;

const EMPTY = 'std::vector<std::string> board = {"...", "...", "..."};';
const all = (parts: string[], body: string) => program(parts.join('\n\n'), body, 'string', 'vector');

export const ticTacToe: Lesson = {
  id: 'c5-project',
  title: t('Project: tic-tac-toe', 'مشروع: لعبة X O'),
  shortTitle: 'Tic-tac-toe',
  goal: t('Build a complete game for two players, one function at a time.', 'اعمل لعبة كاملة لاتنين، دالة ورا دالة.'),
  xp: 120,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('Think before you type', 'فكّر قبل ما تكتب'),
      body: p(
        [
          'What does the game have to **remember**? The 9 cells, and whose turn it is.',
          'What does it have to **do**?\n- show the board\n- put a mark on a cell, but only if that is allowed\n- notice a win\n- notice a draw',
          'Every action becomes a function, and you test each one before you go on. The board is a `std::vector<std::string>`: 3 rows of 3 characters, where `.` means empty.',
        ],
        [
          'اللعبة لازم **تفتكر** إيه؟ الـ 9 خانات، والدور على مين.',
          'ولازم **تعمل** إيه؟\n- تعرض اللوحة\n- تحط علامة في خانة، بس لو ده مسموح\n- تلاحظ إن حد كسب\n- تلاحظ التعادل',
          'كل فعل هيبقى دالة، وهتجرّب كل واحدة قبل ما تكمّل. واللوحة `std::vector<std::string>`: ‏3 صفوف في كل صف 3 حروف، و`.` يعني فاضية.',
        ],
      ),
    },
    {
      id: 'board',
      kind: 'code',
      mode: 'write',
      title: t('1. Show the board', '1. اعرض اللوحة'),
      body: t('Write `printBoard(board)`. It prints each row on its own line.', 'اكتب `printBoard(board)`. بتطبع كل صف في سطر.'),
      start: all([cpp`// Write printBoard here`], cpp`std::vector<std::string> board = {"X.O", ".X.", "..."};
printBoard(board);`),
      solution: all([PRINT], cpp`std::vector<std::string> board = {"X.O", ".X.", "..."};
printBoard(board);`),
      hints: [t('It only reads: `const std::vector<std::string>& board`.', 'هتقرا بس: `const std::vector<std::string>& board`.'), t('`for (const std::string& row : board)`', '`for (const std::string& row : board)`')],
      check: { cases: [{ output: 'X.O\n.X.\n...' }], calls: [{ code: 'printBoard({"OOO", "XXX", "O.X"});', prints: 'OOO\nXXX\nO.X' }] },
      done: t('Now you can see what you are doing. Always build the "show" part first.', 'دلوقتي بقيت شايف بتعمل إيه. ابدأ دايمًا بالجزء اللي بيعرض.'),
    },
    {
      id: 'place',
      kind: 'code',
      mode: 'build',
      from: 'board',
      title: t('2. Make a move', '2. العب دور'),
      body: t('Add `place(board, row, col, player)`. It returns `false` and changes nothing if the cell is outside the board or already taken. Otherwise it puts `player` there and returns `true`.', 'ضيف `place(board, row, col, player)`. لو الخانة بره اللوحة أو محجوزة، ترجع `false` ومن غير ما تغيّر حاجة. غير كده تحط `player` فيها وترجع `true`.'),
      start: '',
      solution: all([PRINT, PLACE], cpp`std::vector<std::string> board = {"...", "...", "..."};
place(board, 1, 1, 'X');
place(board, 0, 2, 'O');
printBoard(board);`),
      hints: [
        t('It changes the original, so `std::vector<std::string>& board`, with no `const`.', 'بتغيّر الأصل، يبقى `std::vector<std::string>& board` من غير `const`.'),
        t('Check the borders **before** you look at `board[row][col]`.', 'اتأكد من الحدود **قبل** ما تبص على `board[row][col]`.'),
        t('A taken cell is one that is not `\'.\'`.', 'الخانة المحجوزة هي أي خانة مش `\'.\'`.'),
      ],
      check: {
        calls: [
          { code: `${EMPTY}\n  std::cout << place(board, 1, 2, 'X') << board[1];`, prints: '1..X' },
          { code: `${EMPTY}\n  place(board, 0, 0, 'X');\n  std::cout << place(board, 0, 0, 'O') << board[0];`, prints: '0X..' },
          { code: `${EMPTY}\n  std::cout << place(board, 3, 0, 'X') << place(board, 0, -1, 'X') << place(board, 0, 3, 'O') << place(board, -1, 0, 'O');`, prints: '0000' },
        ],
      },
      done: t('Nobody can cheat now. All the rules about moves live in this one place.', 'محدش يعرف يغش دلوقتي. كل قواعد اللعب بقت في مكان واحد.'),
    },
    {
      id: 'wins',
      kind: 'code',
      mode: 'build',
      from: 'place',
      title: t('3. Did somebody win?', '3. حد كسب؟'),
      body: t('Add `wins(board, player)`. It returns `true` when `player` has 3 in a row: one of the 3 rows, one of the 3 columns, or one of the 2 diagonals.', 'ضيف `wins(board, player)`. بترجع `true` لما `player` يجيب 3 جنب بعض: صف من الـ 3، أو عمود من الـ 3، أو واحد من الـ 2 بالورب.'),
      start: '',
      solution: all([PRINT, PLACE, WINS], cpp`std::vector<std::string> board = {"X.O", ".XO", "..X"};
printBoard(board);
std::cout << wins(board, 'X') << wins(board, 'O');`),
      hints: [
        t('One loop with `i` does a row and a column: `board[i][0]`, `board[i][1]`, `board[i][2]`, and the same with the numbers the other way round.', 'loop واحدة بـ `i` بتغطي صف وعمود: `board[i][0]` و`board[i][1]` و`board[i][2]`، ونفسهم والأرقام معكوسة.'),
        t('The diagonals are 00, 11, 22 and 02, 11, 20. Write them out, no loop needed.', 'اللي بالورب: 00 و11 و22، وكمان 02 و11 و20. اكتبهم بإيدك من غير loop.'),
      ],
      check: {
        calls: [
          { code: "std::cout << wins({\"XXX\", \"OO.\", \"...\"}, 'X') << wins({\"XXX\", \"OO.\", \"...\"}, 'O');", prints: '10' },
          { code: "std::cout << wins({\"XO.\", \"XO.\", \".OX\"}, 'O') << wins({\"XO.\", \"XO.\", \".OX\"}, 'X');", prints: '10' },
          { code: "std::cout << wins({\"X.O\", \".X.\", \"O.X\"}, 'X') << wins({\"X.O\", \"XO.\", \"O.X\"}, 'O');", prints: '11' },
          { code: "std::cout << wins({\"OO.\", \"...\", \"XXX\"}, 'X') << wins({\"..X\", \"O.X\", \"O.X\"}, 'X') << wins({\"XOX\", \"OXO\", \"OXO\"}, 'X') << wins({\"...\", \"...\", \"...\"}, 'X');", prints: '1100' },
        ],
      },
      done: t('8 ways to win, all covered. We tried rows, columns, both diagonals, and boards where nobody wins.', '8 طرق للكسب، وكلهم متغطيين. جربنا صفوف وعواميد والاتنين اللي بالورب، ولوحات محدش كسب فيها.'),
    },
    {
      id: 'full',
      kind: 'code',
      mode: 'build',
      from: 'wins',
      title: t('4. Is the board full?', '4. اللوحة اتملت؟'),
      body: t('Add `isFull(board)`. It returns `true` when no `.` is left.', 'ضيف `isFull(board)`. بترجع `true` لما مايفضلش ولا `.`.'),
      start: '',
      solution: all([PRINT, PLACE, WINS, FULL], cpp`std::cout << isFull({"XOX", "OXO", "OXO"}) << isFull({"XOX", "O.O", "OXO"});`),
      hints: [t('`return false;` at the first dot, and `return true;` after the loops.', '`return false;` عند أول نقطة، و`return true;` بعد الـ loops.')],
      check: {
        calls: [{ code: 'std::cout << isFull({"XOX", "OXO", "OXO"}) << isFull({"XOX", "OXO", "OX."}) << isFull({".OX", "OXO", "OXO"}) << isFull({"...", "...", "..."});', prints: '1000' }],
      },
      done: t('Four small tools, all tested. The game itself is now the easy part.', '4 أدوات صغيرة وكلهم متجربين. دلوقتي اللعبة نفسها هي الجزء السهل.'),
    },
    {
      id: 'game',
      kind: 'code',
      mode: 'build',
      from: 'full',
      title: t('5. Play!', '5. العب!'),
      body: t('Replace what is in `main` with the game. `X` begins. Repeat:\n- read `row col` (0 to 2)\n- if the move is not allowed, print `Try again` and let the **same** player choose again\n- print the board\n- on a win print `X wins!` (or `O wins!`) and stop\n- on a full board print `Draw!` and stop\n- otherwise it is the other player\'s turn', 'بدّل اللي جوه `main` باللعبة. `X` بيبدأ. وكرر:\n- اقرا `row col` (من 0 لـ 2)\n- لو الحركة ممنوعة، اطبع `Try again` وخلي **نفس** اللاعب يختار تاني\n- اطبع اللوحة\n- لو كسب اطبع `X wins!` (أو `O wins!`) واقف\n- لو اللوحة اتملت اطبع `Draw!` واقف\n- غير كده الدور على التاني'),
      start: '',
      input: '1 1\n0 0\n0 2\n0 1\n2 0',
      solution: all([PRINT, PLACE, WINS, FULL], cpp`std::vector<std::string> board = {"...", "...", "..."};
char player = 'X';
int row = 0;
int col = 0;
while (std::cin >> row >> col) {
  if (!place(board, row, col, player)) {
    std::cout << "Try again\n";
    continue;
  }
  printBoard(board);
  if (wins(board, player)) {
    std::cout << player << " wins!\n";
    break;
  }
  if (isFull(board)) {
    std::cout << "Draw!\n";
    break;
  }
  player = player == 'X' ? 'O' : 'X';
}`),
      hints: [
        t('`while (std::cin >> row >> col)` reads moves until there are none left.', '`while (std::cin >> row >> col)` بتقرا الحركات لحد ما تخلص.'),
        t('`if (!place(board, row, col, player))`: print `Try again`, then `continue;` so that the turn does not change.', '`if (!place(board, row, col, player))`: اطبع `Try again` وبعدها `continue;` عشان الدور مايتغيرش.'),
        t('Check the win **before** the draw: the ninth move can win.', 'اسأل عن الكسب **قبل** التعادل: الحركة التاسعة ممكن تكسّب.'),
      ],
      check: { cases: [
        { input: '1 1\n0 0\n0 2\n0 1\n2 0', output: '...\n.X.\n...\nO..\n.X.\n...\nO.X\n.X.\n...\nOOX\n.X.\n...\nOOX\n.X.\nX..\nX wins!' },
        { input: '0 0\n0 0\n5 1\n1 1', output: 'X..\n...\n...\nTry again\nTry again\nX..\n.O.\n...' },
        { input: '0 0 0 1 0 2 1 0 1 2 1 1 2 0 2 2 2 1', output: 'X..\n...\n...\nXO.\n...\n...\nXOX\n...\n...\nXOX\nO..\n...\nXOX\nO.X\n...\nXOX\nOOX\n...\nXOX\nOOX\nX..\nXOX\nOOX\nX.O\nXOX\nOOX\nXXO\nDraw!' },
        { input: '0 0 1 0 0 1 1 1 2 2 1 2 0 2', output: 'X..\n...\n...\nX..\nO..\n...\nXX.\nO..\n...\nXX.\nOO.\n...\nXX.\nOO.\n..X\nXX.\nOOO\n..X\nO wins!' },
      ] },
      done: t('You wrote a real game. Look at `main`: it reads like the rules on the box.', 'إنت كتبت لعبة حقيقية. بص على `main`: بتتقري كأنها قواعد اللعبة المكتوبة على العلبة.'),
    },
    {
      id: 'yours',
      kind: 'code',
      mode: 'play',
      from: 'game',
      title: t('Make it yours', 'خليها بتاعتك'),
      body: t('Change anything you like. Ideas:\n- number the rows and columns when you print\n- let players count from 1 instead of 0\n- print whose turn it is\n- make the players `@` and `#`', 'غيّر أي حاجة تعجبك. كام فكرة:\n- اطبع أرقام الصفوف والعواميد\n- خلي اللاعبين يعدّوا من 1 بدل 0\n- اطبع الدور على مين\n- خلي اللاعبين `@` و`#`'),
      start: '',
      input: '1 1',
      solution: all([PRINT, PLACE, WINS, FULL], cpp`std::vector<std::string> board = {"...", "...", "..."};
char player = '@';
int row = 0;
int col = 0;
while (std::cin >> row >> col) {
  if (!place(board, row, col, player)) {
    std::cout << "Try again\n";
    continue;
  }
  printBoard(board);
  if (wins(board, player)) {
    std::cout << player << " wins!\n";
    break;
  }
  if (isFull(board)) {
    std::cout << "Draw!\n";
    break;
  }
  player = player == '@' ? '#' : '@';
}`),
      hints: [t('For counting from 1: `place(board, row - 1, col - 1, player)`.', 'عشان تعدّ من 1: `place(board, row - 1, col - 1, player)`.')],
      check: { differentFrom: '...\n.X.\n...' },
      done: t('That is how games are made: something small that works, and then one idea at a time.', 'الألعاب بتتعمل كده: حاجة صغيرة شغالة، وبعدها فكرة ورا فكرة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 5, done', 'الفصل الخامس خلص'),
      points: [
        t('You planned the data first, then the actions.', 'خططت للداتا الأول، وبعدين الأفعال.'),
        t('You kept a grid in a vector and protected its borders.', 'خليت شبكة جوه vector وحميت حدودها.'),
        t('You chose `&` to change the board and `const &` to read it.', 'استخدمت `&` عشان تغيّر اللوحة، و`const &` عشان تقراها.'),
        t('You tested every function alone before putting the game together.', 'جربت كل دالة لوحدها قبل ما تركّب اللعبة.'),
      ],
      next: t('Next chapter: from one file to a real project on your own computer.', 'الفصل الجاي: من ملف واحد لمشروع حقيقي على جهازك.'),
    },
  ],
};
