import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const CANVAS = cpp`class Canvas {
 public:
  Canvas(int w, int h) : rows(h, std::string(w, '.')) {}

  void dot(int x, int y, char c) {
    if (y < 0 || y >= static_cast<int>(rows.size())) return;
    if (x < 0 || x >= static_cast<int>(rows[y].size())) return;
    rows[y][x] = c;
  }
  void print() const {
    for (const std::string& row : rows) std::cout << row << "\n";
  }

 private:
  std::vector<std::string> rows;
};`;
const SHAPE = cpp`class Shape {
 public:
  Shape(int x, int y, char c) : x{x}, y{y}, look{c} {}
  virtual ~Shape() = default;

  virtual void draw(Canvas& canvas) const = 0;
  virtual int area() const = 0;

  void move(int dx, int dy) {
    x += dx;
    y += dy;
  }

 protected:
  int x;
  int y;
  char look;
};`;
const RECT = cpp`class Rect : public Shape {
 public:
  Rect(int x, int y, int w, int h, char c) : Shape{x, y, c}, width{w}, height{h} {}

  void draw(Canvas& canvas) const override {
    for (int j = 0; j < height; j++) {
      for (int i = 0; i < width; i++) canvas.dot(x + i, y + j, look);
    }
  }
  int area() const override { return width * height; }

 private:
  int width;
  int height;
};`;
const TRI = cpp`class Triangle : public Shape {
 public:
  Triangle(int x, int y, int size, char c) : Shape{x, y, c}, size{size} {}

  void draw(Canvas& canvas) const override {
    for (int j = 0; j < size; j++) {
      for (int i = 0; i <= j; i++) canvas.dot(x + i, y + j, look);
    }
  }
  int area() const override { return size * (size + 1) / 2; }

 private:
  int size;
};`;
const FRAME = cpp`class Frame : public Rect {
 public:
  Frame(int x, int y, int w, int h, char c) : Rect{x, y, w, h, c}, w{w}, h{h} {}

  void draw(Canvas& canvas) const override {
    for (int i = 0; i < w; i++) {
      canvas.dot(x + i, y, look);
      canvas.dot(x + i, y + h - 1, look);
    }
    for (int j = 0; j < h; j++) {
      canvas.dot(x, y + j, look);
      canvas.dot(x + w - 1, y + j, look);
    }
  }
  int area() const override {
    if (w <= 2 || h <= 2) return Rect::area();
    return Rect::area() - (w - 2) * (h - 2);
  }

 private:
  int w;
  int h;
};`;
const PICTURE = cpp`class Picture {
 public:
  void add(std::unique_ptr<Shape> s) {
    shapes.push_back(std::move(s));
  }
  void moveAll(int dx, int dy) {
    for (const auto& s : shapes) s->move(dx, dy);
  }
  void draw(Canvas& canvas) const {
    for (const auto& s : shapes) s->draw(canvas);
  }
  int area() const {
    int sum = 0;
    for (const auto& s : shapes) sum += s->area();
    return sum;
  }

 private:
  std::vector<std::unique_ptr<Shape>> shapes;
};`;
const M1 = cpp`Canvas c{6, 4};
Rect r{1, 1, 3, 2, '#'};
r.draw(c);
c.print();
std::cout << r.area() << "\n";`;
const M2 = cpp`Canvas c{9, 4};
Triangle t{0, 0, 3, '*'};
Frame f{4, 0, 5, 4, 'o'};
const Shape* all[2] = {&t, &f};
for (const Shape* s : all) s->draw(c);
c.print();
std::cout << t.area() << " " << f.area() << "\n";`;
const M3 = cpp`Picture house;
house.add(std::make_unique<Triangle>(0, 0, 3, '/'));
house.add(std::make_unique<Rect>(0, 3, 3, 2, '#'));
house.moveAll(2, 0);
Canvas c{7, 5};
house.draw(c);
c.print();
std::cout << house.area() << "\n";`;
const M4 = cpp`Picture picture;
Canvas canvas{12, 6};
std::string kind;
while (std::cin >> kind) {
  int x = 0;
  int y = 0;
  std::cin >> x >> y;
  if (kind == "rect" || kind == "frame") {
    int w = 0;
    int h = 0;
    char c = '#';
    std::cin >> w >> h >> c;
    if (kind == "rect") {
      picture.add(std::make_unique<Rect>(x, y, w, h, c));
    } else {
      picture.add(std::make_unique<Frame>(x, y, w, h, c));
    }
  } else if (kind == "triangle") {
    int size = 0;
    char c = '*';
    std::cin >> size >> c;
    picture.add(std::make_unique<Triangle>(x, y, size, c));
  }
}
picture.draw(canvas);
canvas.print();`;
const M4_START = cpp`Picture picture;
Canvas canvas{12, 6};
std::string kind;
while (std::cin >> kind) {
  int x = 0;
  int y = 0;
  std::cin >> x >> y;
  // rect x y w h c, frame x y w h c, triangle x y size c
}
picture.draw(canvas);
canvas.print();`;
const H = ['memory', 'string', 'utility', 'vector'];
const all = (...parts: string[]) => parts.join('\n\n');

export const shapesProject: Lesson = {
  id: 'c10-project',
  title: t('Project: shapes on a canvas', 'مشروع: أشكال على لوحة'),
  shortTitle: 'Project: shapes',
  goal: t('Draw pictures out of shapes that all know how to draw themselves.', 'ارسم صور من أشكال كل واحد فيهم بيعرف يرسم نفسه.'),
  xp: 130,
  project: true,
  steps: [
    {
      id: 'plan',
      kind: 'idea',
      title: t('A drawing program in the terminal', 'برنامج رسم في الـ terminal'),
      body: p(
        [
          'Every drawing program works like this inside, only with prettier pixels:',
          '- `Canvas`: a sheet of characters. `dot(x, y, c)` sets one, and ignores everything outside the sheet.\n- `Shape`: the abstract base. It has a place and a character, and it promises `draw` and `area`.\n- `Rect`, `Triangle`, `Frame`: the real shapes.\n- `Picture`: owns many shapes.',
          '`Canvas` and `Shape` are finished. Read them calmly before you start.',
        ],
        [
          'أي برنامج رسم شغال كده من جوه، بس بـ pixels أحلى:',
          '- `Canvas`: ورقة من الحروف. ‏`dot(x, y, c)` بتحط واحد، وبتتجاهل أي حاجة بره الورقة.\n- `Shape`: الـ abstract base. ليها مكان وحرف، وبتوعد بـ `draw` و`area`.\n- `Rect` و`Triangle` و`Frame`: الأشكال الحقيقية.\n- `Picture`: مالكة أشكال كتير.',
          '`Canvas` و`Shape` جاهزين. اقراهم بهدوء قبل ما تبدأ.',
        ],
      ),
      code: program(all(CANVAS, SHAPE), cpp`Canvas c{5, 2};
c.dot(1, 0, '#');
c.dot(99, 99, '!');
c.print();`, ...H),
      after: t('`std::string(w, \'.\')` is a text of `w` dots, and `rows(h, …)` puts `h` of them into the vector.', '`std::string(w, \'.\')` نص من `w` نقط، و`rows(h, …)` بتحط `h` منهم في الـ vector.'),
    },
    {
      id: 'rect',
      kind: 'code',
      mode: 'build',
      title: t('1. A filled rectangle', '1. مستطيل مليان'),
      body: t('Write `Rect(x, y, w, h, c)`. The position and the character go up to `Shape`. `draw` sets all the dots, `area` is the number of characters.\n\nExpected:\n\n```\n......\n.###..\n.###..\n......\n6\n```', 'اكتب `Rect(x, y, w, h, c)`. المكان والحرف بيطلعوا لـ `Shape`. ‏`draw` بتحط كل النقط، و`area` هي عدد الحروف.\n\nالمتوقع:\n\n```\n......\n.###..\n.###..\n......\n6\n```'),
      start: program(all(CANVAS, SHAPE, '// Write Rect here'), M1, ...H),
      solution: program(all(CANVAS, SHAPE, RECT), M1, ...H),
      hints: [
        t('`Rect(int x, int y, int w, int h, char c) : Shape{x, y, c}, width{w}, height{h} {}`', '`Rect(int x, int y, int w, int h, char c) : Shape{x, y, c}, width{w}, height{h} {}`'),
        t('Two loops in `draw`: `canvas.dot(x + i, y + j, look);`', 'اتنين loops في `draw`: ‏`canvas.dot(x + i, y + j, look);`'),
        t('Both functions are `const override`.', 'الدالتين `const override`.'),
      ],
      check: { cases: [{ output: '......\n.###..\n.###..\n......\n6' }], calls: [{ code: 'Canvas c{3, 2}; Rect r{2, -1, 5, 2, \'x\'}; const Shape& s = r; s.draw(c); r.move(-2, 2); r.draw(c); c.print(); std::cout << s.area();', prints: '..x\nxxx\n10' }] },
      done: t('Parts outside the sheet are simply not drawn. The canvas takes care of it, not the rectangle.', 'الحتت اللي بره الورقة مابتترسمش وخلاص. واللي واخد باله من ده الـ canvas مش المستطيل.'),
    },
    {
      id: 'more',
      kind: 'code',
      mode: 'build',
      title: t('2. A triangle and a frame', '2. مثلث وإطار'),
      body: t('`Triangle(x, y, size, c)`: line 0 has one character, line 1 has two, and so on.\n\n`Frame(x, y, w, h, c)`: only the border. It may derive from `Shape`, or from `Rect`. Its area is what it really covers.\n\nExpected areas: `6 14`.', '`Triangle(x, y, size, c)`: السطر 0 فيه حرف، والسطر 1 فيه حرفين، وهكذا.\n\n`Frame(x, y, w, h, c)`: الحدود بس. ممكن توّرثه من `Shape` أو من `Rect`. ومساحته هي اللي بيغطيه بجد.\n\nالمساحات المتوقعة: `6 14`.'),
      start: program(all(CANVAS, SHAPE, RECT, '// Write Triangle and Frame here'), M2, ...H),
      solution: program(all(CANVAS, SHAPE, RECT, TRI, FRAME), M2, ...H),
      hints: [
        t('Triangle: the inner loop runs `i <= j`.', 'المثلث: الـ loop الداخلية ماشية `i <= j`.'),
        t('Frame: one loop for the top and bottom line, one for the left and right side.', 'الإطار: loop للسطر اللي فوق واللي تحت، وloop للشمال واليمين.'),
        t('Area of the frame: `w * h` minus the hole `(w - 2) * (h - 2)`. A frame that is only 2 wide has no hole.', 'مساحة الإطار: `w * h` ناقص الفراغ `(w - 2) * (h - 2)`. والإطار اللي عرضه 2 بس معندوش فراغ.'),
      ],
      check: { cases: [{ output: '*...ooooo\n**..o...o\n***.o...o\n....ooooo\n6 14' }], calls: [{ code: 'Canvas c{4, 3}; Frame f{0, 0, 3, 3, \'a\'}; Triangle t{3, 0, 1, \'b\'}; f.draw(c); t.draw(c); c.print(); Frame thin{0, 0, 2, 5, \'x\'}; std::cout << f.area() << t.area() << thin.area();', prints: 'aaab\na.a.\naaa.\n8110' }] },
      done: t('`main` calls `s->draw(c)` on a `Shape*` and gets two completely different pictures.', '`main` بتنادي `s->draw(c)` على `Shape*` وبيطلعلها رسمتين مختلفتين خالص.'),
    },
    {
      id: 'picture',
      kind: 'code',
      mode: 'build',
      title: t('3. The picture owns the shapes', '3. الصورة مالكة الأشكال'),
      body: t('Write `Picture`:\n\n- `add(std::unique_ptr<Shape>)`\n- `moveAll(dx, dy)`\n- `draw(canvas)`, in the order they were added\n- `area()`, all added up\n\nExpected: a house, and `12`.', 'اكتب `Picture`:\n\n- `add(std::unique_ptr<Shape>)`\n- `moveAll(dx, dy)`\n- `draw(canvas)` بترتيب الإضافة\n- `area()` المجموع كله\n\nالمتوقع: بيت، و`12`.'),
      start: program(all(CANVAS, SHAPE, RECT, TRI, FRAME, '// Write Picture here'), M3, ...H),
      solution: program(all(CANVAS, SHAPE, RECT, TRI, FRAME, PICTURE), M3, ...H),
      hints: [
        t('A private `std::vector<std::unique_ptr<Shape>> shapes;`', 'عضو private: ‏`std::vector<std::unique_ptr<Shape>> shapes;`'),
        t('`shapes.push_back(std::move(s));`', '`shapes.push_back(std::move(s));`'),
        t('Loop with `const auto& s`, then `s->draw(canvas);`', 'لف بـ `const auto& s` وبعدها `s->draw(canvas);`'),
      ],
      check: { cases: [{ output: '../....\n..//...\n..///..\n..###..\n..###..\n12' }], calls: [{ code: 'Picture p; std::cout << p.area(); p.add(std::make_unique<Rect>(0, 0, 2, 1, \'a\')); p.add(std::make_unique<Rect>(1, 0, 2, 1, \'b\')); const Picture& q = p; Canvas c{4, 1}; q.draw(c); c.print(); std::cout << q.area();', prints: '0abb.\n4' }] },
      done: t('Later shapes cover earlier ones. Drawing programs call that "layers".', 'الأشكال اللي بعد بتغطي على اللي قبل. وده اللي برامج الرسم بتسمّيه "layers".'),
    },
    {
      id: 'think',
      kind: 'predict',
      title: t('A group inside a group', 'مجموعة جوه مجموعة'),
      body: t('What if a group of shapes **is a** shape itself? Here in a small version.', 'طب لو مجموعة الأشكال **هي نفسها** شكل؟ أهي نسخة صغيرة.'),
      code: program(cpp`struct Shape {
  virtual ~Shape() = default;
  virtual int area() const = 0;
};
struct Dot : Shape {
  int area() const override { return 1; }
};
struct Group : Shape {
  std::vector<std::unique_ptr<Shape>> parts;
  int area() const override {
    int sum = 0;
    for (const auto& s : parts) sum += s->area();
    return sum;
  }
};`, cpp`auto inner = std::make_unique<Group>();
inner->parts.push_back(std::make_unique<Dot>());
inner->parts.push_back(std::make_unique<Dot>());
Group outer;
outer.parts.push_back(std::move(inner));
outer.parts.push_back(std::make_unique<Dot>());
std::cout << outer.area();`, 'memory', 'utility', 'vector'),
      options: [
        { screen: '2', why: t('The inner group is one part, but it answers with the sum of its own parts.', 'المجموعة الداخلية حتة واحدة، بس بترد بمجموع حتتها.') },
        { screen: '3', why: t('`outer` asks its parts, one of them asks its own parts again. Folders inside folders and web pages work the same way. The pattern is called **composite**.', '`outer` بتسأل حتتها، وواحدة منهم بتسأل حتتها هي كمان. الـ folders اللي جوه بعض وصفحات الويب شغالة كده. والنمط ده اسمه **composite**.') },
        { label: t('It does not compile', 'مش هيـ compile'), why: t('A `Group` is a `Shape`, so it may be in the list.', 'الـ `Group` هي `Shape`، فينفع تبقى في القايمة.') },
      ],
      answer: 1,
    },
    {
      id: 'program',
      kind: 'code',
      mode: 'build',
      title: t('4. Draw from the keyboard', '4. ارسم من الكيبورد'),
      body: t('Read shapes until the input ends and add them to the picture:\n\n- `rect x y w h c`\n- `frame x y w h c`\n- `triangle x y size c`', 'اقرا أشكال لحد ما الـ input يخلص وضيفهم للصورة:\n\n- `rect x y w h c`\n- `frame x y w h c`\n- `triangle x y size c`'),
      start: program(all(CANVAS, SHAPE, RECT, TRI, FRAME, PICTURE), M4_START, ...H),
      solution: program(all(CANVAS, SHAPE, RECT, TRI, FRAME, PICTURE), M4, ...H),
      input: 'frame 0 0 12 6 +\ntriangle 2 1 4 *\nrect 8 2 2 2 #\n',
      hints: [
        t('`x` and `y` are read already. Next comes `if (kind == "rect" || kind == "frame")` with `w`, `h` and `c`.', '`x` و`y` اتقروا خلاص. بعدها `if (kind == "rect" || kind == "frame")` ومعاها `w` و`h` و`c`.'),
        t('`picture.add(std::make_unique<Frame>(x, y, w, h, c));`', '`picture.add(std::make_unique<Frame>(x, y, w, h, c));`'),
      ],
      check: {
        cases: [
          { input: 'frame 0 0 12 6 +\ntriangle 2 1 4 *\nrect 8 2 2 2 #\n', output: '++++++++++++\n+.*........+\n+.**....##.+\n+.***...##.+\n+.****.....+\n++++++++++++' },
          { input: 'rect 0 0 12 1 =\nrect 0 5 12 1 =\nframe 3 1 3 4 o\n', output: '============\n...ooo......\n...o.o......\n...o.o......\n...ooo......\n============' },
        ],
      },
      done: t('Only this one place knows which shapes exist. Everything else talks to `Shape`.', 'المكان ده بس هو اللي يعرف فيه أنهي أشكال. وكل حاجة تانية بتكلّم `Shape`.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 10 done', 'خلّصت فصل 10'),
      points: [
        t('One contract (`Shape`), many fulfilments.', 'عقد واحد (`Shape`) وكذا تنفيذ.'),
        t('New shapes do not touch old code.', 'الأشكال الجديدة مش بتلمس الكود القديم.'),
        t('`unique_ptr<Base>` in a vector owns them all.', '`unique_ptr<Base>` في vector مالكهم كلهم.'),
        t('Inherit for "is a", have a member for everything else.', 'ورّث لما تبقى "هو منها"، وخد عضو في كل حاجة تانية.'),
      ],
      next: t('Chapter 11: a whole toolbox of containers.', 'فصل 11: صندوق عدة كامل من الـ containers.'),
    },
  ],
};
