import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FastForward,
  Info,
  Pause,
  Play,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { Level } from '../../types/game';
import { getNextLevel, getWorldById } from '../../data/curriculum';
import { buildLessonSteps } from '../../engine/cppChallenges';
import { useProgress } from '../../store/progressStore';
import { soundEngine } from '../../audio/soundEngine';
import { CodeBlock } from '../code/CodeBlock';
import { MemoryDiagram } from '../visualizers/MemoryDiagram';
import {
  ExecutionFlowDiagram,
  shouldShowPipeline,
} from '../visualizers/ExecutionFlowDiagram';
import { CodeEditorStage } from './CodeEditorStage';

interface LessonWorkspaceProps {
  level: Level;
  onSelectLevel: (level: Level) => void;
}

const TONE_MAP = {
  neutral: { color: 'var(--text-primary)', border: 'var(--border-hairline)', bg: 'transparent' },
  sage: { color: 'var(--accent-sage)', border: 'var(--accent-sage-border)', bg: 'var(--accent-sage-soft)' },
  amber: { color: 'var(--accent-amber)', border: 'var(--accent-amber-border)', bg: 'var(--accent-amber-soft)' },
  coral: { color: 'var(--accent-coral)', border: 'var(--accent-coral-border)', bg: 'var(--accent-coral-soft)' },
  sky: { color: 'var(--accent-sky)', border: 'var(--accent-sky-border)', bg: 'var(--accent-sky-soft)' },
  lavender: { color: 'var(--accent-lavender)', border: 'var(--accent-lavender-border)', bg: 'var(--accent-lavender-soft)' },
};

function explainCppLine(raw: string): string {
  const line = raw.trim();
  if (!line) return 'Blank line for readability.';
  if (line.startsWith('//')) return 'Comment for humans — completely ignored by the compiler.';
  if (line.startsWith('#include <iostream>')) return 'Brings in std::cout and std::cin so your program can print text and read input.';
  if (line.startsWith('#include')) return 'Includes a standard C++ header library.';
  if (line.startsWith('}')) {
    return line.includes('//')
      ? `Closes the block (${line.split('//')[1].trim()}).`
      : 'Closes the block and automatically cleans up local variables.';
  }
  if (line.includes('int main()')) return 'Program entry point — execution always starts here.';
  if (line.includes('std::cout')) return 'Prints output to the screen using <<.';
  if (line.includes('std::cin')) return 'Reads keyboard input into a variable using >>.';
  if (line.includes('make_unique')) return 'Creates a sole-owner smart pointer (auto-freed at }).';
  if (line.includes('make_shared')) return 'Creates a reference-counted shared smart pointer.';
  if (line.includes('std::weak_ptr')) return 'Non-owning observer pointer — breaks shared_ptr cycles.';
  if (line.includes('std::shared_ptr')) return 'Shared smart pointer using reference counting.';
  if (line.includes('std::unique_ptr')) return 'Exclusive-owner smart pointer (cannot be copied, only moved).';
  if (line.includes('std::move')) return 'Transfers ownership in O(1) instead of deep copying.';
  if (line.includes('lock_guard') || line.includes('scoped_lock')) return 'RAII lock: locks mutex now and auto-unlocks when leaving scope.';
  if (line.includes('mtx.lock')) return 'Manual mutex lock — risky if an exception skips unlock().';
  if (line.includes('mtx.unlock')) return 'Manual mutex unlock — skipped if an early return or throw happens.';
  if (line.includes('std::mutex')) return 'Mutex lock preventing two threads from racing on shared data.';
  if (line.includes('std::optional')) return 'Holds a value OR std::nullopt (explicitly empty).';
  if (line.includes('std::unordered_map')) return 'Hash-table dictionary with O(1) average lookup speed.';
  if (line.includes('std::map')) return 'Sorted tree dictionary with O(log N) lookup speed.';
  if (line.includes('std::set')) return 'Sorted collection storing unique elements only.';
  if (line.includes('std::vector')) return 'Resizable dynamic array backed by Heap memory.';
  if (line.includes('std::array')) return 'Fixed-size array living directly on the Stack.';
  if (line.includes('std::string_view')) return 'Zero-copy read-only window into existing text.';
  if (line.includes('std::string')) return 'Owning, resizable text string.';
  if (line.includes('.reserve(')) return 'Pre-allocates Heap capacity to avoid repeated reallocations.';
  if (line.includes('.push_back(')) return 'Appends an element to the end of the container.';
  if (line.includes('.emplace_back(')) return 'Constructs an element directly in-place with zero extra copy.';
  if (line.includes('.at(')) return 'Bounds-checked element access (throws if index is invalid).';
  if (line.includes('.contains(')) return 'Checks if a key exists without inserting a default entry.';
  if (line.includes('std::sort')) return 'Sorts the range in O(N log N) time using Introsort.';
  if (line.includes('std::binary_search')) return 'Searches a sorted range in O(log N) time.';
  if (line.includes('std::count_if')) return 'Counts elements matching the given predicate lambda.';
  if (line.includes('static_cast')) return 'Explicit, compile-time checked type conversion.';
  if (line.includes('template')) return 'Generic blueprint parameterized by compile-time type T.';
  if (line.includes('nullptr')) return 'Empty pointer — never dereference nullptr.';
  if (line.includes('delete[]')) return 'Frees a Heap array allocated with new[].';
  if (line.includes('delete ')) return 'Frees Heap memory allocated with new (always follow with = nullptr).';
  if (line.includes('new ')) return 'Allocates memory on the Heap manually (prefer smart pointers/vector).';
  if (line.includes('~')) return 'Destructor: automatic RAII cleanup when object leaves scope.';
  if (line.includes('virtual')) return 'Enables runtime polymorphic dispatch.';
  if (line.includes('override')) return 'Compiler checks this matches a virtual base method.';
  if (line.startsWith('struct ')) return 'Defines a custom data blueprint (members public by default).';
  if (line.startsWith('class ')) return 'Defines a custom blueprint (members private by default).';
  if (line === 'public:') return 'Members below this line are accessible from outside code.';
  if (line === 'private:') return 'Members below this line are hidden inside the class.';
  if (line.includes(' : ') && line.includes('(') && line.includes(')')) return 'Constructor using a member initializer list for direct initialization.';
  if (line.startsWith('for')) return 'Repeats the block across a range or counter.';
  if (line.startsWith('while')) return 'Repeats while the condition stays true.';
  if (line.startsWith('switch')) return 'Jumps directly to the matching case label.';
  if (line.startsWith('case ')) return 'Switch branch — end with break; to prevent fallthrough.';
  if (line.startsWith('if')) return 'Runs the block only when the condition is true.';
  if (line.startsWith('else')) return 'Fallback branch when the if condition is false.';
  if (line === 'return 0;') return 'Marks the end of main() and tells the computer the program finished cleanly.';
  if (line.startsWith('return ')) return 'Sends this result back to whoever called the function.';
  if (line.includes('const ')) return 'Marks the value read-only after initialization.';
  if (line.includes('auto ')) return 'Deduces the exact type automatically from the value.';
  if (/\*\s*\(\s*\w+\s*\+/.test(line)) return 'Pointer arithmetic: steps forward by sizeof(*ptr) bytes and reads the value.';
  if (/^\*\w+\s*=/.test(line)) return 'Dereferences the pointer to overwrite the target variable directly.';
  if (line.includes('*') && line.includes('&')) return 'Stores the memory address (&) inside a pointer (*).';
  if (/^(int|double|float|char|bool)\*/.test(line)) return 'Declares a raw pointer holding a memory address.';
  if (/^(int|double|float|char|bool)\s+/.test(line)) return 'Declares a typed variable box on the Stack.';
  if (line.startsWith('void ')) return 'Defines a function that performs an action and returns no value.';
  if (line.includes('+=')) return 'Adds the right-hand value into the variable on the left.';
  if (line.includes('++') || line.includes('--')) return 'Increments or decrements the counter by 1.';
  if (line.includes('(') && line.includes(')')) return 'Calls or defines a function.';
  if (line.includes('=')) return 'Assigns a new value into an existing variable.';
  return 'C++ statement executed in order (semicolon ends it).';
}

function renderDiffBadge(item: string) {
  const trimmed = item.trim();
  const marker = trimmed[0];
  if (marker === '+' || marker === '~' || marker === '-') {
    const label = trimmed.slice(1).trim();
    const style =
      marker === '+'
        ? { color: 'var(--accent-sage)', bg: 'var(--accent-sage-soft)', border: 'var(--accent-sage-border)' }
        : marker === '~'
        ? { color: 'var(--accent-amber)', bg: 'var(--accent-amber-soft)', border: 'var(--accent-amber-border)' }
        : { color: 'var(--accent-coral)', bg: 'var(--accent-coral-soft)', border: 'var(--accent-coral-border)' };
    return (
      <li className="flex items-start gap-2 leading-snug">
        <span
          className="inline-flex items-center justify-center w-[18px] h-[18px] rounded text-[11px] font-mono font-bold shrink-0 border mt-[1px]"
          style={{
            color: style.color,
            backgroundColor: style.bg,
            borderColor: style.border,
          }}
        >
          {marker}
        </span>
        <span style={{ color: 'var(--text-primary)' }}>{label}</span>
      </li>
    );
  }
  return <li style={{ color: 'var(--text-primary)' }}>{trimmed}</li>;
}

function evalSimpleExpr(rawExpr: string, vars: Map<string, string>): string {
  const expr = rawExpr.trim();
  if (/^(?:true|false|'.*'|"[^"]*"|-?\d+(?:\.\d+)?)$/.test(expr)) {
    return expr;
  }

  let hasDouble = expr.includes('static_cast<double>') || /\d+\.\d+/.test(expr);
  let replaced = expr
    .replace(/static_cast<\s*double\s*>\s*\(\s*([a-zA-Z_]\w*|-?\d+(?:\.\d+)?)\s*\)/g, (_, inner: string) => {
      hasDouble = true;
      return vars.get(inner) ?? inner;
    })
    .replace(/static_cast<\s*int\s*>\s*\(\s*([a-zA-Z_]\w*|-?\d+(?:\.\d+)?)\s*\)/g, (_, inner: string) => {
      const v = Number(vars.get(inner) ?? inner);
      return Number.isFinite(v) ? String(Math.trunc(v)) : inner;
    });

  // Replace known variable identifiers with their numeric values
  replaced = replaced.replace(/\b([a-zA-Z_]\w*)\b/g, (name) => {
    const val = vars.get(name);
    if (val !== undefined && /^-?\d+(?:\.\d+)?$/.test(val)) {
      if (val.includes('.')) hasDouble = true;
      return val;
    }
    return name;
  });

  // Only evaluate pure arithmetic expressions with +, -, *, / and parens
  if (/^[\d.+\-*/\s()]+$/.test(replaced)) {
    try {
      const bin = replaced.match(/^\s*(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)\s*$/);
      if (bin) {
        const a = Number(bin[1]);
        const op = bin[2];
        const b = Number(bin[3]);
        if (op === '+') return String(a + b);
        if (op === '-') return String(a - b);
        if (op === '*') return String(a * b);
        if (op === '/' && b !== 0) {
          const res = hasDouble ? a / b : Math.trunc(a / b);
          return Number.isInteger(res) ? String(res) : String(Number(res.toFixed(4)));
        }
      }
    } catch {
      // fall through
    }
  }

  return expr;
}

export const LessonWorkspace: React.FC<LessonWorkspaceProps> = ({
  level,
  onSelectLevel,
}) => {
  const { progress, completeLevel, markLevelSkipped } = useProgress();
  const [stepIndex, setStepIndex] = useState(0);
  const [walkthroughLine, setWalkthroughLine] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [codePassed, setCodePassed] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [guessPick, setGuessPick] = useState<number | null>(null);

  const world = getWorldById(level.worldId);
  const nextLevel = getNextLevel(level.id);
  const { steps, challenge } = useMemo(
    () => buildLessonSteps(level),
    [level]
  );

  const isLevelAlreadyPassed = Boolean(
    progress.completedLevels[level.id] && !progress.completedLevels[level.id].skipped
  );

  // Reset step ONLY when switching to a different lesson
  useEffect(() => {
    setStepIndex(0);
    setWalkthroughLine(1);
    setIsPlaying(false);
    setGuessPick(null);
    setCodePassed(isLevelAlreadyPassed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id]);

  // Sync passed state without resetting stepIndex
  useEffect(() => {
    if (isLevelAlreadyPassed) setCodePassed(true);
  }, [isLevelAlreadyPassed]);

  const safeStepIndex = Math.max(0, Math.min(stepIndex, steps.length - 1));
  const currentStep = steps[safeStepIndex] ?? steps[0];
  const nextStep = steps[safeStepIndex + 1];
  const isLastStep = safeStepIndex >= steps.length - 1;
  const activeDraft = drafts[level.id] ?? challenge.starterCode;

  const traceLines = useMemo(
    () => (steps[0]?.code ? steps[0].code.split('\n') : []),
    [steps]
  );

  const safeLine = Math.max(1, Math.min(walkthroughLine, Math.max(1, traceLines.length)));

  // Simulate variables and printed output up to walkthroughLine
  const { liveVars, liveOutput } = useMemo(() => {
    const vars = new Map<string, string>();
    const out: string[] = [];
    const limit = Math.min(walkthroughLine, traceLines.length);

    for (let i = 0; i < limit; i++) {
      const raw = traceLines[i] ?? '';
      const l = raw.replace(/\/\/.*$/, '').trim();
      if (!l) continue;

      // Variable declaration with initialization
      const initDecl = l.match(/^(?:const\s+)?(?:int|double|float|char|bool|auto)\s+([a-zA-Z_]\w*)\s*=\s*([^;]+);/);
      if (initDecl) {
        vars.set(initDecl[1], evalSimpleExpr(initDecl[2], vars));
        continue;
      }

      // Uninitialized variable declaration
      const uninitDecl = l.match(/^(?:int|double|float|char|bool)\s+([a-zA-Z_]\w*)\s*;/);
      if (uninitDecl) {
        vars.set(uninitDecl[1], '?');
        continue;
      }

      // std::cin >> var;
      const cinMatch = l.match(/std::cin\s*>>\s*([a-zA-Z_]\w*)/);
      if (cinMatch) {
        vars.set(cinMatch[1], '<input>');
        continue;
      }

      // std::cout << ...;
      const coutIdx = l.indexOf('std::cout');
      if (coutIdx !== -1) {
        const afterCout = l.slice(coutIdx + 'std::cout'.length).replace(/;\s*$/, '');
        const parts = afterCout.split('<<').map((p) => p.trim()).filter(Boolean);
        for (const part of parts) {
          const strMatch = part.match(/^"([^"]*)"$/);
          if (strMatch) {
            out.push(strMatch[1]);
          } else if (part === 'std::endl') {
            out.push('\\n');
          } else if (vars.has(part)) {
            out.push(vars.get(part)!);
          } else if (/^-?\d+(?:\.\d+)?$/.test(part)) {
            out.push(part);
          }
        }
      }
    }

    return {
      liveVars: [...vars.entries()].slice(0, 4),
      liveOutput: out.join('').replace(/\\n/g, '\n'),
    };
  }, [traceLines, walkthroughLine]);

  const execStatus = useMemo(() => {
    const limit = Math.min(walkthroughLine, traceLines.length);
    const hasReturned = traceLines
      .slice(0, limit)
      .some((line) => line.trim().startsWith('return 0;'));
    if (hasReturned) return { label: 'Exited (0)', tone: 'sage' as const };
    if (walkthroughLine === 1) return { label: 'Starting', tone: 'amber' as const };
    return { label: `Running L${walkthroughLine}`, tone: 'sky' as const };
  }, [traceLines, walkthroughLine]);

  // Auto-play line-by-line execution synced with ExecutionFlowDiagram
  useEffect(() => {
    if (!isPlaying || currentStep.id !== 'trace' || traceLines.length === 0) return;
    const timer = window.setInterval(() => {
      setWalkthroughLine((prev) => {
        if (prev >= traceLines.length) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1350);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentStep.id, traceLines.length]);

  const activePipelineStage = Math.min(
    3,
    Math.floor(((walkthroughLine - 1) / Math.max(1, traceLines.length)) * 4)
  );

  // ArrowLeft / ArrowRight step navigation when not typing in editor
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.key === 'ArrowRight' && stepIndex < steps.length - 1) {
        soundEngine.tap();
        setStepIndex((s) => s + 1);
      } else if (e.key === 'ArrowLeft' && stepIndex > 0) {
        soundEngine.tap();
        setStepIndex((s) => s - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepIndex, steps.length]);

  const handleCodePass = () => {
    setCodePassed(true);
    completeLevel(level.id, 100, level.xpReward, 1, 1);
  };

  const handleSkipLesson = () => {
    markLevelSkipped(level.id);
    if (nextLevel) onSelectLevel(nextLevel);
  };

  const badgeStyle = TONE_MAP[currentStep.badgeTone];
  const calloutStyle = TONE_MAP[currentStep.calloutTone];

  return (
    <div className="flex-1 min-w-0 flex flex-col xl:flex-row gap-4 px-4 sm:px-6 py-3 w-full max-w-[1720px] mx-auto">
      {/* CENTER WORKSPACE COLUMN */}
      <section className="flex-1 min-w-0 flex flex-col gap-3">
        {/* Clean Editorial Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono text-xs mb-1.5 flex items-center gap-2 flex-wrap">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-[#fffdf8]"
                style={{
                  backgroundColor: world?.color ?? '#d94e28',
                  border: '1px solid #1c1915',
                }}
              >
                Chapter {String(level.worldId).padStart(2, '0')} · {level.order}/{world?.levels.length ?? 4}
              </span>
              <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                {world?.title}
              </span>
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                style={{
                  backgroundColor: 'var(--accent-sage-soft)',
                  borderColor: 'var(--accent-sage-border)',
                  color: 'var(--accent-sage)',
                }}
              >
                {level.difficulty}
              </span>
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                style={{
                  backgroundColor: 'var(--accent-amber-soft)',
                  borderColor: 'var(--accent-amber-border)',
                  color: 'var(--accent-amber)',
                }}
              >
                <Clock className="w-2.5 h-2.5" />
                5m
              </span>
            </div>
            <h1 className="font-bold text-3xl sm:text-[34px] leading-[1.08]" style={{ color: 'var(--text-primary)' }}>
              {level.title}
            </h1>
            <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
              {level.description}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleSkipLesson}
              className="btn-web py-1.5 px-3 text-xs"
              title="Skip this lesson and move forward"
            >
              <FastForward className="w-3.5 h-3.5" />
              Skip
            </button>
          </div>
        </div>

        {/* CENTER INTERACTIVE STAGE — Rock-steady outer frame, smooth inner spring transition */}
        <div className="blueprint-stage flex flex-col xl:min-h-[430px]">
          {/* Warm Vermilion Top Accent Bar */}
          <div
            className="h-1 w-full shrink-0"
            style={{ backgroundColor: '#d94e28' }}
          />
          <AnimatePresence mode="wait">
          <motion.div
            key={`${level.id}-${safeStepIndex}`}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="p-4 sm:p-5 flex-1 flex flex-col justify-start"
          >
          {/* STAGE: Visual Trace (Clean Code + Live State + optional MemoryDiagram) */}
          {currentStep.id === 'trace' && traceLines.length > 0 && (
            <div className="flex flex-col gap-3">
              {/* Stepper Controls */}
              <div className="flex items-center justify-between gap-2 flex-nowrap">
                <span className="font-mono text-[11px] font-semibold truncate hidden sm:inline" style={{ color: 'var(--text-secondary)' }}>
                  Step or hover any line to trace
                </span>
                <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.tap();
                      if (!isPlaying && safeLine >= traceLines.length) {
                        setWalkthroughLine(1);
                      }
                      setIsPlaying((p) => !p);
                    }}
                    className={isPlaying ? 'btn-web py-1 px-2.5 text-xs' : 'btn-sage py-1 px-2.5 text-xs'}
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    disabled={safeLine <= 1}
                    onClick={() => {
                      soundEngine.tap();
                      setIsPlaying(false);
                      setWalkthroughLine((l) => Math.max(1, Math.min(l, traceLines.length) - 1));
                    }}
                    className="btn-web py-1 px-2.5 text-xs"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Prev
                  </button>
                  <span
                    className="font-mono text-xs font-bold px-2 py-1 rounded border"
                    style={{
                      backgroundColor: 'var(--bg-surface-muted)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    L{safeLine} / {traceLines.length}
                  </span>
                  <button
                    type="button"
                    disabled={safeLine >= traceLines.length}
                    onClick={() => {
                      soundEngine.tokenPlace(safeLine);
                      setIsPlaying(false);
                      setWalkthroughLine((l) => Math.min(traceLines.length, l + 1));
                    }}
                    className="btn-brand py-1 px-3 text-xs"
                  >
                    Next Line
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Scientifically Accurate Pipeline — ONLY when genuinely helpful */}
              {shouldShowPipeline(level.id, Boolean(currentStep.memory)) && (
                <ExecutionFlowDiagram
                  worldId={level.worldId}
                  activeStage={activePipelineStage}
                  isPlaying={isPlaying}
                />
              )}

              {/* Execution Line Stepper Pills + Progress */}
              <div className="flex flex-wrap items-center gap-1.5">
                {traceLines.map((_, i) => {
                  const ln = i + 1;
                  const active = ln === walkthroughLine;
                  const passed = ln < walkthroughLine;
                  return (
                    <button
                      key={ln}
                      type="button"
                      onClick={() => {
                        soundEngine.tap();
                        setWalkthroughLine(ln);
                      }}
                      className="font-mono text-[10px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? '#d94e28'
                          : passed
                          ? 'var(--accent-sage-soft)'
                          : 'var(--bg-elevated)',
                        borderColor: active
                          ? '#1c1915'
                          : passed
                          ? 'var(--accent-sage-border)'
                          : 'var(--border-hairline)',
                        color: active
                          ? '#fffdf8'
                          : passed
                          ? 'var(--accent-sage)'
                          : 'var(--text-muted)',
                      }}
                    >
                      L{ln}
                    </button>
                  );
                })}
              </div>

              {/* Code + Live Console beside MemoryDiagram only (keeps Guess the Output cleanly below!) */}
              <div
                className={
                  currentStep.memory
                    ? 'grid xl:grid-cols-[1.12fr_1fr] gap-4 items-start'
                    : 'flex flex-col gap-3.5'
                }
              >
                <div className="flex flex-col gap-3.5 min-w-0">
                  {/* Real C++ Code Block */}
                  <CodeBlock
                    code={currentStep.code ?? ''}
                    title={`${level.id.replace('-', '_')}.cpp`}
                    selectableLines
                    activeLine={walkthroughLine}
                    onHoverLine={(ln) => {
                      if (ln !== null) {
                        setIsPlaying(false);
                        setWalkthroughLine(ln);
                      }
                    }}
                    onSelectLine={(ln) => {
                      soundEngine.tap();
                      setIsPlaying(false);
                      setWalkthroughLine(ln);
                    }}
                    copyable
                  />

                  {/* Live Line Action Card (fixed min-height to prevent layout shift) */}
                  <div
                    className="rounded-lg px-4 py-2.5 text-sm border flex items-start gap-3 min-h-[46px] overflow-hidden"
                    style={{
                      backgroundColor: 'var(--accent-sky-soft)',
                      borderColor: 'var(--accent-sky-border)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={safeLine}
                        initial={{ opacity: 0, x: 10, scale: 0.98 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                        className="flex items-start gap-3 w-full"
                      >
                        <span
                          className="font-mono text-[11px] font-bold px-2 py-0.5 rounded shrink-0 mt-0.5"
                          style={{ backgroundColor: '#1d4e89', color: '#fffdf8' }}
                        >
                          Line {safeLine}
                        </span>
                        <span className="leading-snug">
                          {explainCppLine(traceLines[safeLine - 1] ?? '')}
                        </span>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Always-Visible Live Execution Console */}
                  <div
                    className="rounded-xl border overflow-hidden"
                    style={{
                      backgroundColor: '#faf6ed',
                      borderColor: '#dad0bc',
                    }}
                  >
                    <div
                      className="px-3.5 py-2 border-b flex items-center justify-between gap-2 font-mono text-[11px]"
                      style={{ borderColor: '#e2d9c6', backgroundColor: '#f3ede0' }}
                    >
                      <span className="flex items-center gap-1.5 font-bold" style={{ color: '#1c1915' }}>
                        <Terminal className="w-3.5 h-3.5" style={{ color: '#d94e28' }} />
                        Live Execution State
                      </span>
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={execStatus.label}
                          initial={{ opacity: 0, scale: 0.82, y: -3 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                          style={{
                            backgroundColor:
                              execStatus.tone === 'sage'
                                ? 'var(--accent-sage-soft)'
                                : execStatus.tone === 'amber'
                                ? 'var(--accent-amber-soft)'
                                : 'var(--accent-sky-soft)',
                            borderColor:
                              execStatus.tone === 'sage'
                                ? 'var(--accent-sage-border)'
                                : execStatus.tone === 'amber'
                                ? 'var(--accent-amber-border)'
                                : 'var(--accent-sky-border)',
                            color:
                              execStatus.tone === 'sage'
                                ? 'var(--accent-sage)'
                                : execStatus.tone === 'amber'
                                ? 'var(--accent-amber)'
                                : 'var(--accent-sky)',
                          }}
                        >
                          {execStatus.label}
                        </motion.span>
                      </AnimatePresence>
                    </div>

                    <div className="p-2.5 grid sm:grid-cols-2 gap-2.5">
                      {/* Output Screen */}
                      <div className="flex flex-col gap-1">
                        <span
                          className="font-mono text-[10px] font-bold uppercase tracking-widest px-0.5"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          Output Screen
                        </span>
                        <div
                          className="rounded-lg px-3 py-2 font-mono text-xs border flex items-center gap-2 min-h-[38px] overflow-hidden"
                          style={{
                            backgroundColor: '#181613',
                            borderColor: liveOutput ? '#198754' : '#36312a',
                            color: liveOutput ? '#86d69d' : '#8a8275',
                          }}
                        >
                          <span className="text-[#f5b942] shrink-0 self-start">&gt;</span>
                          <AnimatePresence mode="wait">
                            <motion.span
                              key={liveOutput || 'empty'}
                              initial={{ opacity: 0, y: 5, scale: 0.96 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                              className={liveOutput ? 'font-bold text-[#fffdf8] whitespace-pre-line' : 'italic'}
                            >
                              {liveOutput || 'Waiting for output…'}
                            </motion.span>
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Memory */}
                      <div className="flex flex-col gap-1">
                        <span
                          className="font-mono text-[10px] font-bold uppercase tracking-widest px-0.5"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          Memory
                        </span>
                        <div
                          className="rounded-lg px-3 py-2 font-mono text-xs border flex items-center gap-2 flex-wrap min-h-[38px]"
                          style={{
                            backgroundColor: '#fffdf8',
                            borderColor: '#dad0bc',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {liveVars.length > 0 ? (
                            <AnimatePresence initial={false}>
                              {liveVars.map(([name, val]) => (
                                <motion.span
                                  key={`${name}-${val}`}
                                  layout
                                  initial={{ opacity: 0, scale: 0.72, y: 4 }}
                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.75 }}
                                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                                  className="px-2 py-0.5 rounded border text-[11px] font-bold"
                                  style={{
                                    backgroundColor: 'var(--accent-sky-soft)',
                                    borderColor: 'var(--accent-sky-border)',
                                    color: 'var(--accent-sky)',
                                  }}
                                >
                                  {name} = {val}
                                </motion.span>
                              ))}
                            </AnimatePresence>
                          ) : (
                            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                              No variables declared yet
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Companion Slot: MemoryDiagram only */}
                {currentStep.memory && (
                  <div className="flex flex-col gap-3 min-w-0">
                    <MemoryDiagram
                      data={currentStep.memory}
                      activeLine={safeLine}
                      traceLines={traceLines}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* DEDICATED STAGE: Guess the Output (Focused, Zero Scroll!) */}
          {currentStep.id === 'guess' && currentStep.guessOutput && (
            <div className="flex flex-col gap-4 animate-pop-in">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  className="font-mono text-[11px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: 'var(--accent-amber-soft)',
                    borderColor: 'var(--accent-amber-border)',
                    color: 'var(--accent-amber)',
                  }}
                >
                  Quick Check
                </span>
                <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {currentStep.guessOutput.prompt}
                </span>
              </div>

              <CodeBlock
                code={currentStep.guessOutput.code}
                title="guess.cpp"
                showLineNumbers={false}
              />

              <div className="grid sm:grid-cols-2 gap-3">
                {currentStep.guessOutput.options.map((opt, idx) => {
                  const answered = guessPick !== null;
                  const isCorrect = idx === currentStep.guessOutput!.correctIndex;
                  const isPicked = idx === guessPick;
                  const bg = !answered
                    ? '#fffdf8'
                    : isCorrect
                    ? 'var(--accent-sage-soft)'
                    : isPicked
                    ? 'var(--accent-coral-soft)'
                    : '#fffdf8';
                  const border = !answered
                    ? '#1c1915'
                    : isCorrect
                    ? 'var(--accent-sage)'
                    : isPicked
                    ? 'var(--accent-coral)'
                    : 'var(--border-hairline)';
                  const color = !answered
                    ? 'var(--text-primary)'
                    : isCorrect
                    ? 'var(--accent-sage)'
                    : isPicked
                    ? 'var(--accent-coral)'
                    : 'var(--text-muted)';

                  return (
                    <motion.button
                      key={idx}
                      type="button"
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 440, damping: 28 }}
                      onClick={() => {
                        setGuessPick(idx);
                        if (idx === currentStep.guessOutput!.correctIndex) {
                          soundEngine.correct(2);
                        } else {
                          soundEngine.wrong();
                        }
                      }}
                      className="p-4 rounded-xl border font-mono text-sm text-left whitespace-pre-line cursor-pointer transition-colors"
                      style={{
                        backgroundColor: bg,
                        borderColor: border,
                        color,
                        borderWidth: '1.5px',
                        boxShadow: answered ? 'none' : '2px 2px 0 0 #1c1915',
                        fontWeight: 700,
                      }}
                    >
                      {opt}
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence>
              {guessPick !== null && (
                <motion.div
                  key={guessPick}
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                  className="rounded-xl px-4 py-3 text-sm border"
                  style={{
                    backgroundColor:
                      guessPick === currentStep.guessOutput.correctIndex
                        ? 'var(--accent-sage-soft)'
                        : 'var(--accent-coral-soft)',
                    borderColor:
                      guessPick === currentStep.guessOutput.correctIndex
                        ? 'var(--accent-sage-border)'
                        : 'var(--accent-coral-border)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <strong
                    style={{
                      color:
                        guessPick === currentStep.guessOutput.correctIndex
                          ? 'var(--accent-sage)'
                          : 'var(--accent-coral)',
                    }}
                  >
                    {guessPick === currentStep.guessOutput.correctIndex
                      ? 'Spot on! '
                      : 'Not quite — '}
                  </strong>
                  {currentStep.guessOutput.explanation}
                </motion.div>
              )}
              </AnimatePresence>
            </div>
          )}

          {/* STAGE: Avoid (✗) vs Prefer (✓) Comparison */}
          {currentStep.id === 'pitfall' && (
            <div className="grid md:grid-cols-2 gap-3.5 animate-pop-in">
              <div
                className="rounded-xl border overflow-hidden flex flex-col"
                style={{ borderColor: 'var(--accent-coral-border)', backgroundColor: '#171614' }}
              >
                <div
                  className="px-3.5 py-2 border-b flex items-center gap-2 font-mono text-xs font-bold"
                  style={{
                    backgroundColor: 'rgba(248, 113, 113, 0.12)',
                    borderColor: 'rgba(248, 113, 113, 0.3)',
                    color: '#f87171',
                  }}
                >
                  <X className="w-4 h-4" />
                  {currentStep.bugLine
                    ? `Avoid (line ${currentStep.bugLine})`
                    : 'Avoid'}
                </div>
                <div className="p-2 flex-1">
                  <CodeBlock
                    code={currentStep.avoidCode ?? ''}
                    title="avoid.cpp"
                    wrongBugLine={currentStep.bugLine ?? null}
                    explainLine={explainCppLine}
                  />
                </div>
              </div>

              <div
                className="rounded-xl border overflow-hidden flex flex-col"
                style={{ borderColor: 'var(--accent-sage-border)', backgroundColor: '#171614' }}
              >
                <div
                  className="px-3.5 py-2 border-b flex items-center gap-2 font-mono text-xs font-bold"
                  style={{
                    backgroundColor: 'rgba(74, 222, 128, 0.12)',
                    borderColor: 'rgba(74, 222, 128, 0.3)',
                    color: '#4ade80',
                  }}
                >
                  <Check className="w-4 h-4" />
                  Prefer (Modern C++20)
                </div>
                <div className="p-2 flex-1">
                  <CodeBlock
                    code={currentStep.preferCode ?? challenge.solution}
                    title="prefer.cpp"
                    copyable
                    explainLine={explainCppLine}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STAGE: Live C++ Code Editor (Draft Persisted Per Lesson) */}
          {currentStep.id === 'code-lab' && (
            <div className="flex flex-col gap-3.5">
              <CodeEditorStage
                levelId={level.id}
                challenge={challenge}
                draftCode={activeDraft}
                onChangeCode={(next) =>
                  setDrafts((prev) => ({ ...prev, [level.id]: next }))
                }
                onPass={handleCodePass}
              />

              {codePassed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                  className="rounded-xl px-4 py-3 border flex flex-wrap items-center justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--accent-sage-soft)',
                    borderColor: 'var(--accent-sage-border)',
                  }}
                >
                  <div className="flex items-center gap-2 text-sm font-display font-bold" style={{ color: 'var(--accent-sage)' }}>
                    <Check className="w-4 h-4 stroke-[3]" />
                    Lesson cleared — ready for the next step!
                  </div>
                  {nextLevel && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.tap();
                        onSelectLevel(nextLevel);
                      }}
                      className="btn-brand py-1.5 px-4 text-xs"
                    >
                      Continue to {nextLevel.shortTitle}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </motion.div>
              )}
            </div>
          )}
          </motion.div>
          </AnimatePresence>
        </div>

        {/* SEGMENTED STAGE BAR (3 or 4 focused stages) */}
        <div className="studio-card p-1.5">
          <div className={`grid gap-1.5 ${steps.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
            {steps.map((st, idx) => {
              const isCurrent = idx === safeStepIndex;
              const isPast = idx < safeStepIndex || (st.isCodeChallenge && codePassed);
              return (
                <motion.button
                  key={st.id}
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                  onClick={() => {
                    soundEngine.tap();
                    setStepIndex(idx);
                  }}
                  className="relative flex items-center gap-2 px-3 py-2 rounded-lg border text-left cursor-pointer"
                  style={{
                    backgroundColor: isPast && !isCurrent ? 'var(--accent-sage-soft)' : 'transparent',
                    borderColor: isPast && !isCurrent ? 'var(--accent-sage-border)' : 'transparent',
                  }}
                >
                  {isCurrent && (
                    <motion.div
                      layoutId="active-stage-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 rounded-lg pointer-events-none"
                      style={{
                        backgroundColor: 'var(--accent-brand-soft)',
                        border: '1.5px solid var(--accent-brand-border)',
                      }}
                    />
                  )}
                  <span
                    className="relative z-10 w-6 h-6 rounded-md flex items-center justify-center font-mono text-[11px] font-bold shrink-0"
                    style={{
                      backgroundColor: isCurrent
                        ? '#d94e28'
                        : isPast
                        ? '#157347'
                        : 'var(--bg-surface-muted)',
                      color: isCurrent || isPast ? '#fffdf8' : 'var(--text-muted)',
                      border: isCurrent || isPast ? '1px solid #1a1916' : 'none',
                    }}
                  >
                    {isPast && !isCurrent ? <Check className="w-3.5 h-3.5" /> : `0${idx + 1}`}
                  </span>
                  <span
                    className="relative z-10 text-xs font-semibold truncate"
                    style={{
                      color: isCurrent
                        ? 'var(--accent-brand)'
                        : isPast
                        ? 'var(--accent-sage)'
                        : 'var(--text-secondary)',
                    }}
                  >
                    {st.shortLabel}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* RIGHT EXPLANATION & INSPECTOR COLUMN (Locked height so Back/Next NEVER move!) */}
      <aside className="w-full xl:w-[320px] 2xl:w-[350px] shrink-0 flex flex-col xl:sticky xl:top-[76px] xl:self-start">
        <div className="studio-card p-4 sm:p-5 flex flex-col xl:h-[490px]">
          {/* Fixed Top Step Header */}
          <div className="flex items-center justify-between gap-2 shrink-0 pb-3">
            <span
              className="font-mono text-[11px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Step {safeStepIndex + 1} / {steps.length}
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border"
                key={`${level.id}-${safeStepIndex}-badge`}
                initial={{ opacity: 0, scale: 0.78 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 440, damping: 26 }}
                style={{
                  backgroundColor: badgeStyle.bg,
                  borderColor: badgeStyle.border,
                  color: badgeStyle.color,
                }}
              >
                {currentStep.badge}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Scrollable Middle Explanation Content */}
          <AnimatePresence mode="wait">
          <motion.div
            key={`${level.id}-${safeStepIndex}-body`}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="flex-1 overflow-y-auto pr-1 space-y-3.5"
          >
            <div>
              <h2 className="font-display font-bold text-lg leading-snug mb-2">
                {currentStep.title}
              </h2>
              <div className="space-y-2 text-[13.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {currentStep.paragraphs.map((p, i) => (
                  <p key={i} className="m-0">
                    {p}
                  </p>
                ))}
              </div>
            </div>

            {/* Semantic Callout Box */}
            <div
              className="rounded-lg p-3.5 border text-xs leading-relaxed"
              style={{
                backgroundColor: calloutStyle.bg,
                borderColor: calloutStyle.border,
              }}
            >
              <div
                className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider mb-1"
                style={{ color: calloutStyle.color }}
              >
                {currentStep.calloutTone === 'coral' ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : currentStep.calloutTone === 'lavender' ? (
                  <Sparkles className="w-3.5 h-3.5" />
                ) : (
                  <Info className="w-3.5 h-3.5" />
                )}
                {currentStep.calloutTitle}
              </div>
              <div style={{ color: 'var(--text-primary)' }}>{currentStep.calloutText}</div>
            </div>

            {/* Colorized WHAT CHANGED / CODE REQUIREMENTS */}
            {currentStep.whatChanged && currentStep.whatChanged.length > 0 && (
              <div>
                <div
                  className="font-mono text-[10px] font-bold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {currentStep.isCodeChallenge ? 'Code Requirements' : 'What Changed'}
                </div>
                <ul className="m-0 p-0 list-none space-y-2 font-mono text-[11.5px]">
                  {currentStep.whatChanged.map((item, idx) => (
                    <React.Fragment key={idx}>{renderDiffBadge(item)}</React.Fragment>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
          </AnimatePresence>

          {/* Pinned Bottom Back / Next Step Navigation Footer (NEVER jumps!) */}
          <div className="mt-auto pt-4 shrink-0 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeStepIndex === 0}
                onClick={() => {
                  soundEngine.tap();
                  setStepIndex((s) => Math.max(0, s - 1));
                }}
                className="btn-web py-2 px-3 text-xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              {!isLastStep && nextStep ? (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.tap();
                    setStepIndex((s) => Math.min(steps.length - 1, s + 1));
                  }}
                  className="btn-brand flex-1 py-2 px-3 text-xs"
                >
                  Next: {nextStep.shortLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : nextLevel ? (
                <button
                  type="button"
                  onClick={() => {
                    if (!codePassed && !progress.completedLevels[level.id]) {
                      markLevelSkipped(level.id);
                    } else {
                      soundEngine.tap();
                    }
                    onSelectLevel(nextLevel);
                  }}
                  className="btn-brand flex-1 py-2 px-3 text-xs"
                >
                  Next: {nextLevel.shortTitle}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : !codePassed && !progress.completedLevels[level.id] ? (
                <button
                  type="button"
                  onClick={() => markLevelSkipped(level.id)}
                  className="btn-brand flex-1 py-2 px-3 text-xs"
                >
                  Mark Complete
                  <Check className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="font-mono text-xs font-bold ml-auto" style={{ color: 'var(--accent-sage)' }}>
                  Complete!
                </span>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
