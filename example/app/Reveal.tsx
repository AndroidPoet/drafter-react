'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/**
 * Holds a card's chart animation until the card scrolls into view, and replays
 * it each time the card comes back. The chart itself is still server-rendered:
 * this only pauses its CSS animation and remounts it to restart.
 */
export function Reveal({
  children,
  className,
  delayMs = 0,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly delayMs?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [visit, setVisit] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setVisit((v) => v + 1);
      },
      { threshold: 0.4 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={className ? `reveal ${className}` : 'reveal'}
      data-inview={inView ? '' : undefined}
      style={{ '--reveal-delay': `${delayMs}ms` } as CSSProperties}
    >
      <div key={visit}>{children}</div>
    </section>
  );
}
