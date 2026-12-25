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
import { FigHowTo, FigLegend, NumberTicker, RewardSeal, Sparks, makeSparks } from './magic';

/**
 * Урок 9 · «Три шага памяти» — заметить → превратить → привязать.
 * Пример из урока: имя Марк Соколов → образ «сокол на плече» → привязка
 * к двери. Шаги проходятся по порядку, финальная точка — «горячий» узел
 * «Запомнилось» (×2 XP). Ошибки дают подсказку и звёздный рейтинг.
 */

const VB = '0 0 1000 300';
const COMPACT_VB = '60 78 890 146';

const STAGES = [
  { n: 1, x: 140, y: 150, r: 56, title: '01 · ЗАМЕТИТЬ', q: 'Что важно?', after: 'Марк Соколов, рыжие очки' },
  { n: 2, x: 430, y: 150, r: 56, title: '02 · ПРЕВРАТИТЬ', q: 'Какой образ?', after: 'Сокол садится на плечо' },
  { n: 3, x: 720, y: 150, r: 56, title: '03 · ПРИВЯЗАТЬ', q: 'Куда в дворец?', after: 'Сокол на двери' },
];

const HOT = { x: 880, y: 150 };
const HOT_R = 20;
const XP_STAGE = [20, 40, 60];
const XP_QUIZ = 20;
const XP_HOT = 30;

const QUIZ = [
  { text: '«Сокол» — только образ', ok: false },
  { text: '«Рыжие очки» — только деталь', ok: false },
  { text: '«Сокол на двери» — образ на месте', ok: true },
];

const FLAME =
  'M0 -12 C2.6 -7 7.6 -4.4 7.6 1.6 C7.6 6.9 4.2 10.4 0 10.4 C-4.2 10.4 -7.6 6.9 -7.6 1.6 C-7.6 -1.8 -5.6 -4.4 -4.2 -6.2 C-3.6 -4.2 -2.4 -3.2 -1.8 -4.6 C-1.4 -6.2 -0.8 -8.6 0 -12 Z';

const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const a = (Math.PI * 2 * i) / 8 - Math.PI / 2;
  const d = 48 + (i % 2) * 12;
  return { x: Math.cos(a) * d, y: Math.sin(a) * d };
});

export function WorkPipeline({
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
  const titleId = `wp-title-${rawId}`;
  const descId = `wp-desc-${rawId}`;
  const { later, clear } = useTimers();

  const [step, setStep] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [hot, setHot] = useState(false);
  const [misses, setMisses] = useState(0);
  const [xp, setXp] = useState(0);
  const [shake, setShake] = useState<number | null>(null);
  const [hotShake, setHotShake] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const tapStage = (n: number) => {
    if (hot) return;
    if (step >= 3) {
      setNotice(
        quizDone
          ? 'Шаги и испытание пройдены — зажги горячий узел «Запомнилось».'
          : 'Три шага пройдены — ответь на вопрос испытания внизу.',
      );
      later('notice', 1800, () => setNotice(null));
      return;
    }
    if (n === step + 1) {
      setStep(n);
      setXp((v) => v + XP_STAGE[n - 1]);
      setNotice(null);
    } else {
      setMisses((m) => m + 1);
      setShake(n);
      later('shake', 430, () => setShake(null));
      setNotice(
        step === 0
          ? 'Начни с шага 01 · «Заметить»: за что зацепится внимание?'
          : n <= step
            ? 'Этот шаг уже пройден. Двигайся дальше по цепочке.'
            : 'Шаги идут по порядку: заметить → превратить → привязать.',
      );
      later('notice', 1900, () => setNotice(null));
    }
  };

  const answer = (i: number) => {
    if (quizDone || hot) return;
    if (QUIZ[i].ok) {
      setQuizDone(true);
      setXp((v) => v + XP_QUIZ);
      setNotice('Верно: образ «сокол» привязан к двери. Теперь зажги горячий узел — ×2 опыта!');
      later('notice', 1900, () => setNotice(null));
    } else {
      setMisses((m) => m + 1);
      setWrongIdx(i);
      later('wrong', 600, () => setWrongIdx(null));
      setNotice('Это ещё не всё: вспомнится связка «образ + место» — сокол на двери.');
      later('notice', 2200, () => setNotice(null));
    }
  };

  const tapHot = () => {
    if (hot) return;
    if (step < 3) {
      setHotShake(true);
      later('hotShake', 460, () => setHotShake(false));
      setNotice('«Запомнилось» загорится, когда пройдёшь три шага: заметить, превратить, привязать.');
      later('notice', 1900, () => setNotice(null));
      return;
    }
    if (!quizDone) {
      setHotShake(true);
      later('hotShake', 460, () => setHotShake(false));
      setNotice('Сначала ответь на вопрос испытания: что вспомнится, когда откроешь дверь?');
      later('notice', 1900, () => setNotice(null));
      return;
    }
    setHot(true);
    setXp((v) => v + XP_HOT);
    setNotice(null);
  };

  const reset = () => {
    clear('notice');
    clear('wrong');
    clear('shake');
    clear('hotShake');
    setStep(0);
    setQuizDone(false);
    setWrongIdx(null);
    setHot(false);
    setMisses(0);
    setXp(0);
    setShake(null);
    setHotShake(false);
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
          <title id={titleId}>Три шага памяти: заметить, превратить, привязать</title>
          <desc id={descId}>Три круга-шага, соединённые стрелками, и красный узел «запомнилось» в конце.</desc>
          {STAGES.map((s, i) => (
            <motion.g key={s.n} {...A.pop(0.08 + i * 0.14)} style={CENTER}>
              <circle cx={s.x} cy={s.y} r={s.r} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.4} />
              <text x={s.x} y={s.y + 9} textAnchor="middle" fill="var(--ink)" style={{ fontFamily: FONT_MONO }} fontSize={26} fontWeight={700}>
                {s.n}
              </text>
            </motion.g>
          ))}
          <motion.path
            d="M204 150 H366 M359 144 l8 6 -8 6 M494 150 H656 M649 144 l8 6 -8 6 M778 150 H854 M848 144 l7 6 -7 6"
            fill="none"
            stroke="var(--ink)"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...A.draw(0.35, 0.45)}
          />
          <motion.circle cx={HOT.x} cy={HOT.y} r={18} fill="var(--red)" style={CENTER} {...A.pop(0.7)} className={cn(!reduced && 'ff-pulse')} />
        </svg>
      </div>
    );
  }

  /* ---------- Полная версия ---------- */
  const hotReady = step === 3 && quizDone && !hot;
  const stars = hot ? (misses === 0 ? 3 : misses <= 2 ? 2 : 1) : 0;
  const phrase = hot
    ? 'Готово: Марк Соколов вспомнится сам, когда откроешь дверь.'
    : step === 0
      ? 'Марк Соколов, рыжие очки. Что зацепит взгляд?'
      : step === 1
        ? 'Замечено: Марк Соколов, рыжие очки. Теперь преврати это в образ.'
        : step === 2
          ? 'Образ: сокол садится на плечо. Осталось привязать к месту.'
          : quizDone
            ? 'Сокол на двери. Зажги горячий узел «Запомнилось» — и имя закрепится.'
            : 'Сокол на двери. Проверка: что вспомнится, когда откроешь дверь?';
  const hint = hot
    ? `Имя привязано к двери: «сокол на двери». ${xp} XP и ${stars} ${starWord(stars)} — вспомнится само.`
    : step === 0
      ? 'Три шага работы с информацией: нажми «01 · Заметить», затем «02 · Превратить» и «03 · Привязать».'
      : step === 1
        ? 'Дальше — «02 · Превратить»: придумай яркий образ для «Марк Соколов».'
        : step === 2
          ? 'Дальше — «03 · Привязать»: поставь образ на знакомое место дворца.'
          : quizDone
            ? 'Верно! Осталось зажечь горячий узел «Запомнилось» — он даёт ×2 опыта.'
            : 'Три шага пройдены. Ответь на вопрос испытания, затем зажги горячий узел «Запомнилось».';
  const stripeLabel = hot
    ? 'Готово'
    : step === 0
      ? 'Пример из урока'
      : step < 3
        ? `Пройдено шагов: ${step} / 3`
        : quizDone
          ? 'Испытание пройдено'
          : 'Испытание перед печатью';
  const showReset = step > 0 || misses > 0 || quizDone || hot;
  const DUST = makeSparks(67, 20, 16, 10, 968, 270);

  return (
    <div ref={ref} className={cn('work-pipeline', className)}>
      <FigHead
        eyebrow="Живая схема · урок 09"
        title="Три шага памяти"
        subtitle="Заметить → превратить → привязать. Проведи имя «Марк Соколов» через три шага — и зажги узел «Запомнилось»."
      />
      <FigHowTo>
        Нажимай шаги по порядку: «01 · Заметить» (за что зацепится внимание), «02 · Превратить» (какой образ), «03 · Привязать» (куда в
        дворец). Затем зажги горячий узел «Запомнилось» — он даёт ×2 опыта.
      </FigHowTo>

      <Hud>
        <HudCard label="Шаги">
          {step} / 3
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
            <StarMeter value={stars} show={hot} />
          </span>
        </div>
      </Hud>

      <FigLegend
        items={[
          {
            symbol: (
              <svg viewBox="0 0 18 18" className="h-[16px] w-[16px]" aria-hidden="true">
                <circle cx={9} cy={9} r={6.5} fill="none" stroke="currentColor" strokeWidth={1.6} />
                <path d="M6.5 9 l1.8 2 l3.4 -4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
            label: 'круг — шаг ритуала',
          },
          {
            symbol: (
              <svg viewBox="0 0 22 12" className="h-[12px] w-[22px]" aria-hidden="true">
                <path d="M1 6 H17" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
                <path d="M15 3 l4 3 -4 3" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
            label: 'стрелка — переход факта',
          },
          {
            symbol: (
              <svg viewBox="0 0 16 18" className="h-[16px] w-[14px]" aria-hidden="true">
                <path d="M8 1 C10 5 13 7 13 11 C13 14.5 10.8 17 8 17 C5.2 17 3 14.5 3 11 C3 8.6 4.4 6.8 5.4 5.4 C5.8 7 6.6 7.8 7.2 6.6 C7.6 5.2 7.6 3.2 8 1 Z" fill="var(--red)" />
              </svg>
            ),
            label: 'факел — «Запомнилось» ×2',
          },
        ]}
      />

      {/* Лента факта */}
      <div className="mt-4 rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-3 md:mt-5 md:px-5">
        <span className="home-eyebrow !text-[10px]">{stripeLabel}</span>
        <p className="mt-1 font-serif text-[17px] font-medium leading-snug text-[var(--hc-ink)] md:text-[18px]">{phrase}</p>
      </div>

      <div className="-mx-1 mt-4 overflow-x-auto overscroll-x-contain px-1 pb-2 md:mx-0 md:mt-5 md:overflow-visible md:px-0 md:pb-0">
        <svg
          viewBox={VB}
          className="block h-auto w-full min-w-[680px] select-none md:min-w-0"
          role="group"
          aria-label="Три шага памяти и горячий узел «Запомнилось»"
        >
          <title>Три шага памяти</title>
          <Sparks items={DUST} />

          {/* стрелки */}
          <motion.path
            d="M204 150 H366 M359 144 l8 6 -8 6 M494 150 H656 M649 144 l8 6 -8 6 M778 150 H854 M848 144 l7 6 -7 6"
            fill="none"
            stroke="var(--ink)"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...A.draw(0.3, 0.5)}
          />

          {/* шаги */}
          {STAGES.map((s, i) => {
            const on = step >= s.n;
            const isNext = step + 1 === s.n && !hot;
            return (
              <motion.g
                key={s.n}
                className={cn(
                  'ff-node wp-stage',
                  on && 'is-on',
                  isNext && 'is-next',
                  shake === s.n && 'is-shake',
                  on && 'is-pop',
                )}
                role="button"
                tabIndex={0}
                aria-label={`Шаг ${s.n}: ${s.title.split('· ')[1].toLowerCase()}${on ? '. Пройден' : ''}`}
                onClick={() => tapStage(s.n)}
                onKeyDown={svgActivate(() => tapStage(s.n))}
                style={CENTER}
                {...A.pop(0.1 + i * 0.14)}
              >
                <circle
                  className="wp-hint"
                  cx={s.x}
                  cy={s.y}
                  r={s.r + 10}
                  fill="none"
                  stroke="var(--red)"
                  strokeWidth={2}
                  strokeDasharray="3 8"
                  strokeLinecap="round"
                />
                <circle className="ff-focus" cx={s.x} cy={s.y} r={s.r + 7} fill="none" stroke="var(--hc-accent)" strokeWidth={2.6} />
                <circle className="wp-disc" cx={s.x} cy={s.y} r={s.r} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.2} />
                <text
                  className="wp-num"
                  x={s.x}
                  y={s.y + 9}
                  textAnchor="middle"
                  fill="var(--ink)"
                  style={{ fontFamily: FONT_MONO }}
                  fontSize={26}
                  fontWeight={700}
                >
                  {s.n}
                </text>
                <path
                  className="wp-check"
                  d={`M${s.x - 14} ${s.y + 2} l10 11 l20 -22`}
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth={3.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <motion.g {...A.fade(0.3 + i * 0.14)}>
                  <text
                    x={s.x}
                    y={s.y + s.r + 32}
                    textAnchor="middle"
                    fill={on ? 'var(--ink)' : 'var(--ink-2)'}
                    style={{ fontFamily: FONT_MONO }}
                    fontSize={12.5}
                    fontWeight={700}
                    letterSpacing="0.1em"
                  >
                    {s.title}
                  </text>
                  <text
                    x={s.x}
                    y={s.y + s.r + 54}
                    textAnchor="middle"
                    fill="var(--ink-2)"
                    style={{ fontFamily: FONT_SANS }}
                    fontSize={15}
                    fontWeight={500}
                  >
                    {s.q}
                  </text>
                  <text
                    className={cn('wp-after', on && 'is-on')}
                    x={s.x}
                    y={s.y + s.r + 76}
                    textAnchor="middle"
                    fill="var(--ink)"
                    style={{ fontFamily: FONT_SANS }}
                    fontSize={15.5}
                    fontWeight={600}
                  >
                    {s.after}
                  </text>
                </motion.g>
              </motion.g>
            );
          })}

          {/* горячий узел «Запомнилось» */}
          <motion.g
            className={cn('mc-hot wp-hot', hotReady && 'is-ready', hot && 'is-lit', hotShake && 'is-shake')}
            role="button"
            tabIndex={0}
            aria-label="Горячий узел «Запомнилось»: ×2 опыта. Зажги его после трёх шагов."
            aria-disabled={!hotReady && !hot}
            onClick={tapHot}
            onKeyDown={svgActivate(tapHot)}
            style={CENTER}
            {...A.pop(0.62)}
          >
            <circle className="mc-hot-glow" cx={HOT.x} cy={HOT.y} r={HOT_R + 22} fill="var(--red)" style={CENTER} />
            <circle className="mc-hot-halo" cx={HOT.x} cy={HOT.y} r={HOT_R + 12} fill="none" stroke="var(--red)" strokeWidth={1.8} style={CENTER} />
            <circle className="mc-focus" cx={HOT.x} cy={HOT.y} r={HOT_R + 7} fill="none" stroke="var(--hc-accent)" strokeWidth={2.4} style={CENTER} />
            <circle className="mc-hot-core" cx={HOT.x} cy={HOT.y} r={HOT_R} fill="var(--paper)" stroke="var(--red)" strokeWidth={2.4} />
            <path className="mc-hot-flame" d={FLAME} transform={`translate(${HOT.x} ${HOT.y})`} fill="var(--red)" />
            <motion.g {...A.fade(0.72)}>
              <text
                x={HOT.x}
                y={HOT.y + HOT_R + 28}
                textAnchor="middle"
                fill={hotReady || hot ? 'var(--red)' : 'var(--muted)'}
                style={{ fontFamily: FONT_MONO }}
                fontSize={12}
                fontWeight={700}
                letterSpacing="0.12em"
              >
                ЗАПОМНИЛОСЬ · ×2 XP
              </text>
              <text
                x={HOT.x}
                y={HOT.y + HOT_R + 50}
                textAnchor="middle"
                fill="var(--ink-2)"
                style={{ fontFamily: FONT_SANS }}
                fontSize={14.5}
                fontWeight={500}
              >
                образ на месте — вспомнится
              </text>
            </motion.g>
          </motion.g>

          {/* вспышка при зажигании */}
          {hot && !reduced ? (
            <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
              <motion.circle
                cx={HOT.x}
                cy={HOT.y}
                r={HOT_R}
                fill="none"
                stroke="var(--red)"
                strokeWidth={3}
                style={CENTER}
                initial={{ opacity: 0.9, scale: 1 }}
                animate={{ opacity: 0, scale: 3.1 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              />
              {SPARKS.map((p, i) => (
                <motion.circle
                  key={i}
                  cx={HOT.x}
                  cy={HOT.y}
                  r={i % 2 ? 2.4 : 3.2}
                  fill="var(--red)"
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{ x: p.x, y: p.y, opacity: 0 }}
                  transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                />
              ))}
            </g>
          ) : null}
        </svg>
      </div>

      {/* Мини-испытание перед печатью */}
      {step === 3 && !hot ? (
        <div className="mt-4 rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] p-4 md:p-5">
          <p className="home-eyebrow">Испытание перед печатью · что вспомнится, когда откроешь дверь?</p>
          <div className="mt-3 grid gap-2 md:grid-cols-3">
            {QUIZ.map((o, i) => (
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
        </div>
      ) : null}

      <RewardSeal
        show={hot}
        title="Ритуал завершён"
        sub="Имя привязано к двери: «сокол на двери» — вспомнится само, когда откроешь дверь."
        xp={xp}
        stars={stars}
      />
      <FigFooter text={notice ?? hint} showReset={showReset} onReset={reset} caption={caption} />
    </div>
  );
}

export default WorkPipeline;
