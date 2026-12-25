import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../state/AppContext';
import { SEAL_ICONS, SEAL_SVG } from '../data/content';
import type { Seal } from '../lib/storage';
import { fmtDate } from '../lib/utils';
import { EASE_OUT, playThud, prefersReducedMotion } from '../lib/motion';
import { Dialog, DialogContent } from './ui';
import { InkSpecks } from './motion';
import { RawSvg } from './fx';
import { cn } from '../lib/utils';

const HOLD_MS = 800;

/**
 * Seal ceremony: press & hold (pointer or Space/Enter) to fill the pressure ring,
 * then the stamp lands with a synthesized thud, ink halo, specks and haptic tick.
 * With reduced motion a single click/tap stamps immediately.
 */
export function StampCeremony({
  seal,
  open,
  onOpenChange,
}: {
  seal: Seal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { profile, stampSeal, toast } = useApp();
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [gotAt, setGotAt] = useState<string | null>(null);
  const raf = useRef(0);
  const timer = useRef(0);
  const startRef = useRef(0);
  const holding = useRef(false);
  const doneRef = useRef(false);

  // reset when the dialog opens for another seal
  useEffect(() => {
    if (open) {
      setProgress(0);
      setDone(false);
      setGotAt(null);
      doneRef.current = false;
      holding.current = false;
    }
    return () => {
      cancelAnimationFrame(raf.current);
      window.clearTimeout(timer.current);
      holding.current = false;
    };
  }, [open, seal?.id]);

  const complete = useCallback(() => {
    if (!seal || doneRef.current) return;
    doneRef.current = true;
    holding.current = false;
    cancelAnimationFrame(raf.current);
    window.clearTimeout(timer.current);
    setProgress(1);
    setDone(true);
    const stamped = stampSeal(seal.id);
    setGotAt(stamped?.gotAt || null);
    playThud(profile.sfx !== false);
    try {
      if (navigator.vibrate) navigator.vibrate(12);
    } catch {
      /* ignore */
    }
    toast('Печать вручена: «' + seal.name + '»');
  }, [seal, stampSeal, profile.sfx, toast]);

  const tick = useCallback(() => {
    if (!holding.current || doneRef.current) return;
    const p = Math.min(1, (performance.now() - startRef.current) / HOLD_MS);
    setProgress(p);
    if (p >= 1) {
      complete();
      return;
    }
    raf.current = requestAnimationFrame(tick);
  }, [complete]);

  const startHold = useCallback(() => {
    if (!seal || doneRef.current || holding.current) return;
    if (prefersReducedMotion()) {
      complete();
      return;
    }
    holding.current = true;
    startRef.current = performance.now();
    // Timer is the authoritative completion (rAF can be throttled in background tabs);
    // rAF drives the visual pressure ring.
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => complete(), HOLD_MS);
    raf.current = requestAnimationFrame(tick);
  }, [seal, complete, tick]);

  const cancelHold = useCallback(() => {
    if (doneRef.current) return;
    holding.current = false;
    cancelAnimationFrame(raf.current);
    window.clearTimeout(timer.current);
    setProgress(0);
  }, []);

  const R = 46;
  const C = 2 * Math.PI * R;
  const icon = seal ? SEAL_ICONS[seal.icon] || SEAL_SVG : SEAL_SVG;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[460px] overflow-hidden text-center"
        title={seal ? `Вручение печати «${seal.name}»` : 'Вручение печати'}
        description="Зажми кнопку, чтобы поставить печать"
      >
        {seal ? (
          <>
            <span className="eyebrow block">Вручение печати</span>

            <div className="relative mx-auto my-6 flex h-36 w-36 items-center justify-center">
              <AnimatePresence>
                {done ? (
                  <>
                    <span className="stamp-halo pointer-events-none absolute inset-0 rounded-full border-2 border-accent" aria-hidden="true" />
                    <InkSpecks burst={done} />
                  </>
                ) : null}
              </AnimatePresence>
              <motion.div
                className={cn(
                  'relative flex h-28 w-28 items-center justify-center rounded-full border',
                  done ? 'border-accent bg-paper text-accent-ink shadow-[0_0_0_4px_var(--glow)]' : 'border-dashed border-line-3 text-ink',
                )}
                animate={done ? { scale: [1.18, 0.94, 1.04, 1], rotate: [0, -5, 3, 0] } : { scale: 1, rotate: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
              >
                <RawSvg svg={icon} className="h-12 w-12" />
              </motion.div>
            </div>

            <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em]">{seal.name}</h2>
            <p className="mx-auto mt-2 max-w-[32ch] text-base leading-relaxed text-ink-2">{seal.cond}</p>

            {!done ? (
              <>
                <p className="mt-6 text-sm text-muted" id="stamp-hint">
                  Нажми и держи, чтобы поставить печать
                </p>
                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    aria-label="Зажми, чтобы поставить печать"
                    aria-describedby="stamp-hint"
                    className="relative flex h-24 w-24 items-center justify-center rounded-full bg-paper-2 text-accent-ink outline-none transition-transform select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--red)] active:scale-95"
                    onPointerDown={(e) => {
                      if (e.button !== undefined && e.button !== 0) return;
                      try {
                        e.currentTarget.setPointerCapture(e.pointerId);
                      } catch {
                        /* ignore */
                      }
                      e.preventDefault();
                      startHold();
                    }}
                    onPointerUp={cancelHold}
                    onPointerCancel={cancelHold}
                    onLostPointerCapture={cancelHold}
                    onKeyDown={(e) => {
                      if (e.key !== ' ' && e.key !== 'Enter') return;
                      e.preventDefault();
                      if (!e.repeat) startHold();
                    }}
                    onKeyUp={(e) => {
                      if (e.key !== ' ' && e.key !== 'Enter') return;
                      e.preventDefault();
                      cancelHold();
                    }}
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    <svg viewBox="0 0 104 104" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                      <circle cx="52" cy="52" r={R} fill="none" stroke="var(--line)" strokeWidth="2.5" />
                      <circle
                        cx="52"
                        cy="52"
                        r={R}
                        fill="none"
                        stroke="var(--red)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={C}
                        strokeDashoffset={C * (1 - progress)}
                        className="stamp-ring"
                      />
                    </svg>
                    <RawSvg svg={icon} className="h-9 w-9" />
                  </button>
                </div>
              </>
            ) : (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE_OUT }}>
                <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[.14em] text-[var(--ok)]">
                  Получено{gotAt ? ` · ${fmtDate(gotAt)}` : ''}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="stamp-done-btn mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-ink px-6 text-sm font-semibold text-paper hover:bg-[var(--red-deep)] hover:text-white"
                >
                  Готово
                </button>
              </motion.div>
            )}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
