import type { Lesson } from '../types.ts';
import { cpp, files, p, t } from '../write.ts';

const WORDS_H = cpp`#pragma once
#include <random>
#include <string>

namespace words {
std::string pick(std::mt19937& gen);
}`;
const LIST = cpp`#include "words.h"
#include <vector>

static const std::vector<std::string> ALL = {
  "tiger", "planet", "bridge", "camel", "orange", "window"
};`;
const WORDS = cpp`${LIST}

std::string words::pick(std::mt19937& gen) {
  std::uniform_int_distribution<int> place(0, ALL.size() - 1);
  return ALL[place(gen)];
}`;

const gameH = (...more: string[]) => `#pragma once\n#include <string>\n\nnamespace game {\n${more.join('\n')}\n}`;
const LIMIT = 'inline constexpr int MAX_MISSES = 6;\n';
const MASK_H = 'std::string mask(const std::string& word, const std::string& tried);';
const MISSES_H = 'int misses(const std::string& word, const std::string& tried);';
const STATE_H = 'enum class State { Playing, Won, Lost };\n';
const STATE_FN = 'State state(const std::string& word, const std::string& tried);';

const MASK = cpp`#include "game.h"

std::string game::mask(const std::string& word, const std::string& tried) {
  std::string shown;
  for (char c : word) {
    if (tried.find(c) == std::string::npos) {
      shown += '_';
    } else {
      shown += c;
    }
  }
  return shown;
}`;
const MISSES = cpp`int game::misses(const std::string& word, const std::string& tried) {
  int count = 0;
  for (char c : tried) {
    if (word.find(c) == std::string::npos) {
      count++;
    }
  }
  return count;
}`;
const STATE = cpp`game::State game::state(const std::string& word, const std::string& tried) {
  if (mask(word, tried) == word) {
    return State::Won;
  }
  if (misses(word, tried) >= MAX_MISSES) {
    return State::Lost;
  }
  return State::Playing;
}`;

const mainFile = (includes: string[], body: string) => `#include <iostream>
#include <random>
#include <string>
${includes.map((i) => `#include "${i}"`).join('\n')}

int main() {
${body.trim().split('\n').map((l) => (l ? `  ${l}` : l)).join('\n')}
  return 0;
}`;

const PICK = cpp`int number;
std::cin >> number;
std::mt19937 gen(number);
std::cout << words::pick(gen) << "\n";`;
const FULL = cpp`int number;
std::cin >> number;
std::mt19937 gen(number);
const std::string word = words::pick(gen);
std::string tried;

while (game::state(word, tried) == game::State::Playing) {
  std::cout << game::mask(word, tried) << "\n";
  char letter;
  std::cin >> letter;
  if (tried.find(letter) == std::string::npos) {
    tried += letter;
  }
}

if (game::state(word, tried) == game::State::Won) {
  std::cout << "You won: " << word << "\n";
} else {
  std::cout << "You lost: " << word << "\n";
}`;

export const wordGame: Lesson = {
  id: 'c6-project',
  title: t('Project: a word game in several files', 'مشروع: لعبة كلمات في كذا ملف'),
  shortTitle: 'Word game',
  goal: t('Build a guessing game the way real projects are built.', 'اعمل لعبة تخمين بنفس طريقة المشاريع الحقيقية.'),
  xp: 130,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('The game', 'اللعبة'),
      body: p(
        [
          'The computer picks a secret word and shows `_____`. You guess letters. A right letter appears in its place: `t____`. After 6 wrong letters you have lost.',
          'First decide **which file knows what**:',
          '- `words`: the list, and picking one at random\n- `game`: the rules. What is visible, how many misses, is it over?\n- `main.cpp`: talking to the player. Nothing else.',
          'The player types a **game number** at the start. It is the seed, so two friends with the same number get the same word, and we can test everything.',
        ],
        [
          'الكمبيوتر بيختار كلمة سرية ويعرض `_____`. وإنت بتخمّن حروف. الحرف الصح بيظهر في مكانه: `t____`. وبعد 6 حروف غلط تبقى خسرت.',
          'الأول قرر **أنهي ملف يعرف إيه**:',
          '- `words`: القايمة، واختيار واحدة بالحظ\n- `game`: القواعد. إيه اللي باين؟ وكام غلطة؟ وخلصت ولا لسه؟\n- `main.cpp`: الكلام مع اللاعب، وبس.',
          'اللاعب بيكتب **رقم اللعبة** في الأول. ده الـ seed، فاتنين صحاب بنفس الرقم هيطلعلهم نفس الكلمة، وإحنا نقدر نختبر كل حاجة.',
        ],
      ),
    },
    {
      id: 'words',
      kind: 'code',
      mode: 'write',
      title: t('1. Pick a word', '1. اختار كلمة'),
      body: t('The header and the list are ready. Write `words::pick(gen)` in `words.cpp`: it returns a random word from `ALL`. For game number 7 the screen shows `tiger`.', 'الـ header والقايمة جاهزين. اكتب `words::pick(gen)` في `words.cpp`: بترجّع كلمة عشوائية من `ALL`. مع لعبة رقم 7 الشاشة هتطلع `tiger`.'),
      start: files({ 'words.cpp': `${LIST}\n\n// Write words::pick here`, 'words.h': WORDS_H, 'main.cpp': mainFile(['words.h'], PICK) }),
      input: '7',
      solution: files({ 'words.cpp': WORDS, 'words.h': WORDS_H, 'main.cpp': mainFile(['words.h'], PICK) }),
      hints: [
        t('`std::string words::pick(std::mt19937& gen)`', '`std::string words::pick(std::mt19937& gen)`'),
        t('A distribution from `0` to `ALL.size() - 1` gives the place.', 'distribution من `0` لـ `ALL.size() - 1` بيديك المكان.'),
      ],
      check: { cases: [{ input: '7', output: 'tiger' }, { input: '3', output: 'camel' }, { input: '5', output: 'planet' }, { input: '4', output: 'window' }] },
      done: t('The list is `static`, so no other file can see the secret words.', 'القايمة `static`، فمفيش ملف تاني يقدر يشوف الكلمات السرية.'),
    },
    {
      id: 'mask',
      kind: 'code',
      mode: 'build',
      from: 'words',
      title: t('2. Hide it', '2. خبّيها'),
      body: t('Two new files. Write `game::mask(word, tried)` in `game.cpp`. `tried` is a text with all letters guessed so far. Letters that are not in it become `_`:\n\n`mask("tiger", "gt")` → `t_g__`\n\nThen include `"game.h"` in `main.cpp` and try it there.', 'فيه ملفين جداد. اكتب `game::mask(word, tried)` في `game.cpp`. و`tried` نص فيه كل الحروف اللي اتخمّنت لحد دلوقتي. الحروف اللي مش فيه بتبقى `_`:\n\n`mask("tiger", "gt")` ← `t_g__`\n\nوبعدها اعمل include لـ `"game.h"` في `main.cpp` وجرّبها هناك.'),
      start: files({ 'game.h': gameH(MASK_H), 'game.cpp': '#include "game.h"\n\n// Write game::mask here' }),
      input: '7',
      solution: files({ 'words.cpp': WORDS, 'words.h': WORDS_H, 'main.cpp': mainFile(['words.h', 'game.h'], cpp`std::cout << game::mask("tiger", "gt") << "\n";`), 'game.h': gameH(MASK_H), 'game.cpp': MASK }),
      hints: [
        t('Build a new text, letter by letter. `tried.find(c) == std::string::npos` means "not guessed".', 'ابني نص جديد حرف حرف. `tried.find(c) == std::string::npos` يعني "ماتخمّنش".'),
        t('`for (char c : word)`, then add either `\'_\'` or `c`.', '`for (char c : word)`، وبعدها زوّد يا `\'_\'` يا `c`.'),
      ],
      check: {
        calls: [
          { code: 'std::cout << game::mask("tiger", "gt");', prints: 't_g__' },
          { code: 'std::cout << game::mask("orange", "") << game::mask("camel", "lemac") << game::mask("bee", "ez");', prints: '______camel_ee' },
        ],
        uses: [{ code: 'main.cpp: #include "game.h"', say: t('Include `"game.h"` in `main.cpp`.', 'اعمل include لـ `"game.h"` في `main.cpp`.') }],
      },
      done: t('The rules know nothing about the screen. They get text and return text, so they are easy to test.', 'القواعد ماتعرفش حاجة عن الشاشة. بتاخد نص وترجّع نص، فسهل تختبرها.'),
    },
    {
      id: 'misses',
      kind: 'code',
      mode: 'build',
      from: 'mask',
      title: t('3. Count the mistakes', '3. عد الغلطات'),
      body: t('Add `game::misses(word, tried)`: how many letters in `tried` are **not** in `word`? This time you write the line in `game.h` yourself.', 'ضيف `game::misses(word, tried)`: كام حرف في `tried` **مش** موجود في `word`؟ المرة دي اكتب السطر اللي في `game.h` بنفسك.'),
      start: files({ 'game.h': gameH(MASK_H) }),
      input: '7',
      solution: files({ 'words.cpp': WORDS, 'words.h': WORDS_H, 'main.cpp': mainFile(['words.h', 'game.h'], cpp`std::cout << game::misses("tiger", "txg") << "\n";`), 'game.h': gameH(MASK_H, MISSES_H), 'game.cpp': `${MASK}\n\n${MISSES}` }),
      hints: [
        t('In the header, inside `namespace game { }`: `int misses(const std::string& word, const std::string& tried);`', 'في الـ header، جوه `namespace game { }`: ‏`int misses(const std::string& word, const std::string& tried);`'),
        t('The loop goes over `tried` this time and asks `word.find(c)`.', 'الـ loop المرة دي على `tried`، وبتسأل `word.find(c)`.'),
      ],
      check: { calls: [{ code: 'std::cout << game::misses("tiger", "txg") << game::misses("tiger", "") << game::misses("tiger", "tiger") << game::misses("camel", "xyzb");', prints: '1004' }] },
      done: t('No counter that somebody could forget to increase. The number is worked out from what happened.', 'مفيش عداد حد ممكن ينسى يزوّده. الرقم بيتحسب من اللي حصل فعلًا.'),
    },
    {
      id: 'state',
      kind: 'code',
      mode: 'build',
      from: 'misses',
      title: t('4. Is it over?', '4. خلصت؟'),
      body: t('In `game.h`, inside the namespace, add:\n\n- `enum class State { Playing, Won, Lost };`\n- `inline constexpr int MAX_MISSES = 6;`\n- the promise for `state(word, tried)`, which returns a `State`\n\n`Won` when nothing is hidden any more, `Lost` with 6 misses, otherwise `Playing`.', 'في `game.h` جوه الـ namespace ضيف:\n\n- `enum class State { Playing, Won, Lost };`\n- `inline constexpr int MAX_MISSES = 6;`\n- الوعد بتاع `state(word, tried)` اللي بترجّع `State`\n\n`Won` لما مفيش حاجة مستخبية، و`Lost` مع 6 غلطات، وغير كده `Playing`.'),
      start: files({ 'game.h': gameH(MASK_H) }),
      input: '7',
      solution: files({
        'words.cpp': WORDS,
        'words.h': WORDS_H,
        'main.cpp': mainFile(['words.h', 'game.h'], cpp`std::cout << (game::state("tiger", "ti") == game::State::Playing) << "\n";`),
        'game.h': gameH(STATE_H, LIMIT, MASK_H, MISSES_H, STATE_FN),
        'game.cpp': [MASK, MISSES, STATE].join('\n\n'),
      }),
      hints: [
        t('In `game.cpp` the return type needs its last name: `game::State game::state(...)`.', 'في `game.cpp` نوع الرجوع محتاج اسم العيلة: `game::State game::state(...)`.'),
        t('Won: `mask(word, tried) == word`. You have already done the hard part.', 'الكسب: `mask(word, tried) == word`. الجزء الصعب إنت عملته خلاص.'),
        t('Lost: `misses(word, tried) >= MAX_MISSES`', 'الخسارة: `misses(word, tried) >= MAX_MISSES`'),
      ],
      check: {
        calls: [
          { code: 'std::cout << (game::state("tiger", "") == game::State::Playing) << (game::state("tiger", "tiger") == game::State::Won) << (game::state("tiger", "abcdfh") == game::State::Lost);', prints: '111' },
          { code: 'std::cout << (game::state("tiger", "abcdf") == game::State::Playing) << (game::state("tiger", "abcdfregit") == game::State::Won) << (game::MAX_MISSES == 6);', prints: '111' },
        ],
      },
      done: t('Three small functions that use each other. We tried 5 and 6 misses, because bugs live at the edge.', '3 دوال صغيرة بتستخدم بعض. وجربنا 5 و6 غلطات، لأن الـ bugs عايشة على الحدود.'),
    },
    {
      id: 'loop',
      kind: 'code',
      mode: 'build',
      from: 'state',
      title: t('5. Play!', '5. العب!'),
      body: t('Now `main`. Read the game number, pick the word, and start with an empty `tried`. While the state is `Playing`: print the mask on a line, read a letter, and add it to `tried` if it is new. At the end print `You won: tiger` or `You lost: tiger`.\n\nGame 7 with the letters `t i g e r` shows:\n\n`_____`\n`t____`\n`ti___`\n`tig__`\n`tige_`\n`You won: tiger`', 'دلوقتي `main`. اقرا رقم اللعبة، واختار الكلمة، وابدأ بـ `tried` فاضية. طول ما الحالة `Playing`: اطبع الـ mask في سطر، واقرا حرف، وزوّده على `tried` لو جديد. وفي الآخر اطبع `You won: tiger` أو `You lost: tiger`.\n\nلعبة 7 بالحروف `t i g e r` بتطلع:\n\n`_____`\n`t____`\n`ti___`\n`tig__`\n`tige_`\n`You won: tiger`'),
      start: files({ 'game.h': gameH(MASK_H) }),
      input: '7 t i g e r',
      solution: files({
        'main.cpp': mainFile(['words.h', 'game.h'], FULL),
        'words.cpp': WORDS,
        'words.h': WORDS_H,
        'game.h': gameH(STATE_H, LIMIT, MASK_H, MISSES_H, STATE_FN),
        'game.cpp': [MASK, MISSES, STATE].join('\n\n'),
      }),
      hints: [
        t('`while (game::state(word, tried) == game::State::Playing) { ... }`', '`while (game::state(word, tried) == game::State::Playing) { ... }`'),
        t('Read with `char letter; std::cin >> letter;`. It skips spaces and new lines.', 'اقرا بـ `char letter; std::cin >> letter;`. بتفوّت المسافات والسطور.'),
        t('Is it new? `tried.find(letter) == std::string::npos`', 'جديد؟ `tried.find(letter) == std::string::npos`'),
      ],
      check: {
        cases: [
          { input: '7 t i g e r', output: '_____\nt____\nti___\ntig__\ntige_\nYou won: tiger' },
          { input: '3 x y z b d f', output: '_____\n_____\n_____\n_____\n_____\n_____\nYou lost: camel' },
          { input: '7 e x x r i g t', output: '_____\n___e_\n___e_\n___e_\n___er\n_i_er\n_iger\nYou won: tiger' },
        ],
      },
      done: t('A complete game in 5 files. And `main` is so short that you can read the rules of the evening in it.', 'لعبة كاملة في 5 ملفات. و`main` قصيرة لدرجة إنك تقرا فيها حكاية اللعبة كلها.'),
    },
    {
      id: 'yours',
      kind: 'code',
      mode: 'play',
      from: 'loop',
      title: t('6. Make it yours', '6. خليها بتاعتك'),
      body: t('Change whatever you like. Some ideas:\n\n- show how many misses are left\n- write your own words in `words.cpp`\n- show the wrong letters\n- say something nice for a perfect game', 'غيّر اللي يعجبك. شوية أفكار:\n\n- اعرض باقي كام غلطة\n- اكتب كلماتك إنت في `words.cpp`\n- اعرض الحروف الغلط\n- قول حاجة حلوة لو اللاعب ماغلطش ولا مرة'),
      start: files({ 'game.h': gameH(MASK_H) }),
      input: '7 t i g e r',
      solution: files({
        'main.cpp': mainFile(['words.h', 'game.h'], FULL.replace('tried) << "\\n";', 'tried) << "  "\n            << game::MAX_MISSES - game::misses(word, tried) << " left\\n";')),
        'words.cpp': WORDS,
        'words.h': WORDS_H,
        'game.h': gameH(STATE_H, LIMIT, MASK_H, MISSES_H, STATE_FN),
        'game.cpp': [MASK, MISSES, STATE].join('\n\n'),
      }),
      hints: [t('Misses left: `game::MAX_MISSES - game::misses(word, tried)`', 'الباقي: `game::MAX_MISSES - game::misses(word, tried)`')],
      check: { differentFrom: '_____\nt____\nti___\ntig__\ntige_\nYou won: tiger' },
      done: t('Did you notice that you only had to touch one or two files? That is what good structure buys you.', 'خدت بالك إنك مالمستش غير ملف أو اتنين؟ هو ده اللي التقسيم الحلو بيكسّبهولك.'),
    },
    {
      id: 'home',
      kind: 'idea',
      title: t('Take it home', 'خدها البيت'),
      body: p(
        [
          'You have everything you need to make this a real project on your computer:',
          '- Make a folder `wordgame` and copy the five files into it.\n- Write a `CMakeLists.txt` with `add_executable(wordgame main.cpp game.cpp words.cpp)`.\n- `cmake -S . -B build`, then `cmake --build build`, then `./build/wordgame`.\n- `git init`, a `.gitignore` with `build/`, and your first commit.',
          'For a real surprise, replace the game number with a `std::random_device`. Then send it to a friend and watch them play.',
        ],
        [
          'معاك كل اللي محتاجه عشان ده يبقى مشروع حقيقي على جهازك:',
          '- اعمل فولدر `wordgame` وانسخ فيه الخمس ملفات.\n- اكتب `CMakeLists.txt` فيه `add_executable(wordgame main.cpp game.cpp words.cpp)`.\n- `cmake -S . -B build` وبعدها `cmake --build build` وبعدها `./build/wordgame`.\n- `git init`، و`.gitignore` فيه `build/`، وأول commit ليك.',
          'ولو عايز مفاجأة بجد بدّل رقم اللعبة بـ `std::random_device`. وابعتها لصاحبك واتفرج عليه وهو بيلعب.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 6: done', 'فصل 6: خلص'),
      points: [
        t('You split a program by topic, with headers and source files.', 'بتقسم البرنامج حسب الموضوع، بـ headers وsource files.'),
        t('Namespaces, `enum class` and random numbers work together.', 'الـ namespaces و`enum class` والأرقام العشوائية بيشتغلوا مع بعض.'),
        t('You can build, debug, test and save a real project on your own computer.', 'بتعرف تبني وتعمل debug وتختبر وتحفظ مشروع حقيقي على جهازك.'),
      ],
      next: t('Next chapter: what really happens in memory. Pointers are coming.', 'الفصل الجاي: إيه اللي بيحصل في الذاكرة بجد. الـ pointers جايين.'),
    },
  ],
};
