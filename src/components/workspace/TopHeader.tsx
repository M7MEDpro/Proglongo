import React from 'react';
import {
  FolderOpen,
  Menu,
  Moon,
  Search,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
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
  const { progress, toggleTheme, toggleMute } = useProgress();

  return (
    <header
      className="sticky top-0 z-40 h-14 px-3 sm:px-5 flex items-center justify-between gap-3 border-b"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Left: Mobile drawer btn + Brand */}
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
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="10" height="10" rx="2.5" fill="var(--accent-amber)" fillOpacity="0.85" />
            <rect x="16" y="2" width="10" height="10" rx="2.5" fill="var(--accent-sky)" fillOpacity="0.85" />
            <rect x="9" y="16" width="10" height="10" rx="2.5" fill="var(--accent-sage)" />
            <path d="M7 12V14H21V12M14 14V16" stroke="var(--text-muted)" strokeWidth="1.6" />
          </svg>
          <span className="font-display font-bold text-[15px] tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Proglongo{' '}
            <span style={{ color: 'var(--accent-sage)' }}>C++</span>
          </span>
        </div>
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
          style={{ color: 'var(--text-secondary)', minWidth: '240px', justifyContent: 'space-between' }}
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
            Search lessons & concepts…
          </span>
          <kbd
            className="text-[10px] font-mono px-1.5 py-0.5 rounded border"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-muted)',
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
          onClick={toggleTheme}
          className="btn-web px-2.5 py-1.5"
          title="Switch Light / Dark theme"
          aria-label="Toggle theme"
        >
          {progress.settings.theme === 'dark' ? (
            <Sun className="w-3.5 h-3.5" style={{ color: 'var(--accent-amber)' }} />
          ) : (
            <Moon className="w-3.5 h-3.5" style={{ color: 'var(--accent-lavender)' }} />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.tap();
            onOpenProgress();
          }}
          className="btn-web py-1.5 px-2.5 text-xs hidden sm:inline-flex"
          title="Local PC Save & Progress"
        >
          <FolderOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent-sage)' }} />
          <span>Save</span>
        </button>
      </div>
    </header>
  );
};
