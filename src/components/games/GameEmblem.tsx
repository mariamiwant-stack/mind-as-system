import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { EASE_OUT } from '../../lib/motion';

/**
 * Hand-drawn engraved emblems for the five memory trainers.
 * Strokes are fully visible at rest; the draw-in plays from an in-view keyframe (pathLength 0→1),
 * so a throttled tab or reduced motion never leaves an emblem blank.
 * Hover animations live in CSS on the parent card.
 */
export function GameEmblem({ id, delay = 0 }: { id: string; delay?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const reduced = useReducedMotion();
  const playing = inView && !reduced;

  const d = (i = 0) =>
    playing
      ? {
          initial: false,
          animate: { pathLength: [0, 1] },
          transition: { duration: 0.85, delay: delay + i * 0.09, ease: EASE_OUT },
        }
      : {};

  let content: React.ReactNode = null;

  if (id === 'cards') {
    content = (
      <g>
        <motion.rect x="18" y="28" width="30" height="42" rx="4" transform="rotate(-14 33 49)" {...d(0)} />
        <motion.rect x="30" y="22" width="30" height="42" rx="4" transform="rotate(-2 45 43)" {...d(1)} />
        <motion.rect x="42" y="26" width="30" height="42" rx="4" transform="rotate(10 57 47)" {...d(2)} />
        <motion.path d="M57 37l8 10-8 10-8-10z" {...d(3)} />
        <circle cx="57" cy="47" r="2.3" fill="var(--red)" />
      </g>
    );
  } else if (id === 'chain') {
    content = (
      <g>
        <motion.circle cx="35" cy="48" r="15.5" {...d(0)} />
        <motion.circle cx="61" cy="48" r="15.5" {...d(1)} />
        <motion.path d="M20 40h-7M20 56h-7M76 40h7M76 56h7" {...d(2)} />
        <circle cx="48" cy="48" r="2.6" fill="var(--red)" />
      </g>
    );
  } else if (id === 'back') {
    content = (
      <g>
        <motion.circle cx="48" cy="48" r="26" {...d(0)} />
        <motion.path d="M62 36a17 17 0 1 0 4 16" {...d(1)} />
        <motion.path d="M62 27v10h-10" {...d(2)} />
        <circle cx="48" cy="48" r="2.4" fill="var(--red)" />
      </g>
    );
  } else if (id === 'grid') {
    const dots: [number, number][] = [
      [28, 28], [48, 28], [68, 28],
      [28, 48], [68, 48],
      [28, 68], [48, 68], [68, 68],
    ];
    content = (
      <g>
        <motion.path d="M28 28h40M28 48h40M28 68h40M28 28v40M48 28v40M68 28v40" {...d(0)} />
        {dots.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill="currentColor" stroke="none" />
        ))}
        <motion.circle cx="48" cy="48" r="7" {...d(1)} />
        <circle cx="48" cy="48" r="3.4" fill="var(--red)" stroke="none" />
      </g>
    );
  } else if (id === 'shuffle') {
    content = (
      <g>
        <motion.path d="M18 32C36 32 42 64 60 64h18" {...d(0)} />
        <motion.path d="M68 56l10 8-10 8" {...d(1)} />
        <motion.path d="M18 64C36 64 42 32 60 32h18" {...d(2)} />
        <motion.path d="M68 24l10 8-10 8" {...d(3)} />
        <circle cx="40" cy="48" r="2.4" fill="var(--red)" />
      </g>
    );
  }

  return (
    <svg
      ref={ref}
      viewBox="0 0 96 96"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {content}
    </svg>
  );
}
