import { cn } from '../lib/utils';
import { FerzinLabLogo } from './FerzinLabLogo';

/* Подпись «developed by ferzinlab» для футеров: текст + логотип один в один с фирменного знака. */
export function FerzinLabCredit({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="font-mono text-[9.5px] font-semibold tracking-[.14em] text-[var(--hc-ink-2)]">developed by</span>
      <FerzinLabLogo className="h-[14px] w-auto shrink-0 text-[var(--hc-ink)]" />
    </span>
  );
}
