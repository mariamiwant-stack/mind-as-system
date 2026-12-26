import { useId, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { EASE_OUT } from '../../lib/motion';
import { cn } from '../../lib/utils';

/**
 * Урок 0 · «Шесть измеримых результатов» — нативная SVG-схема вводного урока.
 * Плитки: списки (дворец), числа и даты, имена и лица, английские слова,
 * тезисы выступления и интервалы повторения. Все цвета — CSS-переменные тем;
 * состояние покоя — полностью видимое, анимация — только во вьюпорте без reduced-motion.
 */

const FONT_SERIF = 'var(--font-serif)';
const FONT_MONO = 'var(--font-mono)';
const FONT_SANS = 'var(--font-sans)';

const TILE_W = 300;
const TILE_H = 190;
const COLS = [40, 360, 680];
const ROWS = [118, 326];

type Outcome = {
  n: string;
  metric: string;
  size: number;
  label: string;
  detail: string;
  accent?: boolean;
};

const OUTCOMES: Outcome[] = [
  { n: '01', metric: '20+', size: 46, label: 'слов в списке', detail: 'дворец памяти · вперёд и назад' },
  { n: '02', metric: '15–20', size: 46, label: 'цифр, дат, телефонов', detail: 'числовые коды и образы' },
  { n: '03', metric: '15–20', size: 46, label: 'имён и лиц', detail: 'черта → имя → образ' },
  {
    n: '04',
    metric: '10',
    size: 46,
    label: 'английских слов за урок',
    detail: '8 из 10 — на следующий день',
    accent: true,
  },
  { n: '05', metric: '5–7', size: 46, label: 'тезисов без бумажки', detail: 'доклад и выступление' },
  { n: '06', metric: '1–3–7–14–30', size: 26, label: 'дни повторений', detail: 'интервалы держат след' },
];

const DESC =
  'После курса вы сможете: запоминать списки из 20+ слов по дворцу памяти, числа, даты и телефоны из 15–20 цифр, 15–20 имён и лиц, 10 английских слов за 15-минутный урок с удержанием 8 из 10 на следующий день, 5–7 тезисов выступления без бумажки и возвращать выученное по интервалам 1–3–7–14–30 дней.';

const tileFill = (o: Outcome) => (o.accent ? 'var(--red-pale)' : 'var(--hc-card-2)');
const tileStroke = (o: Outcome) => (o.accent ? 'var(--hc-accent)' : 'var(--hc-line)');

export function OutcomesFigure({
  className,
  compact = false,
  caption,
}: {
  className?: string;
  compact?: boolean;
  caption?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const reduced = useReducedMotion();
  const playing = inView && !reduced;
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `oc-title-${rawId}`;
  const descId = `oc-desc-${rawId}`;

  const fade = (delay = 0, duration = 0.5) =>
    playing
      ? {
          initial: false,
          animate: { opacity: [0, 1] },
          transition: { duration, ease: EASE_OUT, delay },
        }
      : {};

  const rise = (delay = 0, duration = 0.55) =>
    playing
      ? {
          initial: false,
          animate: { opacity: [0, 1], y: [14, 0] },
          transition: { duration, ease: EASE_OUT, delay },
        }
      : {};

  /* Компактный вариант для миниатюр (NextStepCard): только крупные цифры результатов. */
  if (compact) {
    return (
      <svg
        ref={ref}
        viewBox="0 0 1000 240"
        className={cn('block h-auto w-full', className)}
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        focusable="false"
      >
        <title id={titleId}>Результаты курса</title>
        <desc id={descId}>{DESC}</desc>
        {OUTCOMES.map((o, i) => {
          const x = COLS[i % 3];
          const y = i < 3 ? 20 : 136;
          return (
            <motion.g key={o.n} {...rise(0.04 + i * 0.06)}>
              <rect
                x={x}
                y={y}
                width={TILE_W}
                height={100}
                rx={16}
                fill={tileFill(o)}
                stroke={tileStroke(o)}
                strokeWidth={1.4}
              />
              <text
                x={x + TILE_W / 2}
                y={y + 63}
                textAnchor="middle"
                fill="var(--hc-ink)"
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: o.size < 30 ? 26 : 44,
                  fontWeight: 600,
                  letterSpacing: '-.01em',
                }}
              >
                {o.metric}
              </text>
            </motion.g>
          );
        })}
      </svg>
    );
  }

  return (
    <>
      <svg
        ref={ref}
        viewBox="0 0 1000 560"
        className={cn('block h-auto w-full', className)}
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        focusable="false"
      >
        <title id={titleId}>Результаты курса</title>
        <desc id={descId}>{DESC}</desc>

        <motion.g {...fade(0.02, 0.5)}>
          <text
            x={40}
            y={38}
            fill="var(--hc-ink-2)"
            style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 600, letterSpacing: '.12em' }}
          >
            ПОСЛЕ КУРСА · ЧТО ВЫ СМОЖЕТЕ
          </text>
          <text
            x={40}
            y={86}
            fill="var(--hc-ink)"
            style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 600, letterSpacing: '-.02em' }}
          >
            Шесть измеримых результатов
          </text>
        </motion.g>

        {OUTCOMES.map((o, i) => {
          const x = COLS[i % 3];
          const y = ROWS[Math.floor(i / 3)];
          return (
            <motion.g key={o.n} {...rise(0.06 + i * 0.07)}>
              <rect
                x={x}
                y={y}
                width={TILE_W}
                height={TILE_H}
                rx={18}
                fill={tileFill(o)}
                stroke={tileStroke(o)}
                strokeWidth={1.4}
              />
              <text
                x={x + 22}
                y={y + 32}
                fill="var(--hc-accent)"
                style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 700, letterSpacing: '.08em' }}
              >
                {o.n}
              </text>
              <text
                x={x + 22}
                y={y + (o.size < 30 ? 90 : 104)}
                fill="var(--hc-ink)"
                style={{ fontFamily: FONT_SERIF, fontSize: o.size, fontWeight: 600, letterSpacing: '-.02em' }}
              >
                {o.metric}
              </text>
              <text
                x={x + 22}
                y={y + 138}
                fill="var(--hc-ink)"
                style={{ fontFamily: FONT_SANS, fontSize: 17, fontWeight: 600 }}
              >
                {o.label}
              </text>
              <text
                x={x + 22}
                y={y + 164}
                fill="var(--hc-muted)"
                style={{ fontFamily: FONT_MONO, fontSize: 12.5, fontWeight: 500 }}
              >
                {o.detail}
              </text>
            </motion.g>
          );
        })}
      </svg>
      {caption ? (
        <p className="mt-4 text-center text-[13px] leading-snug text-[var(--hc-muted)] md:text-[13.5px]">{caption}</p>
      ) : null}
    </>
  );
}

export default OutcomesFigure;
