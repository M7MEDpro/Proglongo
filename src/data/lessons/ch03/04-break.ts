import type { Lesson } from '../types.ts';
import { main, mainWith, t } from '../write.ts';

const withString = mainWith('string');

export const breakContinue: Lesson = {
  id: 'c3-break',
  title: t('break and continue', 'break و continue'),
  shortTitle: 'break & continue',
  goal: t('Leave a loop early, or skip one round, without tangling your code.', 'اخرج من loop بدري، أو عدّي لفة واحدة، من غير ما الكود يتلخبط.'),
  xp: 50,
  steps: [
    {
      id: 'found',
      kind: 'watch',
      title: t('Stop looking once you have found it', 'لقيته؟ بطّل تدوير'),
      body: t('You look for your keys in five pockets and find them in the second. Do you check the other three? `break` leaves the loop right away.', 'بتدور على المفاتيح في خمس جيوب ولقيتها في التاني. هتكمّل على التلاتة الباقيين؟ `break` بتخرج من الـ loop فورًا.'),
      code: main`
int number = 35;
for (int i = 2; i < number; i++) {
  if (number % i == 0) {
    std::cout << "Divides by " << i;
    break;
  }
}
std::cout << "\nDone";`,
      after: t('It stopped at 5 and never tried 6 to 34. `break` jumps to the first line after the closing `}` of the loop.', 'وقفت عند 5 وماجربتش من 6 لـ 34. `break` بتنط لأول سطر بعد `}` بتاعة الـ loop.'),
    },
    {
      id: 'skip',
      kind: 'watch',
      title: t('Skip just this one', 'عدّي دي بس'),
      body: t('`continue` gives up on **this round only** and goes to the next one. Here it skips the multiples of 3.', '`continue` بتسيب **اللفة دي بس** وتروح للي بعدها. هنا بتعدّي مضاعفات الـ 3.'),
      code: main`
for (int i = 1; i <= 7; i++) {
  if (i % 3 == 0) {
    continue;
  }
  std::cout << i << " ";
}`,
      after: t('After `continue`, the `i++` still ran. In a `for`, the change is never skipped.', 'بعد `continue` الـ `i++` اشتغلت عادي. في الـ `for` التغيير عمره ما بيتعدّى.'),
    },
    {
      id: 'difference',
      kind: 'predict',
      title: t('One word apart', 'الفرق كلمة'),
      body: t('Two loops, the same except for one word.', 'اتنين loops زي بعض ما عدا كلمة واحدة.'),
      code: main`
for (int i = 1; i <= 5; i++) {
  if (i == 3) break;
  std::cout << i;
}
std::cout << " ";
for (int i = 1; i <= 5; i++) {
  if (i == 3) continue;
  std::cout << i;
}`,
      options: [
        { screen: '12 1245', why: t('`break` ended the first loop at 3. `continue` only dropped the 3.', '`break` أنهت الأولى عند 3. و`continue` شالت الـ 3 بس.') },
        { screen: '1245 12', why: t('The other way around.', 'بالعكس.') },
        { screen: '123 1245', why: t('The `break` happens before the print, so 3 is not printed.', 'الـ `break` قبل الطباعة، فالـ 3 ماتطبعتش.') },
      ],
      answer: 0,
    },
    {
      id: 'while-trap',
      kind: 'code',
      mode: 'fix',
      title: t('continue in a while', 'continue جوه while'),
      body: t('It should print `1 2 4 5` with a space after each, but it hangs at 3. Step through and find out what `continue` jumped over.', 'المفروض يطبع `1 2 4 5` وبعد كل رقم مسافة، بس بيعلّق عند 3. امشي خطوة خطوة وشوف `continue` عدّت على إيه.'),
      start: main`
int i = 1;
while (i <= 5) {
  if (i == 3) {
    continue;
  }
  std::cout << i << " ";
  i++;
}`,
      solution: main`
int i = 1;
while (i <= 5) {
  if (i == 3) {
    i++;
    continue;
  }
  std::cout << i << " ";
  i++;
}`,
      hints: [t('When `i` is 3, does `i++` ever run?', 'لما `i` تبقى 3، هل `i++` بتشتغل؟'), t('Turning it into a `for` fixes it too.', 'لو حولتها لـ `for` هتتصلح برضه.')],
      check: { cases: [{ output: '1 2 4 5 ' }] },
      done: t('In a `while`, `continue` can skip your change. One more reason to prefer `for` when counting.', 'في الـ `while` ممكن `continue` تعدّي على التغيير. سبب كمان تفضّل `for` وإنت بتعد.'),
    },
    {
      id: 'menu',
      kind: 'watch',
      title: t('A loop with its exit in the middle', 'loop بابها في النص'),
      body: t('`while (true)` never says no. The way out is a `break` somewhere inside. Menus, games and servers are built like this.', '`while (true)` عمرها ما بتقول لأ. وباب الخروج `break` في حتة جوه. المنيوهات والألعاب والسيرفرات معمولة كده.'),
      code: main`
int total = 0;
while (true) {
  int price = 0;
  std::cin >> price;
  if (price == 0) {
    break;
  }
  total += price;
}
std::cout << "Total: " << total;`,
      input: '20 35 10 0',
      after: t('Here 0 means "I am done". A special value like that is called a **sentinel**. Pick one that could never be a real value.', 'هنا 0 معناها "خلصت". القيمة الخاصة دي اسمها **sentinel**. اختار قيمة مستحيل تبقى حقيقية.'),
    },
    {
      id: 'switch-break',
      kind: 'predict',
      title: t('Which one does it leave?', 'بتخرج من أنهي؟'),
      body: t('A `switch` inside a loop. `break` belongs to whichever is **closest**.', '`switch` جوه loop. و`break` بتاعة **أقرب** واحدة ليها.'),
      code: main`
for (int i = 1; i <= 3; i++) {
  switch (i) {
    case 2:
      std::cout << "two ";
      break;
    default:
      std::cout << i << " ";
  }
}`,
      options: [
        { screen: '1 two ', why: t('That would mean the `break` ended the loop. It only left the `switch`.', 'ده لو الـ `break` أنهت الـ loop. هي خرجت من الـ `switch` بس.') },
        { screen: '1 two 3 ', why: t('The `break` left the `switch`, and the loop carried on.', 'الـ `break` خرجت من الـ `switch`، والـ loop كمّلت.') },
      ],
      answer: 1,
    },
    {
      id: 'menu-write',
      kind: 'code',
      mode: 'write',
      title: t('Three tries', 'تلات محاولات'),
      body: t('The password is `sesame`. Give at most **3** tries.\n- on a correct try: print `Welcome` and stop\n- on a wrong one: print `Wrong`\n- after three wrong ones: also print `Locked`\n\nOne message per line.', 'الباسورد `sesame`. ادي **3** محاولات بالكتير.\n- لو صح: اطبع `Welcome` ووقف\n- لو غلط: اطبع `Wrong`\n- بعد تلاتة غلط: اطبع كمان `Locked`\n\nكل رسالة في سطر.'),
      start: withString`
std::string guess;
bool open = false;
`,
      input: 'hello sesame',
      solution: withString`
std::string guess;
bool open = false;
for (int i = 0; i < 3; i++) {
  std::cin >> guess;
  if (guess == "sesame") {
    std::cout << "Welcome\n";
    open = true;
    break;
  }
  std::cout << "Wrong\n";
}
if (!open) {
  std::cout << "Locked\n";
}`,
      hints: [
        t('After the loop you need to know **why** it ended. That is what `open` is for.', 'بعد الـ loop محتاج تعرف خلصت **ليه**. و`open` معمولة لكده.'),
        t('Set `open = true;` right before the `break`.', 'اكتب `open = true;` قبل الـ `break` على طول.'),
      ],
      check: {
        cases: [
          { input: 'hello sesame', output: 'Wrong\nWelcome' }, { input: 'sesame', output: 'Welcome' },
          { input: 'a b c', output: 'Wrong\nWrong\nWrong\nLocked' }, { input: 'a b sesame', output: 'Wrong\nWrong\nWelcome' },
        ],
      },
      done: t('A `bool` that remembers what happened inside the loop is called a **flag**. Your phone locks with the same logic.', 'الـ `bool` اللي بيفتكر حصل إيه جوه الـ loop اسمه **flag**. وموبايلك بيقفل بنفس المنطق ده.'),
    },
    {
      id: 'prime',
      kind: 'code',
      mode: 'write',
      title: t('Challenge: is it prime?', 'تحدي: رقم أولي؟'),
      body: t('A prime number is bigger than 1 and divides only by 1 and itself. Read a number and print `prime` or `not prime`.', 'الرقم الأولي أكبر من 1 ومش بيقبل القسمة غير على 1 وعلى نفسه. اقرا رقم واطبع `prime` أو `not prime`.'),
      start: main`
int n = 0;
std::cin >> n;
`,
      input: '13',
      solution: main`
int n = 0;
std::cin >> n;
bool prime = n > 1;
for (int i = 2; i * i <= n; i++) {
  if (n % i == 0) {
    prime = false;
    break;
  }
}
std::cout << (prime ? "prime" : "not prime");`,
      hints: [
        t('Assume it is prime, then try to prove yourself wrong.', 'افترض إنه أولي، وبعدين حاول تثبت العكس.'),
        t('Try every `i` from 2. If `n % i == 0`, set the flag to false and `break`.', 'جرب كل `i` من 2. لو `n % i == 0` خلي الـ flag بـ false و`break`.'),
        t('Do not forget 1. It is not prime.', 'ماتنساش الـ 1. مش أولي.'),
      ],
      check: { cases: [{ input: '13', output: 'prime' }, { input: '1', output: 'not prime' }, { input: '2', output: 'prime' }, { input: '9', output: 'not prime' }, { input: '91', output: 'not prime' }, { input: '97', output: 'prime' }] },
      done: t('You can stop at `i * i <= n`: if nothing divided it by then, nothing will. Secure websites depend on huge primes.', 'تقدر تقف عند `i * i <= n`: لو محدش قسمه لحد هنا، محدش هيقسمه. والمواقع الآمنة معتمدة على أرقام أولية ضخمة.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`break` ends the closest loop or `switch`.', '`break` بتنهي أقرب loop أو `switch`.'),
        t('`continue` ends only this round.', '`continue` بتنهي اللفة دي بس.'),
        t('`while (true)` needs a `break` you can point at.', '`while (true)` محتاجة `break` تعرف تشاور عليها.'),
        t('A flag remembers why the loop ended.', 'الـ flag بيفتكر الـ loop خلصت ليه.'),
      ],
      next: t('Next: a loop inside a loop.', 'اللي جاي: loop جوه loop.'),
    },
  ],
};
