import { useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import {
  CENTER,
  FONT_MONO,
  FONT_SERIF,
  FigFooter,
  FigHead,
  FigOption,
  Hud,
  HudCard,
  StarMeter,
  figAnims,
  starWord,
  useFigureMotion,
  useTimers,
} from './figkit';
import { FigHowTo, FigLegend, NumberTicker, RewardSeal, Sparks, makeSparks } from './magic';

/**
 * Урок 4 · «Цепь Ассоциаций» — переделка сломанной схемы.
 * Два образа (рунные печати) и переплетённые звенья цепи между ними.
 * Три раунда из урока: Маяк → Шарф, Шарф → Лимон, Лимон → Ракета (горячий, ×2).
 * В каждом раунде игрок выбирает связку-действие; верная — звенья смыкаются,
 * загорается рубиновый замок, гравируется связка. После трёх пар — печать.
 */

type GlyphId = 'lighthouse' | 'scarf' | 'lemon' | 'rocket';

type Round = {
  a: string;
  b: string;
  iconA: GlyphId;
  iconB: GlyphId;
  strong: string;
  options: string[];
  ok: number;
  weak: string[];
  xp: number;
  hot?: boolean;
};

const ROUNDS: Round[] = [
  {
    a: 'МАЯК',
    b: 'ШАРФ',
    iconA: 'lighthouse',
    iconB: 'scarf',
    strong: 'ШАРФ НАМОТАН НА МАЯК',
    options: [
      '«Маяк — и шарф» (просто рядом)',
      '«Маяк похож на шарф» (сравнение)',
      '«На маяк намотан огромный шарф: луч пробивается сквозь вязанку»',
    ],
    ok: 2,
    weak: [
      '«И ещё» не держит: мозг не видит действия. Нужна связка, где один образ что-то делает с другим.',
      'Похожесть — не действие: образы просто стоят рядом. Ищи связку-действие.',
      '',
    ],
    xp: 30,
  },
  {
    a: 'ШАРФ',
    b: 'ЛИМОН',
    iconA: 'scarf',
    iconB: 'lemon',
    strong: 'ЛИМОН ПРОЖИГАЕТ ШАРФ',
    options: [
      '«Шарф — и лимон» (просто рядом)',
      '«Шарф похож на лимон» (сравнение)',
      '«В шарф вцепился лимон: брызжет соком и прожигает в нём дыру»',
    ],
    ok: 2,
    weak: [
      '«И ещё» не держит: нужна связка, где один образ действует на другой.',
      'Похожесть — не действие: образы просто стоят рядом. Ищи связку-действие.',
      '',
    ],
    xp: 30,
  },
  {
    a: 'ЛИМОН',
    b: 'РАКЕТА',
    iconA: 'lemon',
    iconB: 'rocket',
    strong: 'ЛИМОН КОМАНДУЕТ РАКЕТОЙ',
    options: [
      '«Лимон — и ракета» (просто рядом)',
      '«Лимон похож на ракету» (сравнение)',
      '«Лимон — капитан: командует ракетой и жмёт на кнопку пуска»',
    ],
    ok: 2,
    weak: [
      '«И ещё» не держит: нужна связка, где один образ действует на другой.',
      'Похожесть — не действие: образы просто стоят рядом. Ищи связку-действие.',
      '',
    ],
    xp: 60,
    hot: true,
  },
];

const CHAIN_WORDS = ['маяк', 'шарф', 'лимон', 'ракета', 'кактус', 'пирог'];

const VB = '0 0 1000 440';
const COMPACT_VB = '126 76 748 248';
const SPARKS = makeSparks(11, 26, 24, 16, 952, 396);

function Glyph({ id }: { id: GlyphId }) {
  if (id === 'lighthouse') {
    return (
      <>
        <path d="M-13 24 L-7 -14 H7 L13 24 Z" />
        <path d="M-11 9 H11 M-9 -3 H9" />
        <path d="M-10 -14 V-26 H10 V-14" />
        <path d="M-13 -26 L0 -38 L13 -26 Z" />
        <path d="M-15 -30 L-36 -41 M-15 -22 L-38 -22 M15 -30 L36 -41 M15 -22 L38 -22" />
        <path d="M-24 24 H24" />
      </>
    );
  }
  if (id === 'scarf') {
    return (
      <>
        <path d="M-38 -2 C-24 -16 -10 4 4 -6 C16 -14 28 -12 38 -4 L36 12 C26 6 18 4 8 14 C-6 24 -20 2 -36 16 Z" />
        <path d="M38 -4 l8 -3 M38 3 l9 1 M36 10 l8 4" />
        <path d="M-30 3 C-18 -7 -8 7 4 -1 C14 -8 24 -8 32 -2" strokeOpacity={0.45} strokeWidth={1.6} />
      </>
    );
  }
  if (id === 'lemon') {
    return (
      <>
        <ellipse cx={-2} cy={2} rx={30} ry={21} transform="rotate(-16 -2 2)" />
        <path d="M-32 -5 l-5 -2 M28 10 l5 2" />
        <path d="M18 -18 C25 -29 37 -30 42 -24 C36 -17 26 -15 18 -18 Z" />
        <path d="M18 -18 L26 -14" strokeOpacity={0.5} strokeWidth={1.6} />
        <path d="M-10 -2 v4 M0 -5 v6 M10 0 v4" strokeOpacity={0.4} strokeWidth={1.5} />
      </>
    );
  }
  // rocket
  return (
    <>
      <path d="M0 -38 C14 -26 18 -6 13 16 H-13 C-18 -6 -14 -26 0 -38 Z" />
      <circle cx={0} cy={-10} r={5.5} />
      <path d="M-13 2 L-27 20 L-13 14 Z" />
      <path d="M13 2 L27 20 L13 14 Z" />
      <path d="M-6 16 C-4 26 0 31 0 38 C0 31 4 26 6 16 Z" />
      <path d="M-9 6 H9" strokeOpacity={0.5} strokeWidth={1.6} />
    </>
  );
}

const SYM_CIRCLE = (
  <svg viewBox="0 0 18 18" className="h-[18px] w-[18px]" aria-hidden="true">
    <circle cx={9} cy={9} r={6.5} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <circle cx={9} cy={9} r={2} fill="currentColor" />
  </svg>
);
const SYM_LINK = (
  <svg viewBox="0 0 24 14" className="h-[14px] w-[24px]" aria-hidden="true">
    <rect x={1.5} y={3.5} width={11} height={7} rx={3.5} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <rect x={11.5} y={3.5} width={11} height={7} rx={3.5} fill="none" stroke="currentColor" strokeWidth={1.6} />
  </svg>
);
const SYM_SPARK = (
  <svg viewBox="0 0 14 14" className="h-[14px] w-[14px]" aria-hidden="true">
    <path d="M7 1 L8.6 5.4 L13 7 L8.6 8.6 L7 13 L5.4 8.6 L1 7 L5.4 5.4 Z" fill="var(--red)" />
  </svg>
);

export function AssociationLink({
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
  const titleId = `al2-title-${rawId}`;
  const descId = `al2-desc-${rawId}`;
  const { later, clear } = useTimers();

  const [round, setRound] = useState(0);
  const [linked, setLinked] = useState(false);
  const [doneRounds, setDoneRounds] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [combo, setCombo] = useState(0);
  const [xp, setXp] = useState(0);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sealed, setSealed] = useState(false);

  const answer = (i: number) => {
    if (sealed || linked) return;
    const r = ROUNDS[round];
    if (i === r.ok) {
      setLinked(true);
      setCombo((c) => c + 1);
      setXp((v) => v + r.xp);
      setDoneRounds((d) => [...d, round]);
      setNotice(null);
      if (round === ROUNDS.length - 1) {
        later('next', 950, () => setSealed(true));
      } else {
        later('next', 1050, () => {
          setRound((n) => n + 1);
          setLinked(false);
        });
      }
    } else {
      setMisses((m) => m + 1);
      setCombo(0);
      setWrongIdx(i);
      later('wrong', 600, () => setWrongIdx(null));
      setNotice(r.weak[i]);
      later('notice', 2400, () => setNotice(null));
    }
  };

  const reset = () => {
    clear('next');
    clear('wrong');
    clear('notice');
    setRound(0);
    setLinked(false);
    setDoneRounds([]);
    setMisses(0);
    setCombo(0);
    setXp(0);
    setWrongIdx(null);
    setNotice(null);
    setSealed(false);
  };

  /* ---------- Компактная версия ---------- */
  if (compact) {
    return (
      <div ref={ref} className={cn(!className && 'w-full', className)}>
        <svg
          viewBox={COMPACT_VB}
          className="al2-svg is-linked block h-auto w-full"
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
          focusable="false"
        >
          <title id={titleId}>Цепь ассоциаций: два образа и звено-действие</title>
          <desc id={descId}>Две рунные печати — маяк и шарф — скованы переплетёнными звеньями цепи с рубиновым замком.</desc>
          {[0, 1].map((i) => (
            <motion.g key={i} {...A.pop(0.05 + i * 0.14)} style={CENTER}>
              <circle cx={i === 0 ? 250 : 750} cy={200} r={100} fill="var(--paper)" stroke="var(--ink)" strokeWidth={3.2} />
              <circle
                cx={i === 0 ? 250 : 750}
                cy={200}
                r={86}
                fill="none"
                stroke="var(--ink)"
                strokeOpacity={0.3}
                strokeWidth={2}
                strokeDasharray="2 8"
                strokeLinecap="round"
              />
              <g
                transform={`translate(${i === 0 ? 250 : 750} 190) scale(1.2)`}
                fill="none"
                stroke="var(--ink)"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <Glyph id={i === 0 ? 'lighthouse' : 'scarf'} />
              </g>
            </motion.g>
          ))}
          <motion.g {...A.pop(0.45)} style={CENTER}>
            <g className="al2-links is-linked">
              <g className="al2-link-left">
                <ellipse cx={474} cy={200} rx={44} ry={25} fill="none" stroke="var(--ink)" strokeWidth={9} />
              </g>
              <g className="al2-link-right">
                <ellipse cx={526} cy={200} rx={44} ry={25} fill="none" stroke="var(--ink)" strokeWidth={9} />
              </g>
              <g className="al2-weave">
                <path d="M486 176.1 A44 25 0 0 1 514 189.6" fill="none" stroke="var(--ink)" strokeWidth={9} strokeLinecap="round" />
                <path d="M486 223.9 A44 25 0 0 0 514 210.4" fill="none" stroke="var(--ink)" strokeWidth={9} strokeLinecap="round" />
              </g>
            </g>
            <g transform="translate(500 200)">
              <circle r={30} fill="var(--red)" opacity={0.14} className={cn(!reduced && 'mg-breath')} />
              <path d="M0 -15 L13 0 L0 15 L-13 0 Z" fill="var(--red)" />
              <path d="M0 -6 L5 0 L0 6 L-5 0 Z" fill="var(--paper)" opacity={0.55} />
            </g>
          </motion.g>
        </svg>
      </div>
    );
  }

  /* ---------- Полная версия ---------- */
  const r = ROUNDS[Math.min(round, ROUNDS.length - 1)];
  const stars = sealed ? (misses === 0 ? 3 : misses <= 2 ? 2 : 1) : 0;
  const hint = notice
    ? notice
    : sealed
      ? `Цепь собрана: три пары скованы, горячий замок дал ×2. ${xp} XP и ${stars} ${starWord(stars)}. Цепочка помнится целиком: маяк → шарф → лимон → ракета → кактус → пирог.`
      : linked
        ? `Связь замкнута: «${r.strong.toLowerCase()}». +${r.xp} XP.${r.hot ? ' Горячий замок зажжён — ×2!' : ''}`
        : `Раунд ${round + 1} из ${ROUNDS.length}: как связать «${r.a}» и «${r.b}», чтобы запомнилось? Выбери связку-действие внизу.`;
  const showReset = round > 0 || misses > 0 || linked || sealed;

  return (
    <div ref={ref} className={cn('assoc-link', className)}>
      <FigHead
        eyebrow="Живая схема · урок 04"
        title="Цепь Ассоциаций"
        subtitle="Два образа держатся в памяти, только если скованы одним звеном-действием. Пройди три пары из урока и зажги горячий замок."
      />
      <FigHowTo>
        В каждом раунде выбирай связку, где один образ что-то делает с другим. Три верные связки подряд — горячий замок ×2 и печать
        «Цепь собрана».
      </FigHowTo>

      <Hud>
        <HudCard label="Связей">
          {doneRounds.length} / {ROUNDS.length}
        </HudCard>
        <HudCard label="Опыт">
          +<NumberTicker value={xp} /> XP
        </HudCard>
        <HudCard label="Комбо" valueClass={combo >= 2 ? 'text-[var(--red)]' : undefined}>
          {combo >= 2 ? `×${combo} огонь` : combo}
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

      <FigLegend items={[{ symbol: SYM_CIRCLE, label: 'рунная печать — образ' }, { symbol: SYM_LINK, label: 'звено — действие' }, { symbol: SYM_SPARK, label: 'искра — связь замкнулась' }]} />

      {/* Лента раундов */}
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-3 md:mt-5">
        <span className="home-eyebrow !text-[10px]">
          {sealed ? 'Все пары скованы' : `Раунд ${round + 1} из ${ROUNDS.length}`}
        </span>
        {ROUNDS.map((rd, i) => {
          const done = doneRounds.includes(i);
          const cur = i === round && !sealed;
          return (
            <span
              key={i}
              className={cn(
                'rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold',
                done
                  ? 'border-[var(--hc-ink)] bg-[var(--hc-ink)] text-[var(--hc-card)]'
                  : cur
                    ? 'border-[var(--hc-accent)] text-[var(--hc-accent)]'
                    : 'border-[var(--hc-line-2)] text-[var(--hc-muted)]',
              )}
            >
              {rd.a.toLowerCase()} → {rd.b.toLowerCase()}
              {rd.hot ? ' ×2' : ''}
            </span>
          );
        })}
      </div>

      <div className="-mx-1 mt-4 overflow-x-auto overscroll-x-contain px-1 pb-2 md:mx-0 md:mt-5 md:overflow-visible md:px-0 md:pb-0">
        <svg
          viewBox={VB}
          className={cn('al2-svg block h-auto w-full min-w-[680px] select-none md:min-w-0', linked && 'is-linked')}
          role="group"
          aria-label="Цепь ассоциаций: две рунные печати образов и звено-действие между ними"
        >
          <title>Цепь Ассоциаций</title>

          {/* фон-магия */}
          <Sparks items={SPARKS} />
          <circle cx={500} cy={200} r={172} fill="none" stroke="var(--ink)" strokeOpacity={0.08} strokeWidth={1.2} strokeDasharray="2 9" />
          <circle cx={500} cy={200} r={150} fill="none" stroke="var(--ink)" strokeOpacity={0.06} strokeWidth={1.2} strokeDasharray="1 6" />
          <motion.text
            x={500}
            y={34}
            textAnchor="middle"
            fill="var(--muted)"
            style={{ fontFamily: FONT_MONO }}
            fontSize={11.5}
            fontWeight={700}
            letterSpacing="0.16em"
            {...A.fade(0.1)}
          >
            ЦЕПЬ АССОЦИАЦИЙ · РАУНД {Math.min(round + 1, ROUNDS.length)} / {ROUNDS.length}
          </motion.text>

          {/* рунная печать 1 */}
          <motion.g key={`c1-${round}`} {...A.pop(0.04)} style={CENTER}>
            <circle cx={250} cy={200} r={112} fill="var(--hc-gold)" opacity={0.08} />
            <circle cx={250} cy={200} r={100} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.6} />
            <circle
              cx={250}
              cy={200}
              r={86}
              fill="none"
              stroke="var(--ink)"
              strokeOpacity={0.28}
              strokeWidth={1.4}
              strokeDasharray="1.5 7"
              strokeLinecap="round"
            />
            <g className="al2-glyph" transform="translate(250 176)" fill="none" stroke="var(--ink)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <Glyph id={r.iconA} />
            </g>
            <text x={250} y={258} textAnchor="middle" fill="var(--ink)" style={{ fontFamily: FONT_SERIF }} fontSize={31} fontWeight={600}>
              {r.a}
            </text>
            <text x={250} y={332} textAnchor="middle" fill="var(--muted)" style={{ fontFamily: FONT_MONO }} fontSize={11.5} fontWeight={700} letterSpacing="0.14em">
              ОБРАЗ 1 · РУННАЯ ПЕЧАТЬ
            </text>
          </motion.g>

          {/* рунная печать 2 */}
          <motion.g key={`c2-${round}`} {...A.pop(0.12)} style={CENTER}>
            <circle cx={750} cy={200} r={112} fill="var(--hc-gold)" opacity={0.08} />
            <circle cx={750} cy={200} r={100} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2.6} />
            <circle
              cx={750}
              cy={200}
              r={86}
              fill="none"
              stroke="var(--ink)"
              strokeOpacity={0.28}
              strokeWidth={1.4}
              strokeDasharray="1.5 7"
              strokeLinecap="round"
            />
            <g className="al2-glyph" transform="translate(750 176)" fill="none" stroke="var(--ink)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <Glyph id={r.iconB} />
            </g>
            <text x={750} y={258} textAnchor="middle" fill="var(--ink)" style={{ fontFamily: FONT_SERIF }} fontSize={31} fontWeight={600}>
              {r.b}
            </text>
            <text x={750} y={332} textAnchor="middle" fill="var(--muted)" style={{ fontFamily: FONT_MONO }} fontSize={11.5} fontWeight={700} letterSpacing="0.14em">
              ОБРАЗ 2 · РУННАЯ ПЕЧАТЬ
            </text>
          </motion.g>

          {/* пунктир «просто рядом», пока связи нет */}
          <line
            className="al2-ghost"
            x1={352}
            y1={200}
            x2={648}
            y2={200}
            stroke="var(--muted)"
            strokeWidth={2.2}
            strokeDasharray="3 10"
            strokeLinecap="round"
            style={{ opacity: linked ? 0 : 0.5 }}
          />

          {/* подпись зоны звеньев */}
          <text x={500} y={112} textAnchor="middle" fill={linked ? 'var(--ink)' : 'var(--muted)'} style={{ fontFamily: FONT_MONO }} fontSize={11.5} fontWeight={700} letterSpacing="0.14em">
            ЗВЕНО-ДЕЙСТВИЕ
          </text>

          {/* переплетённые звенья цепи */}
          <g className={cn('al2-links', linked && 'is-linked')}>
            <g className="al2-link-left">
              <ellipse cx={474} cy={200} rx={44} ry={25} fill="none" stroke="var(--ink)" strokeWidth={5.4} />
            </g>
            <g className="al2-link-right">
              <ellipse cx={526} cy={200} rx={44} ry={25} fill="none" stroke="var(--ink)" strokeWidth={5.4} />
            </g>
            <g className="al2-weave">
              <path d="M486 176.1 A44 25 0 0 1 514 189.6" fill="none" stroke="var(--ink)" strokeWidth={5.4} strokeLinecap="round" />
              <path d="M486 223.9 A44 25 0 0 0 514 210.4" fill="none" stroke="var(--ink)" strokeWidth={5.4} strokeLinecap="round" />
            </g>
          </g>

          {/* рубиновый замок-искра */}
          <g transform="translate(500 200)" aria-hidden="true">
            <circle className={cn(linked && 'mg-breath')} r={27} fill="var(--red)" opacity={linked ? 0.16 : 0} />
            <g className={cn('al2-gem', linked && 'is-on')}>
              <path d="M0 -13 L11 0 L0 13 L-11 0 Z" fill="var(--red)" />
              <path d="M0 -6 L5 0 L0 6 L-5 0 Z" fill="var(--paper)" opacity={0.55} />
            </g>
          </g>

          {/* состояние звена */}
          <motion.g key={`state-${round}-${linked}`} {...A.fade(0.32)}>
            <text
              x={500}
              y={256}
              textAnchor="middle"
              fill={linked ? 'var(--red)' : 'var(--muted)'}
              style={{ fontFamily: FONT_MONO }}
              fontSize={12.5}
              fontWeight={700}
              letterSpacing="0.14em"
            >
              {linked ? 'ЗВЕНО СОМКНУТО' : 'ЗВЕНО РАЗОМКНУТО'}
            </text>
            <text x={500} y={282} textAnchor="middle" fill="var(--ink)" style={{ fontFamily: FONT_SERIF }} fontSize={17.5} fontWeight={500}>
              {linked ? `«${r.strong.toLowerCase()}»` : 'чем свяжешь?'}
            </text>
            {linked ? (
              <text x={500} y={304} textAnchor="middle" fill="var(--ink-2)" style={{ fontFamily: FONT_MONO }} fontSize={11.5} fontWeight={600} letterSpacing="0.08em">
                кто-то что-то делает
              </text>
            ) : null}
          </motion.g>
        </svg>
      </div>

      {/* варианты связки */}
      <div className="mt-4 rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] p-4 md:p-5">
        <p className="home-eyebrow">
          Раунд {Math.min(round + 1, ROUNDS.length)} · как связать «{r.a}» и «{r.b}», чтобы запомнилось?
        </p>
        <div className="mt-3 grid gap-2">
          {r.options.map((o, i) => (
            <FigOption
              key={`${round}-${i}`}
              disabled={sealed || linked}
              state={linked && i === r.ok ? 'right' : wrongIdx === i ? 'wrong' : 'idle'}
              onClick={() => answer(i)}
            >
              {o}
            </FigOption>
          ))}
        </div>
      </div>

      {/* цепочка из урока после победы */}
      {sealed ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="home-eyebrow !text-[9.5px]">Цепочка из урока:</span>
          {CHAIN_WORDS.map((w, i) => (
            <span key={w} className="flex items-center gap-2">
              {i > 0 ? (
                <span aria-hidden="true" className="text-[var(--hc-muted)]">
                  →
                </span>
              ) : null}
              <span
                className={cn(
                  'rounded-full border px-3 py-1 font-mono text-[11.5px] font-bold',
                  i < 4
                    ? 'border-[var(--hc-ink)] bg-[var(--hc-ink)] text-[var(--hc-card)]'
                    : 'border-[var(--hc-line-2)] text-[var(--hc-ink-2)]',
                )}
              >
                {w}
              </span>
            </span>
          ))}
        </div>
      ) : null}

      <RewardSeal
        show={sealed}
        title="Цепь собрана"
        sub="Три пары скованы звеном-действием — цепочка помнится целиком. Дальше по уроку: кактус и пирог."
        xp={xp}
        stars={stars}
      />
      <FigFooter text={hint} showReset={showReset} onReset={reset} caption={caption} />
    </div>
  );
}

export default AssociationLink;
