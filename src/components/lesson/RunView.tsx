import React, { useEffect, useRef } from 'react';
import { AlertTriangle, ArrowRight, ChevronLeft, ChevronRight, Lock, RotateCcw, SkipForward } from 'lucide-react';
import type { Diagnostic } from '../../engine/cpp/errors';
import type { RunResult, TraceItem, TraceStep, TraceVar } from '../../engine/cpp/run';
import type { Verdict } from '../../engine/judge';
import { Inline, RichText } from './RichText';
import { UI, useLang } from './ui';

/* ---------- Screen and memory ---------- */

export const Screen: React.FC<{ text: string; idle?: boolean }> = ({ text, idle }) => {
  const { dir } = useLang();
  const view = useRef<HTMLPreElement>(null);
  // Like a terminal: long output scrolls, and the newest line stays in view.
  useEffect(() => {
    if (view.current) view.current.scrollTop = view.current.scrollHeight;
  }, [text]);
  return (
  <div className="screen-panel">
    <h3>
      <Inline text={UI.screen} />
    </h3>
    <pre ref={view} dir="ltr" aria-live="polite">
      {text || (
        <span className="screen-empty" dir={dir}>
          <Inline text={idle ? UI.pressRun : UI.nothingYet} />
        </span>
      )}
    </pre>
  </div>
  );
};

/** The boxes of an array or a vector with their position numbers. A grid gets one line for each row. */
const Boxes: React.FC<{ items: TraceItem[]; more?: number; loose?: boolean }> = ({ items, more, loose }) => {
  const cell = (x: TraceItem, i: number) => (
    <span key={`${i}-${x.value}`} className="memory-cell" data-changed={x.changed || undefined} data-used={x.used || undefined} data-empty={x.value === '?' || undefined}>
      <span className="memory-cell-value">
        {x.fields?.length
          ? x.fields.map((f) => <span key={f.name} className="memory-part"><i>{f.name}</i>{f.points ?? f.value}</span>)
          : x.value}
      </span>
      {!loose && <span className="memory-cell-at">{i}</span>}
    </span>
  );
  if (items.some((x) => x.items)) {
    return (
      <div className="memory-grid">
        {items.map((row, r) => (
          <div key={r} className="memory-row" data-last={r === items.length - 1 || undefined}>
            <span className="memory-row-at">{r}</span>
            {row.items?.length ? row.items.map(cell) : <span className="memory-none"><Inline text={UI.noItems} /></span>}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="memory-row" data-last>
      {items.length === 0 && <span className="memory-none"><Inline text={UI.noItems} /></span>}
      {items.map(cell)}
      {more && <span className="memory-none">+{more}</span>}
    </div>
  );
};

/** Text with the characters this line used marked. */
const TextValue: React.FC<{ v: TraceVar }> = ({ v }) => {
  // Escapes and letters outside English take more room on screen than one position each.
  if (!v.used || !/^"[ -[\]-~]*"$/.test(v.value)) return <>{v.value}</>;
  return <>{Array.from(v.value, (c, i) => (v.used!.includes(i - 1) ? <mark key={i}>{c}</mark> : c))}</>;
};

/** Restarts the flash when the value changes. Lists flash box by box instead. */
const keyOf = (v: TraceVar) => (v.items || v.fields ? v.name : `${v.name}-${v.value}`);

/** One variable: its type, what is in it, and its name. An object holds boxes of its own. */
const Box: React.FC<{ v: TraceVar }> = ({ v }) => (
  <div className={v.items ? 'memory-box memory-list' : v.fields?.length ? 'memory-box memory-object' : 'memory-box'} data-changed={v.changed || undefined} data-empty={v.value === '?' || undefined}>
    <span className="memory-type">
      {v.isConst && <Lock className="w-2.5 h-2.5" aria-label="const" />}
      {v.type.replace('unsigned long long', 'std::size_t')}
      {v.refTo && !v.type.includes('[]') && '&'}
    </span>
    {v.items ? <Boxes items={v.items} more={v.more} loose={v.loose} /> : v.fields?.length ? (
      <div className="memory-fields">{v.fields.map((f) => <Box key={keyOf(f)} v={f} />)}</div>
    ) : (
      <span className="memory-value" data-address={v.points ? true : undefined}>
        <TextValue v={v} />
      </span>
    )}
    <span className="memory-name">
      {v.name}
      {(v.refTo ?? v.points) && (
        <span className="memory-ref">
          <ArrowRight className="w-3 h-3" />
          {v.refTo ?? v.points}
        </span>
      )}
      {v.address && !v.refTo && <span className="memory-address">{v.address}</span>}
    </span>
  </div>
);

export const Memory: React.FC<{ step?: TraceStep; before?: TraceStep['files'] }> = ({ step, before }) => {
  const all = step?.frames ?? [];
  const running = all[all.length - 1];
  // The running function stays visible even without variables, so a call never looks like nothing happened.
  const frames = all.filter((f) => f.vars.length > 0 || (f === running && all.length > 1));
  const box = useRef<HTMLDivElement>(null);
  const depth = frames.length;
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [depth]);
  return (
    <div className="memory-panel">
      <h3>
        <Inline text={UI.memory} />
      </h3>
      {frames.length === 0 && (
        <p className="memory-empty">
          <Inline text={UI.noVars} />
        </p>
      )}
      <div className="memory-frames" data-deep={depth > 2 || undefined} dir={depth > 2 ? 'ltr' : undefined} ref={box}>
        {frames.map((f, i) => (
          <div key={i} dir="ltr" className="memory-frame" data-waiting={(f !== running && f.fn !== '') || undefined}>
            {all.length > 1 && (
              <span className="memory-fn">
                {f.fn ? `${f.fn}()` : 'global'}
                {f !== running && f.fn !== '' && <span className="memory-wait"> <Inline text={UI.waiting} /></span>}
              </span>
            )}
            <div className="memory-boxes">
              {f.vars.map((v, j) => (
                // A new key on each change restarts the flash.
                <Box key={`${j}-${keyOf(v)}`} v={v} />
              ))}
            </div>
          </div>
        ))}
        {step?.files && (
          <div dir="ltr" className="memory-frame memory-heap">
            <span className="memory-fn memory-title"><Inline text={UI.disk} /></span>
            <div className="memory-boxes">
              {step.files.map((f) => (
                <div key={`${f.name}-${f.text}`} className="memory-box memory-file" data-changed={before?.find((x) => x.name === f.name)?.text !== f.text || undefined}>
                  <span className="memory-type">{f.name}</span>
                  <pre>{f.text || ' '}</pre>
                </div>
              ))}
            </div>
          </div>
        )}
        {step?.heap && (
          <div dir="ltr" className="memory-frame memory-heap">
            <span className="memory-fn">heap</span>
            <div className="memory-boxes">
              {step.heap.map((v) => <Box key={keyOf(v)} v={v} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------- Walking through a run ---------- */

export const Stepper: React.FC<{ run: RunResult; at: number; onMove: (at: number) => void; focusNext?: boolean }> = ({ run, at, onMove, focusNext }) => {
  const { lang } = useLang();
  const step = run.steps[at];
  if (!step) return null;
  return (
    <div className="stepper">
      <div className="stepper-says">
        <span className="stepper-line">
          {step.file && <bdi dir="ltr">{step.file}</bdi>} {UI.line[lang]} {step.line}
        </span>
        <div className="min-w-0">
          <div>
            <Inline text={step.event} />
          </div>
          {step.calc && (
            <div className="stepper-calc" dir="ltr">
              {step.calc.map((c, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <ArrowRight className="w-3 h-3 shrink-0" />}
                  <code>{c}</code>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* Time runs left to right, like the code itself. */}
      <div className="stepper-keys" dir="ltr">
        <button type="button" className="btn-web" disabled={at === 0} onClick={() => onMove(0)} aria-label={UI.first[lang]} title={UI.first[lang]}>
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button type="button" className="btn-web" disabled={at === 0} onClick={() => onMove(at - 1)} aria-label={UI.prev[lang]} title={UI.prev[lang]}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="stepper-count">
          {at + 1} / {run.steps.length}
        </span>
        <button type="button" className="btn-brand" autoFocus={focusNext} disabled={at >= run.steps.length - 1} onClick={() => onMove(at + 1)} aria-label={UI.next[lang]} title={UI.next[lang]}>
          <ChevronRight className="w-4 h-4" />
        </button>
        <button type="button" className="btn-web" disabled={at >= run.steps.length - 1} onClick={() => onMove(run.steps.length - 1)} aria-label={UI.end[lang]} title={UI.end[lang]}>
          <SkipForward className="w-3.5 h-3.5" />
        </button>
        {run.steps.length > 12 && (
          <input
            type="range"
            min={0}
            max={run.steps.length - 1}
            value={at}
            onChange={(e) => onMove(Number(e.target.value))}
            aria-label={UI.scrub[lang]}
          />
        )}
      </div>
    </div>
  );
};

/* ---------- Messages ---------- */

export const DiagnosticCard: React.FC<{ d: Diagnostic; input?: string }> = ({ d, input }) => {
  const { lang } = useLang();
  const title =
    d.kind === 'warning' ? UI.warning : d.kind === 'unsupported' ? UI.unsupported : d.kind === 'runtime' ? UI.runtimeError : d.kind === 'link' ? UI.linkError : UI.compileError;
  return (
    <div className={d.kind === 'warning' || d.kind === 'unsupported' ? 'note note-amber' : 'note note-coral'} role={d.kind === 'warning' ? undefined : 'alert'}>
      <div className="note-title">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <Inline text={title} />
        <span className="note-line">
          {d.file && <bdi dir="ltr">{d.file}</bdi>} {UI.line[lang]} {d.line}
        </span>
      </div>
      <p className="font-semibold">
        <Inline text={d.message} />
      </p>
      {d.why && (
        <p>
          <b>{UI.why[lang]}: </b>
          <Inline text={d.why} />
        </p>
      )}
      {d.fix && (
        <p>
          <b>{UI.fix[lang]}: </b>
          <Inline text={d.fix} />
        </p>
      )}
      {input && <TypedInput input={input} />}
    </div>
  );
};

const TypedInput: React.FC<{ input: string }> = ({ input }) => (
  <p>
    <Inline text={UI.withInput} />{' '}
    <code dir="ltr" className="inline-code whitespace-pre-wrap">
      {input}
    </code>
  </p>
);

/** Two screens next to each other, with line ends and the first difference made visible. */
const Compare: React.FC<{ expected: string; got: string }> = ({ expected, got }) => {
  let same = 0;
  while (same < expected.length && same < got.length && expected[same] === got[same]) same++;
  const show = (s: string, mark: 'good' | 'bad') => {
    if (!s) return <span className="screen-empty"><Inline text={UI.empty} /></span>;
    const visible = (x: string) => x.replace(/ /g, '·').replace(/\n/g, '↵\n');
    const rest = s.slice(same);
    return (
      <>
        {visible(s.slice(0, same))}
        {rest ? <mark data-mark={mark}>{visible(rest[0])}</mark> : <mark data-mark="end"> </mark>}
        {visible(rest.slice(1))}
      </>
    );
  };
  return (
    <div className="compare">
      <div>
        <h4><Inline text={UI.expected} /></h4>
        <pre dir="ltr">{show(expected, 'good')}</pre>
      </div>
      <div>
        <h4><Inline text={UI.yours} /></h4>
        <pre dir="ltr">{show(got, 'bad')}</pre>
      </div>
    </div>
  );
};

export const VerdictCard: React.FC<{ verdict: Verdict; typed: string }> = ({ verdict, typed }) => {
  switch (verdict.kind) {
    case 'error':
      return <DiagnosticCard d={verdict.run.error!} input={verdict.input.trim() !== typed.trim() ? verdict.input : undefined} />;
    case 'wrong':
      return (
        <div className="note note-amber" role="alert">
          <div className="note-title"><Inline text={UI.wrong} /></div>
          {verdict.hidden && (
            <p>
              <Inline text={UI.hiddenCase} />{' '}
              <code dir="ltr" className="inline-code whitespace-pre-wrap">{verdict.input}</code>
            </p>
          )}
          <Compare expected={verdict.expected} got={verdict.got} />
        </div>
      );
    case 'call':
      return (
        <div className="note note-amber" role="alert">
          <div className="note-title"><Inline text={UI.callWrong} /></div>
          <p><Inline text={UI.callCase} /></p>
          <p dir="ltr"><code className="inline-code whitespace-pre-wrap">{verdict.call.replace(/\n +/g, '\n')}</code></p>
          {verdict.error ? <DiagnosticCard d={verdict.error} /> : <Compare expected={verdict.expected} got={verdict.got} />}
        </div>
      );
    case 'unused':
      return (
        <div className="note note-amber" role="alert">
          <div className="note-title"><Inline text={UI.almost} /></div>
          <RichText text={verdict.say} />
        </div>
      );
    case 'same':
      return <div className="note note-amber" role="alert"><Inline text={UI.same} /></div>;
    default:
      return null;
  }
};
