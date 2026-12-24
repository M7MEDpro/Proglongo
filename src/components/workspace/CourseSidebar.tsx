import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronRight, FastForward } from 'lucide-react';
import { ALL_LEVELS, WORLDS } from '../../data/curriculum';
import { Level } from '../../types/game';
import { useProgress } from '../../store/progressStore';
import { soundEngine } from '../../audio/soundEngine';

interface CourseSidebarProps {
  activeLevelId: string;
  onSelectLevel: (level: Level) => void;
  onOpenProgress: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const CourseSidebar: React.FC<CourseSidebarProps> = ({
  activeLevelId,
  onSelectLevel,
  onOpenProgress,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { progress } = useProgress();
  const activeWorldId =
    ALL_LEVELS.find((l) => l.id === activeLevelId)?.worldId ?? 1;

  const [expanded, setExpanded] = useState<Record<number, boolean>>(() => ({
    1: true,
    [activeWorldId]: true,
  }));

  useEffect(() => {
    setExpanded((prev) => ({ ...prev, [activeWorldId]: true }));
  }, [activeWorldId]);

  const totalDone = ALL_LEVELS.filter((l) => Boolean(progress.completedLevels[l.id])).length;
  const totalPct = Math.round((totalDone / ALL_LEVELS.length) * 100);

  const toggleWorld = (worldId: number) => {
    soundEngine.tap();
    setExpanded((prev) => ({ ...prev, [worldId]: !prev[worldId] }));
  };

  const sidebarContent = (
    <div
      className="h-full flex flex-col border-r"
      style={{
        backgroundColor: 'var(--bg-rail)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Header */}
      <div
        className="px-4 py-3.5 flex items-center justify-between border-b"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <span
          className="font-display font-bold text-[11px] uppercase tracking-widest"
          style={{ color: 'var(--text-primary)' }}
        >
          Chapters
        </span>
        <span
          className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-secondary)',
          }}
        >
          {ALL_LEVELS.length} lessons
        </span>
      </div>

      {/* Accordion Chapters */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-1">
        {WORLDS.map((world) => {
          const isOpen = Boolean(expanded[world.id]);
          const worldDone = world.levels.filter(
            (l) => Boolean(progress.completedLevels[l.id])
          ).length;

          return (
            <div key={world.id}>
              <button
                type="button"
                onClick={() => toggleWorld(world.id)}
                className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-left transition-colors cursor-pointer bg-transparent border-0 hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d94e28]"
                style={{ color: 'var(--text-primary)' }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <motion.span
                    className="inline-flex shrink-0"
                    animate={{ rotate: isOpen ? 90 : 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  >
                    <ChevronRight className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                  </motion.span>
                  <span
                    className="font-mono text-[10px] font-bold w-5 h-5 rounded-md flex items-center justify-center shrink-0 text-[#fffdf8]"
                    style={{
                      backgroundColor: world.color,
                      border: '1px solid #1c1915',
                    }}
                  >
                    {String(world.id).padStart(2, '0')}
                  </span>
                  <span className="font-display text-[12.5px] font-bold truncate">
                    {world.title}
                  </span>
                </div>
                <span
                  className="font-mono text-[11px] font-bold shrink-0"
                  style={{
                    color:
                      worldDone > 0 && worldDone === world.levels.length ? 'var(--accent-sage)' : 'var(--text-muted)',
                  }}
                >
                  {world.levels.length > 0 ? `${worldDone}/${world.levels.length}` : 'soon'}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="overflow-hidden"
                  >
                    <div
                      className="ml-4 pl-2.5 mt-1 mb-2.5 space-y-1 border-l-2"
                      style={{ borderColor: 'var(--border-strong)' }}
                    >
                      {world.levels.map((level) => {
                        const isActive = level.id === activeLevelId;
                        const comp = progress.completedLevels[level.id];
                        const isCleared = Boolean(comp && !comp.skipped);
                        const isSkipped = Boolean(comp && comp.skipped);

                        return (
                          <button
                            key={level.id}
                            type="button"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              soundEngine.tap();
                              onSelectLevel(level);
                              onCloseMobile?.();
                            }}
                            className="relative w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-[12.5px] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d94e28]"
                            style={{
                              backgroundColor: 'transparent',
                              border: '1.5px solid transparent',
                              color: isActive ? '#1c1915' : 'var(--text-secondary)',
                              fontWeight: isActive ? 700 : 500,
                            }}
                          >
                            {isActive && (
                              <motion.div
                                layoutId="sidebar-active-lesson"
                                transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                                className="absolute inset-0 rounded-lg pointer-events-none"
                                style={{
                                  backgroundColor: '#fffdf8',
                                  border: '1.5px solid #1c1915',
                                  boxShadow: '2px 2px 0 0 #1c1915',
                                }}
                              />
                            )}
                            <span className="relative z-10 flex items-center gap-2 min-w-0 w-full">
                              {isCleared ? (
                                <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-sage)' }} />
                              ) : isSkipped ? (
                                <FastForward className="w-3 h-3 shrink-0" style={{ color: 'var(--text-muted)' }} />
                              ) : (
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{
                                    backgroundColor: isActive ? '#d94e28' : 'var(--border-strong)',
                                  }}
                                />
                              )}
                              <span className="truncate">{level.shortTitle}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Pinned Bottom Progress Footer with Visual Bar */}
      <button
        type="button"
        onClick={() => {
          soundEngine.tap();
          onOpenProgress();
        }}
        className="shrink-0 w-full px-4 py-3.5 border-t flex flex-col gap-2 cursor-pointer transition-colors text-left hover:bg-[#f2ebdc]"
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="w-full flex items-center justify-between font-mono text-xs">
          <span className="uppercase tracking-wider text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>
            Progress
          </span>
          <span className="flex items-center gap-1 font-bold" style={{ color: 'var(--text-primary)' }}>
            {totalDone} / {ALL_LEVELS.length}
            <ChevronRight className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
          </span>
        </div>
        <div
          className="w-full h-2 rounded-full overflow-hidden border"
          style={{
            backgroundColor: 'var(--bg-surface-muted)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <motion.div
            className="h-full rounded-full"
            initial={false}
            animate={{ width: `${totalPct}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            style={{
              backgroundColor: '#d94e28',
            }}
          />
        </div>
      </button>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-[calc(100vh-60px)] sticky top-[60px]">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex bg-black/45 backdrop-blur-xs"
          onClick={onCloseMobile}
        >
          <div
            className="w-80 max-w-[85vw] h-full shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
