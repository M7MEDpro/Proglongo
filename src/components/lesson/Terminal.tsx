import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Eye } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import type { Command, Step } from '../../data/lessons/types';
import { joinFiles } from '../../engine/cpp/files';
import { answer } from '../../engine/terminal';
import type { Text } from '../../engine/cpp/text';
import { CodePad } from './CodePad';
import { Inline, RichText } from './RichText';
import { plain, UI, useLang } from './ui';

type TerminalStepBody = Extract<Step, { kind: 'terminal' }>;

interface Entry {
  prompt: string;
  typed: string;
  prints: string;
}

/** The files as they are after the first `done` commands. */
function filesAt(step: TerminalStepBody, done: number) {
  const files = new Map(Object.entries(step.files ?? {}));
  for (const { edit } of step.commands.slice(0, done + 1)) if (edit) files.set(edit.file, edit.text);
  return [...files].map(([name, text]) => ({ name, text }));
}

const promptOf = (c?: Command) => (c?.gdb ? '(gdb)' : '$');

/** A practice terminal: the learner types real commands and gets what the real tools print. */
export const TerminalStep: React.FC<{ step: TerminalStepBody; solved: boolean; onSolved: () => void }> = ({ step, solved, onSolved }) => {
  const { lang, dir } = useLang();
  const [log, setLog] = useState<Entry[]>([]);
  const [typed, setTyped] = useState('');
  const [done, setDone] = useState(0);
  const [note, setNote] = useState<{ good: boolean; text: Text } | null>(null);
  const [shown, setShown] = useState(false);
  /** How far back the up arrow went. */
  const [back, setBack] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const now = step.commands[done];
  const finished = done === step.commands.length;
  const files = useMemo(() => filesAt(step, done), [step, done]);

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [log, done]);

  const enter = () => {
    if (!typed.trim() || !now) return;
    const reply = answer(now, typed, step.commands);
    setLog([...log, { prompt: promptOf(now), typed, prints: reply.prints }]);
    setTyped('');
    setBack(0);
    if (reply.ok) {
      setNote({ good: true, text: now.says });
      setShown(false);
      setDone(done + 1);
      if (done + 1 === step.commands.length) {
        soundEngine.correct(1);
        onSolved();
      } else soundEngine.tap();
    } else {
      setNote({ good: false, text: reply.say });
      soundEngine.wrong();
    }
  };

  const recall = (to: number) => {
    const old = log[log.length - to];
    if (to < 0 || (to > 0 && !old)) return;
    setBack(to);
    setTyped(old?.typed ?? '');
  };

  return (
    <div className="lesson-grid">
      <div className="lesson-col lesson-main">
        <RichText text={step.body} />
        <ol className="term-tasks">
          {step.commands.map((c, i) => (
            <li key={i} data-state={i < done ? 'done' : i === done ? 'now' : undefined} aria-current={i === done ? 'step' : undefined}>
              {i < done || (solved && i >= done && log.length === 0) ? <Check className="w-4 h-4 shrink-0" /> : <span className="term-number">{i + 1}</span>}
              <span>
                <Inline text={c.ask} />
              </span>
            </li>
          ))}
        </ol>
        {files.length > 0 && <CodePad code={joinFiles(files)} label={plain(step.title[lang])} />}
      </div>
      <div className="lesson-col lesson-side">
        <div className="screen-panel">
          <h3>
            <Inline text={UI.terminal} />
          </h3>
          <div ref={screen} className="term" dir="ltr" onClick={() => !window.getSelection()?.toString() && input.current?.focus()}>
            {log.map((e, i) => (
              <React.Fragment key={i}>
                <div>
                  <span className="term-prompt">{e.prompt} </span>
                  {e.typed}
                </div>
                {e.prints && <pre>{e.prints}</pre>}
              </React.Fragment>
            ))}
            {!finished && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  enter();
                }}
              >
                <span className="term-prompt">{promptOf(now)}</span>
                <input
                  ref={input}
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                      e.preventDefault();
                      recall(back + (e.key === 'ArrowUp' ? 1 : -1));
                    }
                  }}
                  aria-label={UI.terminal[lang]}
                  placeholder={log.length ? undefined : UI.typeCommand[lang]}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoComplete="off"
                  autoCorrect="off"
                  enterKeyHint="go"
                />
              </form>
            )}
          </div>
        </div>
        {!finished && (
          <div className="lesson-actions">
            <button type="button" className="btn-brand" disabled={!typed.trim()} onClick={() => (enter(), input.current?.focus())}>
              <Inline text={UI.enter} />
            </button>
            <button type="button" className="btn-web" aria-expanded={shown} onClick={() => setShown(!shown)}>
              <Eye className="w-3.5 h-3.5" />
              <Inline text={shown ? UI.close : UI.showCommand} />
            </button>
          </div>
        )}
        {shown && now && (
          <div className="note note-sky">
            <p dir="ltr"><code className="inline-code whitespace-pre-wrap">{now.run}</code></p>
            <p><Inline text={UI.typeIt} /></p>
          </div>
        )}
        {note && (
          <div key={log.length} className={note.good ? 'note note-sky animate-pop-in' : 'note note-amber'} role="status" dir={dir}>
            <RichText text={note.text} />
          </div>
        )}
        {finished && (
          <div className="note note-sage animate-pop-in" role="status">
            <div className="note-title">
              <Check className="w-4 h-4 shrink-0" />
              <Inline text={UI.correct} />
            </div>
            <RichText text={step.done} />
          </div>
        )}
      </div>
    </div>
  );
};
