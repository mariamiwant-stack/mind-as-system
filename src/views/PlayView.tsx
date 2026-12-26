import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../state/AppContext';
import type { Seal } from '../lib/storage';
import { StampCeremony } from '../components/StampCeremony';
import {
  ARROW_SVG,
  BACK_SVG,
  CHECK_SVG,
  ICONS,
  LESSONS,
  PLAY_STEPS,
  SEAL_SVG,
  SEAL_ICONS,
} from '../data/content';
import { cn } from '../lib/utils';
import { RawSvg } from '../components/fx';
import { LessonFigure } from '../components/figures/LessonFigure';
import { CompactHero } from '../components/CompactHero';
import { PageFooter } from '../components/PageFooter';
import { lessonHeroImg, lessonHeroMeta } from '../data/lessonHero';
import { ChecklistBlock, DemoBlock, QuizBlock, ScienceBlock, TasksBlock, TheoryBlock } from './lesson-parts';

const CLOCK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

const STEPS_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';

export default function PlayView({ lessonId }: { lessonId: number }) {
  const app = useApp();
  const { lessons, updateLesson, finishLesson, seals, nextLessonId, toast } = app;
  const lesson = LESSONS[lessonId] ?? LESSONS[5];
  const state = lessons[lesson.number] ?? { tasks: {}, check: {}, finished: false, step: 0, quiz: {} };
  const step = Math.min(state.step || 0, 3);
  const finished = !!state.finished;
  const curStep = finished ? 4 : step;
  const nextN = nextLessonId(lesson.number);
  const pendingSeal = seals.find((s) => s.status === 'earned');
  const bodyRef = useRef<HTMLDivElement>(null);
  const dirRef = useRef(1);
  const [stampTarget, setStampTarget] = useState<Seal | null>(null);

  const meta = lessonHeroMeta(lesson);
  const heroLines = meta.lines.filter((l): l is string => !!l);
  const mod = String(lesson.module).padStart(2, '0');
  const num = lesson.number === 0 ? '0' : String(lesson.number).padStart(2, '0');

  const goStep = (i: number) => {
    const s = Math.max(0, Math.min(3, i));
    dirRef.current = s >= step ? 1 : -1;
    updateLesson(lesson.number, (prev) => ({ ...prev, step: s }));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (bodyRef.current) bodyRef.current.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const onFinish = () => {
    if (finished) return;
    finishLesson(lesson.number);
    goStep(0);
    if (bodyRef.current) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [lesson.number]);

  return (
    <div className="home-cinema play-page">
      <CompactHero
        image={lessonHeroImg(lesson.number)}
        eyebrow={`Пошаговый режим · Урок ${num}`}
        lines={heroLines}
        sub={`${lesson.xp} XP · ${lesson.minutes} минут · 4 шага`}
        slogan={meta.slogan}
        credits="Теория · Разбор · Практика · Чек-лист"
        actions={[
          { label: 'Открыть урок целиком', href: `#/lesson/${lesson.number}`, primary: true },
          { label: 'К курсу', href: '#/' },
        ]}
        tiles={[
          { icon: ICONS.star, text: `${lesson.xp} XP` },
          { icon: CLOCK_SVG, text: `${lesson.minutes} минут` },
          { icon: STEPS_SVG, text: '4 шага' },
        ]}
      />

      <div className="container-x relative z-10 pb-2 pt-12 md:pt-16">
        <div className="mx-auto w-full max-w-[1240px]">
          {/* Хлебные крошки */}
          <nav className="flex flex-wrap items-center justify-between gap-4" aria-label="Навигация по уроку">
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
              <a
                href={`#/lesson/${lesson.number}`}
                className="font-mono text-[11px] uppercase tracking-[.12em] text-[var(--hc-muted)] transition-colors hover:text-[var(--hc-ink)]"
              >
                Модуль {mod} · {lesson.moduleTitle}
              </a>
              <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                /
              </span>
              <a
                href={`#/lesson/${lesson.number}`}
                className="font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
              >
                Урок {lesson.number}
              </a>
            </div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
              {finished ? 'Урок пройден' : `Шаг ${step + 1} из 4`}
            </span>
          </nav>

          {/* Шаги урока */}
          <ol className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 md:mt-10 md:gap-4" aria-label="Шаги урока">
            {PLAY_STEPS.map((s, i) => {
              const done = i < curStep;
              const isCur = i === curStep;
              return (
                <li key={s.n}>
                  <button
                    type="button"
                    onClick={() => (finished ? undefined : goStep(i))}
                    aria-current={isCur ? 'step' : undefined}
                    className={cn(
                      'play-step flex min-h-[64px] w-full items-center gap-3 rounded-[16px] border px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]',
                      isCur ? 'play-step--current' : done ? 'play-step--done' : 'play-step--todo',
                    )}
                  >
                    <span className="font-mono text-[12px] font-semibold tabular-nums text-[var(--hc-accent)]">
                      {s.n}
                    </span>
                    <span className="text-[12px] font-semibold uppercase tracking-[.08em] md:text-[13px]">
                      {s.name}
                    </span>
                    {done ? (
                      <span className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--ok)] text-white">
                        <RawSvg svg={CHECK_SVG} className="h-3 w-3" />
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>

          <div ref={bodyRef} className="mx-auto max-w-[880px] scroll-mt-24 py-10 md:py-14">
            {finished ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="seal-orb mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full border border-[var(--hc-line-2)] text-[var(--hc-ink)]">
                  <RawSvg svg={SEAL_SVG} className="h-14 w-14" />
                </div>
                <p className="home-eyebrow !text-[var(--hc-accent)]">
                  Урок {num} · {lesson.moduleTitle}
                </p>
                <h1 className="mt-3 font-serif text-[clamp(32px,4vw,52px)] font-semibold leading-[1.02] tracking-[-.03em] text-[var(--hc-ink)]">
                  Урок пройден
                </h1>
                <p className="mt-4 font-mono text-[14px] text-[var(--hc-ink-2)] md:text-[15px]">
                  +{lesson.xp} XP · Модуль {lesson.module}, {lesson.moduleDone} из {lesson.moduleTotal}
                </p>
                <span className="mt-6 block h-[3px] w-12 rounded-full bg-[var(--hc-accent)]" aria-hidden="true" />

                <section className="lesson-next-card mt-9 rounded-[20px] p-6 md:p-8" aria-label="Следующий шаг">
                  <div className="grid items-center gap-6 md:grid-cols-[1fr_auto] md:gap-8">
                    <div>
                      <p className="home-eyebrow !text-[var(--hc-accent)]">Следующий шаг</p>
                      <h3 className="mt-2.5 font-serif text-[24px] font-semibold tracking-[-.01em] text-[var(--hc-ink)] md:text-[28px]">
                        {lesson.next.title}
                      </h3>
                      <p className="mt-3 max-w-[56ch] text-[15.5px] leading-relaxed text-[var(--hc-ink-2)]">
                        {lesson.next.desc}
                      </p>
                      <p className="mt-3 font-mono text-[12.5px] text-[var(--hc-muted)]">
                        {lesson.next.xp} XP · {lesson.next.minutes} мин
                      </p>
                    </div>
                    <div className="hidden rounded-2xl border border-[var(--hc-line)] bg-[var(--hc-card-2)] p-4 md:block">
                      <LessonFigure
                        lesson={lesson}
                        compact
                        mode="raw"
                        className="w-[200px]"
                      />
                    </div>
                  </div>
                </section>

                <div className="mt-9 flex flex-wrap items-center gap-5">
                  {pendingSeal ? (
                    <button
                      type="button"
                      onClick={() => setStampTarget(pendingSeal)}
                      className="inline-flex h-12 items-center gap-2.5 rounded-full border border-[var(--hc-accent)] px-6 text-[14.5px] font-semibold text-[var(--hc-accent)] transition-colors hover:bg-[var(--hc-card-2)]"
                    >
                      <RawSvg svg={SEAL_ICONS[pendingSeal.icon] || SEAL_SVG} className="h-5 w-5" />
                      Вручить печать · {pendingSeal.name}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      if (nextN) window.location.hash = `#/lesson/${nextN}`;
                      else toast((lesson.next ? lesson.next.title : 'Следующий шаг') + ' — следующий шаг');
                    }}
                    className="lesson-finish inline-flex h-12 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-7 text-[15px] font-semibold text-white"
                  >
                    Перейти к следующему
                    <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" />
                  </button>
                  <a
                    href="#/"
                    className="inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
                  >
                    <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                    Вернуться к курсу
                  </a>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={step}
                initial={{ opacity: 0, x: dirRef.current * 26 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="home-eyebrow !text-[var(--hc-accent)]">
                  Шаг {String(step + 1).padStart(2, '0')} · Урок {num} · {lesson.moduleTitle}
                </p>
                <h1 className="mt-3 font-serif text-[clamp(32px,4vw,52px)] font-semibold leading-[1.02] tracking-[-.03em] text-[var(--hc-ink)]">
                  {PLAY_STEPS[step].name}
                </h1>
                <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed text-[var(--hc-ink-2)]">
                  {lesson.title}
                </p>

                <div className="mt-8 md:mt-10">
                  {step === 0 ? <TheoryBlock lesson={lesson} /> : null}
                  {step === 1 ? <DemoBlock lesson={lesson} /> : null}
                  {step === 2 ? (
                    <>
                      <TasksBlock lesson={lesson} lessonId={lesson.number} />
                      <QuizBlock lessonNumber={lesson.number} />
                    </>
                  ) : null}
                  {step === 3 ? (
                    <>
                      <ChecklistBlock lesson={lesson} lessonId={lesson.number} />
                      <ScienceBlock lesson={lesson} className="mt-12" />
                    </>
                  ) : null}
                </div>

                <div className="mt-12 flex flex-col gap-4 border-t border-[var(--hc-line)] pt-8 sm:flex-row sm:items-center sm:justify-between">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={() => goStep(step - 1)}
                      className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
                    >
                      <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                      Назад
                    </button>
                  ) : (
                    <span />
                  )}
                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={() => goStep(step + 1)}
                      className="lesson-finish inline-flex h-12 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-7 text-[15px] font-semibold text-white"
                    >
                      Далее
                      <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onFinish}
                      className="home-btn-primary inline-flex h-12 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-7 text-[15px] font-semibold text-white"
                    >
                      Завершить урок · +{lesson.xp} XP
                      <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" />
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <PageFooter />

      <StampCeremony
        seal={stampTarget}
        open={!!stampTarget}
        onOpenChange={(o) => {
          if (!o) setStampTarget(null);
        }}
      />
    </div>
  );
}
