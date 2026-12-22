import React from 'react';
import { Copy, Check } from 'lucide-react';

const CPP_KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue',
  'return', 'struct', 'class', 'public', 'private', 'protected', 'virtual', 'override',
  'final', 'const', 'constexpr', 'static', 'inline', 'noexcept', 'template', 'typename',
  'requires', 'new', 'delete', 'nullptr', 'true', 'false', 'try', 'catch', 'throw',
  'namespace', 'using', 'operator', 'this',
]);

const CPP_TYPES = new Set([
  'int', 'double', 'float', 'char', 'bool', 'void', 'auto', 'size_t', 'std',
  'string', 'string_view', 'vector', 'array', 'map', 'unordered_map', 'set',
  'deque', 'list', 'pair', 'unique_ptr', 'shared_ptr', 'weak_ptr', 'optional',
  'variant', 'mutex', 'lock_guard', 'scoped_lock', 'atomic', 'jthread',
  'integral', 'floating_point', 'cout', 'cin', 'endl', 'nullopt', 'move',
]);

interface Token {
  text: string;
  cls?: string;
}

function tokenizeLine(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return [{ text: line, cls: 'tok-pp' }];
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < line.length) {
    // Line comment
    if (line[i] === '/' && line[i + 1] === '/') {
      tokens.push({ text: line.slice(i), cls: 'tok-cmt' });
      break;
    }

    // String or char literal
    if (line[i] === '"' || line[i] === "'") {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j++;
        j++;
      }
      tokens.push({ text: line.slice(i, j + 1), cls: 'tok-str' });
      i = j + 1;
      continue;
    }

    // Number literal
    if (/\d/.test(line[i]) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[\d.xA-Fa-f]/.test(line[j])) j++;
      tokens.push({ text: line.slice(i, j), cls: 'tok-num' });
      i = j;
      continue;
    }

    // Identifier / keyword / type
    if (/[A-Za-z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (CPP_KEYWORDS.has(word)) {
        tokens.push({ text: word, cls: 'tok-kw' });
      } else if (CPP_TYPES.has(word)) {
        tokens.push({ text: word, cls: 'tok-type' });
      } else if (line[j] === '(') {
        tokens.push({ text: word, cls: 'tok-fn' });
      } else {
        tokens.push({ text: word });
      }
      i = j;
      continue;
    }

    tokens.push({ text: line[i] });
    i++;
  }

  return tokens;
}

interface CodeBlockProps {
  code: string;
  title?: string;
  showLineNumbers?: boolean;
  selectableLines?: boolean;
  selectedLine?: number | null;
  onSelectLine?: (lineNumber: number) => void;
  correctBugLine?: number | null;
  wrongBugLine?: number | null;
  activeLine?: number | null;
  onHoverLine?: (lineNumber: number | null) => void;
  explainLine?: (line: string) => string;
  blankValue?: string | null;
  copyable?: boolean;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  title = 'main.cpp',
  showLineNumbers = true,
  selectableLines = false,
  selectedLine = null,
  onSelectLine,
  correctBugLine = null,
  wrongBugLine = null,
  activeLine = null,
  onHoverLine,
  explainLine,
  blankValue = null,
  copyable = false,
  className = '',
}) => {
  const [copied, setCopied] = React.useState(false);
  const [hoveredLine, setHoveredLine] = React.useState<number | null>(null);
  const lines = code.split('\n');
  const interactiveHover = Boolean(onHoverLine || explainLine);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const renderLineWithBlanks = (line: string) => {
    if (!line.includes('{{')) {
      return tokenizeLine(line).map((t, idx) =>
        t.cls ? (
          <span key={idx} className={t.cls}>
            {t.text}
          </span>
        ) : (
          <React.Fragment key={idx}>{t.text}</React.Fragment>
        )
      );
    }

    const parts = line.split(/(\{\{\d+\}\})/g);
    return parts.map((part, idx) => {
      if (/^\{\{\d+\}\}$/.test(part)) {
        return (
          <span
            key={idx}
            className="inline-flex items-center justify-center mx-1 px-2.5 py-0.5 rounded-md font-mono font-bold text-sm border-2 transition-all"
            style={{
              minWidth: '58px',
              backgroundColor: blankValue ? 'rgba(37,99,235,0.28)' : 'rgba(255,255,255,0.1)',
              borderColor: blankValue ? '#60A5FA' : '#64748B',
              borderStyle: blankValue ? 'solid' : 'dashed',
              color: blankValue ? '#BFDBFE' : '#94A3B8',
            }}
          >
            {blankValue || '____'}
          </span>
        );
      }
      return tokenizeLine(part).map((t, ti) =>
        t.cls ? (
          <span key={`${idx}-${ti}`} className={t.cls}>
            {t.text}
          </span>
        ) : (
          <React.Fragment key={`${idx}-${ti}`}>{t.text}</React.Fragment>
        )
      );
    });
  };

  return (
    <div className={`code-surface ${className}`}>
      {/* Editor Top Bar */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{ backgroundColor: 'var(--code-header)', borderColor: 'var(--code-border)' }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
          <span className="ml-2 text-xs font-mono text-[#9CA3AF]">{title}</span>
        </div>
        {copyable && (
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs font-mono text-[#9CA3AF] hover:text-white transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>

      {/* Code Lines */}
      <div
        className="p-3.5 overflow-x-auto text-[13.5px] sm:text-[14.5px] leading-relaxed font-mono"
        onMouseLeave={
          interactiveHover
            ? () => {
                setHoveredLine(null);
                onHoverLine?.(null);
              }
            : undefined
        }
      >
        {lines.map((line, index) => {
          const lineNum = index + 1;
          const isSelected = selectedLine === lineNum;
          const isCorrect = correctBugLine === lineNum;
          const isWrong = wrongBugLine === lineNum;
          const isActive = activeLine === lineNum;
          const isHovered = hoveredLine === lineNum;

          let bg = 'transparent';
          let borderLeft = '3px solid transparent';
          if (isCorrect) {
            bg = 'rgba(74, 222, 128, 0.18)';
            borderLeft = '3px solid #4ade80';
          } else if (isWrong) {
            bg = 'rgba(248, 113, 113, 0.2)';
            borderLeft = '3px solid #f87171';
          } else if (isSelected) {
            bg = 'rgba(56, 189, 248, 0.2)';
            borderLeft = '3px solid #38bdf8';
          } else if (isActive || isHovered) {
            bg = 'rgba(56, 189, 248, 0.16)';
            borderLeft = '3px solid #38bdf8';
          }

          return (
            <div
              key={lineNum}
              onClick={selectableLines ? () => onSelectLine?.(lineNum) : undefined}
              onMouseEnter={
                interactiveHover
                  ? () => {
                      setHoveredLine(lineNum);
                      onHoverLine?.(lineNum);
                    }
                  : undefined
              }
              role={selectableLines ? 'button' : undefined}
              tabIndex={selectableLines ? 0 : undefined}
              onKeyDown={
                selectableLines
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectLine?.(lineNum);
                      }
                    }
                  : undefined
              }
              className={`flex items-start rounded-md px-2 py-0.5 transition-colors whitespace-pre ${
                selectableLines || interactiveHover ? 'cursor-pointer' : ''
              }`}
              style={{ backgroundColor: bg, borderLeft }}
            >
              {showLineNumbers && (
                <span className="select-none w-7 shrink-0 text-right pr-3 text-[#5c6477] text-xs leading-6">
                  {lineNum}
                </span>
              )}
              <span className="flex-1">{renderLineWithBlanks(line || ' ')}</span>
            </div>
          );
        })}
      </div>

      {/* Live Hover Line Explanation Footer */}
      {explainLine && (
        <div
          className="px-3.5 py-2 border-t font-mono text-[11.5px] flex items-center gap-2 min-h-[36px]"
          style={{
            backgroundColor: '#131620',
            borderColor: '#272c3a',
            color: hoveredLine ? '#e2e8f0' : '#64748b',
          }}
        >
          {hoveredLine ? (
            <>
              <span
                className="px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0"
                style={{ backgroundColor: 'rgba(56,189,248,0.2)', color: '#7dd3fc' }}
              >
                L{hoveredLine}
              </span>
              <span className="truncate">{explainLine(lines[hoveredLine - 1] ?? '')}</span>
            </>
          ) : (
            <span>Hover any line to see what it does</span>
          )}
        </div>
      )}
    </div>
  );
};
