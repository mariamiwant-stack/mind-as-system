import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { useApp } from '../state/AppContext';
import { ARROW_SVG, BRAND_MARK, CHECK_SVG, ICONS, SEAL_ICONS, SEAL_SVG } from '../data/content';
import type { Seal } from '../lib/storage';
import { cn, fmtDate, pluralDays } from '../lib/utils';
import { RawSvg, Reveal, SpotlightCard, usePrefersReducedMotion } from '../components/fx';
import { StampCeremony } from '../components/StampCeremony';
import { SealsHero } from '../components/seals/SealsHero';
import footerCity from '../assets/home/footer-city.jpg';
import { FerzinLabCredit } from '../components/FerzinLabCredit';

type Filter = 'all' | 'earned' | 'got' | 'progress';

const CLOCK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

const LIST_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M9 9h6M9 13h6M9 17h3"/></svg>';

const TIPS: [string, string][] = [
  [ICONS.book, 'Печати за уроки открываются, когда курс пройден до нужной отметки.'],
  [ICONS.calendar, 'Печати за серию требуют записей в дневнике несколько дней подряд.'],
  [ICONS.star, 'Печати за рекорды дают звёзды в тренажёрах: три звезды — и печать твоя.'],
  [LIST_SVG, 'Полученную печать можно пересмотреть — дата вручения сохраняется.'],
];

/*
 * Progress bars fill once when the grid scrolls into view. The base state is the final width;
 * the animation class is armed only for a visible tab (background tab / reduced motion show
 * the finished state).
 */
function useRevealPlay<T extends Element>() {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const reduced = usePrefersReducedMotion();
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

function SealsFooter() {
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

export default function SealsView() {
  const { seals, sealStats, diaryStats, toast } = useApp();
  const reduced = usePrefersReducedMotion();
  const [filter, setFilter] = useState<Filter>('all');
  const [stampTarget, setStampTarget] = useState<Seal | null>(null);

  const items = seals.filter((s) => {
    if (filter === 'earned') return s.status === 'earned';
    if (filter === 'got') return s.status === 'got';
    if (filter === 'progress') return s.status === 'progress';
    return true;
  });

  const filters: { id: Filter; label: string; n: number }[] = [
    { id: 'all', label: 'Все', n: sealStats.total },
    { id: 'earned', label: 'К вручению', n: sealStats.earned },
    { id: 'got', label: 'Полученные', n: sealStats.got },
    { id: 'progress', label: 'В процессе', n: sealStats.progress },
  ];

  const grid = useRevealPlay<HTMLUListElement>();

  const scrollToHow = () => {
    const el = document.getElementById('how-to-seals');
    if (!el) return;
    // Native smooth scrolling does not advance in a background tab — jump instantly there.
    const smooth = !reduced && document.visibilityState === 'visible';
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  };

  const handleHeroStamp = () => {
    const first = seals.find((s) => s.status === 'earned');
    if (first) {
      setStampTarget(first);
      return;
    }
    const el = document.getElementById('seals-collection');
    if (el) {
      const smooth = !reduced && document.visibilityState === 'visible';
      el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    }
    toast('Пока нечего вручать — печати ждут выполнения условий');
  };

  return (
    <div className="home-cinema seals-page">
      <SealsHero
        got={sealStats.got}
        total={sealStats.total}
        pct={sealStats.pct}
        streak={diaryStats.streak}
        streakWord={pluralDays(diaryStats.streak)}
        onStamp={handleHeroStamp}
        onHow={scrollToHow}
      />

      <div className="container-x relative z-10 pb-2 pt-10 md:pt-12">
        {/* ---------- Девять печатей ---------- */}
        <section id="seals-collection" aria-labelledby="seals-collection-title" className="scroll-mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div>
              <p className="home-eyebrow !text-[var(--hc-accent)]">Твоя коллекция</p>
              <h2
                id="seals-collection-title"
                className="mt-2 font-serif text-[30px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[38px]"
              >
                Девять печатей
              </h2>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <p className="hidden text-left text-[12.5px] leading-relaxed text-[var(--hc-muted)] md:block md:text-right">
                Маленькие шаги сегодня —<br className="hidden xl:block" /> великое завтра в твоей памяти.
              </p>
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Фильтр печатей">
                {filters.map((f) => {
                  const active = filter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(f.id)}
                      className={cn(
                        'relative inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]',
                        active
                          ? 'border-transparent text-[#fff7ea]'
                          : 'border-[var(--hc-line)] bg-[var(--hc-card)] text-[var(--hc-ink-2)] hover:border-[var(--hc-ink)] hover:text-[var(--hc-ink)]',
                      )}
                    >
                      {active ? (
                        reduced ? (
                          <span className="absolute inset-0 rounded-full bg-[#1b1b2a]" aria-hidden="true" />
                        ) : (
                          <motion.span
                            layoutId="seals-filter-pill"
                            className="absolute inset-0 rounded-full bg-[#1b1b2a]"
                            transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                            aria-hidden="true"
                          />
                        )
                      ) : null}
                      <span className="relative">{f.label}</span>
                      <span
                        className={cn(
                          'relative font-mono text-[11px] tabular-nums',
                          active ? 'text-[#fff7ea]/70' : 'text-[var(--hc-muted)]',
                        )}
                      >
                        {f.n}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-[var(--hc-line-2)] p-10 text-center text-[14px] text-[var(--hc-ink-2)]">
              Нет печатей в этом фильтре
            </div>
          ) : null}

          <ul ref={grid.ref} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="list">
            {items.map((s, i) => {
              const got = s.status === 'got';
              const earned = s.status === 'earned';
              const cur = got ? 0 : s.cur || 0;
              const max = s.max || 1;
              const pct = max ? Math.round(Math.min(1, cur / max) * 100) : 0;
              return (
                <li key={s.id} className="list-none">
                  <Reveal delay={Math.min(i, 8) * 0.04} className="h-full">
                    <SpotlightCard
                      as="article"
                      aria-labelledby={`seal-title-${s.id}`}
                      className={cn(
                        'seals-card group relative flex h-full items-start gap-4 rounded-[20px] p-4 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_26px_48px_-26px_rgba(30,20,60,.4)] md:p-[18px]',
                        earned && 'seals-card--earned',
                      )}
                    >
                      <span
                        className={cn(
                          'seals-medal relative flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full',
                          got && 'seals-medal--got',
                          earned && 'seals-medal--earned',
                          !got && !earned && 'seals-medal--progress',
                        )}
                        aria-hidden="true"
                      >
                        <RawSvg
                          svg={SEAL_ICONS[s.icon] || SEAL_SVG}
                          className={cn('h-7 w-7', got || earned ? 'text-[#4a2f0b]' : 'text-[#efe3cc]/90')}
                        />
                      </span>

                      <div className="flex min-w-0 flex-1 flex-col self-stretch">
                        <h3
                          id={`seal-title-${s.id}`}
                          className="font-serif text-[20px] font-semibold leading-tight tracking-[-.01em] text-[var(--hc-ink)]"
                        >
                          {s.name}
                        </h3>
                        <p className="mt-1 text-[13px] leading-snug text-[var(--hc-ink-2)]">{s.cond}</p>

                        <div className="mt-auto pt-3">
                          {got ? (
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ok)]">
                                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[var(--ok-soft)]">
                                  <RawSvg svg={CHECK_SVG} className="h-3 w-3" />
                                </span>
                                Получено
                              </span>
                              {s.gotAt ? (
                                <span className="font-mono text-[11px] tabular-nums text-[var(--hc-muted)]">
                                  {fmtDate(s.gotAt)}
                                </span>
                              ) : null}
                            </div>
                          ) : earned ? (
                            <div className="flex flex-col items-start gap-2">
                              <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[.08em] text-[var(--hc-accent)]">
                                <RawSvg svg={CLOCK_SVG} className="h-3.5 w-3.5" />
                                Ждёт вручения
                              </span>
                              <button
                                type="button"
                                onClick={() => setStampTarget(s)}
                                aria-label={`Вручить печать «${s.name}»`}
                                className="home-btn-primary inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-semibold text-white"
                              >
                                Вручить печать
                                <RawSvg svg={ARROW_SVG} className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between gap-2 font-mono text-[11.5px]">
                                <span className="font-bold tabular-nums text-[var(--hc-ink)]">
                                  {cur} / {max}
                                </span>
                                <span className="tabular-nums text-[var(--hc-muted)]">{pct}%</span>
                              </div>
                              <span
                                className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--hc-line)]"
                                role="progressbar"
                                aria-valuenow={cur}
                                aria-valuemin={0}
                                aria-valuemax={max}
                                aria-label={`Прогресс печати «${s.name}»`}
                              >
                                <i
                                  className={cn(
                                    'block h-full rounded-full bg-[linear-gradient(90deg,#ffb067,#ff6a3d)]',
                                    grid.play && 'diary-bar-x',
                                  )}
                                  style={{ width: `${pct}%`, animationDelay: `${Math.min(i, 8) * 55}ms` }}
                                />
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </SpotlightCard>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------- Как получить печати ---------- */}
        <section
          id="how-to-seals"
          aria-labelledby="seals-how-title"
          className="mt-14 scroll-mt-24 border-t border-[var(--hc-line)] pt-8 lg:mt-16"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="seals-how-title"
              className="font-serif text-[24px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[28px]"
            >
              Как получить печати
            </h2>
            <a
              href="#/games"
              className="group inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--hc-accent)] transition-opacity hover:opacity-80"
            >
              К тренажёрам
              <RawSvg
                svg={ARROW_SVG}
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </a>
          </div>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4 xl:gap-8">
            {TIPS.map(([icon, text]) => (
              <li key={text} className="flex items-start gap-3">
                <span className="raw-svg mt-0.5 block h-5 w-5 shrink-0 text-[var(--hc-ink-2)]">
                  <span dangerouslySetInnerHTML={{ __html: icon }} />
                </span>
                <p className="text-[13.5px] leading-relaxed text-[var(--hc-ink-2)]">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <SealsFooter />

      <StampCeremony
        seal={stampTarget}
        open={!!stampTarget}
        onOpenChange={(o) => {
          if (!o) setStampTarget(null);
        }}
      />
    </div>
  );
}
