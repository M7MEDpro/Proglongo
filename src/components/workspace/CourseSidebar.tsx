import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronRight, FastForward } from 'lucide-react';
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

  const totalDone = Object.keys(progress.completedLevels).length;

  const toggleWorld = (worldId: number) => {
    soundEngine.tap();
    setExpanded((prev) => ({ ...prev, [worldId]: !prev[worldId] }));
  };

  const sidebarContent = (
    <div
      className="h-full flex flex-col border-r"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Header */}
      <div
        className="px-4 py-3.5 flex items-center justify-between border-b"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <span className="font-display font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
          Curriculum
        </span>
        <span
          className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: 'var(--bg-surface-muted)', color: 'var(--text-secondary)' }}
        >
          {ALL_LEVELS.length} lessons
        </span>
      </div>

      {/* Accordion Chapters */}
      <div className="flex-1 overflow-y-auto px-2 py-2.5 space-y-1">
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
                className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-left transition-colors cursor-pointer bg-transparent border-0"
                style={{ color: 'var(--text-primary)' }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                  )}
                  <span
                    className="font-mono text-[10px] font-bold w-5 h-5 rounded-md flex items-center justify-center shrink-0 text-white"
                    style={{ backgroundColor: world.color }}
                  >
                    {String(world.id).padStart(2, '0')}
                  </span>
                  <span className="text-[12.5px] font-semibold truncate">
                    {world.title}
                  </span>
                </div>
                <span
                  className="font-mono text-[11px] shrink-0"
                  style={{
                    color: worldDone === world.levels.length ? 'var(--accent-sage)' : 'var(--text-muted)',
                  }}
                >
                  {worldDone}/{world.levels.length}
                </span>
              </button>

              {isOpen && (
                <div
                  className="ml-4 pl-2.5 mt-1 mb-2 space-y-0.5 border-l"
                  style={{ borderColor: 'var(--border-hairline)' }}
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
                        onClick={() => {
                          soundEngine.tap();
                          onSelectLevel(level);
                          onCloseMobile?.();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left text-[12.5px] transition-all cursor-pointer border-0"
                        style={{
                          backgroundColor: isActive ? 'var(--accent-brand-soft)' : 'transparent',
                          borderLeft: isActive
                            ? '3px solid var(--accent-brand)'
                            : '3px solid transparent',
                          color: isActive ? 'var(--accent-brand)' : 'var(--text-secondary)',
                          fontWeight: isActive ? 700 : 500,
                        }}
                      >
                        {isCleared ? (
                          <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-sage)' }} />
                        ) : isSkipped ? (
                          <FastForward className="w-3 h-3 shrink-0" style={{ color: 'var(--text-muted)' }} />
                        ) : (
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{
                              backgroundColor: isActive ? 'var(--accent-brand)' : 'var(--border-strong)',
                            }}
                          />
                        )}
                        <span className="truncate">{level.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pinned Bottom Progress Bar */}
      <button
        type="button"
        onClick={() => {
          soundEngine.tap();
          onOpenProgress();
        }}
        className="px-4 py-3 border-t flex items-center justify-between font-mono text-xs cursor-pointer transition-colors bg-transparent"
        style={{
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-secondary)',
        }}
      >
        <span className="uppercase tracking-wider text-[11px] font-bold">Progress</span>
        <span className="flex items-center gap-1 font-bold" style={{ color: 'var(--text-primary)' }}>
          {totalDone} / {ALL_LEVELS.length}
          <ChevronRight className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
        </span>
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Left Rail */}
      <aside className="hidden lg:block w-64 shrink-0 h-[calc(100vh-3.5rem)] sticky top-14">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs"
          onClick={onCloseMobile}
        >
          <div className="w-72 h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
