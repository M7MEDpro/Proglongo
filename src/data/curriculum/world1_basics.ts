import { World } from '../../types/game';

export const world1Basics: World = {
  id: 1,
  slug: 'first-steps',
  title: 'First Steps',
  subtitle: 'Zero to your first real C++ program, variables, and I/O.',
  color: '#2563EB',
  darkColor: '#1D4ED8',
  softBg: 'rgba(37, 99, 235, 0.1)',
  icon: 'Cpu',
  levels: [
    {
      id: 'w1-l1',
      worldId: 1,
      order: 1,
      title: 'Hello, Machine!',
      shortTitle: 'main & cout',
      description: 'Every C++ program starts at main() and talks using std::cout.',
      xpReward: 40,
      difficulty: 'Beginner',
      primer: {
        title: 'Your Program’s Front Door',
        subtitle: 'No prior coding experience needed.',
        analogyTitle: 'Think of a house',
        analogy:
          'Every C++ program is like a house with one front door named main(). When you press Run, the computer walks straight into main() and follows instructions top to bottom. std::cout is the megaphone it uses to speak to your screen.',
        code: `#include <iostream>\n\nint main() {\n  std::cout << "Hello!";\n  return 0;\n}`,
        takeaway: 'Every line of action ends with a semicolon (;) — think of it like a period in a sentence.',
      },
      exercises: [
        {
          id: 'w1-l1-e1',
          type: 'code-builder',
          prompt: 'Build the line that prints "Hi!" to the screen.',
          hint: 'Start with std::cout, push the text with <<, and finish with a semicolon.',
          explanation:
            'Think of << as arrows pushing data into std::cout (the screen). Always close a C++ statement with ;.',
          tokens: ['std::cout', '<<', '"Hi!"', ';', '>>', 'std::cin'],
          solution: ['std::cout', '<<', '"Hi!"', ';'],
        },
        {
          id: 'w1-l1-e2',
          type: 'predict-output',
          prompt: 'What appears on the screen when this runs?',
          hint: 'Notice there is no space or newline between the two prints.',
          explanation:
            'std::cout does NOT add spaces or new lines automatically. Printing "Pro" then "go" glues them together as "Progo".',
          code: `std::cout << "Pro";\nstd::cout << "go";`,
          options: ['Pro go', 'Progo', 'Pro\ngo', 'Nothing'],
          correctIndex: 1,
        },
        {
          id: 'w1-l1-e3',
          type: 'bug-hunter',
          prompt: 'Tap the line that prevents this program from compiling.',
          hint: 'Check the punctuation at the end of every statement.',
          explanation:
            'Line 4 is missing its semicolon (;). Without it, the compiler cannot tell where the instruction ends.',
          code: `#include <iostream>\n\nint main() {\n  std::cout << "Ready!"\n  return 0;\n}`,
          bugLine: 4,
          fixOptions: [
            'std::cout << "Ready!";',
            'std::cout >> "Ready!";',
            'return 1;',
          ],
          correctFixIndex: 0,
        },
        {
          id: 'w1-l1-e4',
          type: 'fill-blank',
          prompt: 'Fill in the missing entry-point function name.',
          hint: 'The operating system always looks for this exact name.',
          explanation:
            'Every runnable C++ program must have exactly one int main() function as its starting point.',
          code: `#include <iostream>\n\nint {{0}}() {\n  std::cout << "Go!";\n  return 0;\n}`,
          options: ['start', 'main', 'run', 'begin'],
          correctIndex: 1,
        },
      ],
    },
    {
      id: 'w1-l2',
      worldId: 1,
      order: 2,
      title: 'Boxes Named Variables',
      shortTitle: 'Types & Vars',
      description: 'Store numbers, letters, and true/false values in labeled boxes.',
      xpReward: 45,
      difficulty: 'Beginner',
      primer: {
        title: 'Variables Are Labeled Boxes',
        subtitle: 'Why C++ cares about what goes inside each box.',
        analogyTitle: 'Moving boxes with labels',
        analogy:
          'Imagine labeling boxes in your room: "age" holds whole numbers (int), "price" holds decimals (double), "initial" holds one character (char), and "isOnline" holds true/false (bool). Because C++ checks labels ahead of time, it catches mistakes early and runs super fast.',
        code: `int age = 21;\ndouble price = 9.99;\nbool ready = true;`,
        memory: {
          title: 'Stack Memory Boxes',
          caption: 'Each variable reserves its own tiny labeled slot in RAM.',
          cells: [
            { id: 'age', region: 'stack', address: '0x100', name: 'age', type: 'int', value: '21', status: 'highlight' },
            { id: 'price', region: 'stack', address: '0x104', name: 'price', type: 'double', value: '9.99' },
            { id: 'ready', region: 'stack', address: '0x10C', name: 'ready', type: 'bool', value: 'true' },
          ],
        },
        takeaway: 'Use int for whole numbers, double for decimals, char for single letters, and bool for true/false.',
      },
      exercises: [
        {
          id: 'w1-l2-e1',
          type: 'speed-match',
          prompt: 'Match each C++ type to what it stores best.',
          hint: 'int = whole, double = decimal, char = 1 letter, bool = yes/no.',
          explanation:
            'Choosing the right type lets C++ reserve the exact right amount of memory and prevent nonsensical operations.',
          pairs: [
            { left: 'int', right: 'Whole number (42)' },
            { left: 'double', right: 'Decimal (3.14)' },
            { left: 'char', right: "Single letter ('A')" },
            { left: 'bool', right: 'true or false' },
          ],
        },
        {
          id: 'w1-l2-e2',
          type: 'code-builder',
          prompt: 'Create a variable named score holding the whole number 100.',
          hint: 'Format: type name = value;',
          explanation:
            'int score = 100; tells C++: reserve an integer box named score and put 100 inside it.',
          tokens: ['int', 'score', '=', '100', ';', 'double', 'true'],
          solution: ['int', 'score', '=', '100', ';'],
        },
        {
          id: 'w1-l2-e3',
          type: 'predict-output',
          prompt: 'What does this print?',
          hint: 'Watch the second assignment overwrite the box.',
          explanation:
            'Assigning x = 12 replaces the old value (5) inside the box. So x + 3 becomes 12 + 3 = 15.',
          code: `int x = 5;\nx = 12;\nstd::cout << x + 3;`,
          options: ['8', '12', '15', '5'],
          correctIndex: 2,
        },
        {
          id: 'w1-l2-e4',
          type: 'memory-trace',
          prompt: 'After running the code below, what is inside variable hp?',
          hint: 'Subtract 25 from the starting value of hp.',
          explanation:
            'hp starts at 100. The expression hp = hp - 25 reads 100, subtracts 25, and stores 75 back into hp.',
          code: `int hp = 100;\nhp = hp - 25;`,
          memory: {
            title: 'Before line 2 finishes',
            cells: [
              { id: 'hp', region: 'stack', address: '0x100', name: 'hp', type: 'int', value: '100 → ?', status: 'highlight' },
            ],
          },
          options: ['100', '75', '25', '-25'],
          correctIndex: 1,
        },
      ],
    },
    {
      id: 'w1-l3',
      worldId: 1,
      order: 3,
      title: 'Input, const & auto',
      shortTitle: 'cin, const, auto',
      description: 'Read user input safely, lock constants, and let C++ deduce types.',
      xpReward: 50,
      difficulty: 'Beginner',
      primer: {
        title: 'Smart Labels & Locked Boxes',
        subtitle: 'Write cleaner, safer C++ from day one.',
        analogyTitle: 'A glass safe & a smart labeler',
        analogy:
          'Marking a variable const puts it inside a locked glass safe—you can read it anytime, never accidentally overwrite it. Writing auto lets the compiler read the value on the right side and print the type label for you!',
        code: `const double PI = 3.14159;\nauto level = 1; // deduced as int\nint age;\nstd::cin >> age;`,
        takeaway: 'Use const for values that should never change, and auto when the type is obvious from the right side.',
      },
      exercises: [
        {
          id: 'w1-l3-e1',
          type: 'fill-blank',
          prompt: 'Which arrow operator reads input FROM std::cin INTO age?',
          hint: 'The arrows point in the direction the data flows.',
          explanation:
            'With std::cin >> age, data flows out of the keyboard stream (std::cin) INTO the variable age.',
          code: `int age = 0;\nstd::cin {{0}} age;`,
          options: ['<<', '>>', '->', '='],
          correctIndex: 1,
        },
        {
          id: 'w1-l3-e2',
          type: 'bug-hunter',
          prompt: 'Find the line that breaks because maxLives is locked.',
          hint: 'const means read-only after creation.',
          explanation:
            'Line 2 tries to modify a const variable. The compiler stops you immediately to protect the constant.',
          code: `const int maxLives = 3;\nmaxLives = 5;\nstd::cout << maxLives;`,
          bugLine: 2,
          fixOptions: [
            'int maxLives = 3; // remove const on line 1',
            'const maxLives = 5;',
            'std::cin >> maxLives;',
          ],
          correctFixIndex: 0,
        },
        {
          id: 'w1-l3-e3',
          type: 'predict-output',
          prompt: 'In C++, what does integer division 7 / 2 produce?',
          hint: 'Both 7 and 2 are whole numbers (int).',
          explanation:
            'When both numbers are ints, C++ throws away the decimal remainder and gives 3. Use 7.0 / 2 for 3.5!',
          code: `int result = 7 / 2;\nstd::cout << result;`,
          options: ['3.5', '4', '3', '3.0'],
          correctIndex: 2,
        },
      ],
    },
    {
      id: 'w1-l4',
      worldId: 1,
      order: 4,
      title: 'Boss: First Compile',
      shortTitle: 'Boss Trial',
      description: 'Prove you can read, build, and debug a complete beginner program.',
      xpReward: 90,
      isBoss: true,
      difficulty: 'Beginner',
      primer: {
        title: 'Boss Battle: First Compile',
        subtitle: 'Everything from World 1 combined.',
        analogyTitle: 'Your first solo flight',
        analogy:
          'You know the front door (main), the megaphone (std::cout), keyboard input (std::cin), typed boxes (variables), locked boxes (const), and smart labels (auto). Watch out for integer division traps!',
        takeaway: 'Take your time — you can always hit Simple Hint with zero penalty.',
      },
      exercises: [
        {
          id: 'w1-l4-e1',
          type: 'code-builder',
          prompt: 'Lock a constant named TAX equal to 0.15 using auto.',
          hint: 'Put const before auto.',
          explanation: 'const auto TAX = 0.15; creates a read-only double deduced automatically from 0.15.',
          tokens: ['const', 'auto', 'TAX', '=', '0.15', ';', 'int'],
          solution: ['const', 'auto', 'TAX', '=', '0.15', ';'],
        },
        {
          id: 'w1-l4-e2',
          type: 'predict-output',
          prompt: 'What is printed? Watch the static_cast!',
          hint: 'static_cast<double>(5) turns 5 into 5.0 before dividing.',
          explanation:
            'Converting one operand to double forces floating-point division, so 5.0 / 2 prints 2.5.',
          code: `int a = 5;\nint b = 2;\nstd::cout << static_cast<double>(a) / b;`,
          options: ['2', '2.5', '2.0', '3'],
          correctIndex: 1,
        },
        {
          id: 'w1-l4-e3',
          type: 'speed-match',
          prompt: 'Match each symbol to its everyday job in C++.',
          hint: 'Think about data flow and punctuation.',
          explanation: 'Mastering these four symbols makes reading any C++ file feel natural.',
          pairs: [
            { left: 'std::cout <<', right: 'Send output to screen' },
            { left: 'std::cin >>', right: 'Read input from user' },
            { left: 'const', right: 'Lock a value read-only' },
            { left: ';', right: 'End a statement' },
          ],
        },
      ],
    },
  ],
};
