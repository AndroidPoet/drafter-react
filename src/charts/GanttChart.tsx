import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label, formatTick } from '../svg/primitives.js';
import { paletteAt, theme } from '../core/colors.js';

const REVEAL_MS = 2000;
/** Beyond this many whole months, ticks fall back to just the two ends. */
const MAX_MONTH_TICKS = 600;

/** One scheduled task, measured in months from the chart origin. */
export interface GanttTask {
  readonly name: string;
  readonly startMonth: number;
  readonly duration: number;
  readonly color?: string;
}

function finite(value: number): number {
  return Number.isFinite(value) ? Math.max(value, 0) : 0;
}

export interface GanttChartProps extends ChartFrameProps {
  readonly tasks: readonly GanttTask[];
}

/** A Gantt chart: one rounded bar per task on a shared month axis. */
export function GanttChart({ tasks, ...frame }: GanttChartProps) {
  const durationMs = frame.durationMs ?? REVEAL_MS;
  const size = frameSize(frame);
  if (tasks.length === 0) return <Chart {...frame} durationMs={durationMs} />;

  const chartLeft = size.width * 0.2;
  const chartTop = size.height * 0.1;
  const chartWidth = size.width * 0.7;
  const chartHeight = size.height * 0.8;
  const chartBottom = chartTop + chartHeight;

  const spans = tasks.map((t) => ({ start: finite(t.startMonth), duration: finite(t.duration) }));
  const maxMonth = Math.max(1, ...spans.map((s) => s.start + s.duration));
  const rowHeight = Math.max(chartHeight / tasks.length, 1);
  const barHeight = Math.max(rowHeight * 0.8, 1);

  const months = new Set<number>([0, maxMonth]);
  if (maxMonth <= MAX_MONTH_TICKS) {
    for (const s of spans) for (let m = s.start; m <= s.start + s.duration; m++) months.add(m);
  }
  const sorted = [...months].sort((a, b) => a - b);
  const stride = Math.max(1, Math.ceil(sorted.length / Math.max(2, Math.trunc(chartWidth / 22))));

  return (
    <Chart {...frame} durationMs={durationMs}>
      <path
        d={`M${chartLeft},${chartTop}V${chartBottom}H${chartLeft + chartWidth}`}
        fill="none"
        stroke={theme.label}
        strokeWidth={1.5}
      />
      {tasks.map((task, i) => (
        <Label
          key={i}
          text={task.name.length > 9 ? `${task.name.substring(0, 8)}…` : task.name}
          x={chartLeft - 6}
          y={chartTop + i * rowHeight + rowHeight / 2}
          h="end"
          v="center"
        />
      ))}
      {sorted.map((month, i) => {
        const isLast = i === sorted.length - 1;
        if (i % stride !== 0 && !isLast) return null;
        return (
          <Label
            key={month}
            text={formatTick(month)}
            x={Math.min(chartLeft + (month / maxMonth) * chartWidth, size.width - 6)}
            y={chartBottom + 6}
            h={isLast ? 'end' : 'center'}
          />
        );
      })}
      <g className="d-fade">
        {tasks.map((task, i) => {
          const span = spans[i] ?? { start: 0, duration: 0 };
          return (
            <g key={i} className="d-mark">
              <rect
                className="d-grow-right"
                x={chartLeft + (span.start / maxMonth) * chartWidth}
                y={chartTop + i * rowHeight + rowHeight * 0.1}
                width={Math.max((span.duration / maxMonth) * chartWidth, 1)}
                height={barHeight}
                rx={Math.min(6, barHeight / 2)}
                fill={task.color ?? paletteAt(i)}
              />
              <title>{`${task.name}: month ${formatTick(span.start)}–${formatTick(span.start + span.duration)}`}</title>
            </g>
          );
        })}
      </g>
    </Chart>
  );
}
