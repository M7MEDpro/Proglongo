import { Chapter, Level, RankInfo } from '../../types/game';
import { ALGORITHMS, ARRAYS, CLASSES, CONCURRENCY, CONTAINERS, DECISIONS, ERRORS, FOUNDATIONS, FUNCTIONS, INHERITANCE, LOOPS, MEMORY, MODERN, OWNERSHIP, STRUCTURE, TEMPLATES } from '../lessons';
import type { Lesson } from '../lessons/types';

interface ChapterPlan {
  title: string;
  subtitle: string;
  color: string;
  difficulty: Level['difficulty'];
  lessons: Lesson[];
}

const PLAN: ChapterPlan[] = [
  {
    title: 'Foundations',
    subtitle: 'Output, errors, variables, types, maths and input.',
    color: '#1A4B84',
    difficulty: 'Beginner',
    lessons: FOUNDATIONS,
  },
  {
    title: 'Decisions',
    subtitle: 'Programs that choose what to do.',
    color: '#0D9488',
    difficulty: 'Beginner',
    lessons: DECISIONS,
  },
  {
    title: 'Loops',
    subtitle: 'Repeat work without repeating code.',
    color: '#7C3AED',
    difficulty: 'Beginner',
    lessons: LOOPS,
  },
  {
    title: 'Functions',
    subtitle: 'Name a piece of work once, use it everywhere.',
    color: '#D97706',
    difficulty: 'Beginner',
    lessons: FUNCTIONS,
  },
  {
    title: 'Arrays & Strings',
    subtitle: 'Many values under one name.',
    color: '#0284C7',
    difficulty: 'Intermediate',
    lessons: ARRAYS,
  },
  {
    title: 'Program Structure',
    subtitle: 'From one file to a real project.',
    color: '#334155',
    difficulty: 'Intermediate',
    lessons: STRUCTURE,
  },
  {
    title: 'Memory & Pointers',
    subtitle: 'What is really happening in RAM.',
    color: '#DC2626',
    difficulty: 'Intermediate',
    lessons: MEMORY,
  },
  {
    title: 'Structs & Classes',
    subtitle: 'Design your own types.',
    color: '#E11D48',
    difficulty: 'Intermediate',
    lessons: CLASSES,
  },
  {
    title: 'RAII & Ownership',
    subtitle: 'Memory that cleans up after itself.',
    color: '#059669',
    difficulty: 'Advanced',
    lessons: OWNERSHIP,
  },
  {
    title: 'Inheritance & Polymorphism',
    subtitle: 'One interface, many behaviours.',
    color: '#4F46E5',
    difficulty: 'Advanced',
    lessons: INHERITANCE,
  },
  {
    title: 'Containers',
    subtitle: 'Choose the right home for your data.',
    color: '#B45309',
    difficulty: 'Advanced',
    lessons: CONTAINERS,
  },
  {
    title: 'Algorithms & Lambdas',
    subtitle: 'Say what you want, not how to loop.',
    color: '#0F766E',
    difficulty: 'Advanced',
    lessons: ALGORITHMS,
  },
  {
    title: 'Errors & Files',
    subtitle: 'Survive bad input and remember things on disk.',
    color: '#9F1239',
    difficulty: 'Advanced',
    lessons: ERRORS,
  },
  {
    title: 'Templates',
    subtitle: 'Write it once for every type.',
    color: '#6D28D9',
    difficulty: 'Advanced',
    lessons: TEMPLATES,
  },
  {
    title: 'Modern C++',
    subtitle: 'C++20 and beyond.',
    color: '#1D4ED8',
    difficulty: 'Systems',
    lessons: MODERN,
  },
  {
    title: 'Concurrency & Performance',
    subtitle: 'Fast, parallel and correct.',
    color: '#475569',
    difficulty: 'Systems',
    lessons: CONCURRENCY,
  },
];

export const WORLDS: Chapter[] = PLAN.map((plan, i) => ({
  id: i + 1,
  title: plan.title,
  subtitle: plan.subtitle,
  color: plan.color,
  levels: plan.lessons.map((lesson, n): Level => ({
    id: lesson.id,
    worldId: i + 1,
    order: n + 1,
    title: lesson.title.en,
    shortTitle: lesson.shortTitle,
    description: lesson.goal.en,
    xpReward: lesson.xp,
    isBoss: lesson.project,
    difficulty: plan.difficulty,
    lesson,
  })),
}));

export const ALL_LEVELS: Level[] = WORLDS.flatMap((w) => w.levels);

export function getWorldById(worldId: number): Chapter | undefined {
  return WORLDS.find((w) => w.id === worldId);
}

export function getNextLevel(currentLevelId: string): Level | undefined {
  const idx = ALL_LEVELS.findIndex((l) => l.id === currentLevelId);
  if (idx === -1 || idx + 1 >= ALL_LEVELS.length) return undefined;
  return ALL_LEVELS[idx + 1];
}

/** The whole course gives about 9500 XP. Each rank fits the chapter where it is reached. */
export const RANKS: RankInfo[] = [
  { title: 'Bit Explorer', minXp: 0, color: '#64748B', badge: '01' },
  { title: 'Byte Builder', minXp: 150, color: '#2563EB', badge: '02' },
  { title: 'Loop Runner', minXp: 1100, color: '#0D9488', badge: '03' },
  { title: 'Stack Tactician', minXp: 2300, color: '#7C3AED', badge: '04' },
  { title: 'Pointer Pilot', minXp: 4100, color: '#DC2626', badge: '05' },
  { title: 'RAII Architect', minXp: 5350, color: '#0284C7', badge: '06' },
  { title: 'STL Strategist', minXp: 7000, color: '#059669', badge: '07' },
  { title: 'C++ Grandmaster', minXp: 9000, color: '#EA580C', badge: 'GM' },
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

