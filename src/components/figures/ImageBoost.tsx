import { useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import {
  CENTER,
  FONT_MONO,
  FONT_SANS,
  FigFooter,
  FigHead,
  FigOption,
  Hud,
  HudCard,
  StarMeter,
  figAnims,
  starWord,
  svgActivate,
  useFigureMotion,
  useTimers,
} from './figkit';
import { FigHowTo, FigLegend, NumberTicker, RewardSeal, Sparks, gsap, makeSparks } from './magic';

/**
 * Урок 3 · «Кузница Образа» — образ растёт в три удара молота:
 * предмет → действие → усиление. Шкала «Яркость образа» заполняется,
 * затем испытание «какой образ сильнее?» и горячая закалка ×2 → печать.
 */

const VB = '0 0 1000 460';
const COMPACT_VB = '110 70 796 330';

type Stage = { n: number; x: number; y: number; r: number; s: number; tag: string; q: string; ex: string };
const STAGES: Stage[] = [
  { n: 1, x: 168, y: 210, r: 44, s: 0.2, tag: '01 · ПРЕДМЕТ', q: 'Что это?', ex: 'арбуз' },
  { n: 2, x: 500, y: 210, r: 80, s: 0.44, tag: '02 · ДЕЙСТВИЕ', q: 'Что оно делает?', ex: 'катится и рубит' },
  { n: 3, x: 832, y: 210, r: 116, s: 0.72, tag: '03 · УСИЛЕНИЕ', q: 'Что я чувствую?', ex: 'огромный: сок по локтям' },
];

const XP_STRIKE = [20, 40, 60];
const XP_QUIZ = 40;
const XP_HAMMER = 60;

const OPTIONS = [
  { text: '«Арбуз»', ok: false },
  { text: '«Арбуз катится»', ok: false },
  { text: '«Огромный арбуз: катится, сок течёт по локтям»', ok: true },
];

const SPARKS = makeSparks(31, 22, 24, 16, 952, 430);

const SYM_MELON = (
  <svg viewBox="0 0 18 18" className="h-[16px] w-[16px]" aria-hidden="true">
    <circle cx={9} cy={9} r={6.5} fill="var(--red-pale)" stroke="currentColor" strokeWidth={1.4} />
    <path d="M6 4.5 C7 7 7 11 6 13.5 M12 4.5 C11 7 11 11 12 13.5" fill="none" stroke="currentColor" strokeWidth={1} />
  </svg>
);
const SYM_HAMMER = (
  <svg viewBox="0 0 18 18" className="h-[16px] w-[16px]" aria-hidden="true">
    <path d="M3 15 L11 7 M9 3 L15 9 L12.5 11.5 L6.5 5.5 Z" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const SYM_BAR = (
  <svg viewBox="0 0 22 12" className="h-[12px] w-[22px]" aria-hidden="true">
    <rect x={1} y={3} width={20} height={6} rx={3} fill="none" stroke="currentColor" strokeWidth={1.4} />
    <rect x={1} y={3} width={12} height={6} rx={3} fill="var(--hc-accent)" />
  </svg>
);

/** Арбуз в локальных координатах (радиус 100), масштабируется под станцию. */
function Melon({ s, lit }: { s: number; lit: boolean }) {
  return (
    <g transform={`scale(${s})`} pointerEvents="none">
      {lit ? <circle r={118} fill="var(--hc-gold)" opacity={0.14} /> : null}
      <circle r={92} fill="var(--red-pale)" stroke="var(--ink)" strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
      <path
        d="M-58 -72 C-20 -30 -20 30 -58 72 M0 -92 C28 -46 28 46 0 92 M58 -72 C20 -30 20 30 58 72"
        fill="none"
        stroke="var(--ink)"
        strokeWidth={1.8}
        strokeOpacity={0.5}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
      <path d="M-50 -50 C-40 -66 -26 -76 -10 -82" fill="none" stroke="var(--paper)" strokeWidth={3} strokeOpacity={0.7} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      <path d="M0 -92 C2 -106 10 -112 18 -112" fill="none" stroke="var(--ink)" strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      <path d="M10 -108 C22 -122 42 -120 48 -108 C36 -100 20 -100 10 -108 Z" fill="var(--hc-gold)" fillOpacity={0.35} stroke="var(--ink)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </g>
  );
}

export function ImageBoost({
  className,
  compact = false,
  caption,
}: {
  className?: string;
  compact?: boolean;
  caption?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { playing, reduced } = useFigureMotion(ref);
  const A = figAnims(playing);
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `ib2-title-${rawId}`;
  const descId = `ib2-desc-${rawId}`;
  const { later, clear } = useTimers();

  const [step, setStep] = useState(0);
  const [misses, setMisses] = useState(0);
  const [xp, setXp] = useState(0);
  const [shake, setShake] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  const [forged, setForged] = useState(false);
  const hammerRef = useRef<SVGGElement>(null);
  const liveRef = useRef({ step, quizDone, forged });
  liveRef.current = { step, quizDone, forged };

  const swing = () => {
    if (!hammerRef.current || reduced || document.visibilityState === 'hidden') return;
    const ctx = gsap.context(() => {
      gsap.fromTo(hammerRef.current, { rotate: -52 }, { rotate: 0, duration: 0.55, ease: 'back.out(2.6)', clearProps: 'transform' });
    }, hammerRef);
    return () => ctx.revert();
  };

  const strike = (n: number) => {
    if (forged || step >= 3) return;
    if (n === step + 1) {
      setStep(n);
      setXp((v) => v + XP_STRIKE[n - 1]);
      setNotice(null);
      swing();
    } else {
      setMisses((m) => m + 1);
      setShake(n);
      later('shake', 430, () => setShake(null));
      setNotice(
        step === 0
          ? 'Первый удар — по «01 · Предмет»: что это?'
          : n <= step
            ? 'Этот удар уже был. Дальше — следующая наковальня.'
            : 'Куём по порядку: предмет → действие → усиление.',
      );
      later('notice', 1900, () => setNotice(null));
    }
  };

  const answer = (i: number) => {
    if (quizDone || step < 3) return;
    if (OPTIONS[i].ok) {
      setQuizDone(true);
      setXp((v) => v + XP_QUIZ);
      setNotice('Верно: в образе есть предмет, действие и чувство. Теперь горячая закалка — ×2!');
      later('notice', 1600, () => setNotice(null));
    } else {
      setMisses((m) => m + 1);
      setWrongIdx(i);
      later('wrong', 600, () => setWrongIdx(null));
      setNotice('Слабый образ не зацепит: в нём нет действия и чувства. Ищи вариант, где образ огромный и с соком.');
      later('notice', 2200, () => setNotice(null));
    }
  };

  const forge = () => {
    if (forged || !quizDone) return;
    setForged(true);
    setXp((v) => v + XP_HAMMER);
    setNotice(null);
    swing();
  };

  const reset = () => {
    clear('shake');
    clear('wrong');
    clear('notice');
    setStep(0);
    setMisses(0);
    setXp(0);
    setShake(null);
    setNotice(null);
    setWrongIdx(null);
    setQuizDone(false);
    setForged(false);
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
          <title id={titleId}>Кузница образа: предмет, действие, усиление</title>
          <desc id={descId}>Три растущих арбуза на наковальнях: маленький предмет, действие и огромное усиление с золотым сиянием.</desc>
          {STAGES.map((s, i) => (
            <motion.g key={s.n} {...A.pop(0.08 + i * 0.16)} style={CENTER}>
              <circle cx={s.x} cy={s.y} r={s.r + 10} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.4} />
              <g transform={`translate(${s.x} ${s.y})`}>
                <Melon s={s.s} lit={i === 2} />
              </g>
            </motion.g>
          ))}
          <motion.path
            d="M232 210 H390 M383 203 l8 7 -8 7 M600 210 H686 M679 203 l8 7 -8 7"
            fill="none"
            stroke="var(--ink)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...A.draw(0.4, 0.4)}
          />
          <motion.circle cx={832} cy={210} r={10} fill="var(--red)" {...A.pop(0.7)} style={CENTER} className={cn(!reduced && 'ff-pulse')} />
        </svg>
      </div>
    );
  }

  /* ---------- Полная версия ---------- */
  const stars = forged ? (misses === 0 ? 3 : misses <= 2 ? 2 : 1) : 0;
  const brightness = Math.round((step / 3) * 100);
  const hint = notice
    ? notice
    : forged
      ? `Образ закалён: предмет → действие → усиление. ${xp} XP и ${stars} ${starWord(stars)}. Такой образ мозг не отпустит.`
      : step === 3 && quizDone
        ? 'Образ собран. Ударь по горячему молоту — закали образ и получи ×2 опыта.'
        : step === 3
          ? 'Образ вырос до усиления. Выбери самую сильную формулировку из трёх.'
          : step === 0
            ? 'Ударь молотом по «01 · Предмет»: что это? Затем «02 · Действие» и «03 · Усиление».'
            : step === 1
              ? 'Предмет раскалён. Следующий удар — «02 · Действие»: что предмет делает?'
              : 'Почти готово. Последний удар — «03 · Усиление»: что я чувствую?';
  const showReset = step > 0 || misses > 0 || quizDone || forged;
  const hammerAt = step < 3 ? STAGES[step] : step === 3 && quizDone && !forged ? STAGES[2] : null;

  return (
    <div ref={ref} className={cn('image-boost', className)}>
      <FigHead
        eyebrow="Живая схема · урок 03"
        title="Кузница Образа"
        subtitle="Слабый образ — просто предмет. В Кузнице из него куют живой образ: три удара молота — предмет, действие, усиление — и горячая закалка."
      />
      <FigHowTo>
        Бей молотом по наковальням по порядку: «Предмет» → «Действие» → «Усиление». Яркость образа растёт, затем выбери самую сильную
        формулировку и ударь по горячему молоту — ×2 опыта.
      </FigHowTo>

      <Hud>
        <HudCard label="Удары">
          {step} / 3
        </HudCard>
        <HudCard label="Яркость">{brightness}%</HudCard>
        <HudCard label="Опыт">
          +<NumberTicker value={xp} /> XP
        </HudCard>
        <HudCard label="Ошибки" valueClass={misses > 0 ? 'text-[var(--red)]' : undefined}>
          {misses}
        </HudCard>
        <div className="rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-2.5">
          <span className="home-eyebrow block !text-[9.5px]">Звёзды</span>
          <span className="mt-1.5 block">
            <StarMeter value={stars} show={forged} />
          </span>
        </div>
      </Hud>

      <FigLegend
        items={[
          { symbol: SYM_MELON, label: 'арбуз — образ из урока' },
          { symbol: SYM_HAMMER, label: 'молот — удар кузнеца' },
          { symbol: SYM_BAR, label: 'шкала — яркость образа' },
        ]}
      />

      <div className="-mx-1 mt-4 overflow-x-auto overscroll-x-contain px-1 pb-2 md:mx-0 md:mt-5 md:overflow-visible md:px-0 md:pb-0">
        <svg
          viewBox={VB}
          className="block h-auto w-full min-w-[680px] select-none md:min-w-0"
          role="group"
          aria-label="Кузница Образа: три наковальни с растущим арбузом и молот"
        >
          <title>Кузница Образа</title>
          <Sparks items={SPARKS} />
          <circle cx={500} cy={215} r={196} fill="none" stroke="var(--ink)" strokeOpacity={0.06} strokeWidth={1.2} strokeDasharray="2 9" />

          <text x={500} y={34} textAnchor="middle" fill="var(--muted)" style={{ fontFamily: FONT_MONO }} fontSize={11.5} fontWeight={700} letterSpacing="0.16em">
            КУЗНИЦА ОБРАЗА · УДАР {Math.min(step + (quizDone ? 1 : 0), 3) + (forged ? 1 : 0)} / 4
          </text>

          {/* шкала яркости */}
          <g>
            <text x={640} y={66} textAnchor="start" fill="var(--muted)" style={{ fontFamily: FONT_MONO }} fontSize={11} fontWeight={700} letterSpacing="0.12em">
              ЯРКОСТЬ ОБРАЗА
            </text>
            <text x={960} y={66} textAnchor="end" fill="var(--ink)" style={{ fontFamily: FONT_MONO }} fontSize={12} fontWeight={700}>
              {brightness}%
            </text>
            <rect x={640} y={76} width={320} height={10} rx={5} fill="var(--hc-line-2)" opacity={0.45} />
            <rect x={640} y={76} width={Math.max(4, (320 * brightness) / 100)} height={10} rx={5} fill="var(--hc-accent)" />
            <rect x={640} y={76} width={Math.max(4, (320 * brightness) / 100)} height={10} rx={5} fill="url(#ib2-grad)" opacity={0.6} />
            {[0, 33, 66, 100].map((t) => (
              <line key={t} x1={640 + (320 * t) / 100} y1={72} x2={640 + (320 * t) / 100} y2={90} stroke="var(--ink)" strokeOpacity={0.35} strokeWidth={1.4} />
            ))}
          </g>
          <defs>
            <linearGradient id="ib2-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--hc-gold)" />
              <stop offset="100%" stopColor="var(--red)" />
            </linearGradient>
          </defs>

          {/* стрелки-переходы */}
          <motion.path d="M240 210 H386 M379 203 l8 7 -8 7" fill="none" stroke="var(--ink)" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" {...A.draw(0.4, 0.4)} />
          <motion.path d="M602 210 H690 M683 203 l8 7 -8 7" fill="none" stroke="var(--ink)" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" {...A.draw(0.5, 0.4)} />

          {STAGES.map((s, i) => {
            const on = step >= s.n;
            const isNext = step + 1 === s.n && !quizDone && !forged;
            const isHotTarget = step === 3 && quizDone && !forged && s.n === 3;
            return (
              <motion.g
                key={s.n}
                className={cn(
                  'ff-node ib-stage',
                  on && 'is-on',
                  isNext && 'is-next',
                  shake === s.n && 'is-shake',
                  on && 'is-pop',
                )}
                role="button"
                tabIndex={0}
                aria-label={`Шаг ${s.n}: ${s.tag.split('· ')[1].toLowerCase()} — ${s.q}${on ? '. Пройден' : ''}`}
                onClick={() => strike(s.n)}
                onKeyDown={svgActivate(() => strike(s.n))}
                style={CENTER}
                {...A.pop(0.12 + i * 0.14)}
              >
                <circle className="ib-hint" cx={s.x} cy={s.y} r={s.r + 12} fill="none" stroke="var(--red)" strokeWidth={2} strokeDasharray="3 8" strokeLinecap="round" />
                <circle className="ff-focus" cx={s.x} cy={s.y} r={s.r + 8} fill="none" stroke="var(--hc-accent)" strokeWidth={2.6} />
                <circle className={cn('ib-disc', isHotTarget && !reduced && 'ib-core is-pulse')} cx={s.x} cy={s.y} r={s.r} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.2} />
                {/* наковальня */}
                <path
                  d={`M${s.x - s.r * 0.62} ${s.y + s.r + 6} H${s.x + s.r * 0.62} M${s.x - s.r * 0.4} ${s.y + s.r + 6} V${s.y + s.r + 16} M${s.x + s.r * 0.4} ${s.y + s.r + 6} V${s.y + s.r + 16} M${s.x - s.r * 0.7} ${s.y + s.r + 16} H${s.x + s.r * 0.7}`}
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  opacity={on ? 1 : 0.45}
                />
                <g transform={`translate(${s.x} ${s.y})`}>
                  <Melon s={s.s} lit={s.n === 3 && (on || isHotTarget)} />
                </g>
                {s.n === 3 && (forged || (on && quizDone)) ? (
                  <path
                    d={`M${s.x} ${s.y - s.r - 22} v-12 M${s.x + s.r * 0.7} ${s.y - s.r * 0.7} l9 -9 M${s.x - s.r * 0.7} ${s.y - s.r * 0.7} l-9 -9`}
                    fill="none"
                    stroke="var(--red)"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                  />
                ) : null}
                {on ? <circle cx={s.x + s.r * 0.72} cy={s.y - s.r * 0.72} r={11} fill="var(--ink)" /> : null}
                {on ? (
                  <path
                    d={`M${s.x + s.r * 0.72 - 5} ${s.y - s.r * 0.72 + 0.5} l3.5 4 l6.5 -7`}
                    fill="none"
                    stroke="var(--paper)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : null}

                <motion.g {...A.fade(0.3 + i * 0.14)}>
                  <text x={s.x} y={s.y + s.r + 40} textAnchor="middle" fill={on ? 'var(--ink)' : 'var(--ink-2)'} style={{ fontFamily: FONT_MONO }} fontSize={12.5} fontWeight={700} letterSpacing="0.12em">
                    {s.tag}
                  </text>
                  <text x={s.x} y={s.y + s.r + 61} textAnchor="middle" fill="var(--ink-2)" style={{ fontFamily: FONT_SANS }} fontSize={14.5} fontWeight={500}>
                    {s.q}
                  </text>
                  <text x={s.x} y={s.y + s.r + 82} textAnchor="middle" fill={on ? 'var(--ink)' : 'var(--muted)'} style={{ fontFamily: FONT_SANS }} fontSize={15} fontWeight={on ? 600 : 500} opacity={on ? 1 : 0.55}>
                    {s.ex}
                  </text>
                </motion.g>
              </motion.g>
            );
          })}

          {/* молот */}
          {hammerAt ? (
            <g transform={`translate(${hammerAt.x + 26} ${hammerAt.y - hammerAt.r - 6})`} style={{ pointerEvents: 'none' }} aria-hidden="true">
              <g ref={hammerRef} style={{ transformBox: 'fill-box', transformOrigin: '50% 90%' }}>
                <rect x={-4} y={-74} width={8} height={74} rx={4} fill="var(--ink)" />
                <rect x={-24} y={-98} width={48} height={28} rx={7} fill="var(--ink)" />
                <rect x={-16} y={-98} width={6} height={28} fill="var(--paper)" opacity={0.25} />
                <circle cx={0} cy={-112} r={3.4} fill="var(--red)" className={cn(!reduced && 'mg-breath')} />
              </g>
              <text x={0} y={-126} textAnchor="middle" fill="var(--red)" style={{ fontFamily: FONT_MONO }} fontSize={11} fontWeight={700} letterSpacing="0.1em">
                {step === 3 && quizDone ? 'ЗАКАЛИТЬ ×2' : 'УДАР'}
              </text>
            </g>
          ) : null}
        </svg>
      </div>

      {/* испытание после третьего удара */}
      {step === 3 ? (
        <div className="mt-4 rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] p-4 md:p-5">
          <p className="home-eyebrow">Какой образ сильнее?</p>
          <div className="mt-3 grid gap-2 md:grid-cols-3">
            {OPTIONS.map((o, i) => (
              <FigOption
                key={i}
                disabled={quizDone}
                state={quizDone && o.ok ? 'right' : wrongIdx === i ? 'wrong' : 'idle'}
                onClick={() => answer(i)}
              >
                {o.text}
              </FigOption>
            ))}
          </div>
          {quizDone && !forged ? (
            <button
              type="button"
              onClick={forge}
              className="home-btn-primary mt-3 inline-flex h-11 items-center gap-2 rounded-full px-6 text-[14px] font-semibold text-[#1b1b2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]"
            >
              <span aria-hidden="true">⚒</span> Горячая закалка · +{XP_HAMMER} XP ×2
            </button>
          ) : null}
        </div>
      ) : null}

      <RewardSeal
        show={forged}
        title="Образ закалён"
        sub="Предмет → действие → усиление. Такой образ мозг держит крепко."
        xp={xp}
        stars={stars}
      />
      <FigFooter text={hint} showReset={showReset} onReset={reset} caption={caption} />
    </div>
  );
}

export default ImageBoost;
