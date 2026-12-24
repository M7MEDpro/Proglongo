import type { Lesson } from '../types.ts';
import { cpp, files, p, program, t } from '../write.ts';

const BOX_DECL = cpp`#pragma once

template <typename T>
class Box {
 public:
  explicit Box(T v);
  T get() const;

 private:
  T value;
};
`;
const BOX_BODY = cpp`template <typename T>
Box<T>::Box(T v) : value(v) {}

template <typename T>
T Box<T>::get() const {
  return value;
}
`;
const BOX_MAIN = cpp`#include <iostream>
#include "box.h"

int main() {
  Box<int> b(42);
  std::cout << b.get() << "\n";
}
`;
const STATS = cpp`#pragma once
#include <vector>

template <typename T>
T total(const std::vector<T>& items) {
  T sum{};
  for (const T& x : items) sum += x;
  return sum;
}
`;

export const templateHeaders: Lesson = {
  id: 'c14-headers',
  title: t('Recipes belong in the header', 'الوصفة مكانها الـ header'),
  shortTitle: 'Templates & header files',
  goal: t('Know why templates live in header files, and recognise the error when they do not.', 'اعرف ليه الـ templates بتعيش في الـ headers، واعرف الغلطة لما ماتبقاش هناك.'),
  xp: 45,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The baker needs the recipe', 'الفران محتاج الوصفة'),
      body: p(
        [
          'In chapter 6 you learned: promise in the `.h`, body in the `.cpp`. For templates that does **not** work.',
          'The compiler reads each `.cpp` alone. When it reads `main.cpp` and sees `Box<int>`, it must bake that version **right now**, and for that it needs the whole recipe, bodies included. If they lie in `box.cpp`, it does not see them.',
          'And while it reads `box.cpp`, it sees the recipe, but nobody there orders a `Box<int>`. So nobody bakes, and in the end the linker is missing something.',
        ],
        [
          'في فصل 6 اتعلمت: الوعد في الـ `.h` والجسم في الـ `.cpp`. مع الـ templates ده **مابينفعش**.',
          'الـ compiler بيقرا كل `.cpp` لوحده. ولما يقرا `main.cpp` ويشوف `Box<int>` لازم يخبز النسخة دي **دلوقتي**، ومحتاج الوصفة كلها، بالأجسام. ولو هي في `box.cpp` مش هيشوفها.',
          'ولما يقرا `box.cpp` بيشوف الوصفة، بس محدش هناك طلب `Box<int>`. فمحدش خبز، وفي الآخر الـ linker ناقصه حاجة.',
        ],
      ),
    },
    {
      id: 'link',
      kind: 'terminal',
      title: t('See the error once for real', 'شوف الغلطة مرة بجد'),
      body: t('`box.h` has the class, `box.cpp` has the bodies. It looks perfectly tidy.', '`box.h` فيها الـ class، و`box.cpp` فيها الأجسام. شكلها مرتب جدًا.'),
      files: { 'main.cpp': BOX_MAIN, 'box.h': BOX_DECL, 'box.cpp': `#include "box.h"\n\n${BOX_BODY}` },
      commands: [
        { ask: t('Compile only `box.cpp`: `g++ -c box.cpp`', 'اعمل compile لـ `box.cpp` بس: `g++ -c box.cpp`'), run: 'g++ -c box.cpp', prints: '', says: t('No complaint. But also no baked version inside.', 'من غير شكوى. بس كمان مفيش ولا نسخة اتخبزت جواه.') },
        { ask: t('Compile only `main.cpp`', 'اعمل compile لـ `main.cpp` بس'), run: 'g++ -c main.cpp', prints: '', says: t('Fine too: it trusts that somebody else has the bodies.', 'تمام برضه: واثق إن حد تاني عنده الأجسام.') },
        { ask: t('Now put both together: `g++ main.o box.o -o app 2>&1 | grep -c undefined`', 'دلوقتي ركّب الاتنين: `g++ main.o box.o -o app 2>&1 | grep -c undefined`'), run: 'g++ main.o box.o -o app 2>&1 | grep -c undefined', prints: '2', says: t('Two times `undefined reference`: the constructor and `get`. (`grep -c` counts the lines, the full message is long.)', 'مرتين `undefined reference`: الـ constructor و`get`. (‏`grep -c` بتعد السطور، والرسالة الكاملة طويلة.)') },
        { ask: t('We moved the bodies into `box.h`. Build only `main.cpp` into `app`', 'نقلنا الأجسام لـ `box.h`. ابني `main.cpp` بس لـ `app`'), run: 'g++ main.cpp -o app', also: 'g\\+\\+ -o app main\\.cpp', edit: { file: 'box.h', text: `${BOX_DECL}\n${BOX_BODY}` }, prints: '', says: t('Without `box.cpp`. It is not needed any more.', 'من غير `box.cpp`. مابقيناش محتاجينه.') },
        { ask: t('Run it', 'شغّله'), run: './app', prints: '42', says: t('That is how the whole standard library does it: headers only.', 'وكده بالظبط الـ standard library كلها: headers وبس.') },
      ],
      done: t('`undefined reference` with `< >` in the name → the body of a template is not in the header.', '`undefined reference` وفي الاسم `< >` ← جسم الـ template مش في الـ header.'),
    },
    {
      id: 'watch',
      kind: 'watch',
      title: t('The right way', 'الطريقة الصح'),
      body: t('`stats.h` holds the complete template. Every `.cpp` that includes it bakes what it needs.', '`stats.h` فيها الـ template كاملة. وأي `.cpp` بيعملها include بيخبز اللي محتاجه.'),
      code: files({
        'main.cpp': cpp`#include <iostream>
#include <vector>
#include "stats.h"

int main() {
  std::cout << total(std::vector<int>{1, 2, 3}) << " ";
  std::cout << total(std::vector<double>{0.5, 0.25});
}
`,
        'stats.h': STATS,
      }),
      after: t('What if two `.cpp` files both bake `total<int>`? For templates that is allowed: the linker keeps one and throws the other away.', 'طب لو ملفين `.cpp` خبزوا `total<int>`؟ مع الـ templates ده مسموح: الـ linker بيسيب واحدة ويرمي التانية.'),
    },
    {
      id: 'fix',
      kind: 'code',
      mode: 'fix',
      title: t('Move the recipe', 'انقل الوصفة'),
      body: t('Somebody split `average` into a promise and a body. Repair it: the whole template into `average.h`, and `average.cpp` keeps only the ordinary function `lesson`. Expected: `2.5 school`.', 'حد قسم `average` لوعد وجسم. صلّحها: الـ template كلها في `average.h`، و`average.cpp` يفضل فيه الدالة العادية `lesson` بس. المتوقع: `2.5 school`.'),
      start: files({
        'main.cpp': cpp`#include <iostream>
#include "average.h"

int main() {
  std::cout << average(2.0, 3.0) << " " << lesson();
}
`,
        'average.h': cpp`#pragma once
#include <string>

template <typename T>
T average(T a, T b);

std::string lesson();
`,
        'average.cpp': cpp`#include "average.h"

template <typename T>
T average(T a, T b) {
  return (a + b) / 2;
}

std::string lesson() { return "school"; }
`,
      }),
      solution: files({
        'main.cpp': cpp`#include <iostream>
#include "average.h"

int main() {
  std::cout << average(2.0, 3.0) << " " << lesson();
}
`,
        'average.h': cpp`#pragma once
#include <string>

template <typename T>
T average(T a, T b) {
  return (a + b) / 2;
}

std::string lesson();
`,
        'average.cpp': cpp`#include "average.h"

std::string lesson() { return "school"; }
`,
      }),
      hints: [t('Cut the body out of `average.cpp` and put it in the header in place of the promise.', 'قص الجسم من `average.cpp` وحطه في الـ header مكان الوعد.'), t('`lesson` is not a template: it stays where it is.', '`lesson` مش template: سيبها مكانها.')],
      check: { cases: [{ output: '2.5 school' }] },
      done: t('Templates in the header, ordinary functions in the `.cpp`.', 'الـ templates في الـ header، والدوال العادية في الـ `.cpp`.'),
    },
    {
      id: 'unused',
      kind: 'predict',
      title: t('A mistake that nobody orders', 'غلطة محدش طلبها'),
      body: t('`first` calls `.nonsense()` on its value. It is never used. What happens?', '`first` بتنادي `.nonsense()` على القيمة. ومحدش بيستخدمها. إيه اللي هيحصل؟'),
      code: program(cpp`template <typename T>
int first(T x) {
  return x.nonsense();
}

template <typename T>
int second(T x) {
  return x + 1;
}`, cpp`std::cout << second(4);`),
      options: [
        { screen: '5', why: t('Never called, never baked, never fully checked. So **test your templates** with real types!', 'عمرها ما اتنادت، يبقى ما اتخبزتش ولا اتراجعت كامل. فـ **جرّب الـ templates بتاعتك** بأنواع حقيقية!') },
        { label: t('It does not compile', 'مش هيعمل compile'), why: t('Only the rough grammar is checked. Whether `T` has a `.nonsense()` can only be known when `T` is known.', 'بيتراجع شكل الكتابة بس. وهل `T` عندها `.nonsense()` ده مايتعرفش غير لما `T` تتعرف.') },
      ],
      answer: 0,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Templates belong into the header **completely**, bodies included.', 'الـ templates مكانها الـ header **كاملة**، بالأجسام.'),
        t('`undefined reference to Box<int>::…` → the body is in a `.cpp`.', '`undefined reference to Box<int>::…` ← الجسم في `.cpp`.'),
        t('Only what is used gets baked and checked.', 'اللي بيتستخدم بس هو اللي بيتخبز ويتراجع.'),
        t('Every new type makes new code: longer compiling, a bigger program.', 'كل نوع جديد بيعمل كود جديد: compile أطول وبرنامج أكبر.'),
      ],
      next: t('Next: one type that needs special treatment.', 'اللي جاي: نوع واحد محتاج معاملة خاصة.'),
    },
  ],
};
