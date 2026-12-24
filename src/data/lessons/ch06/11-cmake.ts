import type { Lesson } from '../types.ts';
import { cpp, p, t } from '../write.ts';

const MAIN = cpp`#include <iostream>
#include "score.h"

int main() {
  std::cout << "Bonus: " << bonus(3) << "\n";
  return 0;
}
`;
const SCORE_H = cpp`#pragma once

int bonus(int level);
`;
const SCORE = cpp`#include "score.h"

int bonus(int level) {
  return level * 10;
}
`;
const LISTS = `cmake_minimum_required(VERSION 3.20)
project(Game CXX)

set(CMAKE_CXX_STANDARD 20)

add_executable(game main.cpp score.cpp)
target_compile_options(game PRIVATE -Wall -Wextra)
`;
const LIBRARY = `cmake_minimum_required(VERSION 3.20)
project(Game CXX)

add_library(score score/score.cpp)
target_include_directories(score PUBLIC score)

add_executable(game main.cpp)
target_link_libraries(game score)
`;
const CONFIGURED = `-- The CXX compiler identification is GNU 16.1.0
-- Detecting CXX compiler ABI info
-- Detecting CXX compiler ABI info - done
-- Check for working CXX compiler: /usr/bin/g++ - skipped
-- Detecting CXX compile features
-- Detecting CXX compile features - done
-- Configuring done (1.4s)
-- Generating done (0.0s)
-- Build files have been written to: /home/nour/game/build`;

const configure = {
  ask: t('Get everything ready: `cmake -S . -B build`', 'جهّز كل حاجة: `cmake -S . -B build`'),
  run: 'cmake -S . -B build',
  also: 'cmake (?:-B build -S \\.|-B build|\\. -B build)',
  prints: CONFIGURED,
};

export const cmake: Lesson = {
  id: 'c6-cmake',
  title: t('CMake & using a library', 'CMake وإزاي تستخدم مكتبة'),
  shortTitle: 'CMake',
  goal: t('Describe a project once, build it anywhere with one command.', 'اوصف المشروع مرة، وابنيه في أي حتة بأمر واحد.'),
  xp: 55,
  steps: [
    {
      id: 'why',
      kind: 'idea',
      title: t('The command that keeps growing', 'الأمر اللي مابيبطلش يكبر'),
      body: p(
        [
          'Ten source files, warnings, C++20, a library... the `g++` line gets longer than this sentence. Your friend has a Mac and needs a slightly different one. And after every small change **all** files are compiled again.',
          '**CMake** solves all three. You write one file, `CMakeLists.txt`, that says **what** your project consists of. CMake works out **how** to build it on this computer, and only compiles what changed.',
          'Nearly every open C++ project has this file, so you should at least be able to read one.',
        ],
        [
          'عشر ملفات، وتحذيرات، وC++20، ومكتبة... سطر الـ `g++` بيبقى أطول من الجملة دي. وصاحبك عنده Mac ومحتاج سطر مختلف شوية. وبعد كل تغيير صغير **كل** الملفات بيتعملها compile من الأول.',
          '**CMake** بيحل التلاتة. بتكتب ملف واحد اسمه `CMakeLists.txt` بيقول مشروعك متكوّن من **إيه**. وCMake هو اللي يعرف يتبني **إزاي** على الجهاز ده، ومابيعملش compile غير للي اتغير.',
          'تقريبًا كل مشروع C++ مفتوح فيه الملف ده، فلازم على الأقل تعرف تقراه.',
        ],
      ),
    },
    {
      id: 'file',
      kind: 'anatomy',
      stacked: true,
      title: t('CMakeLists.txt, line by line', 'CMakeLists.txt سطر سطر'),
      body: t('This is not C++. It is a small language of its own: a command, then brackets, and no `;`.', 'دي مش C++. دي لغة صغيرة لوحدها: أمر وبعده أقواس، ومن غير `;`.'),
      parts: [
        { code: 'cmake_minimum_required(VERSION 3.20)', name: t('Which CMake', 'أنهي CMake'), says: t('Always the first line. Older versions refuse politely.', 'دايمًا أول سطر. والإصدارات الأقدم بترفض بأدب.') },
        { code: 'project(Game CXX)', name: t('Name and language', 'الاسم واللغة'), says: t('`CXX` is how CMake writes C++.', '`CXX` هي C++ بلغة CMake.') },
        { code: 'set(CMAKE_CXX_STANDARD 20)', name: t('Which C++', 'أنهي C++'), says: t('The same as `-std=c++20`.', 'نفس `-std=c++20`.') },
        { code: 'add_executable(game main.cpp score.cpp)', name: t('What to build', 'هيبني إيه'), says: t('A program called `game`, made of these files. Headers do not have to be listed. This is the line you change most often.', 'برنامج اسمه `game` من الملفات دي. الـ headers مش لازم تتكتب. وده أكتر سطر هتغيّره.') },
        { code: 'target_compile_options(game PRIVATE -Wall -Wextra)', name: t('Warnings', 'التحذيرات'), says: t('The flags for `game`. `PRIVATE` means: only for this one.', 'الـ flags بتاعة `game`. و`PRIVATE` يعني ليه هو بس.') },
      ],
    },
    {
      id: 'first',
      kind: 'terminal',
      title: t('Prepare, then build', 'جهّز، وبعدها ابني'),
      body: t('There are two steps. **Configure** happens once, **build** after every change.\n\nCMake comes with the Windows compiler you installed. On a Mac: `brew install cmake`. On Ubuntu: `sudo apt install cmake`.', 'فيه خطوتين. **Configure** مرة واحدة، و**build** بعد كل تغيير.\n\nعلى Windows ‏CMake جه مع الـ compiler اللي سطّبته. على Mac: `brew install cmake`. وعلى Ubuntu: `sudo apt install cmake`.'),
      files: { 'CMakeLists.txt': LISTS, 'main.cpp': MAIN, 'score.h': SCORE_H, 'score.cpp': SCORE },
      commands: [
        { ...configure, says: t('`-S .`: the source is here. `-B build`: put everything you make into the folder `build`. A lot of text, and the last line is the one that counts.', '`-S .`: الكود هنا. و`-B build`: كل اللي هتعمله حطه في فولدر `build`. كلام كتير، بس آخر سطر هو المهم.') },
        { ask: t('Now build: `cmake --build build`', 'دلوقتي ابني: `cmake --build build`'), run: 'cmake --build build', prints: '[ 33%] Building CXX object CMakeFiles/game.dir/main.cpp.o\n[ 66%] Building CXX object CMakeFiles/game.dir/score.cpp.o\n[100%] Linking CXX executable game\n[100%] Built target game', says: t('Compiler, compiler, linker. Exactly the workers you know.', 'compiler وcompiler وlinker. نفس العمال اللي تعرفهم.') },
        { ask: t('Run the program: `./build/game`', 'شغّل البرنامج: `./build/game`'), run: './build/game', prints: 'Bonus: 30', says: t('It lies in the `build` folder. Your own folder stays clean.', 'هو في فولدر `build`. وفولدرك إنت فاضل نضيف.') },
      ],
      done: t('On Windows, if CMake picks the wrong compiler, configure once with `cmake -S . -B build -G "MinGW Makefiles"`.', 'على Windows لو CMake اختار compiler غلط، اعمل configure مرة بـ `cmake -S . -B build -G "MinGW Makefiles"`.'),
    },
    {
      id: 'change',
      kind: 'terminal',
      title: t('Only what changed', 'اللي اتغير بس'),
      body: t('The project from before. Watch which files get compiled the second and the third time.', 'نفس المشروع. بص أنهي ملفات بيتعملها compile في المرة التانية والتالتة.'),
      files: { 'CMakeLists.txt': LISTS, 'main.cpp': MAIN, 'score.h': SCORE_H, 'score.cpp': SCORE },
      commands: [
        { ...configure, says: t('Once per project.', 'مرة واحدة لكل مشروع.') },
        { ask: t('Build', 'ابني'), run: 'cmake --build build', prints: '[ 33%] Building CXX object CMakeFiles/game.dir/main.cpp.o\n[ 66%] Building CXX object CMakeFiles/game.dir/score.cpp.o\n[100%] Linking CXX executable game\n[100%] Built target game', says: t('Both files.', 'الملفين.') },
        { ask: t('Build again, with nothing changed', 'ابني تاني من غير ما تغيّر حاجة'), run: 'cmake --build build', prints: '[100%] Built target game', says: t('No work at all.', 'ولا أي شغل.') },
        { ask: t('`score.cpp` gives double points now. Build', '`score.cpp` بقى بيدي الضعف. ابني'), run: 'cmake --build build', edit: { file: 'score.cpp', text: SCORE.replace('10', '20') }, prints: '[ 33%] Building CXX object CMakeFiles/game.dir/score.cpp.o\n[ 66%] Linking CXX executable game\n[100%] Built target game', says: t('`main.cpp` was left alone. With 500 files, that saves minutes every time.', '`main.cpp` محدش لمسه. مع 500 ملف ده بيوفر دقايق كل مرة.') },
        { ask: t('Run it', 'شغّله'), run: './build/game', prints: 'Bonus: 60', says: t('3 times 20.', '3 في 20.') },
      ],
      done: t('This is the second reason to split code into files.', 'وده تاني سبب إنك تقسم الكود على ملفات.'),
    },
    {
      id: 'forgot',
      kind: 'idea',
      title: t('When it goes wrong', 'لما تبوظ'),
      body: p(
        [
          '- **undefined reference**, although the function is written: you made a new `.cpp` and forgot to add it to `add_executable(...)`.\n- **does not appear to contain CMakeLists.txt**: the terminal is in the wrong folder.\n- **Everything is strange after you moved the project**: delete the folder `build` and configure again. There is nothing in it that you wrote, so nothing can get lost.',
          'In VS Code the extension **CMake Tools** gives you buttons for all this: build, run and debug.',
        ],
        [
          '- **undefined reference** والدالة مكتوبة: إنت عملت `.cpp` جديد ونسيت تضيفه في `add_executable(...)`.\n- **does not appear to contain CMakeLists.txt**: الـ terminal واقف في فولدر غلط.\n- **كل حاجة غريبة بعد ما نقلت المشروع**: امسح فولدر `build` واعمل configure تاني. مفيش فيه حاجة إنت كاتبها، فمفيش حاجة هتضيع.',
          'وفي VS Code فيه extension اسمها **CMake Tools** بتديك زراير لكل ده: build وrun وdebug.',
        ],
      ),
    },
    {
      id: 'library-idea',
      kind: 'idea',
      title: t('A library is code without main', 'المكتبة كود من غير main'),
      body: p(
        [
          'A **library** is a bundle of functions that somebody finished, so others can use it. You have used one all along: the standard library.',
          'It always consists of two parts: **headers**, which you include, and **compiled code**, which the linker adds. If you forget the second part, you get, you guessed it, **undefined reference**.',
          'CMake has one line for each: `add_library(...)` makes one, `target_link_libraries(game score)` connects it to your program.',
        ],
        [
          'الـ **library** مجموعة دوال حد خلّصها عشان غيره يستخدمها. وإنت بتستخدم واحدة طول الوقت: الـ standard library.',
          'ودايمًا فيها جزئين: **headers** بتعملهم include، و**كود جاهز** الـ linker بيضيفه. ولو نسيت الجزء التاني هيطلعلك، زي ما توقعت، **undefined reference**.',
          'وCMake عنده سطر لكل واحد: `add_library(...)` بتعمل مكتبة، و`target_link_libraries(game score)` بتوصّلها ببرنامجك.',
        ],
      ),
    },
    {
      id: 'library',
      kind: 'terminal',
      title: t('Build and use one', 'اعمل واحدة واستخدمها'),
      body: t('`score` is its own library in its own folder now. Look at `CMakeLists.txt` first: `PUBLIC score` lets everybody who uses the library find its header.', '`score` بقت مكتبة لوحدها في فولدر لوحدها. بص على `CMakeLists.txt` الأول: `PUBLIC score` بتخلي أي حد يستخدم المكتبة يلاقي الـ header بتاعها.'),
      files: { 'CMakeLists.txt': LIBRARY, 'main.cpp': MAIN, 'score/score.h': SCORE_H, 'score/score.cpp': SCORE },
      commands: [
        { ...configure, says: t('The same command for every project in the world.', 'نفس الأمر لأي مشروع في الدنيا.') },
        { ask: t('Build', 'ابني'), run: 'cmake --build build', prints: '[ 25%] Building CXX object CMakeFiles/score.dir/score/score.cpp.o\n[ 50%] Linking CXX static library libscore.a\n[ 50%] Built target score\n[ 75%] Building CXX object CMakeFiles/game.dir/main.cpp.o\n[100%] Linking CXX executable game\n[100%] Built target game', says: t('First the library, `libscore.a`, then the program that needs it. CMake worked out the order.', 'الأول المكتبة `libscore.a`، وبعدها البرنامج اللي محتاجها. وCMake هو اللي عرف الترتيب.') },
        { ask: t('Run it', 'شغّله'), run: './build/game', prints: 'Bonus: 30', says: t('Any other project could now use `score` too.', 'ودلوقتي أي مشروع تاني يقدر يستخدم `score`.') },
      ],
      done: t('Games have libraries for graphics, sound and physics. You connect them all with this same line.', 'الألعاب ليها مكتبات للرسم والصوت والفيزيا. وكلهم بيتوصّلوا بنفس السطر ده.'),
    },
    {
      id: 'others',
      kind: 'idea',
      title: t('Libraries from the internet', 'مكتبات من الإنترنت'),
      body: p(
        [
          'There are thousands: **raylib** and **SFML** for games, **fmt** for text, **Catch2** and **GoogleTest** for tests. There are two common ways to get them:',
          '- **FetchContent**, built into CMake: you write the address and the version, and it downloads the code while configuring.\n- A **package manager** such as **vcpkg** or **Conan**: a kind of app store for libraries.',
          'The page of every good library shows the exact lines to copy. Before you use one, check three things: is it still being worked on, does it have documentation, and does its **license** allow what you plan to do?',
        ],
        [
          'فيه آلاف: **raylib** و**SFML** للألعاب، و**fmt** للنصوص، و**Catch2** و**GoogleTest** للاختبارات. وفيه طريقتين منتشرين عشان تجيبهم:',
          '- **FetchContent** جوه CMake نفسه: بتكتب العنوان والإصدار، وهو بينزّل الكود وقت الـ configure.\n- **package manager** زي **vcpkg** أو **Conan**: حاجة شبه app store بس للمكتبات.',
          'صفحة أي مكتبة محترمة فيها السطور اللي تنسخها بالظبط. وقبل ما تستخدم واحدة راجع 3 حاجات: لسه حد شغال عليها؟ ليها شرح؟ والـ **license** بتاعتها تسمح باللي ناوي تعمله؟',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`CMakeLists.txt` says what the project is made of.', '`CMakeLists.txt` بيقول المشروع متكوّن من إيه.'),
        t('`cmake -S . -B build` once, `cmake --build build` after every change.', '`cmake -S . -B build` مرة، و`cmake --build build` بعد كل تغيير.'),
        t('New `.cpp`? Add it to `add_executable`.', 'عملت `.cpp` جديد؟ ضيفه في `add_executable`.'),
        t('A library needs its headers **and** `target_link_libraries`.', 'المكتبة محتاجة الـ headers بتاعتها **و**`target_link_libraries`.'),
      ],
      next: t('Next: a time machine for your code.', 'اللي جاي: آلة زمن لكودك.'),
    },
  ],
};
