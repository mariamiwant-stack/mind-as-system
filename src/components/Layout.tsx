import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../state/AppContext';
import { ARROW_SVG, BRAND_MARK, DATA, ICONS } from '../data/content';
import { RawSvg } from './fx';
import { FerzinLabCredit } from './FerzinLabCredit';
import { Mascot } from './Mascot';
import { PalaceMap } from './PalaceMap';
import { cn, levelRoman } from '../lib/utils';
import { navigate } from '../lib/router';

const NAV = [
  { hash: '#/', label: 'Курс', key: 'home' },
  { hash: '#/games', label: 'Тренажёры', key: 'games' },
  { hash: '#/diary', label: 'Дневник', key: 'diary' },
  { hash: '#/seals', label: 'Печати', key: 'seals' },
  { hash: '#/about', label: 'О курсе', key: 'about' },
];

export function Header({ routeName }: { routeName: string }) {
  const { profile, doneCount, pct, level, diaryStats, toast } = useApp();
  const active = routeName === 'lesson' || routeName === 'play' ? 'home' : routeName === 'game' ? 'games' : routeName;
  const [mapOpen, setMapOpen] = useState(false);

  // Home & Games: transparent header over the cinematic hero, solid after scrolling past it.
  const isHome = routeName === 'home';
  const overHero =
    routeName === 'home' ||
    routeName === 'games' ||
    routeName === 'diary' ||
    routeName === 'seals' ||
    routeName === 'about' ||
    routeName === 'lesson' ||
    routeName === 'game' ||
    routeName === 'play' ||
    routeName === 'settings';
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!overHero) {
      setScrolled(false);
      return;
    }
    let raf = 0;
    const apply = () => {
      raf = 0;
      const next = window.scrollY > Math.min(window.innerHeight * 0.72, 620);
      setScrolled((prev) => (prev === next ? prev : next));
    };
    // скролл-события Lenis идут часто — считаем не чаще раза в кадр
    const measure = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [overHero]);
  const over = overHero && !scrolled;

  // «Карта дворца» — клавиша K (не срабатывает при вводе текста и с модификаторами)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      e.preventDefault();
      setMapOpen((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
    <header
      data-cursor-light={over ? 'dark' : 'light'}
      className={cn(
        overHero
          ? cn(
              'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300',
              over
                ? 'border-b border-transparent bg-[linear-gradient(180deg,rgba(9,7,26,.58)_0%,rgba(9,7,26,.18)_55%,rgba(9,7,26,0)_100%)]'
                : 'border-b border-line bg-[color-mix(in_srgb,var(--hc-paper)_96%,transparent)]',
            )
          : 'sticky top-0 z-50 border-b border-line bg-[color-mix(in_srgb,var(--paper)_95%,transparent)]',
      )}
    >
      <div className="container-x relative flex h-[68px] items-center gap-6">
        <a
          href="#/"
          className={cn(
            'group flex shrink-0 items-center gap-2.5 font-serif text-[17px] font-semibold tracking-[-0.01em]',
            over ? 'text-white' : 'text-ink',
          )}
          aria-label="Mind as system — на главную"
        >
          <span
            className={cn(
              'raw-svg block h-9 w-9 transition-transform duration-500 group-hover:rotate-[-8deg]',
              over ? 'text-white' : 'text-ink',
            )}
          >
            <span dangerouslySetInnerHTML={{ __html: BRAND_MARK }} />
          </span>
          <span className={cn('whitespace-nowrap', overHero && 'hidden sm:inline')}>Mind as system</span>
        </a>

        <nav
          className={cn(
            'items-center lg:flex',
            overHero
              ? 'absolute left-1/2 hidden -translate-x-1/2 gap-0.5'
              : 'ml-4 hidden gap-1',
          )}
          aria-label="Разделы"
        >
          {NAV.map((n) => (
            <a
              key={n.hash}
              href={n.hash}
              className={cn(
                'relative transition-colors',
                over
                  ? cn(
                      'px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[.14em]',
                      active === n.key ? 'text-white' : 'text-white/65 hover:text-white',
                    )
                  : cn(
                      'rounded-full px-3.5 py-1.5 text-sm font-medium text-ink-2 hover:text-ink',
                      active === n.key && 'bg-paper-2 text-ink',
                    ),
              )}
              aria-current={active === n.key ? 'page' : undefined}
            >
              {n.label}
              {over && active === n.key ? (
                <span className="absolute inset-x-3 -bottom-[3px] h-px bg-[#ffb85c]" aria-hidden="true" />
              ) : null}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-0">
          {overHero ? (
            <div className="flex items-center gap-2">
              <a
                href="#/seals"
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-full px-3 transition-colors',
                  over
                    ? 'border border-white/20 bg-[#120f2e]/70 text-white hover:bg-white/20'
                    : 'border border-line bg-paper-2/70 text-ink hover:bg-[var(--hover)]',
                )}
                aria-label={`${profile.xp} XP — общий опыт`}
              >
                <span className="raw-svg block h-3.5 w-3.5">
                  <span dangerouslySetInnerHTML={{ __html: ICONS.star }} />
                </span>
                <span className="font-mono text-[12px] font-bold tabular-nums">{profile.xp}</span>
                <span className="font-mono text-[10px] font-semibold tracking-[.12em] opacity-70">XP</span>
              </a>
              <a
                href="#/diary"
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-full px-3 transition-colors',
                  over
                    ? 'border border-white/20 bg-[#120f2e]/70 text-white hover:bg-white/20'
                    : 'border border-line bg-paper-2/70 text-ink hover:bg-[var(--hover)]',
                )}
                aria-label={`Серия ${diaryStats.streak}, пройдено ${doneCount} из ${DATA.lessonsTotal} уроков`}
              >
                <span className="raw-svg block h-3.5 w-3.5">
                  <span dangerouslySetInnerHTML={{ __html: ICONS.flame }} />
                </span>
                <span className="font-mono text-[12px] font-bold tabular-nums">{doneCount}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-60">/ {DATA.lessonsTotal}</span>
              </a>
            </div>
          ) : (
          <div className="hidden items-center gap-6 border-r border-line pr-5 md:flex">
            <div className="flex flex-col items-end leading-none">
              <span className="eyebrow !text-[10px]">XP</span>
              <span className="mt-1 font-mono text-sm font-bold tabular-nums">{profile.xp}</span>
            </div>
            <div className="hidden flex-col items-end leading-none sm:flex">
              <span className="eyebrow !text-[10px]">Уроки</span>
              <span className="mt-1 font-mono text-sm font-bold tabular-nums">
                {doneCount}<span className="text-muted"> / 12</span>
              </span>
            </div>
            <div className="hidden flex-col items-end leading-none xl:flex">
              <span className="eyebrow !text-[10px]">Уровень</span>
              <span className="mt-1 font-mono text-sm font-bold tabular-nums">{levelRoman(profile.xp)}</span>
            </div>
            <div className="hidden items-center gap-1.5 xl:flex" title="Серия дней в дневнике">
              <span className="raw-svg h-[18px] w-[18px] text-ink" aria-hidden="true">
                <span dangerouslySetInnerHTML={{ __html: ICONS.flame }} />
              </span>
              <span className="font-mono text-sm font-bold tabular-nums">{diaryStats.streak}</span>
            </div>
          </div>
          )}

          {!overHero ? (
            <a
              href="#/seals"
              className="ml-3 hidden sm:inline-flex md:hidden"
              aria-label={`Печати: ${pct}% курса`}
            >
              <Mascot size={34} level={1} />
            </a>
          ) : null}

          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className={cn(
              'ml-2 inline-flex h-10 items-center gap-1.5 rounded-lg px-2 transition-colors',
              over ? 'text-white/90 hover:bg-white/10' : 'text-ink hover:bg-[var(--hover)]',
            )}
            aria-label="Карта дворца — открыть (клавиша K)"
            aria-keyshortcuts="K"
            title="Карта дворца (K)"
          >
            <span className="raw-svg block h-[20px] w-[20px]">
              <span dangerouslySetInnerHTML={{ __html: ICONS.palace }} />
            </span>
            <span
              className={cn(
                'hidden font-mono text-[10px] font-semibold tracking-[.14em] xl:inline',
                over ? 'text-white/60' : 'text-muted',
              )}
            >
              K
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const clicks = (profile.settingsClicks || 0) + 1;
              void clicks;
              navigate('#/settings');
              toast('Настройки профиля');
            }}
            className={cn(
              'ml-1 inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors',
              over ? 'text-white/90 hover:bg-white/10' : 'text-ink hover:bg-[var(--hover)]',
            )}
            aria-label="Настройки"
          >
            <span className="raw-svg block h-[22px] w-[22px]">
              <span dangerouslySetInnerHTML={{ __html: ICONS.gear }} />
            </span>
          </button>
        </div>
      </div>
    </header>
    <PalaceMap open={mapOpen} onOpenChange={setMapOpen} />
    </>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-x flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <span className="raw-svg block h-8 w-8 text-ink">
            <span dangerouslySetInnerHTML={{ __html: BRAND_MARK }} />
          </span>
          <div>
            <div className="font-serif text-base font-semibold">Mind as system</div>
            <div className="text-xs text-muted">Курс мнемотехник · офлайн · прогресс только в браузере</div>
          </div>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-2" aria-label="Подвал">
          <a className="transition-colors hover:text-accent-ink" href="#/">Курс</a>
          <a className="transition-colors hover:text-accent-ink" href="#/games">Тренажёры</a>
          <a className="transition-colors hover:text-accent-ink" href="#/diary">Дневник</a>
          <a className="transition-colors hover:text-accent-ink" href="#/seals">Печати</a>
          <a className="transition-colors hover:text-accent-ink" href="#/about">О курсе</a>
        </nav>
        <div className="flex flex-col gap-2 md:items-end">
          <p className="max-w-xs text-xs leading-relaxed text-muted">
            Курс образовательный и не заменяет консультацию специалиста. © {year}
          </p>
          <FerzinLabCredit className="[--hc-ink:var(--ink)] [--hc-ink-2:var(--muted)]" />
        </div>
      </div>
    </footer>
  );
}

export function Toasts() {
  const { toasts } = useApp();
  return (
    <div
      className="pointer-events-none fixed bottom-6 left-1/2 z-[90] flex w-max max-w-[calc(100vw-32px)] -translate-x-1/2 flex-col items-center gap-2"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="rounded-lg border-l-[3px] border-accent bg-ink px-4 py-3 text-sm font-semibold text-paper shadow-[0_16px_40px_-12px_rgba(0,0,0,.45)]"
          >
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function BackLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href={href}
      className={cn('inline-flex items-center gap-2 text-sm font-semibold text-ink-2 transition-colors hover:text-accent-ink', className)}
    >
      <RawSvg svg={ARROW_SVG} className="h-4 w-4 rotate-180" />
      {children}
    </a>
  );
}
