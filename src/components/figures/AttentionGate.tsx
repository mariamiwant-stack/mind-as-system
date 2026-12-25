import { useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import {
  CENTER,
  FONT_MONO,
  FONT_SANS,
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
 * Урок 2 · «Врата Внимания» — живая схема узкого горлышка.
 * Три раунда-сообщения: прочитай входящее, выбери канал, где оно пришло,
 * и удержи фокус 3 секунды — лента внимания проходит сквозь горлышко в кристалл
 * «Память». Переключение канала сбрасывает удержание. Третий раунд — горячий ×2.
 */

const CHANNELS = [
  { id: 'chat', name: 'Чат', y: 120 },
  { id: 'mail', name: 'Почта', y: 232 },
  { id: 'call', name: 'Звонки', y: 344 },
];

const ROUNDS = [
  { from: 'почте', ok: 1, xp: 30, msg: 'Письмо от коллеги: «Созвон перенесли на 15:00». Что удержать?' },
  { from: 'чате', ok: 0, xp: 30, msg: 'Сообщение в чате: «Пришли, пожалуйста, файл со сметой». Что удержать?' },
  { from: 'звонке', ok: 2, xp: 60, msg: 'Звонок от партнёра: «Подтвердите встречу в среду». Что удержать?', hot: true },
];

const VB = '0 0 1000 410';
const COMPACT_VB = '8 40 884 350';

const ORB_X = 812;
const ORB_Y = 232;
const ORB_R = 42;
const RING_R = 60;
const CIRC = +(2 * Math.PI * RING_R).toFixed(1);
const HOLD_SECONDS = 3;

const FUNNEL_TOP = 'M330 52 C430 84 520 168 564 210 L600 216 C642 188 700 196 752 224';
const FUNNEL_BOTTOM = 'M330 410 C430 378 520 294 564 252 L600 246 C642 274 700 266 752 240';

const SPARKS = makeSparks(23, 22, 24, 14, 952, 382);

function gatePath(y: number) {
  const mid = ORB_Y - y;
  return `M152 ${y} C320 ${y} 450 ${y + mid * 0.35} 568 ${ORB_Y} L${ORB_X - ORB_R - 10} ${ORB_Y}`;
}

const SYM_LENTA = (
  <svg viewBox="0 0 22 12" className="h-[12px] w-[22px]" aria-hidden="true">
    <path d="M1 6 C6 1 10 11 15 6 S20 4 21 6" fill="none" stroke="var(--red)" strokeWidth={2} strokeLinecap="round" />
  </svg>
);
const SYM_SPLASH = (
  <svg viewBox="0 0 16 16" className="h-[14px] w-[14px]" aria-hidden="true">
    <circle cx={4} cy={11} r={1.6} fill="currentColor" />
    <circle cx={9} cy={6} r={1.2} fill="currentColor" />
    <circle cx={12} cy={12} r={1.4} fill="currentColor" />
    <circle cx={6} cy={4} r={1} fill="currentColor" />
  </svg>
);
const SYM_RING = (
  <svg viewBox="0 0 18 18" className="h-[18px] w-[18px]" aria-hidden="true">
    <circle cx={9} cy={9} r={7} fill="none" stroke="currentColor" strokeWidth={1.6} strokeDasharray="3 3" />
    <circle cx={9} cy={9} r={2.4} fill="var(--red)" />
  </svg>
);

export function AttentionGate({
  className,
  compact = false,
  caption,
}: {
  className?: string;
  compact?: boolean;
  caption?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { playing, liveInView, reduced } = useFigureMotion(ref);
  const A = figAnims(playing);
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `ag2-title-${rawId}`;
  const descId = `ag2-desc-${rawId}`;
  const { later, clear } = useTimers();

  const [round, setRound] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [switches, setSwitches] = useState(0);
  const [misses, setMisses] = useState(0);
  const [doneRounds, setDoneRounds] = useState<number[]>([]);
  const [xp, setXp] = useState(0);
  const [shakeCh, setShakeCh] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sealed, setSealed] = useState(false);
  const liveRef = useRef({ round, active, sealed });
  liveRef.current = { round, active, sealed };

  const doneNow = doneRounds.length;

  const pick = (ch: number) => {
    if (sealed || doneRounds.includes(round)) return;
    const r = ROUNDS[round];
    if (active === ch) return;
    if (active !== null) {
      // переключение во время удержания — сбрасывает фокус
      clear('seal');
      setSwitches((s) => s + 1);
      setActive(null);
      setNotice('Внимание переключилось — кодирование сорвалось. Выбери канал заново и удержи 3 секунды.');
      later('notice', 2200, () => setNotice(null));
      return;
    }
    if (ch !== r.ok) {
      setMisses((m) => m + 1);
      setShakeCh(ch);
      later('shake', 430, () => setShakeCh(null));
      setNotice('Это шум: в этом канале главного сообщения нет. Перечитай входящее и выбери другой канал.');
      later('notice', 2300, () => setNotice(null));
      return;
    }
    // верный канал — стартует удержание
    setActive(ch);
    setAttempt((a) => a + 1);
    setNotice(null);
    const targetRound = round;
    later('seal', reduced ? 1200 : HOLD_SECONDS * 1000, () => {
      if (liveRef.current.active !== ch || liveRef.current.round !== targetRound || liveRef.current.sealed) return;
      const gain = ROUNDS[targetRound].xp;
      setDoneRounds((d) => (d.includes(targetRound) ? d : [...d, targetRound]));
      setXp((v) => v + gain);
      setActive(null);
      if (targetRound === ROUNDS.length - 1) {
        setNotice(`Сообщение закодировано: +${gain} XP. Все три раунда пройдены!`);
        later('next', 900, () => setSealed(true));
      } else {
        setNotice(`Сообщение закодировано: +${gain} XP.`);
        later('next', 900, () => {
          setRound((n) => n + 1);
          setNotice(null);
        });
      }
    });
  };

  const reset = () => {
    clear('seal');
    clear('next');
    clear('notice');
    clear('shake');
    setRound(0);
    setActive(null);
    setAttempt(0);
    setSwitches(0);
    setMisses(0);
    setDoneRounds([]);
    setXp(0);
    setShakeCh(null);
    setNotice(null);
    setSealed(false);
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
          <title id={titleId}>Врата внимания</title>
          <desc id={descId}>Три потока сообщений сходятся в узком горлышке внимания и доходят до кристалла памяти.</desc>
          <motion.path d="M330 52 V410" fill="none" stroke="var(--ink)" strokeOpacity={0.4} strokeWidth={2.4} {...A.draw(0.05, 0.4)} />
          <motion.path d={FUNNEL_TOP} fill="none" stroke="var(--ink)" strokeWidth={2.6} strokeLinecap="round" {...A.draw(0.14, 0.55)} />
          <motion.path d={FUNNEL_BOTTOM} fill="none" stroke="var(--ink)" strokeWidth={2.6} strokeLinecap="round" {...A.draw(0.2, 0.55)} />
          {CHANNELS.map((c, i) => (
            <motion.g key={c.id} {...A.pop(0.1 + i * 0.12)} style={CENTER}>
              <circle cx={72} cy={c.y} r={16} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.2} />
              <circle cx={72} cy={c.y} r={5} fill="var(--red)" opacity={0.7} />
              <path d={`M90 ${c.y} C200 ${c.y} 260 ${c.y} 324 ${c.y}`} stroke="var(--ink)" strokeOpacity={0.32} strokeWidth={2.4} strokeDasharray="2 9" strokeLinecap="round" fill="none" />
            </motion.g>
          ))}
          <motion.circle cx={ORB_X} cy={ORB_Y} r={ORB_R} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.6} {...A.pop(0.6)} style={CENTER} />
          <motion.circle cx={ORB_X} cy={ORB_Y} r={ORB_R - 14} fill="var(--red-pale)" {...A.pop(0.66)} style={CENTER} />
          <motion.circle cx={ORB_X} cy={ORB_Y} r={11} fill="var(--red)" {...A.pop(0.72)} style={CENTER} className={cn(!reduced && 'ff-pulse')} />
        </svg>
      </div>
    );
  }

  /* ---------- Полная версия ---------- */
  const r = ROUNDS[Math.min(round, ROUNDS.length - 1)];
  const stars = sealed ? (misses === 0 && switches === 0 ? 3 : misses + switches <= 2 ? 2 : 1) : 0;
  const hint = notice
    ? notice
    : sealed
      ? `Все три сообщения закодированы: ${xp} XP и ${stars} ${starWord(stars)}. Один канал — и смысл доходит до памяти.`
      : active !== null
        ? `Канал выбран верно. Держи внимание ${HOLD_SECONDS} секунды — кольцо заполняется…`
        : `Раунд ${round + 1} из ${ROUNDS.length}: прочитай входящее и нажми канал, где пришло главное сообщение.`;
  const showReset = round > 0 || misses > 0 || switches > 0 || active !== null || sealed;
  const animOn = playing && liveInView && !sealed && active === null;

  return (
    <div ref={ref} className={cn('attention-gate', className)}>
      <FigHead
        eyebrow="Живая схема · урок 02"
        title="Врата Внимания"
        subtitle="Три потока сообщений бьются о створки ворот, но сквозь узкое горлышко проходит только тот канал, который ты удержишь. Три раунда — и печать фокуса твоя."
      />
      <FigHowTo>
        Прочитай входящее сообщение, нажми канал, откуда оно пришло, и удержи фокус {HOLD_SECONDS} секунды — кольцо вокруг кристалла
        заполнится. Переключение канала сбрасывает удержание. Третий раунд горячий — ×2.
      </FigHowTo>

      <Hud>
        <HudCard label="Раунд">
          {Math.min(doneNow + (sealed ? 0 : 0), ROUNDS.length)} / {ROUNDS.length}
        </HudCard>
        <HudCard label="Опыт">
          +<NumberTicker value={xp} /> XP
        </HudCard>
        <HudCard label="Переключений" valueClass={switches > 0 ? 'text-[var(--red)]' : undefined}>
          {switches}
        </HudCard>
        <HudCard label="Ошибки" valueClass={misses > 0 ? 'text-[var(--red)]' : undefined}>
          {misses}
        </HudCard>
        <div className="rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-2.5">
          <span className="home-eyebrow block !text-[9.5px]">Звёзды</span>
          <span className="mt-1.5 block">
            <StarMeter value={stars} show={sealed} />
          </span>
        </div>
      </Hud>

      <FigLegend
        items={[
          { symbol: SYM_LENTA, label: 'лента — выбранный канал' },
          { symbol: SYM_SPLASH, label: 'брызги — шум отсечён' },
          { symbol: SYM_RING, label: 'кольцо — удержание 3 с' },
          { symbol: <span className="inline-block h-[10px] w-[10px] rounded-full bg-[var(--red)]" />, label: 'кристалл — память' },
        ]}
      />

      {/* Входящее сообщение */}
      <div className="mt-4 flex flex-wrap items-start gap-x-5 gap-y-2 rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-3 md:mt-5 md:px-5">
        <div className="min-w-[170px]">
          <span className="home-eyebrow !text-[10px]">{sealed ? 'Готово' : `Раунд ${round + 1} из ${ROUNDS.length}`}</span>
          {!sealed && r.hot ? (
            <span className="ml-2 inline-flex items-center gap-1 rounded-full border border-[var(--red)] px-2 py-0.5 font-mono text-[9.5px] font-bold tracking-[0.12em] text-[var(--red)]">
              ГОРЯЧЕЕ · ×2
            </span>
          ) : null}
        </div>
        <p className="min-w-0 max-w-[64ch] font-serif text-[17px] font-medium leading-snug text-[var(--hc-ink)] md:text-[18.5px]">
          {sealed ? 'Три сообщения в памяти — внимание собрано в одну точку.' : r.msg}
        </p>
        <span className="ml-auto flex items-center gap-1.5 pt-1">
          {ROUNDS.map((rd, i) => (
            <span
              key={i}
              className={cn(
                'h-2 w-2 rounded-full transition-colors duration-300',
                doneRounds.includes(i) ? 'bg-[var(--red)]' : i === round && !sealed ? 'bg-[var(--hc-ink)]' : 'bg-[var(--hc-line-2)]',
              )}
              aria-hidden="true"
            />
          ))}
        </span>
      </div>

      <div className="-mx-1 mt-4 overflow-x-auto overscroll-x-contain px-1 pb-2 md:mx-0 md:mt-5 md:overflow-visible md:px-0 md:pb-0">
        <svg
          viewBox={VB}
          className="block h-auto w-full min-w-[680px] select-none md:min-w-0"
          role="group"
          aria-label="Врата Внимания: три потока, воронка с горлышком и кристалл памяти"
        >
          <title>Врата Внимания</title>
          <Sparks items={SPARKS} />
          <circle cx={490} cy={230} r={184} fill="none" stroke="var(--ink)" strokeOpacity={0.07} strokeWidth={1.2} strokeDasharray="2 9" />

          {/* потоковые точки */}
          {active === null && !sealed
            ? CHANNELS.map((c, ci) =>
                [0, 1, 2].map((d) => (
                  <circle
                    key={`${c.id}-${d}`}
                    className={cn('ag-dot', animOn && 'is-live')}
                    cx={172}
                    cy={c.y - 9 + d * 9}
                    r={3}
                    fill="var(--muted)"
                    style={{ animationDelay: `${ci * 0.35 + d * 0.22}s` }}
                  />
                )),
              )
            : null}

          {/* стена и воронка */}
          <motion.path d="M330 52 V410" fill="none" stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" {...A.draw(0.05, 0.4)} />
          <motion.path d={FUNNEL_TOP} fill="none" stroke="var(--ink)" strokeWidth={2.6} strokeLinecap="round" {...A.draw(0.12, 0.6)} />
          <motion.path d={FUNNEL_BOTTOM} fill="none" stroke="var(--ink)" strokeWidth={2.6} strokeLinecap="round" {...A.draw(0.18, 0.6)} />
          <motion.text
            x={482}
            y={30}
            textAnchor="middle"
            fill="var(--muted)"
            style={{ fontFamily: FONT_MONO }}
            fontSize={11.5}
            fontWeight={700}
            letterSpacing="0.14em"
            {...A.fade(0.4)}
          >
            ГОРЛЫШКО ВНИМАНИЯ
          </motion.text>

          {/* лента выбранного канала */}
          {active !== null ? (
            <g key={`sig-${active}-${attempt}`} aria-hidden="true" style={{ pointerEvents: 'none' }}>
              <circle r={12} fill="var(--red)" opacity={0.18}>
                <animateMotion dur="1.35s" fill="freeze" path={gatePath(CHANNELS[active].y)} />
              </circle>
              <circle r={6} fill="var(--red)">
                <animateMotion dur="1.35s" fill="freeze" path={gatePath(CHANNELS[active].y)} />
              </circle>
            </g>
          ) : null}

          {/* каналы */}
          {CHANNELS.map((c, i) => {
            const isOn = active === i;
            const isDim = active !== null && !isOn;
            const isDone = sealed;
            return (
              <motion.g
                key={c.id}
                className={cn('ag-ch', isOn && 'is-on', isDim && 'is-dim', shakeCh === i && 'is-shake')}
                role="button"
                tabIndex={0}
                aria-label={`Канал «${c.name}»${isOn ? ' — в фокусе' : ''}`}
                aria-pressed={isOn}
                aria-disabled={sealed}
                onClick={() => pick(i)}
                onKeyDown={svgActivate(() => pick(i))}
                style={CENTER}
                {...A.pop(0.12 + i * 0.12)}
              >
                <rect className="ag-pill" x={20} y={c.y - 23} width={132} height={46} rx={23} />
                <circle className="ag-dot-mark" cx={44} cy={c.y} r={4.5} />
                <text
                  className="ag-label"
                  x={58}
                  y={c.y + 4.8}
                  textAnchor="start"
                  style={{ fontFamily: FONT_MONO }}
                  fontSize={13.5}
                  fontWeight={700}
                  letterSpacing="0.08em"
                >
                  {c.name.toUpperCase()}
                </text>
                <path
                  d={`M158 ${c.y} C240 ${c.y} 290 ${c.y} 324 ${c.y}`}
                  fill="none"
                  stroke={isOn ? 'var(--red)' : 'var(--muted)'}
                  strokeOpacity={isOn ? 0.85 : 0.35}
                  strokeWidth={2.4}
                  strokeDasharray={isOn ? undefined : '2 8'}
                  strokeLinecap="round"
                />
                {isDone && i === 2 ? <circle cx={138} cy={c.y - 18} r={3.2} fill="var(--red)" /> : null}
              </motion.g>
            );
          })}

          {/* кристалл памяти */}
          <g>
            <circle
              className={cn('ag-ring', sealed && 'is-on')}
              cx={ORB_X}
              cy={ORB_Y}
              r={RING_R}
              fill="none"
              stroke={sealed ? 'var(--red)' : 'var(--line-2)'}
              strokeWidth={sealed ? 3 : 2.4}
              strokeDasharray={sealed ? undefined : '2 6'}
              opacity={sealed ? 0.9 : 0.6}
            />
            {active !== null && !sealed ? (
              <circle
                key={`hold-${round}-${attempt}`}
                className={reduced ? undefined : 'ag-hold'}
                cx={ORB_X}
                cy={ORB_Y}
                r={RING_R}
                fill="none"
                stroke="var(--red)"
                strokeWidth={4.4}
                strokeLinecap="round"
                transform={`rotate(-90 ${ORB_X} ${ORB_Y})`}
                style={{ strokeDasharray: CIRC, strokeDashoffset: reduced ? 0 : CIRC }}
              />
            ) : null}
            <motion.g {...A.pop(0.75)} style={CENTER}>
              <circle cx={ORB_X} cy={ORB_Y} r={ORB_R + 6} fill="var(--hc-gold)" opacity={0.1} />
              <circle cx={ORB_X} cy={ORB_Y} r={ORB_R} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.4} />
              <circle cx={ORB_X} cy={ORB_Y} r={ORB_R - 10} fill="var(--red-pale)" />
              <circle
                className={cn('ag-core', sealed && 'is-on', !sealed && !reduced && animOn && 'is-pulse')}
                cx={ORB_X}
                cy={ORB_Y}
                r={10}
                fill="var(--red)"
              />
            </motion.g>
            <motion.text
              x={ORB_X}
              y={ORB_Y + RING_R + 28}
              textAnchor="middle"
              fill={sealed ? 'var(--red)' : 'var(--ink)'}
              style={{ fontFamily: FONT_MONO }}
              fontSize={13}
              fontWeight={700}
              letterSpacing="0.14em"
              {...A.fade(0.9)}
            >
              {sealed ? 'ФОКУС ЗАПЕЧАТАН' : 'ПАМЯТЬ'}
            </motion.text>
            <motion.text
              x={ORB_X}
              y={ORB_Y + RING_R + 50}
              textAnchor="middle"
              fill="var(--ink-2)"
              style={{ fontFamily: FONT_SANS }}
              fontSize={14.5}
              fontWeight={500}
              {...A.fade(0.98)}
            >
              {sealed ? 'смысл дошёл' : 'сюда доходит один канал'}
            </motion.text>
            <text
              x={ORB_X}
              y={ORB_Y + RING_R + 72}
              textAnchor="middle"
              fill="var(--muted)"
              style={{ fontFamily: FONT_MONO }}
              fontSize={11.5}
              fontWeight={700}
              letterSpacing="0.1em"
            >
              ЗАПЕЧАТАНО {doneNow} / {ROUNDS.length}
            </text>
            <g transform={`translate(${ORB_X - 34} ${ORB_Y + RING_R + 88})`} aria-hidden="true">
              {ROUNDS.map((_, i) => (
                <path
                  key={i}
                  d={`M${i * 26} -5 L${i * 26 + 6} 0 L${i * 26} 5 L${i * 26 - 6} 0 Z`}
                  fill={doneRounds.includes(i) ? 'var(--red)' : 'var(--hc-line-2)'}
                />
              ))}
            </g>
          </g>
        </svg>
      </div>

      <RewardSeal
        show={sealed}
        title="Печать фокуса"
        sub="Три сообщения закодированы: один канал — и смысл доходит до памяти."
        xp={xp}
        stars={stars}
      />
      <FigFooter text={hint} showReset={showReset} onReset={reset} caption={caption} />
    </div>
  );
}

export default AttentionGate;
