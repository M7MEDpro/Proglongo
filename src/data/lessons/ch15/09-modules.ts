import type { Lesson } from '../types.ts';
import { p, t } from '../write.ts';

const SHAPES = `export module shapes;

double square(double x) { return x * x; }

export double circleArea(double radius) { return 3.14 * square(radius); }
`;
const MAIN = `#include <iostream>
import shapes;

int main() {
  std::cout << circleArea(2) << "\\n";
}
`;

export const modulesLesson: Lesson = {
  id: 'c15-modules',
  title: t('Life after #include', 'الحياة بعد #include'),
  shortTitle: 'Modules',
  goal: t('Write and use a module, and know when it is worth it today.', 'اكتب module واستخدمه، واعرف إمتى يستاهل النهارده.'),
  xp: 50,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Photocopies or a counter', 'تصوير ورق ولا شباك'),
      body: p(
        [
          '`#include` is a photocopier: the complete text of the header is copied into every `.cpp`. `<iostream>` alone brings along tens of thousands of lines, again and again for every single file.',
          'A **module** (C++20) is a counter instead: it is compiled once, and whoever comes gets only what it offers at the counter. What stands in the back room, nobody sees.',
          '- `export module shapes;`: this file **is** the module `shapes`\n- `export` before a function: it is on the counter\n- `import shapes;`: I am a customer',
          'No include guards, no `.h` plus `.cpp`, and a macro cannot leak out.',
        ],
        [
          '`#include` مكنة تصوير: نص الـ header كله بيتنسخ جوه كل `.cpp`. ‏`<iostream>` لوحدها بتجيب معاها عشرات الآلاف من السطور، ومرة تانية مع كل ملف.',
          'أما الـ **module** (من ‎C++20‎) فهو شباك: بيتعمله compile مرة، واللي ييجي ياخد المعروض على الشباك بس. واللي في المخزن ورا محدش بيشوفه.',
          '- `export module shapes;`: الملف ده **هو** الـ module اللي اسمه `shapes`\n- `export` قبل الدالة: دي معروضة على الشباك\n- `import shapes;`: أنا زبون',
          'من غير include guards، ومن غير `.h` و`.cpp`، والـ macros مابتتسربش بره.',
        ],
      ),
    },
    {
      id: 'parts',
      kind: 'anatomy',
      stacked: true,
      title: t('One file, both roles', 'ملف واحد بالدورين'),
      body: t('This is `shapes.cppm`. The ending is a habit, it could also be `.cpp`.', 'ده `shapes.cppm`. الامتداد ده عادة بس، وممكن يبقى `.cpp`.'),
      parts: [
        { code: 'export module shapes;', name: t('The name', 'الاسم'), says: t('Stands at the very top.', 'بيبقى في أول الملف خالص.') },
        { code: 'double square(double x) { return x * x; }', name: t('Back room', 'المخزن'), says: t('Without `export`: only for the module itself.', 'من غير `export`: للـ module نفسه بس.') },
        { code: 'export double circleArea(double radius) { … }', name: t('Counter', 'الشباك'), says: t('With `export`, and right away with its body.', 'بـ `export`، وبالجسم على طول.') },
      ],
    },
    {
      id: 'terminal',
      kind: 'terminal',
      title: t('Build your first module', 'ابني أول module'),
      body: t('The module has to be built **first**, then whoever imports it.', 'الـ module لازم يتبني **الأول**، وبعده اللي بيعمله import.'),
      files: { 'shapes.cppm': SHAPES, 'main.cpp': MAIN },
      commands: [
        { ask: t('Compile the module: `g++ -std=c++20 -fmodules -c shapes.cppm`', 'اعمل compile للـ module: ‏`g++ -std=c++20 -fmodules -c shapes.cppm`'), run: 'g++ -std=c++20 -fmodules -c shapes.cppm', prints: '', says: t('`-fmodules` switches modules on in GCC.', '`-fmodules` بتشغّل الـ modules في GCC.') },
        { ask: t('Look at what was made in `gcm.cache`', 'بص على اللي اتعمل جوه `gcm.cache`'), run: 'ls gcm.cache', prints: 'shapes.gcm', says: t('The catalogue of the counter, already digested. `import` reads this instead of the source text.', 'كتالوج الشباك، ومهضوم جاهز. و`import` بتقرا ده بدل الكود نفسه.') },
        { ask: t('Now `main.cpp` together with `shapes.o` into `app`', 'دلوقتي `main.cpp` مع `shapes.o` لـ `app`'), run: 'g++ -std=c++20 -fmodules main.cpp shapes.o -o app', prints: '', says: t('The catalogue says what there is, `shapes.o` holds the finished code.', 'الكتالوج بيقول فيه إيه، و`shapes.o` فيه الكود الجاهز.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: '12.56', says: t('3.14 times 2 times 2.', '3.14 في 2 في 2.') },
      ],
      done: t('No header anywhere, and `main.cpp` still knows `circleArea`.', 'مفيش ولا header، و`main.cpp` برضه عارف `circleArea`.'),
    },
    {
      id: 'hidden',
      kind: 'terminal',
      title: t('Into the back room?', 'ندخل المخزن؟'),
      body: t('Now `main.cpp` tries to call `square`, which has no `export`.', 'دلوقتي `main.cpp` عايز ينادي `square` اللي من غير `export`.'),
      files: { 'shapes.cppm': SHAPES, 'main.cpp': MAIN.replace('circleArea(2)', 'square(2)') },
      commands: [
        { ask: t('Build the module', 'ابني الـ module'), run: 'g++ -std=c++20 -fmodules -c shapes.cppm', prints: '', says: t('The module itself is fine.', 'الـ module نفسه سليم.') },
        { ask: t('And now `main.cpp` with `-c`', 'ودلوقتي `main.cpp` بـ `-c`'), run: 'g++ -std=c++20 -fmodules -c main.cpp', prints: "main.cpp: In function 'int main()':\nmain.cpp:5:16: error: 'square' was not declared in this scope\n    5 |   std::cout << square(2) << \"\\n\";\n      |                ^~~~~~", says: t('With headers you would have needed an anonymous namespace or a `detail::`. Here hiding is the normal case.', 'مع الـ headers كنت هتحتاج anonymous namespace أو `detail::`. هنا الإخفا هو العادي.') },
      ],
      done: t('What you do not export, you may change at any time. Nobody depends on it.', 'اللي ماعملتلوش export تقدر تغيّره في أي وقت. محدش معتمد عليه.'),
    },
    {
      id: 'order',
      kind: 'terminal',
      title: t('The wrong order', 'الترتيب الغلط'),
      body: t('The most frequent beginner\'s mistake with modules: building `main.cpp` first.', 'أشهر غلطة مع الـ modules: تبني `main.cpp` الأول.'),
      files: { 'shapes.cppm': SHAPES, 'main.cpp': MAIN },
      commands: [
        { ask: t('Try it: count the errors with `g++ -std=c++20 -fmodules -c main.cpp 2>&1 | grep -c "failed to read"`', 'جرّب: عد الأخطاء بـ `g++ -std=c++20 -fmodules -c main.cpp 2>&1 | grep -c "failed to read"`'), run: 'g++ -std=c++20 -fmodules -c main.cpp 2>&1 | grep -c "failed to read"', prints: '1', says: t('"failed to read compiled module": the catalogue does not exist yet.', '"failed to read compiled module": الكتالوج لسه مش موجود.') },
        { ask: t('Build the module', 'ابني الـ module'), run: 'g++ -std=c++20 -fmodules -c shapes.cppm', prints: '', says: t('Now the catalogue is there.', 'دلوقتي الكتالوج موجود.') },
        { ask: t('And `main.cpp` again with `-c`', 'و`main.cpp` تاني بـ `-c`'), run: 'g++ -std=c++20 -fmodules -c main.cpp', prints: '', says: t('Now it works. CMake (from 3.28) sorts this out for you.', 'دلوقتي اشتغل. و CMake (من 3.28) بيرتب ده لوحده.') },
      ],
      done: t('Headers can be compiled in any order. Modules cannot.', 'الـ headers بأي ترتيب. الـ modules لأ.'),
    },
    {
      id: 'today',
      kind: 'idea',
      title: t('Should I use them today?', 'أستخدمهم النهارده؟'),
      body: p(
        [
          'Honest answer: **know them, but do not force them.**',
          '- Most code in the world still uses headers, and it will stay that way for years.\n- Compilers and editors support modules, but not equally well.\n- You may mix them: `#include` and `import` in the same project.',
          'In C++23 there is even the whole standard library as a module: `import std;`. One line instead of twenty includes. You have to build it once yourself, though.',
          'Your own small project with a new compiler and CMake? Try it. A team project? Ask first.',
        ],
        [
          'إجابة صريحة: **اعرفهم، بس ماتجبرش نفسك عليهم.**',
          '- أغلب الكود في الدنيا لسه بـ headers، وهيفضل كده سنين.\n- الـ compilers والـ editors بيدعموا الـ modules، بس مش كلهم بنفس الجودة.\n- وتقدر تخلط: `#include` و`import` في نفس المشروع.',
          'وفي ‎C++23‎ الـ standard library كلها موجودة كـ module: ‏`import std;`. سطر واحد بدل عشرين include. بس لازم تبنيها مرة بنفسك.',
          'مشروع صغير بتاعك و compiler جديد و CMake؟ جرّب. مشروع مع فريق؟ اسأل الأول.',
        ],
      ),
    },
    {
      id: 'predict',
      kind: 'predict',
      title: t('A macro at the counter', 'macro على الشباك'),
      body: t('This is `config.cppm`. What does `main.cpp` know after `import config;`?', 'ده `config.cppm`. ‏`main.cpp` هيعرف إيه بعد `import config;`؟'),
      code: 'export module config;\n\n#define SIZE 5\n\nexport int size() { return SIZE; }\n',
      shown: true,
      options: [
        { label: t('Only `size()`', '`size()` بس'), why: t('Macros stay in the back room. That alone saves big projects many strange bugs.', 'الـ macros بتفضل في المخزن. وده لوحده بيوفر على المشاريع الكبيرة bugs غريبة كتير.') },
        { label: t('Both', 'الاتنين'), why: t('That would be `#include`: there the macro is copied along.', 'ده `#include`: هناك الـ macro بيتنسخ مع النص.') },
        { label: t('Nothing', 'ولا حاجة'), why: t('`size()` has `export`.', '`size()` عليها `export`.') },
      ],
      answer: 0,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`export module name;` at the top, `export` before whatever goes out.', '`export module name;` فوق، و`export` قبل أي حاجة طالعة بره.'),
        t('`import name;` instead of `#include "name.h"`.', '`import name;` بدل `#include "name.h"`.'),
        t('Build the module first.', 'ابني الـ module الأول.'),
        t('Headers will stay with us for a long time.', 'الـ headers لسه معانا وقت طويل.'),
      ],
      next: t('Next: functions that pause.', 'اللي جاي: دوال بتقف وتكمّل.'),
    },
  ],
};
