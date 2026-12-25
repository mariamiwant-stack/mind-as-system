/* Motion tokens + small helpers shared across the app. */

export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_INOUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

export const MOTION = {
  fast: 0.12,
  base: 0.2,
  medium: 0.3,
  slow: 0.6,
  reveal: 0.9,
  stagger: 0.055,
} as const;

export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/* ---------- View Transitions API (theme reveal) ---------- */
type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

export function withThemeReveal(origin: { x: number; y: number } | null, fn: () => void): void {
  const doc = document as ViewTransitionDoc;
  if (prefersReducedMotion() || typeof doc.startViewTransition !== 'function') {
    fn();
    return;
  }
  const root = document.documentElement;
  if (origin) {
    root.style.setProperty('--vt-x', `${Math.round(origin.x)}px`);
    root.style.setProperty('--vt-y', `${Math.round(origin.y)}px`);
  }
  root.classList.add('vt-theme');
  const cleanup = () => root.classList.remove('vt-theme');
  try {
    const t = doc.startViewTransition(() => fn());
    t.finished.then(cleanup, cleanup);
    window.setTimeout(cleanup, 900);
  } catch {
    cleanup();
    fn();
  }
}

/* ---------- WebAudio: tiny synthesized seal thud (no assets) ---------- */
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

export function playThud(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const t = ctx.currentTime + 0.01;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(94, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.12);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.22);

    // short noise burst for the "paper stamp" texture
    const len = Math.floor(ctx.sampleRate * 0.045);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const ng = ctx.createGain();
    ng.gain.value = 0.14;
    src.connect(ng);
    ng.connect(ctx.destination);
    src.start(t);
  } catch {
    /* audio unavailable — silent fallback */
  }
}

export function playTick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const t = ctx.currentTime + 0.005;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.035, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  } catch {
    /* ignore */
  }
}
