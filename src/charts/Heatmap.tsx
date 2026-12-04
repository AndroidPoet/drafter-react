import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { theme } from '../core/colors.js';

const DEFAULT_BASE_COLOR = '#40c463';
const CELL_SIZE = 8;
const CELL_PADDING = 2;
const WEEKS = 53;

/** Activity on one calendar day; several entries on the same day add up. */
export interface ContributionData {
  readonly date: Date;
  readonly count: number;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Four intensity steps of the base colour, like a contribution calendar. */
function intensity(count: number): number {
  if (count <= 3) return 0.35;
  if (count <= 6) return 0.6;
  if (count <= 9) return 0.8;
  return 1;
}

function isoDay(date: Date): string {
  const pad = (v: number) => `${v}`.padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export interface HeatmapProps extends ChartFrameProps {
  readonly contributions: readonly ContributionData[];
  /** Colour of an active day; its opacity steps up with the count. */
  readonly baseColor?: string;
  /** Colour of a day with no activity. Defaults to the theme's grid colour. */
  readonly backgroundSquareColor?: string;
}

/** A contribution calendar: 53 weeks of day cells ending at the latest date in the data. */
export function Heatmap({
  contributions,
  baseColor = DEFAULT_BASE_COLOR,
  backgroundSquareColor = theme.grid,
  ...frame
}: HeatmapProps) {
  const size = frameSize(frame);

  const countsByDay = new Map<number, number>();
  for (const { date, count } of contributions) {
    const day = startOfDay(date).getTime();
    if (Number.isFinite(day) && Number.isFinite(count)) countsByDay.set(day, (countsByDay.get(day) ?? 0) + count);
  }
  const latest = countsByDay.size > 0 ? new Date(Math.max(...countsByDay.keys())) : startOfDay(new Date());
  const rawStart = addDays(latest, -(WEEKS * 7 - 1));
  const startDate = addDays(rawStart, -rawStart.getDay());

  const step = Math.max(CELL_SIZE, Math.min(size.width / WEEKS, size.height / 7));
  const cell = Math.max(2, step - CELL_PADDING);
  const originX = (size.width - step * WEEKS) / 2;
  const originY = (size.height - step * 7) / 2;

  const cells = [];
  for (let index = 0; index < WEEKS * 7; index++) {
    const day = addDays(startDate, index);
    if (day.getTime() > latest.getTime()) break;
    const count = countsByDay.get(day.getTime()) ?? 0;
    const active = count >= 1;
    cells.push(
      <rect
        key={index}
        className="d-mark"
        x={originX + Math.floor(index / 7) * step}
        y={originY + (index % 7) * step}
        width={cell}
        height={cell}
        rx={Math.min(2, cell * 0.25)}
        fill={active ? baseColor : backgroundSquareColor}
        fillOpacity={active ? intensity(count) : undefined}
      >
        <title>{`${isoDay(day)}: ${count}`}</title>
      </rect>
    );
  }

  return (
    <Chart {...frame}>
      <g className="d-fade">{cells}</g>
    </Chart>
  );
}
