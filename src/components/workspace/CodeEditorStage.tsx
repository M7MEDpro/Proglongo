import React, { useEffect, useState } from 'react';
import {
  Check,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
  X,
} from 'lucide-react';
import {
  CodeChallenge,
  VerificationResult,
  verifyCppCode,
} from '../../engine/cppChallenges';
import { soundEngine } from '../../audio/soundEngine';

interface CodeEditorStageProps {
  levelId: string;
  challenge: CodeChallenge;
  draftCode: string;
  onChangeCode: (next: string) => void;
  onPass: () => void;
}

export const CodeEditorStage: React.FC<CodeEditorStageProps> = ({
  levelId,
  challenge,
  draftCode,
  onChangeCode,
  onPass,
}) => {
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Reset only verification/hint banner when switching lessons (draftCode is preserved per lesson)
  useEffect(() => {
    setResult(null);
    setShowHint(false);
  }, [levelId]);

  const handleRun = () => {
    const res = verifyCppCode(draftCode, challenge);
    setResult(res);
    if (res.passed) {
      soundEngine.correct(3);
      onPass();
    } else {
      soundEngine.wrong();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = draftCode.slice(0, start) + '  ' + draftCode.slice(end);
      onChangeCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const lineCount = Math.max(draftCode.split('\n').length, 8);

  return (
    <div className="flex flex-col gap-3 animate-pop-in">
      {/* Editor Header + High-Contrast Dark Actions (sharp in BOTH Light & Dark modes) */}
      <div className="code-surface">
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b"
          style={{ backgroundColor: '#161922', borderColor: '#272c3a' }}
        >
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" />
            <span className="ml-1.5 text-xs font-mono text-[#a1a7b5]">
              solution.cpp
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.toggle();
                setShowHint((h) => !h);
              }}
              className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-md border text-[11px] font-mono font-semibold cursor-pointer transition-colors"
              style={{ backgroundColor: '#1e222d', borderColor: '#313748', color: '#e6e9f2' }}
            >
              <Lightbulb className="w-3.5 h-3.5 text-[#fbbf24]" />
              Hint
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                onChangeCode(challenge.solution);
                setResult(null);
              }}
              className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-md border text-[11px] font-mono font-semibold cursor-pointer transition-colors"
              style={{ backgroundColor: '#1e222d', borderColor: '#313748', color: '#e6e9f2' }}
              title="Insert reference C++ solution"
            >
              <Eye className="w-3.5 h-3.5 text-[#7dd3fc]" />
              Solution
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                onChangeCode(challenge.starterCode);
                setResult(null);
              }}
              className="inline-flex items-center gap-1 py-1 px-2 rounded-md border text-[11px] font-mono cursor-pointer transition-colors"
              style={{ backgroundColor: '#1e222d', borderColor: '#313748', color: '#9ca3af' }}
              title="Reset starter code"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRun}
              className="inline-flex items-center gap-1.5 py-1 px-3 rounded-md text-[11px] font-mono font-bold text-white cursor-pointer border-0 transition-colors"
              style={{ backgroundColor: '#16a34a' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#22c55e')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#16a34a')}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Run & Check
            </button>
          </div>
        </div>

        {/* Editable Monospace Editor with Line Numbers */}
        <div className="flex relative font-mono text-[13.5px] leading-6" style={{ backgroundColor: '#0c0e14' }}>
          <div
            className="select-none py-3.5 px-3 text-right text-xs leading-6 border-r shrink-0"
            style={{
              backgroundColor: '#0a0c10',
              borderColor: '#232732',
              color: '#5c6477',
              minWidth: '42px',
            }}
          >
            {Array.from({ length: lineCount }).map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            value={draftCode}
            onChange={(e) => onChangeCode(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            rows={Math.max(8, Math.min(14, lineCount + 1))}
            className="code-editor flex-1 w-full resize-none p-3.5 bg-transparent outline-none text-[#f1f5f9] leading-6"
            placeholder="Write your C++ code here..."
            aria-label="C++ code editor"
          />
        </div>
      </div>

      {/* Optional Hint Strip */}
      {showHint && (
        <div
          className="rounded-lg px-3.5 py-2.5 text-xs font-mono border flex items-start gap-2 animate-pop-in"
          style={{
            backgroundColor: 'var(--accent-amber-soft)',
            borderColor: 'var(--accent-amber-border)',
            color: 'var(--accent-amber)',
          }}
        >
          <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Hint: {challenge.hint}</span>
        </div>
      )}

      {/* Test Cases & Simulated Terminal Output (Always-dark surface with bright readable accents) */}
      <div
        className="rounded-lg border overflow-hidden"
        style={{
          backgroundColor: '#0c0e14',
          borderColor: result
            ? result.passed
              ? 'rgba(74, 222, 128, 0.55)'
              : 'rgba(248, 113, 113, 0.55)'
            : '#272c3a',
        }}
      >
        <div
          className="px-3.5 py-2 border-b flex items-center justify-between text-xs font-mono"
          style={{ backgroundColor: '#161922', borderColor: '#272c3a' }}
        >
          <span className="flex items-center gap-1.5 text-[#a1a7b5]">
            <Terminal className="w-3.5 h-3.5" />
            Test Checks & Output
          </span>
          {result && (
            <span
              className="font-bold tracking-wide"
              style={{ color: result.passed ? '#4ade80' : '#f87171' }}
            >
              {result.passed ? 'ALL TESTS PASSED' : 'NEEDS FIX'}
            </span>
          )}
        </div>

        {/* Checklist Pills */}
        <div className="px-3.5 py-2.5 flex flex-wrap gap-2 border-b" style={{ borderColor: '#232732' }}>
          {(result
            ? result.checks
            : challenge.checks.map((c) => ({ label: c.label, ok: null as boolean | null }))
          ).map((chk, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono border"
              style={{
                backgroundColor:
                  chk.ok === true
                    ? 'rgba(74, 222, 128, 0.14)'
                    : chk.ok === false
                    ? 'rgba(248, 113, 113, 0.14)'
                    : 'rgba(255, 255, 255, 0.04)',
                borderColor:
                  chk.ok === true
                    ? 'rgba(74, 222, 128, 0.5)'
                    : chk.ok === false
                    ? 'rgba(248, 113, 113, 0.5)'
                    : '#313748',
                color:
                  chk.ok === true
                    ? '#86efac'
                    : chk.ok === false
                    ? '#fca5a5'
                    : '#cbd5e1',
              }}
            >
              {chk.ok === true ? (
                <Check className="w-3 h-3" />
              ) : chk.ok === false ? (
                <X className="w-3 h-3" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-[#64748b]" />
              )}
              {chk.label}
            </span>
          ))}
        </div>

        <pre className="m-0 p-3.5 font-mono text-xs leading-relaxed overflow-x-auto text-[#e2e8f0] whitespace-pre-wrap">
          {result
            ? result.terminalOutput
            : '$ Write your C++ code above and click "Run & Check" (Ctrl+Enter).'}
        </pre>
      </div>
    </div>
  );
};
