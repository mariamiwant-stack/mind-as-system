import { useApp } from '../state/AppContext';
import { ARROW_SVG, CHECK_SVG, LESSONS } from '../data/content';
import { cn } from '../lib/utils';
import { Dialog, DialogContent } from './ui';
import { RawSvg } from './fx';

/**
 * «Карта дворца» — full-screen-ish overlay listing the 9 available lessons as palace locations.
 * Opened from the header button or with the K key; Esc / overlay click / lesson click closes it.
 */
export function PalaceMap({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { lessonStatus, recommendedLessonId } = useApp();
  const ids = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[880px] p-6 md:p-8"
        title="Карта дворца"
        description="Девять локаций курса: открой нужный урок"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow mb-2 block">Навигация · клавиша K</span>
            <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em] md:text-4xl">Карта дворца</h2>
            <p className="mt-2 max-w-[52ch] text-sm text-ink-2 md:text-base">
              Девять локаций курса. Текущая — с красной меткой; пройденные отмечены галочкой.
            </p>
          </div>
          <span className="hidden font-mono text-xs text-muted sm:block">
            {ids.length} локаций · 9 уроков
          </span>
        </div>

        <ol className="grid gap-2 sm:grid-cols-3">
          {ids.map((n) => {
            const L = LESSONS[n];
            if (!L) return null;
            const st = lessonStatus(n);
            const isCurrent = n === recommendedLessonId;
            return (
              <li key={n}>
                <a
                  href={`#/lesson/${n}`}
                  onClick={() => onOpenChange(false)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={cn(
                    'group flex h-full flex-col rounded-xl border p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink',
                    st === 'done' && 'border-line bg-paper-2/50',
                    st === 'current' && 'border-accent bg-paper shadow-[0_0_0_3px_var(--glow-2)]',
                    st === 'soon' && 'border-line bg-paper hover:bg-paper-2/50',
                  )}
                >
                  <span className="flex items-center justify-between">
                    <span className="font-mono text-xs tabular-nums text-muted">
                      {String(n).padStart(2, '0')} · Модуль {L.module}
                    </span>
                    {st === 'done' ? (
                      <RawSvg svg={CHECK_SVG} className="h-3.5 w-3.5 text-ink" />
                    ) : isCurrent ? (
                      <span className="h-2.5 w-2.5 rounded-[2px] bg-accent" aria-label="текущий урок" />
                    ) : (
                      <span className="h-3 w-3 rounded-full border border-line-3" aria-hidden="true" />
                    )}
                  </span>
                  <span className="mt-2 font-serif text-lg font-semibold leading-tight tracking-[-0.01em] text-ink">
                    {L.title.replace(/^Урок\s+\d+\.\s*/, '')}
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-2 text-xs text-muted">
                    <span>{L.moduleTitle}</span>
                    <RawSvg svg={ARROW_SVG} className="h-4 w-4 text-ink transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </a>
              </li>
            );
          })}
        </ol>

        <p className="mt-5 text-xs text-muted">
          Esc — закрыть. Уроки 10–12 откроются по мере прохождения курса.
        </p>
      </DialogContent>
    </Dialog>
  );
}
