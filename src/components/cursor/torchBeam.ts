/*
 * «Тёплый луч фонарика» (dark) и «Солнечный зайчик» (light) — canvas-курсор для
 * кинематографичных тёмных hero-экранов и для светлой бумажной темы.
 *
 * Один <canvas> fixed inset-0, pointer-events: none, z-index 70, aria-hidden.
 * Canvas 2D: 'lighter' + CSS screen (dark) / 'source-over' (light).
 * Единый rAF-цикл, физика time-corrected (k = 1 − exp(−dt / tau)), пулы без аллокаций.
 *
 * Зоны задаются атрибутом data-cursor-light="dark" | "light":
 *   dark  — тёмный hero (.hero-cinema, .games-hero, ...);
 *   light — светлая бумажная тема (корень приложения); если у html data-theme="dark",
 *           зона light автоматически рисуется как dark.
 * Всё вне зон (порталы модалок на body) не подсвечивается.
 */

export type TorchBeamOptions = {
  hideNativeCursor?: boolean;
  zIndex?: number;
};

type Mode = 'dark' | 'light';
type ZoneMode = Mode | 'off';

type Stop = readonly [number, string, number];

type FlarePal = {
  alpha: number;
  bloomA: number;
  bloom: string;
  streak: string;
  streakMid: string;
  streakEnd: string;
  ray: string;
  ring: string;
  ghostA: string;
  ghostB: string;
  sparks: string[];
  gravity: number;
  drag: number;
};

type ModePalette = {
  radiusIdle: number;
  radiusHover: number;
  radiusPress: number;
  coreR: number;
  cone: string;
  core: readonly Stop[];
  mote: string;
  rim: string;
  flare: FlarePal;
};

const MODES: Record<Mode, ModePalette> = {
  dark: {
    radiusIdle: 205,
    radiusHover: 150,
    radiusPress: 126,
    coreR: 26,
    cone: '255,190,120',
    core: [
      [0, '255,244,227', 0.95],
      [0.4, '255,206,150', 0.42],
      [0.78, '255,190,124', 0.1],
      [1, '255,180,110', 0],
    ],
    mote: '255,232,198',
    rim: '255,226,176',
    flare: {
      alpha: 1,
      bloomA: 0.28,
      bloom: '255,206,150',
      streak: '255,226,180',
      streakMid: '255,255,255',
      streakEnd: '255,180,110',
      ray: '255,236,200',
      ring: '255,215,160',
      ghostA: '155,216,255',
      ghostB: '199,166,255',
      sparks: ['255,220,168', '255,170,90', '255,200,120'],
      gravity: -20,
      drag: 3,
    },
  },
  light: {
    radiusIdle: 195,
    radiusHover: 146,
    radiusPress: 120,
    coreR: 24,
    cone: '255,170,100',
    core: [
      [0, '255,204,146', 0.72],
      [0.42, '255,158,90', 0.3],
      [0.78, '255,150,82', 0.06],
      [1, '255,150,80', 0],
    ],
    mote: '214,150,60',
    rim: '255,122,69',
    flare: {
      alpha: 0.85,
      bloomA: 0.2,
      bloom: '255,150,90',
      streak: '255,190,120',
      streakMid: '255,140,80',
      streakEnd: '255,170,110',
      ray: '255,150,90',
      ring: '255,130,70',
      ghostA: '111,168,255',
      ghostB: '199,166,255',
      sparks: ['255,122,69', '231,178,74', '111,168,255', '255,154,108'],
      gravity: 140,
      drag: 3,
    },
  },
};

const HOVER_SELECTOR = 'a, button, [role="button"], [data-cursor-hover], summary, label, select';
const MOTE_COUNT = 26;
const FLARE_COUNT = 8;
const SPARK_COUNT = 80;
const SPARKS_PER_CLICK = 14;

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const easeInQuad = (p: number) => p * p;
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function makeGlowSprite(rgb: string): HTMLCanvasElement {
  const S = 32;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    grad.addColorStop(0, `rgba(${rgb},1)`);
    grad.addColorStop(0.35, `rgba(${rgb},0.75)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
  }
  return c;
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

function drawRay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ang: number,
  len: number,
  hw: number,
  rgb: string,
  alpha: number,
) {
  if (len <= 0.5 || alpha <= 0.003) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const g = ctx.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.35, `rgba(${rgb},${alpha * 0.55})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -hw);
  ctx.lineTo(len, 0);
  ctx.lineTo(0, hw);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

type Flare = { active: boolean; x: number; y: number; t0: number; mode: Mode };

type Spark = {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
  size: number;
  sprite: number;
  mode: Mode;
  g: number;
  drag: number;
};

type Mote = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  freq: number;
  phase: number;
};

type HoverRect = { x: number; y: number; w: number; h: number; r: number };

export class TorchBeam {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private opts: Required<TorchBeamOptions>;
  private raf = 0;
  private running = false;
  private destroyed = false;

  // viewport
  private w = 0;
  private h = 0;
  private dpr = 1;
  private needResize = true;
  private ro: ResizeObserver | null = null;

  // pointer & zones
  private tx = -1000;
  private ty = -1000;
  private prevTx = -1000;
  private prevTy = -1000;
  private hasPrev = false;
  private hasPointer = false;
  private inside = false;
  private zone: ZoneMode = 'off';
  private lastMode: Mode = 'dark';
  private zoneDirty = false;
  private editable = false;

  // presence fade 0..1
  private vid = 0;

  // smoothed state
  private cx = -1000;
  private cy = -1000;
  private bx = -1000;
  private by = -1000;
  private vx = 0;
  private vy = 0;
  private dirX = 1;
  private dirY = 0;
  private ang = 0;
  private radius = 330;
  private stretch = 1;
  private charge = 0;
  private pressed = false;
  private downX = 0;
  private downY = 0;
  private downAt = 0;
  private idle = 0;
  private dim = 1;
  private time = 0;

  // hover
  private hoverEl: Element | null = null;
  private hoverRect: HoverRect | null = null;
  private hoverShow = 0;
  private hoverDirty = false;

  // frame scheduling: сон при нулевой видимости, прореживание в глубоком покое
  private sleeping = false;
  private skip = 0;
  private speed = 0;

  // pools
  private motes: Mote[] = [];
  private flares: Flare[] = [];
  private sparks: Spark[] = [];
  private moteSprites: Record<Mode, HTMLCanvasElement>;
  private sparkSprites: Record<Mode, HTMLCanvasElement[]>;

  private lastT = 0;
  private lastRecheck = 0;
  private dirty = false;
  // адаптивное качество: если кадры стабильно тяжёлые — снижаем DPR и число пылинок
  private lowPower = false;
  private slowAcc = 0;
  private slowFrames = 0;
  private slowHits = 0;
  private warmTimer = 0;

  constructor(options: TorchBeamOptions = {}) {
    this.opts = { hideNativeCursor: options.hideNativeCursor ?? false, zIndex: options.zIndex ?? 70 };
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-hidden', 'true');
    this.canvas.setAttribute('data-torch-beam', '');
    const s = this.canvas.style;
    s.position = 'fixed';
    s.left = '0';
    s.top = '0';
    s.width = '100%';
    s.height = '100%';
    s.pointerEvents = 'none';
    s.zIndex = String(this.opts.zIndex);
    // обычное наложение: mix-blend-mode на весь экран заставлял браузер
    // пересмешивать всю страницу каждый кадр (заметный вклад в подвисания)
    s.mixBlendMode = 'normal';
    s.display = 'block';
    const ctx = this.canvas.getContext('2d', { alpha: true });
    if (!ctx) throw new Error('TorchBeam: Canvas 2D is not supported');
    this.ctx = ctx;
    document.body.appendChild(this.canvas);

    this.moteSprites = { dark: makeGlowSprite(MODES.dark.mote), light: makeGlowSprite(MODES.light.mote) };
    this.sparkSprites = {
      dark: MODES.dark.flare.sparks.map(makeGlowSprite),
      light: MODES.light.flare.sparks.map(makeGlowSprite),
    };

    for (let i = 0; i < MOTE_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 0.42;
      this.motes.push({
        x: Math.cos(a) * r * 200,
        y: Math.sin(a) * r * 200,
        vx: (Math.random() * 2 - 1) * 13,
        vy: (Math.random() * 2 - 1) * 13,
        size: 0.7 + Math.random() * 1.7,
        alpha: 0.15 + Math.random() * 0.55,
        freq: 0.4 + Math.random() * 1,
        phase: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < FLARE_COUNT; i++) this.flares.push({ active: false, x: 0, y: 0, t0: 0, mode: 'dark' });
    for (let i = 0; i < SPARK_COUNT; i++) {
      this.sparks.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        born: 0,
        life: 1,
        size: 2,
        sprite: 0,
        mode: 'dark',
        g: 0,
        drag: 3,
      });
    }
  }

  start() {
    if (this.running || this.destroyed) return;
    this.running = true;
    this.lastT = 0;
    this.sleeping = false;
    this.skip = 0;
    this.attach();
    this.raf = requestAnimationFrame(this.frame);
    // Прогрев: один раз рисуем все эффекты (пользователь этого не видит), чтобы Skia/GPU
    // заранее скомпилировали шейдеры и пайплайны. Иначе самые первые движения мыши
    // дают «ступеньки» на компиляции (в headless — до нескольких сотен мс).
    if (typeof setTimeout !== 'undefined') {
      this.warmTimer = setTimeout(this.warmup, 900) as unknown as number;
    }
  }

  private warmup = () => {
    this.warmTimer = 0;
    if (this.destroyed || !this.running) return;
    if (this.hasPointer || document.hidden) return;
    this.needResize = true;
    this.resize();
    const now = performance.now();
    const prev = {
      vid: this.vid, cx: this.cx, cy: this.cy, bx: this.bx, by: this.by,
      hoverShow: this.hoverShow, hoverRect: this.hoverRect, radius: this.radius, dim: this.dim, time: this.time,
    };
    this.vid = 1;
    this.cx = 400; this.cy = 300; this.bx = 400; this.by = 300;
    this.radius = 205; this.dim = 1; this.time = 0.7;
    this.hoverShow = 1;
    this.hoverRect = { x: 340, y: 250, w: 120, h: 90, r: 14 };
    for (const mode of ['dark', 'light'] as Mode[]) {
      this.spawnFlare(400, 300);
      for (const f of this.flares) if (f.active) f.t0 = now - 150;
      for (const s of this.sparks) if (s.active) s.born = now - 80;
      this.draw(now, mode, MODES[mode], 700);
    }
    this.clear();
    for (const f of this.flares) f.active = false;
    for (const s of this.sparks) s.active = false;
    this.vid = prev.vid; this.cx = prev.cx; this.cy = prev.cy; this.bx = prev.bx; this.by = prev.by;
    this.hoverShow = prev.hoverShow; this.hoverRect = prev.hoverRect; this.radius = prev.radius;
    this.dim = prev.dim; this.time = prev.time;
  };

  stop() {
    if (!this.running) return;
    this.running = false;
    this.sleeping = false;
    this.skip = 0;
    if (this.warmTimer) {
      clearTimeout(this.warmTimer);
      this.warmTimer = 0;
    }
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.detach();
    this.clear();
  }

  /** Разбудить цикл (после сна) и пересчитать скорость без скачка из «старого» prev-положения */
  private wake() {
    if (!this.running || this.destroyed) return;
    if (this.sleeping) {
      this.sleeping = false;
      this.skip = 0;
      this.lastT = 0;
      this.prevTx = this.tx;
      this.prevTy = this.ty;
      this.vx = 0;
      this.vy = 0;
      this.dirX = 0;
      this.dirY = 0;
    }
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  destroy() {
    if (this.destroyed) return;
    this.stop();
    this.destroyed = true;
    this.canvas.remove();
  }

  /* ---------------------------------------------------------------- listeners */

  private attach() {
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this.onPointerDown, { passive: true, capture: true });
    window.addEventListener('pointerup', this.onPointerUp, { passive: true, capture: true });
    window.addEventListener('pointercancel', this.onPointerCancel, { passive: true, capture: true });
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('scroll', this.onScroll, { passive: true, capture: true });
    window.addEventListener('resize', this.onResize, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
    document.documentElement.addEventListener('pointerleave', this.onDocLeave, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(this.onResize);
      this.ro.observe(document.documentElement);
    }
  }

  private detach() {
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerdown', this.onPointerDown, { capture: true } as EventListenerOptions);
    window.removeEventListener('pointerup', this.onPointerUp, { capture: true } as EventListenerOptions);
    window.removeEventListener('pointercancel', this.onPointerCancel, { capture: true } as EventListenerOptions);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('scroll', this.onScroll, { capture: true } as EventListenerOptions);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibility);
    document.documentElement.removeEventListener('pointerleave', this.onDocLeave);
    if (this.ro) {
      this.ro.disconnect();
      this.ro = null;
    }
    if (this.opts.hideNativeCursor) document.documentElement.style.cursor = '';
  }

  private onResize = () => {
    this.needResize = true;
    this.wake();
  };

  private onScroll = () => {
    // перепроверка зоны/цели под курсором выполняется в тике не чаще раза в ~90 мс
    this.zoneDirty = true;
    this.wake();
  };

  private onWindowBlur = () => {
    this.inside = false;
  };

  private onVisibility = () => {
    if (document.visibilityState === 'hidden') this.inside = false;
    else this.wake();
  };

  private onDocLeave = () => {
    this.inside = false;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    this.tx = e.clientX;
    this.ty = e.clientY;
    if (!this.hasPointer) {
      this.hasPointer = true;
      this.cx = this.tx;
      this.cy = this.ty;
      this.bx = this.tx;
      this.by = this.ty;
      this.prevTx = this.tx;
      this.prevTy = this.ty;
      this.hasPrev = true;
    }
    this.inside = true;
    this.idle = 0;
    const target = e.target instanceof Element ? e.target : null;
    this.updateZone(target);
    this.updateHover(target);
    this.editable = this.isEditable(target);
    this.wake();
  };

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 || e.pointerType === 'touch') return;
    const target = e.target instanceof Element ? e.target : null;
    const z = this.resolveZone(target);
    if (z === 'off') return;
    this.inside = true;
    this.tx = e.clientX;
    this.ty = e.clientY;
    if (!this.hasPointer) return;
    this.editable = this.isEditable(target);
    this.wake();
    if (this.editable) {
      this.pressed = false;
      return;
    }
    this.pressed = true;
    this.downX = e.clientX;
    this.downY = e.clientY;
    this.downAt = performance.now();
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.button !== 0 || e.pointerType === 'touch') return;
    const wasPressed = this.pressed;
    this.pressed = false;
    if (!wasPressed || !this.hasPointer) return;
    const target = e.target instanceof Element ? e.target : null;
    // drag / long press / text selection — no flare
    if (performance.now() - this.downAt > 650) return;
    if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > 10) return;
    if (this.resolveZone(target) === 'off' || this.isEditable(target)) return;
    this.spawnFlare(e.clientX, e.clientY);
  };

  private onPointerCancel = () => {
    this.pressed = false;
  };

  /* ------------------------------------------------------------------ helpers */

  private isEditable(el: Element | null): boolean {
    if (!el) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return (el as HTMLElement).isContentEditable === true;
  }

  private resolveZone(el: Element | null): ZoneMode {
    const z = el && el.closest ? el.closest('[data-cursor-light]') : null;
    if (!z) return 'off';
    const raw = z.getAttribute('data-cursor-light');
    if (raw === 'light') {
      // белая бумажная тема; в тёмной теме приложения бумага тёмная → рисуем луч фонарика
      return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }
    return 'dark';
  }

  private updateZone(el: Element | null) {
    const next = this.resolveZone(el);
    if (next !== this.zone) {
      const wasOff = this.zone === 'off';
      this.zone = next;
      if (next !== 'off') {
        this.lastMode = next;
        if (wasOff && this.hasPointer) {
          this.cx = this.tx;
          this.cy = this.ty;
          this.bx = this.tx;
          this.by = this.ty;
        }
      } else {
        this.hoverEl = null;
        this.hoverRect = null;
        this.hoverDirty = false;
      }
      if (this.opts.hideNativeCursor) {
        document.documentElement.style.cursor = next === 'off' ? '' : 'none';
      }
    }
  }

  private updateHover(el: Element | null) {
    const hit = el && el.closest ? el.closest(HOVER_SELECTOR) : null;
    if (hit !== this.hoverEl) {
      this.hoverEl = hit;
      if (!hit) this.hoverRect = null;
      this.hoverDirty = true;
      this.measureHover();
    }
  }

  private measureHover() {
    this.hoverDirty = false;
    const el = this.hoverEl;
    if (!el) {
      this.hoverRect = null;
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) {
      this.hoverRect = null;
      return;
    }
    let rad = 0;
    try {
      rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    } catch {
      rad = 0;
    }
    const radius = Math.max(0, Math.min(rad, r.height / 2, r.width / 2, 30));
    this.hoverRect = { x: r.left, y: r.top, w: r.width, h: r.height, r: radius };
  }

  private clear() {
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.dirty = false;
  }

  private resize() {
    this.needResize = false;
    const w = Math.max(1, document.documentElement.clientWidth || window.innerWidth);
    const h = Math.max(1, document.documentElement.clientHeight || window.innerHeight);
    // мягкое свечение не требует Retina-разрешения: 1.25x (в 3 раза меньше пикселей на 2x-экране),
    // в lowPower — 0.5x: мягкому лучу хватает, а растеризации в 2.25 раза меньше, чем при 0.75x
    const dpr = Math.min(window.devicePixelRatio || 1, this.lowPower ? 0.5 : 1.25);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.dirty = false;
  }

  /* -------------------------------------------------------------- simulation */

  private nextFlare(): Flare {
    let oldest: Flare | null = null;
    for (const f of this.flares) {
      if (!f.active) return f;
      if (!oldest || f.t0 < oldest.t0) oldest = f;
    }
    return oldest ?? this.flares[0];
  }

  private nextSpark(): Spark {
    let oldest: Spark | null = null;
    for (const s of this.sparks) {
      if (!s.active) return s;
      if (!oldest || s.born < oldest.born) oldest = s;
    }
    return oldest ?? this.sparks[0];
  }

  private spawnFlare(x: number, y: number) {
    const mode: Mode = this.zone === 'dark' ? 'dark' : this.zone === 'light' ? 'light' : this.lastMode;
    const pal = MODES[mode];
    const now = performance.now();
    const f = this.nextFlare();
    f.active = true;
    f.x = x;
    f.y = y;
    f.t0 = now;
    f.mode = mode;

    const spriteCount = this.sparkSprites[mode].length;
    for (let i = 0; i < SPARKS_PER_CLICK; i++) {
      const s = this.nextSpark();
      const a = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 210;
      s.active = true;
      s.x = x;
      s.y = y;
      s.vx = Math.cos(a) * spd;
      s.vy = Math.sin(a) * spd;
      s.born = now + i * 4;
      s.life = 0.45 + Math.random() * 0.45;
      s.size = 1.2 + Math.random() * 1.8;
      s.sprite = Math.floor(Math.random() * spriteCount);
      s.mode = mode;
      s.g = pal.flare.gravity;
      s.drag = pal.flare.drag;
    }
  }

  private updateMotes(dt: number) {
    const lim = this.radius * 0.42;
    const pull = (0.2 * this.hoverShow + 2.5 * this.charge) * dt;
    for (const m of this.motes) {
      m.x += (m.vx + this.vx * 0.05) * dt;
      m.y += (m.vy - 4 + this.vy * 0.05) * dt;
      if (pull > 0) {
        m.vx -= m.x * pull;
        m.vy -= m.y * pull;
      }
      const rr = Math.hypot(m.x, m.y);
      if (rr > lim && rr > 0) {
        const nx = m.x / rr;
        const ny = m.y / rr;
        const k = Math.min(1, dt * 2.2);
        m.vx += (-nx * 60 - m.vx) * k;
        m.vy += (-ny * 60 - m.vy) * k;
        if (rr > lim * 1.25) {
          m.x = nx * lim * 1.25;
          m.y = ny * lim * 1.25;
        }
      }
    }
  }

  private updateSparks(now: number, dt: number) {
    for (const s of this.sparks) {
      if (!s.active) continue;
      const age = (now - s.born) / 1000;
      if (age >= s.life) {
        s.active = false;
        continue;
      }
      const dragK = Math.exp(-s.drag * dt);
      s.vx *= dragK;
      s.vy = s.vy * dragK + s.g * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
  }

  /**
   * Планировщик кадра: в глубоком покое (луч виден, но указатель неподвижен,
   * нет нажатия/фларов/искр и hover-перехода) рисуем каждый 3-й кадр.
   * При нулевой видимости (vid === 0) цикл засыпает до ближайшего события.
   */
  private isDeepIdle(): boolean {
    if (this.vid < 0.999 || !this.inside || this.zone === 'off' || this.idle < 1.2) return false;
    if (this.speed > 5 || this.charge > 0.01 || this.pressed || this.hoverDirty) return false;
    if (Math.abs(this.tx - this.cx) > 0.4 || Math.abs(this.ty - this.cy) > 0.4) return false;
    if (Math.abs(this.tx - this.bx) > 0.4 || Math.abs(this.ty - this.by) > 0.4) return false;
    const hs = this.hoverEl && this.hoverRect ? 1 : 0;
    if (Math.abs(this.hoverShow - hs) > 0.01) return false;
    for (const f of this.flares) if (f.active) return false;
    for (const s of this.sparks) if (s.active) return false;
    return true;
  }

  private frame = (t: number) => {
    this.raf = 0;
    if (!this.running) return;
    if (this.isDeepIdle()) {
      this.skip = (this.skip + 1) % 3;
      if (this.skip !== 0) {
        this.raf = requestAnimationFrame(this.frame);
        return;
      }
    } else if (this.lowPower && this.vid > 0.01) {
      // низкий запас производительности: пока луч виден, рисуем через кадр (~30 Гц);
      // свечение мягкое, на глаз незаметно, а нагрузка на растеризацию вдвое ниже
      this.skip = (this.skip + 1) % 2;
      if (this.skip !== 0) {
        this.raf = requestAnimationFrame(this.frame);
        return;
      }
    } else if (this.skip !== 0) {
      this.skip = 0;
    }
    this.tick(t);
    if (this.running && !this.sleeping && !this.raf) this.raf = requestAnimationFrame(this.frame);
  };

  private tick(t: number) {
    const now = typeof t === 'number' && t > 0 ? t : performance.now();
    const rawDt = this.lastT ? (now - this.lastT) / 1000 : 1 / 60;
    let dt = rawDt;
    this.lastT = now;
    if (dt > 0.05) dt = 0.05;
    if (dt <= 0) dt = 0.0001;
    this.time += dt;

    // контроль плавности: только пока луч реально рисуется
    if (this.vid > 0.01) {
      // мгновенная реакция: пара «тяжёлых» кадров подряд — сразу экономный режим
      if (!this.lowPower && rawDt > 0.034) {
        this.slowHits++;
        if (this.slowHits >= 2) {
          this.lowPower = true;
          this.needResize = true;
        }
      }
      this.slowAcc += dt;
      this.slowFrames++;
      if (this.slowAcc >= 1.2) {
        const avg = this.slowAcc / this.slowFrames;
        this.slowAcc = 0;
        this.slowFrames = 0;
        if (!this.lowPower && avg > 0.026) {
          this.lowPower = true;
          this.needResize = true;
        }
      }
    } else {
      this.slowAcc = 0;
      this.slowFrames = 0;
      this.slowHits = 0;
    }

    if (this.needResize) this.resize();

    if (this.zoneDirty && this.hasPointer) {
      const since = now - this.lastRecheck;
      if (since > 90) {
        this.lastRecheck = now;
        this.zoneDirty = false;
        const el = document.elementFromPoint(this.tx, this.ty);
        this.updateZone(el);
        this.updateHover(el);
        this.editable = this.isEditable(el);
        if (this.hoverEl) this.hoverDirty = true;
      } else if (since < 0) {
        this.lastRecheck = now;
      }
    }
    if (this.hoverDirty) this.measureHover();

    const active = this.inside && this.zone !== 'off' && !document.hidden;
    if (active) this.vid = Math.min(1, this.vid + dt / 0.35);
    else this.vid = Math.max(0, this.vid - dt / 0.25);

    // velocity from target delta (time-corrected, clamped)
    let instVx = 0;
    let instVy = 0;
    if (this.hasPointer) {
      if (!this.hasPrev) {
        this.prevTx = this.tx;
        this.prevTy = this.ty;
        this.hasPrev = true;
      }
      instVx = (this.tx - this.prevTx) / dt;
      instVy = (this.ty - this.prevTy) / dt;
      const mag = Math.hypot(instVx, instVy);
      if (mag > 6000) {
        instVx = (instVx / mag) * 6000;
        instVy = (instVy / mag) * 6000;
      }
      this.prevTx = this.tx;
      this.prevTy = this.ty;
    }
    const kv = 1 - Math.exp(-dt / 0.07);
    this.vx += (instVx - this.vx) * kv;
    this.vy += (instVy - this.vy) * kv;
    const speed = Math.hypot(this.vx, this.vy);
    this.speed = speed;

    if (this.hasPointer) {
      const kc = 1 - Math.exp(-dt / 0.03);
      const kb = 1 - Math.exp(-dt / 0.085);
      this.cx += (this.tx - this.cx) * kc;
      this.cy += (this.ty - this.cy) * kc;
      this.bx += (this.tx - this.bx) * kb;
      this.by += (this.ty - this.by) * kb;
    }

    const kd = 1 - Math.exp(-dt / 0.13);
    this.dirX += (this.vx - this.dirX) * kd;
    this.dirY += (this.vy - this.dirY) * kd;
    if (Math.hypot(this.dirX, this.dirY) > 25) this.ang = Math.atan2(this.dirY, this.dirX);

    if (this.vid <= 0.0005) {
      this.vid = 0;
      if (this.dirty) this.clear();
      for (const f of this.flares) f.active = false;
      for (const s of this.sparks) s.active = false;
      this.charge = 0;
      this.pressed = false;
      this.hoverShow = 0;
      // луч погас — цикл засыпает до следующего pointermove/scroll/resize/visibility
      this.sleeping = true;
      return;
    }

    const mode: Mode = this.zone === 'dark' ? 'dark' : this.zone === 'light' ? 'light' : this.lastMode;
    const pal = MODES[mode];

    const cTarget = this.pressed && !this.editable ? 1 : 0;
    this.charge += (cTarget - this.charge) * (1 - Math.exp(-dt / (cTarget > this.charge ? 0.04 : 0.09)));

    let rTarget = pal.radiusIdle;
    if (this.hoverRect && this.hoverShow > 0.01) rTarget = pal.radiusHover;
    if (this.pressed || this.charge > 0.08) rTarget = pal.radiusPress;
    this.radius += (rTarget - this.radius) * (1 - Math.exp(-dt / 0.18));

    const stTarget = 1 + 0.22 * smoothstep(600, 1200, speed);
    this.stretch += (stTarget - this.stretch) * (1 - Math.exp(-dt / 0.12));

    if (speed < 25 && !this.pressed) this.idle += dt;
    else this.idle = 0;
    const dimTarget = this.idle > 2.5 ? 0.75 : 1;
    this.dim += (dimTarget - this.dim) * (1 - Math.exp(-dt / (dimTarget < this.dim ? 0.28 : 0.09)));

    const hTarget = this.hoverEl && this.hoverRect ? 1 : 0;
    this.hoverShow += (hTarget - this.hoverShow) * (1 - Math.exp(-dt / (hTarget > this.hoverShow ? 0.06 : 0.08)));
    if (hTarget === 0 && this.hoverShow < 0.002) this.hoverShow = 0;

    this.updateMotes(dt);
    this.updateSparks(now, dt);
    this.draw(now, mode, pal, speed);
  }

  /* ---------------------------------------------------------------- drawing */

  private draw(now: number, mode: Mode, pal: ModePalette, speed: number) {
    const ctx = this.ctx;
    const v = this.vid;
    const e = v * v * (3 - 2 * v); // smooth presence (вход 350 мс / выход 250 мс)
    const scaleVis = 0.85 + 0.15 * e;
    const visA = e;
    const editableDim = this.editable ? 0.5 : 1;
    const flicker = 1 + 0.01 * (Math.sin(this.time * 2 * Math.PI * 7.3) + Math.sin(this.time * 2 * Math.PI * 11.1));
    const brightness = (1 + 0.25 * this.charge) * flicker * this.dim;
    const breath = 1 + 0.03 * Math.sin((this.time * 2 * Math.PI) / 4.2);

    ctx.clearRect(0, 0, this.w, this.h);
    this.dirty = true;

    // магнит: фокус луча тянется к центру hover-цели не более чем на 24px
    let mox = 0;
    let moy = 0;
    if (this.hoverRect && this.hoverShow > 0.01) {
      const hx = this.hoverRect.x + this.hoverRect.w / 2;
      const hy = this.hoverRect.y + this.hoverRect.h / 2;
      mox = clamp(hx - this.bx, -24, 24) * this.hoverShow;
      moy = clamp(hy - this.by, -24, 24) * this.hoverShow;
    }
    const fx = this.bx + mox;
    const fy = this.by + moy;
    const R = Math.max(10, this.radius * breath * scaleVis);
    const baseA = Math.min(1, visA * editableDim);

    ctx.save();
    ctx.globalCompositeOperation = mode === 'dark' ? 'lighter' : 'source-over';

    /* 1. Конус вдоль движения (без ambient-облака вокруг) */
    const coneA = clamp(speed / 600, 0, 1);
    if (coneA > 0.01) {
      ctx.save();
      ctx.globalAlpha = baseA;
      ctx.translate(fx, fy);
      ctx.rotate(this.ang);
      ctx.scale(this.stretch, 1 / this.stretch);
      const len = 1.25 * R;
      const half = (15 * Math.PI) / 180;
      const gCone = ctx.createRadialGradient(0, 0, 0, 0, 0, len);
      gCone.addColorStop(0, `rgba(${pal.cone},${0.11 * coneA})`);
      gCone.addColorStop(0.55, `rgba(${pal.cone},${0.035 * coneA})`);
      gCone.addColorStop(1, `rgba(${pal.cone},0)`);
      ctx.fillStyle = gCone;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, len, -half, half);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    /* 2. Ядро */
    const coreR = Math.max(1, pal.coreR * (1 - 0.36 * this.charge) * scaleVis);
    ctx.save();
    ctx.globalAlpha = Math.min(1, baseA * brightness);
    const gCore = ctx.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, coreR);
    for (const [p, rgb, a] of pal.core) gCore.addColorStop(p, `rgba(${rgb},${a})`);
    ctx.fillStyle = gCore;
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* 3. Пыль */
    const sprite = this.moteSprites[mode];
    ctx.save();
    ctx.globalAlpha = 1;
    for (let mi = 0; mi < this.motes.length; mi++) {
      if (this.lowPower && (mi & 1)) continue;
      const m = this.motes[mi];
      const tw = 0.55 + 0.45 * Math.sin(this.time * m.freq * Math.PI * 2 + m.phase);
      const a = m.alpha * tw * baseA;
      if (a < 0.01) continue;
      const sz = m.size * 3.4 * scaleVis;
      ctx.globalAlpha = a > 1 ? 1 : a;
      ctx.drawImage(sprite, fx + m.x - sz / 2, fy + m.y - sz / 2, sz, sz);
    }
    ctx.restore();

    /* 4. Hover-подсветка цели */
    if (this.hoverRect && this.hoverShow > 0.01) {
      const hr = this.hoverRect;
      const hs = this.hoverShow;
      const grow = 6 * hs;
      const x = hr.x - grow;
      const y = hr.y - grow;
      const w = hr.w + grow * 2;
      const h = hr.h + grow * 2;
      const rad = hr.r + grow;
      ctx.save();
      ctx.globalAlpha = baseA;
      // мягкое внешнее свечение
      ctx.strokeStyle = `rgba(${pal.rim},${0.1 * hs})`;
      ctx.lineWidth = 10;
      roundRectPath(ctx, x, y, w, h, rad);
      ctx.stroke();
      // тёплая линия с затуханием к краям
      const lg = ctx.createLinearGradient(x, y, x + w, y);
      const la = 0.5 * hs;
      lg.addColorStop(0, `rgba(${pal.rim},0)`);
      lg.addColorStop(0.18, `rgba(${pal.rim},${la})`);
      lg.addColorStop(0.5, `rgba(${pal.rim},${la})`);
      lg.addColorStop(0.82, `rgba(${pal.rim},${la})`);
      lg.addColorStop(1, `rgba(${pal.rim},0)`);
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.5;
      roundRectPath(ctx, x, y, w, h, rad);
      ctx.stroke();
      ctx.restore();
    }

    /* 5. Флары и искры */
    for (const f of this.flares) {
      if (!f.active) continue;
      this.drawFlare(f, now, visA);
    }
    ctx.save();
    for (const s of this.sparks) {
      if (!s.active) continue;
      const age = (now - s.born) / 1000;
      if (age < 0) continue;
      const k = 1 - age / s.life;
      const a = k * k * visA;
      if (a < 0.01) continue;
      const spr = this.sparkSprites[s.mode][s.sprite];
      const sz = s.size * 4;
      ctx.globalAlpha = a > 1 ? 1 : a;
      ctx.drawImage(spr, s.x - sz / 2, s.y - sz / 2, sz, sz);
    }
    ctx.restore();

    ctx.restore();
  }

  private drawFlare(f: Flare, now: number, visA: number) {
    const age = now - f.t0;
    if (age < 0) return;
    if (age > 650) {
      f.active = false;
      return;
    }
    const fl = MODES[f.mode].flare;
    const a0 = fl.alpha * visA;
    const x = f.x;
    const y = f.y;
    const ctx = this.ctx;

    ctx.save();
    ctx.globalAlpha = 1;

    // a) вспышка-bloom: 0→0.28 за 60 мс, затем к 320 мс easeOutQuad
    if (age < 380) {
      let a: number;
      if (age < 60) a = fl.bloomA * (age / 60);
      else {
        const p = (age - 60) / 320;
        a = fl.bloomA * (1 - p) * (1 - p);
      }
      a *= a0;
      if (a > 0.002) {
        const BR = 165;
        const g = ctx.createRadialGradient(x, y, 0, x, y, BR);
        g.addColorStop(0, `rgba(${fl.bloom},${a})`);
        g.addColorStop(0.45, `rgba(${fl.bloom},${a * 0.35})`);
        g.addColorStop(1, `rgba(${fl.bloom},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - BR, y - BR, BR * 2, BR * 2);
      }
    }

    // b) анаморфная полоса: 430×3 px, растёт 40%→100% за 180 мс, гаснет к 600 мс
    if (age < 600) {
      const p = easeOutCubic(Math.min(1, age / 180));
      const len = 430 * (0.4 + 0.6 * p);
      const fade = age < 200 ? 1 : Math.max(0, 1 - (age - 200) / 400);
      const g = ctx.createLinearGradient(x - len / 2, 0, x + len / 2, 0);
      g.addColorStop(0, `rgba(${fl.streak},0)`);
      g.addColorStop(0.4, `rgba(${fl.streak},${0.9 * fade * a0})`);
      g.addColorStop(0.5, `rgba(${fl.streakMid},${fade * a0})`);
      g.addColorStop(0.6, `rgba(${fl.streakEnd},${0.85 * fade * a0})`);
      g.addColorStop(1, `rgba(${fl.streakEnd},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - len / 2, y - 1.5, len, 3);
    }

    // c) звёздные лучи: 4 главных + 4 диагональных, гаснут за 450 мс
    if (age < 450) {
      const fade = 1 - age / 450;
      const grow = easeOutCubic(Math.min(1, age / 220));
      const a = 0.85 * fade * a0;
      drawRay(ctx, x, y, 0, 80 * grow, 1.5, fl.ray, a);
      drawRay(ctx, x, y, Math.PI, 80 * grow, 1.5, fl.ray, a);
      drawRay(ctx, x, y, Math.PI / 2, 40 * grow, 1.3, fl.ray, a);
      drawRay(ctx, x, y, -Math.PI / 2, 40 * grow, 1.3, fl.ray, a);
      const diagA = a * 0.38;
      drawRay(ctx, x, y, Math.PI / 4, 48 * grow, 1, fl.ray, diagA);
      drawRay(ctx, x, y, (3 * Math.PI) / 4, 48 * grow, 1, fl.ray, diagA);
      drawRay(ctx, x, y, -Math.PI / 4, 48 * grow, 1, fl.ray, diagA);
      drawRay(ctx, x, y, (-3 * Math.PI) / 4, 48 * grow, 1, fl.ray, diagA);
    }

    // d) кольцевые волны: 4→120 px за 500 мс; вторая с задержкой 120 мс
    const ring = (delay: number, alpha0: number, rMax: number) => {
      const t = age - delay;
      if (t <= 0 || t >= 500) return;
      const p = t / 500;
      const r = 4 + rMax * easeOutCubic(p);
      ctx.strokeStyle = `rgba(${fl.ring},${alpha0 * (1 - p) * a0})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    };
    ring(0, 0.55, 116);
    ring(120, 0.25, 96);

    // e) две хроматические линзы на линии от клика к центру экрана
    if (age < 500) {
      const p = age / 500;
      const a = 0.16 * (1 - p) * a0;
      const dx = this.w / 2 - x;
      const dy = this.h / 2 - y;
      const ghosts: Array<[number, number, string]> = [
        [0.45, 26, fl.ghostA],
        [0.8, 14, fl.ghostB],
      ];
      for (const [dist, gr, rgb] of ghosts) {
        const gx = x + dx * dist;
        const gy = y + dy * dist;
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        g.addColorStop(0, `rgba(${rgb},${a * 0.55})`);
        g.addColorStop(0.78, `rgba(${rgb},${a})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}
