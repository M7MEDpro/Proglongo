import React, { useState } from 'react';

interface PipelineStage {
  label: string;
  sub: string;
  caption: string;
  fill: string;
  stroke: string;
  text: string;
}

const WORLD_PIPELINES: Record<number, { title: string; badge: string; stages: PipelineStage[] }> = {
  1: {
    title: 'Program Execution Flow',
    badge: 'Runtime',
    stages: [
      {
        label: 'Enter main()',
        sub: 'OS entry point',
        caption: 'The operating system hands control to int main() and begins executing top to bottom.',
        fill: '#fdf3dc',
        stroke: '#c4800c',
        text: '#7c4d00',
      },
      {
        label: 'Evaluate',
        sub: 'Values & types',
        caption: 'Variables reserve typed Stack slots and expressions compute concrete values.',
        fill: '#e8f1fb',
        stroke: '#1a4b84',
        text: '#143866',
      },
      {
        label: 'Stream <<',
        sub: 'std::cout buffer',
        caption: 'The insertion operator pushes formatted characters into the output buffer.',
        fill: '#f1eaf9',
        stroke: '#663b99',
        text: '#4c2b75',
      },
      {
        label: 'return 0',
        sub: 'Exit status OK',
        caption: 'Returning 0 signals to the OS that the program finished cleanly with zero errors.',
        fill: '#e4f4ec',
        stroke: '#146c43',
        text: '#0e4f31',
      },
    ],
  },
  2: {
    title: 'Control Flow Pipeline',
    badge: 'Branching',
    stages: [
      {
        label: 'Condition',
        sub: 'Boolean test',
        caption: 'C++ evaluates the expression to true or false (with short-circuiting on && / ||).',
        fill: '#fdf3dc',
        stroke: '#c4800c',
        text: '#7c4d00',
      },
      {
        label: 'Branch',
        sub: 'if / switch',
        caption: 'Only the matching path executes; other branches are jumped right over.',
        fill: '#e8f1fb',
        stroke: '#1a4b84',
        text: '#143866',
      },
      {
        label: 'Iterate',
        sub: 'for / while',
        caption: 'Loops repeat the body until the stop condition turns false or break runs.',
        fill: '#f1eaf9',
        stroke: '#663b99',
        text: '#4c2b75',
      },
      {
        label: 'Continue',
        sub: 'Next statement',
        caption: 'Control exits the block and resumes sequentially below the closing brace.',
        fill: '#e4f4ec',
        stroke: '#146c43',
        text: '#0e4f31',
      },
    ],
  },
  3: {
    title: 'Call Stack Frame',
    badge: 'Stack',
    stages: [
      {
        label: 'Push Frame',
        sub: 'Allocate locals',
        caption: 'Calling a function pushes a private Stack frame for its parameters and locals.',
        fill: '#fdf3dc',
        stroke: '#c4800c',
        text: '#7c4d00',
      },
      {
        label: 'Bind Args',
        sub: 'Value vs &ref',
        caption: 'Value params copy data; reference params (&) bind directly to the caller’s variable.',
        fill: '#e8f1fb',
        stroke: '#1a4b84',
        text: '#143866',
      },
      {
        label: 'Execute Body',
        sub: 'Scoped work',
        caption: 'Instructions run inside the frame; recursive calls stack another frame on top.',
        fill: '#f1eaf9',
        stroke: '#663b99',
        text: '#4c2b75',
      },
      {
        label: 'Pop & Return',
        sub: 'Auto cleanup',
        caption: 'The return value hands back to the caller and the frame is instantly popped.',
        fill: '#e4f4ec',
        stroke: '#146c43',
        text: '#0e4f31',
      },
    ],
  },
  4: {
    title: 'Contiguous Memory Layout',
    badge: 'RAM',
    stages: [
      {
        label: 'Base Addr',
        sub: 'Slot [0]',
        caption: 'Elements begin at a single starting address in contiguous memory.',
        fill: '#fdf3dc',
        stroke: '#c4800c',
        text: '#7c4d00',
      },
      {
        label: 'Offset Math',
        sub: 'i × sizeof(T)',
        caption: 'C++ multiplies the index by the byte size of one element to jump straight there.',
        fill: '#e8f1fb',
        stroke: '#1a4b84',
        text: '#143866',
      },
      {
        label: 'O(1) Access',
        sub: 'Cache friendly',
        caption: 'Sequential storage lets CPU cache lines prefetch neighboring items for free.',
        fill: '#f1eaf9',
        stroke: '#663b99',
        text: '#4c2b75',
      },
      {
        label: 'Scope Exit',
        sub: 'Auto release',
        caption: 'std::array and std::vector automatically release memory when leaving scope.',
        fill: '#e4f4ec',
        stroke: '#146c43',
        text: '#0e4f31',
      },
    ],
  },
  5: {
    title: 'Pointer Indirection',
    badge: 'Addresses',
    stages: [
      {
        label: 'Address &x',
        sub: 'e.g. 0x100',
        caption: 'The address-of operator (&) returns the exact RAM location of variable x.',
        fill: '#fdf3dc',
        stroke: '#c4800c',
        text: '#7c4d00',
      },
      {
        label: 'int* p',
        sub: 'Stores 0x100',
        caption: 'The pointer variable holds that memory address (or nullptr when empty).',
        fill: '#e8f1fb',
        stroke: '#1a4b84',
        text: '#143866',
      },
      {
        label: 'Dereference',
        sub: 'Follow *p',
        caption: 'Check p != nullptr, then follow the address to reach the target box in RAM.',
        fill: '#f1eaf9',
        stroke: '#663b99',
        text: '#4c2b75',
      },
      {
        label: 'Update x',
        sub: 'Direct write',
        caption: 'Writing *p = 99 mutates the real target variable at address 0x100.',
        fill: '#e4f4ec',
        stroke: '#146c43',
        text: '#0e4f31',
      },
    ],
  },
  6: {
    title: 'RAII Object Lifecycle',
    badge: 'Ownership',
    stages: [
      {
        label: 'Construct',
        sub: 'Acquire',
        caption: 'The constructor initializes member invariants and acquires needed resources.',
        fill: '#fdf3dc',
        stroke: '#c4800c',
        text: '#7c4d00',
      },
      {
        label: 'Active Use',
        sub: 'Valid state',
        caption: 'Methods operate safely; virtual/override dispatch runs through vtables.',
        fill: '#e8f1fb',
        stroke: '#1a4b84',
        text: '#143866',
      },
      {
        label: 'Scope Ends }',
        sub: 'Deterministic',
        caption: 'Whether exiting normally or via exception, C++ unwinds objects in LIFO order.',
        fill: '#f1eaf9',
        stroke: '#663b99',
        text: '#4c2b75',
      },
      {
        label: '~Destructor',
        sub: 'Zero leaks',
        caption: 'Resources are released automatically — no garbage collector required.',
        fill: '#e4f4ec',
        stroke: '#146c43',
        text: '#0e4f31',
      },
    ],
  },
  7: {
    title: 'Move Semantics & Smart Pointers',
    badge: 'O(1) Move',
    stages: [
      {
        label: 'Source Owner',
        sub: 'unique_ptr a',
        caption: 'a holds sole ownership of a Heap allocation at an address like 0x9400.',
        fill: '#fdf3dc',
        stroke: '#c4800c',
        text: '#7c4d00',
      },
      {
        label: 'std::move',
        sub: 'Cast to T&&',
        caption: 'Generates zero runtime instructions — simply permits moving from a.',
        fill: '#e8f1fb',
        stroke: '#1a4b84',
        text: '#143866',
      },
      {
        label: 'Ptr Swap',
        sub: '0 bytes copied',
        caption: 'b takes the raw pointer directly in constant O(1) time.',
        fill: '#f1eaf9',
        stroke: '#663b99',
        text: '#4c2b75',
      },
      {
        label: 'Clean State',
        sub: 'a == nullptr',
        caption: 'The source is safely nulled out; only b will delete the Heap memory.',
        fill: '#e4f4ec',
        stroke: '#146c43',
        text: '#0e4f31',
      },
    ],
  },
  8: {
    title: 'STL Container & Algorithm Flow',
    badge: 'Big-O',
    stages: [
      {
        label: 'Container',
        sub: 'vector / map',
        caption: 'Store data contiguously (vector) or hashed (unordered_map) for peak speed.',
        fill: '#fdf3dc',
        stroke: '#c4800c',
        text: '#7c4d00',
      },
      {
        label: 'Iterators',
        sub: 'begin → end',
        caption: 'Half-open ranges [begin, end) connect containers uniformly to algorithms.',
        fill: '#e8f1fb',
        stroke: '#1a4b84',
        text: '#143866',
      },
      {
        label: '<algorithm>',
        sub: 'sort / find_if',
        caption: 'Pass a lambda predicate to express intent clearly with optimal complexity.',
        fill: '#f1eaf9',
        stroke: '#663b99',
        text: '#4c2b75',
      },
      {
        label: 'Result',
        sub: 'O(1) / O(N log N)',
        caption: 'Clean, reusable code matching hand-tuned loops in performance.',
        fill: '#e4f4ec',
        stroke: '#146c43',
        text: '#0e4f31',
      },
    ],
  },
  9: {
    title: 'C++ Compilation Pipeline',
    badge: 'Compile-Time',
    stages: [
      {
        label: 'Source & AST',
        sub: 'template<T>',
        caption: 'The compiler parses your source code into an Abstract Syntax Tree (AST).',
        fill: '#fdf3dc',
        stroke: '#c4800c',
        text: '#7c4d00',
      },
      {
        label: 'Instantiate',
        sub: 'Check Concepts',
        caption: 'Generic templates stamp out concrete functions only after Concept constraints pass.',
        fill: '#e8f1fb',
        stroke: '#1a4b84',
        text: '#143866',
      },
      {
        label: 'Optimize',
        sub: 'constexpr / dead code',
        caption: 'Evaluates compile-time math and removes discarded if constexpr branches.',
        fill: '#f1eaf9',
        stroke: '#663b99',
        text: '#4c2b75',
      },
      {
        label: 'Machine Code',
        sub: 'Zero overhead',
        caption: 'Emits native CPU instructions — maximum speed with strong compile-time safety.',
        fill: '#e4f4ec',
        stroke: '#146c43',
        text: '#0e4f31',
      },
    ],
  },
  10: {
    title: 'Thread Synchronization',
    badge: 'Concurrency',
    stages: [
      {
        label: 'Threads',
        sub: 'A & B race',
        caption: 'Multiple CPU cores attempt to read/write the same memory concurrently.',
        fill: '#fdf3dc',
        stroke: '#c4800c',
        text: '#7c4d00',
      },
      {
        label: 'std::mutex',
        sub: 'scoped_lock',
        caption: 'RAII lock ensures strictly one thread enters the critical section at a time.',
        fill: '#e8f1fb',
        stroke: '#1a4b84',
        text: '#143866',
      },
      {
        label: 'Critical Sec',
        sub: 'Safe update',
        caption: 'Shared counter or structure updates atomically without torn writes.',
        fill: '#f1eaf9',
        stroke: '#663b99',
        text: '#4c2b75',
      },
      {
        label: 'Auto Unlock',
        sub: 'TSan clean',
        caption: 'When scoped_lock leaves scope, the next waiting thread proceeds safely.',
        fill: '#e4f4ec',
        stroke: '#146c43',
        text: '#0e4f31',
      },
    ],
  },
};

interface ExecutionFlowDiagramProps {
  worldId: number;
  activeStage: number; // 0..3
  isPlaying?: boolean;
}

export const ExecutionFlowDiagram: React.FC<ExecutionFlowDiagramProps> = ({
  worldId,
  activeStage,
  isPlaying = false,
}) => {
  const pipeline = WORLD_PIPELINES[worldId] ?? WORLD_PIPELINES[1];
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const shownIdx = hoveredIdx ?? activeStage;
  const shownStage = pipeline.stages[shownIdx] ?? pipeline.stages[0];

  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{
        backgroundColor: '#fffdf8',
        borderColor: '#1c1915',
        borderWidth: '1.5px',
        boxShadow: '2px 2px 0 0 #1c1915',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-2 border-b"
        style={{
          backgroundColor: '#f6f0e3',
          borderColor: '#dad0bc',
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${isPlaying ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: '#d94e28' }}
          />
          <span className="font-display font-bold text-xs" style={{ color: '#1c1915' }}>
            {pipeline.title}
          </span>
        </div>
        <span
          className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border"
          style={{
            backgroundColor: '#fffdf8',
            borderColor: '#dad0bc',
            color: '#4e493f',
          }}
        >
          {pipeline.badge}
        </span>
      </div>

      {/* Animated SVG Pipeline */}
      <div className="px-3 pt-3 pb-2 overflow-x-auto">
        <svg
          viewBox="0 0 700 116"
          className="w-full h-auto block mx-auto"
          style={{ maxWidth: '720px' }}
        >
          <defs>
            <marker
              id="exec-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#7a7265" />
            </marker>
            <marker
              id="exec-arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#d94e28" />
            </marker>
          </defs>

          {/* Animated Connectors + Traveling Signal Packets */}
          {[0, 1, 2].map((i) => {
            const x1 = 14 + i * 176 + 144;
            const x2 = 14 + (i + 1) * 176 - 5;
            const y = 58;
            const isActiveLink = i === activeStage || i < activeStage;
            const pathId = `pipe-link-${worldId}-${i}`;

            return (
              <g key={pathId}>
                <path
                  id={pathId}
                  d={`M ${x1} ${y} L ${x2} ${y}`}
                  stroke={i < activeStage ? '#d94e28' : '#b8ad99'}
                  strokeWidth="2.2"
                  fill="none"
                  className={isActiveLink ? 'animate-dash-flow' : ''}
                  markerEnd={
                    i < activeStage ? 'url(#exec-arrow-active)' : 'url(#exec-arrow)'
                  }
                />
                {(isPlaying || i === activeStage) && (
                  <circle r="3.6" fill="#d94e28">
                    <animateMotion
                      dur={isPlaying ? '1.05s' : '1.9s'}
                      repeatCount="indefinite"
                      path={`M ${x1} ${y} L ${x2} ${y}`}
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* 4 Pipeline Stage Nodes */}
          {pipeline.stages.map((st, i) => {
            const x = 14 + i * 176;
            const y = 20;
            const w = 144;
            const h = 76;
            const isCurrent = i === activeStage;
            const isDone = i < activeStage;

            return (
              <g
                key={st.label}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Offset shadow for active stage */}
                {isCurrent && (
                  <rect
                    x={x + 3}
                    y={y + 3}
                    width={w}
                    height={h}
                    rx="10"
                    fill="#1c1915"
                  />
                )}

                {/* Stage Box */}
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx="10"
                  fill={isCurrent ? st.fill : isDone ? '#eef7f2' : '#fbf8f1'}
                  stroke={isCurrent ? '#d94e28' : isDone ? '#146c43' : st.stroke}
                  strokeWidth={isCurrent ? '2.4' : '1.5'}
                />

                {/* Top index label */}
                <text
                  x={x + 12}
                  y={y + 18}
                  fill={isCurrent ? '#d94e28' : isDone ? '#146c43' : '#7a7265'}
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {isDone ? '✓ DONE' : `0${i + 1}`}
                </text>

                {/* Active pulse indicator */}
                {isCurrent && (
                  <circle cx={x + w - 14} cy={y + 15} r="4" fill="#d94e28">
                    <animate
                      attributeName="opacity"
                      values="1;0.35;1"
                      dur="1.2s"
                      repeatCount="indefinite"
                    />
                  </circle>
                )}

                {/* Main Label */}
                <text
                  x={x + w / 2}
                  y={y + 44}
                  textAnchor="middle"
                  fill={isCurrent ? st.text : '#1c1915'}
                  fontSize="13.5"
                  fontWeight="700"
                  fontFamily="Space Grotesk, sans-serif"
                >
                  {st.label}
                </text>

                {/* Subtitle */}
                <text
                  x={x + w / 2}
                  y={y + 62}
                  textAnchor="middle"
                  fill="#5c564b"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {st.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Synchronized Scientific Micro-Caption */}
      <div
        className="px-4 py-2 border-t text-xs flex items-center gap-2"
        style={{
          backgroundColor: '#faf6ed',
          borderColor: '#e2d9c6',
          color: '#3a362e',
        }}
      >
        <span
          className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0"
          style={{
            backgroundColor: '#d94e28',
            color: '#fffdf8',
          }}
        >
          0{shownIdx + 1}
        </span>
        <span className="truncate">{shownStage.caption}</span>
      </div>
    </div>
  );
};
