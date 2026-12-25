import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { gsap } from 'gsap';
import { cn } from '../../lib/utils';
import { StarMeter } from './figkit';

/**
 * «Магический» набор для живых схем (в духе Magic UI / Aceternity + GSAP):
 *  - Sparks: мерцающие звёздная пыль/искры;
 *  - NumberTicker: тикер чисел для XP;
 *  - FigHowTo: строка «Как играть»;
 *  - FigLegend: легенда схемы;
 *  - RewardSeal: печать-награда со штампом на GSAP.
 */

export { gsap };

export type Spark = { x: number; y: number; r: number; d: number; dur: number; kind: 0 | 1 | 2 };

export function makeSparks(seed: number, n: number, x0: number, y0: number, w: number, h: number): Spark[] {
  const out: Spark[] = [];
  let s = (seed * 9301 + 49297) % 233280;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < n; i++) {
    out.push({
      x: x0 + rnd() * w,
      y: y0 + rnd() * h,
      r: 1.1 + rnd() * 1.5,
      d: rnd() * 4,
      dur: 2.6 + rnd() * 3,
      kind: (i % 3) as 0 | 1 | 2,
    });
  }
  return out;
}

export function Sparks({
  items,
  color = 'var(--hc-gold)',
  className,
}: {
  items: Spark[];
  color?: string;
  className?: string;
}) {
  return (
    <g aria-hidden="true" className={className} style={{ pointerEvents: 'none' }}>
      {items.map((s, i) => (
        <g
          key={i}
          className="mg-twinkle"
          style={{ animationDelay: `${s.d}s`, animationDuration: `${s.dur}s` }}
        >
          {s.kind === 0 ? (
            <circle cx={s.x} cy={s.y} r={s.r} fill={color} />
          ) : s.kind === 1 ? (
            <path
              d={`M${s.x} ${s.y - s.r * 2.4} L${s.x + s.r * 0.7} ${s.y - s.r * 0.7} L${s.x + s.r * 2.4} ${s.y} L${s.x + s.r * 0.7} ${s.y + s.r * 0.7} L${s.x} ${s.y + s.r * 2.4} L${s.x - s.r * 0.7} ${s.y + s.r * 0.7} L${s.x - s.r * 2.4} ${s.y} L${s.x - s.r * 0.7} ${s.y - s.r * 0.7} Z`}
              fill={color}
            />
          ) : (
            <rect
              x={s.x - s.r}
              y={s.y - s.r}
              width={s.r * 2}
              height={s.r * 2}
              transform={`rotate(45 ${s.x} ${s.y})`}
              fill={color}
            />
          )}
        </g>
      ))}
    </g>
  );
}

/** Тикер чисел (Magic UI NumberTicker): плавно догоняет значение; в фоне и при reduced-motion — сразу. */
export function NumberTicker({ value, className }: { value: number; className?: string }) {
  const [shown, setShown] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = value;
    if (from === value) return;
    const instant =
      typeof document !== 'undefined' &&
      (document.visibilityState === 'hidden' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (instant) {
      setShown(value);
      return;
    }
    let raf = 0;
    let start = 0;
    const dur = 520;
    const step = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(from + (value - from) * e));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span className={className}>{shown}</span>;
}

export function FigHowTo({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[14px] leading-relaxed text-[var(--hc-ink-2)] md:text-[14.5px]">
      <span className="home-eyebrow !text-[9.5px] !text-[var(--hc-accent)]">Как играть</span>
      <span className="max-w-[80ch]">{children}</span>
    </p>
  );
}

export type LegendItem = { symbol: ReactNode; label: string };

export function FigLegend({ items, className }: { items: LegendItem[]; className?: string }) {
  return (
    <div
      className={cn(
        'mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] leading-snug text-[var(--hc-ink-2)]',
        className,
      )}
    >
      <span className="home-eyebrow !text-[9.5px]">Легенда</span>
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          <span className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center text-[var(--hc-ink)]">
            {it.symbol}
          </span>
          <span>{it.label}</span>
        </span>
      ))}
    </div>
  );
}

/** Печать-награда: сургучная звезда со штампом на GSAP (Magic-момент финала). */
export function RewardSeal({
  show,
  title,
  sub,
  xp,
  stars,
}: {
  show: boolean;
  title: string;
  sub?: string;
  xp: number;
  stars: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!show || !ref.current) return;
    const el = ref.current;
    const quiet =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.visibilityState === 'hidden';
    if (quiet) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scale: 1.7, rotate: -12, opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.62, ease: 'back.out(2.4)', clearProps: 'transform' },
      );
    }, el);
    return () => ctx.revert();
  }, [show]);

  if (!show) return null;

  return (
    <div className="mg-sealbar mt-4 flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-3 md:px-5">
      <div ref={ref} className="h-[64px] w-[64px] shrink-0">
        <svg viewBox="0 0 72 72" className="h-full w-full" aria-hidden="true" focusable="false">
          <circle cx={36} cy={36} r={32} fill="none" stroke="var(--red)" strokeWidth={1.8} strokeDasharray="2.4 3.6" />
          <circle cx={36} cy={36} r={26} fill="var(--red)" />
          <circle cx={36} cy={36} r={21} fill="none" stroke="var(--paper)" strokeOpacity={0.5} strokeWidth={1.2} />
          <path
            d="M36 21 l4.3 8.8 9.7 1.4 -7 6.8 1.6 9.6 -8.6 -4.5 -8.6 4.5 1.6 -9.6 -7 -6.8 9.7 -1.4 Z"
            fill="var(--paper)"
          />
        </svg>
      </div>
      <div className="min-w-0">
        <p className="home-eyebrow !text-[9.5px] !text-[var(--red)]">Награда</p>
        <p className="mt-0.5 font-serif text-[19px] font-semibold leading-tight tracking-[-.01em] text-[var(--hc-ink)] md:text-[21px]">
          {title}
        </p>
        {sub ? <p className="mt-1 max-w-[56ch] text-[13.5px] leading-snug text-[var(--hc-ink-2)]">{sub}</p> : null}
      </div>
      <div className="ml-auto flex flex-col items-end gap-1.5">
        <span className="font-mono text-[16px] font-bold tabular-nums text-[var(--hc-ink)]">
          +<NumberTicker value={xp} /> XP
        </span>
        <StarMeter value={stars} show />
      </div>
    </div>
  );
}
