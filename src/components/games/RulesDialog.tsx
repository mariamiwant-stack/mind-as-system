import { ARROW_SVG, GAME_RULES, type GameDef, type GameLevelId } from '../../data/content';
import { Dialog, DialogContent } from '../ui';
import { RawSvg } from '../fx';
import { LevelSwitch, Stars, gameLevelSpec } from './parts';

/**
 * «Правила» тренажёра: 3 шага из GAME_RULES, переключатель уровня (пишется в тот же localStorage),
 * текущий рекорд/звёзды и переход «Начать» → #/game/<id>. Radix Dialog сам держит focus-trap и возвращает фокус.
 */
export function RulesDialog({
  game,
  level,
  open,
  onOpenChange,
  onLevelChange,
}: {
  game: GameDef | null;
  level: GameLevelId;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLevelChange: (level: GameLevelId) => void;
}) {
  const rules = game ? GAME_RULES[game.id] || [] : [];
  const spec = game ? gameLevelSpec(game.id, level) : null;
  const rec = game ? game.lv[level]?.rec ?? 0 : 0;
  const stars = game ? game.lv[level]?.stars ?? 0 : 0;
  const levelLabel = game ? (level === 'easy' ? 'Лёгкий' : level === 'medium' ? 'Средний' : 'Сложный') : '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[560px]"
        title={game ? `Правила игры «${game.name}»` : 'Правила игры'}
        description={game ? game.desc : undefined}
      >
        {game && spec ? (
          <>
            <span className="eyebrow block">Правила тренажёра</span>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-[-0.02em]">{game.name}</h2>
            <p className="mt-2 text-base leading-relaxed text-ink-2">{game.desc}</p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <LevelSwitch gameId={game.id} gameName={game.name} selected={level} onSelect={onLevelChange} />
              <span className="font-mono text-xs tabular-nums text-ink-2">
                {spec.time} с · {spec.amount}
              </span>
            </div>

            <ol className="mt-5 border-t border-line">
              {rules.map((r, i) => (
                <li key={i} className="flex gap-3 border-b border-line py-3 text-base leading-relaxed text-ink-2">
                  <span className="pt-0.5 font-mono text-xs font-semibold text-accent-ink">{String(i + 1).padStart(2, '0')}</span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Stars n={stars} size={16} />
                <span className="font-mono text-xs text-muted">
                  Рекорд: <b className="text-ink">{rec || '—'}</b> · {levelLabel} уровень
                </span>
              </div>
              <a
                href={`#/game/${game.id}`}
                onClick={() => onOpenChange(false)}
                className="shimmer-btn inline-flex h-11 items-center gap-2.5 rounded-lg bg-ink px-5 text-sm font-semibold text-paper transition-colors hover:bg-[var(--red-deep)] hover:text-white"
              >
                Начать
                <RawSvg svg={ARROW_SVG} className="h-4 w-4" />
              </a>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
