import React from 'react';
import type { Text } from '../../engine/cpp/text';
import { useLang } from './ui';

/** Inline marks: `code` and **bold**, which may hold code. Code always reads left to right, even inside Arabic. */
function inline(s: string): React.ReactNode[] {
  return s.split(/(`[^`]+`|\*\*[^*]+\*\*|C\+\+\d*)/g).map((part, i) => {
    if (part[0] === '`') {
      return (
        <code key={i} dir="ltr" className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    // Inside Arabic, the plus signs would jump to the other side of the C.
    if (part.startsWith('C++')) return <bdi key={i} dir="ltr">{part}</bdi>;
    return part.startsWith('**') ? <strong key={i}>{inline(part.slice(2, -2))}</strong> : part;
  });
}

export const Inline: React.FC<{ text: Text }> = ({ text }) => <>{inline(text[useLang().lang])}</>;

/** Paragraphs split by blank lines, and "- " lists. */
export const RichText: React.FC<{ text: Text; className?: string }> = ({ text, className = '' }) => {
  const { lang } = useLang();
  return (
    <div className={`rich-text ${className}`}>
      {text[lang].split('\n\n').map((block, i) => {
        const lines = block.split('\n');
        const intro = lines.filter((l) => !l.startsWith('- '));
        const items = lines.filter((l) => l.startsWith('- '));
        return (
          <React.Fragment key={i}>
            {intro.length > 0 && <p>{inline(intro.join(' '))}</p>}
            {items.length > 0 && (
              <ul>
                {items.map((l, j) => (
                  <li key={j}>{inline(l.slice(2))}</li>
                ))}
              </ul>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
