import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { DATA, LESSONS } from '../../data/content';
import { cn, lessonNumberFromText } from '../../lib/utils';

/* Small inline icons used only on the homepage (brand set has no chart/clock glyphs). */
export const BARS_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 20V11M12 20V5M19 20V14"/></svg>`;
export const CLOCK_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.1 2"/></svg>`;

/* Two-letter weekday names, Monday-first. */
export const WEEKDAY_2 = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

/* First available lesson of a module (same rule as the old “Путь” list). */
export function moduleEntryLesson(mi: number, rec: number | null, isLessonDone: (n: number) => boolean): number | null {
  const m = DATA.modules[mi];
  if (!m) return null;
  if (rec !== null && m.lessons.some((l) => lessonNumberFromText(l.t) === rec)) return rec;
  // Номер 0 — вводный урок: не отбрасываем его проверкой на истинность,
  // а берём только строки, начинающиеся с номера («0. ...», «1. ...»).
  const numbered = m.lessons
    .filter((l) => /^\d+\./.test(l.t))
    .map((l) => lessonNumberFromText(l.t));
  const nums = numbered.filter((n) => LESSONS[n] && !isLessonDone(n));
  if (nums.length) return Math.min(...nums);
  const all = numbered.filter((n) => LESSONS[n]);
  return all.length ? Math.min(...all) : null;
}

/* Count-up for “timecode” numbers. Resting state is the final value; ticks only once in view. */
export function CountUp({
  value,
  pad = 2,
  duration = 760,
  className,
}: {
  value: number;
  pad?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const reduced = useReducedMotion();
  const [n, setN] = useState(value);

  useEffect(() => {
    if (!inView || reduced || document.visibilityState === 'hidden') {
      setN(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Watchdog: if rAF is throttled (background tab, low power), never leave a half-counted number.
    const settle = window.setTimeout(() => setN(value), duration + 140);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
    };
  }, [inView, reduced, value, duration]);

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {String(n).padStart(pad, '0')}
    </span>
  );
}

/* Thin gradient progress bar that fills once when it scrolls into view. */
export function FillBar({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const reduced = useReducedMotion();
  const w = `${Math.max(0, Math.min(100, value))}%`;
  return (
    <span ref={ref} className={cn('block overflow-hidden rounded-full', className)}>
      <i
        className={cn('block h-full rounded-full', barClassName)}
        style={{
          width: w,
          transformOrigin: 'left center',
          animation: inView && !reduced ? 'bar-fill .9s cubic-bezier(.16,1,.3,1) both' : undefined,
        }}
      />
    </span>
  );
}
