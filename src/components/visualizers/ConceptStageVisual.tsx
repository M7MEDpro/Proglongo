import React from 'react';

interface FlowNode {
  label: string;
  sub: string;
  tone: 'amber' | 'sky' | 'sage' | 'lavender' | 'coral';
}

const WORLD_FLOWS: Record<number, { title: string; nodes: FlowNode[] }> = {
  1: {
    title: 'How Your First C++ Program Runs',
    nodes: [
      { label: 'main.cpp', sub: 'Source code', tone: 'amber' },
      { label: 'g++', sub: 'Compiler', tone: 'sky' },
      { label: 'main()', sub: 'Entry point', tone: 'lavender' },
      { label: 'stdout', sub: 'Screen output', tone: 'sage' },
    ],
  },
  2: {
    title: 'Control Flow Decision Gate',
    nodes: [
      { label: 'Input', sub: 'State / value', tone: 'amber' },
      { label: 'if / loop', sub: 'Condition check', tone: 'sky' },
      { label: 'Branch A', sub: 'True path', tone: 'sage' },
      { label: 'Continue', sub: 'Next statement', tone: 'lavender' },
    ],
  },
  3: {
    title: 'Function Call & Stack Frame',
    nodes: [
      { label: 'Caller', sub: 'main() frame', tone: 'amber' },
      { label: 'Args', sub: 'Value or &ref', tone: 'sky' },
      { label: 'fn()', sub: 'Local scope', tone: 'lavender' },
      { label: 'return', sub: 'Result back', tone: 'sage' },
    ],
  },
  4: {
    title: 'Contiguous Memory Layout',
    nodes: [
      { label: 'Slot [0]', sub: '0x300 · 4 bytes', tone: 'sky' },
      { label: 'Slot [1]', sub: '0x304 · 4 bytes', tone: 'sky' },
      { label: 'Slot [2]', sub: '0x308 · 4 bytes', tone: 'sky' },
      { label: 'O(1)', sub: 'Direct jump', tone: 'sage' },
    ],
  },
  5: {
    title: 'Pointer Indirection Model',
    nodes: [
      { label: 'int* p', sub: '0x108 (holds addr)', tone: 'lavender' },
      { label: '&x', sub: 'Address 0x100', tone: 'amber' },
      { label: '*p', sub: 'Dereference', tone: 'sky' },
      { label: 'int x', sub: 'Actual value', tone: 'sage' },
    ],
  },
  6: {
    title: 'RAII Object Lifecycle',
    nodes: [
      { label: 'Ctor()', sub: 'Acquire resource', tone: 'sky' },
      { label: 'Object', sub: 'Valid invariant', tone: 'sage' },
      { label: 'Scope }', sub: 'Lifetime ends', tone: 'amber' },
      { label: '~Dtor()', sub: 'Auto cleanup', tone: 'lavender' },
    ],
  },
  7: {
    title: 'Modern Ownership Transfer',
    nodes: [
      { label: 'Owner A', sub: 'unique_ptr', tone: 'amber' },
      { label: 'std::move', sub: 'O(1) cast', tone: 'lavender' },
      { label: 'Owner B', sub: 'New sole owner', tone: 'sage' },
      { label: 'Heap', sub: '0 bytes copied', tone: 'sky' },
    ],
  },
  8: {
    title: 'STL Container & Algorithm Pipeline',
    nodes: [
      { label: 'Container', sub: 'vector / map', tone: 'sky' },
      { label: 'Iterators', sub: 'begin() → end()', tone: 'amber' },
      { label: '<algorithm>', sub: 'sort / find_if', tone: 'lavender' },
      { label: 'Fast Result', sub: 'O(1) / O(log N)', tone: 'sage' },
    ],
  },
  9: {
    title: 'Compile-Time Template Instantiation',
    nodes: [
      { label: 'template<T>', sub: 'Generic blueprint', tone: 'lavender' },
      { label: 'Concept', sub: 'Type constraint', tone: 'amber' },
      { label: 'Compiler', sub: 'Stamps int/double', tone: 'sky' },
      { label: 'Zero Cost', sub: 'Native machine', tone: 'sage' },
    ],
  },
  10: {
    title: 'Thread-Safe Shared State',
    nodes: [
      { label: 'Thread A', sub: 'Requests lock', tone: 'sky' },
      { label: 'Thread B', sub: 'Waits safely', tone: 'coral' },
      { label: 'std::mutex', sub: 'RAII lock_guard', tone: 'amber' },
      { label: 'Shared Data', sub: 'No data race', tone: 'sage' },
    ],
  },
};

const NODE_COLORS = {
  amber: { fill: '#272013', stroke: '#f59e0b', text: '#fde68a', sub: '#d6a45b' },
  sky: { fill: '#122130', stroke: '#38bdf8', text: '#bae6fd', sub: '#7aa7c7' },
  sage: { fill: '#12261c', stroke: '#4ade80', text: '#bbf7d0', sub: '#78b891' },
  lavender: { fill: '#1f1830', stroke: '#a78bfa', text: '#ddd6fe', sub: '#9e8fd1' },
  coral: { fill: '#2b161a', stroke: '#f87171', text: '#fecaca', sub: '#c97e7e' },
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

  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{
        backgroundColor: '#11141b',
        borderColor: '#252a36',
      }}
    >
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{ backgroundColor: '#161a24', borderColor: '#252a36' }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#4ade80]" />
          <span className="text-xs font-mono font-bold text-[#e2e8f0]">
            {flow.title}
          </span>
        </div>
        {subtitle && (
          <span className="text-[11px] font-mono text-[#64748b] hidden sm:inline">
            {subtitle}
          </span>
        )}
      </div>

      <div className="p-4 overflow-x-auto">
        <svg viewBox="0 0 680 148" className="w-full h-auto block mx-auto" style={{ maxWidth: '680px' }}>
          <defs>
            <marker
              id="flow-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b" />
            </marker>
          </defs>

          {flow.nodes.map((node, i) => {
            const x = 16 + i * 168;
            const y = 30;
            const w = 136;
            const h = 84;
            const c = NODE_COLORS[node.tone];

            return (
              <g key={node.label}>
                {/* Animated connector arrow */}
                {i < flow.nodes.length - 1 && (
                  <path
                    d={`M ${x + w + 2} ${y + h / 2} L ${x + 168 - 6} ${y + h / 2}`}
                    stroke="#64748b"
                    strokeWidth="2.2"
                    fill="none"
                    markerEnd="url(#flow-arrow)"
                    className="animate-dash-flow"
                  />
                )}

                {/* Node step badge */}
                <text
                  x={x + 6}
                  y={y - 9}
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  0{i + 1}
                </text>

                {/* Node box */}
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx="10"
                  fill={c.fill}
                  stroke={c.stroke}
                  strokeWidth="1.8"
                />

                {/* Label */}
                <text
                  x={x + w / 2}
                  y={y + 38}
                  textAnchor="middle"
                  fill={c.text}
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.label}
                </text>

                {/* Sublabel */}
                <text
                  x={x + w / 2}
                  y={y + 60}
                  textAnchor="middle"
                  fill={c.sub}
                  fontSize="10.5"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
