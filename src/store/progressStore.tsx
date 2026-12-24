import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Lang } from '../engine/cpp/text';
import { LessonWork, ThemeMode, UserProgress } from '../types/game';
import { soundEngine } from '../audio/soundEngine';

const STORAGE_KEY = 'proglongo_studio_v3';
const LEGACY_STORAGE_KEY = 'proglongo_studio_v2';

const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  streak: 0,
  bestStreak: 0,
  lastPlayedDate: null,
  totalQuestionsAnswered: 0,
  totalQuestionsCorrect: 0,
  completedLevels: {},
  lessonWork: {},
  settings: {
    theme: 'light',
    muted: false,
    volume: 0.5,
    zenMode: true,
    freeRoam: true,
    language: 'en',
    explain: true,
    explainSeen: false,
  },
};

export const EMPTY_WORK: LessonWork = { step: 0, solved: [], drafts: {} };

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function loadSavedProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProgress>;
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        completedLevels: parsed.completedLevels ?? {},
        lessonWork: parsed.lessonWork ?? {},
        settings: {
          ...DEFAULT_PROGRESS.settings,
          ...(parsed.settings ?? {}),
        },
      };
    }
    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as Partial<UserProgress>;
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        completedLevels: parsed.completedLevels ?? {},
        lessonWork: parsed.lessonWork ?? {},
        settings: {
          ...DEFAULT_PROGRESS.settings,
          ...(parsed.settings ?? {}),
          theme: 'light',
        },
      };
    }
    return DEFAULT_PROGRESS;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

interface ProgressContextValue {
  progress: UserProgress;
  completeLevel: (
    levelId: string,
    score: number,
    xpReward: number,
    answered: number,
    correct: number
  ) => void;
  markLevelSkipped: (levelId: string) => void;
  markWorldSkipped: (levelIds: string[]) => void;
  updateLessonWork: (lessonId: string, change: (work: LessonWork) => LessonWork) => void;
  setLanguage: (language: Lang) => void;
  toggleExplain: () => void;
  closeExplainTip: () => void;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleMute: () => void;
  setVolume: (volume: number) => void;
  toggleZenMode: () => void;
  toggleFreeRoam: () => void;
  exportSaveJson: () => string;
  importSaveJson: (json: string) => { ok: boolean; error?: string };
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<UserProgress>(() => loadSavedProgress());

  // Always run in Light Mode (Dark Mode removed)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  // Sync audio engine settings
  useEffect(() => {
    soundEngine.setMuted(progress.settings.muted);
    soundEngine.setVolume(progress.settings.volume);
  }, [progress.settings.muted, progress.settings.volume]);

  // Persist to localStorage automatically
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [progress]);

  const completeLevel = useCallback(
    (
      levelId: string,
      score: number,
      xpReward: number,
      answered: number,
      correct: number
    ) => {
      setProgress((prev) => {
        const today = getTodayIso();
        const yesterday = getYesterdayIso();
        let nextStreak = prev.streak;
        if (prev.lastPlayedDate === today) {
          nextStreak = Math.max(1, prev.streak);
        } else if (prev.lastPlayedDate === yesterday) {
          nextStreak = prev.streak + 1;
        } else {
          nextStreak = 1;
        }

        const existing = prev.completedLevels[levelId];
        const isFirstRealClear = !existing || existing.skipped;
        const awardedXp = isFirstRealClear
          ? xpReward
          : Math.round(xpReward * 0.25);

        return {
          ...prev,
          xp: prev.xp + awardedXp,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          lastPlayedDate: today,
          totalQuestionsAnswered: prev.totalQuestionsAnswered + answered,
          totalQuestionsCorrect: prev.totalQuestionsCorrect + correct,
          completedLevels: {
            ...prev.completedLevels,
            [levelId]: {
              bestScore: existing ? Math.max(existing.bestScore, score) : score,
              xpEarned: existing ? existing.xpEarned + awardedXp : awardedXp,
              skipped: false,
              completedAt: new Date().toISOString(),
              attempts: (existing?.attempts ?? 0) + 1,
            },
          },
        };
      });
    },
    []
  );

  const markLevelSkipped = useCallback((levelId: string) => {
    soundEngine.skip();
    setProgress((prev) => {
      const existing = prev.completedLevels[levelId];
      if (existing && !existing.skipped) return prev;
      return {
        ...prev,
        completedLevels: {
          ...prev.completedLevels,
          [levelId]: {
            bestScore: existing?.bestScore ?? 0,
            xpEarned: existing?.xpEarned ?? 0,
            skipped: true,
            completedAt: new Date().toISOString(),
            attempts: existing?.attempts ?? 0,
          },
        },
      };
    });
  }, []);

  const markWorldSkipped = useCallback((levelIds: string[]) => {
    soundEngine.skip();
    setProgress((prev) => {
      const next = { ...prev.completedLevels };
      const now = new Date().toISOString();
      for (const id of levelIds) {
        const existing = next[id];
        if (!existing || existing.skipped) {
          next[id] = {
            bestScore: existing?.bestScore ?? 0,
            xpEarned: existing?.xpEarned ?? 0,
            skipped: true,
            completedAt: now,
            attempts: existing?.attempts ?? 0,
          };
        }
      }
      return { ...prev, completedLevels: next };
    });
  }, []);

  const updateLessonWork = useCallback((lessonId: string, change: (work: LessonWork) => LessonWork) => {
    setProgress((prev) => {
      const work = prev.lessonWork[lessonId] ?? EMPTY_WORK;
      const next = change(work);
      return next === work ? prev : { ...prev, lessonWork: { ...prev.lessonWork, [lessonId]: next } };
    });
  }, []);

  const setLanguage = useCallback((language: Lang) => {
    setProgress((prev) => ({ ...prev, settings: { ...prev.settings, language } }));
  }, []);

  const toggleExplain = useCallback(() => {
    soundEngine.toggle();
    setProgress((prev) => ({ ...prev, settings: { ...prev.settings, explain: !prev.settings.explain } }));
  }, []);

  const closeExplainTip = useCallback(() => {
    setProgress((prev) => ({ ...prev, settings: { ...prev.settings, explainSeen: true } }));
  }, []);

  const toggleTheme = useCallback(() => {
    soundEngine.toggle();
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'light' ? 'dark' : 'light',
      },
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    soundEngine.toggle();
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme },
    }));
  }, []);

  const toggleMute = useCallback(() => {
    setProgress((prev) => {
      const nextMuted = !prev.settings.muted;
      soundEngine.setMuted(nextMuted);
      if (!nextMuted) soundEngine.toggle();
      return {
        ...prev,
        settings: { ...prev.settings, muted: nextMuted },
      };
    });
  }, []);

  const setVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    soundEngine.setVolume(clamped);
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, volume: clamped },
    }));
  }, []);

  const toggleZenMode = useCallback(() => {
    soundEngine.toggle();
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, zenMode: !prev.settings.zenMode },
    }));
  }, []);

  const toggleFreeRoam = useCallback(() => {
    soundEngine.toggle();
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, freeRoam: !prev.settings.freeRoam },
    }));
  }, []);

  const exportSaveJson = useCallback(() => {
    return JSON.stringify(progress, null, 2);
  }, [progress]);

  const importSaveJson = useCallback((json: string) => {
    try {
      const parsed = JSON.parse(json) as Partial<UserProgress>;
      if (typeof parsed !== 'object' || parsed === null) {
        return { ok: false, error: 'Invalid JSON file format.' };
      }
      setProgress({
        ...DEFAULT_PROGRESS,
        ...parsed,
        completedLevels: parsed.completedLevels ?? {},
        lessonWork: parsed.lessonWork ?? {},
        settings: {
          ...DEFAULT_PROGRESS.settings,
          ...(parsed.settings ?? {}),
        },
      });
      soundEngine.levelComplete();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON save file.' };
    }
  }, []);

  const resetProgress = useCallback(() => {
    soundEngine.wrong();
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      settings: prev.settings,
    }));
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        completeLevel,
        markLevelSkipped,
        markWorldSkipped,
        updateLessonWork,
        setLanguage,
        toggleExplain,
        closeExplainTip,
        toggleTheme,
        setTheme,
        toggleMute,
        setVolume,
        toggleZenMode,
        toggleFreeRoam,
        exportSaveJson,
        importSaveJson,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}
