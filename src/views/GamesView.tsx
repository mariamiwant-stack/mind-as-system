import { useState } from 'react';
import { useApp } from '../state/AppContext';
import {
  ARROW_SVG,
  BRAND_MARK,
  GAME_LEVELS,
  GAME_RULES,
  ICONS,
  type GameDef,
  type GameLevelId,
} from '../data/content';
import { cn } from '../lib/utils';
import { RawSvg, Reveal, SpotlightCard, usePrefersReducedMotion } from '../components/fx';
import { GameEmblem } from '../components/games/GameEmblem';
import { LevelSwitch, gameLevelSpec } from '../components/games/parts';
import { RulesDialog } from '../components/games/RulesDialog';
import { GamesHero } from '../components/games/GamesHero';
import { CountUp } from '../components/home/ui';
import gate1 from '../assets/games/gate-1.jpg';
import gate2 from '../assets/games/gate-2.jpg';
import gate3 from '../assets/games/gate-3.jpg';
import gate4 from '../assets/games/gate-4.jpg';
import gate5 from '../assets/games/gate-5.jpg';
import footerCity from '../assets/home/footer-city.jpg';
import { FerzinLabCredit } from '../components/FerzinLabCredit';

const THUMBS = [gate1, gate2, gate3, gate4, gate5];

const CLOCK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
const GRID_CHIP_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>';

const TIPS: [string, string][] = [
  ['01', '3–5 минут в день — достаточно. Короткая регулярная практика работает лучше редких марафонов.'],
  ['02', 'Сначала лёгкий уровень, к среднему и сложному переходи, когда рекорд стабилен.'],
  ['03', 'Записывай результат в дневник — так видно динамику и растёт серия.'],
];

function levelLabel(id: GameLevelId): string {
  return GAME_LEVELS.find((l) => l.id === id)?.label || '';
}

/* Gold/white stars drawn over a card thumbnail. */
function CardStars({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${n} из 3 звёзд`}>
      {[0, 1, 2].map((k) => (
        <RawSvg
          key={k}
          svg={ICONS.star}
          className={cn(
            'h-3.5 w-3.5',
            k < n
              ? 'text-[#ffc24a]'
              : 'text-white/40',
          )}
        />
      ))}
    </span>
  );
}

function GamesFooter() {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-[var(--hc-line)] lg:mt-20">
      <img
          decoding="async"
        src={footerCity}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-[120px] w-[62%] object-cover opacity-40 [mask-image:linear-gradient(90deg,transparent,#000_45%)]"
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

export default function GamesView() {
  const { games, gameLevels, setGameLevel, diaryStats } = useApp();
  const reduced = usePrefersReducedMotion();
  const totalStars = games.reduce(
    (acc, g) => acc + Math.max(...GAME_LEVELS.map((l) => g.lv[l.id].stars || 0)),
    0,
  );
  const maxStars = games.length * 3;
  const playedToday = diaryStats.week[diaryStats.week.length - 1]?.count ?? 0;
  const [rulesGame, setRulesGame] = useState<GameDef | null>(null);

  const rulesLevel: GameLevelId = rulesGame
    ? ((gameLevels[rulesGame.id] || rulesGame.def) as GameLevelId)
    : 'easy';

  const scrollToHow = () => {
    const el = document.getElementById('how-to');
    if (!el) return;
    // Native smooth scrolling does not advance in a background tab — jump instantly there.
    const smooth = !reduced && document.visibilityState === 'visible';
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  };

  return (
    <div className="home-cinema games-page">
      <GamesHero
        gamesCount={games.length}
        totalStars={totalStars}
        maxStars={maxStars}
        playedToday={playedToday}
        startHref={`#/game/${games[0]?.id ?? 'cards'}`}
        onHowItWorks={scrollToHow}
      />

      <div className="container-x relative z-10 pb-2 pt-10 md:pt-12">
        {/* ---------- Пять залов памяти ---------- */}
        <section aria-labelledby="games-showcase-title">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div>
              <p className="home-eyebrow !text-[var(--hc-accent)]">Выбор тренажёра</p>
              <h2
                id="games-showcase-title"
                className="mt-2 font-serif text-[30px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[38px]"
              >
                Пять залов памяти
              </h2>
            </div>
            <p className="hidden text-right font-mono text-[10.5px] font-semibold uppercase leading-relaxed tracking-[.14em] text-[var(--hc-muted)] md:block">
              Разные механики. Одна цель — более сильная память.
              <br />
              Выбери зал и начни тренировку.
            </p>
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {games.map((g, i) => {
              const selected = (gameLevels[g.id] || g.def) as GameLevelId;
              const rec = g.lv[selected]?.rec ?? 0;
              const stars = g.lv[selected]?.stars ?? 0;
              const spec = gameLevelSpec(g.id, selected);
              const label = levelLabel(selected);

              return (
                <li key={g.id} className="list-none">
                  <Reveal delay={i * 0.05} className="h-full">
                    <SpotlightCard
                      as="article"
                      aria-labelledby={`game-title-${g.id}`}
                      className="games-card group relative flex h-full flex-col overflow-hidden rounded-[20px] transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_30px_52px_-26px_rgba(30,20,60,.42)]"
                    >
                      {/* thumbnail */}
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <img
          decoding="async"
                          src={THUMBS[i % THUMBS.length]}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,26,.46)_0%,rgba(8,8,26,0)_36%,rgba(8,8,26,0)_66%,rgba(8,8,26,.38)_100%)]"
                        />
                        <span className="absolute left-3 top-2.5 font-mono text-[11px] font-bold tracking-[.08em] text-white [text-shadow:0_1px_8px_rgba(0,0,0,.65)]">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="absolute right-3 top-2.5 flex flex-col items-end gap-0.5">
                          <CardStars n={stars} />
                          <span className="font-mono text-[9.5px] font-semibold tabular-nums text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,.65)]">
                            {stars} / 3
                          </span>
                        </span>
                      </div>

                      {/* body */}
                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-start gap-2">
                          <span className="raw-svg mt-0.5 block h-[22px] w-[22px] shrink-0 text-[var(--hc-ink-2)] transition-colors duration-300 group-hover:text-[var(--hc-accent)]">
                            <GameEmblem id={g.id} delay={i * 0.04} />
                          </span>
                          <h3
                            id={`game-title-${g.id}`}
                            className="font-serif text-[17.5px] font-semibold leading-[1.15] tracking-[-.01em] text-[var(--hc-ink)]"
                          >
                            {g.name}
                          </h3>
                        </div>
                        <p className="mt-2 text-[12.5px] leading-[1.45] text-[var(--hc-ink-2)]">{g.desc}</p>

                        <div className="mt-3">
                          <LevelSwitch
                            gameId={g.id}
                            gameName={g.name}
                            selected={selected}
                            onSelect={(l) => setGameLevel(g.id, l)}
                            tone="warm"
                          />
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[var(--hc-line)] px-2.5 font-mono text-[10px] tabular-nums text-[var(--hc-ink-2)]">
                            <RawSvg svg={CLOCK_SVG} className="h-3 w-3 text-[var(--hc-muted)]" />
                            {spec.time} с
                          </span>
                          <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[var(--hc-line)] px-2.5 font-mono text-[10px] tabular-nums text-[var(--hc-ink-2)]">
                            <RawSvg svg={GRID_CHIP_SVG} className="h-3 w-3 text-[var(--hc-muted)]" />
                            {spec.amount}
                          </span>
                        </div>

                        {/* record + actions */}
                        <div className="mt-auto pt-4">
                          <div className="border-t border-[var(--hc-line)] pt-3">
                            <span className="block font-mono text-[9px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                              Рекорд · {label.toLowerCase()} уровень
                            </span>
                            <div className="mt-1 flex items-baseline gap-2">
                              <span
                                className={cn(
                                  'font-mono text-[26px] font-bold leading-none tabular-nums transition-colors duration-300',
                                  rec ? 'text-[var(--hc-ink)]' : 'text-[var(--hc-muted)]',
                                )}
                              >
                                {rec || '—'}
                              </span>
                              {!rec ? (
                                <span className="text-[11px] text-[var(--hc-muted)]">Ещё не играли</span>
                              ) : null}
                            </div>
                            <span className="sr-only" aria-live="polite">
                              {`${g.name}, ${label} уровень: рекорд ${rec || 0}, звёзд ${stars} из 3`}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setRulesGame(g)}
                              className="relative z-10 inline-flex h-9 shrink-0 items-center rounded-full border border-[var(--hc-line-2)] px-3.5 text-[12.5px] font-semibold text-[var(--hc-ink)] transition-colors hover:border-[var(--hc-ink)] hover:bg-[var(--hc-paper)]"
                            >
                              Правила
                            </button>
                            <a
                              href={`#/game/${g.id}`}
                              aria-label={`Играть в «${g.name}»`}
                              className="games-btn-play relative z-10 inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[12.5px] font-semibold text-white"
                            >
                              Играть
                              <RawSvg
                                svg={ARROW_SVG}
                                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                              />
                            </a>
                          </div>
                        </div>
                      </div>
                    </SpotlightCard>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------- Как тренироваться ---------- */}
        <section
          id="how-to"
          aria-labelledby="how-to-title"
          className="mt-14 scroll-mt-24 border-t border-[var(--hc-line)] pt-8 lg:mt-16"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="how-to-title"
              className="font-serif text-[26px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[32px]"
            >
              Как тренироваться
            </h2>
            <a
              href="#/diary"
              className="group inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-ink)]"
            >
              Открыть дневник
              <RawSvg
                svg={ARROW_SVG}
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </a>
          </div>

          <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-0">
            {TIPS.map(([n, t], i) => (
              <li
                key={n}
                className={cn(
                  'border-t border-[var(--hc-line)] pt-4 md:border-t-0 md:px-6 md:pt-0',
                  i === 0 && 'md:pl-0',
                  i > 0 && 'md:border-l md:border-[var(--hc-line)]',
                )}
              >
                <CountUp
                  value={Number(n)}
                  className="block font-serif text-[42px] font-semibold leading-none text-[var(--hc-line-2)] md:text-[48px]"
                />
                <p className="mt-3 max-w-[42ch] text-[14px] leading-relaxed text-[var(--hc-ink-2)]">{t}</p>
              </li>
            ))}
          </ol>

          <p className="mt-6 max-w-[72ch] text-[12px] leading-relaxed text-[var(--hc-muted)]">
            В рекордах учитываются только успешные попытки. Если время вышло, попытка не засчитывается.
          </p>
        </section>
      </div>

      <GamesFooter />

      <RulesDialog
        game={rulesGame}
        level={rulesLevel}
        open={!!rulesGame}
        onOpenChange={(o) => {
          if (!o) setRulesGame(null);
        }}
        onLevelChange={(l) => {
          if (rulesGame) setGameLevel(rulesGame.id, l);
        }}
      />
    </div>
  );
}
