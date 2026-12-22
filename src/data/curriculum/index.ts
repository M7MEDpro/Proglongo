import { CheatCard, Level, RankInfo, World } from '../../types/game';
import { world1Basics } from './world1_basics';
import { world2Control } from './world2_control';
import { world3Functions } from './world3_functions';
import { world4Memory } from './world4_memory';
import { world5Pointers } from './world5_pointers';
import { world6OOP } from './world6_oop';
import { world7ModernMemory } from './world7_modern';
import { world8STL } from './world8_stl';
import { world9ModernCpp20 } from './world9_modern20';
import { world10Systems } from './world10_systems';

export const WORLDS: World[] = [
  world1Basics,
  world2Control,
  world3Functions,
  world4Memory,
  world5Pointers,
  world6OOP,
  world7ModernMemory,
  world8STL,
  world9ModernCpp20,
  world10Systems,
];

export const ALL_LEVELS: Level[] = WORLDS.flatMap((w) => w.levels);

export function getLevelById(levelId: string): Level | undefined {
  return ALL_LEVELS.find((l) => l.id === levelId);
}

export function getWorldById(worldId: number): World | undefined {
  return WORLDS.find((w) => w.id === worldId);
}

export function getNextLevel(currentLevelId: string): Level | undefined {
  const idx = ALL_LEVELS.findIndex((l) => l.id === currentLevelId);
  if (idx === -1 || idx + 1 >= ALL_LEVELS.length) return undefined;
  return ALL_LEVELS[idx + 1];
}

export const RANKS: RankInfo[] = [
  { title: 'Bit Explorer', minXp: 0, color: '#64748B', badge: '01' },
  { title: 'Byte Builder', minXp: 150, color: '#2563EB', badge: '02' },
  { title: 'Loop Runner', minXp: 400, color: '#0D9488', badge: '03' },
  { title: 'Stack Tactician', minXp: 750, color: '#7C3AED', badge: '04' },
  { title: 'Pointer Pilot', minXp: 1150, color: '#DC2626', badge: '05' },
  { title: 'RAII Architect', minXp: 1650, color: '#0284C7', badge: '06' },
  { title: 'STL Strategist', minXp: 2200, color: '#059669', badge: '07' },
  { title: 'C++ Grandmaster', minXp: 2800, color: '#EA580C', badge: 'GM' },
];

export function getRankForXp(xp: number): {
  current: RankInfo;
  next: RankInfo | null;
  progressPct: number;
} {
  let current = RANKS[0];
  let next: RankInfo | null = null;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] ?? null;
    }
  }
  if (!next) {
    return { current, next: null, progressPct: 100 };
  }
  const span = next.minXp - current.minXp;
  const pct = Math.max(0, Math.min(100, Math.round(((xp - current.minXp) / span) * 100)));
  return { current, next, progressPct: pct };
}

export const CHEATBOOK_CARDS: CheatCard[] = [
  {
    id: 'cb-1',
    worldId: 1,
    title: 'Program Entry & I/O',
    summary: 'Every C++ app begins at main(). Push output with << and pull input with >>.',
    code: `#include <iostream>\nint main() {\n  int age = 0;\n  std::cin >> age;\n  std::cout << "Age: " << age << "\\n";\n  return 0;\n}`,
    tip: 'Prefer "\\n" over std::endl inside loops to avoid unnecessary buffer flushes.',
    tags: ['basics', 'io', 'main'],
  },
  {
    id: 'cb-2',
    worldId: 1,
    title: 'Core Types, const & auto',
    summary: 'Use explicit types when clarifying intent, const for immutability, and auto to cut clutter.',
    code: `int n = 42;\ndouble pi = 3.14159;\nbool ok = true;\nconst auto MAX_HP = 100;\ndouble half = static_cast<double>(n) / 4;`,
    tip: 'Watch out: 7 / 2 is 3 (integer division). Cast one side to double for 3.5.',
    tags: ['types', 'const', 'auto'],
  },
  {
    id: 'cb-3',
    worldId: 2,
    title: 'Branching & Range-for',
    summary: 'Clean conditions with short-circuit logic and bug-free range-based loops.',
    code: `if (p != nullptr && *p > 0) {\n  std::cout << "Positive\\n";\n}\nfor (const auto& item : items) {\n  std::cout << item << " ";\n}`,
    tip: 'Never forget break; inside switch cases unless you want intentional fallthrough.',
    tags: ['if', 'switch', 'loops'],
  },
  {
    id: 'cb-4',
    worldId: 3,
    title: 'Pass by Value vs & vs const&',
    summary: 'Choose the right parameter convention for speed and clarity.',
    code: `void copySmall(int x);            // cheap copy\nvoid mutate(int& x);              // edits caller\nvoid readBig(const std::string&); // zero copy, safe`,
    tip: 'Small types (int, double, pointers) go by value. Large types go by const&.',
    tags: ['functions', 'references', 'performance'],
  },
  {
    id: 'cb-5',
    worldId: 4,
    title: 'Stack vs Heap & string_view',
    summary: 'Stack is fast & scoped. Heap holds dynamic buffers. string_view reads without copying.',
    code: `std::array<int, 3> fixed = {1, 2, 3}; // Stack\nstd::vector<int> dyn = {1, 2, 3};     // Heap buf\nstd::string_view view = "zero copy";  // Window`,
    tip: 'Never return a std::string_view referencing a local std::string.',
    tags: ['memory', 'stack', 'heap', 'string_view'],
  },
  {
    id: 'cb-6',
    worldId: 5,
    title: 'Pointers & Safe Dereferencing',
    summary: '& fetches an address, * follows it, and nullptr marks an empty pointer.',
    code: `int x = 10;\nint* p = &x;      // address of x\nif (p != nullptr) {\n  *p = 42;        // updates x\n}`,
    tip: 'p + 1 jumps forward by sizeof(*p) bytes, NOT 1 byte.',
    tags: ['pointers', 'nullptr', 'addresses'],
  },
  {
    id: 'cb-7',
    worldId: 6,
    title: 'RAII & Polymorphism',
    summary: 'Acquire in constructor, release in destructor, and mark polymorphic destructors virtual.',
    code: `struct Shape {\n  virtual double area() const = 0;\n  virtual ~Shape() = default;\n};\nstruct Square : Shape {\n  double s;\n  double area() const override { return s * s; }\n};`,
    tip: 'Always add override on derived virtual methods so the compiler verifies signatures.',
    tags: ['oop', 'raii', 'virtual'],
  },
  {
    id: 'cb-8',
    worldId: 7,
    title: 'Smart Pointers & std::move',
    summary: 'Modern ownership with zero manual delete calls and O(1) moves.',
    code: `auto a = std::make_unique<int>(99);\nauto b = std::move(a); // a is now nullptr\nauto s = std::make_shared<int>(42);\nstd::weak_ptr<int> w = s; // breaks cycles`,
    tip: 'Mark move constructors noexcept so std::vector moves elements during reallocation.',
    tags: ['smart-pointers', 'move', 'rule-of-zero'],
  },
  {
    id: 'cb-9',
    worldId: 8,
    title: 'STL Containers & Algorithms',
    summary: 'Vector for speed, unordered_map for O(1) lookup, and lambdas for expressive algorithms.',
    code: `std::vector<int> v = {5, 1, 4, 2};\nstd::sort(v.begin(), v.end());\nbool has4 = std::binary_search(v.begin(), v.end(), 4);\nauto evens = std::count_if(v.begin(), v.end(),\n  [](int n) { return n % 2 == 0; });`,
    tip: 'Call v.reserve(n) before big push_back loops to prevent repeated Heap copies.',
    tags: ['stl', 'vector', 'big-o', 'lambda'],
  },
  {
    id: 'cb-10',
    worldId: 9,
    title: 'Templates, optional & C++20',
    summary: 'Generic compile-time safety with readable Concept constraints.',
    code: `template <std::integral T>\nT doubleVal(T x) { return x * 2; }\n\nstd::optional<int> found = std::nullopt;\nint val = found.value_or(0);\nauto [k, v] = std::pair{"hp", 100};`,
    tip: 'Use std::optional instead of magic return values like -1 or empty strings.',
    tags: ['templates', 'cpp20', 'concepts', 'optional'],
  },
  {
    id: 'cb-11',
    worldId: 10,
    title: 'Concurrency & Sanitizers',
    summary: 'Protect shared data with RAII locks and verify zero UB with Sanitizers.',
    code: `std::mutex mtx;\nvoid addOne(int& total) {\n  std::scoped_lock lock(mtx);\n  ++total;\n}\n// Build flag: -Wall -Wextra -fsanitize=address,undefined`,
    tip: 'For simple counters, std::atomic<int> is faster and lock-free.',
    tags: ['threads', 'mutex', 'ub', 'sanitizers'],
  },
];
