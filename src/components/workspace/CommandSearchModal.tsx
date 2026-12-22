import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileCode2, Search, X } from 'lucide-react';
import { ALL_LEVELS, getWorldById } from '../../data/curriculum';
import { Level } from '../../types/game';
import { soundEngine } from '../../audio/soundEngine';

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectLevel: (level: Level) => void;
}

export const CommandSearchModal: React.FC<CommandSearchModalProps> = ({
  open,
  onClose,
  onSelectLevel,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_LEVELS.slice(0, 12);
    return ALL_LEVELS.filter((lvl) => {
      const world = getWorldById(lvl.worldId);
      return (
        lvl.title.toLowerCase().includes(q) ||
        lvl.shortTitle.toLowerCase().includes(q) ||
        lvl.description.toLowerCase().includes(q) ||
        (world?.title.toLowerCase().includes(q) ?? false)
      );
    }).slice(0, 16);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="studio-card w-full max-w-xl overflow-hidden animate-pop-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-2.5 px-4 py-3 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any C++ lesson (pointers, RAII, vector, move, threads…)"
            className="flex-1 bg-transparent border-0 outline-none text-sm font-mono"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            onClick={onClose}
            className="btn-web p-1 border-transparent bg-transparent"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {matches.map((lvl) => {
            const world = getWorldById(lvl.worldId);
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => {
                  soundEngine.tap();
                  onSelectLevel(lvl);
                  onClose();
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer bg-transparent border border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface-hover)]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileCode2
                    className="w-4 h-4 shrink-0"
                    style={{ color: world?.color ?? 'var(--accent-sage)' }}
                  />
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {lvl.title}
                    </div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                      {String(lvl.worldId).padStart(2, '0')}. {world?.title} · {lvl.description}
                    </div>
                  </div>
                </div>
                <span
                  className="text-[10px] font-mono px-2 py-0.5 rounded border shrink-0"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {lvl.difficulty}
                </span>
              </button>
            );
          })}
          {matches.length === 0 && (
            <div className="py-8 text-center font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
              No lessons match “{query}”.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
