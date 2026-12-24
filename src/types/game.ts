import type { Lang } from '../engine/cpp/text';
import type { Lesson } from '../data/lessons/types';

export type ThemeMode = 'light' | 'dark';

export interface Level {
  id: string;
  worldId: number;
  order: number;           // 1..4
  title: string;
  shortTitle: string;
  description: string;
  xpReward: number;
  isBoss?: boolean;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Systems';
  lesson: Lesson;
}

export interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  color: string;
  levels: Level[];
}

export interface LevelCompletion {
  bestScore: number;       // 0..100
  xpEarned: number;
  skipped?: boolean;
  completedAt: string;
  attempts: number;
}

export interface UserSettings {
  theme: ThemeMode;
  muted: boolean;
  volume: number;          // 0..1
  zenMode: boolean;        // unlimited hearts
  freeRoam: boolean;       // all worlds/levels unlocked by default
  language: Lang;          // language of the explanations
  explain: boolean;        // explain the code under the mouse
  explainSeen: boolean;    // the learner was shown how that works
}

/** Where the learner is inside one lesson. */
export interface LessonWork {
  step: number;
  solved: string[];
  drafts: Record<string, string>;
}

export interface UserProgress {
  xp: number;
  streak: number;
  bestStreak: number;
  lastPlayedDate: string | null;
  totalQuestionsAnswered: number;
  totalQuestionsCorrect: number;
  completedLevels: Record<string, LevelCompletion>;
  lessonWork: Record<string, LessonWork>;
  settings: UserSettings;
}

export interface RankInfo {
  title: string;
  minXp: number;
  color: string;
  badge: string;
}
