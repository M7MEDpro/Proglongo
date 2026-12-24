import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Lightbulb, Play, RotateCcw, X } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import type { Step } from '../../data/lessons/types';
import { runCpp, type RunResult } from '../../engine/cpp/run';
import type { Text } from '../../engine/cpp/text';
import { assemble, judge, tidy, type Verdict } from '../../engine/judge';
import { CodePad } from './CodePad';
import { Inline, RichText } from './RichText';
import { DiagnosticCard, Memory, Screen, Stepper, VerdictCard } from './RunView';
import { plain, UI, useLang } from './ui';

type StepOf<K extends Step['kind']> = Extract<Step, { kind: K }>;

export interface StepProps<K extends Step['kind']> {
  step: StepOf<K>;
  solved: boolean;
  onSolved: () => void;
}

/** On narrow screens the result is below the code, so bring it into view after each run. */
const Side: React.FC<{ result?: unknown; children: React.ReactNode }> = ({ result, children }) => {
  const box = useRef<HTMLDivElement>(null);
  const first = useRef(result);
  useEffect(() => {
    if (result && result !== first.current) box.current?.scrollIntoView({ block: 'nearest' });
  }, [result]);
  return (
    <div ref={box} className="lesson-col lesson-side">
      {children}
    </div>
  );
};

const Good: React.FC<{ text: Text }> = ({ text }) => (
  <div className="note note-sage animate-pop-in" role="status">
    <div className="note-title">
      <Check className="w-4 h-4 shrink-0" />
      <Inline text={UI.correct} />
    </div>
    <RichText text={text} />
  </div>
);

const Keyboard: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
  <label className="keyboard-box">
    <span>
      <Inline text={UI.keyboard} />
    </span>
    <textarea
      dir="ltr"
      rows={Math.max(1, Math.min(4, value.split('\n').length))}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      spellCheck={false}
      autoCapitalize="off"
      autoComplete="off"
    />
  </label>
);

/** The right-hand side: walk through the run, with the screen and the memory at that moment. */
const Bench: React.FC<{ run: RunResult | null; at: number; onMove: (at: number) => void; focusNext?: boolean }> = ({
  run,
  at,
  onMove,
  focusNext,
}) => {
  const now = run?.steps[at];
  return (
    <div className="bench">
      {run && run.steps.length > 0 && <Stepper run={run} at={at} onMove={onMove} focusNext={focusNext} />}
      <Screen text={now?.output ?? ''} idle={!run} />
      {run && run.steps.length > 0 && <Memory step={now} before={run.steps[at - 1]?.files} />}
    </div>
  );
};

/* ---------- Watch, and ideas that come with code ---------- */

export const WatchStep: React.FC<StepProps<'watch' | 'idea'> & { code: string }> = ({ step, code, onSolved }) => {
  const [typed, setTyped] = useState((step.kind === 'watch' && step.input) || '');
  const [run, setRun] = useState<RunResult | null>(null);
  const [at, setAt] = useState(0);
  const [finished, setFinished] = useState(false);
  const { lang } = useLang();

  const move = (to: number, r = run) => {
    setAt(to);
    if (r && to >= r.steps.length - 1) {
      setFinished(true);
      onSolved();
    }
  };
  const start = () => {
    soundEngine.tap();
    const r = runCpp(code, typed);
    setRun(r);
    move(0, r);
  };

  return (
    <div className="lesson-grid">
      <div className="lesson-col lesson-main">
        <RichText text={step.body} />
        <CodePad code={code.trimEnd()} active={run?.steps[at]} error={run?.error} onRun={start} label={plain(step.title[lang])} />
        {step.kind === 'watch' && step.input !== undefined && (
          <Keyboard
            value={typed}
            onChange={(v) => {
              setTyped(v);
              setRun(null);
            }}
          />
        )}
        <div className="lesson-actions">
          <button type="button" className={run ? 'btn-web' : 'btn-brand'} onClick={start}>
            <Play className="w-3.5 h-3.5" />
            <Inline text={run ? UI.runAgain : UI.run} />
          </button>
        </div>
        {finished && step.after && (
          <div className="note note-sky animate-pop-in" role="status">
            <RichText text={step.after} />
          </div>
        )}
      </div>
      <Side result={run}>
        {run?.error && <DiagnosticCard d={run.error} />}
        <Bench key={run ? 'run' : 'idle'} run={run} at={at} onMove={move} focusNext />
      </Side>
    </div>
  );
};

/* ---------- Take a line apart ---------- */

export const AnatomyStep: React.FC<StepProps<'anatomy'>> = ({ step, solved, onSolved }) => {
  const [open, setOpen] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>(() => (solved ? step.parts.map((_, i) => i) : []));
  const part = open === null ? undefined : step.parts[open];

  const pick = (i: number) => {
    soundEngine.tap();
    setOpen(i);
    if (seen.includes(i)) return;
    const next = [...seen, i];
    setSeen(next);
    if (next.length === step.parts.length) onSolved();
  };

  return (
    <div className="lesson-col max-w-3xl">
      <RichText text={step.body} />
      <div dir="ltr" className="anatomy" data-stacked={step.stacked || undefined}>
        {step.parts.map((x, i) => (
          <button key={i} type="button" aria-pressed={open === i} data-seen={seen.includes(i) || undefined} onClick={() => pick(i)}>
            {step.stacked ? x.code.replace(/\s+$/, '') : x.code}
          </button>
        ))}
      </div>
      <div className="anatomy-says" aria-live="polite">
        {part ? (
          <>
            <h3>
              <Inline text={part.name} />
            </h3>
            <RichText text={part.says} />
          </>
        ) : (
          <p className="opacity-70">
            <Inline text={UI.pointer} />
          </p>
        )}
      </div>
      <p className="lesson-count">
        {seen.length} / {step.parts.length} <Inline text={UI.opened} />
      </p>
    </div>
  );
};

/* ---------- Guess first, then see ---------- */

const NOTHING: RunResult = { ok: true, output: '', steps: [], warnings: [], readsInput: false };

export const PredictStep: React.FC<StepProps<'predict'>> = ({ step, solved, onSolved }) => {
  const [pick, setPick] = useState<number | null>(solved ? step.answer : null);
  const run = useMemo(() => (step.shown ? NOTHING : runCpp(step.code, step.input)), [step]);
  const [at, setAt] = useState(Math.max(0, run.steps.length - 1));
  const { lang } = useLang();
  const right = pick === step.answer;

  const choose = (i: number) => {
    if (right) return;
    setPick(i);
    if (i === step.answer) {
      soundEngine.correct(1);
      onSolved();
    } else {
      soundEngine.wrong();
    }
  };

  return (
    <div className="lesson-grid">
      <div className="lesson-col lesson-main">
        <RichText text={step.body} />
        <CodePad
          code={step.code.trimEnd()}
          active={right ? run.steps[at] : undefined}
          error={right ? run.error : undefined}
          label={plain(step.title[lang])}
        />
        {step.input !== undefined && (
          <p className="text-sm">
            <Inline text={UI.withInput} />{' '}
            <code dir="ltr" className="inline-code whitespace-pre-wrap">
              {step.input}
            </code>
          </p>
        )}
      </div>
      <Side>
        <div className="options">
          {step.options.map((o, i) => (right && i !== step.answer ? null : (
            <button
              key={i}
              type="button"
              aria-pressed={pick === i}
              data-state={pick === i ? (i === step.answer ? 'right' : 'wrong') : undefined}
              onClick={() => choose(i)}
            >
              {o.screen !== undefined ? <pre dir="ltr">{o.screen}</pre> : <Inline text={o.label!} />}
              {pick === i && (i === step.answer ? <Check className="w-4 h-4 shrink-0" /> : <X className="w-4 h-4 shrink-0" />)}
            </button>
          )))}
        </div>
        {pick !== null &&
          (right ? (
            <Good text={step.options[pick].why} />
          ) : (
            <div className="note note-amber" role="status">
              <div className="note-title">
                <Inline text={UI.notThat} />
              </div>
              <RichText text={step.options[pick].why} />
            </div>
          ))}
        {right && run.error && <DiagnosticCard d={run.error} />}
        {right && run.steps.length > 0 && <Bench run={run} at={at} onMove={setAt} />}
      </Side>
    </div>
  );
};

/* ---------- Put the pieces in order ---------- */

/** Same shuffle every time, so pieces do not move when the page reloads. */
function shuffled(n: number, solvedOrder: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  let seed = n * 7919 + 17;
  for (let i = n - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const solvedAlready = order.filter((i) => i < solvedOrder).every((v, i) => v === i);
  return solvedAlready ? order.reverse() : order;
}

export const ArrangeStep: React.FC<StepProps<'arrange'>> = ({ step, solved, onSolved }) => {
  const { dir } = useLang();
  const all = useMemo(() => [...step.pieces, ...(step.extras ?? [])], [step]);
  const pile = useMemo(() => shuffled(all.length, step.pieces.length), [all, step]);
  const [placed, setPlaced] = useState<number[]>(() => (solved ? step.pieces.map((_, i) => i) : []));
  const [run, setRun] = useState<RunResult | null>(null);
  const [passed, setPassed] = useState(solved);
  const [at, setAt] = useState(0);

  const change = (next: number[]) => {
    soundEngine.tokenPlace(next.length);
    setPlaced(next);
    setRun(null);
    setPassed(false);
  };
  const check = () => {
    const r = runCpp(assemble(step, placed.map((i) => all[i])), step.input);
    const goal = runCpp(assemble(step, step.pieces), step.input);
    const ok = !r.error && tidy(r.output) === tidy(goal.output);
    setRun(r);
    setAt(Math.max(0, r.steps.length - 1));
    setPassed(ok);
    if (ok) {
      soundEngine.correct(1);
      onSolved();
    } else {
      soundEngine.wrong();
    }
  };

  return (
    <div className="lesson-grid">
      <div className="lesson-col lesson-main">
        <RichText text={step.body} />
        <div className="arrange" dir="ltr">
          {step.before.trim() && <pre>{step.before.trimEnd()}</pre>}
          <div className="arrange-slot" data-lines={step.lines || undefined}>
            {placed.length === 0 && (
              <span className="screen-empty" dir={dir}>
                <Inline text={UI.tapPieces} />
              </span>
            )}
            {placed.map((i, n) => (
              <button key={i} type="button" className="piece" onClick={() => change(placed.filter((_, k) => k !== n))}>
                {all[i]}
              </button>
            ))}
          </div>
          {step.after.trim() && <pre>{step.after.replace(/^\n/, '').trimEnd()}</pre>}
        </div>
        <div className="arrange-pile" dir="ltr">
          {pile.map((i) => (
            <button key={i} type="button" className="piece" disabled={placed.includes(i)} onClick={() => change([...placed, i])}>
              {all[i]}
            </button>
          ))}
        </div>
        <div className="lesson-actions">
          <button type="button" className={passed ? 'btn-web' : 'btn-brand'} disabled={placed.length === 0} onClick={check}>
            <Play className="w-3.5 h-3.5" />
            <Inline text={UI.check} />
          </button>
          <button type="button" className="btn-web" disabled={placed.length === 0} onClick={() => change([])}>
            <Inline text={UI.clear} />
          </button>
        </div>
      </div>
      <Side result={run}>
        {passed && <Good text={step.done} />}
        {run?.error && <DiagnosticCard d={run.error} />}
        {run && !run.error && !passed && (
          <div className="note note-amber" role="status">
            <Inline text={UI.notYet} />
          </div>
        )}
        {run && run.steps.length > 0 && <Bench run={run} at={at} onMove={setAt} />}
      </Side>
    </div>
  );
};

/* ---------- Write real code ---------- */

interface CodeStepProps extends StepProps<'code'> {
  /** Where this step begins: its own starting code, or the learner's earlier answer. */
  start: string;
  draft?: string;
  onDraft: (code: string | undefined) => void;
}

export const CodeStep: React.FC<CodeStepProps> = ({ step, start, draft, onDraft, onSolved }) => {
  const code = draft ?? start;
  const [typed, setTyped] = useState(step.input ?? '');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  /** The code changed since the last run: keep the message to read, drop the line marks. */
  const [stale, setStale] = useState(false);
  const [at, setAt] = useState(0);
  /** Until the learner steps through the run, the code stays where they were editing. */
  const [moved, setMoved] = useState(false);
  const [hints, setHints] = useState(0);
  const [tried, setTried] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const { lang } = useLang();

  const run = verdict && !stale ? verdict.run : null;
  const readsInput = /\b(cin|getline)\b/.test(code);

  const edit = (next: string | undefined) => {
    onDraft(next);
    setStale(true);
  };
  const go = () => {
    let v = judge(code, step.check, typed);
    if (v.kind === 'pass' && step.check.differentFrom !== undefined && code.trim() === start.trim()) {
      v = { kind: 'same', run: v.run };
    }
    setVerdict(v);
    setStale(false);
    setTried(true);
    setAt(Math.max(0, v.run.steps.length - 1));
    setMoved(false);
    if (v.kind === 'pass') {
      soundEngine.correct(1);
      onSolved();
    } else {
      soundEngine.wrong();
    }
  };

  return (
    <div className="lesson-grid">
      <div className="lesson-col lesson-main">
        <RichText text={step.body} />
        <CodePad code={code} onChange={edit} onRun={go} active={run?.steps[at]} error={run?.error} still={!moved} label={plain(step.title[lang])} />
        {readsInput && (
          <Keyboard
            value={typed}
            onChange={(v) => {
              setTyped(v);
              setStale(true);
            }}
          />
        )}
        <div className="lesson-actions">
          <button type="button" className="btn-brand" onClick={go} title="Ctrl + Enter">
            <Play className="w-3.5 h-3.5" />
            <Inline text={UI.run} />
          </button>
          <button type="button" className="btn-web" disabled={hints >= step.hints.length} onClick={() => setHints(hints + 1)}>
            <Lightbulb className="w-3.5 h-3.5" />
            <Inline text={UI.hint} /> {hints}/{step.hints.length}
          </button>
          <button
            type="button"
            className="btn-web"
            disabled={!tried}
            title={tried ? undefined : UI.solutionLocked[lang]}
            aria-expanded={showAnswer}
            onClick={() => setShowAnswer(!showAnswer)}
          >
            <Inline text={showAnswer ? UI.close : UI.solution} />
          </button>
          <button type="button" className="btn-web" disabled={draft === undefined} onClick={() => edit(undefined)}>
            <RotateCcw className="w-3.5 h-3.5" />
            <Inline text={UI.reset} />
          </button>
        </div>
        {hints > 0 && (
          <ol className="hints">
            {step.hints.slice(0, hints).map((h, i) => (
              <li key={i}>
                <RichText text={h} />
              </li>
            ))}
          </ol>
        )}
        {showAnswer && (
          <div className="note note-sky">
            <p>
              <Inline text={UI.solutionNote} />
            </p>
            <CodePad code={step.solution.trimEnd()} label={UI.solution[lang]} />
          </div>
        )}
      </div>
      <Side result={verdict}>
        {verdict && (
          <div style={{ opacity: stale ? 0.6 : 1 }}>
            {verdict.kind === 'pass' ? <Good text={step.done} /> : <VerdictCard verdict={verdict} typed={typed} />}
          </div>
        )}
        {run && !run.error && run.warnings.map((w, i) => <DiagnosticCard key={i} d={w} />)}
        <Bench
          run={run}
          at={at}
          onMove={(to) => {
            setMoved(true);
            setAt(to);
          }}
        />
      </Side>
    </div>
  );
};
