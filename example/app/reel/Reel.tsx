'use client';

import { useEffect, useState, type ReactNode } from 'react';

export interface ReelSlide {
  readonly key: string;
  /** Shown under the stage; text-only slides leave it out. */
  readonly title?: string;
  readonly node: ReactNode;
}

const DEFAULT_HOLD_MS = 2800;

/**
 * A full-screen slideshow for screen recording: one chart at a time, each
 * mounted fresh so its entrance animation plays.
 *
 * Keys: Space pauses, arrows step, R restarts, T switches light/dark.
 * `?hold=3500` changes the time per slide; `?theme=light|dark` forces a theme.
 */
export function Reel({ slides }: { readonly slides: readonly ReelSlide[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [holdMs, setHoldMs] = useState(DEFAULT_HOLD_MS);
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hold = Number(params.get('hold'));
    if (hold >= 500) setHoldMs(hold);
    const forced = params.get('theme');
    setTheme(
      forced === 'light' || forced === 'dark'
        ? forced
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
    );
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), holdMs);
    return () => window.clearTimeout(timer);
  }, [index, playing, holdMs, slides.length]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === ' ') setPlaying((p) => !p);
      else if (event.key === 'ArrowRight') setIndex((i) => (i + 1) % slides.length);
      else if (event.key === 'ArrowLeft') setIndex((i) => (i - 1 + slides.length) % slides.length);
      else if (event.key === 'r' || event.key === 'R') {
        setIndex(0);
        setPlaying(true);
      } else if (event.key === 't' || event.key === 'T') setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slides.length]);

  const slide = slides[index];
  if (!slide) return null;
  const chartCount = slides.filter((s) => s.title).length;
  const chartNumber = slides.slice(0, index + 1).filter((s) => s.title).length;

  return (
    <div className="reel" data-theme={theme ?? undefined} data-paused={playing ? undefined : ''}>
      <div className="reel-top">
        <span className="reel-brand">drafter-react</span>
        <span className="reel-count">
          {slide.title ? `${String(chartNumber).padStart(2, '0')} / ${chartCount}` : ''}
        </span>
      </div>
      <div className="reel-stage" key={slide.key}>
        <div className={slide.title ? 'reel-card' : 'reel-card reel-card-plain'}>{slide.node}</div>
        <h2 className="reel-title">{slide.title ?? ' '}</h2>
      </div>
      <div className="reel-progress">
        <div key={index} style={{ animationDuration: `${holdMs}ms` }} />
      </div>
    </div>
  );
}
