export type ThemeMode = 'light' | 'dark';

export type ByteMood =
  | 'idle'
  | 'happy'
  | 'excited'
  | 'thinking'
  | 'oops'
  | 'celebrate';

export type AppTab = 'map' | 'lab' | 'cheatbook' | 'profile';

export interface MemoryCell {
  id: string;
  region: 'stack' | 'heap';
  address: string;
  name: string;
  type: string;
  value: string;
  status?: 'normal' | 'highlight' | 'pointer' | 'freed' | 'leak' | 'moved' | 'null';
  note?: string;
}

export interface MemoryArrow {
  from: string; // cell id
  to: string;   // cell id
  label?: string;
  color?: string;
  dashed?: boolean;
  status?: 'normal' | 'dangling' | 'moved' | 'highlight';
}

export interface MemoryDiagramData {
  title?: string;
  caption?: string;
  cells: MemoryCell[];
  arrows?: MemoryArrow[];
}

export interface ConceptPrimer {
  title: string;
  subtitle: string;
  analogyTitle: string;
  analogy: string;
  code?: string;
  memory?: MemoryDiagramData;
  takeaway: string;
}

interface ExerciseBase {
  id: string;
  prompt: string;
  hint: string;
  explanation: string;
  memory?: MemoryDiagramData;
}

export interface CodeBuilderExercise extends ExerciseBase {
  type: 'code-builder';
  tokens: string[];        // Shuffled bank of tokens (may include distractors)
  solution: string[];      // Exact ordered sequence of tokens
  codePrefix?: string;     // Optional context snippet shown above builder
}

export interface PredictOutputExercise extends ExerciseBase {
  type: 'predict-output';
  code: string;
  options: string[];
  correctIndex: number;
}

export interface BugHunterExercise extends ExerciseBase {
  type: 'bug-hunter';
  code: string;
  bugLine: number;         // 1-based line number containing the bug
  fixOptions: string[];
  correctFixIndex: number;
}

export interface FillBlankExercise extends ExerciseBase {
  type: 'fill-blank';
  code: string;            // Use {{0}} (and optionally {{1}}) for blank slots
  options: string[];
  correctIndex: number;
}

export interface MemoryTraceExercise extends ExerciseBase {
  type: 'memory-trace';
  code?: string;
  memory: MemoryDiagramData;
  options: string[];
  correctIndex: number;
}

export interface SpeedMatchPair {
  left: string;
  right: string;
}

export interface SpeedMatchExercise extends ExerciseBase {
  type: 'speed-match';
  pairs: SpeedMatchPair[];
}

export type Exercise =
  | CodeBuilderExercise
  | PredictOutputExercise
  | BugHunterExercise
  | FillBlankExercise
  | MemoryTraceExercise
  | SpeedMatchExercise;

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
  primer: ConceptPrimer;
  exercises: Exercise[];
}

export interface World {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  color: string;
  darkColor: string;
  softBg: string;
  icon: string;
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
}

export interface UserProgress {
  xp: number;
  streak: number;
  bestStreak: number;
  lastPlayedDate: string | null;
  totalQuestionsAnswered: number;
  totalQuestionsCorrect: number;
  completedLevels: Record<string, LevelCompletion>;
  settings: UserSettings;
}

export interface RankInfo {
  title: string;
  minXp: number;
  color: string;
  badge: string;
}

export interface CheatCard {
  id: string;
  worldId: number;
  title: string;
  summary: string;
  code: string;
  tip: string;
  tags: string[];
}
