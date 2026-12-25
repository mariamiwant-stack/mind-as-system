import React, { Suspense, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '../lib/utils';

const RiveCanvas = React.lazy(() => import('./RiveCanvas'));

/**
 * Rive slot: if a local `mascot.riv` (authored in the Rive editor) is placed next to index.html,
 * it is loaded via @rive-app/react-canvas (lazy-loaded). Otherwise — and on any load error —
 * the identical "living seal" is rendered with SVG + Motion, driven by the same states:
 * idle → hover → level-up.
 */
export function Mascot({
  className,
  level = 1,
  state = 'idle',
  size = 44,
}: {
  className?: string;
  level?: number;
  state?: 'idle' | 'hover' | 'levelup';
  size?: number;
}) {
  const [hasRive, setHasRive] = useState(false);
  const [riveFailed, setRiveFailed] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    // A local Rive asset is optional: opt in with `window.__MASCOT_RIV__ = './mascot.riv'`
    // (or a `mascot.riv` file + <script>window.__MASCOT_RIV__ = './mascot.riv'</script>) in index.html.
    // Without the asset no request is made, so the console stays clean.
    const w = window as unknown as { __MASCOT_RIV__?: string };
    if (w.__MASCOT_RIV__) setHasRive(true);
  }, []);

  if (hasRive && !riveFailed) {
    return (
      <Suspense fallback={<MascotSvg size={size} level={level} state={state} />}>
        <RiveCanvas
          src={(window as unknown as { __MASCOT_RIV__?: string }).__MASCOT_RIV__ || './mascot.riv'}
          className={cn('block', className)}
          onError={() => setRiveFailed(true)}
        />
      </Suspense>
    );
  }
  return <MascotSvg size={size} level={level} state={state} className={className} reduced={!!reduced} />;
}

export function MascotSvg({
  size = 44,
  level = 1,
  state = 'idle',
  className,
  reduced = false,
}: {
  size?: number;
  level?: number;
  state?: 'idle' | 'hover' | 'levelup';
  className?: string;
  reduced?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const [pulse, setPulse] = useState(false);
  const prevLevel = useRef(level);

  useEffect(() => {
    if (prevLevel.current !== level) {
      prevLevel.current = level;
      setPulse(true);
      const t = window.setTimeout(() => setPulse(false), 900);
      return () => window.clearTimeout(t);
    }
  }, [level]);

  const active = hovered || state === 'hover' || pulse || state === 'levelup';

  return (
    <motion.span
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      animate={
        reduced
          ? {}
          : pulse
            ? { scale: [1, 1.22, 0.94, 1.06, 1], rotate: [0, -10, 8, -3, 0] }
            : hovered
              ? { scale: 1.08, rotate: -6 }
              : { scale: 1, rotate: 0 }
      }
      transition={{ type: 'spring', stiffness: 320, damping: 16 }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
        <circle cx="32" cy="32" r="28.4" stroke="currentColor" strokeWidth="1.6" />
        <motion.circle
          cx="32"
          cy="32"
          r="25"
          stroke="var(--red)"
          strokeWidth="1"
          strokeDasharray="3 7"
          style={{ originX: '32px', originY: '32px' }}
          animate={reduced ? {} : { rotate: active ? 360 : 0 }}
          transition={active ? { duration: 6, repeat: Infinity, ease: 'linear' } : { duration: 0.4 }}
        />
        <path
          d="M19 45V26.4c0-4.6 6-8.8 13-8.8s13 4.2 13 8.8V45"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M19 35.4h26" stroke="currentColor" strokeWidth="1.7" />
        <path d="M23.6 45v-9.6M28.9 45v-9.6M35.1 45v-9.6M40.4 45v-9.6" stroke="currentColor" strokeWidth="1.6" />
        <motion.circle
          cx="32"
          cy="23.4"
          r="2.2"
          fill="var(--red)"
          animate={reduced ? {} : { scale: active ? [1, 1.5, 1] : [1, 1.18, 1], opacity: active ? [1, 0.7, 1] : 1 }}
          transition={reduced ? {} : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '32px', originY: '23.4px' }}
        />
      </svg>
      {pulse ? (
        <motion.span
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-[var(--red)]"
          initial={{ opacity: 0.8, scale: 0.9 }}
          animate={{ opacity: 0, scale: 1.8 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      ) : null}
    </motion.span>
  );
}
