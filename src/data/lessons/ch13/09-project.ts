import type { Lesson } from '../types.ts';
import { cpp, files, p, program, t } from '../write.ts';

const H = ['algorithm', 'fstream', 'optional', 'sstream', 'stdexcept', 'string', 'vector'];
const join = (...x: string[]) => x.join('\n\n');
const TASK = cpp`struct Task {
  std::string title;
  bool done = false;
};`;
const TEXT = cpp`std::string toLine(const Task& task) {
  return (task.done ? "x|" : " |") + task.title;
}

std::optional<Task> fromLine(const std::string& line) {
  if (line.size() < 3 || line[1] != '|') return std::nullopt;
  if (line[0] != 'x' && line[0] != ' ') return std::nullopt;
  return Task{line.substr(2), line[0] == 'x'};
}`;
const TEXT_START = cpp`std::string toLine(const Task& task) {
  return task.title;
}

std::optional<Task> fromLine(const std::string& line) {
  return Task{line, false};
}`;
const NUMBER = cpp`int toNumber(const std::string& text) {
  try {
    std::size_t used = 0;
    int n = std::stoi(text, &used);
    if (used == text.size()) return n;
  } catch (const std::exception&) {
  }
  throw std::invalid_argument("not a number: " + text);
}`;
const LIST_HEAD = cpp`class TodoList {
 public:
  void add(const std::string& title) {
    if (title.empty()) throw std::invalid_argument("a task needs a title");
    tasks.push_back(Task{title});
  }
  void finish(int number) { at(number).done = true; }
  void remove(int number) {
    at(number);
    tasks.erase(tasks.begin() + (number - 1));
  }
  void print(std::ostream& out) const {
    for (std::size_t i = 0; i < tasks.size(); i++) {
      out << i + 1 << ". [" << (tasks[i].done ? 'x' : ' ') << "] " << tasks[i].title << "\n";
    }
  }`;
const LIST_START = cpp`class TodoList {
 public:
  void add(const std::string& title) {

  }
  void finish(int number) {

  }
  void remove(int number) {

  }
  void print(std::ostream& out) const {

  }`;
const SAVE = cpp`
  void save(const std::string& file) const {
    std::ofstream out(file);
    if (!out) throw std::runtime_error("cannot write " + file);
    for (const Task& task : tasks) out << toLine(task) << "\n";
  }
  int load(const std::string& file) {
    std::vector<Task> fresh;
    int bad = 0;
    std::ifstream in(file);
    std::string line;
    while (std::getline(in, line)) {
      if (auto task = fromLine(line)) fresh.push_back(*task);
      else bad++;
    }
    std::swap(tasks, fresh);
    return bad;
  }`;
const SAVE_START = cpp`
  void save(const std::string& file) const {

  }
  int load(const std::string& file) {
    return 0;
  }`;
const LIST_TAIL = cpp`
 private:
  std::vector<Task> tasks;

  Task& at(int number) {
    if (number < 1 || number > static_cast<int>(tasks.size())) {
      throw std::out_of_range("no task " + std::to_string(number));
    }
    return tasks[number - 1];
  }
};`;
const list = (...parts: string[]) => [...parts, LIST_TAIL].join('\n');
const LIST_TAIL_START = cpp`
 private:
  std::vector<Task> tasks;
};`;
const M1 = cpp`std::cout << "[" << toLine(Task{"buy milk"}) << "][" << toLine(Task{"sleep", true}) << "]\n";
for (const std::string& line : {"x|run", " |a|b", "???", ""}) {
  auto task = fromLine(line);
  if (task) std::cout << task->title << " " << task->done << "\n";
  else std::cout << "broken\n";
}`;
const M2 = cpp`TodoList todo;
todo.add("buy milk");
todo.add("call Mona");
todo.add("sleep");
todo.finish(2);
todo.remove(1);
todo.print(std::cout);
try {
  todo.finish(9);
} catch (const std::exception& e) {
  std::cout << e.what();
}`;
const M3 = cpp`TodoList a;
a.add("water the plants");
a.add("read chapter 14");
a.finish(1);
a.save("todo.txt");

TodoList b;
int bad = b.load("todo.txt");
b.print(std::cout);
std::cout << bad << " broken lines";`;
const COMMANDS = cpp`void handle(TodoList& todo, const std::string& line) {
  std::istringstream in(line);
  std::string command;
  std::string rest;
  in >> command;
  std::getline(in >> std::ws, rest);

  if (command == "add") todo.add(rest);
  else if (command == "done") todo.finish(toNumber(rest));
  else if (command == "remove") todo.remove(toNumber(rest));
  else if (command == "list") todo.print(std::cout);
  else throw std::invalid_argument("unknown command: " + command);
}`;
const COMMANDS_START = cpp`void handle(TodoList& todo, const std::string& line) {

}`;
const M4 = cpp`const std::string file = "todo.txt";
TodoList todo;
todo.load(file);

std::string line;
while (std::getline(std::cin, line)) {
  try {
    handle(todo, line);
    todo.save(file);
  } catch (const std::exception& e) {
    std::cout << "! " << e.what() << "\n";
  }
}`;
const M4_START = cpp`const std::string file = "todo.txt";
TodoList todo;
todo.load(file);

std::string line;
while (std::getline(std::cin, line)) {
  handle(todo, line);
  todo.save(file);
}`;
const OLD = 'x|wake up\n |learn C++';
const app = (source: string) => files({ 'main.cpp': source, 'todo.txt': OLD });

export const todoProject: Lesson = {
  id: 'c13-project',
  title: t('Project: a list that remembers', 'مشروع: قايمة بتفتكر'),
  shortTitle: 'Project: to-do list that saves',
  goal: t('Build a to-do program that survives wrong input and is still there tomorrow.', 'اعمل برنامج to-do بيستحمل الإدخال الغلط، وتلاقيه بكرة زي ما هو.'),
  xp: 130,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('The plan', 'الخطة'),
      body: p(
        [
          'A program people really use must do two things that exercises never need: **remember** and **not die**.',
          '1. `toLine` / `fromLine`: a task as a line of text and back. Broken lines are normal → `optional`\n2. `TodoList`: add, finish, remove. Wrong numbers are misuse → exceptions\n3. `save` / `load`: with a file\n4. The command loop: reads, does it, catches every error and goes on',
          'The file looks like this, so that you can read it with your own eyes:',
          '`x|wake up`\n` |learn C++`',
        ],
        [
          'البرنامج اللي الناس بتستخدمه بجد لازم يعمل حاجتين التمارين عمرها ما بتحتاجهم: **يفتكر** و**مايموتش**.',
          '1. `toLine` / `fromLine`: الـ task كسطر نص والعكس. والسطور البايظة عادي ← `optional`\n2. `TodoList`: ضيف، خلّص، شيل. والأرقام الغلط سوء استخدام ← exceptions\n3. `save` / `load`: مع ملف\n4. loop الأوامر: بتقرا، وتنفذ، وتمسك أي غلطة وتكمّل',
          'والملف شكله كده، عشان تعرف تقراه بعينك:',
          '`x|wake up`\n` |learn C++`',
        ],
      ),
    },
    {
      id: 'text',
      kind: 'code',
      mode: 'build',
      title: t('1. A task as a line', '1. الـ task كسطر'),
      body: t('`toLine`: `x|` or ` |` (with a space) and then the title. `fromLine`: the way back, but `std::nullopt` if the line does not look like that or has no title.\n\nExpected: `[ |buy milk][x|sleep]`, `run 1`, `a|b 0`, `broken`, `broken`.', '`toLine`: ‏`x|` أو ` |` (بمسافة) وبعدها العنوان. و`fromLine`: السكة العكسية، بس `std::nullopt` لو السطر مش بالشكل ده أو من غير عنوان.\n\nالمتوقع: `[ |buy milk][x|sleep]` و`run 1` و`a|b 0` و`broken` و`broken`.'),
      start: program(join(TASK, TEXT_START), M1, ...H),
      solution: program(join(TASK, TEXT), M1, ...H),
      hints: [
        t('`(task.done ? "x|" : " |") + task.title`', '`(task.done ? "x|" : " |") + task.title`'),
        t('First the length: `line.size() < 3`. Only then `line[0]` and `line[1]`.', 'الأول الطول: `line.size() < 3`. وبعدها بس `line[0]` و`line[1]`.'),
        t('The title is `line.substr(2)`.', 'العنوان هو `line.substr(2)`.'),
      ],
      check: { cases: [{ output: '[ |buy milk][x|sleep]\nrun 1\na|b 0\nbroken\nbroken' }], calls: [{ code: 'std::cout << fromLine("x|").has_value() << fromLine("y|abc").has_value() << fromLine("x-abc").has_value() << fromLine(" |z")->title << toLine(*fromLine("x|q r"));', prints: '000zx|q r' }] },
      done: t('What `toLine` writes, `fromLine` understands. Always test such pairs together.', 'اللي `toLine` بتكتبه `fromLine` بتفهمه. ودايمًا اختبر الأزواج دي مع بعض.'),
    },
    {
      id: 'list',
      kind: 'code',
      mode: 'build',
      title: t('2. The list', '2. القايمة'),
      body: t('Numbers start at **1** for people. An empty title → `std::invalid_argument("a task needs a title")`. A wrong number → `std::out_of_range("no task 9")`, also for `remove`.\n\nExpected:\n`1. [x] call Mona`\n`2. [ ] sleep`\n`no task 9`', 'الأرقام للناس بتبدأ من **1**. عنوان فاضي ← `std::invalid_argument("a task needs a title")`. ورقم غلط ← `std::out_of_range("no task 9")`، ومع `remove` برضه.\n\nالمتوقع:\n`1. [x] call Mona`\n`2. [ ] sleep`\n`no task 9`'),
      start: program(join(TASK, TEXT, [LIST_START, LIST_TAIL_START].join('\n')), M2, ...H),
      solution: program(join(TASK, TEXT, list(LIST_HEAD)), M2, ...H),
      hints: [
        t('A private helper `Task& at(int number)` that checks and returns the task. Then `finish` is just `at(number).done = true;`', 'مساعد private اسمه `Task& at(int number)` بيتأكد ويرجّع الـ task. وساعتها `finish` تبقى `at(number).done = true;` بس.'),
        t('`throw std::out_of_range("no task " + std::to_string(number));`', '`throw std::out_of_range("no task " + std::to_string(number));`'),
        t('Remove: `tasks.erase(tasks.begin() + (number - 1));`', 'المسح: `tasks.erase(tasks.begin() + (number - 1));`'),
      ],
      check: { cases: [{ output: '1. [x] call Mona\n2. [ ] sleep\nno task 9' }], calls: [{ code: 'TodoList t; try { t.add(""); } catch (const std::invalid_argument& e) { std::cout << e.what() << ";"; } try { t.remove(1); } catch (const std::out_of_range& e) { std::cout << e.what() << ";"; } t.add("a"); try { t.finish(0); } catch (const std::out_of_range& e) { std::cout << e.what() << ";"; } std::ostringstream o; t.print(o); std::cout << o.str();', prints: 'a task needs a title;no task 1;no task 0;1. [ ] a' }] },
      done: t('One place that checks, three places that rely on it.', 'مكان واحد بيتأكد، وتلات أماكن معتمدين عليه.'),
    },
    {
      id: 'save',
      kind: 'code',
      mode: 'build',
      title: t('3. Save and load', '3. احفظ وحمّل'),
      body: t('`save(file)`: every task as a line; cannot be opened → `std::runtime_error`. `load(file)`: replaces the list and returns how many lines were broken. No file → an empty list, no error.\n\nExpected: both tasks and `0 broken lines`.', '`save(file)`: كل task في سطر، ولو الملف مش راضي يتفتح ← `std::runtime_error`. و`load(file)`: بتبدّل القايمة وترجّع كام سطر كان بايظ. ومفيش ملف ← قايمة فاضية من غير غلطة.\n\nالمتوقع: الاتنين tasks و`0 broken lines`.'),
      start: program(join(TASK, TEXT, list(LIST_HEAD, SAVE_START)), M3, ...H),
      solution: program(join(TASK, TEXT, list(LIST_HEAD, SAVE)), M3, ...H),
      hints: [
        t('`std::ofstream out(file); if (!out) throw …`', '`std::ofstream out(file); if (!out) throw …`'),
        t('In `load`: `if (auto task = fromLine(line)) fresh.push_back(*task); else bad++;`', 'في `load`: ‏`if (auto task = fromLine(line)) fresh.push_back(*task); else bad++;`'),
        t('Collect in a new vector and swap it in at the end.', 'اجمع في vector جديدة وبدّلها في الآخر.'),
      ],
      check: { cases: [{ output: '1. [x] water the plants\n2. [ ] read chapter 14\n0 broken lines' }], calls: [{ code: '{ std::ofstream f("m.txt"); f << "x|a\\nrubbish\\n |b c\\n\\n"; } TodoList t; t.add("old"); std::cout << t.load("m.txt") << "\\n"; t.print(std::cout); std::cout << t.load("none.txt"); t.print(std::cout); try { t.save("no/such/folder.txt"); } catch (const std::runtime_error&) { std::cout << "!"; }', prints: '2\n1. [x] a\n2. [ ] b c\n0!' }] },
      done: t('A broken line costs you one task, not the whole list.', 'السطر البايظ بيضيّع task واحدة، مش القايمة كلها.'),
    },
    {
      id: 'program',
      kind: 'code',
      mode: 'build',
      title: t('4. Never give up', '4. ماتستسلمش'),
      body: t('The commands are `add <title>`, `done <number>`, `remove <number>`, `list`. Write `handle`, and see to it in `main` that **no** error ends the program: print `! ` and the message, then go on. Unknown command → `unknown command: …`.\n\n`toNumber` is already finished. `todo.txt` from yesterday is there too.', 'الأوامر هي `add <title>` و`done <number>` و`remove <number>` و`list`. اكتب `handle`، وفي `main` خلي **ولا غلطة** توقف البرنامج: اطبع `! ` والرسالة وكمّل. أمر مش معروف ← `unknown command: …`.\n\n`toNumber` جاهزة. و`todo.txt` بتاع امبارح موجود كمان.'),
      start: app(program(join(TASK, TEXT, NUMBER, list(LIST_HEAD, SAVE), COMMANDS_START), M4_START, ...H)),
      solution: app(program(join(TASK, TEXT, NUMBER, list(LIST_HEAD, SAVE), COMMANDS), M4, ...H)),
      input: 'done 2\nadd celebrate\nlist\ndance\ndone two',
      hints: [
        t('A stream on the line: first `in >> command`, then `std::getline(in >> std::ws, rest)` for the remainder.', 'stream على السطر: الأول `in >> command`، وبعدها `std::getline(in >> std::ws, rest)` للباقي.'),
        t('Then an `if`/`else if` chain, with `throw std::invalid_argument("unknown command: " + command)` at the end.', 'وبعدها سلسلة `if`/`else if`، وفي آخرها `throw std::invalid_argument("unknown command: " + command)`.'),
        t('In `main` the `try` belongs **inside** the loop.', 'في `main` الـ `try` مكانها **جوه** الـ loop.'),
      ],
      check: {
        cases: [
          { input: 'done 2\nadd celebrate\nlist\ndance\ndone two', output: '1. [x] wake up\n2. [x] learn C++\n3. [ ] celebrate\n! unknown command: dance\n! not a number: two' },
          { input: 'remove 1\nremove 5\nadd\nlist', output: '! no task 5\n! a task needs a title\n1. [ ] learn C++' },
        ],
      },
      done: t('Look at `todo.txt` on the disk: tomorrow it goes on exactly there. This is a real program now.', 'بص على `todo.txt` على الـ disk: بكرة هتكمّل من هناك بالظبط. ده بقى برنامج حقيقي.'),
    },
    {
      id: 'think',
      kind: 'predict',
      title: t('Why save every time?', 'ليه بنحفظ كل مرة؟'),
      body: t('`main` saves after **every** command, not only at the end. When does it pay off? Watch what is on the disk when the crash comes.', '`main` بتحفظ بعد **كل** أمر، مش في الآخر بس. ده بيفرق امتى؟ شوف إيه اللي على الـ disk لما الوقعة تحصل.'),
      code: program(cpp`void work(bool eachTime) {
  std::string all;
  for (std::string word : {"a", "b", "c"}) {
    if (word == "c") throw 1;
    all += word;
    if (eachTime) std::ofstream("out.txt") << all;
  }
  std::ofstream("out.txt") << all;
}`, cpp`for (bool eachTime : {false, true}) {
  std::ofstream("out.txt") << "-";
  try {
    work(eachTime);
  } catch (int) {
  }
  std::ifstream in("out.txt");
  std::string text;
  in >> text;
  std::cout << text << " ";
}`, 'fstream', 'string'),
      options: [
        { screen: '- ab ', why: t('Without saving in between everything since the start is lost. With it only the last step is.', 'من غير حفظ في النص كل حاجة من الأول بتضيع. ومعاه آخر خطوة بس.') },
        { screen: 'ab ab ', why: t('The line behind the loop is never reached after a `throw`.', 'السطر اللي بعد الـ loop عمره ما بيتوصله بعد `throw`.') },
        { screen: 'abc abc ', why: t('At `c` it is over in both cases.', 'عند `c` بتخلص في الحالتين.') },
      ],
      answer: 0,
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 13 done', 'خلّصت فصل 13'),
      points: [
        t('Normal failure → `optional`. Misuse → exception.', 'فشل عادي ← `optional`. سوء استخدام ← exception.'),
        t('Catch in **one** place, where you can go on.', 'امسك في مكان **واحد**، اللي تقدر تكمّل منه.'),
        t('Write files so that you can read them again, broken lines included.', 'اكتب الملفات بشكل تعرف تقراه تاني، حتى مع سطور بايظة.'),
        t('Load into something new, then swap.', 'حمّل في حاجة جديدة، وبعدها بدّل.'),
      ],
      next: t('Chapter 14: one piece of code for all types.', 'فصل 14: كود واحد لكل الأنواع.'),
    },
  ],
};
