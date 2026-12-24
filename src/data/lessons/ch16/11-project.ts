import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const TOKENS = cpp`bool isWord(char c) {
  return std::isalnum(static_cast<unsigned char>(c)) || c == '.' || c == '_';
}

std::vector<std::string> tokenize(std::string_view line) {
  std::vector<std::string> tokens;
  std::size_t i = 0;
  while (i < line.size()) {
    if (line[i] == ' ') {
      i++;
      continue;
    }
    std::size_t start = i++;
    if (isWord(line[start])) {
      while (i < line.size() && isWord(line[i])) i++;
    }
    tokens.push_back(std::string(line.substr(start, i - start)));
  }
  return tokens;
}`;
const BASE = cpp`using Vars = std::map<std::string, double>;

struct Node {
  virtual ~Node() = default;
  virtual double value(const Vars& vars) const = 0;
};
using NodePtr = std::unique_ptr<Node>;`;
const NODES = cpp`struct Number : Node {
  double number;
  explicit Number(double n) : number(n) {}
  double value(const Vars&) const override { return number; }
};

struct Name : Node {
  std::string name;
  explicit Name(std::string n) : name(std::move(n)) {}
  double value(const Vars& vars) const override {
    auto it = vars.find(name);
    if (it == vars.end()) throw std::runtime_error("unknown name " + name);
    return it->second;
  }
};

struct Operation : Node {
  char sign;
  NodePtr left, right;
  Operation(char s, NodePtr l, NodePtr r) : sign(s), left(std::move(l)), right(std::move(r)) {}
  double value(const Vars& vars) const override {
    double a = left->value(vars), b = right->value(vars);
    switch (sign) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      default:
        if (b == 0) throw std::runtime_error("division by zero");
        return a / b;
    }
  }
};`;
const PARSER = cpp`class Parser {
public:
  explicit Parser(std::vector<std::string> t) : tokens(std::move(t)) {}

  NodePtr parse() {
    NodePtr all = sum();
    if (pos < tokens.size()) throw std::runtime_error("did not expect " + tokens[pos]);
    return all;
  }

private:
  std::vector<std::string> tokens;
  std::size_t pos = 0;

  bool next(std::string_view token) const { return pos < tokens.size() && tokens[pos] == token; }

  NodePtr sum() {
    NodePtr left = product();
    while (next("+") || next("-")) {
      char sign = tokens[pos++][0];
      NodePtr right = product();
      left = std::make_unique<Operation>(sign, std::move(left), std::move(right));
    }
    return left;
  }

  NodePtr product() {
    NodePtr left = atom();
    while (next("*") || next("/")) {
      char sign = tokens[pos++][0];
      NodePtr right = atom();
      left = std::make_unique<Operation>(sign, std::move(left), std::move(right));
    }
    return left;
  }

  NodePtr atom() {
    if (pos == tokens.size()) throw std::runtime_error("something is missing");
    std::string token = tokens[pos++];
    if (token == "(") {
      NodePtr inside = sum();
      if (!next(")")) throw std::runtime_error("missing )");
      pos++;
      return inside;
    }
    unsigned char c = token[0];
    if (std::isdigit(c)) return std::make_unique<Number>(std::stod(token));
    if (std::isalpha(c)) return std::make_unique<Name>(token);
    throw std::runtime_error("did not expect " + token);
  }
};`;
const PARSER_START = PARSER
  .replace(/  NodePtr sum\(\) \{[^]*?\n  \}\n/, () => '  NodePtr sum() {\n    return product();\n  }\n')
  .replace(/  NodePtr product\(\) \{[^]*?\n  \}\n/, () => '  NodePtr product() {\n    return atom();\n  }\n');
const RUN = cpp`std::string run(const std::string& source) {
  Vars vars;
  std::ostringstream out;
  std::istringstream in(source);
  std::string line;
  for (int number = 1; std::getline(in, line); number++) {
    try {
      auto tokens = tokenize(line);
      if (tokens.empty()) continue;
      if (tokens[0] == "print") {
        tokens.erase(tokens.begin());
        out << Parser(tokens).parse()->value(vars) << "\n";
      } else if (tokens[0] == "let" && tokens.size() > 3 && tokens[2] == "=") {
        std::string name = tokens[1];
        tokens.erase(tokens.begin(), tokens.begin() + 3);
        vars[name] = Parser(tokens).parse()->value(vars);
      } else {
        throw std::runtime_error("I do not understand " + tokens[0]);
      }
    } catch (const std::exception& e) {
      out << "line " << number << ": " << e.what() << "\n";
      break;
    }
  }
  return out.str();
}`;
const ALL = cpp`std::map<std::string, std::string> runAll(const std::map<std::string, std::string>& programs) {
  std::map<std::string, std::future<std::string>> tickets;
  for (const auto& [name, source] : programs) {
    tickets[name] = std::async(std::launch::async, run, source);
  }
  std::map<std::string, std::string> outputs;
  for (auto& [name, ticket] : tickets) outputs[name] = ticket.get();
  return outputs;
}`;

const up = (...parts: string[]) => parts.join('\n\n');
const H1 = ['cctype', 'string', 'string_view', 'vector'];
const H2 = ['cctype', 'map', 'memory', 'stdexcept', 'string', 'string_view', 'utility', 'vector'];
const H3 = ['cctype', 'map', 'memory', 'sstream', 'stdexcept', 'string', 'string_view', 'utility', 'vector'];
const H4 = ['cctype', 'functional', 'future', 'map', 'memory', 'sstream', 'stdexcept', 'string', 'string_view', 'utility', 'vector'];

const SHOW = 'for (const std::string& token : tokenize("let total = 3*(price + 1.5)")) std::cout << token << "|";';
const TREE = cpp`NodePtr two = std::make_unique<Number>(2);
NodePtr price = std::make_unique<Name>("price");
Operation times('*', std::move(two), std::move(price));

std::cout << times.value({{"price", 21}}) << "\n";
try {
  times.value({});
} catch (const std::exception& e) {
  std::cout << e.what();
}`;
const CALC = cpp`for (std::string text : {"2 + 3 * 4", "(2 + 3) * 4", "20 - 5 - 3", "7 / 2"}) {
  std::cout << text << " = " << Parser(tokenize(text)).parse()->value({}) << "\n";
}`;
const SCRIPT = cpp`std::cout << run(
  "let price = 20\n"
  "let count = 3\n"
  "print price * count + 5\n"
  "\n"
  "let price = price / 2\n"
  "print price\n"
  "print prise\n"
  "print 1\n");`;
const MANY = cpp`auto outputs = runAll({
  {"shop", "let price = 20\nprint price * 3"},
  {"circle", "let r = 2\nprint 3.14 * r * r"},
  {"broken", "print 1 / 0"},
});
for (const auto& [name, output] : outputs) std::cout << name << ": " << output;`;

export const capstoneProject: Lesson = {
  id: 'c16-project',
  title: t('A language of your own', 'لغة بتاعتك إنت'),
  shortTitle: 'Final project: your own language',
  goal: t('Write an interpreter: a program that runs programs. Everything you have learned comes together here.', 'اكتب interpreter: برنامج بيشغّل برامج. وكل اللي اتعلمته بيتجمع هنا.'),
  xp: 150,
  project: true,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('Now you are on the other side', 'دلوقتي إنت على الناحية التانية'),
      body: p(
        [
          'In lesson 1 you typed a line, and a machine understood it. Now you build this machine. Your language can do this:\n\n`let price = 20`\n\n`print price * (3 + 1)`',
          'It works like reading a sentence:',
          '1. **Words**: cut `3*(a+1)` into `3 * ( a + 1 )`. These are **tokens**.\n2. **Grammar**: what belongs together? Out comes a **tree**: the `*` at the top, the `3` on the left, the `+` on the right.\n3. **Meaning**: ask the tree for its value.\n4. **Lines** with `let` and `print`, and messages with line numbers\n5. And at the end, several programs **at the same time**',
          'Real compilers begin in exactly the same way. The practice box of this course does, too.',
        ],
        [
          'في أول درس كتبت سطر، ومكنة فهمته. دلوقتي إنت هتبني المكنة دي. لغتك هتعرف تعمل كده:\n\n`let price = 20`\n\n`print price * (3 + 1)`',
          'والموضوع زي قراية جملة:',
          '1. **الكلمات**: قطّع `3*(a+1)` لـ `3 * ( a + 1 )`. دول اسمهم **tokens**.\n2. **القواعد**: مين تبع مين؟ وبيطلع منها **شجرة**: ‏`*` فوق، و`3` على الشمال، و`+` على اليمين.\n3. **المعنى**: اسأل الشجرة قيمتك كام.\n4. **سطور** فيها `let` و`print`، ورسايل برقم السطر\n5. وفي الآخر، كذا برنامج **في نفس الوقت**',
          'الـ compilers الحقيقية بتبدأ كده بالظبط. وصندوق التدريب بتاع الكورس ده كمان.',
        ],
      ),
    },
    {
      id: 'tokens',
      kind: 'code',
      mode: 'build',
      title: t('1. Words', '1. الكلمات'),
      body: t('Write `tokenize(line)`: skips spaces; letters, digits, `.` and `_` that stand next to each other form **one** token (`isWord` helps you), every other character is a token on its own. Expected: `let|total|=|3|*|(|price|+|1.5|)|`.', 'اكتب `tokenize(line)`: بتفوّت المسافات؛ والحروف والأرقام و`.` و`_` اللي جنب بعض بيبقوا token **واحدة** (و`isWord` بتساعدك)، وأي حرف تاني token لوحده. المتوقع: `let|total|=|3|*|(|price|+|1.5|)|`.'),
      start: program(TOKENS.slice(0, TOKENS.indexOf('std::vector')), SHOW, ...H1),
      solution: program(TOKENS, SHOW, ...H1),
      hints: [t('`while (i < line.size())`: skip a space, otherwise remember `start = i++`.', '`while (i < line.size())`: فوّت المسافة، وغير كده افتكر `start = i++`.'), t('If the first character is a word character, go on: `while (i < line.size() && isWord(line[i])) i++;`. Then `line.substr(start, i - start)`.', 'لو أول حرف من حروف الكلمات، كمّل: `while (i < line.size() && isWord(line[i])) i++;`. وبعدها `line.substr(start, i - start)`.')],
      check: { cases: [{ output: 'let|total|=|3|*|(|price|+|1.5|)|' }], calls: [{ code: 'std::cout << tokenize("").size() << tokenize("   ").size() << tokenize("a_1+b").size(); for (auto& x : tokenize("  10/  x2 ")) std::cout << x << ",";', prints: '00310,/,x2,' }] },
      done: t('Whether somebody writes `3*a` or `3  *  a` no longer matters from here on.', 'حد كتب `3*a` أو `3  *  a`، من هنا ورايح مايفرقش.'),
    },
    {
      id: 'tree',
      kind: 'code',
      mode: 'build',
      title: t('2. The parts of the tree', '2. حتت الشجرة'),
      body: t('Write three children of `Node`: `Number(double)`, `Name(std::string)` looks itself up in `vars` (otherwise `std::runtime_error("unknown name x")`), and `Operation(char, NodePtr, NodePtr)` calculates `+ - * /` from its two branches (divided by 0: `"division by zero"`). Expected: `42` and `unknown name price`.', 'اكتب تلات ولاد لـ `Node`: ‏`Number(double)`، و`Name(std::string)` بيدوّر على نفسه في `vars` (وغير كده `std::runtime_error("unknown name x")`)، و`Operation(char, NodePtr, NodePtr)` بتحسب `+ - * /` من الفرعين (والقسمة على 0: ‏`"division by zero"`). المتوقع: `42` و`unknown name price`.'),
      start: program(BASE, TREE, 'map', 'memory', 'stdexcept', 'string', 'utility'),
      solution: program(up(BASE, NODES), TREE, 'map', 'memory', 'stdexcept', 'string', 'utility'),
      hints: [t('`struct Number : Node { double number; explicit Number(double n) : number(n) {} double value(const Vars&) const override { return number; } };`', '`struct Number : Node { double number; explicit Number(double n) : number(n) {} double value(const Vars&) const override { return number; } };`'), t('`Operation` stores the branches with `std::move`. In `value` first `left->value(vars)` and `right->value(vars)`, then a `switch`.', '`Operation` بتخزّن الفروع بـ `std::move`. وفي `value` الأول `left->value(vars)` و`right->value(vars)`، وبعدها `switch`.')],
      check: { cases: [{ output: '42\nunknown name price' }], calls: [{ code: `Operation minus('-', std::make_unique<Number>(9), std::make_unique<Number>(4)); std::cout << minus.value({}); Operation half('/', std::make_unique<Number>(9), std::make_unique<Number>(2)); std::cout << half.value({}); Operation bad('/', std::make_unique<Number>(1), std::make_unique<Number>(0)); try { bad.value({}); } catch (const std::runtime_error& e) { std::cout << e.what(); }`, prints: '54.5division by zero' }] },
      done: t('Inheritance, `unique_ptr`, exceptions, `map`: chapters 9 to 13 in 40 lines. And no `Operation` knows how deep the tree below it is.', '‏inheritance و`unique_ptr` و exceptions و`map`: فصول 9 لـ 13 في 40 سطر. ومفيش `Operation` عارفة الشجرة تحتها غويطة قد إيه.'),
    },
    {
      id: 'why',
      kind: 'predict',
      title: t('Which tree?', 'أنهي شجرة؟'),
      body: t('`20 - 5 - 3`. A careless grammar reads: `20 - (5 - 3)`. What would come out then, and what is right?', '`20 - 5 - 3`. قواعد مش واخدة بالها هتقراها: `20 - (5 - 3)`. ساعتها هيطلع كام، والصح كام؟'),
      code: program('', 'std::cout << 20 - (5 - 3) << " " << 20 - 5 - 3;'),
      options: [
        { screen: '18 12', why: t('That is why you will build it with a loop: what has been read so far always becomes the **left** branch of the next one.', 'عشان كده هتبنيها بـ loop: اللي اتقرا لحد دلوقتي بيبقى دايمًا الفرع **الشمال** للي بعده.') },
        { screen: '12 12', why: t('With minus, the order makes a difference.', 'مع الطرح الترتيب بيفرق.') },
        { screen: '18 18', why: t('C++ calculates from left to right: 15, then 12.', '‎C++‎ بتحسب من الشمال لليمين: 15 وبعدها 12.') },
      ],
      answer: 0,
    },
    {
      id: 'parser',
      kind: 'code',
      mode: 'build',
      title: t('3. The grammar', '3. القواعد'),
      body: t('`atom()` can already read a number, a name or a bracket. Write `product()` (atoms with `*` and `/` in between) and `sum()` (products with `+` and `-` in between). That way `*` comes before `+` all by itself. Expected: `14`, `20`, `12`, `3.5`.', '`atom()` بتعرف أصلًا تقرا رقم أو اسم أو قوس. اكتب `product()` (‏atoms بينهم `*` و`/`) و`sum()` (‏products بينهم `+` و`-`). وكده `*` بتيجي قبل `+` لوحدها. المتوقع: `14` و`20` و`12` و`3.5`.'),
      start: program(up(TOKENS, BASE, NODES, PARSER_START), CALC, ...H2),
      solution: program(up(TOKENS, BASE, NODES, PARSER), CALC, ...H2),
      hints: [t('`product`: `NodePtr left = atom(); while (next("*") || next("/")) { … } return left;`', '`product`: ‏`NodePtr left = atom(); while (next("*") || next("/")) { … } return left;`'), t('In the loop: `char sign = tokens[pos++][0]; NodePtr right = atom(); left = std::make_unique<Operation>(sign, std::move(left), std::move(right));`. `sum` looks the same, with `product()` instead of `atom()`.', 'جوه الـ loop: ‏`char sign = tokens[pos++][0]; NodePtr right = atom(); left = std::make_unique<Operation>(sign, std::move(left), std::move(right));`. و`sum` زيها بالظبط، بس `product()` بدل `atom()`.')],
      check: { cases: [{ output: '2 + 3 * 4 = 14\n(2 + 3) * 4 = 20\n20 - 5 - 3 = 12\n7 / 2 = 3.5\n' }], calls: [{ code: 'auto calc = [](std::string s) { try { std::cout << Parser(tokenize(s)).parse()->value({{"x", 5}}) << ";"; } catch (const std::exception& e) { std::cout << e.what() << ";"; } }; calc("2*(x-1)/4"); calc("((7))"); calc("1 +"); calc("(1"); calc("1 2"); calc("100/10/5"); calc("1-2*3-4");', prints: '2;7;something is missing;missing );did not expect 2;2;-9;' }] },
      done: t('Three small functions that call each other: `sum` → `product` → `atom` → `sum` again. That is recursion at its most beautiful.', 'تلات دوال صغيرين بينادوا بعض: `sum` ← `product` ← `atom` ← `sum` تاني. ده أحلى recursion ممكن تشوفه.'),
    },
    {
      id: 'run',
      kind: 'code',
      mode: 'build',
      from: 'parser',
      title: t('4. Whole programs', '4. برامج كاملة'),
      body: t('Write `run(source)`: returns everything the program prints as one text. Per line: empty → skip, `print …` → value and `\\n`, `let name = …` → store in `vars`, otherwise `I do not understand …`. The first mistake ends the program with `line 7: unknown name prise`. Expected:\n\n`65`\n\n`10`\n\n`line 7: unknown name prise`', 'اكتب `run(source)`: بترجّع كل اللي البرنامج طبعه كنص واحد. لكل سطر: فاضي ← فوّت، `print …` ← القيمة و`\\n`، `let name = …` ← خزّن في `vars`، وغير كده `I do not understand …`. وأول غلطة بتنهي البرنامج بـ `line 7: unknown name prise`. المتوقع:\n\n`65`\n\n`10`\n\n`line 7: unknown name prise`'),
      start: program(up(TOKENS, BASE, NODES, PARSER), SCRIPT, ...H3),
      solution: program(up(TOKENS, BASE, NODES, PARSER, RUN), SCRIPT, ...H3),
      hints: [t('A `std::istringstream` for the lines, a `std::ostringstream` for the output, and `for (int number = 1; std::getline(in, line); number++)`.', '‏`std::istringstream` للسطور، و`std::ostringstream` للناتج، و`for (int number = 1; std::getline(in, line); number++)`.'), t('For `print` erase the first token, for `let` the first three. The rest goes to `Parser(tokens).parse()->value(vars)`.', 'في `print` امسح أول token، وفي `let` أول تلاتة. والباقي لـ `Parser(tokens).parse()->value(vars)`.'), t('The `try` stands inside the loop, around everything. In the `catch`: write the message and `break`.', 'الـ `try` جوه الـ loop، حوالين كله. وفي الـ `catch`: اكتب الرسالة و`break`.')],
      check: { cases: [{ output: '65\n10\nline 7: unknown name prise\n' }], calls: [{ code: 'std::cout << run("") << run("hello 1") << run("\\nprint 1 / 0\\nprint 2") << run("let x = 2\\nlet x = x * x\\nprint x + 0.5");', prints: 'line 1: I do not understand hello\nline 2: division by zero\n4.5\n' }] },
      done: t('Your language runs. With variables, brackets and **friendly error messages**. Many a famous one started with less.', 'لغتك اشتغلت. بمتغيرات وأقواس و**رسايل غلط محترمة**. فيه لغات مشهورة بدأت بأقل من كده.'),
    },
    {
      id: 'all',
      kind: 'code',
      mode: 'build',
      from: 'run',
      title: t('5. All at the same time', '5. كله في نفس الوقت'),
      body: t('Write `runAll(programs)`: takes a `std::map` from name to source, runs every program with `std::async`, and returns a `std::map` from name to output. Expected:\n\n`broken: line 1: division by zero`\n\n`circle: 12.56`\n\n`shop: 60`', 'اكتب `runAll(programs)`: بتاخد `std::map` من الاسم للكود، وبتشغّل كل برنامج بـ `std::async`، وبترجّع `std::map` من الاسم للناتج. المتوقع:\n\n`broken: line 1: division by zero`\n\n`circle: 12.56`\n\n`shop: 60`'),
      start: program(up(TOKENS, BASE, NODES, PARSER, RUN), MANY, ...H4),
      solution: program(up(TOKENS, BASE, NODES, PARSER, RUN, ALL), MANY, ...H4),
      hints: [t('First a `std::map<std::string, std::future<std::string>>`, start them all.', 'الأول `std::map<std::string, std::future<std::string>>`، وابدأهم كلهم.'), t('Then a second loop with `ticket.get()`.', 'وبعدها loop تانية بـ `ticket.get()`.')],
      check: { cases: [{ output: 'broken: line 1: division by zero\ncircle: 12.56\nshop: 60\n' }], calls: [{ code: 'std::cout << runAll({}).size(); auto r = runAll({{"b", "print 2"}, {"a", "let x = 1\\nprint x"}}); std::cout << r.size() << r["a"] << r["b"];', prints: '021\n2\n' }], uses: [{ code: 'std::async', say: t('Start every program with `std::async`.', 'ابدأ كل برنامج بـ `std::async`.') }] },
      done: t('No mutex needed: every program has its own `vars`. What is not shared needs no lock. That is the best kind of thread safety.', 'مش محتاج mutex: كل برنامج ليه `vars` لوحده. اللي مش مشترك مش محتاج قفل. ودي أحسن حماية فيهم.'),
    },
    {
      id: 'more',
      kind: 'idea',
      title: t('Your turn, without a net', 'دورك، من غير شبكة'),
      body: p(
        [
          'Take the finished program over to your computer (you know how since chapter 6) and make the language your own. Some ideas, from easy to hard:',
          '- Comments: everything after `#` is ignored\n- Read a program from a file: `./mini shop.txt`\n- Minus in front: `-5 + x`\n- Comparisons `<` and `==`, one level above `sum`\n- `repeat 3 print x`\n- `if x < 10 print x`\n- Your own functions: `fun double(n) = n * 2`',
          'With each of them you will get stuck, look something up, and get on. That is what programming is. You can do it now.',
        ],
        [
          'خد البرنامج الجاهز على جهازك (إنت عارف إزاي من فصل 6) وخلي اللغة بتاعتك بجد. شوية أفكار، من السهل للصعب:',
          '- تعليقات: كل اللي بعد `#` يتساب\n- يقرا البرنامج من ملف: `./mini shop.txt`\n- سالب في الأول: `-5 + x`\n- مقارنات `<` و`==`، مستوى فوق `sum`\n- `repeat 3 print x`\n- `if x < 10 print x`\n- دوال بتاعتك: `fun double(n) = n * 2`',
          'مع كل واحدة هتقف، وتدوّر، وتكمّل. هي دي البرمجة. وإنت بقيت تعرف تعملها.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('You have finished the course!', 'خلصت الكورس كله!'),
      points: [
        t('From `Hello` to a language of your own, in 16 chapters.', 'من `Hello` للغة بتاعتك، في 16 فصل.'),
        t('You can read errors, find bugs and measure speed.', 'بتعرف تقرا الأخطاء، وتلاقي الـ bugs، وتقيس السرعة.'),
        t('You know who owns memory, and who may write when.', 'عارف مين مالك الذاكرة، ومين يكتب إمتى.'),
        t('And you know where to look when you do not know something. That is the most important thing.', 'وعارف تدوّر فين لما ماتعرفش. ودي أهم حاجة.'),
      ],
      next: t('Now build something. We are looking forward to it!', 'دلوقتي ابني حاجة. مستنيين نشوفها!'),
    },
  ],
};
