import { DATA, LESSONS, ST_LEVELS } from '../data/content';
import { stLevelInfo } from '../lib/utils';
import { useApp } from '../state/AppContext';
import { Reveal, usePrefersReducedMotion } from '../components/fx';
import { AboutHero } from '../components/about/AboutHero';
import {
  AbilityChip,
  AboutFooter,
  LevelLadder,
  LogicBar,
  ModuleCard,
  SourcesList,
  StatCard,
  StepCard,
} from '../components/about/parts';

const SOURCES = [
  'Эббингауз (1885) — кривая забывания.',
  'Крейк и Локхарт (1972) — глубина обработки.',
  'Миллер (1956) — рабочая память 7±2.',
  'Саймонс и Шабрис (1999) — «невидимая горилла».',
  'Леруа (2009) — остаточное внимание.',
  'Пайвио (1971) — двойное кодирование.',
  'фон Ресторфф (1933) — эффект необычности.',
  'Шепард (1967) — образная память.',
  'Бауэр и Кларк (1969) — связный рассказ.',
  'McCarty (1980) — мнемоника для имён и лиц.',
  'О’Киф (1971) — клетки места.',
  'Maguire et al. (2003) — МРТ мнемонистов.',
  'Выготский и Лурия (1930-е) — опосредованное запоминание.',
  'Тульвинг и Томсон (1973) — специфичность кодирования.',
  'Dresler et al. (2017) — 40 дней тренировки метода мест.',
];

const LESSON_STEPS: [string, string][] = [
  ['01 Теория.', 'Главное в трёх абзацах и выноска «Запомни».'],
  ['02 Разбор.', 'Пример «вслух» и схема, по которой видно, как работает приём.'],
  ['03 Практика.', 'Три задания с критерием и «Проверь себя» — три вопроса с разбором ответа.'],
  ['04 Чек-лист.', 'Короткая проверка, что навык действительно освоен.'],
];

const ABILITIES = [
  'Запоминать списки и порядок — с дворцом памяти.',
  'Числа, даты и коды — через числовые коды.',
  'Имена и лица — через образ и звук.',
  'Структуру выступлений и текстов — через цепочки и сторителлинг.',
  'Повторять системно — через интервальное повторение.',
  'Быстрее осваивать новый материал.',
];

const TIME_STATS: [string, string][] = [
  ['15 мин', 'один урок'],
  ['≈ 3 часа', 'весь курс'],
  ['3–5 мин', 'тренажёры в день'],
];

export default function AboutView() {
  const { profile } = useApp();
  const reduced = usePrefersReducedMotion();

  const modules = DATA.modules;
  const modulesCount = modules.length;
  const lessonsTotal = DATA.lessonsTotal;
  const openLessons = Object.keys(LESSONS).length;
  const currentLevel = stLevelInfo(profile.xp).i;

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    // Native smooth scrolling does not advance in a background tab — jump instantly there.
    const smooth = !reduced && document.visibilityState === 'visible';
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  };

  const badges: string[] = [`${modulesCount} модулей`, `${lessonsTotal} уроков`, `${openLessons} открыто`, '15 минут / урок'];

  return (
    <div className="home-cinema about-page">
      <AboutHero
        modules={modulesCount}
        lessonsTotal={lessonsTotal}
        openLessons={openLessons}
        onProgram={() => scrollTo('about-program')}
        onSources={() => scrollTo('about-sources')}
      />

      <div className="container-x relative z-10 pb-2 pt-10 md:pt-12">
        {/* ---------- 01 · Что это ---------- */}
        <section aria-labelledby="about-what-title" className="about-section">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <Reveal>
                <p className="home-eyebrow !text-[var(--hc-accent)]">01 · Что это</p>
                <h2
                  id="about-what-title"
                  className="mt-2 font-serif text-[30px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[38px]"
                >
                  Что это
                </h2>
              </Reveal>
              <Reveal delay={0.06}>
                <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.7] text-[var(--hc-ink-2)] md:text-[16px]">
                  «Mind as system» — курс техник запоминания: в каждом уроке теория, разбор, практика и чек-лист.
                  Пять тренажёров и дневник помогают закрепить навык, а всё приложение работает офлайн: прогресс
                  хранится только в браузере.
                </p>
              </Reveal>
              <Reveal delay={0.12}>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {badges.map((b) => (
                    <span key={b} className="about-badge">
                      {b}
                    </span>
                  ))}
                  <span className="about-badge about-badge--accent">Офлайн</span>
                </div>
              </Reveal>
            </div>
            <div className="lg:col-span-5">
              <Reveal delay={0.08}>
                <p className="text-[15px] leading-[1.7] text-[var(--hc-ink-2)] md:text-[16px]">
                  Уровни растут по XP: Новичок → Уверенный → Продвинутый → Эксперт → Автомат. Каждому уровню
                  соответствует римская цифра от I до V.
                </p>
              </Reveal>
              <LevelLadder levels={ST_LEVELS} current={currentLevel} />
            </div>
          </div>
        </section>

        {/* ---------- 02 · Программа ---------- */}
        <section
          id="about-program"
          aria-labelledby="about-program-title"
          className="about-section mt-12 scroll-mt-24 border-t border-[var(--hc-line)] pt-8 lg:mt-16 lg:pt-10"
        >
          <Reveal>
            <p className="home-eyebrow !text-[var(--hc-accent)]">02 · Программа</p>
            <h2
              id="about-program-title"
              className="mt-2 font-serif text-[30px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[38px]"
            >
              Программа
            </h2>
          </Reveal>

          <ul className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6" role="list">
            {modules.map((m, i) => (
              <ModuleCard key={m.n} m={m} index={i} />
            ))}
          </ul>

          <Reveal delay={0.05}>
            <LogicBar modules={modules} />
          </Reveal>
        </section>

        {/* ---------- 03 · Как устроен урок + 04 · Сколько времени ---------- */}
        <div className="about-section mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          <section aria-labelledby="about-method-title" className="lg:col-span-7">
            <Reveal>
              <p className="home-eyebrow !text-[var(--hc-accent)]">03 · Методика</p>
              <h2
                id="about-method-title"
                className="mt-2 font-serif text-[30px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[38px]"
              >
                Как устроен урок
              </h2>
            </Reveal>
            <ol className="mt-5 grid grid-cols-2 gap-2.5 xl:grid-cols-4" role="list">
              {LESSON_STEPS.map(([title, text], i) => (
                <StepCard key={title} title={title} text={text} index={i} />
              ))}
            </ol>
            <Reveal delay={0.08}>
              <p className="mt-4 text-[12.5px] text-[var(--hc-muted)] md:text-[13px]">
                В каждом уроке — блок «Научная опора» со ссылками на исследования.
              </p>
            </Reveal>
          </section>

          <section aria-labelledby="about-time-title" className="lg:col-span-5">
            <Reveal>
              <p className="home-eyebrow !text-[var(--hc-accent)]">04 · Сколько времени</p>
              <h2
                id="about-time-title"
                className="mt-2 font-serif text-[30px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[38px]"
              >
                Сколько времени
              </h2>
            </Reveal>
            <ul className="mt-5 grid grid-cols-3 gap-2.5 md:gap-3" role="list">
              {TIME_STATS.map(([value, label], i) => (
                <StatCard key={value} value={value} label={label} index={i} />
              ))}
            </ul>
            <Reveal delay={0.08}>
              <p className="mt-4 text-[13.5px] leading-relaxed text-[var(--hc-ink-2)]">
                Учись в своём темпе: прогресс сохраняется сам.
              </p>
            </Reveal>
          </section>
        </div>

        {/* ---------- 05 · Что ты сможешь + 06 · Источники ---------- */}
        <div className="about-section mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          <section aria-labelledby="about-abilities-title" className="lg:col-span-6">
            <Reveal>
              <p className="home-eyebrow !text-[var(--hc-accent)]">05 · Что ты сможешь</p>
              <h2
                id="about-abilities-title"
                className="mt-2 font-serif text-[30px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[38px]"
              >
                Что ты сможешь
              </h2>
            </Reveal>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2" role="list">
              {ABILITIES.map((a, i) => (
                <AbilityChip key={a} text={a} index={i} />
              ))}
            </ul>
          </section>

          <section id="about-sources" aria-labelledby="about-sources-title" className="scroll-mt-24 lg:col-span-6">
            <Reveal>
              <p className="home-eyebrow !text-[var(--hc-accent)]">06 · Источники</p>
              <h2
                id="about-sources-title"
                className="mt-2 font-serif text-[30px] font-semibold tracking-[-.02em] text-[var(--hc-ink)] md:text-[38px]"
              >
                Источники
              </h2>
            </Reveal>
            <Reveal delay={0.06}>
              <SourcesList sources={SOURCES} />
              <p className="mt-3 text-[12px] text-[var(--hc-muted)]">
                Полные формулировки — в блоках «Научная опора» каждого урока.
              </p>
              <p className="mt-2 text-right text-[11.5px] text-[var(--hc-muted)] md:text-[12px]">
                Курс образовательный и не заменяет консультацию специалиста.
              </p>
            </Reveal>
          </section>
        </div>
      </div>

      <AboutFooter />
    </div>
  );
}
