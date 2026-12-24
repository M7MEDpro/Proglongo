import type { Lesson } from '../types.ts';
import { main, t } from '../write.ts';

export const guessGame: Lesson = {
  id: 'w2-l4',
  title: t('Project: guess the number', 'مشروع: خمّن الرقم'),
  shortTitle: 'Project: guess the number',
  goal: t('Build a guessing game, then teach the computer to play it better than you.', 'ابني لعبة تخمين، وبعدين علّم الكمبيوتر يلعبها أحسن منك.'),
  xp: 120,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('The game', 'اللعبة'),
      body: t('There is a secret number from 1 to 100. The player guesses, and the game answers "too low" or "too high" until they get it.\n\nIn words, before any code:\n- read a guess\n- compare it: lower, higher, or equal\n- if it is not equal, go again\n- count the tries\n\nOne thing about this site: you type all the guesses **before** you press Run, separated by spaces. On your own computer the game waits for each one.', 'فيه رقم سري من 1 لـ 100. اللاعب بيخمّن، واللعبة ترد "قليل" أو "كتير" لحد ما يجيبه.\n\nبالكلام، قبل أي كود:\n- اقرا تخمين\n- قارنه: أقل، أكبر، ولا هو\n- لو مش هو، لف تاني\n- عِد المحاولات\n\nحاجة خاصة بالموقع: هنا بتكتب كل التخمينات **قبل** ما تدوس Run، وبينهم مسافات. على جهازك اللعبة بتستنى كل واحد لوحده.'),
    },
    {
      id: 'one-guess',
      kind: 'code',
      mode: 'build',
      title: t('Piece 1: one guess', 'حتة 1: تخمين واحد'),
      body: t('The secret is 42. Read one guess and print `Too low`, `Too high` or `Correct!`, followed by a new line.', 'الرقم السري 42. اقرا تخمين واحد واطبع `Too low` أو `Too high` أو `Correct!`، وبعدها سطر جديد.'),
      start: main`
const int secret = 42;
int guess = 0;
std::cin >> guess;
`,
      input: '50',
      solution: main`
const int secret = 42;
int guess = 0;
std::cin >> guess;
if (guess < secret) {
  std::cout << "Too low\n";
} else if (guess > secret) {
  std::cout << "Too high\n";
} else {
  std::cout << "Correct!\n";
}`,
      hints: [t('Three endings: `if`, `else if`, `else`.', 'تلات نهايات: `if` و`else if` و`else`.')],
      check: { cases: [{ input: '50', output: 'Too high' }, { input: '10', output: 'Too low' }, { input: '42', output: 'Correct!' }, { input: '41', output: 'Too low' }, { input: '43', output: 'Too high' }] },
      done: t('That is one full round. Now repeat it.', 'دي لفة كاملة. دلوقتي نكررها.'),
    },
    {
      id: 'again',
      kind: 'code',
      mode: 'build',
      from: 'one-guess',
      title: t('Piece 2: until they get it', 'حتة 2: لحد ما يجيبه'),
      body: t('Keep reading guesses until the right one. Then print how many tries it took:\n\n`Tries: 3`', 'فضّل اقرا تخمينات لحد الصح. وبعدها اطبع أخد كام محاولة:\n\n`Tries: 3`'),
      start: '',
      input: '50 25 42',
      solution: main`
const int secret = 42;
int guess = 0;
int tries = 0;
do {
  std::cin >> guess;
  tries++;
  if (guess < secret) {
    std::cout << "Too low\n";
  } else if (guess > secret) {
    std::cout << "Too high\n";
  } else {
    std::cout << "Correct!\n";
  }
} while (guess != secret);
std::cout << "Tries: " << tries << "\n";`,
      hints: [
        t('There is always at least one guess. Which loop fits that?', 'دايمًا فيه تخمين واحد على الأقل. أنهي loop تناسب ده؟'),
        t('Put the read and the whole `if` chain inside, and count one try per round.', 'حط القراية وسلسلة الـ `if` كلها جوه، وعِد محاولة في كل لفة.'),
      ],
      check: { cases: [{ input: '50 25 42', output: 'Too high\nToo low\nCorrect!\nTries: 3' }, { input: '42', output: 'Correct!\nTries: 1' }, { input: '1 100 41 43 42', output: 'Too low\nToo high\nToo low\nToo high\nCorrect!\nTries: 5' }] },
      done: t('It is a real game now.', 'دلوقتي بقت لعبة بجد.'),
    },
    {
      id: 'limit',
      kind: 'code',
      mode: 'build',
      from: 'again',
      title: t('Piece 3: seven tries', 'حتة 3: سبع محاولات'),
      body: t('Make it tense: at most **7** tries. If they run out, print `Out of tries. It was 42` instead of the `Tries:` line.', 'خليها مشوّقة: **7** محاولات بالكتير. لو خلصوا اطبع `Out of tries. It was 42` مكان سطر `Tries:`.'),
      start: '',
      input: '1 2 3 4 5 6 7',
      solution: main`
const int secret = 42;
const int limit = 7;
int guess = 0;
int tries = 0;
do {
  std::cin >> guess;
  tries++;
  if (guess < secret) {
    std::cout << "Too low\n";
  } else if (guess > secret) {
    std::cout << "Too high\n";
  } else {
    std::cout << "Correct!\n";
  }
} while (guess != secret && tries < limit);
if (guess == secret) {
  std::cout << "Tries: " << tries << "\n";
} else {
  std::cout << "Out of tries. It was " << secret << "\n";
}`,
      hints: [
        t('Go again only if it is wrong **and** there are tries left.', 'لف تاني بس لو غلط **و** لسه فيه محاولات.'),
        t('After the loop you do not know why it ended. Ask: `guess == secret`?', 'بعد الـ loop إنت مش عارف خلصت ليه. اسأل: `guess == secret`؟'),
      ],
      check: {
        cases: [
          { input: '1 2 3 4 5 6 7', output: 'Too low\nToo low\nToo low\nToo low\nToo low\nToo low\nToo low\nOut of tries. It was 42' },
          { input: '50 42', output: 'Too high\nCorrect!\nTries: 2' },
          { input: '1 2 3 4 5 6 42', output: 'Too low\nToo low\nToo low\nToo low\nToo low\nToo low\nCorrect!\nTries: 7' },
        ],
      },
      done: t('Winning on the 7th try is the edge case, and yours handles it.', 'الفوز في المحاولة السابعة هو الحد الصعب، وبرنامجك عامل حسابه.'),
    },
    {
      id: 'strategy',
      kind: 'idea',
      title: t('Why seven is enough', 'ليه سبعة كفاية'),
      body: t('Guess 50. Whatever the answer is, **half** the numbers are gone. Then guess the middle of what is left, and half of those are gone too:\n\n100, 50, 25, 12, 6, 3, 1\n\nSeven guesses always find any number from 1 to 100. For a million numbers it takes only 20. This idea is called **binary search**, and it is how a computer finds one name in a huge sorted list in an instant.\n\nSo let us swap sides: you choose the secret, and the computer guesses.', 'خمّن 50. مهما كان الرد، **نص** الأرقام راحت. وبعدين خمّن نص اللي فاضل، ونصهم يروحوا كمان:\n\n100, 50, 25, 12, 6, 3, 1\n\nسبع تخمينات دايمًا بيجيبوا أي رقم من 1 لـ 100. ومع مليون رقم 20 تخمين بس. الفكرة دي اسمها **binary search**، وبيها الكمبيوتر بيلاقي اسم واحد في قايمة ضخمة مترتبة في لحظة.\n\nيبقى يلا نبدّل الأدوار: إنت تختار الرقم السري، والكمبيوتر يخمّن.'),
    },
    {
      id: 'computer',
      kind: 'code',
      mode: 'write',
      title: t('Boss: the computer plays', 'الـ Boss: الكمبيوتر يلعب'),
      body: t('Read a secret from 1 to 100. The computer keeps two boxes, `low` and `high`, around the numbers still possible, and always guesses the middle: `(low + high) / 2`.\n\nPrint every guess on its own line, then `Found in 7`.\n\nFor the secret 42: 50, 25, 37, 43, 40, 41, 42.', 'اقرا رقم سري من 1 لـ 100. الكمبيوتر عنده صندوقين، `low` و`high`، حوالين الأرقام اللي لسه ممكنة، ودايمًا بيخمّن النص: `(low + high) / 2`.\n\nاطبع كل تخمين في سطر، وبعدها `Found in 7`.\n\nمع الرقم 42: ‏50, 25, 37, 43, 40, 41, 42.'),
      start: main`
int secret = 0;
std::cin >> secret;
int low = 1;
int high = 100;
int tries = 0;
`,
      input: '42',
      solution: main`
int secret = 0;
std::cin >> secret;
int low = 1;
int high = 100;
int tries = 0;
while (low <= high) {
  int guess = (low + high) / 2;
  tries++;
  std::cout << guess << "\n";
  if (guess == secret) {
    break;
  }
  if (guess < secret) {
    low = guess + 1;
  } else {
    high = guess - 1;
  }
}
std::cout << "Found in " << tries;`,
      hints: [
        t('Too low? Then the secret is above the guess, so `low = guess + 1`.', 'قليل؟ يبقى السر فوق التخمين، فـ `low = guess + 1`.'),
        t('Too high? `high = guess - 1`.', 'كتير؟ `high = guess - 1`.'),
        t('Compute the guess again on every round, inside the loop.', 'احسب التخمين من جديد في كل لفة، جوه الـ loop.'),
      ],
      check: {
        cases: [
          { input: '42', output: '50\n25\n37\n43\n40\n41\n42\nFound in 7' }, { input: '50', output: '50\nFound in 1' },
          { input: '1', output: '50\n25\n12\n6\n3\n1\nFound in 6' }, { input: '100', output: '50\n75\n88\n94\n97\n99\n100\nFound in 7' },
        ],
      },
      done: t('Step through it and watch `low` and `high` close in on the secret. You just wrote one of the most important algorithms there is.', 'امشي خطوة خطوة واتفرج على `low` و`high` وهما بيقفلوا على السر. إنت لسه كاتب واحدة من أهم الخوارزميات في البرمجة.'),
    },
    {
      id: 'yours',
      kind: 'code',
      mode: 'play',
      from: 'limit',
      title: t('Make it yours', 'خليها بتاعتك'),
      body: t('Ideas:\n- say `Very close!` when the guess is within 3\n- refuse guesses outside 1 to 100 without counting them\n- print how many tries are left\n\nOn your own computer, a random secret needs `<cstdlib>` and `<ctime>`, then `std::srand(std::time(nullptr));` once and `std::rand() % 100 + 1`. This site always uses a fixed secret, so your program can be checked.', 'كام فكرة:\n- قول `Very close!` لو التخمين قريب بفرق 3\n- ارفض أي تخمين بره من 1 لـ 100 ومن غير ما تحسبه محاولة\n- اطبع فاضل كام محاولة\n\nعلى جهازك، الرقم العشوائي محتاج `<cstdlib>` و`<ctime>`، وبعدها `std::srand(std::time(nullptr));` مرة واحدة، و`std::rand() % 100 + 1`. الموقع بيستخدم رقم ثابت عشان يقدر يراجع برنامجك.'),
      start: '',
      input: '50 44 42',
      solution: main`
const int secret = 42;
int guess = 0;
do {
  std::cin >> guess;
  int distance = guess > secret ? guess - secret : secret - guess;
  if (distance == 0) {
    std::cout << "Correct!\n";
  } else if (distance <= 3) {
    std::cout << "Very close!\n";
  } else {
    std::cout << "Far away\n";
  }
} while (guess != secret);`,
      hints: [t('The distance is `guess - secret`, or the other way around if that is negative.', 'الفرق هو `guess - secret`، أو العكس لو طلع سالب.')],
      check: { differentFrom: 'Too high\nToo high\nCorrect!\nTries: 3' },
      done: t('Send the code to a friend and see who needs fewer tries.', 'ابعت الكود لصاحبك وشوفوا مين يجيبه في محاولات أقل.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 3, done', 'الفصل التالت خلص'),
      points: [
        t('You built one round first, then repeated it.', 'بنيت لفة واحدة الأول، وبعدين كررتها.'),
        t('You chose the loop that fits: at least once, so `do-while`.', 'اخترت الـ loop المناسبة: مرة على الأقل، يبقى `do-while`.'),
        t('You wrote a binary search.', 'كتبت binary search.'),
        t('Variables, decisions and loops: with these three, you can already compute anything a computer can.', 'متغيرات وقرارات وloops: بالتلاتة دول تقدر تحسب أي حاجة الكمبيوتر يقدر يحسبها.'),
      ],
      next: t('Next chapter: functions, so you can name a piece of work and reuse it.', 'الفصل الجاي: الدوال، عشان تسمّي حتة شغل وتستخدمها تاني.'),
    },
  ],
};
