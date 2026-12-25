import { motion } from 'motion/react';
import {
  GAME_DIGITS,
  GAME_LEVELS,
  GAME_PAIRS,
  GAME_SEQ,
  GAME_TARGETS,
  GAME_TIME,
  ICONS,
  type GameDef,
  type GameLevelId,
} from '../../data/content';
import { cn } from '../../lib/utils';
import { RawSvg } from '../fx';
import { ProgressRing } from '../fx';
import { prefersReducedMotion } from '../../lib/motion';

/* ---------- plurals ---------- */
export function plural(n: number, one: string, few: string, many: string): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
  return many;
}

/* ---------- derived level facts (only from existing constants) ---------- */
export function gameLevelSpec(gameId: string, level: GameLevelId): { time: number; amount: string } {
  const time = GAME_TIME[level];
  if (gameId === 'cards') {
    const n = GAME_PAIRS[level];
    return { time, amount: `${n} ${plural(n, 'пара', 'пары', 'пар')}` };
  }
  if (gameId === 'chain' || gameId === 'back') {
    const n = GAME_SEQ[level];
    return { time, amount: `${n} ${plural(n, 'слово', 'слова', 'слов')}` };
  }
  if (gameId === 'grid') {
    const n = GAME_DIGITS[level];
    return { time, amount: `${n} ${plural(n, 'цифра', 'цифры', 'цифр')}` };
  }
  if (gameId === 'shuffle') {
    const n = GAME_TARGETS[level];
    return { time, amount: `${n} ${plural(n, 'цель', 'цели', 'целей')}` };
  }
  return { time, amount: '' };
}

/* ---------- stars (explicitly sized: RawSvg has no intrinsic size) ---------- */
export function StarIcon({
  size = 16,
  filled,
  accent,
  className,
}: {
  size?: number;
  filled?: boolean;
  accent?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('raw-svg block shrink-0', className)} style={{ width: size, height: size }} aria-hidden="true">
      <RawSvg svg={ICONS.star} className={filled ? (accent ? 'text-accent-ink' : 'text-ink') : 'text-line-3'} />
    </span>
  );
}

export function Stars({ n, size = 16 }: { n: number; size?: number }) {
  const all = n >= 3;
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${n} из 3 звёзд`}>
      {[0, 1, 2].map((i) => (
        <StarIcon key={i} size={size} filled={i < n} accent={all} />
      ))}
    </span>
  );
}

/* ---------- segmented level switch with a spring indicator ---------- */
export function LevelSwitch({
  gameId,
  gameName,
  selected,
  onSelect,
  tone = 'ink',
}: {
  gameId: string;
  gameName: string;
  selected: GameLevelId;
  onSelect: (level: GameLevelId) => void;
  /** 'ink' — default dark indicator (dialogs); 'warm' — orange wax pill for the games cards. */
  tone?: 'ink' | 'warm';
}) {
  const reduced = prefersReducedMotion();
  const warm = tone === 'warm';
  const pillCls = warm
    ? 'bg-[linear-gradient(100deg,#ff9a3d_0%,#ff6a3d_100%)] shadow-[0_6px_14px_-6px_rgba(255,120,60,.85)]'
    : 'bg-ink';
  return (
    <div
      className={cn(
        'relative z-10 inline-flex rounded-full border p-1',
        warm ? 'border-[var(--hc-line)] bg-[var(--hc-paper)]' : 'border-line bg-paper',
      )}
      role="group"
      aria-label={`Уровень игры «${gameName}»`}
    >
      {GAME_LEVELS.map((l) => {
        const active = selected === l.id;
        return (
          <button
            key={l.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(l.id)}
            className={cn(
              'relative rounded-full font-mono font-semibold uppercase transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--red)]',
              warm ? 'px-2.5 py-1.5 text-[9.5px] tracking-[.08em]' : 'px-3 py-1.5 text-[10px] tracking-[.1em]',
              active
                ? warm
                  ? 'text-white'
                  : 'text-paper'
                : warm
                  ? 'text-[var(--hc-muted)] hover:text-[var(--hc-ink)]'
                  : 'text-muted hover:text-ink',
            )}
          >
            {active ? (
              reduced ? (
                <span className={cn('absolute inset-0 rounded-full', pillCls)} aria-hidden="true" />
              ) : (
                <motion.span
                  layoutId={`games-level-${gameId}`}
                  className={cn('absolute inset-0 rounded-full', pillCls)}
                  transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                  aria-hidden="true"
                />
              )
            ) : null}
            <span className="relative">{l.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- hero panel: 15-star constellation (5 games × 3 stars of the best level) ---------- */
export function StarsConstellation({ games }: { games: GameDef[] }) {
  const perGame = games.map((g) => Math.max(...GAME_LEVELS.map((l) => g.lv[l.id]?.stars || 0)));
  const total = perGame.reduce((a, b) => a + b, 0);
  const max = games.length * 3;
  const pct = max ? Math.round((total / max) * 100) : 0;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-paper-2/50 p-6">
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,var(--glow-2),transparent_65%)]"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Созвездие звёзд</p>
          <div className="font-mono text-4xl font-bold leading-none tabular-nums">
            {total}
            <span className="text-xl font-normal text-muted"> / {max}</span>
          </div>
          <p className="mt-2 text-xs text-muted">Лучший результат в каждой игре</p>
        </div>
        <ProgressRing value={pct} size={64} stroke={4}>
          <span className="font-mono text-xs font-bold">{pct}%</span>
        </ProgressRing>
      </div>

      <ul className="relative mt-5 space-y-1" aria-label="Звёзды по играм">
        {games.map((g, i) => (
          <li key={g.id}>
            <a
              href={`#/game/${g.id}`}
              className="group -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-[var(--hover)]"
            >
              <span className="flex min-w-0 items-center gap-2 text-sm text-ink-2">
                <span className="font-mono text-[10px] tabular-nums text-muted">{String(i + 1).padStart(2, '0')}</span>
                <span className="truncate font-medium transition-colors group-hover:text-ink">{g.name}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1" aria-label={`${perGame[i]} из 3 звёзд`}>
                {[0, 1, 2].map((k) => (
                  <StarIcon key={k} size={15} filled={k < perGame[i]} accent={perGame[i] >= 3} />
                ))}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
