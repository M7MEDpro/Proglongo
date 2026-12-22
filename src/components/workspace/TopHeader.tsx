import React from 'react';
import {
  FolderOpen,
  Menu,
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
  const { progress, toggleMute } = useProgress();
  const doneCount = Object.keys(progress.completedLevels).length;

  return (
    <header className="studio-header sticky top-0 z-40 h-14 px-3 sm:px-5 flex items-center justify-between gap-3">
      {/* Left: Mobile drawer btn + Tactile Brand Mark */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => {
            soundEngine.tap();
            onToggleMobileSidebar();
          }}
          className="lg:hidden btn-web px-2 py-1.5"
          aria-label="Toggle chapters"
        >
          <Menu className="w-4 h-4" />
        </button>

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
          <div className="flex items-baseline gap-2">
            <span
              className="font-bold text-[20px] tracking-tight"
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                color: 'var(--text-primary)',
              }}
            >
              Proglongo
            </span>
            <span
              className="hidden sm:inline-block font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border"
              style={{
                backgroundColor: 'var(--accent-brand-soft)',
                borderColor: 'var(--accent-brand-border)',
                color: 'var(--accent-brand)',
              }}
            >
              C++20
            </span>
          </div>
        </div>
      </div>

      {/* Right Utility Cluster (No Dark Mode Toggle) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.tap();
            onOpenSearch();
          }}
          className="btn-web py-1.5 px-3 text-xs font-normal hidden md:inline-flex"
          style={{ color: 'var(--text-secondary)', minWidth: '240px', justifyContent: 'space-between' }}
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
            Jump to any lesson…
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
    </header>
  );
};
