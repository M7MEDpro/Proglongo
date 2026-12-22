import React, { useState } from 'react';

interface FlowNode {
  label: string;
  sub: string;
  detail: string;
  tone: 'amber' | 'sky' | 'sage' | 'lavender' | 'coral';
}

const WORLD_FLOWS: Record<number, { title: string; nodes: FlowNode[] }> = {
  1: {
    title: 'How a Program Works',
    nodes: [
      {
        label: 'Your Recipe',
        sub: 'Plain instructions',
        detail: 'You write step-by-step instructions in a simple text file (like main.cpp).',
        tone: 'amber',
      },
      {
        label: 'Translator',
        sub: 'Builds the app',
        detail: 'A translator (compiler) turns your text into super-fast instructions the computer understands.',
        tone: 'sky',
      },
      {
        label: 'Front Door',
        sub: 'Starts at main()',
        detail: 'When you press Run, the computer always walks straight into main() first.',
        tone: 'lavender',
      },
      {
        label: 'Your Screen',
        sub: 'Shows the result',
        detail: 'std::cout prints words and numbers (like "Hello!") directly onto your screen.',
        tone: 'sage',
      },
    ],
  },
  2: {
    title: 'Making Decisions & Repeating',
    nodes: [
      {
        label: 'Your Value',
        sub: 'Input or state',
        detail: 'Start with a number, score, or true/false flag stored in a variable.',
        tone: 'amber',
      },
      {
        label: 'Check Rule',
        sub: 'if / switch / loop',
        detail: 'Ask a simple yes/no question like "is score >= 60?".',
        tone: 'sky',
      },
      {
        label: 'Run Branch',
        sub: 'Matching path',
        detail: 'Run only the code block that matches the answer (or repeat inside a loop).',
        tone: 'sage',
      },
      {
        label: 'Next Step',
        sub: 'Keep going',
        detail: 'Once the decision or loop finishes, move smoothly to the next line.',
        tone: 'lavender',
      },
    ],
  },
  3: {
    title: 'Reusable Mini-Machines',
    nodes: [
      {
        label: 'Main Code',
        sub: 'Calls a helper',
        detail: 'Instead of repeating code everywhere, call a named function.',
        tone: 'amber',
      },
      {
        label: 'Send Inputs',
        sub: 'Copy or & link',
        detail: 'Pass values by copy (safe), by & (edit original), or const& (fast read-only).',
        tone: 'sky',
      },
      {
        label: 'Function',
        sub: 'Does one job',
        detail: 'Runs in its own tiny private workspace with local variables.',
        tone: 'lavender',
      },
      {
        label: 'Send Back',
        sub: 'Return answer',
        detail: 'Hands the result back to whoever called it and cleans up its workspace.',
        tone: 'sage',
      },
    ],
  },
  4: {
    title: 'Row of Memory Lockers',
    nodes: [
      {
        label: 'Locker [0]',
        sub: '1st item (start)',
        detail: 'Index 0 means "0 steps from the start" — always the very first slot.',
        tone: 'sky',
      },
      {
        label: 'Locker [1]',
        sub: '2nd item (+4B)',
        detail: 'Items sit right next to each other side-by-side in memory.',
        tone: 'sky',
      },
      {
        label: 'Locker [2]',
        sub: '3rd item (+8B)',
        detail: 'Every slot has the exact same size, so addresses grow evenly.',
        tone: 'sky',
      },
      {
        label: 'Direct Jump',
        sub: 'Instant O(1)',
        detail: 'Because lockers are lined up, C++ jumps straight to any index instantly.',
        tone: 'sage',
      },
    ],
  },
  5: {
    title: 'Address & Pointer Arrow',
    nodes: [
      {
        label: 'Sticky Note',
        sub: 'Pointer p',
        detail: 'A pointer is just a tiny slip of paper holding an address, not the data itself.',
        tone: 'lavender',
      },
      {
        label: 'Address',
        sub: '&x (e.g. 0x100)',
        detail: 'Using &x asks C++: "What memory address does box x live at?"',
        tone: 'amber',
      },
      {
        label: 'Follow Arrow',
        sub: '*p opens box',
        detail: 'Using *p follows the address on the sticky note straight to the real box.',
        tone: 'sky',
      },
      {
        label: 'Real Box',
        sub: 'Variable x',
        detail: 'Changing *p updates the real value stored inside x directly.',
        tone: 'sage',
      },
    ],
  },
  6: {
    title: 'Automatic Cleanup (RAII)',
    nodes: [
      {
        label: 'Create',
        sub: 'Constructor()',
        detail: 'When an object is born, its constructor sets everything up safely.',
        tone: 'sky',
      },
      {
        label: 'Use Safely',
        sub: 'Live object',
        detail: 'While inside { }, the object protects its own rules and data.',
        tone: 'sage',
      },
      {
        label: 'Leave { }',
        sub: 'Block ends',
        detail: 'Even if you return early or an error happens, the block closes cleanly.',
        tone: 'amber',
      },
      {
        label: 'Auto Clean',
        sub: '~Destructor()',
        detail: 'C++ automatically runs the destructor to close files and free memory.',
        tone: 'lavender',
      },
    ],
  },
  7: {
    title: 'Moving vs Copying',
    nodes: [
      {
        label: 'Old Owner',
        sub: 'unique_ptr a',
        detail: 'Owns a big chunk of data on the Heap — only one owner allowed.',
        tone: 'amber',
      },
      {
        label: 'Hand Over',
        sub: 'std::move(a)',
        detail: 'Instead of duplicating every item, simply hand over the key.',
        tone: 'lavender',
      },
      {
        label: 'New Owner',
        sub: 'unique_ptr b',
        detail: 'b becomes the sole owner and automatically cleans it up when done.',
        tone: 'sage',
      },
      {
        label: 'Same Data',
        sub: '0 bytes copied',
        detail: 'Instant O(1) transfer — no wasted time or doubled memory.',
        tone: 'sky',
      },
    ],
  },
  8: {
    title: 'Built-in Tools (STL)',
    nodes: [
      {
        label: 'Your Data',
        sub: 'Numbers or text',
        detail: 'Start with any collection of items you need to store or search.',
        tone: 'amber',
      },
      {
        label: 'Container',
        sub: 'vector / map',
        detail: 'Pick vector for fast lists, or unordered_map for instant lookups.',
        tone: 'sky',
      },
      {
        label: 'Algorithm',
        sub: 'sort / find_if',
        detail: 'Reuse battle-tested C++ tools instead of writing tricky loops by hand.',
        tone: 'lavender',
      },
      {
        label: 'Fast Answer',
        sub: 'O(1) / O(log N)',
        detail: 'Clean, readable code that runs at peak speed.',
        tone: 'sage',
      },
    ],
  },
  9: {
    title: 'One Blueprint, Any Type',
    nodes: [
      {
        label: 'Blueprint',
        sub: 'template<T>',
        detail: 'Write a function once using placeholder type T instead of copying it.',
        tone: 'lavender',
      },
      {
        label: 'Type Rule',
        sub: 'Concept',
        detail: 'Optional C++20 Concepts state clearly what types are allowed.',
        tone: 'amber',
      },
      {
        label: 'Auto-Build',
        sub: 'int / double',
        detail: 'The compiler stamps out exact versions for each type you actually use.',
        tone: 'sky',
      },
      {
        label: 'Zero Cost',
        sub: 'Fast native code',
        detail: 'Same speed as hand-writing every version yourself.',
        tone: 'sage',
      },
    ],
  },
  10: {
    title: 'Safe Multi-Tasking',
    nodes: [
      {
        label: 'Worker A',
        sub: 'Thread 1',
        detail: 'Tries to update shared data while running in parallel.',
        tone: 'sky',
      },
      {
        label: 'Worker B',
        sub: 'Thread 2',
        detail: 'Waits politely for its turn so updates never overwrite each other.',
        tone: 'coral',
      },
      {
        label: 'Single Key',
        sub: 'std::mutex',
        detail: 'An RAII lock lets only one thread hold the key at a time.',
        tone: 'amber',
      },
      {
        label: 'Shared Data',
        sub: 'No collision',
        detail: 'Always consistent, zero random data-race bugs.',
        tone: 'sage',
      },
    ],
  },
};

const TONE_VARS = {
  amber: {
    bg: 'var(--accent-amber-soft)',
    border: 'var(--accent-amber-border)',
    text: 'var(--accent-amber)',
  },
  sky: {
    bg: 'var(--accent-sky-soft)',
    border: 'var(--accent-sky-border)',
    text: 'var(--accent-sky)',
  },
  sage: {
    bg: 'var(--accent-sage-soft)',
    border: 'var(--accent-sage-border)',
    text: 'var(--accent-sage)',
  },
  lavender: {
    bg: 'var(--accent-lavender-soft)',
    border: 'var(--accent-lavender-border)',
    text: 'var(--accent-lavender)',
  },
  coral: {
    bg: 'var(--accent-coral-soft)',
    border: 'var(--accent-coral-border)',
    text: 'var(--accent-coral)',
  },
};

interface ConceptStageVisualProps {
  worldId: number;
  subtitle?: string;
}

export const ConceptStageVisual: React.FC<ConceptStageVisualProps> = ({
  worldId,
  subtitle,
}) => {
  const flow = WORLD_FLOWS[worldId] ?? WORLD_FLOWS[1];
  const [activeIdx, setActiveIdx] = useState(0);
  const activeNode = flow.nodes[activeIdx] ?? flow.nodes[0];
  const activeTone = TONE_VARS[activeNode.tone];

  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Clean Header */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: 'var(--accent-sage)' }}
          />
          <span
            className="text-xs font-mono font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            {flow.title}
          </span>
        </div>
        <span className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
          {subtitle ? `${subtitle} · ` : ''}hover any step
        </span>
      </div>

      {/* Interactive 4-Step Cards (Theme-Aware & Crystal Clear) */}
      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
          {flow.nodes.map((node, i) => {
            const c = TONE_VARS[node.tone];
            const isActive = i === activeIdx;

            return (
              <button
                key={node.label}
                type="button"
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => setActiveIdx(i)}
                className="relative flex flex-col items-start text-left p-3.5 rounded-xl border transition-all cursor-pointer"
                style={{
                  backgroundColor: isActive ? c.bg : 'var(--bg-panel)',
                  borderColor: isActive ? c.text : c.border,
                  borderWidth: isActive ? '2px' : '1px',
                  transform: isActive ? 'translateY(-2px)' : 'none',
                }}
              >
                <div className="w-full flex items-center justify-between mb-2">
                  <span
                    className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded"
                    style={{
                      backgroundColor: isActive ? c.text : 'var(--bg-surface-muted)',
                      color: isActive ? 'var(--bg-elevated)' : 'var(--text-muted)',
                    }}
                  >
                    0{i + 1}
                  </span>
                  {i < flow.nodes.length - 1 && (
                    <span
                      className="font-mono text-xs hidden lg:inline"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      →
                    </span>
                  )}
                </div>

                <div
                  className="font-display font-bold text-sm leading-tight"
                  style={{ color: c.text }}
                >
                  {node.label}
                </div>
                <div
                  className="text-xs mt-1 leading-snug"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {node.sub}
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Plain-English Explanation Strip */}
        <div
          className="mt-4 rounded-lg px-4 py-3 border flex items-start gap-2.5 text-sm leading-relaxed"
          style={{
            backgroundColor: activeTone.bg,
            borderColor: activeTone.border,
            color: 'var(--text-primary)',
          }}
        >
          <span
            className="font-mono text-[10px] font-bold px-2 py-0.5 rounded shrink-0 mt-0.5"
            style={{
              backgroundColor: activeTone.text,
              color: 'var(--bg-elevated)',
            }}
          >
            0{activeIdx + 1}
          </span>
          <div>
            <strong>{activeNode.label}:</strong> {activeNode.detail}
          </div>
        </div>
      </div>
    </div>
  );
};
