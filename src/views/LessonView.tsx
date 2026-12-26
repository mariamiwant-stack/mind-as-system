import { useEffect, useState } from 'react';
import type { Ref } from 'react';
import { useApp } from '../state/AppContext';
import { ARROW_SVG, BACK_SVG, CHECK_SVG, DATA, LESSONS, TOC_ITEMS, type Lesson } from '../data/content';
import { cn } from '../lib/utils';
import { RawSvg, Reveal, usePrefersReducedMotion } from '../components/fx';
import { ReadingThread } from '../components/motion';
import { LessonHero } from '../components/lesson/LessonHero';
import {
  LessonAside,
  LessonFooter,
  NextStepCard,
  useRevealPlay,
} from '../components/lesson/parts';
import { lessonHeroImg, lessonHeroMeta } from '../data/lessonHero';
import { ChecklistBlock, DemoBlock, QuizBlock, ScienceBlock, TasksBlock, TheoryBlock } from './lesson-parts';

const CLOCK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

const shortTitle = (l: Lesson) => l.title.replace(/^Урок\s+\d+\.\s*/, '').trim();

export default function LessonView({ lessonId }: { lessonId: number }) {
  const app = useApp();
  const { lessons, finishLesson, doneCount, pct, moduleDoneCount, lessonStatus, recommendedLessonId, prevLessonId, nextLessonId, toast } =
    app;
  const lesson = LESSONS[lessonId] ?? LESSONS[5];
  const state = lessons[lesson.number];
  const finished = !!state?.finished;
  const [activeSec, setActiveSec] = useState('sec-theory');
  const [focusMode, setFocusMode] = useState(false);
  const reduced = usePrefersReducedMotion();
  const pbar = useRevealPlay();

  const prevN = prevLessonId(lesson.number);
  const nextN = nextLessonId(lesson.number);
  const rec = recommendedLessonId;
  const modDone = moduleDoneCount(DATA.modules[lesson.module - 1]);

  /* Active section follows the scroll */
  useEffect(() => {
    const ids = TOC_ITEMS.map((t) => t.id);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!('IntersectionObserver' in window) || !els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) setActiveSec(en.target.id);
        }
      },
      { rootMargin: '-18% 0px -72% 0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [lesson.number]);

  useEffect(() => {
    setActiveSec('sec-theory');
  }, [lesson.number]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveSec(id);
    // Native smooth scrolling does not advance in a background tab — jump instantly there.
    const smooth = !reduced && document.visibilityState === 'visible';
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  };

  const onFinish = () => {
    if (finished) return;
    finishLesson(lesson.number);
  };

  const meta = lessonHeroMeta(lesson);
  const heroSrc = lessonHeroImg(lesson.number);
  const isCurrent = lessonStatus(lesson.number) === 'current';
  const mod = String(lesson.module).padStart(2, '0');
  const num = lesson.number === 0 ? '0' : String(lesson.number).padStart(2, '0');

  const sectionHead = (n: string, title: string, id?: string) => (
    <div className="flex items-baseline gap-3">
      <span className="font-mono text-[13px] font-bold tabular-nums text-[var(--hc-accent)]">{n}</span>
      <h2
        id={id}
        className="font-serif text-[30px] font-semibold tracking-[-.015em] text-[var(--hc-ink)] md:text-[33px]"
      >
        {title}
      </h2>
    </div>
  );

  return (
    <div className="home-cinema lesson-page">
      <LessonHero
        heroSrc={heroSrc}
        module={lesson.module}
        moduleTitle={lesson.moduleTitle}
        number={lesson.number}
        xp={lesson.xp}
        minutes={lesson.minutes}
        lines={meta.lines}
        tag={meta.tag}
        slogan={meta.slogan}
        doneCount={doneCount}
        lessonsTotal={DATA.lessonsTotal}
        onStart={() => scrollTo('sec-theory')}
      />

      <div className="container-x relative z-10 pb-2 pt-12 md:pt-16">
        <div className="mx-auto w-full max-w-[1240px]">
          {/* ---------- Хлебные крошки + «Режим чтения» ---------- */}
          <nav className="flex flex-wrap items-center justify-between gap-4" aria-label="Навигация по курсу">
            <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
              <a
                href="#/"
                className="inline-flex items-center gap-2 font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
              >
                <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                Курс
              </a>
              <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[.12em] text-[var(--hc-muted)]">
                Модуль {mod} · {lesson.moduleTitle}
              </span>
              <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[var(--hc-ink)]">Урок {lesson.number}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setFocusMode((v) => !v)}
                aria-pressed={focusMode}
                className={cn(
                  'inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[12.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]',
                  focusMode
                    ? 'border-transparent bg-[#1b2440] text-white'
                    : 'border-[var(--hc-line-2)] bg-[var(--hc-card)] text-[var(--hc-ink-2)] hover:border-[var(--hc-ink)] hover:text-[var(--hc-ink)]',
                )}
              >
                <span className="raw-svg block h-[15px] w-[15px]">
                  <span
                    dangerouslySetInnerHTML={{
                      __html:
                        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 015.5 4H10a2 2 0 012 2v13a2 2 0 00-2-2H4z"/><path d="M20 5.5A1.5 1.5 0 0018.5 4H14a2 2 0 00-2 2v13a2 2 0 012-2h6z"/></svg>',
                    }}
                  />
                </span>
                {focusMode ? 'Выйти из режима чтения' : 'Режим чтения'}
              </button>
              <span className="hidden font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)] sm:inline">
                Урок {num} / {DATA.lessonsTotal}
              </span>
            </div>
          </nav>

          {/* ---------- Шапка урока ---------- */}
          <header className="mt-8 grid items-end gap-10 border-b border-[var(--hc-line)] pb-8 md:mt-10 md:pb-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="home-eyebrow !text-[var(--hc-accent)]">
                Модуль {mod} · {lesson.moduleTitle}
              </p>
              <h1 className="mt-3 text-balance font-serif text-[clamp(34px,4.2vw,56px)] font-semibold leading-[1.02] tracking-[-.03em] text-[var(--hc-ink)]">
                {lesson.title}
              </h1>
              <p className="mt-5 max-w-[62ch] text-[19px] leading-[1.6] text-[var(--hc-ink-2)] md:mt-6 md:text-[20px]">
                {lesson.lead}
              </p>
              <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12.5px] text-[var(--hc-ink-2)] md:text-[13px]">
                <RawSvg svg={CLOCK_SVG} className="h-4 w-4 text-[var(--hc-muted)]" />
                <span>{lesson.xp} XP</span>
                <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                  ·
                </span>
                <span>{lesson.minutes} мин</span>
                <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                  ·
                </span>
                <span>{lesson.tech}</span>
                {finished ? (
                  <>
                    <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ok)]">
                      <RawSvg svg={CHECK_SVG} className="h-3.5 w-3.5" />
                      пройден
                    </span>
                  </>
                ) : null}
              </p>
            </div>
            <div ref={pbar.ref as Ref<HTMLDivElement>} className="flex flex-col items-start lg:col-span-4 lg:items-end">
              <div className="font-mono text-[44px] font-bold leading-none tracking-tight text-[var(--hc-ink)] md:text-[52px]">
                <span className="text-[var(--hc-accent)]">{doneCount}</span>
                <span className="px-1.5 font-normal text-[var(--hc-muted)]">/</span>
                <span>{DATA.lessonsTotal}</span>
              </div>
              <div className="mt-4 h-2 w-full max-w-[260px] overflow-hidden rounded-full bg-[var(--hc-line)]" aria-hidden="true">
                <i
                  className={cn('block h-full rounded-full bg-[linear-gradient(90deg,#ffb067,#ff6a3d)]', pbar.play && 'diary-bar-x')}
                  style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
                />
              </div>
              <span className="mt-3 font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                Прогресс курса · {pct}%
              </span>
            </div>
          </header>

          {/* ---------- Тело: основная колонка + сайдбар ---------- */}
          <div className={cn('mt-10 grid gap-10 md:mt-14 xl:gap-14', focusMode ? 'lg:grid-cols-1' : 'lg:grid-cols-12')}>
            <main
              id="lesson-main"
              className={cn('relative min-w-0', focusMode ? 'mx-auto w-full max-w-[840px]' : 'lg:col-span-8')}
            >
              <ReadingThread targetId="lesson-main" />

              <div className="flex flex-col gap-20 md:gap-24 lg:gap-28">
                {/* 01 Теория + 02 Разбор: у живой схемы — вся ширина колонки */}
                <div className="grid grid-cols-1 gap-16 md:gap-20">
                  <Reveal>
                    <section id="sec-theory" aria-labelledby="sec-theory-title" className="scroll-mt-28">
                      {sectionHead('01', 'Теория', 'sec-theory-title')}
                      <div className="mt-7 md:mt-8">
                        <TheoryBlock lesson={lesson} />
                      </div>
                    </section>
                  </Reveal>

                  <Reveal delay={0.06}>
                    <section id="sec-demo" aria-labelledby="sec-demo-title" className="scroll-mt-28">
                      {sectionHead('02', 'Разбор', 'sec-demo-title')}
                      <div className="mt-7 md:mt-8">
                        <DemoBlock lesson={lesson} />
                      </div>
                    </section>
                  </Reveal>
                </div>

                {/* 03 Практика (задания + «Проверь себя») */}
                <Reveal>
                  <section id="sec-practice" aria-labelledby="sec-practice-title" className="scroll-mt-28">
                    {sectionHead('03', 'Практика', 'sec-practice-title')}
                    <div className="mt-7 md:mt-8">
                      <TasksBlock lesson={lesson} lessonId={lesson.number} />
                      <QuizBlock lessonNumber={lesson.number} />
                    </div>
                  </section>
                </Reveal>

                {/* 04 Чек-лист + Научная опора */}
                <Reveal>
                  <section id="sec-check" aria-labelledby="sec-check-title" className="scroll-mt-28">
                    {sectionHead('04', 'Чек-лист', 'sec-check-title')}
                    <div className="mt-7 grid gap-12 md:mt-8 lg:grid-cols-12 xl:gap-14">
                      <div className="lg:col-span-6">
                        <ChecklistBlock lesson={lesson} lessonId={lesson.number} />
                      </div>
                      <div className="lg:col-span-6">
                        <ScienceBlock lesson={lesson} />
                      </div>
                    </div>
                  </section>
                </Reveal>
              </div>

              {/* ---------- Нижний ряд ---------- */}
              <div className="mt-16 border-t border-[var(--hc-line)] pt-8 md:mt-20 md:pt-10">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-[14px]">
                    {prevN !== null ? (
                      <a
                        href={`#/lesson/${prevN}`}
                        aria-label={`Предыдущий урок: ${LESSONS[prevN].title}`}
                        className="inline-flex items-center gap-2 font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
                      >
                        <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                        Урок {prevN} · {shortTitle(LESSONS[prevN])}
                      </a>
                    ) : (
                      <span
                        aria-disabled="true"
                        className="inline-flex items-center gap-2 font-semibold text-[var(--hc-muted)]"
                      >
                        <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                        Предыдущий урок
                      </span>
                    )}

                    <a
                      href={`#/lesson/${lesson.number}/play`}
                      className="group inline-flex items-center gap-2 font-semibold text-[var(--hc-accent)] transition-opacity hover:opacity-80"
                    >
                      Пройти по шагам
                      <RawSvg
                        svg={ARROW_SVG}
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    </a>

                    {nextN ? (
                      <a
                        href={`#/lesson/${nextN}`}
                        aria-label={`Следующий урок: ${LESSONS[nextN].title}`}
                        className="inline-flex items-center gap-2 font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
                      >
                        Урок {nextN} · {shortTitle(LESSONS[nextN])}
                        <RawSvg
                          svg={ARROW_SVG}
                          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                        />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toast('Следующий шаг — впереди')}
                        className="inline-flex items-center gap-2 font-semibold text-[var(--hc-muted)] transition-colors hover:text-[var(--hc-ink-2)]"
                      >
                        Следующий урок
                        <RawSvg svg={ARROW_SVG} className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {finished ? (
                    <span className="inline-flex items-center gap-2.5 text-[16px] font-semibold text-[var(--ok)]">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--ok-soft)]">
                        <RawSvg svg={CHECK_SVG} className="h-4 w-4" />
                      </span>
                      Урок пройден
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={onFinish}
                      className="lesson-finish inline-flex h-12 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-7 text-[15px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--hc-paper)]"
                    >
                      Завершить урок · +{lesson.xp} XP
                      <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" />
                    </button>
                  )}
                </div>

                {finished ? <NextStepCard lesson={lesson} nextN={nextN} /> : null}
              </div>
            </main>

            {!focusMode ? (
              <LessonAside
                tocItems={TOC_ITEMS}
                activeSec={activeSec}
                onSelect={scrollTo}
                doneCount={doneCount}
                lessonsTotal={DATA.lessonsTotal}
                pct={pct}
                moduleN={lesson.module}
                modDone={modDone}
                moduleTotal={lesson.moduleTotal}
                isCurrent={isCurrent}
                rec={rec}
                barPlay={pbar.play}
              />
            ) : null}
          </div>
        </div>
      </div>

      <LessonFooter />
    </div>
  );
}
