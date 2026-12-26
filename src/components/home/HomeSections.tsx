import { useRef } from 'react';
import type React from 'react';
import { useInView } from 'motion/react';
import mod1 from '../../assets/home/mod-1.jpg';
import mod2 from '../../assets/home/mod-2.jpg';
import mod3 from '../../assets/home/mod-3.jpg';
import mod4 from '../../assets/home/mod-4.jpg';
import mod5 from '../../assets/home/mod-5.jpg';
import mod6 from '../../assets/home/mod-6.jpg';
import nextLeft from '../../assets/home/next-left.jpg';
import nextRight from '../../assets/home/next-right.jpg';
import bentoGames from '../../assets/home/bento-games.jpg';
import bentoDiary from '../../assets/home/bento-diary.jpg';
import bentoSeals from '../../assets/home/bento-seals.jpg';
import footerCity from '../../assets/home/footer-city.jpg';
import { FerzinLabCredit } from '../FerzinLabCredit';
import { useApp } from '../../state/AppContext';
import { ARROW_SVG, BRAND_MARK, DATA, ICONS, LESSONS, SEAL_ICONS } from '../../data/content';
import { cn, levelRoman, lessonNumberFromText, pluralDays } from '../../lib/utils';
import { NumberTicker, RawSvg, Reveal, SpotlightCard, usePrefersReducedMotion } from '../fx';
import { MaskLine } from '../motion';
import { BARS_SVG, CLOCK_SVG, CountUp, FillBar, moduleEntryLesson, WEEKDAY_2 } from './ui';

const THUMBS = [mod1, mod2, mod3, mod4, mod5, mod6];

/* ---------------- 2.3 Metric strip ---------------- */
type StatCard = {
  key: string;
  tone: 'orange' | 'blue';
  icon: string;
  value: React.ReactNode;
  label: string;
  art: string;
};

export function StatStrip() {
  const { profile, doneCount, diaryStats } = useApp();
  const reduced = usePrefersReducedMotion();

  const scrollToPath = () => {
    const el = document.getElementById('path');
    if (!el) return;
    const smooth = !reduced && document.visibilityState === 'visible';
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  };

  const cards: StatCard[] = [
    {
      key: 'xp',
      tone: 'orange',
      icon: ICONS.star,
      value: (
        <>
          <NumberTicker value={profile.xp} /> XP
        </>
      ),
      label: 'Общий опыт',
      art: mod1,
    },
    {
      key: 'lessons',
      tone: 'blue',
      icon: ICONS.book,
      value: (
        <>
          {doneCount} <span className="font-normal text-[var(--hc-muted)]">/ {DATA.lessonsTotal}</span>
        </>
      ),
      label: 'Пройдено уроков',
      art: mod3,
    },
    {
      key: 'level',
      tone: 'blue',
      icon: BARS_SVG,
      value: <>Уровень {levelRoman(profile.xp)}</>,
      label: 'Развитие продолжается',
      art: mod6,
    },
    {
      key: 'streak',
      tone: 'orange',
      icon: ICONS.flame,
      value: (
        <>
          Серия {diaryStats.streak} {pluralDays(diaryStats.streak)}
        </>
      ),
      label: 'Возвращайся завтра',
      art: bentoDiary,
    },
  ];

  const cls =
    'home-card group relative flex items-center gap-3.5 overflow-hidden rounded-2xl p-3.5 pr-4 text-left transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_26px_48px_-26px_rgba(30,20,60,.38)]';

  const inner = (c: StatCard) => (
    <>
      <img
          decoding="async"
        src={c.art}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-5 h-full w-32 object-cover opacity-25 [mask-image:linear-gradient(90deg,transparent,#000_55%)]"
      />
      <span
        className={cn(
          'relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
          c.tone === 'orange'
            ? 'bg-[var(--hc-tile-orange)] text-[var(--hc-tile-orange-ink)]'
            : 'bg-[var(--hc-tile-blue)] text-[var(--hc-tile-blue-ink)]',
        )}
      >
        <RawSvg svg={c.icon} className="h-5 w-5" />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block font-serif text-[18px] font-semibold leading-none tracking-[-.01em] text-[var(--hc-ink)] tabular-nums">
          {c.value}
        </span>
        <span className="mt-1.5 block truncate text-[12px] leading-tight text-[var(--hc-ink-2)]">{c.label}</span>
      </span>
      <RawSvg
        svg={ARROW_SVG}
        className="relative ml-auto h-3.5 w-3.5 shrink-0 text-[var(--hc-muted)] transition-transform duration-300 group-hover:translate-x-0.5"
      />
    </>
  );

  const hrefs: Record<string, string | 'path'> = {
    xp: '#/seals',
    lessons: 'path',
    level: '#/seals',
    streak: '#/diary',
  };

  return (
    <section aria-label="Твой прогресс" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) =>
        hrefs[c.key] === 'path' ? (
          <button key={c.key} type="button" onClick={scrollToPath} className={cls}>
            {inner(c)}
          </button>
        ) : (
          <a key={c.key} href={hrefs[c.key]} className={cls}>
            {inner(c)}
          </a>
        ),
      )}
    </section>
  );
}

/* ---------------- 2.4 Next step poster ---------------- */
export function NextStepCard() {
  const { recommendedLessonId } = useApp();
  const recId = recommendedLessonId ?? 5;
  const l = LESSONS[recId] ?? LESSONS[5];

  return (
    <section aria-labelledby="next-step-title" className="mt-6 md:mt-7">
      <SpotlightCard className="home-card group grid overflow-hidden rounded-[22px] transition-transform duration-500 hover:-translate-y-1 md:grid-cols-[176px_minmax(0,1fr)_minmax(220px,29%)]">
        {/* left watercolour */}
        <div className="relative h-36 overflow-hidden md:h-auto">
          <img
          decoding="async"
            src={nextLeft}
            alt=""
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,var(--hc-card)_100%)] md:bg-[linear-gradient(90deg,transparent_55%,var(--hc-card)_100%)]"
          />
        </div>

        <div className="relative z-[1] flex flex-col justify-center gap-2.5 p-5 md:p-6 lg:px-7">
          <p className="home-eyebrow">Следующий шаг</p>
          <h2
            id="next-step-title"
            className="font-serif text-[clamp(21px,2.2vw,29px)] font-semibold leading-[1.1] tracking-[-.02em] text-[var(--hc-ink)]"
          >
            {l.title}
          </h2>
          <p className="line-clamp-2 max-w-[56ch] text-[13.5px] leading-relaxed text-[var(--hc-ink-2)] md:text-[14.5px]">
            {l.lead}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] font-medium text-[var(--hc-ink-2)]">
            <span className="inline-flex items-center gap-1.5">
              <RawSvg svg={ICONS.star} className="h-3.5 w-3.5 text-[var(--hc-accent)]" />
              {l.xp} XP
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RawSvg svg={CLOCK_SVG} className="h-3.5 w-3.5 text-[var(--hc-ink-2)]" />
              {l.minutes} мин
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={`#/lesson/${recId}`}
              className="home-btn-primary inline-flex h-11 items-center gap-2.5 rounded-full px-6 text-[14.5px] font-semibold text-white"
            >
              Открыть урок
              <RawSvg svg={ARROW_SVG} className="h-[17px] w-[17px]" />
            </a>
            <a
              href={`#/lesson/${recId}/play`}
              className="text-[12.5px] font-medium text-[var(--hc-ink-2)] underline decoration-[var(--hc-line-2)] decoration-1 underline-offset-4 transition-colors hover:text-[var(--hc-ink)]"
            >
              Пройти по шагам
            </a>
          </div>
        </div>

        {/* right illustration + caption */}
        <div className="relative hidden overflow-hidden md:block">
          <img
          decoding="async"
            src={nextRight}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,var(--hc-card)_0%,transparent_20%,rgba(10,8,30,.08)_55%,rgba(10,8,30,.5)_100%)]"
          />
          <p className="absolute bottom-4 right-4 max-w-[190px] text-right font-mono text-[9.5px] font-semibold uppercase leading-relaxed tracking-[.14em] text-white [text-shadow:0_1px_10px_rgba(8,6,26,.75)]">
            Маленькие шаги ведут к большим горизонтам
          </p>
        </div>
      </SpotlightCard>
    </section>
  );
}

/* ---------------- 2.5 Path: six modules ---------------- */
export function PathModules() {
  const { moduleDoneCount, currentModuleIndex, recommendedLessonId, lessonStatus, isLessonDone, toast } = useApp();
  const introDone = isLessonDone(0);
  const introRef = useRef<HTMLDivElement>(null);
  const introInView = useInView(introRef, { once: true, margin: '-12% 0px -12% 0px' });
  const introHint = introInView && !introDone;
  const intro = LESSONS[0];
  const introTitle = intro ? intro.title.replace(/^Урок\s+\d+\.\s*/, '') : 'Что вы получите за курс';

  return (
    <section id="path" aria-label="Путь по модулям" className="mt-14 scroll-mt-24 lg:mt-20">
      <div className="mb-5 flex items-end justify-between gap-6">
        <h2 className="font-serif text-[30px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[38px]">
          <MaskLine>Путь</MaskLine>
        </h2>
        <p className="hidden pb-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[.16em] text-[var(--hc-muted)] sm:block">
          От основ к мастерству
        </p>
      </div>

      {/* Урок 0 — вводный: первая точка маршрута + указатель, когда секция долистана до экрана */}
      <div ref={introRef} className="relative mb-3">
        {!introDone ? (
          <div
            aria-hidden={!introHint}
            className={cn(
              'flex justify-end pb-2 pr-4 transition-all duration-500 ease-out motion-reduce:transition-none md:pr-6',
              introHint ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0',
            )}
          >
            <span className="inline-flex items-center gap-2">
              <span className="rounded-2xl rounded-br-md border border-[var(--hc-accent)] bg-[var(--hc-card-2)] px-3.5 py-2 font-mono text-[10px] font-semibold uppercase leading-none tracking-[.1em] text-[var(--hc-accent)] shadow-[0_14px_30px_-16px_rgba(255,122,69,.65)] md:text-[10.5px]">
                Нажмите сюда — пройдите Урок 0 первым
              </span>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-[var(--hc-accent)]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 4v15" />
                <path d="M6 13l6 6 6-6" />
              </svg>
            </span>
          </div>
        ) : null}

        <a
          href="#/lesson/0"
          aria-current={!introDone ? 'step' : undefined}
          className={cn(
            'home-card group flex w-full flex-wrap items-center gap-3 rounded-2xl p-2.5 pr-3 text-left transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-24px_rgba(30,20,60,.4)] sm:flex-nowrap',
            !introDone && 'home-card--current',
          )}
        >
          <span className="relative flex h-[62px] w-[102px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--hc-tile-orange)]">
            <span className="font-mono text-[25px] font-bold leading-none tracking-[-.03em] text-[var(--hc-tile-orange-ink)]">
              00
            </span>
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex items-baseline gap-2">
              <span className="shrink-0 font-mono text-[10.5px] font-semibold uppercase tracking-[.04em] text-[var(--hc-accent)]">
                Урок 0
              </span>
              <span className="font-mono text-[10px] font-medium uppercase tracking-[.1em] text-[var(--hc-muted)]">
                вводный
              </span>
            </span>
            <span className="mt-1 block truncate font-serif text-[16px] font-semibold leading-tight tracking-[-.01em] text-[var(--hc-ink)]">
              {introTitle}
            </span>
            <span className="mt-1.5 block text-[12.5px] leading-snug text-[var(--hc-ink-2)]">
              Шесть измеримых результатов · {intro?.xp ?? 40} XP · {intro?.minutes ?? 10} минут
            </span>
          </span>

          <span className="ml-auto flex shrink-0 items-center gap-2.5">
            {introDone ? (
              <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--hc-line-2)] px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[.1em] text-[var(--hc-ink-2)]">
                <RawSvg svg={ICONS.check} className="h-3.5 w-3.5 text-[var(--ok)]" />
                Пройден
              </span>
            ) : (
              <span className="home-btn-primary inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold text-white md:h-11 md:px-5 md:text-[14.5px]">
                Начать урок 0
                <RawSvg svg={ARROW_SVG} className="h-4 w-4" />
              </span>
            )}
          </span>
        </a>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {DATA.modules.map((m, mi) => {
          const done = moduleDoneCount(m);
          const total = m.lessons.length;
          const fill = total ? (done / total) * 100 : 0;
          const isCur = mi === currentModuleIndex;
          const entry = moduleEntryLesson(mi, recommendedLessonId, isLessonDone);
          const nums = m.lessons.map((l) => lessonNumberFromText(l.t));
          const num = Number(String(m.n).replace(/\D/g, '')) || mi + 1;
          const go = () => {
            if (entry) window.location.hash = `#/lesson/${entry}`;
            else toast(`Модуль «${m.title}» — впереди`);
          };
          return (
            <Reveal as="li" key={m.n} delay={mi * 0.05}>
              <button
                type="button"
                onClick={go}
                aria-current={isCur ? 'step' : undefined}
                className={cn(
                  'home-card group flex w-full items-center gap-3 rounded-2xl p-2.5 pr-3 text-left transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-24px_rgba(30,20,60,.4)]',
                  isCur && 'home-card--current',
                )}
              >
                <span className="relative h-[62px] w-[102px] shrink-0 overflow-hidden rounded-xl bg-[var(--hc-paper)]">
                  <img
          decoding="async"
                    src={THUMBS[mi]}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <CountUp
                      value={num}
                      className="shrink-0 font-mono text-[10.5px] font-semibold text-[var(--hc-accent)]"
                    />
                    <span className="truncate font-serif text-[16px] font-semibold leading-tight tracking-[-.01em] text-[var(--hc-ink)]">
                      {m.title}
                    </span>
                  </span>
                  <span className="mt-2 flex items-center gap-2">
                    <FillBar
                      value={fill}
                      className="h-[3px] flex-1 bg-[var(--hc-line)]"
                      barClassName="bg-[linear-gradient(90deg,#6FA8FF,#9a7bff_55%,#FF7A45)]"
                    />
                    <span className="shrink-0 font-mono text-[10px] font-medium tabular-nums text-[var(--hc-ink-2)]">
                      {done} / {total}
                    </span>
                  </span>
                  <span className="mt-2 flex items-center gap-1.5">
                    {nums.map((n) => {
                      const has = !!LESSONS[n];
                      const st = has ? lessonStatus(n) : 'soon';
                      return (
                        <span
                          key={n}
                          title={LESSONS[n]?.title ?? `Урок ${n}`}
                          className={cn(
                            'block h-2.5 w-2.5 rounded-full',
                            st === 'done' && 'bg-[linear-gradient(135deg,#6FA8FF,#9a7bff)]',
                            st === 'current' && 'bg-[var(--hc-accent)] shadow-[0_0_0_3px_rgba(255,122,69,.22)]',
                            st === 'soon' && 'border border-[var(--hc-line-2)] bg-transparent',
                          )}
                        />
                      );
                    })}
                  </span>
                </span>

                <RawSvg
                  svg={ARROW_SVG}
                  className="h-3.5 w-3.5 shrink-0 text-[var(--hc-muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-[var(--hc-ink)]"
                />
              </button>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------- 2.6 Bento row ---------------- */
const bentoCls =
  'home-card spotlight-card group relative flex min-h-[172px] flex-col overflow-hidden rounded-[20px] p-5 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_28px_50px_-26px_rgba(30,20,60,.42)]';

function BentoArrow() {
  return (
    <RawSvg
      svg={ARROW_SVG}
      className="absolute right-4 top-4 z-[1] h-4 w-4 text-[var(--hc-muted)] transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-[var(--hc-ink)]"
    />
  );
}

export function BentoRow() {
  const { diaryStats, seals, sealStats } = useApp();

  /* 7 diary columns, Monday → Sunday */
  const week = [...diaryStats.week].sort((a, b) => {
    const da = (new Date(a.iso + 'T00:00:00').getDay() + 6) % 7;
    const db = (new Date(b.iso + 'T00:00:00').getDay() + 6) % 7;
    return da - db;
  });
  const maxCount = Math.max(1, ...week.map((d) => d.count));
  const sealIcons = seals.slice(0, 6);
  const bigSeal = SEAL_ICONS[seals[0]?.icon ?? ''] || SEAL_ICONS.flag || '';

  return (
    <section aria-label="Тренажёры, дневник и печати" className="mt-10 grid gap-4 lg:mt-12 lg:grid-cols-[1.22fr_1fr_1fr]">
      {/* Игры */}
      <a href="#/games" className={bentoCls}>
        <img
          decoding="async"
          src={bentoGames}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-[50%] object-cover opacity-90 [mask-image:linear-gradient(90deg,transparent,#000_42%)] transition-transform duration-700 group-hover:scale-105"
        />
        <BentoArrow />
        <div className="relative z-[1] max-w-[64%]">
          <h3 className="font-serif text-[22px] font-semibold leading-none tracking-[-.01em] text-[var(--hc-ink)]">
            Тренажёры
          </h3>
          <p className="mt-1.5 text-[12.5px] text-[var(--hc-ink-2)]">Развивай память в игре</p>
        </div>
        <div className="relative z-[1] mt-auto flex flex-wrap items-center gap-2 pt-4">
          {(['cards', 'chain', 'grid', 'shuffle'] as const).map((k) => (
            <span
              key={k}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--hc-line)] bg-[var(--hc-card)] text-[var(--hc-ink)] shadow-[0_4px_10px_-6px_rgba(30,20,60,.35)]"
            >
              <RawSvg svg={ICONS[k]} className="h-[18px] w-[18px]" />
            </span>
          ))}
        </div>
      </a>

      {/* Дневник */}
      <a href="#/diary" className={bentoCls}>
        <img
          decoding="async"
          src={bentoDiary}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -top-2 h-[115%] w-[56%] object-cover opacity-50 [mask-image:linear-gradient(90deg,transparent,#000_58%)] transition-transform duration-700 group-hover:scale-105"
        />
        <BentoArrow />
        <div className="relative z-[1] flex items-start gap-3 pr-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--hc-tile-blue)] text-[var(--hc-tile-blue-ink)]">
            <RawSvg svg={ICONS.calendar} className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <h3 className="font-serif text-[22px] font-semibold leading-none tracking-[-.01em] text-[var(--hc-ink)]">
              Дневник
            </h3>
            <p className="mt-1.5 text-[12.5px] text-[var(--hc-ink-2)]">Замечай свой прогресс</p>
          </div>
        </div>
        <div
          className="relative z-[1] mt-auto flex items-end gap-1.5 pt-4"
          role="img"
          aria-label={`Записи дневника за неделю: ${diaryStats.weekTotal}`}
        >
          {week.map((d) => {
            const wd = (new Date(d.iso + 'T00:00:00').getDay() + 6) % 7;
            const hPct = d.count ? Math.max(18, Math.round((d.count / maxCount) * 100)) : 6;
            return (
              <span key={d.iso} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <span className="flex h-[42px] w-full items-end justify-center">
                  <i
                    className={cn(
                      'block w-[68%] max-w-[13px] rounded-t-[3px] transition-[height] duration-700',
                      d.isToday ? 'bg-[var(--hc-accent)]' : 'bg-[var(--hc-bar)]',
                    )}
                    style={{ height: `${hPct}%` }}
                  />
                </span>
                <span
                  className={cn(
                    'font-mono text-[9px] font-medium uppercase leading-none',
                    d.isToday ? 'text-[var(--hc-accent)]' : 'text-[var(--hc-muted)]',
                  )}
                >
                  {WEEKDAY_2[wd]}
                </span>
              </span>
            );
          })}
        </div>
      </a>

      {/* Печати */}
      <a href="#/seals" className={bentoCls}>
        <img
          decoding="async"
          src={bentoSeals}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-full w-[46%] object-cover opacity-45 [mask-image:linear-gradient(90deg,transparent,#000_60%)] transition-transform duration-700 group-hover:scale-105"
        />
        <BentoArrow />
        <div className="relative z-[1] flex items-center gap-3 pr-6">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffd87a,#E7B24A_55%,#b9861f)] p-2.5 text-[#4d3208] shadow-[0_8px_18px_-8px_rgba(180,130,40,.9)] ring-2 ring-[#f3d48a]/60">
            <RawSvg svg={bigSeal} className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h3 className="font-serif text-[22px] font-semibold leading-none tracking-[-.01em] text-[var(--hc-ink)]">
              Печати
            </h3>
            <p className="mt-1.5 text-[12.5px] text-[var(--hc-ink-2)]">
              Собери все {sealStats.total} {sealStats.total === 1 ? 'печать' : 'печатей'}
            </p>
          </div>
        </div>
        <div className="relative z-[1] mt-auto flex items-center gap-2 pt-4">
          {sealIcons.map((s) => (
            <span
              key={s.id}
              title={`${s.name} — ${s.cond}`}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full border',
                s.status !== 'progress'
                  ? 'border-[#e7b24a]/70 bg-[var(--hc-gold-soft)] text-[var(--hc-gold-ink)]'
                  : 'border-[var(--hc-line-2)] bg-transparent text-[var(--hc-muted)] opacity-60',
              )}
            >
              <RawSvg svg={SEAL_ICONS[s.icon] || ''} className="h-3.5 w-3.5" />
            </span>
          ))}
          {seals.length > sealIcons.length ? (
            <span className="font-mono text-[10px] font-medium text-[var(--hc-muted)]">
              +{seals.length - sealIcons.length}
            </span>
          ) : null}
        </div>
      </a>
    </section>
  );
}

/* ---------------- 2.7 Footer ---------------- */
export function HomeFooter() {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-[var(--hc-line)] lg:mt-20">
      <img
          decoding="async"
        src={footerCity}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[130px] w-full object-cover opacity-25 [mask-image:linear-gradient(180deg,transparent,#000_75%)]"
      />
      <div className="container-x relative flex flex-col items-center gap-5 py-8 md:flex-row md:justify-between md:gap-8">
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
        <a
          href="#/about"
          className="text-[13.5px] font-medium text-[var(--hc-ink-2)] underline decoration-transparent decoration-1 underline-offset-4 transition-colors hover:text-[var(--hc-ink)] hover:decoration-[var(--hc-line-2)]"
        >
          О курсе
        </a>
        <div className="flex flex-col items-center gap-2 md:items-end">
          <p className="max-w-[230px] text-center font-mono text-[9.5px] font-semibold uppercase leading-relaxed tracking-[.16em] text-[var(--hc-ink-2)] md:text-right">
            Лучшая версия тебя начинается здесь
          </p>
          <FerzinLabCredit />
        </div>
      </div>
    </footer>
  );
}
