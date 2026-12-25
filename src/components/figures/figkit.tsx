import { useEffect, useRef } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode, RefObject } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { ICONS } from '../../data/content';
import { EASE_OUT } from '../../lib/motion';
import { cn } from '../../lib/utils';
import { RawSvg } from '../fx';

/**
 * Общий набор для «живых схем» уроков (2–5, 7–9): шрифты, хуки движения,
 * шапка, HUD-карточки, подвал с подсказкой/сбросом/подписью, кнопки-опции.
 */

export const FONT_SANS = 'var(--font-sans)';
export const FONT_MONO = 'var(--font-mono)';
export const FONT_SERIF = 'var(--font-serif)';
export const CENTER: CSSProperties = { transformBox: 'fill-box', transformOrigin: 'center' };

export function useFigureMotion<T extends Element>(ref: RefObject<T | null>) {
  const inViewOnce = useInView(ref as RefObject<Element | null>, { once: true, margin: '-8% 0px' });
  const liveInView = useInView(ref as RefObject<Element | null>, { margin: '0px 0px -12% 0px' });
  const reduced = !!useReducedMotion();
  return { playing: inViewOnce && !reduced, liveInView, reduced };
}

/** Таймеры с автоочисткой при размонтировании. */
export function useTimers() {
  const timers = useRef<Record<string, number | undefined>>({});

  useEffect(() => {
    const t = timers.current;
    return () => {
      Object.keys(t).forEach((k) => {
        const id = t[k];
        if (id) window.clearTimeout(id);
      });
    };
  }, []);

  const later = (key: string, ms: number, fn: () => void) => {
    const id = timers.current[key];
    if (id) window.clearTimeout(id);
    timers.current[key] = window.setTimeout(() => {
      timers.current[key] = undefined;
      fn();
    }, ms);
  };

  const clear = (key: string) => {
    const id = timers.current[key];
    if (id) {
      window.clearTimeout(id);
      timers.current[key] = undefined;
    }
  };

  return { later, clear };
}

/** Наборы motion-пропсов входа: состояние покоя — полностью видимое. */
export function figAnims(playing: boolean) {
  return {
    draw: (delay = 0, duration = 0.5) =>
      playing
        ? {
            initial: false as const,
            animate: { pathLength: [0, 1] },
            transition: { duration, ease: EASE_OUT, delay },
          }
        : {},
    pop: (delay = 0, duration = 0.42) =>
      playing
        ? {
            initial: false as const,
            animate: { scale: [0.45, 1], opacity: [0, 1] },
            transition: { duration, ease: EASE_OUT, delay },
          }
        : {},
    fade: (delay = 0, duration = 0.45, dy = 10) =>
      playing
        ? {
            initial: false as const,
            animate: { opacity: [0, 1], y: [dy, 0] },
            transition: { duration, ease: EASE_OUT, delay },
          }
        : {},
  };
}

export const pad2 = (n: number) => String(n).padStart(2, '0');
export const starWord = (n: number) => (n === 1 ? 'звезда' : 'звезды');

export function svgActivate(fn: () => void) {
  return (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  };
}

/* ---------- HTML-обвязка схемы ---------- */

export function FigHead({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div>
      <p className="home-eyebrow !text-[var(--hc-accent)]">{eyebrow}</p>
      <h3 className="mt-2 font-serif text-[25px] font-semibold leading-tight tracking-[-.02em] text-[var(--hc-ink)] md:text-[31px]">
        {title}
      </h3>
      <p className="mt-2 max-w-[64ch] text-[14.5px] leading-relaxed text-[var(--hc-ink-2)] md:text-[15px]">{subtitle}</p>
    </div>
  );
}

export function Hud({ children }: { children: ReactNode }) {
  return <div className="mt-4 flex flex-wrap items-stretch gap-2.5 md:mt-5">{children}</div>;
}

export function HudCard({
  label,
  children,
  valueClass,
}: {
  label: string;
  children: ReactNode;
  valueClass?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-2.5">
      <span className="home-eyebrow block !text-[9.5px]">{label}</span>
      <span className={cn('mt-1 block font-mono text-[14px] font-bold tabular-nums text-[var(--hc-ink)]', valueClass)}>
        {children}
      </span>
    </div>
  );
}

export function StarMeter({ value, show = true }: { value: number; show?: boolean }) {
  return (
    <span className="flex items-center gap-1" aria-label={`Звёзды: ${show ? value : 0} из 3`}>
      {[0, 1, 2].map((i) => (
        <RawSvg
          key={i}
          svg={ICONS.star}
          className={cn(
            'h-[15px] w-[15px] transition-colors duration-300',
            show && i < value ? 'text-[var(--hc-gold)]' : 'text-[var(--hc-line-2)]',
          )}
        />
      ))}
    </span>
  );
}

export function FigFooter({
  text,
  showReset,
  onReset,
  caption,
}: {
  text: string;
  showReset?: boolean;
  onReset?: () => void;
  caption?: string;
}) {
  return (
    <>
      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p
          className="flex items-start gap-2.5 text-[14px] leading-relaxed text-[var(--hc-ink-2)] md:text-[14.5px]"
          aria-live="polite"
        >
          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--hc-accent)]" aria-hidden="true" />
          <span>{text}</span>
        </p>
        {showReset && onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full border border-[var(--hc-line-2)] px-5 text-[13.5px] font-semibold text-[var(--hc-ink)] transition-colors hover:border-[var(--hc-ink)] hover:bg-[var(--hc-card-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)] md:self-auto"
          >
            <span aria-hidden="true">↺</span> Пройти заново
          </button>
        ) : null}
      </div>
      {caption ? (
        <p className="mt-4 text-center text-[13px] leading-snug text-[var(--hc-muted)] md:text-[13.5px]">{caption}</p>
      ) : null}
    </>
  );
}

export function FigOption({
  children,
  state = 'idle',
  onClick,
  disabled,
}: {
  children: ReactNode;
  state?: 'idle' | 'right' | 'wrong';
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'ff-opt text-left',
        state === 'right' && 'is-right',
        state === 'wrong' && 'is-wrong',
      )}
    >
      {children}
    </button>
  );
}
