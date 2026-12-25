import { useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_OUT } from '../../lib/motion';
import { cn } from '../../lib/utils';
import {
  CENTER,
  FONT_MONO,
  FONT_SERIF,
  FigFooter,
  FigHead,
  Hud,
  HudCard,
  StarMeter,
  figAnims,
  starWord,
  svgActivate,
  useFigureMotion,
  useTimers,
} from './figkit';
import { FigHowTo, FigLegend, NumberTicker, RewardSeal, Sparks, makeSparks } from './magic';

/**
 * Урок 7 · «Кодовая панель» — десять базовых образов для цифр 0–9 и пять
 * кодов из числа 583 071 9246. Игрок собирает каждый код: нажимает две
 * карточки по порядку (5 → 8 = «крюк и снеговик»). «Горячий код» 46 — ×2.
 */

const TW = 168;
const TH = 170;
const TILES: { d: number; word: string; x: number; y: number }[] = [
  { d: 0, word: 'БУБЛИК', x: 36, y: 30 },
  { d: 1, word: 'СВЕЧА', x: 226, y: 30 },
  { d: 2, word: 'ЛЕБЕДЬ', x: 416, y: 30 },
  { d: 3, word: 'БАБОЧКА', x: 606, y: 30 },
  { d: 4, word: 'СТУЛ', x: 796, y: 30 },
  { d: 5, word: 'КРЮК', x: 36, y: 224 },
  { d: 6, word: 'ЗАМОК', x: 226, y: 224 },
  { d: 7, word: 'КОСА', x: 416, y: 224 },
  { d: 8, word: 'СНЕГОВИК', x: 606, y: 224 },
  { d: 9, word: 'ШАРИК', x: 796, y: 224 },
];

const TASKS = [
  { pair: '58', digits: [5, 8], phrase: 'крюк и снеговик: снеговик держит крюк', hot: false },
  { pair: '30', digits: [3, 0], phrase: 'бабочка в бублике', hot: false },
  { pair: '71', digits: [7, 1], phrase: 'коса и свеча: свеча горит на косе', hot: false },
  { pair: '92', digits: [9, 2], phrase: 'шарик и лебедь: лебедь на шарике', hot: false },
  { pair: '46', digits: [4, 6], phrase: 'стул и замок: замок на стуле', hot: true },
];

const VB = '0 0 1000 424';
const COMPACT_VB = '20 14 960 392';

const wordOf = (d: number) => TILES.find((t) => t.d === d)?.word.toLowerCase() ?? '';

const GLYPHS: Record<number, ReactNode> = {
  0: (
    <>
      <circle cx={0} cy={0} r={15} />
      <circle cx={0} cy={0} r={5.5} />
    </>
  ),
  1: (
    <>
      <rect x={-5} y={-2} width={10} height={22} rx={2} />
      <path d="M0 -4 C5 -9 5 -15 0 -20 C-5 -15 -5 -9 0 -4 Z" />
    </>
  ),
  2: (
    <>
      <path d="M-16 12 C-10 2 -2 -2 6 -2 C12 -2 12 4 6 8 C2 10 -4 12 -9 16" />
      <path d="M6 -2 C8 -10 12 -14 17 -14 C21 -14 23 -10 20 -8" />
    </>
  ),
  3: (
    <>
      <path d="M0 0 C-8 -14 -20 -18 -18 -6 C-17 2 -8 4 0 0 Z" />
      <path d="M0 0 C8 -14 20 -18 18 -6 C17 2 8 4 0 0 Z" />
      <path d="M0 2 C-6 8 -12 12 -8 16 C-4 18 -1 10 0 2 Z" />
      <path d="M0 2 C6 8 12 12 8 16 C4 18 1 10 0 2 Z" />
      <path d="M0 -4 V13 M0 -4 C-3 -10 -6 -12 -8 -12 M0 -4 C3 -10 6 -12 8 -12" />
    </>
  ),
  4: <path d="M-12 -16 V4 M-12 -16 H8 V-4 M-12 4 H12 M-8 4 V15 M10 4 V15" />,
  5: (
    <>
      <path d="M-8 -16 V2 A9 9 0 0 0 10 2 V-4" />
      <circle cx={-8} cy={-16} r={2.4} />
    </>
  ),
  6: (
    <>
      <rect x={-12} y={-2} width={24} height={18} rx={4} />
      <path d="M-7 -2 V-8 A7 7 0 0 1 7 -8 V-2" />
      <circle cx={0} cy={6} r={2.4} />
      <path d="M0 8 V12" />
    </>
  ),
  7: (
    <>
      <path d="M-7 -18 L5 -11 L-7 -4 L5 3 L-7 10 L3 16" />
      <path d="M3 16 L-4 21 M3 16 L9 20" />
    </>
  ),
  8: (
    <>
      <circle cx={0} cy={5} r={12} />
      <circle cx={0} cy={-10} r={8} />
      <path d="M-8 -17 H8 M-6 -17 V-21 H6 V-17" />
    </>
  ),
  9: (
    <>
      <circle cx={0} cy={-5} r={12} />
      <path d="M0 7 C-3 12 4 16 1 22" />
    </>
  ),
};

export function DigitCodes({
  className,
  compact = false,
  caption,
}: {
  className?: string;
  compact?: boolean;
  caption?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { playing } = useFigureMotion(ref);
  const A = figAnims(playing);
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `cd-title-${rawId}`;
  const descId = `cd-desc-${rawId}`;
  const { later, clear } = useTimers();

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [fusion, setFusion] = useState<{ id: number; pair: string; digits: number[]; phrase: string; hot: boolean } | null>(null);
  const [doneDigits, setDoneDigits] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [xp, setXp] = useState(0);
  const [shake, setShake] = useState<number[]>([]);
  const [pop, setPop] = useState<number[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const tap = (d: number) => {
    if (idx >= TASKS.length || doneDigits.includes(d)) return;
    if (picked.includes(d)) {
      setPicked(picked.filter((x) => x !== d));
      return;
    }
    const nextPicked = [...picked, d];
    if (nextPicked.length < 2) {
      setPicked(nextPicked);
      return;
    }
    const task = TASKS[idx];
    const ok = nextPicked[0] === task.digits[0] && nextPicked[1] === task.digits[1];
    if (ok) {
      const gain = task.hot ? 40 : 20;
      setDoneDigits([...doneDigits, ...nextPicked]);
      setXp(xp + gain);
      setPicked([]);
      setPop(nextPicked);
      later('pop', 460, () => setPop([]));
      // «Плавильня кода»: две плитки слетаются в круг и складываются в сцену-код
      setFusion({ id: Date.now(), pair: task.pair, digits: task.digits, phrase: task.phrase, hot: !!task.hot });
      later('fusion', 2000, () => setFusion(null));
      const nextIdx = idx + 1;
      setIdx(nextIdx);
      if (nextIdx < TASKS.length) {
        setNotice(`${task.pair} — ${task.phrase}. +${gain} XP.`);
        later('notice', 2300, () => setNotice(null));
      }
    } else {
      setMisses(misses + 1);
      setShake(nextPicked);
      later('shake', 430, () => setShake([]));
      setPicked([]);
      setNotice(
        `Мимо. ${task.pair} — это ${task.digits[0]} (${wordOf(task.digits[0])}) и ${task.digits[1]} (${wordOf(task.digits[1])}), по порядку.`,
      );
      later('notice', 2400, () => setNotice(null));
    }
  };

  const reset = () => {
    clear('pop');
    clear('fusion');
    clear('notice');
    clear('shake');
    setIdx(0);
    setPicked([]);
    setFusion(null);
    setDoneDigits([]);
    setMisses(0);
    setXp(0);
    setShake([]);
    setPop([]);
    setNotice(null);
  };

  /* ---------- Компактная версия ---------- */
  if (compact) {
    return (
      <div ref={ref} className={cn(!className && 'w-full', className)}>
        <svg
          viewBox={COMPACT_VB}
          className="block h-auto w-full"
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
          focusable="false"
        >
          <title id={titleId}>Числовые коды: десять образов для цифр 0–9</title>
          <desc id={descId}>Десять карточек с цифрами и красная метка горячего кода.</desc>
          {TILES.map((t, i) => (
            <motion.rect
              key={t.d}
              x={t.x}
              y={t.y}
              width={TW}
              height={TH}
              rx={18}
              fill="var(--paper)"
              stroke="var(--ink)"
              strokeWidth={2.2}
              style={CENTER}
              {...A.pop(0.05 + i * 0.05)}
            />
          ))}
          <motion.circle cx={880} cy={115} r={16} fill="var(--red)" style={CENTER} {...A.pop(0.62)} />
        </svg>
      </div>
    );
  }

  /* ---------- Полная версия ---------- */
  const finished = idx >= TASKS.length;
  const task = TASKS[Math.min(idx, TASKS.length - 1)];
  const stars = finished ? (misses === 0 ? 3 : misses <= 2 ? 2 : 1) : 0;
  const hint = finished
    ? `Все пять кодов собраны: 58 · 30 · 71 · 92 · 46 → 583 071 9246. +${xp} XP, ${stars} ${starWord(stars)}. Набор постоянный — так число запоминается с первого раза.`
    : picked.length === 0
      ? `Код ${idx + 1} из 5: собери ${task.pair}. Нажми карточку первой цифры, затем второй.`
      : `Первая цифра — ${picked[0]} (${wordOf(picked[0])}). Теперь вторая цифра кода ${task.pair}.`;
  const showReset = idx > 0 || picked.length > 0 || misses > 0;
  const DUST = makeSparks(41, 20, 16, 10, 968, 400);

  return (
    <div ref={ref} className={cn('digit-codes', className)}>
      <FigHead
        eyebrow="Живая схема · урок 07"
        title="Кодовая панель"
        subtitle="У каждой цифры — постоянный образ. Собери пять кодов из числа 583 071 9246: нажимай карточки двух цифр по порядку, и каждая пара превратится в картинку."
      />
      <FigHowTo>
        В задании показан код из двух цифр. Нажми карточку первой цифры, затем второй — плитки сложатся в сцену-код и запечатаются. Код 46
        горячий: он даёт ×2 опыта.
      </FigHowTo>

      <Hud>
        <HudCard label="Коды">
          {Math.min(idx, TASKS.length)} / {TASKS.length}
        </HudCard>
        <HudCard label="Опыт">
          +<NumberTicker value={xp} /> XP
        </HudCard>
        <HudCard label="Ошибки" valueClass={misses > 0 ? 'text-[var(--red)]' : undefined}>
          {misses}
        </HudCard>
        <div className="rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-2.5">
          <span className="home-eyebrow block !text-[9.5px]">Звёзды</span>
          <span className="mt-1.5 block">
            <StarMeter value={stars} show={finished} />
          </span>
        </div>
      </Hud>

      <FigLegend
        items={[
          {
            symbol: (
              <svg viewBox="0 0 18 18" className="h-[16px] w-[16px]" aria-hidden="true">
                <rect x={2.5} y={2.5} width={13} height={13} rx={3} fill="none" stroke="currentColor" strokeWidth={1.5} />
                <circle cx={9} cy={9} r={2.4} fill="currentColor" />
              </svg>
            ),
            label: 'плитка — цифра и её образ',
          },
          {
            symbol: (
              <svg viewBox="0 0 18 18" className="h-[16px] w-[16px]" aria-hidden="true">
                <rect x={2.5} y={2.5} width={13} height={13} rx={3} fill="var(--ink)" />
                <path d="M5.5 9 l2.4 2.6 l4.6 -5.2" fill="none" stroke="var(--paper)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
            label: 'заливка — код собран',
          },
          {
            symbol: (
              <svg viewBox="0 0 16 18" className="h-[16px] w-[14px]" aria-hidden="true">
                <path d="M8 1 C10 5 13 7 13 11 C13 14.5 10.8 17 8 17 C5.2 17 3 14.5 3 11 C3 8.6 4.4 6.8 5.4 5.4 C5.8 7 6.6 7.8 7.2 6.6 C7.6 5.2 7.6 3.2 8 1 Z" fill="var(--red)" />
              </svg>
            ),
            label: 'горячий код 46 — ×2',
          },
        ]}
      />

      {/* Задание */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-3 md:mt-5">
        <span className="home-eyebrow !text-[10px]">{finished ? 'Все коды собраны' : `Собери код ${idx + 1} из 5`}</span>
        {!finished ? (
          <span className="flex items-center gap-2.5">
            <span className="font-mono text-[28px] font-bold leading-none tracking-[0.04em] text-[var(--hc-ink)]">
              {task.pair}
            </span>
            {task.hot ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--red)] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.12em] text-[var(--red)]">
                ГОРЯЧИЙ КОД · ×2
              </span>
            ) : null}
          </span>
        ) : (
          <span className="font-mono text-[20px] font-bold leading-none tracking-[0.04em] text-[var(--hc-ink)]">
            583 071 9246
          </span>
        )}
        <span className="ml-auto flex flex-wrap items-center gap-1.5">
          {TASKS.map((t, i) => (
            <span
              key={t.pair}
              className={cn(
                'rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold',
                i < idx
                  ? 'border-[var(--hc-ink)] bg-[var(--hc-ink)] text-[var(--hc-card)]'
                  : i === idx && !finished
                    ? 'border-[var(--hc-accent)] text-[var(--hc-accent)]'
                    : 'border-[var(--hc-line-2)] text-[var(--hc-muted)]',
              )}
            >
              {t.pair}
              {t.hot ? ' ×2' : ''}
            </span>
          ))}
        </span>
      </div>

      <div className="-mx-1 mt-4 overflow-x-auto overscroll-x-contain px-1 pb-2 md:mx-0 md:mt-5 md:overflow-visible md:px-0 md:pb-0">
        <svg
          viewBox={VB}
          className="block h-auto w-full min-w-[680px] select-none md:min-w-0"
          role="group"
          aria-label="Десять карточек цифр с образами"
        >
          <title>Кодовая панель: цифры и образы</title>
          <Sparks items={DUST} />
          {TILES.map((t, i) => {
            const cx = t.x + TW / 2;
            const done = doneDigits.includes(t.d);
            const pickIndex = picked.indexOf(t.d);
            const isPicked = pickIndex >= 0;
            return (
              <motion.g
                key={t.d}
                className={cn(
                  'cd-tile',
                  done && 'is-done',
                  isPicked && 'is-picked',
                  pop.includes(t.d) && 'is-pop',
                  shake.includes(t.d) && 'is-shake',
                )}
                role="button"
                tabIndex={0}
                aria-label={`Цифра ${t.d} — ${t.word.toLowerCase()}${done ? '. Код собран' : ''}`}
                aria-pressed={isPicked}
                onClick={() => tap(t.d)}
                onKeyDown={svgActivate(() => tap(t.d))}
                style={CENTER}
                {...A.pop(0.05 + i * 0.05)}
              >
                <circle
                  className="cd-focus"
                  cx={cx}
                  cy={t.y + TH / 2}
                  r={98}
                  fill="none"
                  stroke="var(--hc-accent)"
                  strokeWidth={2.6}
                />
                <rect className="cd-box" x={t.x} y={t.y} width={TW} height={TH} rx={18} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.8} />
                <g
                  className="cd-icon"
                  transform={`translate(${cx} ${t.y + 54})`}
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {GLYPHS[t.d]}
                </g>
                <text
                  className="cd-digit"
                  x={cx}
                  y={t.y + 122}
                  textAnchor="middle"
                  fill="var(--ink)"
                  style={{ fontFamily: FONT_MONO }}
                  fontSize={36}
                  fontWeight={700}
                >
                  {t.d}
                </text>
                <text
                  className="cd-word"
                  x={cx}
                  y={t.y + 150}
                  textAnchor="middle"
                  fill="var(--red)"
                  style={{ fontFamily: FONT_MONO }}
                  fontSize={12}
                  fontWeight={700}
                  letterSpacing="0.08em"
                >
                  {t.word}
                </text>
                {isPicked ? (
                  <g>
                    <circle cx={t.x + TW - 26} cy={t.y + 26} r={15} fill="var(--hc-accent)" />
                    <text
                      x={t.x + TW - 26}
                      y={t.y + 31.5}
                      textAnchor="middle"
                      fill="#fff"
                      style={{ fontFamily: FONT_MONO }}
                      fontSize={15}
                      fontWeight={700}
                    >
                      {pickIndex + 1}
                    </text>
                  </g>
                ) : null}
              </motion.g>
            );
          })}

          {/* «Плавильня кода»: две плитки слетаются в круг и превращаются в сцену-код */}
          <AnimatePresence>
            {fusion ? (
              <motion.g
                key={fusion.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
              >
                <rect x={26} y={22} width={948} height={384} rx={22} fill="var(--paper)" opacity={0.9} />
                <circle cx={500} cy={212} r={168} fill="var(--hc-gold)" opacity={0.12} />
                <circle cx={500} cy={212} r={146} fill="none" stroke="var(--ink)" strokeOpacity={0.2} strokeWidth={1.4} strokeDasharray="2 8" />

                {fusion.digits.map((dNow, k) => {
                  const tile = TILES[dNow];
                  const sx = tile.x + TW / 2;
                  const sy = tile.y + TH / 2;
                  return (
                    <motion.g
                      key={dNow}
                      initial={{ x: 0, y: 0, opacity: 0.95 }}
                      animate={{ x: 500 - sx, y: 212 - sy, opacity: 0 }}
                      transition={{ duration: 0.55, ease: EASE_OUT, delay: 0.04 + k * 0.06 }}
                    >
                      <circle cx={sx} cy={sy} r={36} fill="var(--hc-gold)" opacity={0.35} />
                      <circle cx={sx} cy={sy} r={27} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.2} />
                      <text
                        x={sx}
                        y={sy + 8.5}
                        textAnchor="middle"
                        fill="var(--ink)"
                        style={{ fontFamily: FONT_MONO }}
                        fontSize={25}
                        fontWeight={700}
                      >
                        {dNow}
                      </text>
                    </motion.g>
                  );
                })}

                <motion.g
                  style={CENTER}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.24, duration: 0.38, ease: EASE_OUT }}
                >
                  <motion.circle
                    cx={500}
                    cy={212}
                    r={112}
                    fill="none"
                    stroke="var(--red)"
                    strokeWidth={3}
                    style={CENTER}
                    initial={{ opacity: 0.8, scale: 1 }}
                    animate={{ opacity: 0, scale: 1.5 }}
                    transition={{ delay: 0.26, duration: 0.6, ease: EASE_OUT }}
                  />
                  <circle cx={500} cy={212} r={112} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.6} />
                  <circle cx={500} cy={212} r={98} fill="none" stroke="var(--ink)" strokeOpacity={0.22} strokeWidth={1.2} strokeDasharray="1.5 6" />
                  <text
                    x={500}
                    y={74}
                    textAnchor="middle"
                    fill={fusion.hot ? 'var(--red)' : 'var(--muted)'}
                    style={{ fontFamily: FONT_MONO }}
                    fontSize={11.5}
                    fontWeight={700}
                    letterSpacing="0.16em"
                  >
                    {fusion.hot ? 'ГОРЯЧИЙ КОД · ×2 XP' : 'КОД СОБРАН'}
                  </text>
                  <text
                    x={500}
                    y={202}
                    textAnchor="middle"
                    fill="var(--ink)"
                    style={{ fontFamily: FONT_MONO }}
                    fontSize={50}
                    fontWeight={700}
                    letterSpacing="0.04em"
                  >
                    {fusion.pair}
                  </text>
                  <text
                    x={500}
                    y={230}
                    textAnchor="middle"
                    fill="var(--red)"
                    style={{ fontFamily: FONT_MONO }}
                    fontSize={12}
                    fontWeight={700}
                    letterSpacing="0.08em"
                  >
                    {wordOf(fusion.digits[0]).toUpperCase()} + {wordOf(fusion.digits[1]).toUpperCase()}
                  </text>
                  <text
                    x={500}
                    y={282}
                    textAnchor="middle"
                    fill="var(--ink-2)"
                    style={{ fontFamily: FONT_MONO }}
                    fontSize={10.5}
                    fontWeight={700}
                    letterSpacing="0.14em"
                  >
                    СЦЕНА КОДА
                  </text>
                  <text
                    x={500}
                    y={356}
                    textAnchor="middle"
                    fill="var(--ink)"
                    style={{ fontFamily: FONT_SERIF }}
                    fontSize={17}
                    fontWeight={500}
                  >
                    {fusion.phrase}
                  </text>
                </motion.g>
              </motion.g>
            ) : null}
          </AnimatePresence>
        </svg>
      </div>

      <RewardSeal
        show={finished}
        title="Мастер кодов"
        sub="Пять кодов собраны в число 583 071 9246: 58 · 30 · 71 · 92 · 46. Набор образов постоянный."
        xp={xp}
        stars={stars}
      />
      <FigFooter text={notice ?? hint} showReset={showReset} onReset={reset} caption={caption} />
    </div>
  );
}

export default DigitCodes;
