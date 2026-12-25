import { useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_OUT } from '../../lib/motion';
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
  pad2 as pad,
  starWord,
  svgActivate,
  useFigureMotion,
  useTimers,
} from './figkit';
import { FigHowTo, FigLegend, NumberTicker, RewardSeal, Sparks, makeSparks } from './magic';

/**
 * «Живая цепочка» — интерактивный маршрут по локациям (уроки 05 и 06).
 * Станции с образами из урока + один «горячий» узел (×2 XP).
 * Нажимаешь локации по порядку 01 → N, каждая даёт +15 XP и запечатывает
 * узел; в конце зажигаешь горячий узел (+30 XP) — звёзды зависят от ошибок.
 * Состояние покоя — полностью видимое; цвета — CSS-переменные тем.
 */

export type ChainStation = { n: number; name: string; img: string; x: number; y: number };

export type ChainConfig = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  stations: ChainStation[];
  hot: { x: number; y: number };
  hotTitle: string;
  hotSub: string;
  viewBox: string;
  compactViewBox: string;
  desc: string;
  howTo: string;
  stories: string[];
  hotStory: string;
  sealTitle: string;
  sealSub: string;
};

const SYM_STATION = (
  <svg viewBox="0 0 18 18" className="h-[18px] w-[18px]" aria-hidden="true">
    <circle cx={9} cy={9} r={6.5} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <circle cx={9} cy={9} r={2} fill="currentColor" />
  </svg>
);
const SYM_HOT = (
  <svg viewBox="0 0 16 18" className="h-[18px] w-[16px]" aria-hidden="true">
    <path d="M8 1 C10 5 13 7 13 11 C13 14.5 10.8 17 8 17 C5.2 17 3 14.5 3 11 C3 8.6 4.4 6.8 5.4 5.4 C5.8 7 6.6 7.8 7.2 6.6 C7.6 5.2 7.6 3.2 8 1 Z" fill="var(--red)" />
  </svg>
);
const SYM_ROUTE = (
  <svg viewBox="0 0 22 12" className="h-[12px] w-[22px]" aria-hidden="true">
    <path d="M1 8 C6 2 10 10 15 5 S20 4 21 4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
    <circle cx={21} cy={4} r={1.6} fill="var(--red)" />
  </svg>
);

export const CHAIN_LESSON6: ChainConfig = {
  id: 'l6',
  eyebrow: 'Живая цепочка · урок 06',
  title: 'Маршрут дворца',
  subtitle:
    'Десять локаций, десять образов и один горячий узел. Пройди цепочку по порядку — и она запомнится сама.',
  stations: [
    { n: 1, name: 'Дверь', img: 'ХЛЕБ', x: 112, y: 126 },
    { n: 2, name: 'Зеркало', img: 'МОЛОКО', x: 350, y: 112 },
    { n: 3, name: 'Стол', img: 'ОГУРЕЦ', x: 588, y: 128 },
    { n: 4, name: 'Окно', img: 'КУРИЦА', x: 820, y: 114 },
    { n: 5, name: 'Кровать', img: 'КОФЕ', x: 890, y: 316 },
    { n: 6, name: 'Шкаф', img: 'ЗОНТ', x: 664, y: 340 },
    { n: 7, name: 'Кухня', img: 'БАНАН', x: 430, y: 326 },
    { n: 8, name: 'Плита', img: 'КЛЮЧ', x: 198, y: 340 },
    { n: 9, name: 'Раковина', img: 'МЫЛО', x: 114, y: 500 },
    { n: 10, name: 'Балкон', img: 'АРБУЗ', x: 368, y: 514 },
  ],
  hot: { x: 588, y: 512 },
  hotTitle: 'ГОРЯЧИЙ УЗЕЛ · ×2 XP',
  hotSub: 'самый яркий образ держит всю цепь',
  viewBox: '0 0 1000 600',
  compactViewBox: '70 68 862 490',
  desc: 'Живая цепочка маршрута дворца: десять локаций по порядку — дверь, зеркало, стол, окно, кровать, шкаф, кухня, плита, раковина, балкон — и горячий узел после них.',
  howTo:
    'Нажимай локации по порядку 01 → 10: каждая запечатывается и даёт +15 XP. В конце зажги горячий узел — он даёт ×2 опыта. Звёзды зависят от числа ошибок.',
  stories: [
    'Хлеб: ручка двери крошится, крошки сыплются в прихожей.',
    'Молоко: в зеркале — белая река с пеной.',
    'Огурец: бревно рубит ножки стола.',
    'Курица бьётся в оконную раму.',
    'Кофе: матрас пахнет на весь дом.',
    'Зонт раскрылся внутри шкафа.',
    'Банан: на плите — банан.',
    'Ключ кипит в кастрюле и звенит.',
    'Мыло пузырится в раковине.',
    'Арбуз трескается и заливает двор.',
  ],
  hotStory: 'Горячий узел: самый яркий образ — арбуз на балконе — держит всю цепь.',
  sealTitle: 'Хранитель дворца',
  sealSub: 'Десять локаций и горячий узел: маршрут помнится целиком.',
};

export const CHAIN_LESSON5: ChainConfig = {
  id: 'l5',
  eyebrow: 'Живая цепочка · урок 05',
  title: 'Маршрут покупок',
  subtitle:
    'Четыре локации и один горячий узел: разложи список покупок по знакомым местам — и порядок удержится сам.',
  stations: [
    { n: 1, name: 'Прихожая', img: 'ХЛЕБ', x: 150, y: 146 },
    { n: 2, name: 'Ванная', img: 'МОЛОКО', x: 420, y: 118 },
    { n: 3, name: 'Кухня', img: 'ОГУРЕЦ', x: 678, y: 146 },
    { n: 4, name: 'Гостиная', img: 'КУРИЦА', x: 856, y: 330 },
  ],
  hot: { x: 590, y: 500 },
  hotTitle: 'ГОРЯЧИЙ УЗЕЛ · ×2 XP',
  hotSub: 'Балкон — кофе заливает двор',
  viewBox: '0 0 1000 560',
  compactViewBox: '84 74 842 468',
  desc: 'Живая цепочка маршрута покупок: четыре локации — прихожая, ванная, кухня, гостиная — и горячий узел на балконе.',
  howTo:
    'Нажимай локации по порядку 01 → 04, затем зажги горячий узел на балконе — он даёт ×2 опыта. Звёзды зависят от числа ошибок.',
  stories: [
    'Хлеб: кладу на дверную ручку — он рвётся и крошится в прихожей.',
    'Молоко: лью в ванну — белая река с пеной и коровой.',
    'Огурец: гигантский огурец рубит стол.',
    'Курица: кресло превращается в курицу и качается на диване.',
  ],
  hotStory: 'Балкон: из окна льётся кофе и заливает весь двор — самый яркий образ списка.',
  sealTitle: 'Хранитель тропы',
  sealSub: 'Четыре локации и горячий факел: список покупок помнится по порядку.',
};

const R = 27;
const HOT_R = 20;
const XP_LOC = 15;
const XP_HOT = 30;

const FLAME =
  'M0 -12 C2.6 -7 7.6 -4.4 7.6 1.6 C7.6 6.9 4.2 10.4 0 10.4 C-4.2 10.4 -7.6 6.9 -7.6 1.6 C-7.6 -1.8 -5.6 -4.4 -4.2 -6.2 C-3.6 -4.2 -2.4 -3.2 -1.8 -4.6 C-1.4 -6.2 -0.8 -8.6 0 -12 Z';

const SPARKS = Array.from({ length: 10 }, (_, i) => {
  const a = (Math.PI * 2 * i) / 10 - Math.PI / 2;
  const dist = 60 + (i % 3) * 12;
  return { x: Math.cos(a) * dist, y: Math.sin(a) * dist };
});

function seg(a: ChainStation, b: ChainStation): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    const sag = 7;
    return `M${a.x} ${a.y} C${a.x + dx * 0.42} ${a.y + sag} ${b.x - dx * 0.42} ${b.y + sag} ${b.x} ${b.y}`;
  }
  // Вертикальный переход: огибаем подписи локаций с внешней стороны.
  const right = dx > 0;
  const outX = right ? Math.max(a.x, b.x) + 14 : Math.min(a.x, b.x) - 14;
  const inX = right ? Math.max(a.x, b.x) - 6 : Math.min(a.x, b.x) + 8;
  return `M${a.x} ${a.y} C${outX} ${a.y + dy * 0.12} ${inX} ${b.y - dy * 0.3} ${b.x} ${b.y}`;
}

function geometry(cfg: ChainConfig) {
  const segs = cfg.stations.slice(0, -1).map((n, i) => seg(n, cfg.stations[i + 1]));
  const routeD = segs.join(' ');
  const a = cfg.stations[cfg.stations.length - 1];
  const dx = cfg.hot.x - a.x;
  const dy = cfg.hot.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  const sx = a.x + ux * (R + 6);
  const sy = a.y + uy * (R + 6);
  const ex = cfg.hot.x - ux * (HOT_R + 12);
  const ey = cfg.hot.y - uy * (HOT_R + 12);
  return { segs, routeD, hotLink: `M${sx.toFixed(1)} ${sy.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}` };
}

type ChainState = { passed: number; misses: number; hot: boolean; xp: number };
const INITIAL: ChainState = { passed: 0, misses: 0, hot: false, xp: 0 };
type FloatChip = { id: number; x: number; y: number; text: string };

export function MotionChain({
  className,
  compact = false,
  caption,
  config = CHAIN_LESSON6,
}: {
  className?: string;
  compact?: boolean;
  caption?: string;
  config?: ChainConfig;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { playing, liveInView, reduced } = useFigureMotion(ref);
  const A = figAnims(playing);
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `mc-title-${rawId}`;
  const descId = `mc-desc-${rawId}`;

  const NODES = config.stations;
  const TOTAL = NODES.length;
  const G = geometry(config);

  const [state, setState] = useState<ChainState>(INITIAL);
  const [pop, setPop] = useState<number | null>(null);
  const [shake, setShake] = useState<number | null>(null);
  const [hotShake, setHotShake] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [float, setFloat] = useState<FloatChip | null>(null);
  const { later } = useTimers();

  const tap = (n: number) => {
    if (state.hot) return;
    if (n === state.passed + 1) {
      const loc = NODES[n - 1];
      setState({ ...state, passed: n, xp: state.xp + XP_LOC });
      setNotice(null);
      setShake(null);
      setPop(n);
      later('pop', 460, () => setPop(null));
      if (!reduced) {
        setFloat({ id: Date.now(), x: loc.x, y: loc.y - R - 16, text: `+${XP_LOC} XP` });
        later('float', 1000, () => setFloat(null));
      }
    } else {
      const target = NODES[state.passed];
      setState({ ...state, misses: state.misses + 1 });
      setShake(n);
      later('shake', 430, () => setShake(null));
      setNotice(
        target
          ? `Мимо. Сейчас нужна локация ${pad(target.n)} — ${target.name}.`
          : 'Маршрут уже собран — зажги горячий узел.',
      );
      later('notice', 1900, () => setNotice(null));
    }
  };

  const tapHot = () => {
    if (state.hot) return;
    if (state.passed < TOTAL) {
      setHotShake(true);
      later('hotShake', 460, () => setHotShake(false));
      setNotice('Горячий узел ждёт конца маршрута: сначала пройди все локации по порядку.');
      later('notice', 1900, () => setNotice(null));
      return;
    }
    setState({ ...state, hot: true, xp: state.xp + XP_HOT });
    setNotice(null);
    setHotShake(false);
    if (!reduced) {
      setFloat({ id: Date.now(), x: config.hot.x, y: config.hot.y - HOT_R - 24, text: `+${XP_HOT} XP · ×2` });
      later('float', 1200, () => setFloat(null));
    }
  };

  const reset = () => {
    setState(INITIAL);
    setPop(null);
    setShake(null);
    setHotShake(false);
    setNotice(null);
    setFloat(null);
  };

  /* ---------- Компактная версия (миниатюра в карточках) ---------- */
  if (compact) {
    return (
      <div ref={ref} className={cn(!className && 'w-full', className)}>
        <svg
          viewBox={config.compactViewBox}
          className="block h-auto w-full"
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
          focusable="false"
        >
          <title id={titleId}>{config.title}</title>
          <desc id={descId}>{config.desc}</desc>
          {G.segs.map((d, i) => (
            <motion.path
              key={`c${i}`}
              d={d}
              fill="none"
              stroke="var(--ink)"
              strokeOpacity={0.32}
              strokeWidth={3}
              strokeLinecap="round"
              {...A.draw(0.08 + i * 0.075, 0.42)}
            />
          ))}
          {NODES.map((n, i) => (
            <motion.circle
              key={n.n}
              cx={n.x}
              cy={n.y}
              r={R}
              fill="var(--paper)"
              stroke="var(--ink)"
              strokeWidth={2.2}
              style={CENTER}
              {...A.pop(0.2 + i * 0.075)}
            />
          ))}
          <motion.circle
            cx={config.hot.x}
            cy={config.hot.y}
            r={15}
            fill="var(--red)"
            className={cn(!reduced && 'mc-hot-mini')}
            style={CENTER}
            {...A.pop(1.0)}
          />
        </svg>
      </div>
    );
  }

  /* ---------- Полная интерактивная версия ---------- */
  const nextNode = state.passed < TOTAL ? NODES[state.passed] : null;
  const hotReady = state.passed === TOTAL && !state.hot;
  const stars = state.hot ? (state.misses === 0 ? 3 : state.misses <= 2 ? 2 : 1) : 0;
  const hint = state.hot
    ? `Маршрут собран: ${TOTAL} из ${TOTAL}, горячий узел зажжён. ${stars} ${starWord(stars)} и ${state.xp} XP.`
    : state.passed === TOTAL
      ? `Все локации пройдены (${TOTAL} из ${TOTAL})! Осталось зажечь горячий узел — он удваивает награду.`
      : state.passed === 0
        ? `Нажми на локацию 01 · ${NODES[0].name} — и цепочка начнёт двигаться.`
        : nextNode
          ? `Дальше — ${pad(nextNode.n)} · ${nextNode.name}. Подсказка: образ «${nextNode.img.toLowerCase()}».`
          : '';
  const showReset = state.passed > 0 || state.misses > 0 || state.hot;
  const story = state.hot ? config.hotStory : state.passed > 0 ? config.stories[state.passed - 1] : null;
  const DUST = makeSparks(config.stations.length * 7 + 3, 22, 20, 12, 960, 560);

  return (
    <div ref={ref} className={cn('motion-chain', className)}>
      <FigHead eyebrow={config.eyebrow} title={config.title} subtitle={config.subtitle} />
      <FigHowTo>{config.howTo}</FigHowTo>

      <FigLegend
        items={[
          { symbol: SYM_STATION, label: 'станция — локация с образом' },
          { symbol: SYM_ROUTE, label: 'лента — маршрут и искра-бегунок' },
          { symbol: SYM_HOT, label: 'горячий узел — ×2 опыта' },
        ]}
      />

      <Hud>
        <div className="rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-2.5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="home-eyebrow !text-[9.5px]">Пройдено</span>
            <span className="font-mono text-[14px] font-bold tabular-nums text-[var(--hc-ink)]">
              {state.passed} / {TOTAL}
            </span>
          </div>
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {NODES.map((n) => (
              <span
                key={n.n}
                className={cn(
                  'h-1.5 w-3.5 rounded-full transition-colors duration-300',
                  n.n <= state.passed ? 'bg-[var(--hc-ink)]' : 'bg-[var(--hc-line-2)]/60',
                )}
              />
            ))}
          </div>
        </div>
        <HudCard label="Опыт">
          +<NumberTicker value={state.xp} /> XP
        </HudCard>
        <HudCard label="Ошибки" valueClass={state.misses > 0 ? 'text-[var(--red)]' : undefined}>
          {state.misses}
        </HudCard>
        <div className="rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-2.5">
          <span className="home-eyebrow block !text-[9.5px]">Звёзды</span>
          <span className="mt-1.5 block">
            <StarMeter value={stars} show={state.hot} />
          </span>
        </div>
      </Hud>

      <p className="home-eyebrow mt-5 !text-[9.5px] md:hidden" aria-hidden="true">
        ← листай маршрут вбок →
      </p>
      <div className="-mx-1 mt-2 overflow-x-auto overscroll-x-contain px-1 pb-2 md:mx-0 md:mt-6 md:overflow-visible md:px-0 md:pb-0">
        <svg
          viewBox={config.viewBox}
          className="block h-auto w-full min-w-[700px] select-none md:min-w-0"
          role="group"
          aria-label={`Живая цепочка: ${config.title.toLowerCase()}`}
        >
          <title>{`Живая цепочка «${config.title}»`}</title>
          <Sparks items={DUST} />

          {/* Призрачный маршрут */}
          {G.segs.map((d, i) => (
            <motion.path
              key={`g${i}`}
              d={d}
              fill="none"
              stroke="var(--ink)"
              strokeOpacity={0.26}
              strokeWidth={2.4}
              strokeLinecap="round"
              {...A.draw(0.1 + i * 0.085, 0.45)}
            />
          ))}

          {/* Пройденные сегменты */}
          {G.segs.map((d, i) => (
            <motion.path
              key={`l${i}`}
              d={d}
              fill="none"
              stroke="var(--ink)"
              strokeWidth={3.6}
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: state.passed > i ? 1 : 0, opacity: state.passed > i ? 1 : 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
            />
          ))}

          {/* Пунктир к горячему узлу */}
          <motion.path
            d={G.hotLink}
            fill="none"
            stroke="var(--red)"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeDasharray="2 9"
            initial={false}
            animate={{ opacity: state.passed === TOTAL || state.hot ? 0.9 : 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
          />

          {/* Искра-бегунок: до старта и после победы */}
          {!reduced && liveInView && (state.passed === 0 || state.hot) ? (
            <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
              <circle r={9} fill="var(--red)" opacity={0.16}>
                <animateMotion dur="9s" repeatCount="indefinite" path={G.routeD} />
              </circle>
              <circle r={3.8} fill="var(--red)">
                <animateMotion dur="9s" repeatCount="indefinite" path={G.routeD} />
              </circle>
            </g>
          ) : null}

          {/* Локации */}
          {NODES.map((n, i) => {
            const passed = state.passed >= n.n;
            const isNext = state.passed + 1 === n.n && !state.hot;
            return (
              <motion.g
                key={n.n}
                className={cn(
                  'mc-node',
                  passed && 'is-passed',
                  isNext && 'is-next',
                  pop === n.n && 'is-pop',
                  shake === n.n && 'is-shake',
                )}
                role="button"
                tabIndex={0}
                aria-label={`Локация ${n.n} из ${TOTAL} — ${n.name}. Образ: ${n.img.toLowerCase()}${passed ? '. Пройдена' : ''}`}
                onClick={() => tap(n.n)}
                onKeyDown={svgActivate(() => tap(n.n))}
                style={CENTER}
                {...A.pop(0.22 + i * 0.085)}
              >
                <circle
                  className="mc-hint"
                  cx={n.x}
                  cy={n.y}
                  r={R + 9}
                  fill="none"
                  stroke="var(--red)"
                  strokeWidth={2}
                  strokeDasharray="3 7"
                  strokeLinecap="round"
                />
                <circle
                  className="mc-focus"
                  cx={n.x}
                  cy={n.y}
                  r={R + 6}
                  fill="none"
                  stroke="var(--hc-accent)"
                  strokeWidth={2.4}
                  style={CENTER}
                />
                <circle
                  className="mc-disc"
                  cx={n.x}
                  cy={n.y}
                  r={R}
                  fill="var(--paper)"
                  stroke="var(--ink)"
                  strokeWidth={1.9}
                />
                <text
                  className="mc-num"
                  x={n.x}
                  y={n.y + 6}
                  textAnchor="middle"
                  fill="var(--ink)"
                  style={{ fontFamily: FONT_MONO }}
                  fontSize={17}
                  fontWeight={700}
                >
                  {n.n}
                </text>
                <path
                  className="mc-check"
                  d={`M${n.x - 10} ${n.y + 1} l7 8 l14 -15`}
                  fill="none"
                  stroke="var(--paper)"
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <motion.g {...A.fade(0.34 + i * 0.085)}>
                  <text
                    x={n.x}
                    y={n.y + R + 25}
                    textAnchor="middle"
                    fill="var(--ink)"
                    style={{ fontFamily: FONT_SANS }}
                    fontSize={17.5}
                    fontWeight={600}
                  >
                    {n.name}
                  </text>
                  <text
                    x={n.x}
                    y={n.y + R + 45}
                    textAnchor="middle"
                    fill="var(--red)"
                    style={{ fontFamily: FONT_MONO }}
                    fontSize={11.5}
                    fontWeight={700}
                    letterSpacing="0.1em"
                  >
                    {n.img}
                  </text>
                </motion.g>
              </motion.g>
            );
          })}

          {/* Горячий узел */}
          <motion.g
            className={cn('mc-hot', hotReady && 'is-ready', state.hot && 'is-lit', hotShake && 'is-shake')}
            role="button"
            tabIndex={0}
            aria-label="Горячий узел: ×2 опыта. Зажги его после всех локаций маршрута."
            aria-disabled={!hotReady && !state.hot}
            onClick={tapHot}
            onKeyDown={svgActivate(tapHot)}
            style={CENTER}
            {...A.pop(1.08)}
          >
            <circle className="mc-hot-glow" cx={config.hot.x} cy={config.hot.y} r={HOT_R + 20} fill="var(--red)" style={CENTER} />
            <circle
              className="mc-hot-halo"
              cx={config.hot.x}
              cy={config.hot.y}
              r={HOT_R + 12}
              fill="none"
              stroke="var(--red)"
              strokeWidth={1.8}
              style={CENTER}
            />
            <circle
              className="mc-focus"
              cx={config.hot.x}
              cy={config.hot.y}
              r={HOT_R + 7}
              fill="none"
              stroke="var(--hc-accent)"
              strokeWidth={2.4}
              style={CENTER}
            />
            <circle
              className="mc-hot-core"
              cx={config.hot.x}
              cy={config.hot.y}
              r={HOT_R}
              fill="var(--paper)"
              stroke="var(--red)"
              strokeWidth={2.4}
            />
            <path
              className="mc-hot-flame"
              d={FLAME}
              transform={`translate(${config.hot.x} ${config.hot.y})`}
              fill="var(--red)"
            />
            <motion.g {...A.fade(1.18)}>
              <text
                x={config.hot.x + HOT_R + 22}
                y={config.hot.y - 5}
                textAnchor="start"
                fill={hotReady || state.hot ? 'var(--red)' : 'var(--muted)'}
                style={{ fontFamily: FONT_MONO }}
                fontSize={12.5}
                fontWeight={700}
                letterSpacing="0.14em"
              >
                {config.hotTitle}
              </text>
              <text
                x={config.hot.x + HOT_R + 22}
                y={config.hot.y + 19}
                textAnchor="start"
                fill="var(--ink-2)"
                style={{ fontFamily: FONT_SANS }}
                fontSize={15.5}
                fontWeight={500}
              >
                {config.hotSub}
              </text>
            </motion.g>
          </motion.g>

          {/* Финальная вспышка */}
          {state.hot && !reduced ? (
            <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
              <motion.circle
                cx={config.hot.x}
                cy={config.hot.y}
                r={HOT_R}
                fill="none"
                stroke="var(--red)"
                strokeWidth={3}
                style={CENTER}
                initial={{ opacity: 0.9, scale: 1 }}
                animate={{ opacity: 0, scale: 3.1 }}
                transition={{ duration: 0.85, ease: EASE_OUT }}
              />
              {SPARKS.map((p, i) => (
                <motion.circle
                  key={i}
                  cx={config.hot.x}
                  cy={config.hot.y}
                  r={i % 2 ? 2.4 : 3.4}
                  fill="var(--red)"
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{ x: p.x, y: p.y, opacity: 0 }}
                  transition={{ duration: 0.75, ease: EASE_OUT }}
                />
              ))}
            </g>
          ) : null}

          {/* Всплывающие «+XP» */}
          <AnimatePresence>
            {float ? (
              <motion.g
                key={float.id}
                style={{ pointerEvents: 'none' }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: -8 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
              >
                <text
                  x={float.x}
                  y={float.y}
                  textAnchor="middle"
                  fill="var(--red)"
                  style={{ fontFamily: FONT_MONO }}
                  fontSize={14.5}
                  fontWeight={700}
                >
                  {float.text}
                </text>
              </motion.g>
            ) : null}
          </AnimatePresence>
        </svg>
      </div>

      {story ? (
        <div className="mt-4 rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] px-4 py-3 md:px-5">
          <span className="home-eyebrow !text-[9.5px] !text-[var(--hc-accent)]">
            {state.hot
              ? 'Горячий узел'
              : `Станция ${pad(state.passed)} · ${NODES[state.passed - 1].name} — ${NODES[state.passed - 1].img}`}
          </span>
          <p className="mt-1 font-serif text-[16px] font-medium leading-snug text-[var(--hc-ink)] md:text-[17px]">{story}</p>
        </div>
      ) : null}

      <RewardSeal show={state.hot} title={config.sealTitle} sub={config.sealSub} xp={state.xp} stars={stars} />
      <FigFooter text={notice ?? hint} showReset={showReset} onReset={reset} caption={caption} />
    </div>
  );
}

export default MotionChain;
