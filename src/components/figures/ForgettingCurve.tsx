import { useId, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { EASE_OUT } from '../../lib/motion';
import { cn } from '../../lib/utils';

/**
 * «Кривая забывания» — нативная SVG-инфографика урока 1 (референс 1180×870).
 * Геометрия: plot x 118..1104, y(100%) = 285, y(50%) = 512, y(0%) = 740.
 * Все цвета — CSS-переменные тем; текст — настоящие <text>.
 * Состояние покоя — полностью видимое; анимация draw-in идёт ключевыми кадрами
 * только в активной вкладке, во вьюпорте и без prefers-reduced-motion.
 */

const FONT_SERIF = 'var(--font-serif)';
const FONT_MONO = 'var(--font-mono)';

const SOLID_SEGMENTS = [
  'M118 285 C120 360 250 440 394 476', // 100% → 58% (20 мин)
  'M394 285 C430 335 620 368 820 376', // 100% → 80% (1 день)
  'M820 285 C860 322 990 345 1104 358', // 100% → 84% (3 дня)
];

const JUMPS = ['M394 476 V285', 'M820 376 V285', 'M1104 358 V285'];

const MARKERS = [
  { x: 394, y: 285, n: '1' },
  { x: 820, y: 285, n: '2' },
  { x: 1104, y: 285, n: '3' },
];

const DASHED = 'M118 285 C150 360 280 450 520 540 C700 600 930 635 1104 644';

const FILL =
  'M118 285 C120 360 250 440 394 476 V285 C430 335 620 368 820 376 V285 C860 322 990 345 1104 358 V740 H118 Z';

const X_TICKS = [118, 394, 617, 820, 1104];
const Y_TICKS = [285, 512, 740];

const X_LABELS: [number, string][] = [
  [118, 'сразу'],
  [394, '20 мин'],
  [617, '1 час'],
  [820, '1 день'],
  [1104, '3 дня'],
];

const DESC =
  'Кривая забывания: без повторов память падает с 100% до 21% к трём дням. С повторами каждый провал мельче — 58%, 80%, 84% — и повтор возвращает след к 100%.';

export function ForgettingCurve({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const reduced = useReducedMotion();
  const playing = inView && !reduced;
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `fc-title-${rawId}`;
  const descId = `fc-desc-${rawId}`;

  const draw = (delay = 0, duration = 0.65) =>
    playing
      ? {
          initial: false,
          animate: { pathLength: [0, 1] },
          transition: { duration, ease: EASE_OUT, delay },
        }
      : {};

  const fade = (delay = 0, duration = 0.5, to = 1) =>
    playing
      ? {
          initial: false,
          animate: { opacity: [0, to] },
          transition: { duration, ease: EASE_OUT, delay },
        }
      : {};

  const pop = (delay = 0) =>
    playing
      ? {
          initial: false,
          animate: { scale: [0.55, 1] },
          transition: { duration: 0.42, ease: EASE_OUT, delay },
        }
      : {};

  const markerStyle = { transformBox: 'fill-box' as const, transformOrigin: 'center' as const };

  return (
    <svg
      ref={ref}
      viewBox={compact ? '92 256 1040 514' : '0 0 1180 870'}
      className={cn('block h-auto w-full', className)}
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      focusable="false"
    >
      <title id={titleId}>Кривая забывания</title>
      <desc id={descId}>{DESC}</desc>

      {/* grid */}
      <path d="M60 285 H1120 M60 512 H1120" fill="none" stroke="var(--line)" strokeWidth={1} />

      {/* pale red area under the "with repetition" curve */}
      <motion.path
        d={FILL}
        fill="var(--red-pale)"
        stroke="none"
        opacity={0.8}
        {...fade(0.25, 0.9, 0.8)}
      />

      {/* dashed series: no repetition */}
      <motion.path
        d={DASHED}
        fill="none"
        stroke="var(--muted)"
        strokeWidth={2}
        strokeDasharray="6 7"
        strokeLinecap="round"
        {...fade(0.25, 0.7)}
      />
      <motion.circle cx={1104} cy={644} r={9} fill="var(--muted)" {...pop(0.75)} style={markerStyle} />

      {/* solid series: with repetition */}
      {SOLID_SEGMENTS.map((d, i) => (
        <motion.path
          key={`seg-${i}`}
          d={d}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={2.5}
          strokeLinecap="round"
          {...draw(0.08 + i * 0.28)}
        />
      ))}
      {JUMPS.map((d, i) => (
        <motion.path
          key={`jump-${i}`}
          d={d}
          fill="none"
          stroke="var(--red)"
          strokeWidth={2.5}
          strokeLinecap="round"
          {...draw(0.2 + i * 0.28, 0.28)}
        />
      ))}

      {/* numbered red markers on the 100% line */}
      {MARKERS.map((m, i) => (
        <motion.g key={`marker-${i}`} {...pop(0.28 + i * 0.28)} style={markerStyle}>
          <circle cx={m.x} cy={m.y} r={17} fill="var(--red)" />
          <text
            x={m.x}
            y={m.y + 7}
            textAnchor="middle"
            fill="#fff"
            style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700 }}
          >
            {m.n}
          </text>
        </motion.g>
      ))}

      {/* axes + ticks */}
      <path d="M118 270 V752 M100 740 H1120" fill="none" stroke="var(--ink)" strokeWidth={2} />
      <path
        d={X_TICKS.map((x) => `M${x} 740 v12`).join(' ') + ' ' + Y_TICKS.map((y) => `M106 ${y} H118`).join(' ')}
        fill="none"
        stroke="var(--ink)"
        strokeWidth={2}
      />

      {/* axis labels */}
      {!compact ? (
        <motion.g {...fade(0.15)}>
          {[
            [291, '100%'],
            [518, '50%'],
            [746, '0'],
          ].map(([y, t]) => (
            <text
              key={String(t)}
              x={98}
              y={Number(y)}
              textAnchor="end"
              fill="var(--ink)"
              style={{ fontFamily: FONT_MONO, fontSize: 21, fontWeight: 500 }}
            >
              {t}
            </text>
          ))}
          {X_LABELS.map(([x, t]) => (
            <text
              key={t}
              x={x}
              y={778}
              textAnchor="middle"
              fill="var(--ink)"
              style={{ fontFamily: FONT_MONO, fontSize: 21, fontWeight: 500 }}
            >
              {t}
            </text>
          ))}
          {/* end label of the dashed series */}
          <text
            x={1176}
            y={626}
            textAnchor="end"
            fill="var(--ink-2)"
            style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 500 }}
          >
            ≈ 21%
          </text>
        </motion.g>
      ) : null}

      {/* header: eyebrow / title / subtitle */}
      {!compact ? (
        <motion.g {...fade(0.05, 0.5)}>
          <text
            x={64}
            y={52}
            fill="var(--ink-2)"
            style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 500, letterSpacing: '.12em' }}
          >
            КРИВАЯ ЗАБЫВАНИЯ · ГЕРМАН ЭББИНГАУЗ, 1885
          </text>
          <text
            x={64}
            y={122}
            fill="var(--ink)"
            style={{ fontFamily: FONT_SERIF, fontSize: 62, fontWeight: 600, letterSpacing: '-.02em' }}
          >
            Кривая забывания
          </text>
          <text
            x={64}
            y={164}
            fill="var(--muted)"
            style={{ fontFamily: FONT_SERIF, fontSize: 23, fontWeight: 400 }}
          >
            Схема: кривая забывания — без повторения след тает уже к концу дня
          </text>
        </motion.g>
      ) : null}

      {/* legend + stat */}
      {!compact ? (
        <motion.g {...fade(0.12, 0.5)}>
          <path d="M64 222 H150" fill="none" stroke="var(--ink-2)" strokeWidth={2} strokeDasharray="8 8" strokeLinecap="round" />
          <text x={162} y={229} fill="var(--ink-2)" style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 500 }}>
            без повтора
          </text>
          <path d="M346 222 H424" fill="none" stroke="var(--ink)" strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={434} cy={222} r={9} fill="var(--red)" />
          <text x={452} y={229} fill="var(--ink)" style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 500 }}>
            с повторами
          </text>
          <text x={1104} y={232} textAnchor="end" style={{ fontFamily: FONT_MONO, fontSize: 30 }}>
            <tspan fill="var(--ink-2)" fontWeight={600}>21%</tspan>
            <tspan fill="var(--muted)" fontWeight={400}> → </tspan>
            <tspan fill="var(--ink)" fontWeight={700}>84%</tspan>
          </text>
        </motion.g>
      ) : null}
    </svg>
  );
}

export default ForgettingCurve;
