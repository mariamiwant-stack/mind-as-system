import { useEffect } from 'react';
import { TorchBeam } from './torchBeam';

/*
 * Монтируется один раз в корне приложения.
 * Запускается только на устройствах с точным указателем (мышь) и при отсутствии
 * prefers-reduced-motion; на тач-устройствах и при reduced-motion — ничего не делает.
 */
export function TorchBeamCursor() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    let beam: TorchBeam | null = null;
    try {
      beam = new TorchBeam();
      beam.start();
    } catch {
      beam = null;
    }
    return () => {
      beam?.destroy();
      beam = null;
    };
  }, []);
  return null;
}
