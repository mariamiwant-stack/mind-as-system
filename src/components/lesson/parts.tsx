import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ARROW_SVG, BRAND_MARK, CHECK_SVG } from '../../data/content';
import type { Lesson } from '../../data/content';
import { cn } from '../../lib/utils';
import { RawSvg } from '../fx';
import { LessonFigure } from '../figures/LessonFigure';
import sideArt from '../../assets/lessons/side-art.jpg';
import footerCity from '../../assets/home/footer-city.jpg';
import { FerzinLabCredit } from '../FerzinLabCredit';

/* Reveal-once helper for CSS-driven bars: base state is the final width, the class plays once
 * only while the tab is visible and the element is in view. */
export function useRevealPlay<T extends Element>() {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (!inView || reduced || document.visibilityState !== 'visible') {
      setPlay(false);
      return;
    }
    setPlay(true);
  }, [inView, reduced]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'visible') setPlay(false);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return { ref, play };
}

export interface TocItem {
  id: string;
  n: string;
  t: string;
}

/* ---------- Сайдбар: «Содержание» ---------- */
export function LessonToc({
  items,
  active,
  onSelect,
}: {
  items: TocItem[];
  active: string;
  onSelect: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <nav aria-label="Содержание урока" className="lesson-aside-card rounded-[22px] p-6 md:p-7">
      <h3 className="font-serif text-[21px] font-semibold tracking-[-.01em] text-[var(--hc-ink)]">Содержание</h3>
      <ul className="mt-4 flex list-none flex-col gap-1" role="list">
        {items.map((it) => {
          const on = active === it.id;
          return (
            <li key={it.id}>
              <button
                type="button"
                onClick={() => onSelect(it.id)}
                aria-current={on ? 'location' : undefined}
                className={cn(
                  'relative flex min-h-[50px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[15.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]',
                  on
                    ? 'bg-[var(--hc-card-2)] font-semibold text-[var(--hc-ink)]'
                    : 'text-[var(--hc-ink-2)] hover:bg-[var(--hc-card-2)]/70 hover:text-[var(--hc-ink)]',
                )}
              >
                {on ? (
                  reduced ? (
                    <span
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[var(--hc-accent)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <motion.span
                      layoutId="lesson-toc-marker"
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[var(--hc-accent)]"
                      transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                      aria-hidden="true"
                    />
                  )
                ) : null}
                <span
                  className={cn(
                    'font-mono text-[12px] font-semibold tabular-nums',
                    on ? 'text-[var(--hc-accent)]' : 'text-[var(--hc-muted)]',
                  )}
                >
                  {it.n}
                </span>
                <span>{it.t}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ---------- Сайдбар: карточка прогресса ---------- */
export function LessonProgressCard({
  doneCount,
  lessonsTotal,
  pct,
  moduleN,
  modDone,
  moduleTotal,
  isCurrent,
  rec,
  barPlay,
}: {
  doneCount: number;
  lessonsTotal: number;
  pct: number;
  moduleN: number;
  modDone: number;
  moduleTotal: number;
  isCurrent: boolean;
  rec: number | null;
  barPlay: boolean;
}) {
  return (
    <div className="lesson-aside-card rounded-[22px] p-6 md:p-7">
      <div className="font-mono text-[20px] font-bold leading-snug tracking-tight text-[var(--hc-ink)] md:text-[21px]">
        Пройдено <span className="font-medium text-[var(--hc-muted)]">{doneCount} из {lessonsTotal}</span>
      </div>
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--hc-line)]" aria-hidden="true">
        <i
          className={cn(
            'block h-full rounded-full bg-[linear-gradient(90deg,#ffb067,#ff6a3d)]',
            barPlay && 'diary-bar-x',
          )}
          style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
        />
      </div>
      <p className="mt-3.5 text-[14px] leading-relaxed text-[var(--hc-ink-2)]">
        Модуль {moduleN}: {modDone} из {moduleTotal}
        {isCurrent ? ' · текущий' : ''}
      </p>
      {rec ? (
        <a
          href={`#/lesson/${rec}`}
          className="group mt-4 inline-flex items-center gap-2 text-[14.5px] font-semibold text-[var(--hc-accent)] transition-opacity hover:opacity-80"
        >
          Продолжить урок {rec}
          <RawSvg svg={ARROW_SVG} className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </a>
      ) : null}
    </div>
  );
}

/* ---------- Сайдбар: иллюстрация с подписью ---------- */
export function LessonSideArt() {
  return (
    <figure className="lesson-aside-card overflow-hidden rounded-[22px]">
      <img
          decoding="async"
        src={sideArt}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="block h-[360px] w-full object-cover object-[50%_32%] xl:h-[420px]"
      />
      <figcaption className="px-5 py-4 font-mono text-[11px] font-semibold uppercase leading-relaxed tracking-[.16em] text-[var(--hc-muted)]">
        Маленькие шаги ведут к большой памяти
      </figcaption>
    </figure>
  );
}

/* ---------- Сайдбар целиком ---------- */
export function LessonAside({
  tocItems,
  activeSec,
  onSelect,
  doneCount,
  lessonsTotal,
  pct,
  moduleN,
  modDone,
  moduleTotal,
  isCurrent,
  rec,
  barPlay,
}: {
  tocItems: TocItem[];
  activeSec: string;
  onSelect: (id: string) => void;
  doneCount: number;
  lessonsTotal: number;
  pct: number;
  moduleN: number;
  modDone: number;
  moduleTotal: number;
  isCurrent: boolean;
  rec: number | null;
  barPlay: boolean;
}) {
  return (
    <aside aria-label="Сайдбар урока" className="lesson-aside min-w-0 lg:col-span-4">
      <div className="flex flex-col gap-6 md:gap-7 lg:sticky lg:top-24">
        <LessonToc items={tocItems} active={activeSec} onSelect={onSelect} />
        <LessonProgressCard
          doneCount={doneCount}
          lessonsTotal={lessonsTotal}
          pct={pct}
          moduleN={moduleN}
          modDone={modDone}
          moduleTotal={moduleTotal}
          isCurrent={isCurrent}
          rec={rec}
          barPlay={barPlay}
        />
        <LessonSideArt />
      </div>
    </aside>
  );
}

/* ---------- Карточка «Следующий шаг» (после завершения урока) ---------- */
export function NextStepCard({ lesson, nextN }: { lesson: Lesson; nextN: number | null }) {
  return (
    <section className="lesson-next-card mt-10 rounded-[20px] p-6 md:mt-12 md:p-8" aria-label="Следующий шаг">
      <div className="grid items-center gap-6 md:grid-cols-[1fr_auto] md:gap-8">
        <div>
          <p className="home-eyebrow !text-[var(--hc-accent)]">Следующий шаг</p>
          <h3 className="mt-2.5 font-serif text-[24px] font-semibold tracking-[-.01em] text-[var(--hc-ink)] md:text-[28px]">
            {lesson.next.title}
          </h3>
          <p className="mt-3 max-w-[56ch] text-[15.5px] leading-relaxed text-[var(--hc-ink-2)]">{lesson.next.desc}</p>
          <p className="mt-3 font-mono text-[12.5px] text-[var(--hc-muted)]">
            {lesson.next.xp} XP · {lesson.next.minutes} мин
          </p>
          {nextN ? (
            <a
              href={`#/lesson/${nextN}`}
              className="group mt-4 inline-flex items-center gap-2 text-[14.5px] font-semibold text-[var(--hc-accent)] transition-opacity hover:opacity-80"
            >
              Открыть урок {nextN}
              <RawSvg svg={ARROW_SVG} className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
          ) : (
            <p className="mt-4 text-[14.5px] font-semibold text-[var(--hc-ink-2)]">Следующий урок — впереди</p>
          )}
        </div>
        <div className="hidden rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] p-4 md:block">
          <LessonFigure
            lesson={lesson}
            compact
            mode="raw"
            className="w-[200px]"
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- Футер страницы урока ---------- */
export function LessonFooter() {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-[var(--hc-line)] lg:mt-20">
      <img
          decoding="async"
        src={footerCity}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[150px] w-full object-cover opacity-45 [mask-image:linear-gradient(180deg,transparent_0%,#000_55%)]"
      />
      <div className="container-x relative flex flex-col items-center gap-4 py-8 md:flex-row md:justify-between md:gap-8">
        <div className="flex items-center gap-3">
          <a
            href="#/"
            className="flex shrink-0 items-center gap-2.5 font-serif text-[15px] font-semibold text-[var(--hc-ink)]"
            aria-label="Mind as system — на главную"
          >
            <span className="raw-svg block h-7 w-7 text-[var(--hc-ink)]">
              <span dangerouslySetInnerHTML={{ __html: BRAND_MARK }} />
            </span>
            <span>Mind as system</span>
          </a>
          <span className="hidden h-4 w-px bg-[var(--hc-line-2)] sm:block" aria-hidden="true" />
          <a
            href="#/about"
            className="font-mono text-[10.5px] font-semibold uppercase tracking-[.14em] text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-ink)]"
          >
            О курсе
          </a>
        </div>
        <div className="flex flex-col items-center gap-2 md:items-end">
          <p className="text-center font-mono text-[9.5px] font-semibold uppercase leading-relaxed tracking-[.16em] text-[var(--hc-ink-2)] md:text-right">
            Лучшая версия тебя начинается здесь
          </p>
          <FerzinLabCredit />
        </div>
      </div>
    </footer>
  );
}

/* Exported for LessonView meta line */
export const CHECK_ICON = CHECK_SVG;
