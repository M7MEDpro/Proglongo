import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import { useProgress } from '../../store/progressStore';
import { ALL_LEVELS, getRankForXp, WORLDS } from '../../data/curriculum';
import { soundEngine } from '../../audio/soundEngine';

interface ProgressSaveModalProps {
  open: boolean;
  onClose: () => void;
}

export const ProgressSaveModal: React.FC<ProgressSaveModalProps> = ({ open, onClose }) => {
  const {
    progress,
    setVolume,
    exportSaveJson,
    importSaveJson,
    resetProgress,
  } = useProgress();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const rank = getRankForXp(progress.xp);
  const totalDone = ALL_LEVELS.filter((l) => Boolean(progress.completedLevels[l.id])).length;
  const totalCleared = ALL_LEVELS.filter((l) => {
    const c = progress.completedLevels[l.id];
    return Boolean(c && !c.skipped);
  }).length;
  const totalSkipped = Math.max(0, totalDone - totalCleared);

  const handleExport = () => {
    soundEngine.tap();
    const blob = new Blob([exportSaveJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `proglongo-cpp-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg('Saved JSON backup to your PC.');
    setTimeout(() => setMsg(null), 2500);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importSaveJson(String(reader.result ?? ''));
      setMsg(res.ok ? 'Save imported cleanly!' : res.error || 'Import failed.');
      setTimeout(() => setMsg(null), 2500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <AnimatePresence>
    {open && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className="studio-card w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider" style={{ color: 'var(--accent-sage)' }}>
              Local PC Save · {rank.current.title}
              {totalDone > 0 ? ` · ${totalCleared} solved${totalSkipped > 0 ? `, ${totalSkipped} skipped` : ''}` : ''}
            </div>
            <h2 className="font-display font-bold text-xl mt-0.5">
              Course Progress ({totalDone} / {ALL_LEVELS.length} lessons)
            </h2>
          </div>
          <button type="button" onClick={onClose} className="btn-web p-1.5" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 10 Chapter Progress Bars */}
        <div className="grid sm:grid-cols-2 gap-3 mb-6">
          {WORLDS.map((w) => {
            const done = w.levels.filter((l) => Boolean(progress.completedLevels[l.id])).length;
            const pct = Math.round((done / w.levels.length) * 100);
            return (
              <div
                key={w.id}
                className="p-3 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex justify-between font-mono text-xs mb-1.5">
                  <span className="truncate font-semibold">
                    {String(w.id).padStart(2, '0')}. {w.title}
                  </span>
                  <span style={{ color: 'var(--accent-sage)' }}>
                    {done}/{w.levels.length}
                  </span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-muted)' }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: w.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Sound Volume & Backup Controls */}
        <div
          className="p-4 rounded-lg border space-y-4"
          style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <div className="flex justify-between font-mono text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
              <span>UI Synth Volume</span>
              <span>{Math.round(progress.settings.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={progress.settings.volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full accent-[#d94e28] cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="flex gap-2">
              <button type="button" onClick={handleExport} className="btn-sage py-1.5 px-3 text-xs">
                <Download className="w-3.5 h-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="btn-web py-1.5 px-3 text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn-web py-1.5 px-3 text-xs"
                style={{ color: 'var(--accent-coral)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                    setMsg('Progress reset.');
                  }}
                  className="btn-web py-1 px-2.5 text-xs"
                  style={{ color: 'var(--accent-coral)', borderColor: 'var(--accent-coral-border)' }}
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn-web py-1 px-2.5 text-xs"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {msg && (
            <div className="font-mono text-xs" style={{ color: 'var(--accent-sage)' }}>
              {msg}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
    )}
    </AnimatePresence>
  );
};
