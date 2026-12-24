import type { Lesson } from '../types.ts';
import { cpp, files, p, t } from '../write.ts';

const HEADER = cpp`#pragma once
#include <string>

class Pet {
 public:
  explicit Pet(const std::string& name);
  void feed(int food);
  bool isHungry() const;
  const std::string& getName() const { return name; }

 private:
  std::string name;
  int hunger = 50;
};`;
const SOURCE = cpp`#include "pet.h"

Pet::Pet(const std::string& name) : name{name} {}

void Pet::feed(int food) {
  hunger -= food;
  if (hunger < 0) hunger = 0;
}

bool Pet::isHungry() const {
  return hunger > 20;
}`;
const MAIN = cpp`#include <iostream>
#include "pet.h"

int main() {
  Pet cat{"Mishmish"};
  std::cout << cat.getName() << " " << cat.isHungry() << "\n";
  cat.feed(40);
  std::cout << cat.getName() << " " << cat.isHungry() << "\n";
  return 0;
}`;

const CLOCK_MAIN = cpp`#include <iostream>
#include "clock.h"

int main() {
  Clock c{23, 59};
  c.tick();
  c.show();
  c.tick();
  c.show();
  return 0;
}`;
const CLOCK_ALL = cpp`class Clock {
 public:
  Clock(int h, int m) : hours{h}, minutes{m} {}
  void tick() {
    minutes++;
    if (minutes == 60) {
      minutes = 0;
      hours = (hours + 1) % 24;
    }
  }
  void show() const {
    std::cout << hours << ":" << minutes << "\n";
  }

 private:
  int hours;
  int minutes;
};`;
const CLOCK_H = cpp`#pragma once

class Clock {
 public:
  Clock(int h, int m);
  void tick();
  void show() const;

 private:
  int hours;
  int minutes;
};`;
const CLOCK_CPP = cpp`#include "clock.h"
#include <iostream>

Clock::Clock(int h, int m) : hours{h}, minutes{m} {}

void Clock::tick() {
  minutes++;
  if (minutes == 60) {
    minutes = 0;
    hours = (hours + 1) % 24;
  }
}

void Clock::show() const {
  std::cout << hours << ":" << minutes << "\n";
}`;

const TEAM = (player: string) => ({
  'main.cpp': cpp`#include <iostream>
#include "team.h"

int main() {
  Team red;
  Player nour{"Nour", &red};
  red.points = 7;
  std::cout << nour.name << " " << nour.team->points;
  return 0;
}`,
  'team.h': cpp`#pragma once
#include <vector>
#include "player.h"

struct Team {
  std::vector<Player*> players;
  int points = 0;
};`,
  'player.h': player,
});

export const classFiles: Lesson = {
  id: 'c8-headers',
  title: t('A home for every class', 'بيت لكل class'),
  shortTitle: 'Classes in header files',
  goal: t('Split a class into a header and a source file, the way real projects do.', 'قسّم الـ class على header وملف source زي المشاريع الحقيقية.'),
  xp: 55,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Menu and kitchen, again', 'الـ menu والمطبخ تاني'),
      body: p(
        [
          'In chapter 6 the header held the promises and the `.cpp` file the bodies. With classes it is the same: `pet.h` shows **what a pet can do**, `pet.cpp` shows **how**.',
          'One class, one pair of files, named after the class. Someone who wants to use `Pet` opens a header of ten lines and is done.',
        ],
        [
          'في فصل 6 الـ header كان شايل الوعود والملف `.cpp` شايل الأجسام. مع الـ classes نفس الكلام: `pet.h` بيوري **الـ pet بيعرف يعمل إيه**، و`pet.cpp` بيوري **إزاي**.',
          'لكل class ملفين باسمها. واللي عايز يستخدم `Pet` بيفتح header من عشر سطور وخلاص.',
        ],
      ),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('Three files at work', '3 ملفات شغالين'),
      body: t('Look at the file name while you step: calling `feed` jumps into `pet.cpp`.', 'بص على اسم الملف وإنت ماشي خطوة خطوة: نداء `feed` بينط على `pet.cpp`.'),
      code: files({ 'main.cpp': MAIN, 'pet.h': HEADER, 'pet.cpp': SOURCE }),
      after: t('`main.cpp` only ever saw the menu.', '`main.cpp` عمره ما شاف غير الـ menu.'),
    },
    {
      id: 'rules',
      kind: 'anatomy',
      stacked: true,
      title: t('What goes where', 'إيه يروح فين'),
      body: t('Some words are written in the header only.', 'فيه كلمات بتتكتب في الـ header بس.'),
      parts: [
        { code: 'Pet::Pet(const std::string& name) : name{name} {}', name: t('The constructor', 'الـ constructor'), says: t('`Pet::` says whose, `Pet` is its name. The initializer list belongs to the body, so it stands here. `explicit` stays in the header.', '`Pet::` بتقول بتاعة مين، و`Pet` هو اسمها. والـ initializer list تبع الجسم، فمكانها هنا. و`explicit` بتفضل في الـ header.') },
        { code: 'bool Pet::isHungry() const {', name: t('const twice', 'const مرتين'), says: t('This `const` is part of the function. It has to stand in **both** places.', 'الـ `const` دي جزء من الدالة. لازم تبقى موجودة في **المكانين**.') },
        { code: 'int hunger = 50;', name: t('Members and starting values', 'الأعضاء وقيم البداية'), says: t('Only in the header. The same goes for `static`, `public:` and default arguments.', 'في الـ header بس. ونفس الكلام لـ `static` و`public:` والـ default arguments.') },
        { code: 'getName() const { return name; }', name: t('Short ones may stay', 'القصيرين يقعدوا'), says: t('A one-liner is fine inside the class. Functions written there are `inline` by themselves, so there is no "multiple definition".', 'الدالة اللي سطر واحد عادي تفضل جوه الـ class. واللي بيتكتب هناك بيبقى `inline` لوحده، فمفيش "multiple definition".') },
      ],
    },
    {
      id: 'const-lost',
      kind: 'code',
      mode: 'fix',
      title: t('They do not match', 'مش زي بعض'),
      body: t('The compiler says there is no such function in `Pet`. Compare the two lines letter by letter. Expected: `Mishmish 1`, `Mishmish 0`.', 'الـ compiler بيقول مفيش دالة كده في `Pet`. قارن السطرين حرف بحرف. المتوقع: `Mishmish 1` و`Mishmish 0`.'),
      start: files({ 'main.cpp': MAIN, 'pet.h': HEADER, 'pet.cpp': SOURCE.replace('isHungry() const', 'isHungry()') }),
      solution: files({ 'main.cpp': MAIN, 'pet.h': HEADER, 'pet.cpp': SOURCE }),
      hints: [t('Look at the end of the `isHungry` line in both files.', 'بص على آخر سطر `isHungry` في الملفين.'), t('In `pet.cpp`: `bool Pet::isHungry() const {`', 'في `pet.cpp`: ‏`bool Pet::isHungry() const {`')],
      check: { cases: [{ output: 'Mishmish 1\nMishmish 0' }], uses: [{ code: 'pet.h: isHungry() const', say: t('Keep the promise in the header, add it in the source file.', 'سيب الوعد في الـ header، وزوّده في ملف الـ source.') }] },
      done: t('With and without `const` are two different functions. The menu offers one, the kitchen was cooking the other.', 'بـ `const` ومن غيرها دول دالتين مختلفتين. الـ menu عارض واحدة والمطبخ كان بيطبخ التانية.'),
    },
    {
      id: 'split',
      kind: 'code',
      mode: 'write',
      title: t('Split the clock', 'قسّم الساعة'),
      body: t('The whole class still stands in `clock.h`. Leave only the declarations there and move the three bodies to `clock.cpp`. The screen stays the same: `0:0`, `0:1`.', 'الـ class كلها لسه في `clock.h`. سيب هناك الـ declarations بس، وانقل التلات أجسام لـ `clock.cpp`. والشاشة تفضل زي ما هي: `0:0` و`0:1`.'),
      start: files({ 'main.cpp': CLOCK_MAIN, 'clock.h': `#pragma once\n#include <iostream>\n\n${CLOCK_ALL}`, 'clock.cpp': '#include "clock.h"\n' }),
      solution: files({ 'main.cpp': CLOCK_MAIN, 'clock.h': CLOCK_H, 'clock.cpp': CLOCK_CPP }),
      hints: [t('In the header every function ends in `;`, and the constructor loses its list: `Clock(int h, int m);`', 'في الـ header كل دالة آخرها `;`، والـ constructor من غير الـ list: `Clock(int h, int m);`'), t('In the source file: `Clock::Clock(int h, int m) : hours{h}, minutes{m} {}`, then `void Clock::tick() { … }`', 'في الـ source: ‏`Clock::Clock(int h, int m) : hours{h}, minutes{m} {}` وبعدها `void Clock::tick() { … }`')],
      check: {
        cases: [{ output: '0:0\n0:1' }],
        calls: [{ code: 'Clock a{5, 58}; a.tick(); a.tick(); a.show();', prints: '6:0' }],
        uses: [
          { code: 'clock.cpp: Clock::tick', say: t('Move the body of `tick` to `clock.cpp`.', 'انقل جسم `tick` لـ `clock.cpp`.') },
          { code: 'clock.cpp: Clock::show', say: t('Move the body of `show` to `clock.cpp`.', 'انقل جسم `show` لـ `clock.cpp`.') },
        ],
      },
      done: t('`<iostream>` moved to the kitchen too. Whoever includes `clock.h` no longer has to read it. In big projects that saves minutes.', '`<iostream>` كمان اتنقل للمطبخ. واللي يعمل include لـ `clock.h` مش مضطر يقراه تاني. وفي المشاريع الكبيرة ده بيوفّر دقايق.'),
    },
    {
      id: 'order',
      kind: 'predict',
      title: t('Change the kitchen', 'غيّر المطبخ'),
      body: t('A project has 200 `.cpp` files that include `clock.h`. You change one line in `clock.cpp`. What has to be compiled again? (The answer explains why we split at all.)', 'مشروع فيه 200 ملف `.cpp` عاملين include لـ `clock.h`. غيّرت سطر واحد في `clock.cpp`. إيه اللي لازم يتعمله compile تاني؟ (والإجابة هي سبب التقسيم أصلًا.)'),
      code: cpp`#include <iostream>

int main() {
  int filesThatInclude = 200;
  int changedKitchens = 1;
  int changedMenus = 0;
  std::cout << changedKitchens + changedMenus * filesThatInclude;
  return 0;
}
`,
      options: [
        { screen: '200', why: t('That happens when you change the **header**: everybody who read the menu has to read it again.', 'ده بيحصل لو غيّرت الـ **header**: كل اللي قرا الـ menu لازم يقراه تاني.') },
        { screen: '1', why: t('Only `clock.cpp`, then link. If the body stood in the header, it would be 200 files.', '`clock.cpp` بس، وبعدها الـ link. لو الجسم كان في الـ header كانوا هيبقوا 200 ملف.') },
        { screen: '201', why: t('Nothing changed for the others: they see only the header.', 'مفيش حاجة اتغيرت بالنسبة للباقيين: هما شايفين الـ header بس.') },
      ],
      answer: 1,
    },
    {
      id: 'forward',
      kind: 'idea',
      title: t('Two classes that need each other', 'اتنين classes محتاجين بعض'),
      body: p(
        [
          'A `Team` has players, and a `Player` has a team. `team.h` includes `player.h`, `player.h` includes `team.h`… and `#pragma once` stops the circle halfway, so one of them does not know the other.',
          'The way out: for a **pointer or a reference** the compiler does not need the drawing, only the information that the type exists. `struct Team;` says exactly that. It is called a **forward declaration**.',
        ],
        [
          'الـ `Team` عنده لاعيبة، والـ `Player` عنده فريق. فـ `team.h` بيعمل include لـ `player.h`، و`player.h` لـ `team.h`… و`#pragma once` بتقطع الدايرة في النص، فواحد فيهم مش هيعرف التاني.',
          'والحل: مع الـ **pointer أو الـ reference** الـ compiler مش محتاج الرسمة، محتاج يعرف بس إن النوع ده موجود. و`struct Team;` بتقول ده بالظبط. اسمها **forward declaration**.',
        ],
      ),
      code: files({
        ...TEAM(cpp`#pragma once
#include <string>

struct Team;

struct Player {
  std::string name;
  Team* team = nullptr;
};`),
      }),
    },
    {
      id: 'circle',
      kind: 'code',
      mode: 'fix',
      title: t('Break the circle', 'اكسر الدايرة'),
      body: t('Here the two headers include each other. Fix `player.h`, nothing else. Expected: `Nour 7`.', 'هنا الاتنين headers بيعملوا include لبعض. صلّح `player.h` بس. المتوقع: `Nour 7`.'),
      start: files({
        ...TEAM(cpp`#pragma once
#include <string>
#include "team.h"

struct Player {
  std::string name;
  Team* team = nullptr;
};`),
      }),
      solution: files({
        ...TEAM(cpp`#pragma once
#include <string>

struct Team;

struct Player {
  std::string name;
  Team* team = nullptr;
};`),
      }),
      hints: [t('A player only holds the **address** of a team.', 'اللاعب شايل **عنوان** الفريق بس.'), t('Replace `#include "team.h"` with `struct Team;`', 'بدّل `#include "team.h"` بـ `struct Team;`')],
      check: { cases: [{ output: 'Nour 7' }] },
      done: t('Whenever a header only needs a pointer or a reference, prefer the forward declaration. Fewer includes, faster builds, no circles.', 'أي header محتاج pointer أو reference بس، الأحسن ليه forward declaration. ‏includes أقل، وbuild أسرع، ومفيش دواير.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('The class stands in `name.h`, the bodies in `name.cpp` with `Name::`.', 'الـ class في `name.h` والأجسام في `name.cpp` ومعاها `Name::`.'),
        t('`const` at the end goes in both files. `explicit`, `static` and starting values only in the header.', '`const` اللي في الآخر في الملفين. و`explicit` و`static` وقيم البداية في الـ header بس.'),
        t('A changed `.cpp` means one compile, a changed header means many.', 'لو غيّرت `.cpp` هيبقى compile واحد، لو غيّرت header هيبقوا كتير.'),
        t('`struct Team;` is enough for a `Team*`.', '`struct Team;` كفاية لـ `Team*`.'),
      ],
      next: t('Next: you build a bank.', 'اللي جاي: هتبني بنك.'),
    },
  ],
};
