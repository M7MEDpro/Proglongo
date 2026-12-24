import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

export const nextLesson: Lesson = {
  id: 'c16-next',
  title: t('The map after the course', 'الخريطة بعد الكورس'),
  shortTitle: 'What to learn next',
  goal: t('Learn how to learn on alone: read documentation, use libraries, choose a direction.', 'اتعلم إزاي تكمّل لوحدك: تقرا documentation، وتستخدم مكتبات، وتختار طريق.'),
  xp: 45,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('You now have a driving licence', 'إنت معاك رخصة سواقة'),
      body: p(
        [
          'After 16 chapters you know the language: from `std::cout` to threads. But a licence does not make you a racing driver. That only comes with kilometres.',
          'What professionals can do and you cannot yet, is not "more syntax". It is three things:\n- **finding out for yourself** what you do not know\n- **using the work of others** instead of building everything\n- **finishing something** that other people use',
          'This lesson is about these three. The last one is the final project.',
        ],
        [
          'بعد 16 فصل إنت عارف اللغة: من `std::cout` لحد الـ threads. بس الرخصة مش بتخليك بطل سباقات. ده بييجي بالكيلومترات.',
          'اللي المحترف بيعرفه وإنت لسه، مش "syntax أكتر". هم تلات حاجات:\n- **تعرف لوحدك** اللي مش عارفه\n- **تستخدم شغل غيرك** بدل ما تبني كل حاجة\n- **تخلّص حاجة** ناس تانية بتستخدمها',
          'الدرس ده عن التلاتة دول. وبعده المشروع الأخير.',
        ],
      ),
    },
    {
      id: 'docs',
      kind: 'anatomy',
      stacked: true,
      title: t('How to read cppreference.com', 'إزاي تقرا cppreference.com'),
      body: t('This is where everybody looks things up. The page on `std::clamp` for example. At first you only need these four places.', 'هنا كله بيدوّر. صفحة `std::clamp` مثلًا. وفي الأول محتاج الأربع أماكن دول بس.'),
      parts: [
        { code: 'Defined in header <algorithm>', name: t('What to include', 'تعمل include لإيه'), says: t('Forget this and you get "is not a member of std".', 'لو نسيته هتاخد "is not a member of std".') },
        { code: 'template< class T >\nconstexpr const T& clamp( const T& v, const T& lo, const T& hi );', name: t('How it is called', 'بتتنادى إزاي'), says: t('Skip the frills. What remains: `clamp(v, lo, hi)`, all of the same type.', 'فوّت الزينة. اللي فاضل: `clamp(v, lo, hi)`، وكلهم نفس النوع.') },
        { code: '(since C++17)', name: t('Since when', 'من إمتى'), says: t('Tells you which `-std=` you need.', 'بتقولك محتاج أنهي `-std=`.') },
        { code: 'Example', name: t('Example', 'مثال'), says: t('Right at the bottom. Start **here**: copy, run, change.', 'تحت خالص. ابدأ من **هنا**: انسخ، شغّل، غيّر.') },
      ],
    },
    {
      id: 'alone',
      kind: 'code',
      mode: 'write',
      title: t('Something we never explained', 'حاجة ماشرحناهاش أبدًا'),
      body: t('`std::clamp(v, lo, hi)` gives back `v`, but never less than `lo` and never more than `hi`. Use it for `volume(wish)`, which stays between 0 and 100. Expected: `100 0 40`.', '`std::clamp(v, lo, hi)` بترجّع `v`، بس عمرها ما أقل من `lo` ولا أكتر من `hi`. استخدمها في `volume(wish)` اللي بتفضل بين 0 و100. المتوقع: `100 0 40`.'),
      start: program(cpp`int volume(int wish) {
  return wish;
}`, 'std::cout << volume(250) << " " << volume(-5) << " " << volume(40);', 'algorithm'),
      solution: program(cpp`int volume(int wish) {
  return std::clamp(wish, 0, 100);
}`, 'std::cout << volume(250) << " " << volume(-5) << " " << volume(40);', 'algorithm'),
      hints: [t('First the value, then the smallest, then the largest.', 'القيمة الأول، وبعدها الأصغر، وبعدها الأكبر.')],
      check: { cases: [{ output: '100 0 40' }], calls: [{ code: 'std::cout << volume(0) << volume(100) << volume(101) << volume(-1);', prints: '01001000' }], uses: [{ code: 'std::clamp', say: t('This time with `std::clamp`.', 'المرة دي بـ `std::clamp`.') }] },
      done: t('You have just learned a function from its description alone. That is how it goes from now on.', 'إنت لسه متعلم دالة من وصفها بس. ومن هنا ورايح كده.'),
    },
    {
      id: 'alone2',
      kind: 'code',
      mode: 'build',
      title: t('One more, from the original', 'واحدة كمان، من النص الأصلي'),
      body: t('The documentation says about `std::rotate(first, middle, last)`: it swaps the parts so that the element at `middle` becomes the new first one. Write `turn(v, n)`: the first `n` go to the back; `n` may be larger than the size. Expected: `3 4 5 1 2`.', 'الـ documentation بتقول عن `std::rotate(first, middle, last)`: بتبدّل الأجزاء بحيث العنصر اللي عند `middle` يبقى هو الأول. اكتب `turn(v, n)`: أول `n` يروحوا ورا؛ و`n` ممكن تبقى أكبر من الحجم. المتوقع: `3 4 5 1 2`.'),
      start: program('', 'for (int x : turn({1, 2, 3, 4, 5}, 2)) std::cout << x << " ";', 'algorithm', 'vector'),
      solution: program(cpp`std::vector<int> turn(std::vector<int> v, int n) {
  if (!v.empty()) std::rotate(v.begin(), v.begin() + n % v.size(), v.end());
  return v;
}`, 'for (int x : turn({1, 2, 3, 4, 5}, 2)) std::cout << x << " ";', 'algorithm', 'vector'),
      hints: [t('`middle` is `v.begin() + n % v.size()`.', '‏`middle` هي `v.begin() + n % v.size()`.'), t('With an empty list `% 0` would be a disaster. Check first.', 'مع قايمة فاضية `% 0` تبقى كارثة. شيّك الأول.')],
      check: { cases: [{ output: '3 4 5 1 2 ' }], calls: [{ code: 'for (int x : turn({1, 2, 3}, 4)) std::cout << x; for (int x : turn({7, 8}, 0)) std::cout << x; std::cout << turn({}, 3).size();', prints: '231780' }], uses: [{ code: 'std::rotate', say: t('Use `std::rotate`.', 'استخدم `std::rotate`.') }] },
      done: t('Before you write a loop, ask: "surely this exists already?" In `<algorithm>` there are over a hundred.', 'قبل ما تكتب loop اسأل: "أكيد دي موجودة؟" في `<algorithm>` أكتر من مية واحدة.'),
    },
    {
      id: 'libraries',
      kind: 'idea',
      title: t('Do not build your own engine', 'ماتبنيش الموتور بنفسك'),
      body: p(
        [
          'C++ itself has no windows, no buttons, no internet. For that there are **libraries**:',
          '- Games and graphics: **SFML** or **raylib** (easy to start), **SDL**, later **Unreal Engine**\n- Windows and buttons: **Qt**, **Dear ImGui**\n- JSON: **nlohmann/json**. Internet: **cpr**, **Asio**\n- Tests: **Catch2**, **GoogleTest**\n- Pictures and cameras: **OpenCV**',
          'You get them with a package manager: **vcpkg** or **Conan**. Or directly in CMake with `FetchContent`, which downloads a library from GitHub and builds it along with yours. Then `#include` and `target_link_libraries`, just as you did with your own.',
          'Before you take one: does it have a licence you may use, are people still working on it, does the example run?',
        ],
        [
          '‏‎C++‎ نفسها مافيهاش شبابيك ولا زراير ولا إنترنت. لده فيه **مكتبات**:',
          '- ألعاب ورسم: ‏**SFML** أو **raylib** (سهلين للبداية)، ‏**SDL**، وبعدين **Unreal Engine**\n- شبابيك وزراير: ‏**Qt** و**Dear ImGui**\n- ‏JSON: ‏**nlohmann/json**. إنترنت: ‏**cpr** و**Asio**\n- ‏Tests: ‏**Catch2** و**GoogleTest**\n- صور وكاميرات: ‏**OpenCV**',
          'وبتجيبهم بـ package manager: ‏**vcpkg** أو **Conan**. أو من CMake على طول بـ `FetchContent`، بتنزّل المكتبة من GitHub وتبنيها مع مشروعك. وبعدها `#include` و`target_link_libraries`، زي ما عملت مع مكتبتك بالظبط.',
          'وقبل ما تاخد واحدة: الـ licence بتاعتها تسمحلك؟ لسه حد شغال عليها؟ المثال بتاعها بيشتغل؟',
        ],
      ),
    },
    {
      id: 'paths',
      kind: 'idea',
      title: t('Five roads', 'خمس طرق'),
      body: p(
        [
          'Choose the one that you would do without being asked. Not the one with the best salary.',
          '1. **Games**: raylib → a Snake of your own → Unreal. You need: vectors and a little maths.\n2. **Embedded**: Arduino or ESP32. Your code switches real lamps and motors. Chapter 7 and the bits help you.\n3. **Competitions**: Codeforces, LeetCode. Chapters 11 and 12 every day. Also good for interviews.\n4. **Fast servers and systems**: Linux, networks, Asio, databases. Chapter 16 is your home.\n5. **Desktop programs**: Qt. Something your family uses.',
          'Six weeks on one road are worth more than one week on each.',
        ],
        [
          'اختار اللي هتعمله من غير ما حد يطلب منك. مش اللي مرتبه أعلى.',
          '1. **ألعاب**: ‏raylib ← لعبة تعبان بتاعتك ← ‏Unreal. محتاج: vectors وشوية رياضة.\n2. **Embedded**: ‏Arduino أو ESP32. كودك بيفتح لمض ومواتير بجد. فصل 7 والـ bits هينفعوك.\n3. **مسابقات**: ‏Codeforces و LeetCode. فصل 11 و12 كل يوم. وكمان حلوة للـ interviews.\n4. **Servers وأنظمة سريعة**: ‏Linux وشبكات و Asio وقواعد بيانات. فصل 16 بيتك.\n5. **برامج desktop**: ‏Qt. حاجة أهلك يستخدموها.',
          'ست أسابيع في طريق واحد أحسن من أسبوع في كل طريق.',
        ],
      ),
    },
    {
      id: 'habit',
      kind: 'predict',
      title: t('Stuck for two hours', 'واقف بقالك ساعتين'),
      body: t('Your program does not do what you want. What helps most?', 'برنامجك مش بيعمل اللي إنت عايزه. إيه أكتر حاجة هتساعدك؟'),
      code: '// It worked yesterday...\n',
      shown: true,
      options: [
        { label: t('Cut it down to 20 lines that show the problem', 'قصّره لـ 20 سطر فيهم المشكلة'), why: t('In half of all cases you find it yourself while cutting. And in the other half you now have a question that a stranger can answer: what you did, what you expected, what came out.', 'في نص الحالات هتلاقيها وإنت بتقصّر. وفي النص التاني بقى معاك سؤال حد غريب يقدر يجاوبه: عملت إيه، كنت مستني إيه، وطلع إيه.') },
        { label: t('Post the whole project and write "does not work"', 'تنزّل المشروع كله وتكتب "مش شغال"'), why: t('Nobody reads 2000 lines of a stranger.', 'محدش هيقرا 2000 سطر لحد غريب.') },
        { label: t('Change things until it runs', 'تغيّر في حاجات لحد ما يشتغل'), why: t('Then you have two bugs, and one of them is hiding.', 'ساعتها معاك اتنين bugs، وواحد منهم مستخبي.') },
      ],
      answer: 0,
    },
    {
      id: 'week',
      kind: 'idea',
      title: t('A plan for the next six weeks', 'خطة للست أسابيع الجايين'),
      body: p(
        [
          '**Week 1**: Finish the final project here, then build it on your own computer, with CMake and Git, and put it on GitHub.\n**Week 2 and 3**: One small program that **you** need. Expenses, a quiz for your brother, renaming photos.\n**Week 4**: Add a library to it. A window or JSON.\n**Week 5**: Show it to three people and watch silently. Repair what they stumble over.\n**Week 6**: Read code of others: a small project on GitHub. Find a typo or a missing test, and send your first pull request.',
          'To read: **learncpp.com** (free, very thorough), **A Tour of C++** by Bjarne Stroustrup, the inventor (thin!), later **Effective Modern C++** by Scott Meyers. To look at: the talks of **CppCon** on YouTube, start with "Back to Basics".',
          'And the **C++ Core Guidelines**: "should I do it this way or that way?" It is all in there, with reasons.',
        ],
        [
          '**أسبوع 1**: خلّص المشروع الأخير هنا، وبعدها ابنيه على جهازك بـ CMake و Git، وحطه على GitHub.\n**أسبوع 2 و3**: برنامج صغير **إنت** محتاجه. مصاريف، كويز لأخوك، تغيير أسامي الصور.\n**أسبوع 4**: زوّد عليه مكتبة. شباك أو JSON.\n**أسبوع 5**: وريه لتلات أشخاص واتفرج وإنت ساكت. وصلّح اللي اتكعبلوا فيه.\n**أسبوع 6**: اقرا كود غيرك: مشروع صغير على GitHub. لاقي غلطة إملائية أو test ناقص، وابعت أول pull request ليك.',
          'للقراية: **learncpp.com** (مجاني ومفصّل جدًا)، و**A Tour of ‎C++‎** لـ Bjarne Stroustrup اللي اخترعها (كتاب رفيع!)، وبعدين **Effective Modern ‎C++‎** لـ Scott Meyers. وللفرجة: محاضرات **CppCon** على YouTube، وابدأ بـ "Back to Basics".',
          'و**‎C++‎ Core Guidelines**: "أعملها كده ولا كده؟" كله موجود هناك، ومعاه السبب.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('Header, call, version, example: that is how you read documentation.', '‏header والنداء والنسخة والمثال: كده تقرا الـ documentation.'),
        t('Look first whether it already exists.', 'دوّر الأول هو موجود ولا لأ.'),
        t('Take one road and stay on it for six weeks.', 'خد طريق واحد وامشي فيه ست أسابيع.'),
        t('Small examples solve big problems.', 'المثال الصغير بيحل المشكلة الكبيرة.'),
      ],
      next: t('Next, and last: you write your own programming language.', 'اللي جاي وآخر حاجة: هتكتب لغة برمجة بتاعتك.'),
    },
  ],
};
