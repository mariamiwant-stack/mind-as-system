import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../state/AppContext';
import {
  ARROW_SVG,
  BACK_SVG,
  CHECK_SVG,
  GAME_CARD_BACK,
  GAME_DIGIT_SYMBOL,
  GAME_DIGITS,
  GAME_IDS,
  GAME_LEVELS,
  GAME_PAIRS,
  GAME_RULES,
  GAME_SEQ,
  GAME_SYM_KEYS,
  GAME_SYMS,
  GAME_TARGETS,
  GAME_TIME,
  GAME_WORDS,
  ICONS,
  type GameLevelId,
} from '../data/content';
import { cn, fmtTime, shuffleArr } from '../lib/utils';
import { RawSvg } from '../components/fx';
import { GameHero } from '../components/game/GameHero';
import { LevelSwitch, gameLevelSpec } from '../components/games/parts';
import { gameHeroImg, gameHeroMeta } from '../data/gameHero';
import { PageFooter } from '../components/PageFooter';
import sideArt from '../assets/lessons/side-art.jpg';

const CLOCK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

type Phase = 'ready' | 'playing' | 'result';
interface GameResult {
  success: boolean;
  score: number;
  stars: number;
  isNew: boolean;
  prev: number;
  timeUsed: number;
}
interface Runtime {
  id: string;
  level: GameLevelId;
  phase: Phase;
  timeLeft: number;
  score: number;
  mistakes: number;
  resultStars: number;
  data: any;
  result: GameResult | null;
}

function createGameData(id: string, level: GameLevelId): any {
  if (id === 'cards') {
    const pairs = GAME_PAIRS[level];
    const keys = shuffleArr(GAME_SYM_KEYS).slice(0, pairs);
    const deck = shuffleArr([...keys, ...keys]).map((key, i) => ({ key, open: false, matched: false, id: i }));
    return { pairs, deck, first: null, moves: 0, matched: 0, locked: false };
  }
  if (id === 'chain' || id === 'back') {
    const count = GAME_SEQ[level];
    const words = shuffleArr(GAME_WORDS).slice(0, count);
    const expected = id === 'back' ? words.slice().reverse() : words.slice();
    return {
      stage: 'show', showLeft: 10, shown: words, expected,
      slots: new Array(count).fill(null),
      pool: shuffleArr(words).map((w) => ({ val: w, used: false })),
      fail: [] as number[],
    };
  }
  if (id === 'grid') {
    const count = GAME_DIGITS[level];
    const digits = shuffleArr([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, count);
    const expected = digits.map((n) => GAME_DIGIT_SYMBOL[n]);
    const extra = shuffleArr(GAME_SYM_KEYS.filter((k) => !expected.includes(k))).slice(0, 3);
    const poolVals = shuffleArr([...expected, ...extra]);
    return {
      stage: 'show', showLeft: 10, digits, expected,
      slots: new Array(count).fill(null),
      pool: poolVals.map((v) => ({ val: v, used: false })),
      fail: [] as number[],
    };
  }
  if (id === 'shuffle') {
    const count = GAME_TARGETS[level];
    const targets = shuffleArr(GAME_WORDS).slice(0, count);
    const distract = shuffleArr(GAME_WORDS.filter((w) => !targets.includes(w))).slice(0, level === 'easy' ? 3 : 4);
    return {
      stage: 'show', showLeft: 8, targets,
      pool: shuffleArr([...targets, ...distract]),
      picked: new Set<string>(),
      fail: [] as string[],
    };
  }
  return {};
}

function computeScore(cur: Runtime, success: boolean): number {
  const d = cur.data;
  if (!d) return 0;
  if (cur.id === 'cards') {
    return Math.max(0, (d.matched || 0) * 15 + (success ? cur.timeLeft : 0) - Math.max(0, (d.moves || 0) - (d.pairs || 0)) * 2);
  }
  if (cur.id === 'chain' || cur.id === 'back' || cur.id === 'grid') {
    let correct = 0;
    if (d.expected) d.slots.forEach((v: any, i: number) => { if (v === d.expected[i]) correct++; });
    return Math.max(0, correct * 12 + (success ? cur.timeLeft : 0) - cur.mistakes * 4);
  }
  if (cur.id === 'shuffle') {
    const picked = [...(d.picked as Set<string>)].filter((w) => d.targets.includes(w)).length;
    return Math.max(0, picked * 12 + (success ? cur.timeLeft : 0) - cur.mistakes * 4);
  }
  return 0;
}

export default function GameView({ gameId }: { gameId: string }) {
  const app = useApp();
  const { setGameLevel } = app;
  const game = app.games.find((g) => g.id === gameId) || app.games[0];
  const level = (app.gameLevels[game.id] || game.def) as GameLevelId;
  const levelLabel = GAME_LEVELS.find((l) => l.id === level)?.label || '';
  const idx = GAME_IDS.indexOf(game.id);

  const [rt, setRt] = useState<Runtime | null>(null);
  const rtRef = useRef<Runtime | null>(null);
  rtRef.current = rt;
  const appRef = useRef(app);
  appRef.current = app;
  const finishRef = useRef<(success: boolean, base?: Runtime) => void>(() => {});

  /* reset when game or level changes */
  useEffect(() => {
    const ready: Runtime = {
      id: game.id,
      level,
      phase: 'ready',
      timeLeft: GAME_TIME[level],
      score: 0,
      mistakes: 0,
      resultStars: 0,
      data: null,
      result: null,
    };
    setRt(ready);
    rtRef.current = ready;
    window.scrollTo({ top: 0 });
  }, [game.id, level]);

  const finishGame = useCallback((success: boolean, base?: Runtime) => {
    const cur = base || rtRef.current;
    if (!cur || cur.phase !== 'playing') return;
    const mistakes = cur.id === 'cards' ? Math.max(0, (cur.data.moves || 0) - (cur.data.pairs || 0)) : cur.mistakes;
    const total = GAME_TIME[cur.level];
    const score = computeScore({ ...cur, mistakes }, success);
    const stars = !success ? 0 : mistakes === 0 && cur.timeLeft >= Math.round(total * 0.25) ? 3 : mistakes <= 2 ? 2 : 1;
    const g = appRef.current.games.find((x) => x.id === cur.id);
    const prev = g ? g.lv[cur.level].rec : 0;
    const isNew = score > prev;
    appRef.current.commitGameResult(cur.id, cur.level, score, stars);
    const next: Runtime = {
      ...cur,
      mistakes,
      timeLeft: Math.max(0, cur.timeLeft),
      score,
      resultStars: stars,
      phase: 'result',
      result: { success, score, stars, isNew, prev, timeUsed: total - Math.max(0, cur.timeLeft) },
    };
    setRt(next);
    rtRef.current = next;
    appRef.current.toast(success ? `Готово · ${score} очков` : 'Время вышло');
  }, []);
  finishRef.current = finishGame;

  const startGame = () => {
    const g = game;
    const ready: Runtime = {
      id: g.id,
      level,
      phase: 'playing',
      timeLeft: GAME_TIME[level],
      score: 0,
      mistakes: 0,
      resultStars: 0,
      data: createGameData(g.id, level),
      result: null,
    };
    setRt(ready);
    rtRef.current = ready;
    app.toast('Поехали');
  };

  /* ticking timer */
  const phase = rt?.phase;
  useEffect(() => {
    if (phase !== 'playing') return;
    const t = window.setInterval(() => {
      const cur = rtRef.current;
      if (!cur || cur.phase !== 'playing') return;
      const next: Runtime = { ...cur, timeLeft: cur.timeLeft - 1 };
      if (next.data && next.data.stage === 'show') {
        const showLeft = next.data.showLeft - 1;
        next.data = { ...next.data, showLeft, stage: showLeft <= 0 ? 'build' : 'show' };
      }
      if (next.timeLeft <= 0) {
        finishRef.current(false, next);
        return;
      }
      rtRef.current = next;
      setRt(next);
    }, 1000);
    return () => clearInterval(t);
  }, [phase]);

  if (!rt) return null;

  const d = rt.data;
  const g = game;
  const rec = g.lv[level]?.rec ?? 0;
  const recStars = g.lv[level]?.stars ?? 0;
  const low = rt.phase === 'playing' && rt.timeLeft < 10;
  const rules = GAME_RULES[rt.id] || [];
  const meta = gameHeroMeta(game.id, game.name);
  const heroSrc = gameHeroImg(game.id);
  const spec = gameLevelSpec(game.id, level);
  const seconds = GAME_TIME[level];

  /* ---------- actions ---------- */
  const rerender = (next: Runtime) => {
    rtRef.current = next;
    setRt(next);
  };

  const cardsClick = (i: number) => {
    const cur = rtRef.current;
    if (!cur || cur.phase !== 'playing' || cur.id !== 'cards') return;
    const dd = cur.data;
    if (dd.locked) return;
    const c = dd.deck[i];
    if (!c || c.open || c.matched) return;
    if (dd.first === i) return;
    c.open = true;
    if (dd.first === null) {
      dd.first = i;
      rerender({ ...cur });
      return;
    }
    dd.moves++;
    const a = dd.first;
    const b = i;
    if (dd.deck[a].key === dd.deck[b].key) {
      dd.deck[a].matched = true;
      dd.deck[b].matched = true;
      dd.first = null;
      dd.matched++;
      if (dd.matched === dd.pairs) {
        finishRef.current(true, { ...cur });
        return;
      }
      rerender({ ...cur });
    } else {
      dd.locked = true;
      rerender({ ...cur });
      window.setTimeout(() => {
        const c2 = rtRef.current;
        if (!c2 || c2.phase !== 'playing' || c2.data !== dd) return;
        dd.deck[a].open = false;
        dd.deck[b].open = false;
        dd.first = null;
        dd.locked = false;
        rerender({ ...c2 });
      }, 650);
    }
  };

  const tileClick = (i: number) => {
    const cur = rtRef.current;
    if (!cur || cur.phase !== 'playing') return;
    const dd = cur.data;
    if (cur.id !== 'chain' && cur.id !== 'back' && cur.id !== 'grid') return;
    if (dd.stage !== 'build') return;
    const p = dd.pool[i];
    if (!p || p.used) return;
    const pos = dd.slots.indexOf(null);
    if (pos < 0) return;
    p.used = true;
    dd.slots[pos] = p.val;
    rerender({ ...cur });
  };

  const slotClick = (i: number) => {
    const cur = rtRef.current;
    if (!cur || cur.phase !== 'playing') return;
    const dd = cur.data;
    if (cur.id !== 'chain' && cur.id !== 'back' && cur.id !== 'grid') return;
    if (dd.stage !== 'build') return;
    const val = dd.slots[i];
    if (val == null) return;
    dd.slots[i] = null;
    const p = dd.pool.find((x: any) => x.val === val && x.used);
    if (p) p.used = false;
    rerender({ ...cur });
  };

  const mixClick = (word: string) => {
    const cur = rtRef.current;
    if (!cur || cur.phase !== 'playing' || cur.id !== 'shuffle') return;
    const dd = cur.data;
    if (dd.stage !== 'build') return;
    if (dd.picked.has(word)) dd.picked.delete(word);
    else dd.picked.add(word);
    rerender({ ...cur });
  };

  const gameCheck = () => {
    const cur = rtRef.current;
    if (!cur || cur.phase !== 'playing') return;
    const dd = cur.data;
    if (cur.id === 'chain' || cur.id === 'back' || cur.id === 'grid') {
      if (dd.stage !== 'build') return;
      if (dd.slots.indexOf(null) >= 0) {
        appRef.current.toast('Заполни все слоты');
        return;
      }
      const ok = dd.slots.every((v: any, i: number) => v === dd.expected[i]);
      if (ok) {
        finishRef.current(true, cur);
        return;
      }
      cur.mistakes++;
      dd.fail = dd.slots.map((v: any, i: number) => (v !== dd.expected[i] ? i : -1)).filter((x: number) => x >= 0);
      rerender({ ...cur });
      window.setTimeout(() => {
        const c2 = rtRef.current;
        if (!c2 || c2.phase !== 'playing' || !c2.data) return;
        const d2 = c2.data;
        (d2.fail || []).forEach((i: number) => {
          const val = d2.slots[i];
          if (val != null) {
            d2.slots[i] = null;
            const p = d2.pool.find((x: any) => x.val === val && x.used);
            if (p) p.used = false;
          }
        });
        d2.fail = [];
        rerender({ ...c2 });
      }, 450);
      return;
    }
    if (cur.id === 'shuffle') {
      if (dd.stage !== 'build') return;
      const picked = [...(dd.picked as Set<string>)];
      if (!picked.length) {
        appRef.current.toast('Выбери слова');
        return;
      }
      const wrong = picked.filter((w) => !dd.targets.includes(w));
      const ok = wrong.length === 0 && picked.length === dd.targets.length;
      if (ok) {
        finishRef.current(true, cur);
        return;
      }
      if (wrong.length === 0) {
        appRef.current.toast('Выбраны не все слова');
        return;
      }
      cur.mistakes++;
      dd.fail = wrong;
      rerender({ ...cur });
      window.setTimeout(() => {
        const c2 = rtRef.current;
        if (!c2 || c2.phase !== 'playing' || !c2.data) return;
        const d2 = c2.data;
        (d2.fail || []).forEach((w: string) => d2.picked.delete(w));
        d2.fail = [];
        rerender({ ...c2 });
      }, 450);
    }
  };

  /* ---------- markup helpers ---------- */
  const renderCards = () => (
    <>
      <div className="mx-auto grid w-full max-w-[520px] grid-cols-4 gap-3 md:gap-4">
        {d.deck.map((c: any, i: number) => {
          const open = c.open || c.matched;
          return (
            <button
              key={i}
              type="button"
              onClick={() => cardsClick(i)}
              aria-label={`Карточка ${i + 1}${c.matched ? ', найдена' : open ? ', открыта' : ', закрыта'}`}
              className={cn(
                'game-card relative flex aspect-square items-center justify-center rounded-[16px] border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]',
                open ? 'game-card--open' : 'game-card--back hover:-translate-y-0.5',
                c.matched && 'game-card--matched',
              )}
            >
              {open ? (
                <RawSvg svg={GAME_SYMS[c.key]} className="h-9 w-9 md:h-11 md:w-11" />
              ) : (
                <RawSvg svg={GAME_CARD_BACK} className="h-7 w-7 text-[#e7b24a]/85 md:h-8 md:w-8" />
              )}
              {c.matched ? (
                <span
                  className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--ok)] text-white shadow"
                  aria-hidden="true"
                >
                  <RawSvg svg={CHECK_SVG} className="h-3.5 w-3.5" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <p className="mt-6 text-center font-mono text-[13px] text-[var(--hc-muted)]">Ходов: {d.moves}</p>
    </>
  );

  const renderSeq = () => {
    if (d.stage === 'show') {
      return (
        <>
          <p className="mb-5 text-center text-[18px] text-[var(--hc-ink-2)] md:text-[20px]">Запомни последовательность слов</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {d.shown.map((w: string, i: number) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="game-chip rounded-[16px] px-5 py-3 font-serif text-[22px] font-semibold text-[var(--hc-ink)] md:text-[24px]"
              >
                {w}
              </motion.span>
            ))}
          </div>
          <p className="mt-6 text-center text-[14px] text-[var(--hc-muted)]">
            Скроется через <b className="font-mono text-[var(--hc-ink)]">{d.showLeft}</b> сек
          </p>
        </>
      );
    }
    const isBack = rt.id === 'back';
    return (
      <>
        <h2 className="text-center font-serif text-[26px] font-semibold tracking-[-.015em] text-[var(--hc-ink)] md:text-[30px]">
          {isBack ? 'Восстанови с конца' : 'Восстанови последовательность'}
        </h2>
        <p className="mt-2 text-center text-[15px] text-[var(--hc-ink-2)]">
          {isBack ? 'Первый слот — последнее слово списка' : 'Выбери слова по порядку'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {d.slots.map((v: string | null, i: number) => (
            <button
              key={i}
              type="button"
              onClick={() => slotClick(i)}
              disabled={!v}
              className={cn(
                'game-slot flex min-h-[56px] min-w-[96px] items-center justify-center gap-1.5 rounded-[14px] border px-4 text-[15px] font-semibold transition-colors',
                v
                  ? 'border-[var(--hc-ink)] bg-[var(--hc-card)] text-[var(--hc-ink)]'
                  : 'border-dashed border-[var(--hc-line-2)] text-[var(--hc-muted)]',
                d.fail?.includes(i) && 'border-[var(--err-text)] text-[var(--err-text)]',
              )}
            >
              <span className="font-mono text-[10.5px] text-[var(--hc-muted)]">{i + 1}</span>
              {v ? <span>{v}</span> : null}
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          {d.pool.map((p: any, i: number) => (
            <button
              key={i}
              type="button"
              onClick={() => tileClick(i)}
              disabled={p.used}
              className={cn(
                'rounded-[14px] border px-4 py-2.5 text-[15px] font-semibold transition-colors',
                p.used
                  ? 'border-[var(--hc-line)] text-[var(--hc-muted)] opacity-40'
                  : 'border-[var(--hc-line-2)] bg-[var(--hc-card)] text-[var(--hc-ink)] hover:border-[var(--hc-ink)]',
              )}
            >
              {p.val}
            </button>
          ))}
        </div>
      </>
    );
  };

  const renderGrid = () => {
    if (d.stage === 'show') {
      return (
        <>
          <p className="mb-5 text-center text-[18px] text-[var(--hc-ink-2)] md:text-[20px]">Запомни последовательность цифр</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {d.digits.map((n: number, i: number) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="game-chip flex h-16 w-16 items-center justify-center rounded-[16px] font-mono text-[26px] font-bold text-[var(--hc-ink)]"
              >
                {n}
              </motion.span>
            ))}
          </div>
          <p className="mt-6 text-center text-[14px] text-[var(--hc-muted)]">
            Скроется через <b className="font-mono text-[var(--hc-ink)]">{d.showLeft}</b> сек
          </p>
        </>
      );
    }
    return (
      <>
        <h2 className="text-center font-serif text-[26px] font-semibold tracking-[-.015em] text-[var(--hc-ink)] md:text-[30px]">
          Восстанови последовательность
        </h2>
        <p className="mt-2 text-center text-[15px] text-[var(--hc-ink-2)]">Выбери символы в порядке цифр</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {d.slots.map((v: string | null, i: number) => (
            <button
              key={i}
              type="button"
              onClick={() => slotClick(i)}
              disabled={!v}
              className={cn(
                'game-slot flex h-16 min-w-[76px] items-center justify-center gap-1.5 rounded-[14px] border px-3 transition-colors',
                v ? 'border-[var(--hc-ink)] bg-[var(--hc-card)] text-[var(--hc-ink)]' : 'border-dashed border-[var(--hc-line-2)]',
                d.fail?.includes(i) && 'border-[var(--err-text)]',
              )}
            >
              <span className="font-mono text-[10.5px] text-[var(--hc-muted)]">{i + 1}</span>
              {v ? <RawSvg svg={GAME_SYMS[v] || ''} className="h-7 w-7 text-[var(--hc-ink)]" /> : null}
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          {d.pool.map((p: any, i: number) => (
            <button
              key={i}
              type="button"
              onClick={() => tileClick(i)}
              disabled={p.used}
              aria-label="Символ"
              className={cn(
                'flex h-14 w-14 items-center justify-center rounded-[14px] border transition-colors',
                p.used
                  ? 'border-[var(--hc-line)] opacity-40'
                  : 'border-[var(--hc-line-2)] bg-[var(--hc-card)] hover:border-[var(--hc-ink)]',
              )}
            >
              <RawSvg svg={GAME_SYMS[p.val] || ''} className="h-7 w-7 text-[var(--hc-ink)]" />
            </button>
          ))}
        </div>
      </>
    );
  };

  const renderMix = () => {
    if (d.stage === 'show') {
      return (
        <>
          <p className="mb-5 text-center text-[18px] text-[var(--hc-ink-2)] md:text-[20px]">Запомни эти слова</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {d.targets.map((w: string, i: number) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="game-chip rounded-[16px] px-5 py-3 font-serif text-[22px] font-semibold text-[var(--hc-ink)] md:text-[24px]"
              >
                {w}
              </motion.span>
            ))}
          </div>
          <p className="mt-6 text-center text-[14px] text-[var(--hc-muted)]">
            Скроется через <b className="font-mono text-[var(--hc-ink)]">{d.showLeft}</b> сек
          </p>
        </>
      );
    }
    return (
      <>
        <h2 className="text-center font-serif text-[26px] font-semibold tracking-[-.015em] text-[var(--hc-ink)] md:text-[30px]">
          Выбери слова из списка
        </h2>
        <p className="mt-2 text-center text-[15px] text-[var(--hc-ink-2)]">Отметь слова, которые запомнил</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {d.pool.map((w: string) => {
            const picked = d.picked.has(w);
            return (
              <button
                key={w}
                type="button"
                onClick={() => mixClick(w)}
                aria-pressed={picked}
                className={cn(
                  'rounded-[14px] border px-5 py-3 text-[16px] font-semibold transition-colors',
                  picked
                    ? 'border-transparent bg-[#1b2440] text-white'
                    : 'border-[var(--hc-line-2)] bg-[var(--hc-card)] text-[var(--hc-ink)] hover:border-[var(--hc-ink)]',
                  d.fail?.includes(w) && 'border-[var(--err-text)] bg-[var(--red-pale)] text-[var(--err-text)]',
                )}
              >
                {w}
              </button>
            );
          })}
        </div>
        <p className="mt-6 text-center font-mono text-[13px] text-[var(--hc-muted)]">
          Выбрано {d.picked.size} из {d.targets.length}
        </p>
      </>
    );
  };

  const renderPlaying = () => {
    if (rt.id === 'cards') return renderCards();
    if (rt.id === 'chain' || rt.id === 'back') return renderSeq();
    if (rt.id === 'grid') return renderGrid();
    if (rt.id === 'shuffle') return renderMix();
    return null;
  };

  const resultTitles: Record<number, string> = {
    3: 'Отлично!',
    2: 'Хорошо!',
    1: 'Есть над чем поработать',
    0: 'Попробуй ещё',
  };

  const startFromHero = () => {
    startGame();
    const el = document.getElementById('game-field');
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smooth = !reduced && document.visibilityState === 'visible';
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  };

  const stats: { lab: string; val: string; low: boolean }[] = [
    { lab: 'Время', val: fmtTime(rt.timeLeft), low },
    { lab: 'Очки', val: String(rt.score), low: false },
    { lab: 'Результат', val: `${rt.resultStars} / 3`, low: false },
    { lab: 'Рекорд', val: String(rec), low: false },
  ];

  return (
    <div className="home-cinema game-page">
      <GameHero
        heroSrc={heroSrc}
        eyebrow={`Тренажёр · ${levelLabel} уровень`}
        lines={meta.lines}
        sub={`${spec.amount} · ${seconds} секунд · три звезды`}
        slogan={meta.slogan}
        record={rec}
        seconds={seconds}
        stars={recStars}
        onStart={startFromHero}
      />

      <div className="container-x relative z-10 pb-2 pt-12 md:pt-16">
        <div className="mx-auto w-full max-w-[1240px]">
          {/* Крошки + переключатель уровня */}
          <nav className="flex flex-wrap items-center justify-between gap-4" aria-label="Навигация по игре">
            <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
              <a
                href="#/games"
                className="inline-flex items-center gap-2 font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
              >
                <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                Тренажёры
              </a>
              <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[var(--hc-ink)]">{game.name}</span>
              <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[.12em] text-[var(--hc-muted)]">
                {levelLabel} уровень
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <LevelSwitch
                gameId={game.id}
                gameName={game.name}
                selected={level}
                onSelect={(l) => setGameLevel(game.id, l)}
                tone="warm"
              />
              <span className="hidden font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)] sm:inline">
                Тренажёр {String(idx + 1).padStart(2, '0')} / {String(GAME_IDS.length).padStart(2, '0')}
              </span>
            </div>
          </nav>

          {/* Шапка тренажёра */}
          <header className="mt-8 grid items-end gap-10 border-b border-[var(--hc-line)] pb-8 md:mt-10 md:pb-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="home-eyebrow !text-[var(--hc-accent)]">Тренажёр · {levelLabel} уровень</p>
              <h1 className="mt-3 text-balance font-serif text-[clamp(34px,4.2vw,56px)] font-semibold leading-[1.02] tracking-[-.03em] text-[var(--hc-ink)]">
                {game.name}
              </h1>
              <p className="mt-5 max-w-[62ch] text-[19px] leading-[1.6] text-[var(--hc-ink-2)] md:mt-6 md:text-[20px]">
                {game.desc}
              </p>
              <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12.5px] text-[var(--hc-ink-2)] md:text-[13px]">
                <RawSvg svg={CLOCK_SVG} className="h-4 w-4 text-[var(--hc-muted)]" />
                <span>{seconds} секунд</span>
                <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                  ·
                </span>
                <span>{spec.amount}</span>
                <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                  ·
                </span>
                <span>три звезды</span>
              </p>
            </div>
            <div className="flex flex-col items-start lg:col-span-4 lg:items-end">
              <div className="font-mono text-[44px] font-bold leading-none tracking-tight text-[var(--hc-ink)] md:text-[52px]">
                <span className="text-[var(--hc-accent)]">{rec}</span>
              </div>
              <div className="mt-3 flex items-center gap-1.5" aria-label={`${recStars} из 3 звёзд`}>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={cn(
                      'raw-svg block h-5 w-5',
                      i < recStars ? 'text-[var(--hc-gold)]' : 'text-[var(--hc-line-2)]',
                    )}
                  >
                    <span dangerouslySetInnerHTML={{ __html: ICONS.star }} />
                  </span>
                ))}
              </div>
              <span className="mt-2.5 font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                Рекорд · {levelLabel} уровень · {game.plays} игр
              </span>
            </div>
          </header>

          {/* Тело: поле + сайдбар */}
          <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 xl:gap-14">
            <main className="min-w-0 lg:col-span-8">
              {/* Статы */}
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
                {stats.map((s) => (
                  <div key={s.lab} className="game-stat rounded-[18px] px-5 py-4 md:px-6 md:py-5">
                    <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                      {s.lab}
                    </div>
                    <div
                      className={cn(
                        'mt-2 font-mono text-[24px] font-bold leading-none tabular-nums text-[var(--hc-ink)] md:text-[28px]',
                        s.low && 'text-[var(--hc-accent)]',
                      )}
                    >
                      {s.val}
                    </div>
                  </div>
                ))}
              </div>

              {/* Игровое поле */}
              <section
                id="game-field"
                aria-label="Игровое поле"
                className="game-field mt-6 scroll-mt-28 rounded-[24px] p-6 md:mt-8 md:p-8 lg:p-10"
              >
                {rt.phase === 'ready' ? (
                  <motion.div
                    key="ready"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                  >
                    <span className="home-eyebrow !text-[var(--hc-accent)]">Правила</span>
                    <h2 className="mt-2.5 font-serif text-[28px] font-semibold tracking-[-.015em] text-[var(--hc-ink)] md:text-[34px]">
                      {game.name}
                    </h2>
                    <ol className="mt-5 max-w-[64ch]">
                      {rules.map((r, i) => (
                        <li
                          key={i}
                          className="flex gap-4 border-b border-[var(--hc-line)] py-3.5 text-[15.5px] leading-relaxed text-[var(--hc-ink-2)] last:border-b-0 md:text-[16px]"
                        >
                          <span className="pt-0.5 font-mono text-[12.5px] font-semibold tabular-nums text-[var(--hc-accent)]">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ol>
                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={startGame}
                        className="home-btn-primary inline-flex h-12 items-center gap-2.5 rounded-full px-7 text-[15px] font-semibold text-white"
                      >
                        Начать игру
                        <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" />
                      </button>
                      <a
                        href="#/games"
                        className="inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
                      >
                        <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                        К тренажёрам
                      </a>
                    </div>
                  </motion.div>
                ) : null}

                {rt.phase === 'playing' ? (
                  <motion.div
                    key="playing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-col items-center"
                  >
                    {renderPlaying()}
                    <div className="mt-8 flex w-full flex-wrap items-center justify-between gap-4 border-t border-[var(--hc-line)] pt-6">
                      <div className="flex flex-wrap items-center gap-6">
                        <a
                          href="#/games"
                          className="inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
                        >
                          <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                          К тренажёрам
                        </a>
                        <button
                          type="button"
                          onClick={startGame}
                          className="text-[14px] font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
                        >
                          Начать заново
                        </button>
                      </div>
                      {rt.id !== 'cards' ? (
                        <button
                          type="button"
                          onClick={gameCheck}
                          className="lesson-finish inline-flex h-12 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-6 text-[14.5px] font-semibold text-white"
                        >
                          Проверить
                          <RawSvg svg={ARROW_SVG} className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </motion.div>
                ) : null}

                {rt.phase === 'result' && rt.result ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="py-3"
                  >
                    <div className="flex items-center gap-2" aria-label={`${rt.result.stars} из 3 звёзд`}>
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          initial={{ scale: 0, rotate: -30, opacity: 0 }}
                          animate={{ scale: 1, rotate: 0, opacity: 1 }}
                          transition={{ delay: 0.1 + i * 0.12, type: 'spring', stiffness: 320, damping: 18 }}
                          className={cn(
                            'raw-svg block h-10 w-10 md:h-12 md:w-12',
                            i < rt.result!.stars ? 'text-[var(--hc-gold)]' : 'text-[var(--hc-line-2)]',
                          )}
                        >
                          <span dangerouslySetInnerHTML={{ __html: ICONS.star }} />
                        </motion.span>
                      ))}
                    </div>
                    <h2 className="mt-4 font-serif text-[32px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[40px]">
                      {resultTitles[rt.result.stars]}
                    </h2>
                    <p className="mt-3 font-mono text-[13px] text-[var(--hc-ink-2)] md:text-[14px]">
                      Очки {rt.result.score} · Время {fmtTime(rt.result.timeUsed)} · Рекорд {rec}
                      {rt.result.isNew ? (
                        <span className="ml-1.5 font-semibold text-[var(--hc-accent)]"> · новый рекорд!</span>
                      ) : null}
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-5">
                      <button
                        type="button"
                        onClick={startGame}
                        className="lesson-finish inline-flex h-12 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-7 text-[15px] font-semibold text-white"
                      >
                        Играть ещё
                        <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" />
                      </button>
                      <a
                        href="#/games"
                        className="inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
                      >
                        <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                        К списку тренажёров
                      </a>
                    </div>
                  </motion.div>
                ) : null}
              </section>
            </main>

            {/* Сайдбар: правила, уровни, иллюстрация */}
            <aside className="min-w-0 lg:col-span-4" aria-label="Правила и уровни">
              <div className="flex flex-col gap-6 md:gap-7 lg:sticky lg:top-24">
                <section className="lesson-aside-card rounded-[22px] p-6 md:p-7">
                  <h3 className="font-serif text-[21px] font-semibold tracking-[-.01em] text-[var(--hc-ink)]">Правила</h3>
                  <ol className="mt-4 flex list-none flex-col">
                    {rules.map((r, i) => (
                      <li
                        key={i}
                        className="flex gap-3 border-b border-[var(--hc-line)] py-3 text-[14.5px] leading-relaxed text-[var(--hc-ink-2)] last:border-b-0"
                      >
                        <span className="pt-0.5 font-mono text-[11.5px] font-semibold tabular-nums text-[var(--hc-accent)]">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="lesson-aside-card rounded-[22px] p-6 md:p-7">
                  <h3 className="font-serif text-[21px] font-semibold tracking-[-.01em] text-[var(--hc-ink)]">Уровни</h3>
                  <ul className="mt-4 flex list-none flex-col gap-1.5">
                    {GAME_LEVELS.map((l) => {
                      const sp = gameLevelSpec(game.id, l.id);
                      const lv = game.lv[l.id];
                      const on = l.id === level;
                      return (
                        <li key={l.id}>
                          <button
                            type="button"
                            onClick={() => setGameLevel(game.id, l.id)}
                            aria-pressed={on}
                            className={cn(
                              'relative flex w-full flex-col gap-0.5 rounded-xl px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]',
                              on
                                ? 'bg-[var(--hc-card-2)] font-semibold text-[var(--hc-ink)]'
                                : 'text-[var(--hc-ink-2)] hover:bg-[var(--hc-card-2)]/60 hover:text-[var(--hc-ink)]',
                            )}
                          >
                            {on ? (
                              <span
                                className="absolute bottom-2 left-0 top-2 w-[3px] rounded-full bg-[var(--hc-accent)]"
                                aria-hidden="true"
                              />
                            ) : null}
                            <span className="flex items-baseline justify-between gap-2 text-[15px]">
                              <span>{l.label}</span>
                              <span className="font-mono text-[12px] text-[var(--hc-muted)]">
                                ★ {lv.stars} · {lv.rec}
                              </span>
                            </span>
                            <span className="font-mono text-[11.5px] text-[var(--hc-muted)]">
                              {sp.amount} · {sp.time} сек
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                <figure className="lesson-aside-card overflow-hidden rounded-[22px]">
                  <img
          decoding="async"
                    src={sideArt}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="block h-[320px] w-full object-cover object-[50%_32%] xl:h-[380px]"
                  />
                  <figcaption className="px-5 py-4 font-mono text-[11px] font-semibold uppercase leading-relaxed tracking-[.16em] text-[var(--hc-muted)]">
                    Каждая партия — шаг к лучшей памяти
                  </figcaption>
                </figure>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <PageFooter />
    </div>
  );
}
