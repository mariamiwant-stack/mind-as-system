import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../lib/utils';

/* Renders raw inline SVG strings taken from the prototype content data. */
export function RawSvg({ svg, className }: { svg: string; className?: string }) {
  return <span className={cn('raw-svg block', className)} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/*
 * Reveal: появление блока при входе во вьюпорт.
 * IntersectionObserver + CSS-анимация вместо GSAP ScrollTrigger: нет пересчёта
 * триггеров на главном потоке при каждом скролле, анимация идёт по transform/opacity.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 26,
  as: Tag = 'div',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: keyof React.JSX.IntrinsicElements;
}) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      el.classList.add('is-in');
      return;
    }
    // В фоновой вкладке не скрываем контент: покажем сразу, без анимации при возврате
    if (document.visibilityState === 'hidden') {
      el.classList.add('is-in');
      return;
    }
    // Уже в зоне видимости при монтировании (первый экран, deep link) — играем сразу
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
      el.classList.add('is-in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.disconnect();
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Comp = Tag as React.ElementType;
  return (
    <Comp
      ref={ref as never}
      className={cn('reveal', className)}
      style={{ '--reveal-y': `${y}px`, '--reveal-delay': `${delay}s` } as React.CSSProperties}
    >
      {children}
    </Comp>
  );
}

/* Magic UI–style animated number */
export function NumberTicker({
  value,
  duration = 900,
  className,
}: {
  value: number;
  duration?: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || prev.current === value) {
      setDisplay(value);
      prev.current = value;
      return;
    }
    const from = prev.current;
    const to = value;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    prev.current = value;
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span className={className}>{display}</span>;
}

/* Animated progress ring */
export function ProgressRing({
  value,
  size = 56,
  stroke = 4,
  className,
  children,
}: {
  value: number; // 0..100
  size?: number;
  stroke?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--red)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped / 100)}
          style={{ transition: 'stroke-dashoffset .9s cubic-bezier(.16,1,.3,1)' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">{children}</span>
    </div>
  );
}

/* Aceternity-style spotlight card: tracks the cursor to move a radial glow */
export function SpotlightCard({
  children,
  className,
  as: Tag = 'div',
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
  [key: string]: unknown;
}) {
  const ref = useRef<HTMLElement | null>(null);
  // события мыши копятся до кадра: один getBoundingClientRect и одна запись стилей на кадр
  const pt = useRef<{ x: number; y: number; raf: number }>({ x: 0, y: 0, raf: 0 });
  useEffect(() => () => { if (pt.current.raf) cancelAnimationFrame(pt.current.raf); }, []);
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    pt.current.x = e.clientX;
    pt.current.y = e.clientY;
    if (pt.current.raf) return;
    pt.current.raf = requestAnimationFrame(() => {
      pt.current.raf = 0;
      const node = ref.current;
      if (!node) return;
      const r = node.getBoundingClientRect();
      node.style.setProperty('--mx', `${pt.current.x - r.left}px`);
      node.style.setProperty('--my', `${pt.current.y - r.top}px`);
    });
  };
  const Comp = Tag as React.ElementType;
  return (
    <Comp ref={ref as never} onMouseMove={onMove} className={cn('spotlight-card', className)} {...rest}>
      {children}
    </Comp>
  );
}

/* Subtle 3D tilt on hover (Aceternity 3D card feel) */
export function TiltCard({
  children,
  className,
  max = 6,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedRef = useRef(false);
  const pt = useRef<{ x: number; y: number; raf: number }>({ x: 0, y: 0, raf: 0 });
  useEffect(() => {
    reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => { if (pt.current.raf) cancelAnimationFrame(pt.current.raf); };
  }, []);
  const onMove = (e: React.MouseEvent) => {
    if (reducedRef.current) return;
    pt.current.x = e.clientX;
    pt.current.y = e.clientY;
    if (pt.current.raf) return;
    pt.current.raf = requestAnimationFrame(() => {
      pt.current.raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (pt.current.x - r.left) / r.width - 0.5;
      const py = (pt.current.y - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateZ(0)`;
    });
  };
  const onLeave = () => {
    if (pt.current.raf) { cancelAnimationFrame(pt.current.raf); pt.current.raf = 0; }
    const el = ref.current;
    if (el) el.style.transform = '';
  };
  return (
    <div ref={ref} className={cn('tilt-card', className)} onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </div>
  );
}

/* Magnetic hover: element leans toward the cursor */
export function Magnetic({ children, className, strength = 0.22 }: { children: React.ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const pt = useRef<{ x: number; y: number; raf: number }>({ x: 0, y: 0, raf: 0 });
  useEffect(() => () => { if (pt.current.raf) cancelAnimationFrame(pt.current.raf); }, []);
  const onMove = (e: React.MouseEvent) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pt.current.x = e.clientX;
    pt.current.y = e.clientY;
    if (pt.current.raf) return;
    pt.current.raf = requestAnimationFrame(() => {
      pt.current.raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = pt.current.x - (r.left + r.width / 2);
      const dy = pt.current.y - (r.top + r.height / 2);
      el.style.transform = `translate(${(dx * strength).toFixed(1)}px, ${(dy * strength).toFixed(1)}px)`;
    });
  };
  const onLeave = () => {
    if (pt.current.raf) { cancelAnimationFrame(pt.current.raf); pt.current.raf = 0; }
    const el = ref.current;
    if (el) el.style.transform = '';
  };
  return (
    <span ref={ref} className={cn('inline-block transition-transform duration-300 ease-out', className)} onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </span>
  );
}

/* Aurora background blobs */
export function Aurora({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden="true">
      <div className="aurora left-[-10%] top-[-20%] h-[520px] w-[520px]" />
      <div className="aurora right-[-15%] top-[10%] h-[460px] w-[460px]" style={{ animationDelay: '-8s' }} />
      <div className="aurora left-[30%] bottom-[-30%] h-[560px] w-[560px]" style={{ animationDelay: '-14s' }} />
    </div>
  );
}
