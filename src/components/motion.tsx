import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { cn, seededValue } from '../lib/utils';
import { EASE_OUT, MOTION, prefersReducedMotion } from '../lib/motion';

/* ---------- MaskLine: a heading line revealed from behind a baseline ---------- */
export function MaskLine({
  children,
  className,
  delay = 0,
  as: Tag = 'span',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: keyof React.JSX.IntrinsicElements;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const reduced = useReducedMotion();
  const Comp = Tag as React.ElementType;
  // Resting state is VISIBLE (y: 0). The mask slide-in only plays from an in-view keyframe,
  // so a throttled / background tab or reduced motion never leaves the heading hidden.
  return (
    <Comp className={cn('block overflow-hidden pb-[0.06em]', className)}>
      <motion.span
        ref={ref}
        className="block"
        initial={false}
        animate={inView && !reduced ? { y: ['112%', '0%'] } : { y: '0%' }}
        transition={{ duration: MOTION.reveal, ease: EASE_OUT, delay }}
      >
        {children}
      </motion.span>
    </Comp>
  );
}

/* ---------- DrawSvg: draws stroked SVG figures on scroll, pulses the hot node ---------- */
const SHAPE_SELECTOR = 'path, line, polyline, polygon, circle, rect, ellipse';

export function DrawSvg({
  svg,
  className,
  live = true,
}: {
  svg: string;
  className?: string;
  live?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const svgEl = host.querySelector('svg');
    if (!svgEl) return;
    const shapes = Array.from(svgEl.querySelectorAll<SVGGeometryElement>(SHAPE_SELECTOR)).filter((s) => {
      const explicit = s.getAttribute('stroke');
      if (explicit === 'none') return false;
      const cs = window.getComputedStyle(s);
      return cs.stroke !== 'none' && cs.stroke !== '';
    });
    if (!shapes.length) return;

    const reduced = prefersReducedMotion();
    if (reduced) return;
    // In a hidden tab rAF is paused — skip the draw setup so strokes stay fully visible.
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

    shapes.forEach((s) => {
      s.setAttribute('pathLength', '1');
      s.style.strokeDasharray = '1';
      s.style.strokeDashoffset = '1';
      s.style.opacity = '0.999';
    });

    let cleanup: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        gsap.to(shapes, {
          strokeDashoffset: 0,
          duration: 0.75,
          stagger: 0.028,
          ease: 'power2.out',
          scrollTrigger: { trigger: host, start: 'top 86%', once: true },
          onComplete: () => {
            shapes.forEach((s) => {
              s.style.strokeDasharray = '';
              s.style.strokeDashoffset = '';
            });
          },
        });
      }, host);
      cleanup = () => ctx.revert();
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [svg]);

  return (
    <span
      ref={ref}
      className={cn('raw-svg block', live && 'fig-live', className)}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

/* ---------- ReadingThread: scroll-linked red thread along the lesson ---------- */
export function ReadingThread({ targetId, className }: { targetId: string; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    if (prefersReducedMotion()) {
      bar.style.transform = 'scaleY(0)';
      return;
    }
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const target = document.getElementById(targetId);
      if (!target) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          bar,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: target, start: 'top 30%', end: 'bottom 78%', scrub: 0.35 },
          },
        );
      });
      cleanup = () => ctx.revert();
    })();
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [targetId]);

  return (
    <div className={cn('reading-thread -left-7 hidden lg:block', className)} aria-hidden="true">
      <i ref={ref as React.RefObject<HTMLElement>} />
    </div>
  );
}

/* ---------- PalaceProgress: the palace grows as lessons are completed ---------- */
const PALACE_SEGS: { d: string; w?: number }[] = [
  // 1 outer arch frame
  { d: 'M28 182V72c0-24 22-42 50-42h44c28 0 50 18 50 42v110' },
  // 2 left columns
  { d: 'M48 182V84M56 182V84M64 182V84' },
  // 3 right columns
  { d: 'M136 182V84M144 182V84M152 182V84' },
  // 4 capitals
  { d: 'M42 80h28M42 80v6M70 80v6M130 80h28M130 80v6M158 80v6' },
  // 5 inner arch
  { d: 'M74 182V118c0-14 12-24 26-24s26 10 26 24v64' },
  // 6 inner corridor
  { d: 'M82 182V120c0-10 8-18 18-18s18 8 18 18v62' },
  // 7 door
  { d: 'M92 182v-34c0-5 4-9 8-9s8 4 8 9v34' },
  // 8 steps
  { d: 'M22 182h156M30 172h140M38 162h124M56 182l18-20M144 182l-18-20' },
  // 9 hatching
  { d: 'M74 100l8 8M74 112l8 8M74 124l8 8M126 100l-8 8M126 112l-8 8M126 124l-8 8' },
];

export function PalaceProgress({
  done,
  total = 9,
  className,
}: {
  done: number;
  total?: number;
  className?: string;
}) {
  const lit = Array.from({ length: total }, (_, i) => (done > i ? 1 : 0));
  const complete = done >= total;
  return (
    <svg
      viewBox="0 0 200 200"
      className={cn('h-full w-full', className)}
      fill="none"
      stroke="var(--ink)"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={`Дворец памяти: пройдено ${done} из ${total} уроков`}
    >
      {PALACE_SEGS.map((seg, i) => {
        const visible = Math.min(i, total - 1);
        return (
          <path
            key={i}
            d={seg.d}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - (lit[visible] ? 1 : 0)}
            className="palace-seg"
            opacity={lit[visible] ? 1 : 0.22}
            style={{ transitionDelay: `${i * 40}ms` }}
          />
        );
      })}
      {/* hot node — current location */}
      {!complete ? (
        <circle
          cx="100"
          cy="154"
          r="4"
          fill="var(--red)"
          stroke="none"
          style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'fig-pulse 2.6s ease-in-out infinite' }}
        />
      ) : (
        <g>
          <circle cx="100" cy="154" r="4" fill="var(--red)" stroke="none" />
          <path d="M86 52l14-16 14 16" stroke="var(--red)" strokeWidth="1.6" />
          <path d="M100 36v-8M88 40l-5-5M112 40l5-5" stroke="var(--red)" strokeWidth="1.4" />
        </g>
      )}
    </svg>
  );
}

/* ---------- InkSpecks: tiny ink splashes on seal stamp ---------- */
export function InkSpecks({ burst, count = 14 }: { burst: boolean; count?: number }) {
  if (!burst) return null;
  return (
    <span className="pointer-events-none absolute inset-0 block" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2 + seededValue(i + 3) * 0.5;
        const dist = 46 + seededValue(i + 17) * 46;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        const size = 2 + seededValue(i + 31) * 3.5;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 block rounded-full bg-accent"
            style={{ width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }}
            initial={{ x: 0, y: 0, opacity: 0.9, scale: 1 }}
            animate={{ x: dx, y: dy, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.65 + seededValue(i + 5) * 0.25, ease: EASE_OUT }}
          />
        );
      })}
    </span>
  );
}

export { useMounted };

function useMounted(): boolean {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
