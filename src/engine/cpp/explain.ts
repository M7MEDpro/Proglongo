import { hasFiles, locate, splitFiles } from './files.ts';
import { t, type Text } from './text.ts';

export interface Explanation {
  piece: string;
  says: Text;
}

const PIECE =
  /\/\/.*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|#[ \t]*\w+|\d[\w.']*|(?:std::)?[A-Za-z_]\w*|<=>|\.\.\.|<<|>>|<=|>=|==|!=|&&|\|\||\+\+|--|->|[-+*/%&|^]=|::|[^\s\w]/g;

const MEANINGS = new Map<string, Text>(Object.entries({
  'struct': t('Makes your own type out of several values. Everything in it is open.', 'بتعمل نوع بتاعك من كذا قيمة. وكل اللي جواه مفتوح.'),
  'public': t('From here on, everybody may use it.', 'من هنا أي حد يقدر يستخدمه.'),
  'private': t('From here on, only the class itself may touch it.', 'من هنا الـ class نفسها بس اللي تلمسه.'),
  'protected': t('From here on, only the class and its children may touch it.', 'من هنا الـ class وولادها بس.'),
  'this': t('The address of the object that is being worked on.', 'عنوان الـ object اللي شغالين عليه دلوقتي.'),
  'explicit': t('No silent conversions: you have to write the type yourself.', 'مفيش تحويل في السكوت: لازم تكتب النوع بنفسك.'),
  'mutable': t('May change even though everything around it is `const`.', 'يقدر يتغير حتى لو كل اللي حواليه `const`.'),
  'friend': t('This one may look at the private parts.', 'ده مسموحله يشوف الـ private.'),
  'operator': t('The next sign gets a meaning for your own type.', 'العلامة اللي بعدها بتاخد معنى لنوعك إنت.'),
  'virtual': t('The real type of the object decides which version runs.', 'نوع الـ object الحقيقي هو اللي بيحدد أنهي نسخة تشتغل.'),
  'override': t('Replaces the version of the parent. The compiler checks that there is one.', 'بتبدّل نسخة الأب. والـ compiler بيتأكد إنها موجودة.'),
  'final': t('Nobody may change this any further.', 'محدش يقدر يغيّرها بعد كده.'),
  'try': t('Try this. If something is thrown, look in the `catch` below.', 'جرّب ده. ولو حاجة اترمت، شوف الـ `catch` اللي تحت.'),
  'catch': t('Takes what was thrown, if the type fits.', 'بتمسك اللي اترمى لو نوعه مناسب.'),
  'throw': t('Throws an error to whoever called, until somebody catches it.', 'بترمي غلطة للي نادى، لحد ما حد يمسكها.'),
  'noexcept': t('A promise that nothing is ever thrown out of here.', 'وعد إن مفيش حاجة هتترمي من هنا.'),
  'template': t('What follows is a recipe with a blank: the compiler fills in the type.', 'اللي جاي وصفة فيها فراغ: الـ compiler بيملا النوع.'),
  'typename': t('A blank for a type, or: what follows is a type.', 'فراغ لنوع، أو: اللي بعدها ده نوع.'),
  'concept': t('A name for what a type must be able to do.', 'اسم للي النوع لازم يعرف يعمله.'),
  'requires': t('Only if this is true.', 'بس لو ده صح.'),
  'decltype': t('The type of what is in the brackets.', 'نوع الحاجة اللي بين القوسين.'),
  'static_assert': t('Checked while building: if it is false, there is no program.', 'بتتراجع وقت البناء: لو غلط مفيش برنامج.'),
  'consteval': t('Must be calculated while building.', 'لازم تتحسب وقت البناء.'),
  'dynamic_cast': t('Asks an object whether it really is that kind.', 'بتسأل الـ object هو فعلًا من النوع ده ولا لأ.'),
  'co_yield': t('Hand out this value and pause here.', 'سلّم القيمة دي واقف هنا.'),
  'co_await': t('Pause here until it is ready.', 'اقف هنا لحد ما تجهز.'),
  'co_return': t('The end of this coroutine.', 'نهاية الـ coroutine دي.'),
  'import': t('Uses a module.', 'بتستخدم module.'),
  'export': t('Whoever imports the module may use this.', 'اللي يعمل import للـ module يقدر يستخدم ده.'),
  'module': t('The name of this module.', 'اسم الـ module ده.'),
  '...': t('A pack: as many as you like.', 'pack: أي عدد يعجبك.'),
  '<=>': t('The spaceship: compares once and says smaller, equal or bigger.', 'سفينة الفضاء: بتقارن مرة وتقول أصغر أو متساوي أو أكبر.'),
  'std::unique_ptr': t('A pointer that owns its object alone and clears it away by itself.', 'pointer مالك الـ object لوحده وبيمسحه لوحده.'),
  'std::make_unique': t('Makes an object with `new` and hands it to a `unique_ptr`.', 'بتعمل object وتسلّمه لـ `unique_ptr`.'),
  'std::shared_ptr': t('Several owners. The last one clears away.', 'كذا مالك. والأخير بيمسح.'),
  'std::make_shared': t('Makes an object for a `shared_ptr`.', 'بتعمل object لـ `shared_ptr`.'),
  'std::weak_ptr': t('Watches an object without keeping it alive.', 'بيراقب object من غير ما يخليه عايش.'),
  'std::move': t('Says: you may take the insides, I do not need them any more.', 'بتقول: خد اللي جواه، مش محتاجه تاني.'),
  'std::forward': t('Passes something on exactly as it came.', 'بتعدّي الحاجة زي ما جت بالظبط.'),
  'std::map': t('Finds a value by its key, sorted by key.', 'بيلاقي القيمة بالمفتاح، ومترتب بالمفتاح.'),
  'std::unordered_map': t('Finds a value by its key, very fast and without order.', 'بيلاقي القيمة بالمفتاح، بسرعة جدًا ومن غير ترتيب.'),
  'std::set': t('Every value only once, sorted.', 'كل قيمة مرة واحدة، ومترتبين.'),
  'std::unordered_set': t('Every value only once, without order.', 'كل قيمة مرة واحدة، من غير ترتيب.'),
  'std::pair': t('Two values in one: `first` and `second`.', 'قيمتين في واحدة: `first` و`second`.'),
  'std::tuple': t('Several values of different types in one.', 'كذا قيمة من أنواع مختلفة في واحدة.'),
  'std::optional': t('Maybe a value, maybe nothing.', 'يمكن فيه قيمة، ويمكن مفيش.'),
  'std::variant': t('Exactly one of several types.', 'واحد بالظبط من كذا نوع.'),
  'std::visit': t('Calls the function that fits what is inside the variant.', 'بتنادي الدالة المناسبة للي جوه الـ variant.'),
  'std::get': t('Takes a part out, by type or number.', 'بتطلّع جزء، بالنوع أو بالرقم.'),
  'std::get_if': t('A pointer to that part, or `nullptr`.', 'pointer على الجزء ده، أو `nullptr`.'),
  'std::holds_alternative': t('Asks whether this type is inside.', 'بتسأل النوع ده هو اللي جوه ولا لأ.'),
  'std::function': t('Holds anything that can be called this way.', 'بتشيل أي حاجة تتنادى بالشكل ده.'),
  'std::stack': t('A pile: the last one in is the first one out.', 'كومة: آخر واحد دخل أول واحد يطلع.'),
  'std::queue': t('A line: first come, first served.', 'طابور: اللي ييجي الأول يطلع الأول.'),
  'std::string_view': t('Looks at a text without copying or owning it.', 'بيبص على نص من غير ما ينسخه أو يملكه.'),
  'std::span': t('Looks at a row of values without copying it.', 'بيبص على صف قيم من غير ما ينسخه.'),
  'std::format': t('Fills the `{}` in a text and returns the finished text.', 'بتملا الـ `{}` في النص وترجّعه جاهز.'),
  'std::print': t('Fills the `{}` and prints straight away.', 'بتملا الـ `{}` وتطبع على طول.'),
  'std::println': t('Fills the `{}`, prints, and ends the line.', 'بتملا الـ `{}` وتطبع وتنهي السطر.'),
  'std::generator': t('Values that are made one after another, only when asked.', 'قيم بتتعمل ورا بعض، ولما حد يطلب بس.'),
  'std::runtime_error': t('An error with a text, ready to throw.', 'غلطة معاها كلام، جاهزة تترمي.'),
  'std::invalid_argument': t('Error: somebody passed in something wrong.', 'غلطة: حد بعت حاجة غلط.'),
  'std::exception': t('The parent of all standard errors. `what()` says what happened.', 'أبو كل الأخطاء الجاهزة. و`what()` بتقول اللي حصل.'),
  'std::cerr': t('The screen, for error messages.', 'الشاشة، بس لرسايل الأخطاء.'),
  'std::ifstream': t('A file to read from.', 'ملف بتقرا منه.'),
  'std::ofstream': t('A file to write to.', 'ملف بتكتب فيه.'),
  'std::ostringstream': t('Collects output in a text.', 'بيجمّع الكلام في نص.'),
  'std::istringstream': t('Reads from a text as if it were the keyboard.', 'بيقرا من نص كأنه الكيبورد.'),
  'std::accumulate': t('Adds everything up.', 'بتجمع كله.'),
  'std::count_if': t('Counts those that fit.', 'بتعد اللي مناسبين.'),
  'std::find_if': t('The first one that fits.', 'أول واحد مناسب.'),
  'std::transform': t('Changes every item and puts it somewhere.', 'بتغيّر كل عنصر وتحطه في مكان.'),
  'std::ranges': t('Algorithms that take the whole list at once.', 'algorithms بتاخد القايمة كلها مرة واحدة.'),
  'std::views': t('Stations for a pipeline. They work only when asked.', 'محطات للماسورة. وبتشتغل لما حد يطلب بس.'),
  'views': t('Stations for a pipeline. They work only when asked.', 'محطات للماسورة. وبتشتغل لما حد يطلب بس.'),
  'filter': t('Lets through only what fits.', 'بتعدّي اللي مناسب بس.'),
  'transform': t('Changes every item on its way.', 'بتغيّر كل عنصر وهو معدّي.'),
  'take': t('Only the first few.', 'أول كام واحد بس.'),
  'drop': t('Skips the first few.', 'بتفوّت أول كام واحد.'),
  'chrono': t('Everything about time and dates.', 'كل حاجة عن الوقت والتواريخ.'),
  'std::chrono': t('Everything about time and dates.', 'كل حاجة عن الوقت والتواريخ.'),
  'duration_cast': t('Converts a time into another unit and cuts off the rest.', 'بتحوّل الوقت لوحدة تانية وتقص الباقي.'),
  'steady_clock': t('A clock that only runs forward. For measuring.', 'ساعة بتمشي لقدام بس. للقياس.'),
  'std::thread': t('Starts work that runs at the same time.', 'بيبدأ شغل يمشي في نفس الوقت.'),
  'std::jthread': t('A thread that waits for its end by itself.', 'thread بيستنى نهايته لوحده.'),
  'join': t('Waits until this thread is done.', 'بتستنى الـ thread ده لحد ما يخلص.'),
  'std::mutex': t('A key: only one thread can hold it.', 'مفتاح: thread واحد بس يقدر يمسكه.'),
  'std::lock_guard': t('Locks here and unlocks by itself at the `}`.', 'بيقفل هنا وبيفتح لوحده عند الـ `}`.'),
  'std::scoped_lock': t('Locks several at once, without a deadlock.', 'بيقفل كذا واحد مرة واحدة، من غير deadlock.'),
  'std::unique_lock': t('A lock that can be opened and closed in between.', 'قفل تقدر تفتحه وتقفله في النص.'),
  'std::condition_variable': t('A bell: threads sleep until it rings.', 'جرس: الـ threads بتنام لحد ما يرن.'),
  'std::atomic': t('A value that several threads may change without a lock.', 'قيمة كذا thread يغيّروها من غير قفل.'),
  'std::async': t('Starts a job and gives you a ticket for the result.', 'بتبدأ شغلانة وتديك تذكرة بالنتيجة.'),
  'std::future': t('The ticket: `get()` waits for the result.', 'التذكرة: `get()` بتستنى النتيجة.'),
  'std::promise': t('The other end of a `future`: here the value goes in.', 'الناحية التانية من `future`: هنا القيمة بتدخل.'),
  'std::ref': t('Hand over the thing itself, not a copy.', 'سلّم الحاجة نفسها مش نسخة.'),
  'std::cref': t('Hand over the thing itself, only for looking.', 'سلّم الحاجة نفسها، للفرجة بس.'),
  'popcount': t('Counts the bits that are 1.', 'بتعد الـ bits اللي بـ 1.'),
  ';': t('Ends the instruction, like a full stop.', 'بتنهي الأمر، زي النقطة في آخر الجملة.'),
  '{': t('Opens a group of instructions. A matching `}` must close it.', 'بتفتح مجموعة أوامر، ولازم `}` تقفلها.'),
  '}': t('Closes the group. Variables created inside it disappear here.', 'بتقفل المجموعة. والمتغيرات اللي اتعملت جواها بتختفي هنا.'),
  '(': t('Opens brackets: what is inside belongs together, or is handed to a function.', 'بتفتح قوس: اللي جواه بيتحسب مع بعض، أو بيتبعت لدالة.'),
  ')': t('Closes the matching `(`.', 'بتقفل الـ `(` بتاعتها.'),
  '[': t('Opens a position number. Counting starts at 0, so `[0]` is the first one.', 'بتفتح رقم المكان. العد بيبدأ من 0، فـ `[0]` هو الأول.'),
  ']': t('Closes the position number.', 'بتقفل رقم المكان.'),
  '<<': t('Sends what is on its right to the screen.', 'بتبعت اللي على يمينها للشاشة.'),
  '>>': t('Takes what was typed and stores it on its right.', 'بتاخد اللي اتكتب وتخزنه في اللي على يمينها.'),
  '=': t('Works out the right side, then stores it in the left side.', 'بتحسب اليمين، وبعدين تخزنه في الشمال.'),
  '==': t('Asks: are these two equal? Answers true or false.', 'بتسأل: الاتنين زي بعض؟ والإجابة true أو false.'),
  '!=': t('Asks: are these two different?', 'بتسأل: الاتنين مختلفين؟'),
  '<': t('Asks: is the left smaller?', 'بتسأل: الشمال أصغر؟'),
  '>': t('Asks: is the left bigger?', 'بتسأل: الشمال أكبر؟'),
  '<=': t('Asks: smaller or equal?', 'بتسأل: أصغر أو يساوي؟'),
  '>=': t('Asks: bigger or equal?', 'بتسأل: أكبر أو يساوي؟'),
  '&&': t('And: true only when both sides are true.', '"و": true بس لو الناحيتين true.'),
  '||': t('Or: true when at least one side is true.', '"أو": true لو ناحية واحدة على الأقل true.'),
  '!': t('Not: turns true into false, and false into true.', '"مش": بتقلب true لـ false والعكس.'),
  '&': t('Next to a type: a reference, another name for an existing variable. No copy is made.', 'جنب النوع: reference، يعني اسم تاني لمتغير موجود. ومفيش نسخة بتتعمل.'),
  '+': t('Adds numbers, or joins text to a `std::string`.', 'بتجمع الأرقام، أو بتلزق نص في `std::string`.'),
  '-': t('Subtracts, or makes a number negative.', 'بتطرح، أو بتخلي الرقم سالب.'),
  '*': t('Multiplies.', 'ضرب.'),
  '/': t('Divides. Between two whole numbers it drops the decimals.', 'قسمة. وبين رقمين صحيحين بترمي الكسر.'),
  '%': t('The remainder: what is left after dividing.', 'باقي القسمة: اللي اتبقى بعد ما قسمت.'),
  '+=': t('Adds to what is already in the variable.', 'بتزود على اللي موجود في المتغير.'),
  '-=': t('Subtracts from what is already in the variable.', 'بتنقّص من اللي موجود في المتغير.'),
  '*=': t('Multiplies what is already in the variable.', 'بتضرب اللي موجود في المتغير.'),
  '/=': t('Divides what is already in the variable.', 'بتقسم اللي موجود في المتغير.'),
  '%=': t('Keeps only the remainder in the variable.', 'بتسيب في المتغير الباقي بس.'),
  '++': t('Adds 1.', 'بتزود 1.'),
  '--': t('Takes away 1.', 'بتنقّص 1.'),
  '->': t('Follows the pointer on its left, then uses something that belongs to what is there.', 'بتمشي ورا الـ pointer اللي على شمالها، وبعدين تستخدم حاجة تبع اللي هناك.'),
  '&=': t('Keeps only the bits that both sides have.', 'بتسيب الـ bits اللي موجودة في الناحيتين بس.'),
  '|=': t('Switches bits on.', 'بتشغّل bits.'),
  '^=': t('Flips bits.', 'بتقلب bits.'),
  '|': t('Joins bits: 1 where at least one side has 1.', 'بتجمع الـ bits: 1 لو ناحية واحدة على الأقل فيها 1.'),
  '^': t('Compares bits: 1 where the two sides differ. Not "to the power of".', 'بتقارن الـ bits: 1 لما الناحيتين يختلفوا. مش "أس".'),
  '~': t('Flips every bit.', 'بتقلب كل الـ bits.'),
  nullptr: t('The pointer that points at nothing.', 'الـ pointer اللي مش بيشاور على حاجة.'),
  new: t('Takes a box from the heap and gives its address. It stays until `delete`.', 'بتاخد صندوق من الـ heap وتديك عنوانه. وبيفضل موجود لحد `delete`.'),
  delete: t('Gives memory from `new` back. With `[]` for arrays.', 'بترجّع الذاكرة اللي أخدتها `new`. ومع الـ arrays بتبقى `delete[]`.'),
  sizeof: t('How many bytes a type or a variable takes.', 'النوع أو المتغير بياخد كام byte.'),
  'std::numeric_limits': t('Knows the biggest and smallest value of a type.', 'عارفة أكبر وأصغر قيمة في النوع.'),
  'std::bitset': t('Shows and changes a number bit by bit.', 'بتعرض الرقم وتغيّره bit بـ bit.'),
  'std::hex': t('Print whole numbers in base 16 from now on.', 'اطبع الأرقام الصحيحة بنظام 16 من هنا ورايح.'),
  'std::dec': t('Back to normal numbers.', 'ارجع للأرقام العادية.'),
  'std::data': t('The address of the first item.', 'عنوان أول عنصر.'),
  capacity: t('How many items fit before the vector has to move.', 'كام عنصر يكفوا قبل ما الـ vector يضطر يتنقل.'),
  reserve: t('Makes room ahead of time, so nothing has to move later.', 'بتحجز مكان من بدري، عشان مفيش حاجة تتنقل بعدين.'),
  limits: t('The library with `std::numeric_limits`.', 'المكتبة اللي فيها `std::numeric_limits`.'),
  bitset: t('The library with `std::bitset`.', 'المكتبة اللي فيها `std::bitset`.'),
  cstdint: t('The library of whole numbers with an exact size, like `std::int32_t`.', 'مكتبة الأرقام الصحيحة اللي حجمها محدد بالظبط، زي `std::int32_t`.'),
  '::': t('"Inside": looks in the thing on its left for the thing on its right.', '"جوه": بتدور في اللي على شمالها على اللي على يمينها.'),
  '.': t('"Ask this one": uses something that belongs to the value on its left.', '"اسأل ده": بتستخدم حاجة تبع القيمة اللي على شمالها.'),
  ',': t('Separates items in a list.', 'بتفصل بين الحاجات في القايمة.'),
  ':': t('Introduces what follows, as in `case 1:` or the "otherwise" of `? :`.', 'بتقدّم اللي بعدها، زي `case 1:` أو "وإلا" في `? :`.'),
  '?': t('A short if: `question ? yes : no`.', 'if مختصرة: `سؤال ? آه : لأ`.'),

  int: t('A whole number type: 7, 0, -40.', 'نوع للأرقام الصحيحة: 7 و0 و-40.'),
  double: t('A number type with decimals: 9.99.', 'نوع للأرقام اللي فيها كسر: 9.99.'),
  float: t('Like `double`, but smaller and less exact.', 'زي `double` بس أصغر وأقل دقة.'),
  char: t("A single character: `'A'`.", "حرف واحد: `'A'`."),
  bool: t('Only `true` or `false`.', 'يا `true` يا `false`.'),
  long: t('Makes `int` bigger. `long long` goes far beyond billions.', 'بتكبّر الـ `int`. و`long long` بيعدي المليارات بكتير.'),
  unsigned: t('A whole number that cannot be negative.', 'رقم صحيح ماينفعش يبقى سالب.'),
  auto: t('C++ picks the type from the value on the right.', '‎C++‎ بتختار النوع من القيمة اللي على اليمين.'),
  const: t('Locks the value: it can never be changed.', 'بتقفل القيمة: ماينفعش تتغير أبدًا.'),
  void: t('This function gives nothing back.', 'الدالة دي مش بترجع حاجة.'),
  true: t('Yes. Stored and printed as 1.', 'آه. بتتخزن وتتطبع 1.'),
  false: t('No. Stored and printed as 0.', 'لأ. بتتخزن وتتطبع 0.'),
  main: t('Where every program starts.', 'المكان اللي أي برنامج بيبدأ منه.'),
  return: t('Ends the function and hands a value back. In `main`, 0 means "all good".', 'بتنهي الدالة وترجع قيمة. وفي `main` الـ 0 يعني "كله تمام".'),
  if: t('Runs the next block only when the condition is true.', 'بتشغّل البلوك اللي بعدها لو الشرط true بس.'),
  else: t('Runs when the `if` before it was false.', 'بتشتغل لما الـ `if` اللي قبلها تبقى false.'),
  while: t('Repeats as long as the condition is true.', 'بتكرر طول ما الشرط true.'),
  for: t('Repeats: start; keep going while; after each round.', 'بتكرر: البداية؛ كمّل طول ما؛ بعد كل لفة.'),
  do: t('Runs the block once, then checks whether to repeat.', 'بتشغّل البلوك مرة، وبعدين تشوف تكرر ولا لأ.'),
  switch: t('Jumps to the `case` that matches the value.', 'بتنط للـ `case` اللي مطابقة للقيمة.'),
  case: t('One possible value of a `switch`.', 'قيمة محتملة في الـ `switch`.'),
  default: t('Where a `switch` goes when nothing matched.', 'الـ `switch` بتروح هنا لو مفيش حاجة طابقت.'),
  break: t('Leaves the loop or `switch` right away.', 'بتخرج من الـ loop أو الـ `switch` على طول.'),
  continue: t('Skips to the next round of the loop.', 'بتعدّي على اللفة اللي بعدها.'),
  static_cast: t('Converts a value to another type, on purpose.', 'بتحوّل القيمة لنوع تاني عن قصد.'),
  using: t('With `namespace std`, lets you drop `std::`. Convenient, but names can clash in big programs.', 'مع `namespace std` بتخليك تستغنى عن `std::`. مريحة، بس في البرامج الكبيرة الأسماء ممكن تخبط في بعض.'),
  namespace: t('A labelled group of names. `std` is the standard library\'s.', 'مجموعة أسماء ليها عنوان. و`std` بتاعة المكتبة الأساسية.'),

  std: t('The name of the standard library.', 'اسم المكتبة الأساسية.'),
  'std::cout': t('The screen. Send things to it with `<<`.', 'الشاشة. بتبعتلها بـ `<<`.'),
  'std::cin': t('The keyboard. Read from it with `>>`.', 'الكيبورد. بتقرا منه بـ `>>`.'),
  'std::string': t('Text of any length.', 'نص بأي طول.'),
  'std::endl': t('A new line, and send everything to the screen now.', 'سطر جديد، وابعت كل حاجة للشاشة حالًا.'),
  'std::getline': t('Reads a whole line, spaces included.', 'بتقرا سطر كامل بالمسافات.'),
  'std::ws': t('Throws away waiting spaces and new lines.', 'بترمي المسافات والسطور اللي مستنية.'),
  'std::fixed': t('Always show decimals from now on.', 'من هنا ورايح اعرض الكسر دايمًا.'),
  'std::setprecision': t('How many digits to show.', 'يتعرض كام رقم.'),
  'std::boolalpha': t('Print `true` and `false` as words.', 'اطبع `true` و`false` ككلام.'),
  'std::sqrt': t('Square root.', 'الجذر التربيعي.'),
  'std::pow': t('Power: `std::pow(2, 10)` is 1024.', 'الأس: `std::pow(2, 10)` = 1024.'),
  'std::round': t('Rounds to the nearest whole number.', 'بتقرّب لأقرب رقم صحيح.'),
  'std::to_string': t('Turns a number into text.', 'بتحوّل الرقم لنص.'),
  and: t('The same as `&&`: true only when both sides are true.', 'هي هي `&&`: true بس لو الناحيتين true.'),
  or: t('The same as `||`: true when at least one side is true.', 'هي هي `||`: true لو ناحية واحدة على الأقل true.'),
  not: t('The same as `!`: turns true into false, and false into true.', 'هي هي `!`: بتقلب true لـ false والعكس.'),
  fail: t('Asks `std::cin`: did the last read go wrong?', 'بتسأل `std::cin`: آخر قراية فشلت؟'),
  clear: t('On a list or text: empties it. On `std::cin`: repairs it after a failed read.', 'مع قايمة أو نص: بتفضّيها. ومع `std::cin`: بتصلّحها بعد قراية فشلت.'),
  ignore: t('Throws away typed characters without reading them.', 'بترمي حروف اتكتبت من غير ما تقراها.'),
  'std::abs': t('Distance from zero: the number without its minus sign.', 'البعد عن الصفر: الرقم من غير السالب.'),
  size: t('How many items or characters are in it.', 'فيها كام عنصر أو كام حرف.'),
  length: t('How many characters are in the text. The same as `size`.', 'النص فيه كام حرف. هي هي `size`.'),
  empty: t('Asks: is there nothing in it?', 'بتسأل: هي فاضية؟'),
  push_back: t('Adds one item at the end.', 'بتضيف عنصر في الآخر.'),
  pop_back: t('Removes the last item.', 'بتشيل آخر عنصر.'),
  front: t('The first item.', 'أول عنصر.'),
  back: t('The last item.', 'آخر عنصر.'),
  at: t('Like `[ ]`, but it checks that the position exists.', 'زي `[ ]`، بس بتتأكد إن المكان موجود.'),
  begin: t('The position of the first item.', 'مكان أول عنصر.'),
  end: t('The position just after the last item.', 'المكان اللي بعد آخر عنصر على طول.'),
  insert: t('Puts something in the middle and pushes the rest to the right.', 'بتحط حاجة في النص وتزق الباقي لليمين.'),
  erase: t('Removes from the middle and closes the gap.', 'بتشيل من النص وتقفل الفراغ.'),
  resize: t('Changes how many items there are.', 'بتغيّر عدد العناصر.'),
  fill: t('Puts the same value in every box.', 'بتحط نفس القيمة في كل الصناديق.'),
  find: t('Looks for something and gives its position.', 'بتدور على حاجة وترجع مكانها.'),
  rfind: t('Like `find`, but looks from the end.', 'زي `find` بس بتدور من الآخر.'),
  substr: t('Copies part of the text: where to start, and how many characters.', 'بتنسخ حتة من النص: ابدأ منين، وخد كام حرف.'),
  replace: t('Swaps part of the text for other text.', 'بتبدّل حتة من النص بنص تاني.'),
  starts_with: t('Asks: does the text begin with this?', 'بتسأل: النص بيبدأ بكده؟'),
  ends_with: t('Asks: does the text end with this?', 'بتسأل: النص بينتهي بكده؟'),
  npos: t('The answer of `find` when there is nothing to find.', 'رد `find` لما ماتلاقيش حاجة.'),
  'std::vector': t('A list that can grow and shrink. The type of its items goes between `<` and `>`.', 'قايمة بتكبر وتصغر. نوع العناصر بيتكتب بين `<` و `>`.'),
  'std::array': t('A row of boxes whose number never changes. Type and count go between `<` and `>`.', 'صف صناديق عدده مش بيتغير. النوع والعدد بيتكتبوا بين `<` و `>`.'),
  'std::size_t': t('A whole number for sizes and positions. Never negative.', 'رقم صحيح للأعداد والأماكن. عمره ما يبقى سالب.'),
  'std::size': t('How many items a list or an array has.', 'القايمة أو الـ array فيها كام عنصر.'),
  'std::sort': t('Puts items in order, small to big. Takes where to start and where to stop.', 'بترتب من الصغير للكبير. بتاخد تبدأ منين وتقف فين.'),
  'std::reverse': t('Turns the order around.', 'بتقلب الترتيب.'),
  'std::count': t('How many times a value appears.', 'القيمة دي ظهرت كام مرة.'),
  'std::find': t('Looks for a value. Gives the end if it is not there.', 'بتدور على قيمة. ولو مش موجودة بترجع النهاية.'),
  'std::swap': t('Swaps two variables.', 'بتبدّل متغيرين ببعض.'),
  'std::max': t('The bigger one.', 'الأكبر.'),
  'std::min': t('The smaller one.', 'الأصغر.'),
  'std::setw': t('How wide the next thing is printed. Spaces fill the rest.', 'عرض الحاجة اللي هتتطبع بعدها. والباقي بيتملي مسافات.'),
  'std::left': t('Line things up on the left.', 'اطبع على الشمال.'),
  'std::right': t('Line things up on the right.', 'اطبع على اليمين.'),
  vector: t('The library with `std::vector`.', 'المكتبة اللي فيها `std::vector`.'),
  array: t('The library with `std::array`.', 'المكتبة اللي فيها `std::array`.'),
  algorithm: t('The library of ready-made tools like `std::sort`.', 'مكتبة الأدوات الجاهزة زي `std::sort`.'),
  'std::toupper': t('The capital form of a letter. Wrap it in `static_cast<char>` to get a `char`.', 'الشكل الكابيتال للحرف. حطها جوه `static_cast<char>` عشان ترجع `char`.'),
  'std::tolower': t('The small form of a letter. Wrap it in `static_cast<char>` to get a `char`.', 'الشكل السمول للحرف. حطها جوه `static_cast<char>` عشان ترجع `char`.'),
  'std::isupper': t('Asks: is this a capital letter?', 'بتسأل: ده حرف كابيتال؟'),
  'std::islower': t('Asks: is this a small letter?', 'بتسأل: ده حرف سمول؟'),
  'std::isdigit': t('Asks: is this character a digit, 0 to 9?', 'بتسأل: الحرف ده رقم من 0 لـ 9؟'),
  'std::isalpha': t('Asks: is this a letter?', 'بتسأل: ده حرف من الأبجدية؟'),
  'std::isspace': t('Asks: is this a space or a new line?', 'بتسأل: دي مسافة أو سطر جديد؟'),
  static: t('Inside a function: keeps one box for the whole program, so the value survives between calls. In front of a function: only this file can see it.', 'جوه دالة: بتخلي الصندوق واحد طول البرنامج، فالقيمة بتفضل موجودة بين كل نداء والتاني. وقبل دالة: الملف ده بس اللي يشوفها.'),
  enum: t('Starts a type of your own whose values are a short list of names.', 'بتبدأ نوع بتاعك، قيمه قايمة قصيرة من الأسماء.'),
  class: t('With `enum`: the names stay inside the type, and never turn into numbers by themselves.', 'مع `enum`: الأسماء بتفضل جوه النوع، ومابتتحولش لأرقام لوحدها.'),
  inline: t('Lets a function or a constant be written in full in a header, even when many files include it.', 'بتسمح لدالة أو ثابت يتكتب كامل في header، حتى لو ملفات كتير عملتله include.'),
  constexpr: t('Like `const`, and the value is worked out while the program is being built.', 'زي `const`، والقيمة بتتحسب والبرنامج لسه بيتبني.'),
  once: t('However many times this file is included, paste it in only once.', 'مهما الملف ده اتعمله include، الزقه مرة واحدة بس.'),
  assert: t('Checks that something is true. If it is not, the program stops and says where.', 'بتتأكد إن الحاجة دي true. ولو لأ، البرنامج بيقف ويقولك فين.'),
  NDEBUG: t('When this name is defined, every `assert` disappears from the program.', 'لما الاسم ده يبقى معمول، كل `assert` بتختفي من البرنامج.'),
  cassert: t('The library with `assert`.', 'المكتبة اللي فيها `assert`.'),
  random: t('The library for random numbers.', 'مكتبة الأرقام العشوائية.'),
  'std::mt19937': t('A random number generator. The same seed always gives the same numbers.', 'مولّد أرقام عشوائية. نفس الـ seed بيديك دايمًا نفس الأرقام.'),
  'std::random_device': t('Real randomness from the computer itself. Used for the seed.', 'عشوائية حقيقية من الكمبيوتر نفسه. بنستخدمها للـ seed.'),
  'std::uniform_int_distribution': t('Turns a generator into whole numbers from a first to a last one, all equally likely.', 'بتطلّع من المولّد أرقام صحيحة من كذا لكذا، وكلهم بنفس الفرصة.'),
  'std::uniform_real_distribution': t('Turns a generator into numbers with decimals between two limits.', 'بتطلّع من المولّد أرقام فيها كسور بين حدّين.'),
  'std::shuffle': t('Mixes up the order. Takes where to start, where to stop, and a generator.', 'بتلخبط الترتيب. بتاخد تبدأ منين، وتقف فين، ومولّد.'),
  cctype: t('The library of questions about single characters.', 'المكتبة اللي بتسأل عن الحروف: كابيتال؟ رقم؟ مسافة؟'),
  iostream: t('The library with `std::cout` and `std::cin`.', 'المكتبة اللي فيها `std::cout` و`std::cin`.'),
  iomanip: t('The library that controls how output looks.', 'المكتبة اللي بتتحكم في شكل المطبوع.'),
  cmath: t('The maths library: roots, powers, rounding.', 'مكتبة الرياضيات: جذور وأسس وتقريب.'),
  string: t('The text type, and the library it comes from.', 'نوع النصوص، والمكتبة اللي جاي منها.'),
}));

const ESCAPES: Record<string, Text> = {
  '\\n': t('`\\n` is a new line', '`\\n` سطر جديد'),
  '\\t': t('`\\t` is a tab', '`\\t` مسافة كبيرة'),
  '\\"': t('`\\"` is a quote mark', '`\\"` علامة تنصيص'),
  '\\\\': t('`\\\\` is one backslash', '`\\\\` باك سلاش واحدة'),
};

const COMMANDS: Record<string, Text> = {
  include: t('Pastes another file in here before the program is built. No `;` here.', 'بتلزق ملف تاني هنا قبل ما البرنامج يتبني. مفيش `;` هنا.'),
  pragma: t('A note to the compiler. With `once`, it keeps this file from being pasted in twice.', 'ملاحظة للـ compiler. ومع `once` بتمنع إن الملف يتلزق مرتين.'),
  define: t('Gives a name to a piece of text before the program is built.', 'بتدي اسم لحتة كلام قبل ما البرنامج يتبني.'),
  ifndef: t('"If this name is not defined yet": otherwise everything up to `#endif` is skipped.', '"لو الاسم ده لسه مش معمول": غير كده كل حاجة لحد `#endif` بتتفوت.'),
  ifdef: t('"If this name is defined": otherwise everything up to `#endif` is skipped.', '"لو الاسم ده معمول": غير كده كل حاجة لحد `#endif` بتتفوت.'),
  endif: t('Closes the `#ifndef` or `#ifdef` above it.', 'بتقفل الـ `#ifndef` أو `#ifdef` اللي فوقها.'),
};

const UNITS: Record<string, Text> = {
  h: t('A time in hours.', 'وقت بالساعات.'), min: t('A time in minutes.', 'وقت بالدقايق.'), s: t('A time in seconds.', 'وقت بالثواني.'),
  ms: t('A time in milliseconds: thousandths of a second.', 'وقت بالمللي ثانية: جزء من ألف من الثانية.'), us: t('A time in microseconds.', 'وقت بالمايكرو ثانية.'), ns: t('A time in nanoseconds.', 'وقت بالنانو ثانية.'),
  y: t('A year.', 'سنة.'), d: t('A day of the month.', 'يوم في الشهر.'),
};

/** What a word means on its own: `std::sort`, `private`, `#pragma`. */
export const meaningOf = (piece: string): Text | undefined => (piece[0] === '#' ? COMMANDS[piece.slice(1)] : MEANINGS.get(piece));

const KEYWORD = /^(int|double|float|char|bool|void|auto|long|short|unsigned|signed|const|constexpr|static|return|if|else|for|while|do|switch|case|default|break|continue|struct|class|enum|public|private|protected|virtual|override|final|using|namespace|template|typename|operator|new|delete|this|true|false|nullptr|throw|try|catch|main|sizeof|string|vector)$/;

/** The text on the line where the bracket that `}` at `at` closes was opened. */
function openerOf(source: string, at: number): string {
  let depth = 0;
  for (let i = at - 1; i >= 0; i--) {
    if (source[i] === '}') depth++;
    else if (source[i] === '{' && depth-- === 0) return source.slice(source.lastIndexOf('\n', i) + 1, i);
  }
  return '';
}

/** The word or symbol at this position. */
export function pieceAt(source: string, offset: number): { piece: string; at: number } | undefined {
  let found: { piece: string; at: number } | undefined;
  for (const m of source.matchAll(PIECE)) {
    if (m.index > offset) break;
    if (offset <= m.index + m[0].length) {
      // On a border the piece that starts here wins, unless it is only punctuation after a word.
      if (!found || offset < m.index + m[0].length) found = { piece: m[0], at: m.index };
    }
  }
  return found;
}

/** What the piece of code at this position means, or undefined between pieces. `whole` is the program it is part of. */
export function explainAt(source: string, offset: number, whole = source): Explanation | undefined {
  const found = pieceAt(source, offset);
  if (!found) return undefined;
  const { piece, at } = found;
  const line = source.slice(source.lastIndexOf('\n', at - 1) + 1, at);

  if (piece.startsWith('//') || piece.startsWith('/*')) {
    return { piece: piece.slice(0, 2), says: t('A note for people. The computer skips it.', 'ملاحظة للبني آدمين. الكمبيوتر بيعدّيها.') };
  }
  if (piece.startsWith('#')) {
    return { piece, says: COMMANDS[piece.replace(/^#\s*/, '')] ?? t('A command that runs before the program is built.', 'أمر بيتنفذ قبل ما البرنامج يتبني.') };
  }
  if (piece[0] === '"' && /#\s*include/.test(line)) {
    return { piece, says: t('Your own file. `" "` looks in your project first.', 'ملف بتاعك إنت. و`" "` بتدوّر في مشروعك الأول.') };
  }
  if (piece === '{' || piece === '}') {
    const opener = piece === '{' ? line : openerOf(source, at);
    if (/\benum\b/.test(opener)) return { piece, says: piece === '{' ? t('Opens the list of names.', 'بتفتح قايمة الأسماء.') : t('Closes the list of names. This one needs a `;` after it.', 'بتقفل قايمة الأسماء. ودي لازم بعدها `;`.') };
    if (/\bnamespace\b/.test(opener)) return { piece, says: piece === '{' ? t('Everything from here on belongs to the namespace.', 'كل اللي من هنا تبع الـ namespace.') : t('The namespace ends here. No `;` needed.', 'الـ namespace خلصت هنا. مش محتاجة `;`.') };
  }
  if (piece === '*' || piece === '&') {
    // After a type it makes a pointer or a reference. Before a value it follows an address, or takes one.
    const own = [...whole.matchAll(/\b(?:struct|class|using)\s+(\w+)/g)].map((m) => `|${m[1]}`).join('');
    if (new RegExp(`(?:\\b(?:int|double|float|char|bool|auto|void|long|short|unsigned|string|\\w+_t${own})|>|\\*|\\bconst)\\s*$`).test(line) && !/>>\s*$/.test(line)) {
      return { piece, says: piece === '*'
        ? t('Part of the type: this is a pointer. It holds the address of a value like that.', 'جزء من النوع: ده pointer، بيشيل عنوان قيمة من النوع ده.')
        : t('Part of the type: another name for a variable, not a copy.', 'جزء من النوع: اسم تاني لمتغير، مش نسخة.') };
    }
    if (!/[\w)\]]\s*$/.test(line) || /\b(return|delete|case|sizeof)\s*$/.test(line)) {
      return { piece, says: piece === '*'
        ? t('Follows the address on its right, to the box itself.', 'بتمشي ورا العنوان اللي على يمينها لحد الصندوق نفسه.')
        : t('The address of what is on its right.', 'عنوان الحاجة اللي على يمينها.') };
    }
    if (piece === '&') return { piece, says: t('Compares bits: 1 only where both sides have 1.', 'بتقارن الـ bits: 1 بس لو الناحيتين فيهم 1.') };
  }
  if ((piece === '<<' || piece === '>>') && !/\b(cout|cin|cerr|in|out|file|ss)\b|<<\s*$/.test(line.replace(/\([^()]*\)/g, '')) && line.trim()) {
    return { piece, says: piece === '<<'
      ? t('Moves the bits to the left. Each place doubles the number.', 'بتحرك الـ bits للشمال. كل خطوة بتضاعف الرقم.')
      : t('Moves the bits to the right. Each place halves the number.', 'بتحرك الـ bits لليمين. كل خطوة بتقسم الرقم على 2.') };
  }
  if ((piece === '<' || piece === '>') && /#\s*include|static_cast/.test(line)) {
    return { piece, says: t('Here these just wrap a name. They are not comparing.', 'هنا دول بيحوطوا الاسم بس، مش مقارنة.') };
  }
  if ((piece === '<' || piece === '>' || piece === '>>') && /(vector|array|numeric_limits)\s*<[^()=]*$/.test(line + (piece === '<' ? '<' : ''))) {
    return { piece, says: t('Wraps the type of the items.', 'بتحوط نوع العناصر.') };
  }
  if (piece === ':' && /for\s*\([^;?]*$/.test(line)) {
    return { piece, says: t('"In": take each item from the list on the right.', '"من": خد كل عنصر من القايمة اللي على اليمين.') };
  }
  if ((piece === '{' || piece === '}') && /[=(,{]\s*[^;]*$|\]\s*$/.test(line) && /[=,\]({]\s*$|\{[^{};]*$/.test(line) && !/\)\s*$/.test(line)) {
    return { piece, says: piece === '{' ? t('Opens a list of values.', 'بتفتح مجموعة قيم.') : t('Closes the list of values.', 'بتقفل مجموعة القيم.') };
  }
  if (piece[0] === '"') {
    const special = [...new Set(piece.match(/\\./g) ?? [])].map((e) => ESCAPES[e]).filter(Boolean);
    const extra = (lang: 'en' | 'ar') => (special.length ? ` ${special.map((s) => s[lang]).join(lang === 'en' ? ', ' : '، ')}.` : '');
    return { piece, says: t(`Text, used exactly as written.${extra('en')}`, `نص، بيتستخدم زي ما هو مكتوب.${extra('ar')}`) };
  }
  if (piece[0] === "'") return { piece, says: t('One single character.', 'حرف واحد بس.') };
  const unit = /^[\d']+(h|min|s|ms|us|ns|y|d)$/.exec(piece)?.[1];
  if (unit) return { piece, says: UNITS[unit] };
  if (/^\d/.test(piece)) {
    return {
      piece,
      says: piece.includes('.')
        ? t('A number with decimals: a `double`.', 'رقم فيه كسر: `double`.')
        : t('A whole number: an `int`.', 'رقم صحيح: `int`.'),
    };
  }
  const known = MEANINGS.get(piece);
  // `size` and `clear` are library words, until the program uses the name for something of its own.
  const member = /(\.|->|::)\s*$/.test(line);
  const called = /^\s*\(/.test(source.slice(at + piece.length));
  const free = /^[a-z_]\w*$/i.test(piece) && !KEYWORD.test(piece) && !/#\s*include/.test(line);
  const mine = free && (!known || !member) ? new RegExp(`^[ \\t]*(?!return\\b|else\\b)[\\w:<>,*& ]*[\\w>*&]\\s+[*&]*(?:\\w+::)*${piece}\\s*\\([^;={}]*\\)[^;={}()]*[{;]`, 'm').exec(whole) : null;
  const variable = known && free && !(member && called) && new RegExp(`\\b(?:int|double|char|bool|auto|float|std::\\w+(?:<[^;(){}]*>)?)(?:\\s*[&*]\\s*|\\s+)${piece}\\s*[=;,)\\[:{]`).test(whole);
  if (known && !(mine && called) && !variable) return { piece, says: known };
  if (piece.startsWith('std::')) {
    return { piece, says: t('Something from the standard library. Spelling and capitals must match exactly.', 'حاجة من المكتبة الأساسية. لازم تتكتب بالحرف، والكابيتال والسمول بيفرقوا.') };
  }
  if (/^[A-Za-z_]\w*$/.test(piece)) {
    const spot = (index: number) => {
      const n = whole.slice(0, index).split('\n').length;
      const at = hasFiles(whole) ? locate(splitFiles(whole), n) : undefined;
      return at ? { en: `line ${at.line} of \`${at.file}\``, ar: `سطر ${at.line} في \`${at.file}\`` } : { en: `line ${n}`, ar: `سطر ${n}` };
    };
    const type = whole.match(new RegExp(`\\benum\\s+class\\s+${piece}\\b`));
    if (type) {
      const { en, ar } = spot(type.index!);
      return { piece, says: t(`Your own type, made on ${en}. Its values are names.`, `نوع بتاعك، اتعمل في ${ar}. قيمه أسماء.`) };
    }
    const made = whole.match(new RegExp(`\\b(?:struct|class)\\s+${piece}\\b(?=[^;<>()]*\\{)`));
    if (made) {
      const { en, ar } = spot(made.index!);
      return { piece, says: t(`Your own type, made on ${en}.`, `نوع بتاعك، اتعمل في ${ar}.`) };
    }
    const short = whole.match(new RegExp(`\\busing\\s+${piece}\\s*=\\s*([^;]+);`));
    if (short) return { piece, says: t(`A short name for \`${short[1]}\`.`, `اسم مختصر لـ \`${short[1]}\`.`) };
    if (new RegExp(`\\bnamespace\\s+(?:\\w+::)*${piece}\\b`).test(whole)) {
      return { piece, says: t('Your namespace: a last name for the things inside it.', 'الـ namespace بتاعتك: اسم عيلة للحاجات اللي جواها.') };
    }
    for (const [, name, body] of whole.matchAll(/\benum\s+class\s+(\w+)[^{;]*\{([^}]*)\}/g)) {
      const inside = /\benum\b/.test(line) || /::\s*$/.test(line) || openerOf(source, at).includes('enum');
      if (inside && new RegExp(`(^|[\\s,])${piece}\\b`).test(body.replace(/\/\/.*/g, ''))) {
        return { piece, says: t(`One of the names in \`${name}\`.`, `اسم من الأسماء اللي في \`${name}\`.`) };
      }
    }
    const own = [...whole.matchAll(/\benum\s+class\s+(\w+)|\busing\s+(\w+)\s*=/g)].map((m) => `(?:\\w+::)*${m[1] ?? m[2]}|`).join('');
    const find = new RegExp(`\\b((?:const\\s+)?(?:${own}std::(?:vector|array|bitset|uniform_\\w+)<[\\w:<>,* ]*>|std::mt19937|std::random_device|std::size_t|std::string|string|int|double|float|char|bool|auto|long long|unsigned int|unsigned char|short|std::\\w+_t)\\s*\\**(?:\\s*const)?)(?:\\s*&\\s*|(?<=\\*)|\\s+)${piece}\\b(?!\\s*\\((?:\\)|\\s*(?:const|int|double|bool|char|std::string|std::vector)\\b))`);
    const box = source.match(find) ?? whole.match(find);
    if (box) {
      const { en, ar } = box.input === whole ? spot(box.index!) : spot(whole.indexOf(source) + box.index!);
      return { piece, says: t(`Your variable. Created on ${en} as \`${box[1]}\`.`, `المتغير بتاعك. اتعمل في ${ar} ونوعه \`${box[1]}\`.`) };
    }
    if (mine) {
      const { en, ar } = spot(mine.index + mine[0].indexOf(piece));
      return { piece, says: t(`Your own function: a piece of work with a name. Made on ${en}.`, `دالة بتاعتك: شغلانة ليها اسم. اتعملت في ${ar}.`) };
    }
    if (new RegExp(`\\b${piece}\\s*\\(`).test(whole)) {
      return { piece, says: t('A function: a piece of work with a name.', 'دالة: شغلانة ليها اسم.') };
    }
    if (known) return { piece, says: known };
    return { piece, says: t('A name. C++ must know it before this line.', 'اسم. لازم ‎C++‎ تكون عارفاه قبل السطر ده.') };
  }
  return undefined;
}
