import type { CSSProperties, ReactNode } from 'react';
import type { Size } from '../core/geometry.js';
import { chartCss } from './styles.js';

/** Props every chart accepts: its box, appearance and entrance animation. */
export interface ChartFrameProps {
  /** Width of the drawing in user units; also the rendered pixel width. Default 480. */
  readonly width?: number;
  /** Height of the drawing in user units. Default 300. */
  readonly height?: number;
  /** `auto` follows the visitor's `prefers-color-scheme`. Default `light`. */
  readonly scheme?: 'light' | 'dark' | 'auto';
  /** Play the entrance animation. Default true. */
  readonly animate?: boolean;
  readonly durationMs?: number;
  /** Accessible name announced by screen readers. */
  readonly label?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
}

const DEFAULT_WIDTH = 480;
const DEFAULT_HEIGHT = 300;

/** The drawing box a chart lays its geometry out in. */
export function frameSize(frame: ChartFrameProps): Size {
  return { width: frame.width ?? DEFAULT_WIDTH, height: frame.height ?? DEFAULT_HEIGHT };
}

/**
 * The single host every chart wraps: an `<svg>` carrying the theme, the
 * accessible name and the animation switch. It has no state and no effects, so
 * a chart renders in a React Server Component and ships no JavaScript.
 */
export function Chart({
  scheme = 'light',
  animate = true,
  durationMs = 1100,
  label,
  className,
  style,
  children,
  ...frame
}: ChartFrameProps & { readonly children?: ReactNode }) {
  const { width, height } = frameSize(frame);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className ? `drafter ${className}` : 'drafter'}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      role="img"
      aria-label={label}
      data-scheme={scheme}
      data-animate={animate ? '' : undefined}
      style={{ '--drafter-duration': `${durationMs}ms`, ...style } as CSSProperties}
    >
      <style dangerouslySetInnerHTML={{ __html: chartCss }} />
      {children}
    </svg>
  );
}

/** A CSS animation delay, for staggering marks. */
export function delay(ms: number): CSSProperties {
  return { animationDelay: `${Math.round(ms)}ms` };
}
