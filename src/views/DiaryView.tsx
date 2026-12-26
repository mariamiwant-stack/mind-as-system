import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { useApp } from '../state/AppContext';
import { ARROW_SVG, BRAND_MARK, DIARY_EX, ICONS, MONTHS_RU } from '../data/content';
import { cn, dateISO, pluralDays, todayISO } from '../lib/utils';
import { RawSvg, Reveal, usePrefersReducedMotion } from '../components/fx';
import { DiaryHero } from '../components/diary/DiaryHero';
import { CountUp } from '../components/home/ui';
import footerCity from '../assets/home/footer-city.jpg';
import { FerzinLabCredit } from '../components/FerzinLabCredit';

const CROSS =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const CHEVRON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';

const WEEKDAY_2 = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const MONTHS_GEN = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

/* «23 декабря» — дата для таблицы и aria-label. */
function fmtDayMonth(iso: string): string {
  const p = iso.split('-');
  const m = Number(p[1]) - 1;
  return `${Number(p[2])} ${MONTHS_GEN[m] ?? ''}`.trim();
}

function pluralRu(n: number, one: string, few: string, many: string): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
  return many;
}

const TIPS: [string, string][] = [
  ['01', 'Записывай сразу после тренировки, пока образы ещё живы.'],
  ['02', 'Смотри на график раз в неделю: важна не цифра, а ритм.'],
  ['03', 'Возвращайся к записям перед сном — так повторяется пройденное.'],
];

/*
 * Bars grow once when the block scrolls into view. The base state is the final one (full height /
 * full width); the animation class is armed only for a visible tab, so a background tab or
 * reduced motion always shows the finished chart.
 */
function useRevealPlay<T extends Element>() {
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

function DiaryFooter() {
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

export default function DiaryView() {
  const { diary, diaryStats, addDiary, removeDiary, toast } = useApp();
  const st = diaryStats;
  const reduced = usePrefersReducedMotion();
  const [exercise, setExercise] = useState(DIARY_EX[0]);
  const [result, setResult] = useState('');
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [showAll, setShowAll] = useState(false);
  const selectRef = useRef<HTMLSelectElement>(null);
  const now = new Date();
  const [cal, setCal] = useState({ y: now.getFullYear(), m: now.getMonth() });

  const maxWeek = Math.max(1, ...st.week.map((x) => x.count));
  const sorted = useMemo(
    () => diary.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [diary],
  );
  /* Long real diaries stay compact like the mockup: first 8 rows, the rest on demand. */
  const visible = showAll ? sorted : sorted.slice(0, 8);

  /* Week bars, Monday → Sunday (like the mockup), today flagged by isToday. */
  const week = useMemo(
    () =>
      st.week
        .map((d) => ({ ...d, wd: (new Date(d.iso + 'T00:00:00').getDay() + 6) % 7 }))
        .sort((a, b) => a.wd - b.wd),
    [st.week],
  );
  const litDays = week.filter((d) => d.count > 0).length;
  const stats = useRevealPlay<HTMLDivElement>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const resStr = result.trim();
    const timeStr = time.trim();
    const badRes = resStr === '' || isNaN(Number(resStr));
    if (!exercise || badRes) {
      setErr('Укажите упражнение и результат');
      return;
    }
    setErr('');
    addDiary({
      exercise,
      result: Number(resStr),
      time: timeStr === '' ? 0 : Number(timeStr),
      note: note.trim(),
    });
    setResult('');
    setTime('');
    setNote('');
    toast('Запись сохранена');
  };

  const shiftCal = (delta: number) => {
    setCal((c) => {
      let m = c.m + delta;
      let y = c.y;
      if (m < 0) {
        m = 11;
        y--;
      }
      if (m > 11) {
        m = 0;
        y++;
      }
      return { y, m };
    });
  };

  // calendar cells (Monday first)
  const first = new Date(cal.y, cal.m, 1);
  const startDow = (first.getDay() + 6) % 7;
  const dim = new Date(cal.y, cal.m + 1, 0).getDate();
  const todayIso = todayISO();
  const cells: { day: number; iso: string }[] = [];
  for (let d = 1; d <= dim; d++) cells.push({ day: d, iso: dateISO(new Date(cal.y, cal.m, d)) });

  // streak milestones
  const milestones = [3, 7, 14, 30, 60, 100];
  const nextMs = milestones.find((x) => x > st.streak) || st.streak + 30;
  const remain = nextMs - st.streak;
  const from = milestones.filter((x) => x <= st.streak).pop() || 0;
  const streakPct = nextMs > from ? Math.round(((st.streak - from) / (nextMs - from)) * 100) : 100;

  const goNewEntry = () => {
    const el = document.getElementById('new-entry');
    if (!el) return;
    // Native smooth scrolling does not advance in a background tab — jump instantly there.
    const smooth = !reduced && document.visibilityState === 'visible';
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    window.setTimeout(() => selectRef.current?.focus({ preventScroll: true }), smooth ? 420 : 60);
  };

  return (
    <div className="home-cinema diary-page">
      <DiaryHero
        total={st.total}
        streak={st.streak}
        streakWord={pluralDays(st.streak)}
        weekTotal={st.weekTotal}
        litDays={litDays}
        onNewEntry={goNewEntry}
      />

      <div className="container-x relative z-10 pb-2 pt-10 md:pt-12">
        {/* ---------- Статистика недели ---------- */}
        <section aria-labelledby="diary-stats-title">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <div>
              <p className="home-eyebrow !text-[var(--hc-accent)]">Твой ритм</p>
              <h2
                id="diary-stats-title"
                className="mt-2 font-serif text-[30px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[38px]"
              >
                Статистика недели
              </h2>
            </div>
            <p className="hidden pb-1 text-[12.5px] text-[var(--hc-muted)] md:block">
              Маленькие шаги складываются в большие истории.
            </p>
          </div>

          <div ref={stats.ref} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.55fr_0.75fr_1fr]">
            {/* weekly bars */}
            <div className="home-card rounded-[20px] p-5 sm:col-span-2 md:p-6 lg:col-span-1">
              <div className="flex h-[154px] items-end gap-1.5" role="img" aria-label="Записи дневника за 7 дней">
                {week.map((d, i) => {
                  const hPct = d.count ? Math.max(10, Math.round((d.count / maxWeek) * 100)) : 0;
                  return (
                    <div key={d.iso} className="flex h-full flex-1 flex-col items-center">
                      <span className="mb-1.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--hc-ink)]">
                        {d.count}
                      </span>
                      <span className="flex w-full flex-1 items-end justify-center">
                        {d.count ? (
                          <i
                            className={cn(
                              'block w-[18px] rounded-t-[4px]',
                              d.isToday
                                ? 'bg-[linear-gradient(180deg,#ffb067,#ff5f3d)] shadow-[0_0_18px_-2px_rgba(255,140,80,.65)]'
                                : 'bg-[linear-gradient(180deg,#ffc79a,#ff7a45)]',
                              stats.play && 'diary-bar-grow',
                            )}
                            style={{ height: `${hPct}%`, animationDelay: `${i * 55}ms` }}
                          />
                        ) : (
                          <i className="block h-[3px] w-[18px] rounded-full bg-[var(--hc-line-2)]" />
                        )}
                      </span>
                      <span
                        className={cn(
                          'mt-2 font-mono text-[9.5px] font-semibold uppercase tracking-[.06em]',
                          d.isToday ? 'text-[var(--hc-accent)]' : 'text-[var(--hc-muted)]',
                        )}
                      >
                        {WEEKDAY_2[d.wd]}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-[12.5px] text-[var(--hc-ink-2)]">
                {st.weekTotal ? (
                  <>
                    <b className="font-mono text-[var(--hc-ink)]">{st.weekTotal}</b>{' '}
                    {pluralRu(st.weekTotal, 'запись', 'записи', 'записей')} за 7 дней · в среднем{' '}
                    <b className="font-mono text-[var(--hc-ink)]">{(st.weekTotal / 7).toFixed(1)}</b> в день
                  </>
                ) : (
                  'Пока нет записей за неделю'
                )}
              </p>
            </div>

            {/* streak */}
            <div className="home-card flex flex-col items-center justify-center rounded-[20px] p-5 text-center">
              <div className="flex items-center gap-3">
                <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-[var(--hc-tile-orange)] text-[var(--hc-tile-orange-ink)]">
                  <RawSvg svg={ICONS.flame} className="h-7 w-7" />
                </span>
                <span className="flex items-baseline gap-1.5">
                  <CountUp
                    value={st.streak}
                    pad={1}
                    className="font-mono text-[44px] font-bold leading-none text-[var(--hc-ink)]"
                  />
                  <span className="text-[15px] text-[var(--hc-muted)]">{pluralDays(st.streak)}</span>
                </span>
              </div>
              <p className="mt-4 text-[12.5px] text-[var(--hc-ink-2)]">
                Лучшая серия: {st.best} {pluralDays(st.best)}
              </p>
              <span className="mt-4 block h-1.5 w-full max-w-[200px] overflow-hidden rounded-full bg-[var(--hc-line)]">
                <i
                  className={cn(
                    'block h-full rounded-full bg-[linear-gradient(90deg,#ffb067,#ff6a3d)]',
                    stats.play && 'diary-bar-x',
                  )}
                  style={{ width: `${streakPct}%` }}
                />
              </span>
              <p className="mt-2 font-mono text-[10.5px] text-[var(--hc-muted)]">
                до {nextMs} {pluralDays(nextMs)} — {remain}
              </p>
            </div>

            {/* calendar */}
            <div className="home-card rounded-[20px] p-5">
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => shiftCal(-1)}
                  aria-label="Предыдущий месяц"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[17px] leading-none text-[var(--hc-ink-2)] transition-colors hover:bg-[var(--hc-paper)] hover:text-[var(--hc-ink)]"
                >
                  ‹
                </button>
                <span className="font-serif text-[17px] font-semibold text-[var(--hc-ink)]">
                  {MONTHS_RU[cal.m]} {cal.y}
                </span>
                <button
                  type="button"
                  onClick={() => shiftCal(1)}
                  aria-label="Следующий месяц"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[17px] leading-none text-[var(--hc-ink-2)] transition-colors hover:bg-[var(--hc-paper)] hover:text-[var(--hc-ink)]"
                >
                  ›
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center" role="grid" aria-label="Календарь записей">
                {WEEKDAY_2.map((d) => (
                  <span key={d} className="pb-1 font-mono text-[9.5px] font-semibold uppercase text-[var(--hc-muted)]">
                    {d}
                  </span>
                ))}
                {Array.from({ length: startDow }).map((_, i) => (
                  <span key={'e' + i} aria-hidden="true" />
                ))}
                {cells.map((c) => {
                  const has = !!st.counts[c.iso];
                  const isToday = c.iso === todayIso;
                  const isFuture = c.iso > todayIso;
                  return (
                    <span
                      key={c.iso}
                      aria-label={`${c.day} ${MONTHS_GEN[cal.m]}, ${
                        isToday ? 'сегодня' : has ? 'есть запись' : 'нет записи'
                      }`}
                      className={cn(
                        'flex aspect-square items-center justify-center rounded-full font-mono text-[12px] tabular-nums',
                        has && !isToday && 'bg-[var(--hc-ink)] font-semibold text-[var(--hc-card)]',
                        isToday &&
                          'bg-[linear-gradient(135deg,#ffb067,#ff6a3d)] font-bold text-white shadow-[0_4px_12px_-4px_rgba(255,120,60,.85)]',
                        !has && !isToday && (isFuture ? 'text-[var(--hc-muted)]/50' : 'text-[var(--hc-ink-2)]'),
                      )}
                    >
                      {c.day}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Новая запись ---------- */}
        <section id="new-entry" aria-labelledby="diary-new-title" className="mt-12 scroll-mt-24 lg:mt-14">
          <h2
            id="diary-new-title"
            className="font-serif text-[24px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[28px]"
          >
            Новая запись
          </h2>
          <form onSubmit={submit} noValidate className="home-card mt-4 rounded-[20px] p-5 md:p-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.1fr_0.9fr_0.8fr_1.3fr_auto] lg:items-end lg:pb-8">
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9.5px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                  Упражнение
                </span>
                <span className="relative block">
                  <select
                    ref={selectRef}
                    value={exercise}
                    onChange={(e) => setExercise(e.target.value)}
                    aria-label="Упражнение"
                    className="diary-field h-11 w-full appearance-none rounded-xl pl-3 pr-9"
                  >
                    {DIARY_EX.map((ex) => (
                      <option key={ex} value={ex}>
                        {ex}
                      </option>
                    ))}
                  </select>
                  <RawSvg
                    svg={CHEVRON}
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--hc-muted)]"
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-1.5 block font-mono text-[9.5px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                  Результат
                </span>
                <input
                  value={result}
                  onChange={(e) => setResult(e.target.value)}
                  inputMode="numeric"
                  placeholder="Например, 74"
                  aria-label="Результат"
                  aria-invalid={err ? true : undefined}
                  className={cn('diary-field h-11 w-full rounded-xl px-3 font-mono', err && '!border-[var(--err-text)]')}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block font-mono text-[9.5px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                  Время, мин
                </span>
                <input
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  inputMode="numeric"
                  placeholder="Необязательно"
                  aria-label="Время, мин"
                  className="diary-field h-11 w-full rounded-xl px-3 font-mono"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block font-mono text-[9.5px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                  Заметка
                </span>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Необязательно"
                  aria-label="Заметка"
                  className="diary-field h-11 w-full rounded-xl px-3"
                />
              </label>

              <div className="relative sm:col-span-2 lg:col-span-1">
                <button
                  type="submit"
                  className="games-btn-play inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[13.5px] font-semibold text-white lg:w-auto"
                >
                  Сохранить запись
                  <RawSvg svg={ARROW_SVG} className="h-4 w-4" />
                </button>
                <span className="mt-2 block text-[10.5px] leading-snug text-[var(--hc-muted)] lg:absolute lg:left-0 lg:top-full lg:mt-2.5 lg:w-[230px]">
                  Результат сохраняется в браузере и никуда не отправляется.
                </span>
              </div>
            </div>
            {err ? (
              <p className="mt-3 text-sm font-semibold text-[var(--err-text)]" role="alert">
                {err}
              </p>
            ) : null}
          </form>
        </section>

        {/* ---------- Записи ---------- */}
        <section aria-labelledby="diary-entries-title" className="mt-12 lg:mt-14">
          <div className="mb-4 flex items-baseline gap-3">
            <h2
              id="diary-entries-title"
              className="font-serif text-[24px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[28px]"
            >
              Записи
            </h2>
            <span className="font-mono text-[11.5px] text-[var(--hc-muted)]">{sorted.length} шт.</span>
          </div>

          {sorted.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-[var(--hc-line-2)] p-8 text-center text-[14px] text-[var(--hc-ink-2)]">
              Пока нет записей. Запиши первую тренировку.
            </div>
          ) : (
            <div className="home-card overflow-hidden rounded-[20px]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[var(--hc-line)]">
                      {['Дата', 'Упражнение', 'Результат', 'Время', 'Заметка', ''].map((h, i) => (
                        <th
                          key={i}
                          scope="col"
                          className={cn(
                            'px-4 py-3 font-mono text-[9.5px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)] first:pl-5 last:w-12 last:pr-5',
                            (i === 2 || i === 3) && 'text-right',
                          )}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((e, i) => (
                      <Reveal
                        as="tr"
                        key={e.id}
                        delay={Math.min(i, 6) * 0.04}
                        className="border-b border-[var(--hc-line)] transition-colors last:border-b-0 hover:bg-[var(--hc-paper)]"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 pl-5 font-mono text-[11.5px] text-[var(--hc-ink-2)]">
                          {fmtDayMonth(e.date)}
                        </td>
                        <td className="px-4 py-3.5 text-[14px] font-medium text-[var(--hc-ink)]">{e.exercise}</td>
                        <td className="px-4 py-3.5 text-right font-mono text-[14px] font-bold tabular-nums text-[var(--hc-ink)]">
                          {e.result}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-[13px] tabular-nums text-[var(--hc-ink-2)]">
                          {e.time ? e.time + ' мин' : '—'}
                        </td>
                        <td className="max-w-[300px] truncate px-4 py-3.5 text-[13.5px] text-[var(--hc-ink-2)]">
                          {e.note || '—'}
                        </td>
                        <td className="py-3.5 pl-2 pr-4">
                          <button
                            type="button"
                            onClick={() => {
                              removeDiary(e.id);
                              toast('Запись удалена');
                            }}
                            aria-label={`Удалить запись от ${fmtDayMonth(e.date)}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--hc-muted)] transition-colors hover:bg-[var(--hc-paper)] hover:text-[var(--err-text)]"
                          >
                            <RawSvg svg={CROSS} className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </Reveal>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {sorted.length > 8 ? (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                aria-expanded={showAll}
                className="inline-flex h-9 items-center rounded-full border border-[var(--hc-line-2)] px-4 text-[12.5px] font-semibold text-[var(--hc-ink-2)] transition-colors hover:border-[var(--hc-ink)] hover:text-[var(--hc-ink)]"
              >
                {showAll ? 'Свернуть' : `Показать все · ${sorted.length} шт.`}
              </button>
            </div>
          ) : null}
        </section>

        {/* ---------- Как вести дневник ---------- */}
        <section
          aria-labelledby="diary-tips-title"
          className="mt-14 border-t border-[var(--hc-line)] pt-8 lg:mt-16"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="diary-tips-title"
              className="font-serif text-[24px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[28px]"
            >
              Как вести дневник
            </h2>
            <a
              href="#/games"
              className="group inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-ink)]"
            >
              К тренажёрам
              <RawSvg
                svg={ARROW_SVG}
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </a>
          </div>
          <ol className="mt-5 grid gap-4 md:grid-cols-3 md:gap-8">
            {TIPS.map(([n, t]) => (
              <li key={n} className="flex items-start gap-3">
                <span className="font-serif text-[24px] font-semibold leading-none text-[var(--hc-line-2)]">{n}</span>
                <p className="text-[13.5px] leading-relaxed text-[var(--hc-ink-2)]">{t}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <DiaryFooter />
    </div>
  );
}
