import type { Lesson } from '../types.ts';
import { cpp, p, program, t } from '../write.ts';

const DATA = cpp`const std::string DATA =
  "2026-03-02;Mona;card;120.50\n"
  "2026-03-05;Ali;cash;80\n"
  "2026-02-27;Mona;cash;19.50\n"
  "2026-03-05;Nour;card;200\n";`;
const SPLIT = cpp`std::vector<std::string_view> split(std::string_view text, char separator) {
  std::vector<std::string_view> parts;
  while (true) {
    std::size_t at = text.find(separator);
    parts.push_back(text.substr(0, at));
    if (at == std::string_view::npos) return parts;
    text.remove_prefix(at + 1);
  }
}`;
const DATE = cpp`struct Date {
  int year = 0, month = 0, day = 0;
  auto operator<=>(const Date&) const = default;
};`;
const SALE = cpp`enum class Pay { cash, card };

struct Sale {
  Date date;
  std::string customer;
  Pay pay = Pay::cash;
  double amount = 0;
};`;
const PARSE = cpp`Date parseDate(std::string_view text) {
  auto parts = split(text, '-');
  return {std::stoi(std::string(parts[0])), std::stoi(std::string(parts[1])), std::stoi(std::string(parts[2]))};
}

std::variant<Sale, std::string> parseSale(std::string_view line) {
  auto parts = split(line, ';');
  if (parts.size() != 4) return std::format("expected 4 parts, got {}", parts.size());
  if (parts[2] != "cash" && parts[2] != "card") return std::format("unknown payment '{}'", parts[2]);
  return Sale{
    .date = parseDate(parts[0]),
    .customer = std::string(parts[1]),
    .pay = parts[2] == "card" ? Pay::card : Pay::cash,
    .amount = std::stod(std::string(parts[3])),
  };
}`;
const LOAD = cpp`std::vector<Sale> load(std::string_view text) {
  std::vector<Sale> sales;
  for (std::string_view line : split(text, '\n')) {
    if (line.empty()) continue;
    if (auto result = parseSale(line); auto* sale = std::get_if<Sale>(&result)) {
      sales.push_back(*sale);
    } else {
      std::cout << std::format("skipped: {}\n", std::get<std::string>(result));
    }
  }
  return sales;
}`;
const REPORT = cpp`std::string report(std::vector<Sale> sales, Date from) {
  std::ranges::stable_sort(sales, {}, &Sale::date);
  std::string text;
  double total = 0;
  for (const Sale& s : sales | std::views::filter([&](const Sale& s) { return s.date >= from; })) {
    text += std::format("{:02}/{:02} {:<6}{:>8.2f}{}\n", s.date.day, s.date.month, s.customer, s.amount, s.pay == Pay::card ? " *" : "");
    total += s.amount;
  }
  return text + std::format("{:<12}{:>8.2f}\n", "Total", total);
}`;
const TOTALS = cpp`std::vector<std::pair<std::string, double>> best(const std::vector<Sale>& sales) {
  std::map<std::string, double> sums;
  for (const auto& [date, customer, pay, amount] : sales) sums[customer] += amount;
  std::vector<std::pair<std::string, double>> all;
  for (const auto& entry : sums) all.push_back(entry);
  std::ranges::stable_sort(all, std::greater{}, [](const auto& e) { return e.second; });
  return all;
}`;

export const modernizeProject: Lesson = {
  id: 'c15-project',
  title: t('Renovation', 'تجديد الشقة'),
  shortTitle: 'Project: old code made new',
  goal: t('Turn a sales report in the style of 1998 into modern C++, piece by piece.', 'حوّل تقرير مبيعات بأسلوب 1998 لـ ‎C++‎ حديثة، حتة حتة.'),
  xp: 130,
  project: true,
  steps: [
    {
      id: 'idea',
      kind: 'idea',
      title: t('The flat from grandpa\'s days', 'شقة من أيام جدو'),
      body: p(
        [
          'The shop has a program that turns lines like `2026-03-02;Mona;card;120.50` into a report. It works. But it was written in 1998: dates are texts, payments are numbers from 0 to 1, a mistake in the file goes unnoticed, and nobody dares touch it.',
          'You renovate it room by room. In every room one tool from this chapter:',
          '1. `string_view` cuts up the lines without copies\n2. `<=>` makes dates comparable\n3. `variant` returns a sale **or** the reason\n4. `if` with a variable\n5. ranges and `format` for the report\n6. bindings for the best customers',
        ],
        [
          'المحل عنده برنامج بيحوّل سطور زي `2026-03-02;Mona;card;120.50` لتقرير. شغال. بس مكتوب سنة 1998: التواريخ نصوص، والدفع أرقام 0 و1، والغلطة في الملف محدش بياخد باله منها، ومحدش بيتجرأ يلمسه.',
          'وإنت هتجدده أوضة أوضة. وفي كل أوضة أداة من الفصل ده:',
          '1. `string_view` بتقطّع السطور من غير نسخ\n2. `<=>` بتخلي التواريخ تتقارن\n3. `variant` بترجّع بيعة **أو** السبب\n4. ‏`if` فيها متغير\n5. ‏ranges و`format` للتقرير\n6. ‏bindings لأحسن الزباين',
        ],
      ),
    },
    {
      id: 'old',
      kind: 'watch',
      title: t('Before', 'قبل'),
      body: t('Run through it. Count how often you have to ask yourself "what was `f[2]` again?"', 'امشي فيه. وعد كام مرة سألت نفسك "هي `f[2]` كانت إيه؟"'),
      code: program(DATA, cpp`std::istringstream in(DATA);
std::string line;
double total = 0;
while (std::getline(in, line)) {
  std::vector<std::string> f;
  std::istringstream parts(line);
  std::string part;
  while (std::getline(parts, part, ';')) f.push_back(part);
  if (f[0] >= "2026-03-01") {
    std::cout << f[1] << " " << f[3];
    if (f[2] == "card") std::cout << " *";
    std::cout << "\n";
    total = total + std::stod(f[3]);
  }
}
std::cout << "Total " << total;`, 'sstream', 'string', 'vector'),
    },
    {
      id: 'date',
      kind: 'code',
      mode: 'build',
      title: t('Rooms 1 and 2: cutting and dates', 'أوضة 1 و2: التقطيع والتواريخ'),
      body: t('`split` is there already, from the lesson on views. Write `Date` (`year`, `month`, `day`, defaults `0`, all comparisons) and `parseDate(text)` for `2026-03-02`. For `std::stoi` you need a real `std::string`. Expected: `2 1 0`.', '`split` موجودة من درس الـ views. اكتب `Date` (‏`year` و`month` و`day`، والـ default ‏`0`، وكل المقارنات) و`parseDate(text)` لـ `2026-03-02`. و`std::stoi` محتاجة `std::string` بجد. المتوقع: `2 1 0`.'),
      start: program(SPLIT, cpp`Date d = parseDate("2026-03-02");
std::cout << d.day << " " << (d < parseDate("2026-11-01")) << " " << (d == Date{});`, 'compare', 'string', 'string_view', 'vector'),
      solution: program(cpp`${SPLIT}

${DATE}

Date parseDate(std::string_view text) {
  auto parts = split(text, '-');
  return {std::stoi(std::string(parts[0])), std::stoi(std::string(parts[1])), std::stoi(std::string(parts[2]))};
}`, cpp`Date d = parseDate("2026-03-02");
std::cout << d.day << " " << (d < parseDate("2026-11-01")) << " " << (d == Date{});`, 'compare', 'string', 'string_view', 'vector'),
      hints: [t('Year first, then month, then day: then `= default` already is the right order.', 'السنة الأول وبعدها الشهر وبعدها اليوم: كده `= default` هي الترتيب الصح.'), t('`std::stoi(std::string(parts[0]))`', '`std::stoi(std::string(parts[0]))`')],
      check: { cases: [{ output: '2 1 0' }], calls: [{ code: 'std::cout << (parseDate("2025-12-31") < parseDate("2026-01-01")) << (parseDate("2026-9-5") > parseDate("2026-08-30")) << parseDate("1999-07-04").year;', prints: '111999' }] },
      done: t('`2026-10-01` against `2026-9-5`: as texts the comparison is wrong, because `1` comes before `9`. As a `Date` it always fits.', '`2026-10-01` مع `2026-9-5`: كنصوص المقارنة هتطلع غلط، لأن `1` قبل `9`. كـ `Date` دايمًا صح.'),
    },
    {
      id: 'parse',
      kind: 'code',
      mode: 'build',
      from: 'date',
      title: t('Room 3: a sale or the reason', 'أوضة 3: بيعة أو السبب'),
      body: t('Write `enum class Pay { cash, card }`, `struct Sale` (`date`, `customer`, `pay`, `amount`) and `parseSale(line)`: a `std::variant<Sale, std::string>`. Reasons: `expected 4 parts, got 2` and `unknown payment \'gold\'`. Expected: `Mona 120.5 | expected 4 parts, got 2 | unknown payment \'gold\'`.', 'اكتب `enum class Pay { cash, card }` و`struct Sale` (‏`date` و`customer` و`pay` و`amount`) و`parseSale(line)`: ‏`std::variant<Sale, std::string>`. الأسباب: `expected 4 parts, got 2` و`unknown payment \'gold\'`. المتوقع: `Mona 120.5 | expected 4 parts, got 2 | unknown payment \'gold\'`.'),
      start: program(cpp`${SPLIT}

${DATE}

Date parseDate(std::string_view text) {
  auto parts = split(text, '-');
  return {std::stoi(std::string(parts[0])), std::stoi(std::string(parts[1])), std::stoi(std::string(parts[2]))};
}`, cpp`auto a = parseSale("2026-03-02;Mona;card;120.50");
std::cout << std::get<Sale>(a).customer << " " << std::get<Sale>(a).amount;
for (std::string_view bad : {"oops;x", "2026-03-02;Ali;gold;5"}) {
  std::cout << " | " << std::get<std::string>(parseSale(bad));
}`, 'compare', 'format', 'string', 'string_view', 'variant', 'vector'),
      solution: program(cpp`${SPLIT}

${DATE}

${SALE}

${PARSE}`, cpp`auto a = parseSale("2026-03-02;Mona;card;120.50");
std::cout << std::get<Sale>(a).customer << " " << std::get<Sale>(a).amount;
for (std::string_view bad : {"oops;x", "2026-03-02;Ali;gold;5"}) {
  std::cout << " | " << std::get<std::string>(parseSale(bad));
}`, 'compare', 'format', 'string', 'string_view', 'variant', 'vector'),
      hints: [t('`if (parts.size() != 4) return std::format("expected 4 parts, got {}", parts.size());`', '`if (parts.size() != 4) return std::format("expected 4 parts, got {}", parts.size());`'), t('At the end `return Sale{.date = parseDate(parts[0]), .customer = std::string(parts[1]), …};`', 'وفي الآخر `return Sale{.date = parseDate(parts[0]), .customer = std::string(parts[1]), …};`')],
      check: { cases: [{ output: "Mona 120.5 | expected 4 parts, got 2 | unknown payment 'gold'" }], calls: [{ code: 'auto r = parseSale("2026-01-09;Zain;cash;7"); auto& s = std::get<Sale>(r); std::cout << s.date.day << (s.pay == Pay::cash) << s.customer << s.amount << parseSale("").index() << parseSale("a;b;c;d;e").index();', prints: '91Zain711' }] },
      done: t('The old version would have crashed on a bad line. Yours says what is wrong with it.', 'النسخة القديمة كانت هتقع مع سطر بايظ. بتاعتك بتقول إيه اللي غلط فيه.'),
    },
    {
      id: 'load',
      kind: 'code',
      mode: 'build',
      from: 'parse',
      title: t('Room 4: load everything', 'أوضة 4: حمّل كله'),
      body: t('Write `load(text)`: returns all good sales; empty lines are ignored, for bad ones it prints `skipped: ` and the reason. Use `if` with a variable. Expected:\n\n`skipped: expected 4 parts, got 1`\n\n`4 sales`', 'اكتب `load(text)`: بترجّع كل البيعات السليمة؛ السطور الفاضية بتتساب، والبايظة بتطبع `skipped: ` والسبب. واستخدم `if` فيها متغير. المتوقع:\n\n`skipped: expected 4 parts, got 1`\n\n`4 sales`'),
      start: program(cpp`${DATA}

${SPLIT}

${DATE}

${SALE}

${PARSE}`, cpp`std::vector<Sale> sales = load(DATA + "broken line\n");
std::cout << std::format("{} sales", sales.size());`, 'compare', 'format', 'string', 'string_view', 'variant', 'vector'),
      solution: program(cpp`${DATA}

${SPLIT}

${DATE}

${SALE}

${PARSE}

${LOAD}`, cpp`std::vector<Sale> sales = load(DATA + "broken line\n");
std::cout << std::format("{} sales", sales.size());`, 'compare', 'format', 'string', 'string_view', 'variant', 'vector'),
      hints: [t('`for (std::string_view line : split(text, \'\\n\'))`, and skip `line.empty()`.', '`for (std::string_view line : split(text, \'\\n\'))`، وفوّت `line.empty()`.'), t('`if (auto result = parseSale(line); auto* sale = std::get_if<Sale>(&result))`, and in the `else` you print the reason.', '`if (auto result = parseSale(line); auto* sale = std::get_if<Sale>(&result))`، وفي الـ `else` اطبع السبب.')],
      check: { cases: [{ output: 'skipped: expected 4 parts, got 1\n4 sales' }], calls: [{ code: 'std::cout << load("").size() << load("\\n\\n2026-01-01;A;cash;1\\n\\n").size() << load("x;y").size();', prints: '01skipped: expected 4 parts, got 2\n0' }] },
      done: t('`auto result = parse…; if it is a sale … else …`, all in one `if`.', '`اعمل النتيجة؛ لو بيعة … غير كده …`، كله في `if` واحدة.'),
    },
    {
      id: 'report',
      kind: 'code',
      mode: 'build',
      from: 'load',
      title: t('Room 5: the report', 'أوضة 5: التقرير'),
      body: t('Write `report(sales, from)`: sorted by date (`std::ranges::stable_sort` with a projection), only from that date on. Every line: day and month with two digits, the name left in 6, the amount right in 8 with 2 decimals, ` *` for card. At the end `Total` left in 12 and the sum. Expected:\n\n`02/03 Mona    120.50 *`\n\n`05/03 Ali      80.00`\n\n`05/03 Nour    200.00 *`\n\n`Total         400.50`', 'اكتب `report(sales, from)`: مترتبة بالتاريخ (‏`std::ranges::stable_sort` مع projection)، ومن التاريخ ده وطالع بس. كل سطر: اليوم والشهر برقمين، والاسم على الشمال في 6، والمبلغ على اليمين في 8 بكسرين، و` *` للـ card. وفي الآخر `Total` على الشمال في 12 والمجموع. المتوقع:\n\n`02/03 Mona    120.50 *`\n\n`05/03 Ali      80.00`\n\n`05/03 Nour    200.00 *`\n\n`Total         400.50`'),
      start: program(cpp`${DATA}

${SPLIT}

${DATE}

${SALE}

${PARSE}

${LOAD}`, 'std::cout << report(load(DATA), {.year = 2026, .month = 3});', 'algorithm', 'compare', 'format', 'ranges', 'string', 'string_view', 'variant', 'vector'),
      solution: program(cpp`${DATA}

${SPLIT}

${DATE}

${SALE}

${PARSE}

${LOAD}

${REPORT}`, 'std::cout << report(load(DATA), {.year = 2026, .month = 3});', 'algorithm', 'compare', 'format', 'ranges', 'string', 'string_view', 'variant', 'vector'),
      hints: [t('`std::ranges::stable_sort(sales, {}, &Sale::date);`, and take `sales` by value, so that you sort your own copy.', '`std::ranges::stable_sort(sales, {}, &Sale::date);`، وخد `sales` ‏by value عشان ترتب نسختك إنت.'), t('`std::format("{:02}/{:02} {:<6}{:>8.2f}{}\\n", …, s.pay == Pay::card ? " *" : "")`', '`std::format("{:02}/{:02} {:<6}{:>8.2f}{}\\n", …, s.pay == Pay::card ? " *" : "")`')],
      check: { cases: [{ output: '02/03 Mona    120.50 *\n05/03 Ali      80.00\n05/03 Nour    200.00 *\nTotal         400.50\n' }], calls: [{ code: 'std::cout << report({}, {}); std::cout << report({Sale{.date = {2020, 1, 2}, .customer = "B", .amount = 1}, Sale{.date = {2019, 12, 31}, .customer = "A", .amount = 2}}, {});', prints: 'Total           0.00\n31/12 A         2.00\n02/01 B         1.00\nTotal           3.00\n' }] },
      done: t('Sort, filter, format. Every line says **what** it does.', 'رتّب وفلتر ونسّق. وكل سطر بيقول **بيعمل إيه**.'),
    },
    {
      id: 'best',
      kind: 'code',
      mode: 'build',
      from: 'report',
      title: t('Room 6: the best customers', 'أوضة 6: أحسن الزباين'),
      body: t('Write `best(sales)`: a `std::vector<std::pair<std::string, double>>` with every customer and their sum, highest first. Use a `std::map` and bindings. Expected:\n\n`1. Nour 200.00`\n\n`2. Mona 140.00`\n\n`3. Ali 80.00`', 'اكتب `best(sales)`: ‏`std::vector<std::pair<std::string, double>>` فيها كل زبون ومجموعه، والأعلى الأول. واستخدم `std::map` و bindings. المتوقع:\n\n`1. Nour 200.00`\n\n`2. Mona 140.00`\n\n`3. Ali 80.00`'),
      start: program(cpp`${DATA}

${SPLIT}

${DATE}

${SALE}

${PARSE}

${LOAD}

${REPORT}`, cpp`for (int place = 1; const auto& [name, sum] : best(load(DATA))) {
  std::cout << std::format("{}. {} {:.2f}\n", place, name, sum);
  place++;
}`, 'algorithm', 'compare', 'format', 'functional', 'map', 'ranges', 'string', 'string_view', 'utility', 'variant', 'vector'),
      solution: program(cpp`${DATA}

${SPLIT}

${DATE}

${SALE}

${PARSE}

${LOAD}

${REPORT}

${TOTALS}`, cpp`for (int place = 1; const auto& [name, sum] : best(load(DATA))) {
  std::cout << std::format("{}. {} {:.2f}\n", place, name, sum);
  place++;
}`, 'algorithm', 'compare', 'format', 'functional', 'map', 'ranges', 'string', 'string_view', 'utility', 'variant', 'vector'),
      hints: [t('`for (const auto& [date, customer, pay, amount] : sales) sums[customer] += amount;`', '`for (const auto& [date, customer, pay, amount] : sales) sums[customer] += amount;`'), t('Copy the map into a vector, then `std::ranges::stable_sort(all, std::greater{}, …)` by the second part.', 'انقل الـ map في vector، وبعدها `std::ranges::stable_sort(all, std::greater{}, …)` على الجزء التاني.')],
      check: { cases: [{ output: '1. Nour 200.00\n2. Mona 140.00\n3. Ali 80.00\n' }], calls: [{ code: 'std::cout << best({}).size(); for (auto& [n, s] : best({Sale{.customer = "x", .amount = 1}, Sale{.customer = "y", .amount = 5}, Sale{.customer = "x", .amount = 9}})) std::cout << n << s;', prints: '0x10y5' }] },
      done: t('The renovation is finished. Same data, but now everybody dares to touch the program.', 'التجديد خلص. نفس الداتا، بس دلوقتي أي حد يتجرأ يلمس البرنامج.'),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('Chapter 15 done!', 'خلصت فصل 15!'),
      points: [
        t('Names instead of numbers: bindings, `.name = …`, `enum class`.', 'أسامي بدل أرقام: bindings و`.name = …` و`enum class`.'),
        t('Look instead of copying: `string_view`, `span`, views.', 'بص بدل ما تنسخ: `string_view` و`span` والـ views.'),
        t('Types instead of comments: `variant`, `chrono`.', 'أنواع بدل تعليقات: `variant` و`chrono`.'),
        t('Say what, not how: ranges, `format`, `<=>`.', 'قول إيه مش إزاي: ranges و`format` و`<=>`.'),
      ],
      next: t('The last chapter: many things at the same time, and really fast.', 'آخر فصل: حاجات كتير في نفس الوقت، وبسرعة بجد.'),
    },
  ],
};
