import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ALL_LEVELS } from './data/curriculum';
import { Level } from './types/game';
import { TopHeader } from './components/workspace/TopHeader';
import { CourseSidebar } from './components/workspace/CourseSidebar';
import { LessonWorkspace } from './components/workspace/LessonWorkspace';
import { CommandSearchModal } from './components/workspace/CommandSearchModal';
import { ProgressSaveModal } from './components/workspace/ProgressSaveModal';

const LAST_LESSON_KEY = 'proglongo_last_lesson_v2';

function loadInitialLevel(): Level {
  try {
    const savedId = window.localStorage.getItem(LAST_LESSON_KEY);
    if (savedId) {
      const found = ALL_LEVELS.find((l) => l.id === savedId);
      if (found) return found;
    }
  } catch {
    // ignore
  }
  return ALL_LEVELS[0];
}

export const App: React.FC = () => {
  const [activeLevel, setActiveLevel] = useState<Level>(() => loadInitialLevel());
  const [searchOpen, setSearchOpen] = useState(false);
  const [progressOpen, setProgressOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(LAST_LESSON_KEY, activeLevel.id);
    } catch {
      // ignore
    }
  }, [activeLevel.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setProgressOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSelectLevel = (lvl: Level) => {
    setActiveLevel(lvl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen flex flex-col">
      <TopHeader
        onOpenSearch={() => setSearchOpen(true)}
        onOpenProgress={() => setProgressOpen(true)}
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
      />

      <div className="flex-1 flex min-w-0">
        <CourseSidebar
          activeLevelId={activeLevel.id}
          onSelectLevel={handleSelectLevel}
          onOpenProgress={() => setProgressOpen(true)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
        <LessonWorkspace
          level={activeLevel}
          onSelectLevel={handleSelectLevel}
        />
      </div>

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectLevel={handleSelectLevel}
      />

      <ProgressSaveModal
        open={progressOpen}
        onClose={() => setProgressOpen(false)}
      />
    </div>
    </MotionConfig>
  );
};

export default App;
