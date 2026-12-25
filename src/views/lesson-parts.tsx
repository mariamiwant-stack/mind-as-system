import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../state/AppContext';
import { CHECK_SVG, QUIZ, type Lesson } from '../data/content';
import { cn } from '../lib/utils';
import { RawSvg } from '../components/fx';
import { LessonFigure } from '../components/figures/LessonFigure';
import { ForgettingCurve } from '../components/figures/ForgettingCurve';
import { EASE_OUT, playTick } from '../lib/motion';

export function TheoryBlock({ lesson }: { lesson: Lesson }) {
  return (
    <div>
      <p className="max-w-[64ch] text-[17px] leading-[1.65] text-[var(--hc-ink-2)] md:text-[18px]">{lesson.theory.lead}</p>
      {lesson.theory.body.map((p, i) => (
        <p key={i} className="mt-4 max-w-[64ch] text-[16px] leading-[1.75] text-[var(--hc-ink)] md:mt-5 md:text-[16.5px]">
          {p}
        </p>
      ))}
      <div className="lesson-callout mt-8 max-w-[64ch] rounded-r-[18px] border-l-[3px] border-[var(--hc-accent)] px-6 py-5 md:mt-10 md:px-7 md:py-6">
        <span className="home-eyebrow !text-[var(--hc-accent)]">Запомни</span>
        <p className="mt-2.5 text-[16px] leading-[1.65] text-[var(--hc-ink)] md:text-[16.5px]">{lesson.theory.note}</p>
      </div>
    </div>
  );
}

export function DemoBlock({ lesson }: { lesson: Lesson }) {
  return (
    <div>
      <div className="lesson-demo-card rounded-[20px] p-6 md:p-7">
        <span className="home-eyebrow !text-[var(--hc-accent)]">{lesson.demo.lab}</span>
        <ol className="mt-4 flex list-none flex-col gap-3 md:mt-5 md:gap-3.5">
          {lesson.demo.steps.map((s, i) => (
            <li
              key={i}
              className="grid grid-cols-[26px_1fr] items-start gap-2.5 text-[15px] leading-[1.65] text-[var(--hc-ink)] md:text-[15.5px]"
            >
              <span className="pt-[0.2em] font-mono text-[11.5px] font-semibold tabular-nums text-[var(--hc-accent)]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </div>

      <figure className="lesson-figure mt-6 rounded-[20px] p-5 md:mt-7 md:p-7">
        {lesson.number === 1 ? (
          <ForgettingCurve className="mx-auto w-full max-w-[760px]" />
        ) : (
          <LessonFigure
            lesson={lesson}
            caption={lesson.demo.figCap}
            className="mx-auto w-full max-w-[900px]"
          />
        )}
      </figure>
    </div>
  );
}

export function TasksBlock({ lesson, lessonId }: { lesson: Lesson; lessonId: number }) {
  const { lessons, updateLesson, profile } = useApp();
  const state = lessons[lessonId];
  const toggle = (i: number) => {
    updateLesson(lessonId, (prev) => ({
      ...prev,
      tasks: { ...prev.tasks, [i]: !prev.tasks[i] },
    }));
    playTick(profile.sfx !== false);
  };
  const done = lesson.tasks.filter((_, i) => state?.tasks[i]).length;
  return (
    <div>
      <ul className="flex list-none flex-col gap-3 md:gap-4" role="list">
        {lesson.tasks.map((tk, i) => {
          const on = !!state?.tasks[i];
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-pressed={on}
                className="lesson-task group grid w-full grid-cols-[30px_1fr_28px] items-start gap-3.5 rounded-[18px] px-5 py-5 text-left transition-[background-color,border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)] md:grid-cols-[38px_1fr_32px] md:gap-5 md:px-7 md:py-7"
              >
                <span className="pt-1 font-mono text-[12.5px] font-semibold tabular-nums text-[var(--hc-accent)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      'block font-serif text-[17px] font-semibold leading-snug tracking-[-.01em] text-[var(--hc-ink)] md:text-[18px]',
                      on && 'text-[var(--hc-ink-2)]',
                    )}
                  >
                    {tk.title}
                  </span>
                  <span className="mt-2 block text-[15px] leading-[1.6] text-[var(--hc-ink-2)] md:text-[15.5px]">
                    {tk.desc}
                  </span>
                  <span className="mt-2 block text-[13.5px] leading-relaxed text-[var(--hc-muted)] md:text-[14px]">
                    {tk.crit}
                  </span>
                </span>
                <motion.span
                  className={cn(
                    'mt-0.5 flex h-[26px] w-[26px] items-center justify-center rounded-[7px] border transition-colors duration-300 md:h-[28px] md:w-[28px]',
                    on
                      ? 'border-transparent bg-[var(--hc-accent)] text-white'
                      : 'border-[var(--hc-line-2)] text-transparent group-hover:border-[var(--hc-ink)]',
                  )}
                  animate={on ? { scale: [1, 1.25, 1], rotate: [0, -7, 0] } : { scale: 1, rotate: 0 }}
                  transition={{ duration: 0.32, ease: EASE_OUT }}
                >
                  <RawSvg svg={CHECK_SVG} className="h-4 w-4" />
                </motion.span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 font-mono text-[12.5px] text-[var(--hc-muted)]" role="status" aria-live="polite">
        Отмечено {done} из {lesson.tasks.length}
      </p>
    </div>
  );
}

export function QuizBlock({ lessonNumber }: { lessonNumber: number }) {
  const { lessons, updateLesson, profile } = useApp();
  const quiz = QUIZ[lessonNumber] || [];
  const state = lessons[lessonNumber];
  const answers = state?.quiz || {};
  const ok = quiz.reduce((n, item, qi) => n + (answers[qi] === item.a ? 1 : 0), 0);

  if (!quiz.length) return null;

  const answer = (qi: number, oi: number) => {
    if (answers[qi] !== undefined) return;
    updateLesson(lessonNumber, (prev) => ({
      ...prev,
      quiz: { ...prev.quiz, [qi]: oi },
    }));
    playTick(profile.sfx !== false);
  };

  return (
    <div className="mt-14 border-t border-[var(--hc-line)] pt-10 md:mt-16 md:pt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <span className="home-eyebrow !text-[var(--hc-accent)]">Проверь себя</span>
        <span className="font-mono text-[13px] tabular-nums text-[var(--hc-ink-2)]" aria-live="polite">
          Верно {ok} из {quiz.length}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-3">
        {quiz.map((item, qi) => {
          const ans = answers[qi];
          const answered = ans !== undefined;
          const isRight = answered && ans === item.a;
          return (
            <article key={qi} className="lesson-quiz-card flex flex-col rounded-[20px] p-6 md:p-7">
              <p className="font-serif text-[18px] font-semibold leading-snug tracking-[-.005em] text-[var(--hc-ink)] md:text-[19px]">
                {item.q}
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                {item.opts.map((opt, oi) => {
                  const right = answered && oi === item.a;
                  const wrongPick = answered && oi === ans && oi !== item.a;
                  const dim = answered && !right && !wrongPick;
                  return (
                    <motion.button
                      key={oi}
                      type="button"
                      disabled={answered}
                      onClick={() => answer(qi, oi)}
                      className={cn(
                        'lesson-opt flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-[14.5px] leading-relaxed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]',
                        !answered && 'border-[var(--hc-line)] hover:border-[var(--hc-ink)]',
                        right && 'lesson-opt--right border-[var(--ok)] font-semibold text-[var(--hc-ink)]',
                        wrongPick && 'border-[var(--err-text)] font-semibold text-[var(--err-text)]',
                        dim && 'border-[var(--hc-line)] text-[var(--hc-muted)] opacity-70',
                      )}
                      animate={
                        wrongPick
                          ? { x: [0, -5, 5, -3, 3, 0] }
                          : right
                            ? { scale: [1, 1.015, 1] }
                            : { x: 0, scale: 1 }
                      }
                      transition={{ duration: 0.4, ease: EASE_OUT }}
                    >
                      <span
                        className={cn(
                          'mt-[.32em] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-colors',
                          right
                            ? 'border-[var(--ok)] bg-[var(--ok)] text-white'
                            : wrongPick
                              ? 'border-[var(--err-text)]'
                              : 'border-[var(--hc-line-2)]',
                        )}
                        aria-hidden="true"
                      >
                        {right ? <RawSvg svg={CHECK_SVG} className="h-3 w-3" /> : null}
                      </span>
                      <span className="min-w-0">{opt}</span>
                    </motion.button>
                  );
                })}
              </div>
              <AnimatePresence initial={false}>
                {answered ? (
                  <motion.p
                    key="why"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="status"
                    tabIndex={-1}
                    className={cn(
                      'mt-4 text-[14px] font-semibold leading-relaxed',
                      isRight ? 'text-[var(--hc-ink-2)]' : 'text-[var(--err-text)]',
                    )}
                  >
                    {isRight ? 'Верно. ' : 'Не так. '}
                    {item.why}
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function ChecklistBlock({ lesson, lessonId }: { lesson: Lesson; lessonId: number }) {
  const { lessons, updateLesson } = useApp();
  const state = lessons[lessonId];
  const toggle = (i: number) => {
    updateLesson(lessonId, (prev) => ({
      ...prev,
      check: { ...prev.check, [i]: !prev.check[i] },
    }));
  };
  const done = lesson.checklist.filter((_, i) => state?.check[i]).length;
  return (
    <div>
      <ul className="flex list-none flex-col" role="list">
        {lesson.checklist.map((c, i) => {
          const on = !!state?.check[i];
          return (
            <li key={i} className="border-b border-[var(--hc-line)]">
              <label className="flex cursor-pointer items-start gap-3.5 py-4 text-[16px] leading-[1.55] text-[var(--hc-ink)] md:text-[16.5px]">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(i)}
                  className="mt-[.28em] h-[22px] w-[22px] shrink-0 cursor-pointer accent-[var(--hc-accent)]"
                />
                <span className={cn(on && 'text-[var(--hc-ink-2)]')}>{c}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 font-mono text-[12.5px] text-[var(--hc-muted)]" role="status" aria-live="polite">
        Отмечено {done} из {lesson.checklist.length}
      </p>
    </div>
  );
}

export function ScienceBlock({ lesson, className }: { lesson: Lesson; className?: string }) {
  return (
    <div className={className}>
      <span className="home-eyebrow !text-[var(--hc-accent)]">Научная опора</span>
      <ul className="mt-4 flex list-none flex-col gap-3.5">
        {lesson.science.map((s, i) => (
          <li key={i} className="flex gap-3 text-[14.5px] leading-[1.65] text-[var(--hc-ink-2)]">
            <span className="mt-[.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--hc-accent)]" aria-hidden="true" />
            <span>{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
