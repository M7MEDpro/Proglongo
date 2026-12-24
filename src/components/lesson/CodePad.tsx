import React, { useEffect, useRef, useState } from 'react';
import { explainAt } from '../../engine/cpp/explain';
import { hasFiles, isCode, joinFiles, splitFiles } from '../../engine/cpp/files';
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
        <Pad {...rest} code={code} onChange={onChange} activeLine={active?.line} errorLine={error?.line} />
      </div>
    );
  }
  const shown = files.find((f) => f.name === picked) ?? files[0];
  const here = (at?: Place) => (at?.file === shown.name ? at.line : undefined);
  return (
    <div dir="ltr" className="code-box">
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

interface PadProps extends Omit<CodePadProps, 'active' | 'error'> {
  activeLine?: number;
  errorLine?: number;
  /** Every file of the program, to find where a name comes from. */
  whole?: string;
  /** A data file: just text. */
  plain?: boolean;
}

/** The text of one file. Clicking any symbol explains it. */
const Pad: React.FC<PadProps> = ({ code, onChange, onRun, activeLine, errorLine, still, label, whole, plain }) => {
  const area = useRef<HTMLTextAreaElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const [caret, setCaret] = useState<number | null>(null);
  const lines = code.split('\n');
  const meaning = caret === null || plain ? undefined : explainAt(code, caret, whole);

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
      <div ref={pad} className="code-pad" style={{ lineHeight: `${LINE}px` }}>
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
            <pre aria-hidden>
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
              onKeyDown={onKeyDown}
              onClick={(e) => setCaret(e.currentTarget.selectionStart)}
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
      <Meaning meaning={meaning} />
    </>
  );
};

const Meaning: React.FC<{ meaning: ReturnType<typeof explainAt> }> = ({ meaning }) => {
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
        <Inline text={UI.pointer} />
      </span>
    )}
  </div>
  );
};
