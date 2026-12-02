import { useState } from 'react';
import { cn } from './class-names';

export interface RingsChartSeries {
  key: string;
  label: string;
  /** 0–100. */
  value: number;
  /** A text-colour class. The ring and its legend swatch draw in `currentColor`. */
  colorClass: string;
}

export interface RingsChartProps {
  /** Outermost ring first. Five fit comfortably. */
  series: RingsChartSeries[];
  /** Names the chart for assistive technology. */
  label: string;
  /** For a dark surface such as the sign-in panel. */
  isInverse?: boolean;
  className?: string;
}

const STROKE_WIDTH = 5.5;
const OUTER_RADIUS = 46;
// One stroke plus a two-unit gap in the surface colour, so neighbouring rings
// read as separate marks without an outline drawn round them.
const RING_STEP = STROKE_WIDTH + 2;

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value));
}

/**
 * Concentric progress rings, one per series, beside a legend that prints every
 * value. Nothing has to be read from colour alone, and the paler hues never
 * carry their own contrast. Pointing at or selecting a ring or a legend row
 * dims the other rings and highlights that series' colour bar and value in the
 * legend, keeping the centre of the rings clear.
 */
export function RingsChart({
  series,
  label,
  isInverse = false,
  className,
}: RingsChartProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const activeKey = selectedKey ?? hoveredKey;
  const active = series.find((item) => item.key === activeKey);

  const toggleSelected = (key: string) => {
    if (selectedKey === key) {
      setSelectedKey(null);
      setHoveredKey(null);
      return;
    }
    setSelectedKey(key);
  };

  return (
    <div className={cn('flex items-center gap-5 sm:gap-7', className)}>
      <div className="relative size-36 shrink-0 sm:size-40">
        <svg
          viewBox="0 0 100 100"
          role="img"
          aria-label={label}
          className="size-full"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedKey(null);
          }}
        >
          {series.map((item, index) => {
            const radius = OUTER_RADIUS - index * RING_STEP;
            const isActive = active?.key === item.key;
            const isDimmed = active !== undefined && !isActive;
            return (
              <g
                key={item.key}
                data-series-key={item.key}
                className={cn(item.colorClass, 'cursor-pointer transition-opacity duration-200', isDimmed && 'opacity-25')}
                onClick={(event) => {
                  event.stopPropagation();
                  toggleSelected(item.key);
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch') setHoveredKey(item.key);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType !== 'touch') {
                    setHoveredKey((current) => (current === item.key ? null : current));
                  }
                }}
              >
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={RING_STEP}
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity={isActive ? 0.24 : 0.14}
                  strokeWidth={STROKE_WIDTH}
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={isActive ? STROKE_WIDTH + 0.75 : STROKE_WIDTH}
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={`${clampPercent(item.value)} 100`}
                  transform="rotate(-90 50 50)"
                  className="animate-ring-fill"
                  style={{ animationDelay: `${index * 90}ms` }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <ul className="min-w-0 flex-1 space-y-0.5">
        {series.map((item) => {
          const isActive = active?.key === item.key;
          const isSelected = selectedKey === item.key;
          const isDimmed = active !== undefined && !isActive;
          return (
            <li key={item.key}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleSelected(item.key)}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch') setHoveredKey(item.key);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType !== 'touch') {
                    setHoveredKey((current) => (current === item.key ? null : current));
                  }
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-all duration-200',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris-500',
                  isActive && (isInverse ? 'bg-white/15 ring-1 ring-inset ring-white/25' : 'bg-iris-50/90 ring-1 ring-inset ring-iris-200/80 shadow-sm'),
                  isDimmed && 'opacity-45',
                )}
              >
                <span aria-hidden="true" className="flex w-3 shrink-0 items-center justify-center">
                  <span
                    className={cn(
                      'rounded-full bg-current transition-all duration-200',
                      item.colorClass,
                      isActive ? 'h-5 w-1.5 shadow-[0_0_8px_currentColor]' : 'size-2.5',
                    )}
                  />
                </span>
                <span
                  className={cn(
                    'min-w-0 flex-1 truncate text-[0.6875rem] font-bold uppercase tracking-wider transition-colors',
                    isActive
                      ? isInverse
                        ? 'text-white'
                        : 'text-ink'
                      : isInverse
                        ? 'text-white/70'
                        : 'text-ink-muted',
                  )}
                >
                  {item.label}
                </span>
                <span
                  className={cn(
                    'rounded-md px-1.5 py-0.5 text-sm font-bold tabular-nums transition-all duration-200',
                    isActive &&
                      (isInverse
                        ? 'bg-white/20 text-base font-black ring-1 ring-inset ring-white/40'
                        : cn(item.colorClass, 'bg-white text-base font-black shadow-sm ring-2 ring-inset ring-current')),
                  )}
                >
                  <span className={cn(isInverse ? 'text-white' : 'text-ink')}>{item.value}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
