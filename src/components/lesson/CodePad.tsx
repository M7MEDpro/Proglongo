import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MousePointer2 } from 'lucide-react';
import { explainAt, pieceAt } from '../../engine/cpp/explain';
import { explainLine } from '../../engine/cpp/explainLine';
import { hasFiles, isCode, joinFiles, splitFiles } from '../../engine/cpp/files';
import type { Text } from '../../engine/cpp/text';
import { useProgress } from '../../store/progressStore';
import { tokenizeLine } from '../code/tokenize';
import { Inline } from './RichText';
import { UI, useLang } from './ui';

interface Place {
  line: number;
  file?: string;
}

interface CodePadProps {
  /** One file, or several joined together. */
  code: string;
  onChange?: (code: string) => void;
  onRun?: () => void;
  /** Where the program is. */
  active?: Place;
  error?: Place;
  /** Mark the active line, but leave the scroll position alone. */
  still?: boolean;
  label: string;
}

const LINE = 26;

/** A highlighted editor. Read-only when there is no onChange. A program with several files gets a tab for each one. */
export const CodePad: React.FC<CodePadProps> = ({ code, onChange, active, error, ...rest }) => {
  const { lang } = useLang();
  const files = hasFiles(code) ? splitFiles(code) : undefined;
  const [picked, setPicked] = useState(files?.[0].name);

  // Go where the program goes, and where the mistake is.
  const place = (rest.still ? undefined : active) ?? error;
  useEffect(() => {
    if (place?.file) setPicked(place.file);
  }, [place]);

  if (!files) {
    return (
      <div dir="ltr" className="code-box">
        <ExplainSwitch />
        <Pad {...rest} code={code} onChange={onChange} activeLine={active?.line} errorLine={error?.line} />
      </div>
    );
  }
  const shown = files.find((f) => f.name === picked) ?? files[0];
  const here = (at?: Place) => (at?.file === shown.name ? at.line : undefined);
  return (
    <div dir="ltr" className="code-box">
      <ExplainSwitch />
      <div className="code-tabs" role="tablist" aria-label={UI.files[lang]}>
        {files.map((f) => (
          <button
            key={f.name}
            type="button"
            role="tab"
            aria-selected={f === shown}
            data-state={error?.file === f.name ? 'error' : active?.file === f.name ? 'active' : undefined}
            onClick={() => setPicked(f.name)}
          >
            {f.name}
          </button>
        ))}
      </div>
      <Pad
        key={shown.name}
        {...rest}
        code={shown.text}
        whole={code}
        plain={!isCode(shown.name)}
        onChange={onChange && ((text) => onChange(joinFiles(files.map((f) => (f === shown ? { ...f, text } : f)))))}
        activeLine={here(active)}
        errorLine={here(error)}
        label={`${rest.label}: ${shown.name}`}
      />
    </div>
  );
};

/** Turns the explanations under the mouse on and off, everywhere at once. The first time, it says what they are. */
const ExplainSwitch: React.FC = () => {
  const { progress, toggleExplain, closeExplainTip } = useProgress();
  const { lang, dir } = useLang();
  const { explain, explainSeen } = progress.settings;
  const touch = window.matchMedia('(hover: none)').matches;
  return (
    <>
      <button type="button" role="switch" className="explain-switch" data-new={!explainSeen || undefined} aria-checked={explain} aria-label={UI.explain[lang]} title={UI.explain[lang]} onClick={toggleExplain}>
        <MousePointer2 aria-hidden />
        <span />
      </button>
      {!explainSeen && (
        <div className="explain-tip" dir={dir} lang={lang} role="note">
          <strong>
            <Inline text={UI.tip.title} />
          </strong>
          <ul>
            <li>
              <span className="tip-word" dir="ltr">cout</span>
              <Inline text={touch ? UI.tip.wordTouch : UI.tip.word} />
            </li>
            <li>
              <span className="tip-line" dir="ltr">5</span>
              <Inline text={touch ? UI.tip.lineTouch : UI.tip.line} />
            </li>
            <li>
              <span className="tip-switch" aria-hidden />
              <Inline text={UI.tip.off} />
            </li>
          </ul>
          <button type="button" className="btn-brand" onClick={closeExplainTip}>
            <Inline text={UI.tip.ok} />
          </button>
        </div>
      )}
    </>
  );
};

interface PadProps extends Omit<CodePadProps, 'active' | 'error'> {
  activeLine?: number;
  errorLine?: number;
  /** Every file of the program, to find where a name comes from. */
  whole?: string;
  /** A data file: just text. */
  plain?: boolean;
}

/** What the mouse is on: a word, or a whole line. */
interface Point {
  key: string;
  /** The word. Missing for a whole line. */
  piece?: string;
  says: Text;
  line: number;
  /** On the screen. */
  x: number;
  top: number;
  bottom: number;
  /** The word inside the code, to mark it. */
  mark?: { left: number; width: number };
}

/** The box around some letters of a line, however the browser drew them. */
function lettersRect(el: Element, from: number, to: number): DOMRect | undefined {
  const range = document.createRange();
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let seen = 0;
  let begun = false;
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const size = node.textContent!.length;
    if (!begun && from < seen + size) {
      range.setStart(node, from - seen);
      begun = true;
    }
    if (begun && to <= seen + size) {
      range.setEnd(node, to - seen);
      return range.getBoundingClientRect();
    }
    seen += size;
  }
  return undefined;
}

/** The text of one file. Pointing at a word explains the word; anywhere else on the line explains the line. */
const Pad: React.FC<PadProps> = ({ code, onChange, onRun, activeLine, errorLine, still, label, whole, plain }) => {
  const area = useRef<HTMLTextAreaElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const { explain } = useProgress().progress.settings;
  const text = useRef<HTMLPreElement>(null);
  const [caret, setCaret] = useState<number | null>(null);
  const [point, setPoint] = useState<Point | null>(null);
  const lines = code.split('\n');
  const meaning = caret === null || plain || !explain ? undefined : explainAt(code, caret, whole);
  const forget = useCallback(() => setPoint(null), []);

  const pointAt = (x: number, y: number) => {
    const pre = text.current;
    if (!pre || plain || !explain) return;
    const line = Math.floor((y - pre.getBoundingClientRect().top) / LINE) + 1;
    const here = lines[line - 1];
    const row = pre.children[line - 1];
    if (!here?.trim() || !row) return forget();
    const rect = row.getBoundingClientRect();
    const starts = lines.slice(0, line - 1).reduce((sum, l) => sum + l.length + 1, 0);

    // The letter under the mouse.
    let low = 0;
    let high = here.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if ((lettersRect(row, mid, mid + 1)?.right ?? Infinity) > x) high = mid;
      else low = mid + 1;
    }
    const onLetter = low < here.length && (lettersRect(row, low, low + 1)?.left ?? Infinity) <= x;
    const found = onLetter ? pieceAt(code, starts + low) : undefined;
    if (found && starts + low < found.at + found.piece.length) {
      const key = `${line}:${found.at}`;
      if (point?.key === key) return;
      const word = explainAt(code, starts + low, whole);
      const from = Math.max(0, found.at - starts);
      const box = lettersRect(row, from, Math.min(here.length, found.at + found.piece.length - starts));
      if (word && box) {
        setPoint({ key, piece: word.piece, says: word.says, line, x: box.left, top: rect.top, bottom: rect.bottom, mark: { left: box.left - pre.parentElement!.getBoundingClientRect().left, width: box.width } });
        return;
      }
    }
    const key = `${line}`;
    if (point?.key === key) return;
    const says = explainLine(code, line, whole)?.says;
    const first = here.length - here.trimStart().length;
    if (says) setPoint({ key, says, line, x: lettersRect(row, first, first + 1)?.left ?? rect.left, top: rect.top, bottom: rect.bottom });
    else forget();
  };

  // The card stands on the screen, so it goes when the code moves away under it.
  const open = point !== null;
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!pad.current?.contains(e.target as Node)) forget();
    };
    window.addEventListener('scroll', forget, true);
    window.addEventListener('resize', forget);
    document.addEventListener('pointerdown', away);
    return () => {
      window.removeEventListener('scroll', forget, true);
      window.removeEventListener('resize', forget);
      document.removeEventListener('pointerdown', away);
    };
  }, [open, forget]);
  useEffect(forget, [code, explain, forget]);

  // Long programs scroll inside the pad. Keep the line being talked about in view, without moving the page.
  const focusLine = errorLine ?? (still ? undefined : activeLine);
  useEffect(() => {
    const el = pad.current;
    if (!el || focusLine === undefined) return;
    const top = (focusLine - 1) * LINE;
    const room = el.clientHeight - LINE * 3;
    if (top < el.scrollTop + LINE) el.scrollTop = top - LINE;
    else if (top > el.scrollTop + room) el.scrollTop = top - room;
  }, [focusLine]);

  /** Goes through the browser's own typing, so Ctrl+Z keeps working. */
  const type = (text: string) => {
    if (!document.execCommand('insertText', false, text)) {
      const el = area.current!;
      onChange?.(code.slice(0, el.selectionStart) + text + code.slice(el.selectionEnd));
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun?.();
      return;
    }
    if (!onChange) return;
    const el = e.currentTarget;
    if (e.key === 'Escape') {
      // Lets keyboard users leave: Tab types spaces while the editor has focus.
      el.blur();
    } else if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      type('  ');
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const before = code.slice(0, el.selectionStart);
      const indent = before.slice(before.lastIndexOf('\n') + 1).match(/^ */)![0];
      type(`\n${indent}${/\{\s*$/.test(before) ? '  ' : ''}`);
    } else if (e.key === '}' && /(^|\n) {2,}$/.test(code.slice(0, el.selectionStart)) && el.selectionStart === el.selectionEnd) {
      e.preventDefault();
      el.setSelectionRange(el.selectionStart - 2, el.selectionStart);
      type('}');
    }
  };

  return (
    <>
      <div
        ref={pad}
        className="code-pad"
        style={{ lineHeight: `${LINE}px` }}
        onPointerMove={(e) => e.pointerType === 'mouse' && (e.buttons ? forget() : pointAt(e.clientX, e.clientY))}
        onPointerLeave={(e) => e.pointerType === 'mouse' && forget()}
        onClick={(e) => {
          // A tap in the editor brings up the keyboard and moves the page: then the box below the code answers.
          const tap = (e.nativeEvent as PointerEvent).pointerType !== 'mouse';
          if (tap && onChange && e.target === area.current) setCaret(area.current.selectionStart);
          else pointAt(e.clientX, e.clientY);
        }}
      >
        <div className="code-gutter" aria-hidden>
          {lines.map((_, i) => (
            <div key={i} data-state={errorLine === i + 1 ? 'error' : activeLine === i + 1 ? 'active' : undefined}>
              {i + 1}
            </div>
          ))}
        </div>
        <div className="code-scroll">
          <div className="code-stack">
            {[errorLine, activeLine].map(
              (n, i) =>
                n !== undefined &&
                n <= lines.length &&
                (i === 0 || n !== errorLine) && (
                  <div
                    key={i}
                    className={i === 0 ? 'code-mark code-mark-error' : 'code-mark code-mark-active'}
                    style={{ transform: `translateY(${(n - 1) * LINE}px)`, height: LINE }}
                  />
                ),
            )}
            {point && point.line <= lines.length && (
              <div
                className={point.mark ? 'code-point' : 'code-point code-point-line'}
                style={{ top: 10 + (point.line - 1) * LINE, height: LINE, left: point.mark?.left ?? 0, width: point.mark?.width ?? '100%' }}
              />
            )}
            <pre ref={text} aria-hidden>
              {lines.map((l, i) => (
                <div key={i} style={{ height: LINE }}>
                  {(plain ? [{ cls: '', text: l }] : tokenizeLine(l)).map((tok, j) => (
                    <span key={j} className={tok.cls}>
                      {tok.text}
                    </span>
                  ))}
                </div>
              ))}
            </pre>
            <textarea
              ref={area}
              value={code}
              readOnly={!onChange}
              onChange={(e) => {
                setCaret(null);
                onChange?.(e.target.value);
              }}
              onKeyDown={(e) => {
                forget();
                onKeyDown(e);
              }}
              onKeyUp={(e) => e.key.startsWith('Arrow') && setCaret(e.currentTarget.selectionStart)}
              aria-label={label}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              wrap="off"
            />
          </div>
        </div>
      </div>
      <Meaning meaning={meaning} hint={plain ? UI.dataFile : !explain ? UI.explainOff : window.matchMedia('(hover: none)').matches ? UI.pointerTouch : UI.pointer} />
      {point && <PointCard point={point} />}
    </>
  );
};

/** The explanation next to the mouse. Above the line, so the code that comes next stays readable. */
const PointCard: React.FC<{ point: Point }> = ({ point }) => {
  const { lang, dir } = useLang();
  const width = Math.min(400, window.innerWidth - 24);
  const above = point.top > 170;
  return createPortal(
    <div
      className="point-card"
      dir={dir}
      lang={lang}
      style={{
        maxWidth: width,
        left: Math.max(12, Math.min(point.x - 4, window.innerWidth - width - 12)),
        ...(above ? { bottom: window.innerHeight - point.top + 5 } : { top: point.bottom + 5 }),
      }}
    >
      {point.piece ? (
        <code dir="ltr">{point.piece.length > 40 ? `${point.piece.slice(0, 39)}…` : point.piece}</code>
      ) : (
        <strong>
          <Inline text={UI.line} /> {point.line}
        </strong>
      )}
      <p>
        <Inline text={point.says} />
      </p>
    </div>,
    document.body,
  );
};

/** For the keyboard: the arrow keys walk through the code, and this says what the caret is on. */
const Meaning: React.FC<{ meaning: ReturnType<typeof explainAt>; hint: Text }> = ({ meaning, hint }) => {
  const { dir } = useLang();
  return (
    <div className="code-meaning" dir={dir} aria-live="polite">
      {meaning ? (
        <>
          <code dir="ltr">{meaning.piece.length > 24 ? `${meaning.piece.slice(0, 23)}…` : meaning.piece}</code>
          <span>
            <Inline text={meaning.says} />
          </span>
        </>
      ) : (
        <span className="opacity-70">
          <Inline text={hint} />
        </span>
      )}
    </div>
  );
};
