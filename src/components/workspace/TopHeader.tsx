import React from 'react';
import {
  FolderOpen,
  List,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ALL_LEVELS } from '../../data/curriculum';
import { useProgress } from '../../store/progressStore';
import { soundEngine } from '../../audio/soundEngine';

interface TopHeaderProps {
  onOpenSearch: () => void;
  onOpenProgress: () => void;
  onToggleMobileSidebar: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onOpenSearch,
  onOpenProgress,
  onToggleMobileSidebar,
}) => {
  const { progress, toggleMute, setLanguage } = useProgress();
  const doneCount = ALL_LEVELS.filter((l) => Boolean(progress.completedLevels[l.id])).length;
  const pct = Math.round((doneCount / ALL_LEVELS.length) * 100);

  return (
    <header className="studio-header sticky top-0 z-40">
      <div className="h-14 px-3 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Brand + On-Demand Chapters Drawer Trigger */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="w-8 h-8 rounded-md flex items-center justify-center font-mono font-bold text-[11px] text-[#fffdf8] shrink-0"
              style={{
                backgroundColor: '#d94e28',
                border: '1.5px solid #1c1915',
                boxShadow: '2px 2px 0 0 #1c1915',
              }}
            >
              C++
            </div>
            <span
              className="hidden sm:inline font-bold text-[20px] tracking-tight"
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                color: 'var(--text-primary)',
              }}
            >
              Proglongo
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.tap();
              onToggleMobileSidebar();
            }}
            className="lg:hidden btn-web py-1.5 px-3 text-xs"
            aria-label="Open chapters"
          >
            <List className="w-3.5 h-3.5" style={{ color: 'var(--accent-brand)' }} />
            <span className="hidden sm:inline">Chapters</span>
          </button>
        </div>

        {/* Right Utility Cluster */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.tap();
              onOpenSearch();
            }}
            className="btn-web py-1.5 px-3 text-xs font-normal hidden md:inline-flex"
            style={{ color: 'var(--text-secondary)', minWidth: '200px', justifyContent: 'space-between' }}
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
              Jump…
            </span>
            <kbd
              className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.tap();
              onOpenSearch();
            }}
            className="md:hidden btn-web px-2.5 py-1.5"
            aria-label="Search lessons"
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          <div className="lang-toggle" role="group" aria-label="Explanation language">
            {(['en', 'ar'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                lang={lang}
                aria-pressed={progress.settings.language === lang}
                aria-label={lang === 'en' ? 'Explain in English' : 'اشرحلي بالعربي'}
                title={lang === 'en' ? 'Explain in English' : 'اشرحلي بالعربي'}
                onClick={() => {
                  soundEngine.tap();
                  setLanguage(lang);
                }}
              >
                {lang === 'en' ? 'EN' : 'ع'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleMute}
            className="btn-web px-2.5 py-1.5"
            title={progress.settings.muted ? 'Sound muted' : 'Sound effects on'}
            aria-label="Toggle sound"
          >
            {progress.settings.muted ? (
              <VolumeX className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
            ) : (
              <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--accent-sage)' }} />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.tap();
              onOpenProgress();
            }}
            className="btn-web py-1.5 px-3 text-xs inline-flex items-center gap-1.5"
            title="Local PC Save & Progress"
          >
            <FolderOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent-brand)' }} />
            <span className="font-mono font-bold">
              {doneCount}/{ALL_LEVELS.length}
            </span>
          </button>
        </div>
      </div>

      {/* Sleek 3px Linear Course Progress Bar */}
      <div className="h-[3px] w-full" style={{ backgroundColor: 'var(--border-hairline)' }}>
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: '#d94e28' }}
        />
      </div>
    </header>
  );
};
