import React from 'react';
import { motion } from 'framer-motion';
import { MemoryCell, MemoryDiagramData } from '../../types/game';

interface MemoryDiagramProps {
  data: MemoryDiagramData;
  activeLine?: number;
  traceLines?: string[];
  className?: string;
}

const STATUS_STYLE: Record<
  NonNullable<MemoryCell['status']>,
  { bg: string; border: string; badge: string; text: string }
> = {
  normal: {
    bg: '#1E222D',
    border: '#383E4F',
    badge: '#383E4F',
    text: '#E6E8F0',
  },
  highlight: {
    bg: '#172A46',
    border: '#3B82F6',
    badge: '#2563EB',
    text: '#DBEAFE',
  },
  pointer: {
    bg: '#2A1F42',
    border: '#8B5CF6',
    badge: '#7C3AED',
    text: '#EDE9FE',
  },
  freed: {
    bg: '#311A1E',
    border: '#EF4444',
    badge: '#DC2626',
    text: '#FECACA',
  },
  leak: {
    bg: '#332011',
    border: '#F97316',
    badge: '#EA580C',
    text: '#FFEDD5',
  },
  moved: {
    bg: '#22252E',
    border: '#64748B',
    badge: '#475569',
    text: '#94A3B8',
  },
  null: {
    bg: '#1E2028',
    border: '#4B5563',
    badge: '#4B5563',
    text: '#9CA3AF',
  },
};

export const MemoryDiagram: React.FC<MemoryDiagramProps> = ({
  data,
  activeLine,
  traceLines,
  className = '',
}) => {
  const hasTrace = Boolean(traceLines && traceLines.length > 0 && activeLine !== undefined);
  const currentTraceLine = hasTrace ? (traceLines![activeLine! - 1] ?? '') : '';

  // Map each cell name to the first line index (0-based) that references it
  const cellLineMatch = React.useMemo(() => {
    const map = new Map<string, number>();
    if (!hasTrace) return map;
    for (const cell of data.cells) {
      const safeName = cell.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${safeName}\\b`);
      const idx = traceLines!.findIndex((l) => re.test(l));
      if (idx !== -1) map.set(cell.id, idx);
    }
    return map;
  }, [data.cells, hasTrace, traceLines]);

  const anyCellMatchesTrace = cellLineMatch.size > 0;
  const stackCells = data.cells.filter((c) => c.region === 'stack');
  const heapCells = data.cells.filter((c) => c.region === 'heap');
  const hasBoth = stackCells.length > 0 && heapCells.length > 0;

  const cellWidth = hasBoth ? 196 : 228;
  const cellHeight = 76;
  const gapY = 18;
  const padX = 24;
  const padTop = 58;
  const leftColX = padX;
  const rightColX = hasBoth ? 320 : padX;
  const hasArrows = (data.arrows?.length ?? 0) > 0;
  const svgWidth = hasBoth
    ? 540
    : hasArrows
    ? Math.max(380, padX * 2 + cellWidth + 110)
    : Math.max(320, padX * 2 + cellWidth);
  const maxRows = Math.max(stackCells.length, heapCells.length, 1);
  const svgHeight = padTop + maxRows * (cellHeight + gapY) + 18;

  const positions = new Map<string, { x: number; y: number; w: number; h: number }>();

  stackCells.forEach((cell, i) => {
    positions.set(cell.id, {
      x: leftColX,
      y: padTop + i * (cellHeight + gapY),
      w: cellWidth,
      h: cellHeight,
    });
  });

  heapCells.forEach((cell, i) => {
    positions.set(cell.id, {
      x: hasBoth ? rightColX : leftColX,
      y: padTop + i * (cellHeight + gapY),
      w: cellWidth,
      h: cellHeight,
    });
  });

  return (
    <div
      className={`rounded-2xl border-2 overflow-hidden ${className}`}
      style={{
        backgroundColor: '#13161D',
        borderColor: '#2A2F3D',
        boxShadow: '0 6px 0 0 rgba(0,0,0,0.18)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{ backgroundColor: '#1A1E28', borderColor: '#2A2F3D' }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
          <span className="text-xs font-display font-bold tracking-wide uppercase text-[#CBD5E1]">
            {data.title || 'Live Memory Map'}
          </span>
        </div>
        <span className="text-[11px] font-mono text-[#64748B]">RAM Diagram</span>
      </div>

      {/* SVG Canvas */}
      <div className="p-2 overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto block mx-auto"
          style={{ maxWidth: hasBoth ? '580px' : '420px' }}
        >
          <defs>
            <marker
              id="arrow-blue"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#60A5FA" />
            </marker>
            <marker
              id="arrow-red"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#F87171" />
            </marker>
            <marker
              id="arrow-amber"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#FB923C" />
            </marker>
          </defs>

          {/* Subtle blueprint grid */}
          <pattern id="mem-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
          </pattern>
          <rect width={svgWidth} height={svgHeight} fill="url(#mem-grid)" />

          {/* Column Labels */}
          {stackCells.length > 0 && (
            <text
              x={leftColX + cellWidth / 2}
              y={32}
              textAnchor="middle"
              fill="#60A5FA"
              fontSize="11"
              fontWeight="700"
              fontFamily="Space Grotesk, sans-serif"
              letterSpacing="1.5"
            >
              STACK (FAST / AUTO)
            </text>
          )}
          {heapCells.length > 0 && (
            <text
              x={(hasBoth ? rightColX : leftColX) + cellWidth / 2}
              y={32}
              textAnchor="middle"
              fill="#C084FC"
              fontSize="11"
              fontWeight="700"
              fontFamily="Space Grotesk, sans-serif"
              letterSpacing="1.5"
            >
              HEAP (DYNAMIC)
            </text>
          )}

          {/* Arrows */}
          {(data.arrows ?? []).map((arrow, idx) => {
            const from = positions.get(arrow.from);
            const to = positions.get(arrow.to);
            if (!from || !to) return null;

            const isCrossCol = Math.abs(from.x - to.x) > 40;
            const strokeColor =
              arrow.status === 'dangling'
                ? '#F87171'
                : arrow.status === 'moved'
                ? '#FB923C'
                : arrow.color || '#60A5FA';
            const markerId =
              arrow.status === 'dangling'
                ? 'url(#arrow-red)'
                : arrow.status === 'moved'
                ? 'url(#arrow-amber)'
                : 'url(#arrow-blue)';

            let pathD = '';
            let labelX = 0;
            let labelY = 0;

            if (isCrossCol) {
              const x1 = from.x + from.w;
              const y1 = from.y + from.h / 2;
              const x2 = to.x;
              const y2 = to.y + to.h / 2;
              const midX = (x1 + x2) / 2;
              pathD = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2 - 4} ${y2}`;
              labelX = midX;
              labelY = (y1 + y2) / 2 - 10;
            } else {
              const x1 = from.x + from.w;
              const y1 = from.y + from.h / 2;
              const x2 = to.x + to.w;
              const y2 = to.y + to.h / 2;
              const curveX = Math.max(x1, x2) + 46;
              pathD = `M ${x1} ${y1} C ${curveX} ${y1}, ${curveX} ${y2}, ${x2 + 4} ${y2}`;
              labelX = curveX + 4;
              labelY = (y1 + y2) / 2 + 4;
            }

            return (
              <g key={idx}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2.5"
                  markerEnd={markerId}
                  className={arrow.dashed || arrow.status === 'dangling' ? 'animate-dash-flow' : ''}
                />
                {arrow.label && (
                  <g>
                    <rect
                      x={labelX - 28}
                      y={labelY - 12}
                      width="56"
                      height="17"
                      rx="6"
                      fill="#0F1219"
                      stroke={strokeColor}
                      strokeWidth="1"
                    />
                    <text
                      x={labelX}
                      y={labelY}
                      textAnchor="middle"
                      fill={strokeColor}
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {arrow.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Memory Cells */}
          {data.cells.map((cell) => {
            const pos = positions.get(cell.id);
            if (!pos) return null;

            const safeName = cell.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const nameRe = new RegExp(`\\b${safeName}\\b`);
            const firstIdx = cellLineMatch.get(cell.id);
            const isDeclared =
              !anyCellMatchesTrace || firstIdx === undefined || firstIdx < (activeLine ?? 0);
            const isActiveCell =
              anyCellMatchesTrace && hasTrace && nameRe.test(currentTraceLine);

            const effectiveStatus: NonNullable<MemoryCell['status']> = anyCellMatchesTrace
              ? isActiveCell
                ? 'highlight'
                : cell.status === 'highlight'
                ? 'normal'
                : cell.status ?? 'normal'
              : cell.status ?? 'normal';
            const st = STATUS_STYLE[effectiveStatus];

            return (
              <motion.g
                key={cell.id}
                initial={{ opacity: 0.65, y: 6 }}
                animate={{
                  opacity: isDeclared ? 1 : 0.28,
                  scale: isActiveCell ? 1.035 : 1,
                  y: 0,
                }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              >
                {/* Address pill */}
                <text
                  x={pos.x + 2}
                  y={pos.y - 6}
                  fill={isActiveCell ? '#60A5FA' : '#64748B'}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {cell.address}
                </text>
                {cell.note && (
                  <text
                    x={pos.x + pos.w - 2}
                    y={pos.y - 6}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize="9.5"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {cell.note}
                  </text>
                )}

                {/* Box */}
                <rect
                  x={pos.x}
                  y={pos.y}
                  width={pos.w}
                  height={pos.h}
                  rx="12"
                  fill={st.bg}
                  stroke={st.border}
                  strokeWidth={isActiveCell ? '2.8' : '2'}
                />

                {/* Top row: name + type */}
                <text
                  x={pos.x + 12}
                  y={pos.y + 24}
                  fill="#FFFFFF"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {cell.name}
                </text>

                <rect
                  x={pos.x + pos.w - 78}
                  y={pos.y + 10}
                  width="66"
                  height="19"
                  rx="6"
                  fill={st.badge}
                  opacity="0.9"
                />
                <text
                  x={pos.x + pos.w - 45}
                  y={pos.y + 23}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {cell.type.length > 10 ? cell.type.slice(0, 9) + '…' : cell.type}
                </text>

                {/* Value */}
                <text
                  x={pos.x + 12}
                  y={pos.y + 56}
                  fill={isDeclared ? st.text : '#64748B'}
                  fontSize="16"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {isDeclared ? cell.value : '?'}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>

      {data.caption && (
        <div
          className="px-4 py-2.5 text-xs border-t text-[#94A3B8]"
          style={{ backgroundColor: '#161A22', borderColor: '#2A2F3D' }}
        >
          {data.caption}
        </div>
      )}
    </div>
  );
};
