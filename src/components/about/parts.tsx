import { BRAND_MARK, ICONS, LESSONS } from '../../data/content';
import { cn, lessonNumberFromText } from '../../lib/utils';
import { RawSvg, Reveal, SpotlightCard } from '../fx';
import footerCity from '../../assets/home/footer-city.jpg';
import { FerzinLabCredit } from '../FerzinLabCredit';

/* Glyph per module theme (01 sprout, 02 mountains, 03 palace, 04 atom, 05 tree, 06 infinity) */
const MODULE_ICONS: Record<string, string> = {
  '01': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8"/><path d="M12 13c0-3.3-2.7-6-6-6 0 3.3 2.7 6 6 6z"/><path d="M12 11c0-3.3 2.7-6 6-6 0 3.3-2.7 6-6 6z"/></svg>',
  '02': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19l6-10 4 6 3-4 5 8z"/><path d="M14 15l2-3 3 5"/></svg>',
  '03': ICONS.palace,
  '04': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/></svg>',
  '05': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-6"/><path d="M12 3l5 6h-3l4 5H6l4-5H7z"/></svg>',
  '06': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8.2 15.5c-2.2 0-4-1.6-4-3.5s1.8-3.5 4-3.5c3.4 0 4.8 7 8.4 7 2.2 0 3.8-1.6 3.8-3.5s-1.6-3.5-3.8-3.5c-3.6 0-5 7-8.4 7z"/></svg>',
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export interface ModuleDef {
  n: string;
  title: string;
  lessons: { t: string; s?: string }[];
}

/* ---------- 01 · Лестница уровней I–V ---------- */
export function LevelLadder({
  levels,
  current,
}: {
  levels: { xp: number; name: string }[];
  current: number;
}) {
  return (
    <div className="about-level relative mt-8 md:mt-10">
      <span
        aria-hidden="true"
        className="about-level-line pointer-events-none absolute left-[10%] right-[10%] top-[5px] h-[2px] -translate-y-1/2 rounded-full"
      />
      <ol className="relative grid grid-cols-5 gap-1" aria-label="Уровни курса">
        {levels.map((s, i) => {
          const isCur = i === current;
          const isReached = i <= current;
          return (
            <li key={s.name} aria-current={isCur ? 'step' : undefined} className="list-none">
              <Reveal delay={i * 0.06} y={8} className="flex flex-col items-center text-center">
                <span
                  aria-hidden="true"
                  className={cn('about-level-dot', isReached && 'is-reached', isCur && 'is-current')}
                />
                <span
                  className={cn(
                    'mt-2.5 font-mono text-[10px] font-semibold leading-none tracking-[.14em]',
                    isCur ? 'text-[var(--hc-accent)]' : 'text-[var(--hc-muted)]',
                  )}
                >
                  {ROMAN[i] || i + 1}
                </span>
                <span
                  className={cn(
                    'mt-1.5 text-[11px] leading-tight md:text-[12px]',
                    isCur ? 'font-semibold text-[var(--hc-ink)]' : 'text-[var(--hc-ink-2)]',
                  )}
                >
                  {s.name}
                </span>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------- 02 · Карточка модуля ---------- */
export function ModuleCard({ m, index }: { m: ModuleDef; index: number }) {
  const icon = MODULE_ICONS[m.n] || ICONS.book;
  return (
    <li className="list-none">
      <Reveal delay={Math.min(index, 6) * 0.05} className="h-full">
        <SpotlightCard
          as="article"
          className="about-module group relative flex h-full flex-col rounded-[18px] p-3.5 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-[var(--hc-line-2)] hover:shadow-[0_26px_48px_-26px_rgba(30,20,60,.42)] md:p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="font-mono text-[12px] font-bold tracking-[.06em] text-[var(--hc-accent)]">{m.n}</span>
            <RawSvg
              svg={icon}
              className="h-[22px] w-[22px] text-[var(--hc-ink-2)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105"
            />
          </div>
          <h3 className="mt-2 font-serif text-[18px] font-semibold leading-tight tracking-[-.01em] text-[var(--hc-ink)]">
            {m.title}
          </h3>
          <ul className="mt-2.5 flex flex-col gap-1.5">
            {m.lessons.map((l) => {
              const num = lessonNumberFromText(l.t);
              const open = !!LESSONS[num];
              return (
                <li key={l.t} className="text-[12.5px] leading-snug">
                  {open ? (
                    <a
                      href={`#/lesson/${num}`}
                      className="about-lesson-link rounded-sm underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]"
                    >
                      {l.t}
                    </a>
                  ) : (
                    <span aria-disabled="true" className="text-[var(--hc-muted)]">
                      {l.t} — впереди
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </SpotlightCard>
      </Reveal>
    </li>
  );
}

/* ---------- 02 · Тёмная плашка «Логика курса» ---------- */
export function LogicBar({ modules }: { modules: { n: string; title: string }[] }) {
  return (
    <div className="about-logic mt-4 flex flex-col gap-2.5 rounded-[14px] px-5 py-3.5 md:flex-row md:items-center md:gap-6 lg:px-6">
      <p className="shrink-0 font-mono text-[9.5px] font-semibold uppercase tracking-[.16em] text-white/65">
        Логика курса · <span className="text-white/90">От внимания — к системе</span>
      </p>
      <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 md:ml-auto" aria-label="Шесть шагов курса">
        {modules.map((m, i) => (
          <li key={m.n} className="flex items-center gap-2 text-[12px] leading-none">
            {i > 0 ? (
              <span aria-hidden="true" className="text-white/35">
                →
              </span>
            ) : null}
            <span className="font-mono text-[10.5px] font-semibold text-[#ff9a5c]">{m.n}</span>
            <span className="font-medium text-white/90">{m.title}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- 03 · Шаг урока ---------- */
export function StepCard({ title, text, index }: { title: string; text: string; index: number }) {
  const mm = title.match(/^(\d+)\s+(.*)$/);
  const num = mm ? mm[1] : String(index + 1).padStart(2, '0');
  const name = (mm ? mm[2] : title).replace(/\.$/, '');
  return (
    <li className="list-none">
      <Reveal delay={Math.min(index, 4) * 0.05} className="h-full">
        <article className="about-step group flex h-full flex-col rounded-[14px] p-3.5 transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-[var(--hc-line-2)]">
          <span className="font-mono text-[13px] font-bold tracking-[.06em] text-[var(--hc-accent)]">{num}</span>
          <h3 className="mt-1.5 font-serif text-[17px] font-semibold leading-tight tracking-[-.01em] text-[var(--hc-ink)]">
            {name}
          </h3>
          <p className="mt-1.5 text-[12px] leading-[1.45] text-[var(--hc-ink-2)]">{text}</p>
        </article>
      </Reveal>
    </li>
  );
}

/* ---------- 04 · Карточка-цифра ---------- */
export function StatCard({ value, label, index }: { value: string; label: string; index: number }) {
  return (
    <li className="list-none">
      <Reveal delay={index * 0.06} className="h-full">
        <article className="about-stat h-full rounded-[14px] p-3.5 transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-[var(--hc-line-2)]">
          <div className="font-mono text-[21px] font-bold leading-none tracking-tight text-[var(--hc-ink)] md:text-[26px]">
            {value}
          </div>
          <div className="mt-2 text-[12px] leading-snug text-[var(--hc-muted)]">{label}</div>
        </article>
      </Reveal>
    </li>
  );
}

/* ---------- 05 · Чип способности ---------- */
export function AbilityChip({ text, index }: { text: string; index: number }) {
  return (
    <li className="list-none">
      <Reveal delay={Math.min(index, 6) * 0.04} y={14} className="h-full">
        <div className="about-chip flex h-full items-start gap-2.5 rounded-[14px] px-3.5 py-3 text-[13px] leading-snug text-[var(--hc-ink)]">
          <span className="mt-[.5em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--hc-accent)]" aria-hidden="true" />
          <span>{text}</span>
        </div>
      </Reveal>
    </li>
  );
}

/* ---------- 06 · Источники ---------- */
export function SourcesList({ sources }: { sources: string[] }) {
  return (
    <ol className="about-sources mt-5 columns-1 gap-x-8 sm:columns-2" aria-label="Источники курса">
      {sources.map((s, i) => (
        <li
          key={s}
          className="break-inside-avoid border-b border-[var(--hc-line)] py-2 text-[12.5px] leading-snug text-[var(--hc-ink-2)] md:text-[13px]"
        >
          <span className="mr-2 font-mono text-[11px] font-semibold tabular-nums text-[var(--hc-muted)]">
            {String(i + 1).padStart(2, '0')}
          </span>
          {s}
        </li>
      ))}
    </ol>
  );
}

/* ---------- Футер страницы ---------- */
export function AboutFooter() {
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
            aria-current="page"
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
