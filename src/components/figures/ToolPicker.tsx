import { useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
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
 * Урок 8 · «Выбор инструмента» — одна задача, три инструмента:
 * цепочка, дворец, числовые коды. Игрок выбирает подходящий инструмент
 * для четырёх задач из урока; ветка от «задачи» к выбранной карточке
 * загорается, верный выбор даёт XP, неверный — подсказку.
 */

const VB = '0 0 1000 400';
const COMPACT_VB = '40 24 930 350';

const TOOLS = [
  { title: 'Цепочка', sub: 'короткое, 5–7 пунктов' },
  { title: 'Дворец', sub: 'длинное и по порядку' },
  { title: 'Коды', sub: 'цифры и числа' },
];

const CARD_X = 420;
const CARD_W = 530;
const CARD_H = 92;
const CARD_Y = [46, 154, 262];
const CARD_CY = [92, 200, 308];

const TASKS: { task: string; short: string; rights: number[]; why: string }[] = [
  { task: 'Пять дел на день', short: 'пять дел на день', rights: [0], why: 'Короткий список без локаций — цепочка.' },
  { task: 'Двенадцать покупок по порядку', short: 'двенадцать покупок', rights: [1], why: 'Длинный список, важен порядок — дворец.' },
  { task: 'Номер машины 7412', short: 'номер машины 7412', rights: [2], why: 'Цифры и числа — числовые коды.' },
  { task: 'Десять фактов к экзамену', short: 'десять фактов к экзамену', rights: [1], why: 'Десять пунктов по порядку — дворец.' },
  {
    task: 'Смешанный список: три слова и два числа',
    short: 'три слова и два числа',
    rights: [1, 2],
    why: 'Слова — в дворец, числа — кодами. Два инструмента сразу!',
  },
];

const WRONG = [
  '«Цепочка» не подходит: она для коротких списков без локаций — до 7 пунктов.',
  '«Дворец» здесь избыточен: он нужен для длинных списков и строгого порядка.',
  '«Коды» не подходят: коды — только для цифр и чисел.',
];

const BRANCH = [
  'M158 200 C260 200 300 92 416 92',
  'M158 200 H416',
  'M158 200 C260 200 300 308 416 308',
];

export function ToolPicker({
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
  const titleId = `tp-title-${rawId}`;
  const descId = `tp-desc-${rawId}`;
  const { later, clear } = useTimers();

  const [idx, setIdx] = useState(0);
  const [xp, setXp] = useState(0);
  const [misses, setMisses] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [rightFlash, setRightFlash] = useState<number[]>([]);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const finished = idx >= TASKS.length;

  const pick = (i: number) => {
    if (finished || rightFlash.length > 0) return;
    const task = TASKS[idx];
    const need = task.rights.length;
    if (selected.includes(i)) {
      setSelected(selected.filter((x) => x !== i));
      return;
    }
    const nextSel = [...selected, i];
    if (nextSel.length < need) {
      setSelected(nextSel);
      setNotice(`Выбран «${TOOLS[i].title}». Нужен ещё один инструмент: слова и числа обрабатываются по-разному.`);
      later('notice', 2200, () => setNotice(null));
      return;
    }
    const ok =
      [...nextSel].sort().join(',') === [...task.rights].sort().join(',');
    if (ok) {
      setSelected([]);
      setRightFlash(nextSel);
      setXp(xp + 20);
      setNotice(`${task.why} +20 XP.`);
      const next = idx + 1;
      later('advance', 1100, () => {
        setRightFlash([]);
        setIdx(next);
        setNotice(null);
      });
      later('notice', 1400, () => setNotice(null));
    } else {
      setMisses(misses + 1);
      setWrongIdx(i);
      setSelected([]);
      later('wrong', 520, () => setWrongIdx(null));
      setNotice(
        need > 1
          ? 'Для смешанного списка нужны два инструмента: слова — в дворец, числа — кодами.'
          : WRONG[i],
      );
      later('notice', 2200, () => setNotice(null));
    }
  };

  const reset = () => {
    clear('advance');
    clear('wrong');
    clear('notice');
    setIdx(0);
    setXp(0);
    setMisses(0);
    setSelected([]);
    setRightFlash([]);
    setWrongIdx(null);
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
          <title id={titleId}>Одна задача — три инструмента</title>
          <desc id={descId}>Красный узел задачи разветвляется на три карточки: цепочка, дворец и коды.</desc>
          <motion.path d="M158 200 C260 200 300 92 416 92" fill="none" stroke="var(--ink)" strokeOpacity={0.32} strokeWidth={3} strokeLinecap="round" {...A.draw(0.2, 0.45)} />
          <motion.path d="M158 200 H416" fill="none" stroke="var(--ink)" strokeOpacity={0.32} strokeWidth={3} strokeLinecap="round" {...A.draw(0.25, 0.45)} />
          <motion.path d="M158 200 C260 200 300 308 416 308" fill="none" stroke="var(--ink)" strokeOpacity={0.32} strokeWidth={3} strokeLinecap="round" {...A.draw(0.3, 0.45)} />
          <motion.circle cx={110} cy={200} r={46} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.4} style={CENTER} {...A.pop(0.05)} />
          <motion.circle cx={110} cy={200} r={11} fill="var(--red)" style={CENTER} {...A.pop(0.15)} className={cn(!reduced && 'ff-pulse')} />
          {CARD_CY.map((yc, i) => (
            <motion.rect
              key={i}
              x={CARD_X}
              y={CARD_Y[i]}
              width={CARD_W}
              height={CARD_H}
              rx={22}
              fill="var(--paper)"
              stroke="var(--ink)"
              strokeWidth={2.2}
              style={CENTER}
              {...A.pop(0.35 + i * 0.12)}
            />
          ))}
        </svg>
      </div>
    );
  }

  /* ---------- Полная версия ---------- */
  const task = TASKS[Math.min(idx, TASKS.length - 1)];
  const multi = task.rights.length > 1;
  const stars = finished ? (misses === 0 ? 3 : misses <= 2 ? 2 : 1) : 0;
  const hint = finished
    ? `Все пять задач решены верно: +${xp} XP и ${stars} ${starWord(stars)}. Правило: короткое — цепочка, длинное и по порядку — дворец, цифры — коды.`
    : multi
      ? selected.length === 0
        ? 'Смешанный список: три слова и два числа. Нажми на два инструмента, которые нужны.'
        : `Выбран «${TOOLS[selected[0]].title}». Нужен второй инструмент — что делать с числами?`
      : `Что выберешь для задачи «${task.short}»? Нажми на карточку инструмента.`;
  const showReset = idx > 0 || misses > 0 || selected.length > 0 || rightFlash.length > 0;
  const DUST = makeSparks(53, 20, 16, 10, 968, 380);

  return (
    <div ref={ref} className={cn('tool-picker', className)}>
      <FigHead
        eyebrow="Живая схема · урок 08"
        title="Выбор инструмента"
        subtitle="Одна задача — три инструмента. Прочитай задачу сверху и нажми на подходящую карточку: ветка от задачи к инструменту загорится, если выбор верный."
      />
      <FigHowTo>
        Сверху — задача. Выбери инструмент, который справится лучше: короткое — цепочка, длинное и по порядку — дворец, цифры — коды.
        Верный выбор зажигает ветку и даёт +20 XP.
      </FigHowTo>

      <Hud>
        <HudCard label="Верно">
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
                <circle cx={9} cy={9} r={6.5} fill="none" stroke="currentColor" strokeWidth={1.6} />
                <circle cx={9} cy={9} r={2.4} fill="var(--red)" />
              </svg>
            ),
            label: 'узел — задача',
          },
          {
            symbol: (
              <svg viewBox="0 0 22 12" className="h-[12px] w-[22px]" aria-hidden="true">
                <path d="M1 6 H17" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
                <path d="M15 3 l4 3 -4 3" fill="none" stroke="var(--red)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
            label: 'нить — выбранный инструмент',
          },
          {
            symbol: (
              <svg viewBox="0 0 18 18" className="h-[16px] w-[16px]" aria-hidden="true">
                <rect x={2.5} y={4} width={13} height={10} rx={3} fill="none" stroke="currentColor" strokeWidth={1.5} />
              </svg>
            ),
            label: 'карточка — инструмент',
          },
        ]}
      />

      {/* Карточка задачи */}
      <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-3 md:mt-5 md:px-5">
        <span className="home-eyebrow !text-[10px]">{finished ? 'Готово' : `Задача ${idx + 1} из ${TASKS.length}`}</span>
        <span className="font-serif text-[19px] font-semibold leading-snug tracking-[-.01em] text-[var(--hc-ink)] md:text-[21px]">
          {finished ? 'Все пять задач решены' : task.task}
        </span>
        {!finished && multi ? (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[var(--red)] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.12em] text-[var(--red)]">
            ДВА ИНСТРУМЕНТА · {rightFlash.length > 0 ? 2 : selected.length}/2
          </span>
        ) : null}
      </div>

      <div className="-mx-1 mt-4 overflow-x-auto overscroll-x-contain px-1 pb-2 md:mx-0 md:mt-5 md:overflow-visible md:px-0 md:pb-0">
        <svg
          viewBox={VB}
          className="block h-auto w-full min-w-[680px] select-none md:min-w-0"
          role="group"
          aria-label="Задача и три инструмента: цепочка, дворец, коды"
        >
          <title>Выбор инструмента под задачу</title>
          <Sparks items={DUST} />

          {BRANCH.map((d, i) => (
            <path
              key={i}
              className={cn('tp-branch', (rightFlash.includes(i) || selected.includes(i)) && 'is-on')}
              d={d}
              fill="none"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
          ))}

          {/* источник задачи */}
          <motion.g {...A.pop(0.05)} style={CENTER}>
            <circle cx={110} cy={200} r={46} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.2} />
            <circle
              className={cn(!reduced && playing && 'ff-pulse')}
              cx={110}
              cy={200}
              r={12}
              fill="var(--red)"
            />
            <text
              x={110}
              y={274}
              textAnchor="middle"
              fill="var(--ink)"
              style={{ fontFamily: FONT_MONO }}
              fontSize={12.5}
              fontWeight={700}
              letterSpacing="0.14em"
            >
              ЗАДАЧА
            </text>
          </motion.g>

          {/* карточки инструментов */}
          {TOOLS.map((t, i) => {
            const y = CARD_Y[i];
            const yc = CARD_CY[i];
            const isRight = rightFlash.includes(i);
            const isWrong = wrongIdx === i;
            const isPicked = selected.includes(i);
            return (
              <motion.g
                key={t.title}
                className={cn('tp-card', isRight && 'is-right', isPicked && 'is-picked', isWrong && 'is-wrong')}
                role="button"
                tabIndex={0}
                aria-label={`Инструмент «${t.title}» — ${t.sub}${isPicked ? '. Выбран' : ''}${isRight ? '. Верный выбор' : ''}`}
                aria-pressed={isPicked || isRight}
                onClick={() => pick(i)}
                onKeyDown={svgActivate(() => pick(i))}
                style={CENTER}
                {...A.pop(0.25 + i * 0.1)}
              >
                <rect className="tp-box" x={CARD_X} y={y} width={CARD_W} height={CARD_H} rx={22} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.8} />
                <text x={CARD_X + 34} y={yc - 2} textAnchor="start" fill="var(--ink)" style={{ fontFamily: FONT_SERIF }} fontSize={27} fontWeight={600}>
                  {t.title}
                </text>
                <text x={CARD_X + 34} y={yc + 26} textAnchor="start" fill="var(--ink-2)" style={{ fontFamily: FONT_MONO }} fontSize={11.5} fontWeight={600} letterSpacing="0.08em">
                  {t.sub.toUpperCase()}
                </text>
                <text
                  x={CARD_X + CARD_W - 30}
                  y={yc + 6}
                  textAnchor="end"
                  fill={isRight ? 'var(--red)' : 'var(--muted)'}
                  style={{ fontFamily: FONT_MONO }}
                  fontSize={13}
                  fontWeight={700}
                  letterSpacing="0.1em"
                >
                  {`0${i + 1}`}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>

      <RewardSeal
        show={finished}
        title="Мастер инструментов"
        sub="Пять задач, включая смешанный список: короткое — цепочка, длинное и по порядку — дворец, цифры — коды."
        xp={xp}
        stars={stars}
      />
      <FigFooter text={notice ?? hint} showReset={showReset} onReset={reset} caption={caption} />
    </div>
  );
}

export default ToolPicker;
