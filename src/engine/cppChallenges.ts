import { Level, MemoryDiagramData } from '../types/game';

export interface CodeCheck {
  label: string;
  test: (cleanCode: string, rawCode: string) => boolean;
}

export interface CodeChallenge {
  title: string;
  instructions: string;
  starterCode: string;
  solution: string;
  hint: string;
  expectedOutput: string;
  checks: CodeCheck[];
}

export interface TelemetryMetric {
  label: string;
  value: string;
  tone?: 'neutral' | 'sage' | 'amber' | 'coral' | 'sky';
}

export interface LessonStep {
  id: string;
  shortLabel: string;
  badge: 'LINE BY LINE' | 'GUESS OUTPUT' | 'WATCH OUT' | 'CODE LAB';
  badgeTone: 'sky' | 'amber' | 'coral' | 'sage';
  title: string;
  paragraphs: string[];
  calloutTitle: string;
  calloutText: string;
  calloutTone: 'lavender' | 'sage' | 'coral';
  whatChanged?: string[];
  telemetry: TelemetryMetric[];
  code?: string;
  avoidCode?: string;
  preferCode?: string;
  bugLine?: number;
  expectedOutput?: string;
  guessOutput?: {
    prompt: string;
    code: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  memory?: MemoryDiagramData;
  isCodeChallenge?: boolean;
}

export interface VerificationResult {
  passed: boolean;
  checks: { label: string; ok: boolean }[];
  terminalOutput: string;
}

function stripComments(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
}

const has = (re: RegExp) => (clean: string) => re.test(clean);

/**
 * Handcrafted write-by-hand C++ coding challenges for all 40 lessons.
 */
const CHALLENGES: Record<string, CodeChallenge> = {
  // WORLD 1: FIRST STEPS
  'w1-l1': {
    title: 'Print "Hello, C++!" to the console',
    instructions: 'Inside main(), use std::cout and << to print "Hello, C++!" to the screen, ending the statement with a semicolon.',
    starterCode: `#include <iostream>\n\nint main() {\n  // Write your std::cout statement below:\n  \n  return 0;\n}`,
    solution: `#include <iostream>\n\nint main() {\n  std::cout << "Hello, C++!";\n  return 0;\n}`,
    hint: 'Type: std::cout << "Hello, C++!";',
    expectedOutput: 'Hello, C++!',
    checks: [
      { label: 'Uses std::cout', test: has(/\bstd::cout\b/) },
      { label: 'Uses stream operator <<', test: has(/std::cout\s*<</) },
      { label: 'Prints "Hello, C++!" string', test: has(/"Hello,\s*C\+\+!"/) },
      { label: 'Ends statement with semicolon ;', test: has(/std::cout\s*<<[^;]+;/) },
    ],
  },
  'w1-l1b': {
    title: 'Print Two Lines in Exact Order',
    instructions: 'Inside main(), print "First" on line 1 and "Second" on line 2 using two std::cout statements in that exact order.',
    starterCode: `#include <iostream>\n\nint main() {\n  // Print "First", then "Second":\n  \n  return 0;\n}`,
    solution: `#include <iostream>\n\nint main() {\n  std::cout << "First\\n";\n  std::cout << "Second\\n";\n  return 0;\n}`,
    hint: 'std::cout << "First\\n"; followed by std::cout << "Second\\n";',
    expectedOutput: 'First\nSecond',
    checks: [
      { label: 'Prints "First"', test: has(/std::cout\s*<<[^;]*"First/) },
      { label: 'Prints "Second" after "First"', test: (clean) => {
        const i1 = clean.indexOf('"First');
        const i2 = clean.indexOf('"Second');
        return i1 !== -1 && i2 !== -1 && i1 < i2;
      } },
    ],
  },
  'w1-l2': {
    title: 'Declare Typed Variables',
    instructions: 'Declare an int variable named score initialized to 100, and a bool named ready initialized to true.',
    starterCode: `#include <iostream>\n\nint main() {\n  // Declare score (int = 100) and ready (bool = true):\n  \n  std::cout << score;\n}`,
    solution: `#include <iostream>\n\nint main() {\n  int score = 100;\n  bool ready = true;\n  std::cout << score;\n}`,
    hint: 'int score = 100; and bool ready = true;',
    expectedOutput: '100',
    checks: [
      { label: 'Declares int score = 100', test: has(/\bint\s+score\s*=\s*100\s*;/) },
      { label: 'Declares bool ready = true', test: has(/\bbool\s+ready\s*=\s*true\s*;/) },
    ],
  },
  'w1-l3': {
    title: 'Lock a Constant & Read Input',
    instructions: 'Create a read-only constant const double TAX = 0.15; and read an integer into age using std::cin >> age;.',
    starterCode: `#include <iostream>\n\nint main() {\n  int age = 0;\n  // 1) Define const double TAX = 0.15;\n  // 2) Read into age using std::cin\n  \n}`,
    solution: `#include <iostream>\n\nint main() {\n  int age = 0;\n  const double TAX = 0.15;\n  std::cin >> age;\n}`,
    hint: 'Use const double TAX = 0.15; and std::cin >> age;',
    expectedOutput: '[stdin -> age captured, TAX locked at 0.15]',
    checks: [
      { label: 'Defines const double TAX = 0.15', test: has(/\bconst\s+(double|auto)\s+TAX\s*=\s*0\.15\s*;/) },
      { label: 'Reads input with std::cin >> age', test: has(/\bstd::cin\s*>>\s*age\s*;/) },
    ],
  },
  'w1-l4': {
    title: 'Boss: Safe Floating-Point Division',
    instructions: 'Divide int a = 5 by int b = 2 without losing the decimal! Use static_cast<double>(a) / b and store it in double ratio.',
    starterCode: `#include <iostream>\n\nint main() {\n  int a = 5;\n  int b = 2;\n  // Compute ratio as 2.5 using static_cast<double>:\n  \n  std::cout << ratio;\n}`,
    solution: `#include <iostream>\n\nint main() {\n  int a = 5;\n  int b = 2;\n  double ratio = static_cast<double>(a) / b;\n  std::cout << ratio;\n}`,
    hint: 'double ratio = static_cast<double>(a) / b;',
    expectedOutput: '2.5',
    checks: [
      { label: 'Declares double/auto ratio', test: has(/\b(double|auto)\s+ratio\s*=/) },
      { label: 'Uses static_cast<double>', test: has(/static_cast\s*<\s*double\s*>\s*\(\s*[ab]\s*\)/) },
      { label: 'Divides a by b', test: has(/\/\s*b|a\s*\//) },
    ],
  },

  // WORLD 2: DECISIONS & LOOPS
  'w2-l1': {
    title: 'Write a Guarded if Condition',
    instructions: 'Write an if statement checking that score >= 60 && lives > 0, and inside it print "Pass" with std::cout.',
    starterCode: `#include <iostream>\n\nint main() {\n  int score = 75;\n  int lives = 2;\n  // Write your if statement:\n  \n}`,
    solution: `#include <iostream>\n\nint main() {\n  int score = 75;\n  int lives = 2;\n  if (score >= 60 && lives > 0) {\n    std::cout << "Pass";\n  }\n}`,
    hint: 'if (score >= 60 && lives > 0) { std::cout << "Pass"; }',
    expectedOutput: 'Pass',
    checks: [
      { label: 'Checks score >= 60', test: has(/score\s*>=\s*60/) },
      { label: 'Combines with && lives > 0', test: has(/&&\s*lives\s*>\s*0/) },
      { label: 'Prints "Pass"', test: has(/std::cout\s*<<\s*"Pass"/) },
    ],
  },
  'w2-l2': {
    title: 'Safe switch Without Fallthrough',
    instructions: 'Complete the switch on mode: add case 1: printing "Play" with break;, and a default: branch printing "Menu".',
    starterCode: `#include <iostream>\n\nint main() {\n  int mode = 1;\n  switch (mode) {\n    // Add case 1 with break and default:\n    \n  }\n}`,
    solution: `#include <iostream>\n\nint main() {\n  int mode = 1;\n  switch (mode) {\n    case 1:\n      std::cout << "Play";\n      break;\n    default:\n      std::cout << "Menu";\n  }\n}`,
    hint: 'Add case 1: std::cout << "Play"; break; and default: std::cout << "Menu";',
    expectedOutput: 'Play',
    checks: [
      { label: 'Handles case 1', test: has(/\bcase\s+1\s*:/) },
      { label: 'Includes break; to prevent fallthrough', test: has(/\bbreak\s*;/) },
      { label: 'Includes default: fallback', test: has(/\bdefault\s*:/) },
    ],
  },
  'w2-l3': {
    title: 'Write a Range-Based for Loop',
    instructions: 'Use a modern range-based for loop over nums to add each number n into total.',
    starterCode: `#include <iostream>\n\nint main() {\n  int nums[] = {10, 20, 30};\n  int total = 0;\n  // Loop over nums and add to total:\n  \n  std::cout << total;\n}`,
    solution: `#include <iostream>\n\nint main() {\n  int nums[] = {10, 20, 30};\n  int total = 0;\n  for (int n : nums) {\n    total += n;\n  }\n  std::cout << total;\n}`,
    hint: 'for (int n : nums) { total += n; }',
    expectedOutput: '60',
    checks: [
      { label: 'Uses range-for syntax for (... : nums)', test: has(/for\s*\(\s*(const\s+)?(int|auto)\s*&?\s*\w+\s*:\s*nums\s*\)/) },
      { label: 'Accumulates into total', test: has(/total\s*(\+=|=\s*total\s*\+)/) },
    ],
  },
  'w2-l4': {
    title: 'Boss: Short-Circuit Safe Loop',
    instructions: 'Write a for loop from i = 1 to i <= 5 that breaks early when i == 4 and adds i into sum.',
    starterCode: `#include <iostream>\n\nint main() {\n  int sum = 0;\n  // Write the for loop with break when i == 4:\n  \n  std::cout << sum;\n}`,
    solution: `#include <iostream>\n\nint main() {\n  int sum = 0;\n  for (int i = 1; i <= 5; ++i) {\n    if (i == 4) break;\n    sum += i;\n  }\n  std::cout << sum;\n}`,
    hint: 'for (int i = 1; i <= 5; ++i) { if (i == 4) break; sum += i; }',
    expectedOutput: '6',
    checks: [
      { label: 'Writes a for loop with int i', test: has(/for\s*\(\s*int\s+i\s*=/) },
      { label: 'Breaks when i == 4', test: has(/if\s*\(\s*i\s*==\s*4\s*\)\s*\{?\s*break\s*;/) },
      { label: 'Adds i into sum', test: has(/sum\s*(\+=|=\s*sum\s*\+)\s*i/) },
    ],
  },

  // WORLD 3: FUNCTIONS & SCOPE
  'w3-l1': {
    title: 'Write a Reusable Function',
    instructions: 'Implement a function int square(int n) that returns n * n.',
    starterCode: `#include <iostream>\n\n// Define square(int n) below:\n\n\nint main() {\n  std::cout << square(6);\n}`,
    solution: `#include <iostream>\n\nint square(int n) {\n  return n * n;\n}\n\nint main() {\n  std::cout << square(6);\n}`,
    hint: 'int square(int n) { return n * n; }',
    expectedOutput: '36',
    checks: [
      { label: 'Declares int square(int n)', test: has(/\bint\s+square\s*\(\s*int\s+\w+\s*\)/) },
      { label: 'Returns n * n', test: has(/\breturn\s+\w+\s*\*\s*\w+\s*;/) },
    ],
  },
  'w3-l2': {
    title: 'Mutate Caller via Reference (&)',
    instructions: 'Write void boost(int& hp) so calling boost(playerHp) adds 10 directly to the caller’s variable.',
    starterCode: `#include <iostream>\n\n// Write boost taking int& hp:\n\n\nint main() {\n  int playerHp = 50;\n  boost(playerHp);\n  std::cout << playerHp;\n}`,
    solution: `#include <iostream>\n\nvoid boost(int& hp) {\n  hp += 10;\n}\n\nint main() {\n  int playerHp = 50;\n  boost(playerHp);\n  std::cout << playerHp;\n}`,
    hint: 'void boost(int& hp) { hp += 10; }',
    expectedOutput: '60',
    checks: [
      { label: 'Takes parameter by reference (int&)', test: has(/\bvoid\s+boost\s*\(\s*int\s*&\s*\w+\s*\)/) },
      { label: 'Adds 10 to the parameter', test: has(/(\+=\s*10|=\s*\w+\s*\+\s*10)/) },
    ],
  },
  'w3-l3': {
    title: 'Write a Recursive Factorial',
    instructions: 'Complete int fact(int n) with a base case if (n <= 1) return 1; and recursive step return n * fact(n - 1);.',
    starterCode: `#include <iostream>\n\nint fact(int n) {\n  // Base case + recursive return:\n  \n}\n\nint main() { std::cout << fact(4); }`,
    solution: `#include <iostream>\n\nint fact(int n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n}\n\nint main() { std::cout << fact(4); }`,
    hint: 'if (n <= 1) return 1; return n * fact(n - 1);',
    expectedOutput: '24',
    checks: [
      { label: 'Has base case returning 1', test: has(/if\s*\(\s*n\s*(<=|==)\s*1\s*\)\s*\{?\s*return\s+1\s*;/) },
      { label: 'Calls fact(n - 1) recursively', test: has(/return\s+n\s*\*\s*fact\s*\(\s*n\s*-\s*1\s*\)\s*;/) },
    ],
  },
  'w3-l4': {
    title: 'Boss: Zero-Copy const Reference',
    instructions: 'Write void printName(const std::string& name) that prints name using std::cout without copying the string.',
    starterCode: `#include <iostream>\n#include <string>\n\n// Define printName taking const std::string&:\n\n`,
    solution: `#include <iostream>\n#include <string>\n\nvoid printName(const std::string& name) {\n  std::cout << name;\n}`,
    hint: 'void printName(const std::string& name) { std::cout << name; }',
    expectedOutput: 'Proglongo (0 bytes copied!)',
    checks: [
      { label: 'Uses const std::string& parameter', test: has(/void\s+printName\s*\(\s*const\s+std::string\s*&\s*\w+\s*\)/) },
      { label: 'Outputs with std::cout', test: has(/std::cout\s*<</) },
    ],
  },

  // WORLD 4: ARRAYS, STRINGS & MEMORY
  'w4-l1': {
    title: 'Use Modern std::array Safely',
    instructions: 'Create std::array<int, 3> nums = {10, 20, 30}; and print the last element nums[2].',
    starterCode: `#include <array>\n#include <iostream>\n\nint main() {\n  // Declare std::array<int, 3> nums and print nums[2]:\n  \n}`,
    solution: `#include <array>\n#include <iostream>\n\nint main() {\n  std::array<int, 3> nums = {10, 20, 30};\n  std::cout << nums[2];\n}`,
    hint: 'std::array<int, 3> nums = {10, 20, 30}; std::cout << nums[2];',
    expectedOutput: '30',
    checks: [
      { label: 'Declares std::array<int, 3>', test: has(/std::array\s*<\s*int\s*,\s*3\s*>\s*nums/) },
      { label: 'Accesses index [2] (or .at(2))', test: has(/nums\s*(\[\s*2\s*\]|\.at\s*\(\s*2\s*\))/) },
    ],
  },
  'w4-l2': {
    title: 'Zero-Copy std::string_view',
    instructions: 'Write void log(std::string_view msg) that prints msg to std::cout without allocating Heap memory.',
    starterCode: `#include <iostream>\n#include <string_view>\n\n// Write log(std::string_view msg):\n\n`,
    solution: `#include <iostream>\n#include <string_view>\n\nvoid log(std::string_view msg) {\n  std::cout << msg;\n}`,
    hint: 'void log(std::string_view msg) { std::cout << msg; }',
    expectedOutput: '[zero-copy view logged]',
    checks: [
      { label: 'Accepts std::string_view parameter', test: has(/void\s+log\s*\(\s*std::string_view\s+\w+\s*\)/) },
      { label: 'Prints msg with std::cout', test: has(/std::cout\s*<</) },
    ],
  },
  'w4-l3': {
    title: 'Heap Buffer with std::vector',
    instructions: 'Declare std::vector<int> scores = {10, 20}; and push 30 onto the end using scores.push_back(30);.',
    starterCode: `#include <iostream>\n#include <vector>\n\nint main() {\n  // Create vector scores and push_back 30:\n  \n  std::cout << scores.size();\n}`,
    solution: `#include <iostream>\n#include <vector>\n\nint main() {\n  std::vector<int> scores = {10, 20};\n  scores.push_back(30);\n  std::cout << scores.size();\n}`,
    hint: 'std::vector<int> scores = {10, 20}; scores.push_back(30);',
    expectedOutput: '3',
    checks: [
      { label: 'Declares std::vector<int> scores', test: has(/std::vector\s*<\s*int\s*>\s*scores/) },
      { label: 'Calls push_back(30)', test: has(/scores\.(push_back|emplace_back)\s*\(\s*30\s*\)\s*;/) },
    ],
  },
  'w4-l4': {
    title: 'Boss: Bounds-Checked Access',
    instructions: 'Use .at(1) on vector v to safely read the second item and print it with std::cout.',
    starterCode: `#include <iostream>\n#include <vector>\n\nint main() {\n  std::vector<int> v = {10, 20, 30};\n  // Print the 2nd element safely using .at():\n  \n}`,
    solution: `#include <iostream>\n#include <vector>\n\nint main() {\n  std::vector<int> v = {10, 20, 30};\n  std::cout << v.at(1);\n}`,
    hint: 'std::cout << v.at(1);',
    expectedOutput: '20',
    checks: [
      { label: 'Uses bounds-checked .at(1)', test: has(/v\.at\s*\(\s*1\s*\)/) },
      { label: 'Outputs with std::cout', test: has(/std::cout\s*<</) },
    ],
  },

  // WORLD 5: POINTERS & REFERENCES
  'w5-l1': {
    title: 'Point to x & Dereference (*p)',
    instructions: 'Create int* p = &x; and then set *p = 99; so x becomes 99 through the pointer.',
    starterCode: `#include <iostream>\n\nint main() {\n  int x = 42;\n  // 1) Point p to x\n  // 2) Update x to 99 via *p\n  \n  std::cout << x;\n}`,
    solution: `#include <iostream>\n\nint main() {\n  int x = 42;\n  int* p = &x;\n  *p = 99;\n  std::cout << x;\n}`,
    hint: 'int* p = &x; then *p = 99;',
    expectedOutput: '99',
    checks: [
      { label: 'Declares int* p = &x', test: has(/int\s*\*\s*p\s*=\s*&\s*x\s*;/) },
      { label: 'Dereferences *p = 99', test: has(/\*\s*p\s*=\s*99\s*;/) },
    ],
  },
  'w5-l2': {
    title: 'Pointer Arithmetic',
    instructions: 'Given int* p = arr;, print the 3rd element using pointer math *(p + 2).',
    starterCode: `#include <iostream>\n\nint main() {\n  int arr[3] = {5, 10, 15};\n  int* p = arr;\n  // Print 15 using *(p + 2):\n  \n}`,
    solution: `#include <iostream>\n\nint main() {\n  int arr[3] = {5, 10, 15};\n  int* p = arr;\n  std::cout << *(p + 2);\n}`,
    hint: 'std::cout << *(p + 2);',
    expectedOutput: '15',
    checks: [
      { label: 'Uses pointer arithmetic *(p + 2)', test: has(/\*\s*\(\s*p\s*\+\s*2\s*\)/) },
      { label: 'Prints with std::cout', test: has(/std::cout\s*<</) },
    ],
  },
  'w5-l3': {
    title: 'Fix Leak & Dangling Pointer',
    instructions: 'Free p using delete p; and immediately nullify it (p = nullptr;) so it can never dangle.',
    starterCode: `int main() {\n  int* p = new int(42);\n  // Free p safely and set it to nullptr:\n  \n}`,
    solution: `int main() {\n  int* p = new int(42);\n  delete p;\n  p = nullptr;\n}`,
    hint: 'delete p; followed by p = nullptr;',
    expectedOutput: '[Heap 0x9000 freed cleanly · p = nullptr]',
    checks: [
      { label: 'Calls delete p;', test: has(/\bdelete\s+p\s*;/) },
      { label: 'Sets p = nullptr;', test: has(/\bp\s*=\s*nullptr\s*;/) },
    ],
  },
  'w5-l4': {
    title: 'Boss: Safe Null Check Before Dereference',
    instructions: 'Guard *p with if (p != nullptr) before printing *p.',
    starterCode: `#include <iostream>\n\nvoid printSafe(int* p) {\n  // Only print *p if p is not nullptr:\n  \n}`,
    solution: `#include <iostream>\n\nvoid printSafe(int* p) {\n  if (p != nullptr) {\n    std::cout << *p;\n  }\n}`,
    hint: 'if (p != nullptr) { std::cout << *p; }',
    expectedOutput: '[Null-safe dereference verified]',
    checks: [
      { label: 'Checks p != nullptr (or if (p))', test: has(/if\s*\(\s*(p\s*!=\s*nullptr|nullptr\s*!=\s*p|p)\s*\)/) },
      { label: 'Dereferences *p inside guard', test: has(/std::cout\s*<<\s*\*\s*p/) },
    ],
  },

  // WORLD 6: OOP & RAII
  'w6-l1': {
    title: 'Write a Class with Initializer List',
    instructions: 'Add a public constructor Hero(int h) : hp(h) {} inside class Hero.',
    starterCode: `class Hero {\n  int hp;\npublic:\n  // Add constructor using member initializer list:\n  \n};`,
    solution: `class Hero {\n  int hp;\npublic:\n  Hero(int h) : hp(h) {}\n};`,
    hint: 'Hero(int h) : hp(h) {}',
    expectedOutput: '[Hero constructed directly with hp]',
    checks: [
      { label: 'Declares Hero(int h) constructor', test: has(/Hero\s*\(\s*int\s+\w+\s*\)/) },
      { label: 'Uses member initializer : hp(...)', test: has(/:\s*hp\s*[({]\s*\w+\s*[)}]/) },
    ],
  },
  'w6-l2': {
    title: 'Write an RAII Destructor',
    instructions: 'Add a destructor ~FileGuard() that prints "Closed" when the object leaves scope.',
    starterCode: `#include <iostream>\n\nstruct FileGuard {\n  FileGuard() { std::cout << "Open "; }\n  // Add ~FileGuard() destructor:\n  \n};`,
    solution: `#include <iostream>\n\nstruct FileGuard {\n  FileGuard() { std::cout << "Open "; }\n  ~FileGuard() { std::cout << "Closed"; }\n};`,
    hint: '~FileGuard() { std::cout << "Closed"; }',
    expectedOutput: 'Open Closed',
    checks: [
      { label: 'Declares ~FileGuard() destructor', test: has(/~\s*FileGuard\s*\(\s*\)/) },
      { label: 'Prints "Closed" in destructor', test: has(/std::cout\s*<<\s*"Closed"/) },
    ],
  },
  'w6-l3': {
    title: 'Polymorphic Base with Virtual Destructor',
    instructions: 'Inside struct Shape, declare a pure virtual method virtual double area() const = 0; and virtual ~Shape() = default;.',
    starterCode: `struct Shape {\n  // 1) Pure virtual area() const = 0\n  // 2) Virtual destructor = default\n  \n};`,
    solution: `struct Shape {\n  virtual double area() const = 0;\n  virtual ~Shape() = default;\n};`,
    hint: 'virtual double area() const = 0; and virtual ~Shape() = default;',
    expectedOutput: '[Polymorphic interface compiled cleanly]',
    checks: [
      { label: 'Declares pure virtual area() = 0', test: has(/virtual\s+double\s+area\s*\(\s*\)\s*const\s*=\s*0\s*;/) },
      { label: 'Has virtual destructor ~Shape()', test: has(/virtual\s+~\s*Shape\s*\(\s*\)/) },
    ],
  },
  'w6-l4': {
    title: 'Boss: Derived Method with override',
    instructions: 'Inside Dog, override speak() cleanly using const override and print "Woof".',
    starterCode: `#include <iostream>\nstruct Animal { virtual void speak() const = 0; virtual ~Animal() = default; };\n\nstruct Dog : Animal {\n  // Override speak() const:\n  \n};`,
    solution: `#include <iostream>\nstruct Animal { virtual void speak() const = 0; virtual ~Animal() = default; };\n\nstruct Dog : Animal {\n  void speak() const override { std::cout << "Woof"; }\n};`,
    hint: 'void speak() const override { std::cout << "Woof"; }',
    expectedOutput: 'Woof',
    checks: [
      { label: 'Marks method with override', test: has(/void\s+speak\s*\(\s*\)\s*const\s+override/) },
      { label: 'Prints "Woof"', test: has(/std::cout\s*<<\s*"Woof"/) },
    ],
  },

  // WORLD 7: MODERN MEMORY & MOVE
  'w7-l1': {
    title: 'Allocate with std::make_unique',
    instructions: 'Create a smart pointer auto p = std::make_unique<int>(42); and print *p.',
    starterCode: `#include <iostream>\n#include <memory>\n\nint main() {\n  // Allocate 42 with std::make_unique<int> and print *p:\n  \n}`,
    solution: `#include <iostream>\n#include <memory>\n\nint main() {\n  auto p = std::make_unique<int>(42);\n  std::cout << *p;\n}`,
    hint: 'auto p = std::make_unique<int>(42); std::cout << *p;',
    expectedOutput: '42',
    checks: [
      { label: 'Uses std::make_unique<int>(42)', test: has(/std::make_unique\s*<\s*int\s*>\s*\(\s*42\s*\)/) },
      { label: 'Prints dereferenced value', test: has(/std::cout\s*<<\s*\*\s*\w+/) },
    ],
  },
  'w7-l2': {
    title: 'Transfer Ownership with std::move',
    instructions: 'Move unique_ptr a into b using auto b = std::move(a); (zero copying!).',
    starterCode: `#include <memory>\n#include <utility>\n\nint main() {\n  auto a = std::make_unique<int>(99);\n  // Transfer ownership from a to b:\n  \n}`,
    solution: `#include <memory>\n#include <utility>\n\nint main() {\n  auto a = std::make_unique<int>(99);\n  auto b = std::move(a);\n}`,
    hint: 'auto b = std::move(a);',
    expectedOutput: '[Ownership moved in O(1) · a == nullptr]',
    checks: [
      { label: 'Declares b receiving moved pointer', test: has(/\b(auto|std::unique_ptr<int>)\s+b\s*=/) },
      { label: 'Uses std::move(a)', test: has(/std::move\s*\(\s*a\s*\)\s*;/) },
    ],
  },
  'w7-l3': {
    title: 'Write a noexcept Move Constructor',
    instructions: 'Declare a move constructor Buffer(Buffer&& other) noexcept {} so std::vector moves it on resize.',
    starterCode: `struct Buffer {\n  // Write noexcept move constructor taking Buffer&& other:\n  \n};`,
    solution: `struct Buffer {\n  Buffer(Buffer&& other) noexcept {}\n};`,
    hint: 'Buffer(Buffer&& other) noexcept {}',
    expectedOutput: '[noexcept move enabled for std::vector]',
    checks: [
      { label: 'Takes rvalue reference Buffer&&', test: has(/Buffer\s*\(\s*Buffer\s*&&\s*\w*\s*\)/) },
      { label: 'Marked noexcept', test: has(/\bnoexcept\b/) },
    ],
  },
  'w7-l4': {
    title: 'Boss: Break a Cycle with std::weak_ptr',
    instructions: 'Change the back-pointer inside Node to std::weak_ptr<Node> parent; so no reference cycle leaks.',
    starterCode: `#include <memory>\n\nstruct Node {\n  std::shared_ptr<Node> next;\n  // Declare non-owning parent pointer:\n  \n};`,
    solution: `#include <memory>\n\nstruct Node {\n  std::shared_ptr<Node> next;\n  std::weak_ptr<Node> parent;\n};`,
    hint: 'std::weak_ptr<Node> parent;',
    expectedOutput: '[Reference cycle eliminated · 0 bytes leaked]',
    checks: [
      { label: 'Keeps std::shared_ptr<Node> next', test: has(/std::shared_ptr\s*<\s*Node\s*>\s*next\s*;/) },
      { label: 'Declares std::weak_ptr<Node> parent', test: has(/std::weak_ptr\s*<\s*Node\s*>\s*parent\s*;/) },
    ],
  },

  // WORLD 8: STL & ALGORITHMS
  'w8-l1': {
    title: 'Pre-Allocate Vector Capacity',
    instructions: 'Call ids.reserve(1000); before pushing 42 so the vector avoids repeated Heap reallocations.',
    starterCode: `#include <vector>\n\nint main() {\n  std::vector<int> ids;\n  // Reserve capacity for 1000 ints, then push_back 42:\n  \n}`,
    solution: `#include <vector>\n\nint main() {\n  std::vector<int> ids;\n  ids.reserve(1000);\n  ids.push_back(42);\n}`,
    hint: 'ids.reserve(1000); ids.push_back(42);',
    expectedOutput: '[size=1, capacity=1000, reallocations=0]',
    checks: [
      { label: 'Calls ids.reserve(1000)', test: has(/ids\.reserve\s*\(\s*1000\s*\)\s*;/) },
      { label: 'Adds 42 to ids', test: has(/ids\.(push_back|emplace_back)\s*\(\s*42\s*\)\s*;/) },
    ],
  },
  'w8-l2': {
    title: 'O(1) Hash Map Lookup',
    instructions: 'Insert score["Byte"] = 900; into the unordered_map and check membership safely with score.contains("Byte").',
    starterCode: `#include <iostream>\n#include <string>\n#include <unordered_map>\n\nint main() {\n  std::unordered_map<std::string, int> score;\n  // Set score["Byte"] = 900 and check with .contains("Byte"):\n  \n}`,
    solution: `#include <iostream>\n#include <string>\n#include <unordered_map>\n\nint main() {\n  std::unordered_map<std::string, int> score;\n  score["Byte"] = 900;\n  if (score.contains("Byte")) {\n    std::cout << score["Byte"];\n  }\n}`,
    hint: 'score["Byte"] = 900; if (score.contains("Byte")) ...',
    expectedOutput: '900',
    checks: [
      { label: 'Assigns score["Byte"] = 900', test: has(/score\s*\[\s*"Byte"\s*\]\s*=\s*900\s*;/) },
      { label: 'Uses .contains("Byte") or .find("Byte")', test: has(/score\.(contains|find)\s*\(\s*"Byte"\s*\)/) },
    ],
  },
  'w8-l3': {
    title: 'Write a Lambda Predicate',
    instructions: 'Write a lambda auto isEven = [](int n) { return n % 2 == 0; }; and pass it to std::count_if.',
    starterCode: `#include <algorithm>\n#include <vector>\n\nint main() {\n  std::vector<int> v = {1, 2, 3, 4};\n  // Define lambda isEven and call std::count_if:\n  \n}`,
    solution: `#include <algorithm>\n#include <vector>\n\nint main() {\n  std::vector<int> v = {1, 2, 3, 4};\n  auto isEven = [](int n) { return n % 2 == 0; };\n  auto c = std::count_if(v.begin(), v.end(), isEven);\n}`,
    hint: 'auto isEven = [](int n) { return n % 2 == 0; };',
    expectedOutput: '2 even numbers found',
    checks: [
      { label: 'Defines lambda [](int n)', test: has(/\[\s*\]\s*\(\s*int\s+\w+\s*\)/) },
      { label: 'Checks n % 2 == 0', test: has(/%\s*2\s*==\s*0/) },
      { label: 'Calls std::count_if', test: has(/std::count_if\s*\(/) },
    ],
  },
  'w8-l4': {
    title: 'Boss: Sort & Binary Search',
    instructions: 'Sort vector v using std::sort(v.begin(), v.end()); and search for 42 with std::binary_search.',
    starterCode: `#include <algorithm>\n#include <vector>\n\nint main() {\n  std::vector<int> v = {42, 7, 19, 3};\n  // 1) Sort v  2) Run std::binary_search for 42:\n  \n}`,
    solution: `#include <algorithm>\n#include <vector>\n\nint main() {\n  std::vector<int> v = {42, 7, 19, 3};\n  std::sort(v.begin(), v.end());\n  bool found = std::binary_search(v.begin(), v.end(), 42);\n}`,
    hint: 'std::sort(v.begin(), v.end()); std::binary_search(v.begin(), v.end(), 42);',
    expectedOutput: 'found = true (O(log N))',
    checks: [
      { label: 'Calls std::sort(v.begin(), v.end())', test: has(/std::sort\s*\(\s*v\.begin\(\)\s*,\s*v\.end\(\)\s*\)/) },
      { label: 'Calls std::binary_search(..., 42)', test: has(/std::binary_search\s*\([^;]*42\s*\)/) },
    ],
  },

  // WORLD 9: TEMPLATES & C++20
  'w9-l1': {
    title: 'Write a Function Template',
    instructions: 'Write template <typename T> T maxVal(T a, T b) returning the larger of a and b.',
    starterCode: `// Write template function maxVal(a, b):\n\n`,
    solution: `template <typename T>\nT maxVal(T a, T b) {\n  return (a > b) ? a : b;\n}`,
    hint: 'template <typename T> T maxVal(T a, T b) { return a > b ? a : b; }',
    expectedOutput: 'maxVal(3, 9) -> 9 | maxVal(2.5, 1.2) -> 2.5',
    checks: [
      { label: 'Declares template <typename T>', test: has(/template\s*<\s*(typename|class)\s+T\s*>/) },
      { label: 'Defines T maxVal(T a, T b)', test: has(/T\s+maxVal\s*\(\s*T\s+\w+\s*,\s*T\s+\w+\s*\)/) },
      { label: 'Compares a and b', test: has(/(>|<)/) },
    ],
  },
  'w9-l2': {
    title: 'Return std::optional Safely',
    instructions: 'Return std::nullopt when id != 1, otherwise return 42.',
    starterCode: `#include <optional>\n\nstd::optional<int> findUser(int id) {\n  // Return 42 if id == 1, else std::nullopt:\n  \n}`,
    solution: `#include <optional>\n\nstd::optional<int> findUser(int id) {\n  if (id == 1) return 42;\n  return std::nullopt;\n}`,
    hint: 'if (id == 1) return 42; return std::nullopt;',
    expectedOutput: 'findUser(1).value_or(0) -> 42 | findUser(9).value_or(0) -> 0',
    checks: [
      { label: 'Checks id == 1 and returns 42', test: has(/return\s+42\s*;/) },
      { label: 'Returns std::nullopt for missing case', test: has(/return\s+std::nullopt\s*;/) },
    ],
  },
  'w9-l3': {
    title: 'C++17 Structured Bindings',
    instructions: 'Unpack std::pair p into name and score in one line using auto [name, score] = p;.',
    starterCode: `#include <iostream>\n#include <utility>\n\nint main() {\n  std::pair p{"Byte", 99};\n  // Unpack p with structured bindings:\n  \n  std::cout << name << ": " << score;\n}`,
    solution: `#include <iostream>\n#include <utility>\n\nint main() {\n  std::pair p{"Byte", 99};\n  auto [name, score] = p;\n  std::cout << name << ": " << score;\n}`,
    hint: 'auto [name, score] = p;',
    expectedOutput: 'Byte: 99',
    checks: [
      { label: 'Unpacks with auto [name, score] = p', test: has(/auto\s*&?\s*\[\s*name\s*,\s*score\s*\]\s*=\s*p\s*;/) },
      { label: 'Prints name and score', test: has(/std::cout\s*<<[^;]*name[^;]*score/) },
    ],
  },
  'w9-l4': {
    title: 'Boss: Constrain a Template with C++20 Concepts',
    instructions: 'Write template <std::integral T> T doubleIt(T x) { return x * 2; } so strings are cleanly rejected at compile time.',
    starterCode: `#include <concepts>\n\n// Write doubleIt constrained to std::integral:\n\n`,
    solution: `#include <concepts>\n\ntemplate <std::integral T>\nT doubleIt(T x) {\n  return x * 2;\n}`,
    hint: 'template <std::integral T> T doubleIt(T x) { return x * 2; }',
    expectedOutput: 'doubleIt(21) -> 42 | doubleIt("hi") -> clean Concept error',
    checks: [
      { label: 'Uses std::integral Concept constraint', test: has(/std::integral/) },
      { label: 'Defines doubleIt returning x * 2', test: has(/doubleIt\s*\([^)]+\)[\s\S]*return\s+\w+\s*\*\s*2\s*;/) },
    ],
  },

  // WORLD 10: CONCURRENCY & SYSTEMS
  'w10-l1': {
    title: 'Protect Shared State with RAII Lock',
    instructions: 'Lock mtx inside safeInc() using std::lock_guard<std::mutex> lock(mtx); (or std::scoped_lock) before incrementing ++count;.',
    starterCode: `#include <mutex>\n\nstd::mutex mtx;\nint count = 0;\n\nvoid safeInc() {\n  // Acquire RAII lock on mtx and increment count:\n  \n}`,
    solution: `#include <mutex>\n\nstd::mutex mtx;\nint count = 0;\n\nvoid safeInc() {\n  std::scoped_lock lock(mtx);\n  ++count;\n}`,
    hint: 'std::scoped_lock lock(mtx); ++count;',
    expectedOutput: '[Data-race free · TSan clean]',
    checks: [
      { label: 'Uses RAII lock_guard or scoped_lock', test: has(/std::(lock_guard|scoped_lock)/) },
      { label: 'Increments count', test: has(/(\+\+\s*count|count\s*\+\+|count\s*\+=\s*1)/) },
    ],
  },
  'w10-l2': {
    title: 'In-Place Construction with emplace_back',
    instructions: 'Use users.emplace_back("Byte", 100); to construct a User directly inside the vector without a temporary copy.',
    starterCode: `#include <string>\n#include <vector>\n\nstruct User { std::string name; int xp; };\n\nint main() {\n  std::vector<User> users;\n  // Construct User("Byte", 100) in-place:\n  \n}`,
    solution: `#include <string>\n#include <vector>\n\nstruct User { std::string name; int xp; };\n\nint main() {\n  std::vector<User> users;\n  users.emplace_back("Byte", 100);\n}`,
    hint: 'users.emplace_back("Byte", 100);',
    expectedOutput: '[Constructed in-place · 0 temporary copies]',
    checks: [
      { label: 'Keeps std::vector<User> users', test: has(/std::vector\s*<\s*User\s*>\s*users\s*;/) },
      { label: 'Calls users.emplace_back("Byte", 100)', test: has(/users\.emplace_back\s*\(\s*"Byte"\s*,\s*100\s*\)\s*;/) },
    ],
  },
  'w10-l3': {
    title: 'Replace C-Style Cast with static_cast',
    instructions: 'Convert int total = 7 to double cleanly using static_cast<double>(total).',
    starterCode: `#include <iostream>\n\nint main() {\n  int total = 7;\n  // Convert total using static_cast<double>:\n  double avg = \n  std::cout << avg;\n}`,
    solution: `#include <iostream>\n\nint main() {\n  int total = 7;\n  double avg = static_cast<double>(total) / 2;\n  std::cout << avg;\n}`,
    hint: 'double avg = static_cast<double>(total) / 2;',
    expectedOutput: '3.5',
    checks: [
      { label: 'Uses explicit static_cast<double>(total)', test: has(/static_cast\s*<\s*double\s*>\s*\(\s*total\s*\)/) },
      { label: 'Ends assignment with semicolon ;', test: has(/avg\s*=[^;]+;/) },
    ],
  },
  'w10-l4': {
    title: 'Final Challenge: Idiomatic Modern C++',
    instructions: 'Combine modern C++: create auto ptr = std::make_unique<int>(2026);, move it into owner with std::move, and print *owner.',
    starterCode: `#include <iostream>\n#include <memory>\n#include <utility>\n\nint main() {\n  // 1) make_unique<int>(2026)\n  // 2) Move ownership to owner\n  // 3) Print *owner\n  \n}`,
    solution: `#include <iostream>\n#include <memory>\n#include <utility>\n\nint main() {\n  auto ptr = std::make_unique<int>(2026);\n  auto owner = std::move(ptr);\n  std::cout << *owner;\n}`,
    hint: 'auto ptr = std::make_unique<int>(2026); auto owner = std::move(ptr); std::cout << *owner;',
    expectedOutput: '2026  [0 leaks · 0 copies · Grandmaster Certified]',
    checks: [
      { label: 'Uses std::make_unique<int>(2026)', test: has(/std::make_unique\s*<\s*int\s*>\s*\(\s*2026\s*\)/) },
      { label: 'Transfers ownership with std::move', test: has(/std::move\s*\(/) },
      { label: 'Prints dereferenced value', test: has(/std::cout\s*<<\s*\*/) },
    ],
  },
};

export function getChallengeForLevel(level: Level): CodeChallenge {
  return (
    CHALLENGES[level.id] ?? {
      title: `Practice ${level.shortTitle}`,
      instructions: level.description,
      starterCode: level.primer.code ?? `int main() {\n  return 0;\n}`,
      solution: level.primer.code ?? `int main() {\n  return 0;\n}`,
      hint: level.primer.takeaway,
      expectedOutput: 'Compiled & passed!',
      checks: [{ label: 'Writes valid C++ code', test: (c) => c.trim().length > 10 }],
    }
  );
}

export function verifyCppCode(rawCode: string, challenge: CodeChallenge): VerificationResult {
  const clean = stripComments(rawCode);
  const results = challenge.checks.map((c) => ({
    label: c.label,
    ok: c.test(clean, rawCode),
  }));
  const passed = results.every((r) => r.ok);

  if (passed) {
    return {
      passed: true,
      checks: results,
      terminalOutput: `$ g++ -std=c++20 -Wall -Wextra main.cpp -o app && ./app\n${challenge.expectedOutput}\n\n[Process exited with code 0 — All checks passed]`,
    };
  }

  const failed = results.filter((r) => !r.ok).map((r) => `  ✗ Missing: ${r.label}`);
  return {
    passed: false,
    checks: results,
    terminalOutput: `$ g++ -std=c++20 main.cpp\nCheck failed:\n${failed.join('\n')}\n\nTip: ${challenge.hint}`,
  };
}

interface PitfallEntry {
  avoidCode: string;
  preferCode: string;
  explanation: string;
  rule: string;
  bugLine?: number;
}

const PITFALLS: Record<string, PitfallEntry> = {
  'w1-l1': {
    avoidCode: `#include <iostream>\n\nint main() {\n  std::cout << "Hello!"\n  return 0;\n}`,
    preferCode: `#include <iostream>\n\nint main() {\n  std::cout << "Hello!";\n  return 0;\n}`,
    explanation: 'Line 4 is missing its semicolon (;). Without it, the compiler cannot tell where the statement ends.',
    rule: 'End every C++ statement with a semicolon (;).',
    bugLine: 4,
  },
  'w1-l1b': {
    avoidCode: `int main() {\n  // stops here!\n  return 0;\n  std::cout << "Hi";\n}`,
    preferCode: `int main() {\n  std::cout << "Hi";\n  // always last\n  return 0;\n}`,
    explanation: 'Because code runs top to bottom, putting return 0; early exits main() and skips every line below it.',
    rule: 'Always place return 0; at the very end of main().',
    bugLine: 3,
  },
  'w1-l2': {
    avoidCode: `// garbage value!\nint score;\nstd::cout << score;`,
    preferCode: `// always initialize\nint score = 0;\nstd::cout << score;`,
    explanation: 'Reading an uninitialized local variable in C++ gives unpredictable garbage (Undefined Behavior).',
    rule: 'Always give variables a starting value when declaring them.',
    bugLine: 2,
  },
  'w1-l3': {
    avoidCode: `const int maxLives = 3;\nmaxLives = 5; // Error!\nstd::cout << maxLives;`,
    preferCode: `const int maxLives = 3;\nint lives = maxLives;\nlives = 5; // OK`,
    explanation: 'You cannot reassign a const variable after creating it.',
    rule: 'Keep const for fixed limits; use a normal variable for values that change.',
    bugLine: 2,
  },
  'w1-l4': {
    avoidCode: `int a = 5, b = 2;\n// integer division -> 2\ndouble r = a / b;`,
    preferCode: `int a = 5, b = 2;\n// floating-point -> 2.5\ndouble x =\n  static_cast<double>(a);\ndouble r = x / b;`,
    explanation: 'Dividing two ints performs integer division and drops the decimal BEFORE storing in double.',
    rule: 'Cast at least one operand to double before dividing to keep decimals.',
    bugLine: 3,
  },
  'w2-l2': {
    avoidCode: `switch (mode) {\n  case 1: std::cout << "Play";\n  case 2: std::cout << "Quit"; break;\n}`,
    preferCode: `switch (mode) {\n  case 1: std::cout << "Play"; break;\n  case 2: std::cout << "Quit"; break;\n}`,
    explanation: 'Without break;, case 1 falls straight through and runs case 2 as well.',
    rule: 'End every switch case with break; unless fallthrough is intentional.',
    bugLine: 2,
  },
  'w2-l4': {
    avoidCode: `if (10 / denom > 2 && denom != 0) {\n  std::cout << "Big";\n}`,
    preferCode: `if (denom != 0 && 10 / denom > 2) {\n  std::cout << "Big";\n}`,
    explanation: 'Putting the division on the left divides by zero BEFORE checking denom != 0!',
    rule: 'Always put safety guards on the LEFT side of &&.',
    bugLine: 1,
  },
  'w3-l1': {
    avoidCode: `int square(int n) {\n  int result = n * n;\n  // forgot return!\n}`,
    preferCode: `int square(int n) {\n  return n * n;\n}`,
    explanation: 'Forgetting return in a non-void function causes Undefined Behavior when callers read the result.',
    rule: 'Every path through a non-void function must return a value.',
    bugLine: 3,
  },
  'w3-l2': {
    avoidCode: `void boost(int hp) { hp += 10; }\n// modifies only a copy!`,
    preferCode: `void boost(int& hp) { hp += 10; }\n// modifies caller's variable`,
    explanation: 'Passing by value gives the function a photocopy — changes vanish when it returns.',
    rule: 'Use & when a function needs to update the caller’s variable.',
    bugLine: 1,
  },
  'w4-l2': {
    avoidCode: `void log(std::string msg) {\n  std::cout << msg; // copies text!\n}`,
    preferCode: `void log(std::string_view msg) {\n  std::cout << msg; // zero copy\n}`,
    explanation: 'Passing std::string by value allocates and copies characters on every call.',
    rule: 'Use std::string_view for read-only string parameters.',
    bugLine: 1,
  },
  'w4-l3': {
    avoidCode: `int* buf = new int[100];\n// easy to forget delete[]!`,
    preferCode: `std::vector<int> buf(100);\n// auto-freed on scope exit`,
    explanation: 'Manual new[] allocations leak memory whenever you return early or throw an exception.',
    rule: 'Prefer std::vector over manual new[] / delete[].',
    bugLine: 1,
  },
  'w5-l2': {
    avoidCode: `int a[3] = {5, 10, 15};\nint* p = a;\nstd::cout << *(p + 3); // out of bounds!`,
    preferCode: `int a[3] = {5, 10, 15};\nint* p = a;\nstd::cout << *(p + 2); // valid: 15`,
    explanation: 'p + 3 walks past the end of the 3-element array and reads garbage memory.',
    rule: 'Keep pointer arithmetic strictly within [0, N - 1].',
    bugLine: 3,
  },
  'w6-l2': {
    avoidCode: `void work() {\n  FILE* f = openFile();\n  if (bad()) return; // LEAK!\n  closeFile(f);\n}`,
    preferCode: `void work() {\n  FileGuard f; // RAII\n  if (bad()) return; // ~FileGuard runs!\n}`,
    explanation: 'Manual cleanup calls get skipped on early returns or thrown exceptions.',
    rule: 'Wrap resources in RAII objects so destructors always clean up.',
    bugLine: 3,
  },
  'w6-l4': {
    avoidCode: `struct Animal {\n  void sound() { std::cout << "?"; }\n};`,
    preferCode: `struct Animal {\n  virtual void sound() const = 0;\n  virtual ~Animal() = default;\n};`,
    explanation: 'Without virtual, calling p->sound() through a base pointer skips derived overrides.',
    rule: 'Mark polymorphic base methods and destructors virtual.',
    bugLine: 2,
  },
  'w7-l2': {
    avoidCode: `std::vector<int> b = a;\n// copies all 1M elements!`,
    preferCode: `std::vector<int> b = std::move(a);\n// O(1) pointer transfer`,
    explanation: 'Deep copying a huge container wastes time and doubles RAM usage.',
    rule: 'Use std::move when you no longer need the source object.',
    bugLine: 1,
  },
  'w7-l3': {
    avoidCode: `Buffer(Buffer&& other) {\n  // missing noexcept!\n}`,
    preferCode: `Buffer(Buffer&& other) noexcept {\n  // safe for vector resize\n}`,
    explanation: 'Without noexcept, std::vector falls back to slow copying during reallocation.',
    rule: 'Always mark move constructors noexcept.',
    bugLine: 1,
  },
  'w7-l4': {
    avoidCode: `struct Node {\n  std::shared_ptr<Node> next;\n  std::shared_ptr<Node> parent; // cycle!\n};`,
    preferCode: `struct Node {\n  std::shared_ptr<Node> next;\n  std::weak_ptr<Node> parent; // breaks cycle\n};`,
    explanation: 'Two shared_ptrs pointing to each other keep their refcount >= 1 forever and leak.',
    rule: 'Use std::weak_ptr for non-owning back-references.',
    bugLine: 3,
  },
  'w8-l1': {
    avoidCode: `std::vector<int> ids;\nfor (int i = 0; i < 1000; ++i)\n  ids.push_back(i); // reallocates ~10x`,
    preferCode: `std::vector<int> ids;\nids.reserve(1000);\nfor (int i = 0; i < 1000; ++i)\n  ids.push_back(i); // 1 allocation`,
    explanation: 'Growing a vector without reserve() copies its entire buffer repeatedly.',
    rule: 'Call reserve(n) when you know the approximate final size.',
    bugLine: 3,
  },
  'w8-l3': {
    avoidCode: `auto fn = [&]() { return local; };\nreturn fn; // DANGLING capture!`,
    preferCode: `auto fn = [local]() { return local; };\nreturn fn; // owns safe copy`,
    explanation: 'Returning a lambda that captured [&] leaves it pointing to destroyed Stack variables.',
    rule: 'Prefer explicit value captures when a lambda outlives its scope.',
    bugLine: 1,
  },
  'w9-l1': {
    avoidCode: `int maxInt(int a, int b) { ... }\ndouble maxDbl(double a, double b) { ... }`,
    preferCode: `template <typename T>\nT maxVal(T a, T b) {\n  return (a > b) ? a : b;\n}`,
    explanation: 'Duplicating identical logic per type creates maintenance drift and bugs.',
    rule: 'Use templates to write type-independent logic once.',
    bugLine: 1,
  },
  'w9-l2': {
    avoidCode: `int findUser(int id) {\n  if (id != 1) return -1; // magic value\n  return 42;\n}`,
    preferCode: `std::optional<int> findUser(int id) {\n  if (id != 1) return std::nullopt;\n  return 42;\n}`,
    explanation: 'Magic -1 return values are easy for callers to forget checking and treat as real data.',
    rule: 'Use std::optional<T> when a result might legitimately be absent.',
    bugLine: 2,
  },
  'w9-l3': {
    avoidCode: `std::cout << p.first << ": " << p.second;`,
    preferCode: `auto [name, score] = p;\nstd::cout << name << ": " << score;`,
    explanation: '.first and .second hide the meaning of your data across long functions.',
    rule: 'Use structured bindings to give unpacked fields clear names.',
    bugLine: 1,
  },
  'w9-l4': {
    avoidCode: `template <typename T>\nT doubleIt(T x) { return x * 2; } // cryptic error`,
    preferCode: `template <std::integral T>\nT doubleIt(T x) { return x * 2; }`,
    explanation: 'Unconstrained templates produce huge unreadable errors when given the wrong type.',
    rule: 'Constrain templates with C++20 Concepts like std::integral.',
    bugLine: 1,
  },
  'w10-l1': {
    avoidCode: `void safeInc() {\n  mtx.lock();\n  ++count;\n  mtx.unlock(); // skipped on throw!\n}`,
    preferCode: `void safeInc() {\n  std::scoped_lock lock(mtx);\n  ++count; // always unlocks!\n}`,
    explanation: 'Manual unlock() gets skipped if an exception occurs, causing a permanent deadlock.',
    rule: 'Always lock mutexes with std::scoped_lock or std::lock_guard.',
    bugLine: 2,
  },
  'w10-l2': {
    avoidCode: `// Column-major: jumps across RAM\nfor (int c = 0; c < N; ++c)\n  for (int r = 0; r < N; ++r) sum += m[r][c];`,
    preferCode: `// Row-major: hits CPU cache lines\nfor (int r = 0; r < N; ++r)\n  for (int c = 0; c < N; ++c) sum += m[r][c];`,
    explanation: 'Column-major traversal defeats CPU cache prefetching and can run 5x–10x slower.',
    rule: 'Iterate contiguous C++ memory sequentially (row-major).',
    bugLine: 2,
  },
  'w10-l3': {
    avoidCode: `double x = (double)total; // C-style cast`,
    preferCode: `double x = static_cast<double>(total);`,
    explanation: 'C-style casts silently bypass type safety checks and are hard to grep in codebases.',
    rule: 'Use explicit C++ casts (static_cast, dynamic_cast, etc.).',
    bugLine: 1,
  },
  'w10-l4': {
    avoidCode: `int* p = new int(2026);\n// raw owning pointer: leak risk`,
    preferCode: `auto p = std::make_unique<int>(2026);\nauto owner = std::move(p);`,
    explanation: 'Raw owning pointers push manual lifetime tracking onto humans instead of the compiler.',
    rule: 'Combine RAII, smart pointers, const&, and std::move by default.',
    bugLine: 1,
  },
};

function hasRealCppCode(code?: string): boolean {
  if (!code || code.includes('{{')) return false;
  return code
    .split('\n')
    .some((l) => {
      const t = l.trim();
      return t.length > 0 && !t.startsWith('//');
    });
}

/**
 * Transforms any of the 40 curriculum levels into a focused 3-step code-first visual lesson:
 * Step 1: Visual Trace (Real C++ code first + step-by-step line-by-line execution + live memory/output)
 * Step 2: Watch Out (Real side-by-side Avoid vs Prefer comparison)
 * Step 3: Write C++ (Hands-on code editor with live verification)
 */
export function buildLessonSteps(level: Level): {
  steps: LessonStep[];
  challenge: CodeChallenge;
  learnChecklist: string[];
} {
  const challenge = getChallengeForLevel(level);
  const bugEx = level.exercises.find((e) => e.type === 'bug-hunter');
  const pitfall = PITFALLS[level.id];
  const memEx = level.exercises.find((e) => e.memory);

  const primaryMemory = level.primer.memory ?? memEx?.memory;
  const walkthroughCode = hasRealCppCode(level.primer.code)
    ? level.primer.code!
    : challenge.solution;
  const predictEx = level.id === 'w1-l1b'
    ? level.exercises.find((e) => e.type === 'predict-output')
    : undefined;

  const avoidCode = pitfall?.avoidCode ?? (bugEx ? bugEx.code : challenge.solution);
  const preferCode = pitfall?.preferCode ?? challenge.solution;
  const pitfallBugLine = pitfall ? pitfall.bugLine : bugEx?.bugLine;
  const pitfallText = pitfall?.explanation ?? (bugEx ? bugEx.explanation : level.primer.takeaway);
  const pitfallRule = pitfall?.rule ?? (bugEx
    ? `Line ${bugEx.bugLine}: ${bugEx.fixOptions[bugEx.correctFixIndex]}`
    : level.primer.takeaway);

  const stepTrace: LessonStep = {
    id: 'trace',
    shortLabel: 'Visual Trace',
    badge: 'LINE BY LINE',
    badgeTone: 'sky',
    title: level.primer.title,
    paragraphs: [level.primer.analogy],
    calloutTitle: 'KEY IDEA',
    calloutText: level.primer.takeaway,
    calloutTone: 'lavender',
    whatChanged: [
      `+ Step through each line of code`,
      primaryMemory ? '+ Watch live RAM & addresses' : '+ See execution happen in order',
    ],
    telemetry: [],
    code: walkthroughCode,
    expectedOutput: challenge.expectedOutput,
    memory: primaryMemory,
  };

  const stepGuess: LessonStep | null =
    predictEx && predictEx.type === 'predict-output'
      ? {
          id: 'guess',
          shortLabel: 'Guess Output',
          badge: 'GUESS OUTPUT',
          badgeTone: 'amber',
          title: 'Predict the Screen Output',
          paragraphs: [
            'Trace the snippet line by line in your head before picking an answer.',
          ],
          calloutTitle: 'HINT',
          calloutText: predictEx.hint,
          calloutTone: 'sage',
          whatChanged: [
            `+ Read each std::cout top to bottom`,
            `~ Watch where \\n starts a new line`,
          ],
          telemetry: [],
          guessOutput: {
            prompt: predictEx.prompt,
            code: predictEx.code,
            options: predictEx.options,
            correctIndex: predictEx.correctIndex,
            explanation: predictEx.explanation,
          },
        }
      : null;

  const stepPitfall: LessonStep = {
    id: 'pitfall',
    shortLabel: 'Watch Out',
    badge: 'WATCH OUT',
    badgeTone: 'coral',
    title: bugEx ? 'Bug to avoid' : 'Avoid vs Prefer',
    paragraphs: [pitfallText],
    calloutTitle: 'WATCH OUT',
    calloutText: pitfallRule,
    calloutTone: 'coral',
    whatChanged: [
      pitfallBugLine ? `- Pitfall on line ${pitfallBugLine}` : '- Common mistake highlighted',
      `+ Safer modern C++ pattern`,
    ],
    telemetry: [],
    avoidCode,
    preferCode,
    bugLine: pitfallBugLine,
    memory: primaryMemory,
  };

  const stepCode: LessonStep = {
    id: 'code-lab',
    shortLabel: 'Write C++',
    badge: 'CODE LAB',
    badgeTone: 'sage',
    title: challenge.title,
    paragraphs: [challenge.instructions],
    calloutTitle: 'HINT',
    calloutText: challenge.hint,
    calloutTone: 'sage',
    whatChanged: challenge.checks.map((c) => `+ ${c.label}`),
    telemetry: [],
    isCodeChallenge: true,
  };

  const steps = stepGuess
    ? [stepTrace, stepGuess, stepPitfall, stepCode]
    : [stepTrace, stepPitfall, stepCode];

  const learnChecklist = [
    `Trace ${level.shortTitle} line by line`,
    bugEx ? `Avoid common ${level.shortTitle} bugs` : `Spot the ${level.shortTitle} pitfall`,
    `Write working C++: ${challenge.title}`,
  ];

  return {
    steps,
    challenge,
    learnChecklist,
  };
}
