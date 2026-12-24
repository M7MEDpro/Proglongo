import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Check, Circle, Trophy } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { getNextLevel, getWorldById } from '../../data/curriculum';
import type { Step } from '../../data/lessons/types';
import { carryOver } from '../../engine/cpp/files';
import { EMPTY_WORK, useProgress } from '../../store/progressStore';
import type { Level } from '../../types/game';
import { Inline, RichText } from './RichText';
import { TerminalStep } from './Terminal';
import { AnatomyStep, ArrangeStep, CodeStep, PredictStep, WatchStep } from './steps';
import { plain, UI, useLang } from './ui';

interface LessonPlayerProps {
  level: Level;
  onSelectLevel: (level: Level) => void;
}

/** Steps where the learner has to get something right. A lesson counts once all of them are done. */
const isTask = (s: Step) => s.kind === 'predict' || s.kind === 'arrange' || s.kind === 'code' || s.kind === 'terminal';

export const LessonPlayer: React.FC<LessonPlayerProps> = ({ level, onSelectLevel }) => {
  const lesson = level.lesson;
  const { progress, updateLessonWork, completeLevel } = useProgress();
  const { lang, dir } = useLang();
  const work = progress.lessonWork[lesson.id] ?? EMPTY_WORK;
  const last = lesson.steps.length - 1;
  const index = Math.max(0, Math.min(work.step, last));
  const step = lesson.steps[index];
  const world = getWorldById(level.worldId);
  const nextLevel = getNextLevel(level.id);

  const tasks = lesson.steps.filter(isTask);
  const unsolved = tasks.filter((s) => !work.solved.includes(s.id));
  const record = progress.completedLevels[level.id];
  const completed = Boolean(record && !record.skipped);
  const stepDone = work.solved.includes(step.id) || step.kind === 'idea' || step.kind === 'recap';

  const solve = (id: string) =>
    updateLessonWork(lesson.id, (w) => (w.solved.includes(id) ? w : { ...w, solved: [...w.solved, id] }));

  const goTo = (to: number) => {
    if (to < 0 || to > last || to === index) return;
    soundEngine.tap();
    if (step.kind === 'idea') solve(step.id);
    updateLessonWork(lesson.id, (w) => ({ ...w, step: to }));
    if (to === last && unsolved.length === 0 && !completed) {
      soundEngine.levelComplete();
      completeLevel(level.id, 100, lesson.xp, tasks.length, tasks.length);
    }
  };

  // A new step starts at the top, and screen readers hear its title.
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(step.id);
  useEffect(() => {
    if (shown.current === step.id) return;
    shown.current = step.id;
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [step.id]);

  const render = () => {
    const common = { solved: work.solved.includes(step.id), onSolved: () => solve(step.id) };
    switch (step.kind) {
      case 'idea':
        return step.code ? (
          <WatchStep {...common} step={step} code={step.code} />
        ) : (
          <div className="lesson-col max-w-2xl lesson-reading">
            <RichText text={step.body} />
          </div>
        );
      case 'watch':
        return <WatchStep {...common} step={step} code={step.code} />;
      case 'anatomy':
        return <AnatomyStep {...common} step={step} />;
      case 'predict':
        return <PredictStep {...common} step={step} />;
      case 'arrange':
        return <ArrangeStep {...common} step={step} />;
      case 'terminal':
        return <TerminalStep {...common} step={step} />;
      case 'code': {
        const from = lesson.steps.find((s) => s.id === step.from);
        const start =
          from?.kind === 'code'
            ? carryOver((work.solved.includes(from.id) && work.drafts[from.id]) || from.solution, step.start)
            : step.start;
        return (
          <CodeStep
            {...common}
            step={step}
            start={start}
            draft={work.drafts[step.id]}
            onDraft={(code) =>
              updateLessonWork(lesson.id, (w) => {
                const drafts = { ...w.drafts };
                if (code === undefined) delete drafts[step.id];
                else drafts[step.id] = code;
                return { ...w, drafts };
              })
            }
          />
        );
      }
      case 'recap':
        return (
          <div className="lesson-col max-w-2xl">
            {unsolved.length > 0 && !completed ? (
              <div className="note note-amber">
                <p>
                  <Inline text={UI.left} />
                </p>
                <div className="lesson-actions">
                  {unsolved.map((s) => (
                    <button key={s.id} type="button" className="btn-web" onClick={() => goTo(lesson.steps.indexOf(s))}>
                      <Circle className="w-3 h-3" />
                      <Inline text={s.title} />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="note note-sage animate-pop-in">
                <div className="note-title">
                  <Trophy className="w-4 h-4 shrink-0" />
                  <Inline text={UI.lessonDone} />
                  <span className="note-line" dir="ltr">
                    +{lesson.xp} XP
                  </span>
                </div>
              </div>
            )}
            <ul className="recap">
              {step.points.map((x, i) => (
                <li key={i}>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    <Inline text={x} />
                  </span>
                </li>
              ))}
            </ul>
            {step.next && <RichText text={step.next} className="opacity-80" />}
          </div>
        );
    }
  };

  const [Backward, Forward] = dir === 'rtl' ? [ArrowRight, ArrowLeft] : [ArrowLeft, ArrowRight];
  const mode = step.kind === 'code' ? step.mode : step.kind;

  return (
    <main className="lesson-player" dir={dir} lang={lang}>
      <header className="lesson-head">
        <div className="lesson-where">
          <span style={{ backgroundColor: world?.color }}>
            <Inline text={UI.chapter} /> {level.worldId}
          </span>
          <h1><Inline text={lesson.title} /></h1>
        </div>
        <nav aria-label={UI.steps[lang]} className="step-bar">
          {lesson.steps.map((s, i) => (
            <button
              key={s.id}
              type="button"
              title={`${i + 1}. ${plain(s.title[lang])}`}
              aria-label={`${i + 1}. ${plain(s.title[lang])}`}
              aria-current={i === index ? 'step' : undefined}
              data-done={work.solved.includes(s.id) || (s.kind === 'recap' && completed) || undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </nav>
      </header>

      <section className="blueprint-stage lesson-stage">
        <div className="lesson-title">
          <span>
            <Inline text={UI.modes[mode]} />
          </span>
          <h2 ref={heading} tabIndex={-1}>
            <Inline text={step.title} />
          </h2>
        </div>
        <div key={step.id} className="animate-stage-in">
          {render()}
        </div>
      </section>

      <footer className="lesson-foot">
        <button type="button" className="btn-web" disabled={index === 0} onClick={() => goTo(index - 1)}>
          <Backward className="w-4 h-4" />
          <Inline text={UI.back} />
        </button>
        <span className="lesson-count" dir="ltr">
          {index + 1} / {lesson.steps.length}
        </span>
        {index < last ? (
          <button type="button" className={stepDone ? 'btn-brand' : 'btn-web'} onClick={() => goTo(index + 1)}>
            <Inline text={stepDone ? UI.forward : UI.skip} />
            <Forward className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            className="btn-brand"
            disabled={!nextLevel}
            onClick={() => {
              soundEngine.tap();
              if (nextLevel) onSelectLevel(nextLevel);
            }}
          >
            <Inline text={UI.nextLesson} />
            <Forward className="w-4 h-4" />
          </button>
        )}
      </footer>
    </main>
  );
};
