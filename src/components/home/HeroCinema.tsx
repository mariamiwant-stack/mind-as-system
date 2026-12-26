import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import heroImg from '../../assets/home/hero.jpg';
import { ARROW_SVG, DATA, LESSONS } from '../../data/content';
import { cn, seededValue } from '../../lib/utils';
import { Magnetic, ProgressRing, RawSvg } from '../fx';

/*
 * Masked headline line. Base state is fully visible; the slide-up is a CSS keyframe class that
 * exists ONLY while the tab is visible and the line is in view. When the tab goes to background
 * the class is dropped, so a paused rAF can never leave the headline stuck behind the mask.
 */
function HeroLine({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-5% 0px' });
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(false);

  useEffect(() => {
    // Play only if the line enters view while the tab is actually visible. If the tab is in the
    // background at that moment, or goes to background mid-run, the class is never re-armed —
    // the resting state stays visible.
    if (!inView || reduced || document.visibilityState !== 'visible') {
      setPlay(false);
      return;
    }
    setPlay(true);
  }, [inView, reduced]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'visible') setPlay(false);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <span ref={ref} className={cn('block', play && 'hero-line-play')} style={{ animationDelay: `${delay}s` }}>
        {children}
      </span>
    </span>
  );
}

/* Twinkling sparks over the constellation area — deterministic layout, CSS-driven. */
const SPECKS = Array.from({ length: 26 }, (_, i) => ({
  x: 34 + seededValue(i * 3 + 1) * 58,
  y: 4 + seededValue(i * 7 + 2) * 56,
  s: 2 + seededValue(i * 11 + 5) * 5,
  d: 2.8 + seededValue(i * 13 + 3) * 2.4,
  dl: seededValue(i * 17 + 9) * 3,
}));

export function HeroCinema({
  pct,
  done,
  recId,
  onScrollToPath,
}: {
  pct: number;
  done: number;
  recId: number;
  onScrollToPath: () => void;
}) {
  const secRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const inView = useInView(secRef, { margin: '0px' });

  const total = DATA.lessonsTotal;
  const minutes = LESSONS[recId]?.minutes ?? 15;

  /* Scroll parallax (scrub): background sinks slower than the page. */
  useEffect(() => {
    const sec = secRef.current;
    const img = imgRef.current;
    if (!sec || !img) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // In a hidden tab rAF/ScrollTrigger are paused — keep the static frame.
    if (document.visibilityState === 'hidden') return;
    // Современные браузеры: параллакс на CSS scroll-driven animations (композитор, без JS на кадр)
    if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: scroll()')) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.to(img, {
          yPercent: 9,
          
          ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true },
        });
        if (textRef.current) {
          gsap.to(textRef.current, {
            y: -34,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: { trigger: sec, start: 'top top', end: '78% top', scrub: true },
          });
        }
      }, sec);
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  /* Pointer parallax with lerp: art drifts one way, headline the other. */
  useEffect(() => {
    const sec = secRef.current;
    const wrap = wrapRef.current;
    if (!sec || !wrap) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(hover: none)').matches) return;
    const text = textRef.current;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let lastW = '';
    let lastT = '';
    // Пишем transform только когда смещение изменилось хотя бы на 0.02 px:
    // в хвосте lerp-а (и при микро-движениях мыши) кадры не будят пересчёт стилей впустую.
    const q = (n: number) => Math.round(n * 50) / 50;
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      const settled = Math.abs(tx - cx) < 0.004 && Math.abs(ty - cy) < 0.004;
      if (settled) {
        cx = tx;
        cy = ty;
      }
      const ws = `translate3d(${q(cx * -10)}px, ${q(cy * -8)}px, 0)`;
      if (ws !== lastW) {
        wrap.style.transform = ws;
        lastW = ws;
      }
      if (text) {
        const ts = `translate3d(${q(cx * 6)}px, ${q(cy * 4)}px, 0)`;
        if (ts !== lastT) {
          text.style.transform = ts;
          lastT = ts;
        }
      }
      raf = settled ? 0 : requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    // Кеш геометрии секции: getBoundingClientRect не на каждый pointermove (форс-layout),
    // а один раз + пересчёт после скролла/ресайза.
    let rect = { left: 0, top: 0, width: 1, height: 1 };
    let rectDirty = true;
    const invalidateRect = () => {
      rectDirty = true;
    };
    const onMove = (e: PointerEvent) => {
      if (rectDirty) {
        const r = sec.getBoundingClientRect();
        rect = { left: r.left, top: r.top, width: r.width, height: r.height };
        rectDirty = false;
      }
      tx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    sec.addEventListener('pointermove', onMove);
    sec.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', invalidateRect, { passive: true });
    window.addEventListener('resize', invalidateRect);
    return () => {
      sec.removeEventListener('pointermove', onMove);
      sec.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', invalidateRect);
      window.removeEventListener('resize', invalidateRect);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={secRef}
      aria-label="Mind as system — главный экран"
      data-cursor-light="dark"
      className={cn('hero-cinema relative isolate overflow-hidden text-white', !inView && 'is-paused')}
    >
      {/* key visual + contrast veils */}
      <div ref={wrapRef} className="absolute inset-[-3%] -z-10 will-change-transform" aria-hidden="true">
        <img
          ref={imgRef}
          src={heroImg}
          alt=""
          draggable={false}
          decoding="async"
          className="hero-par-img h-full w-full scale-[1.04] object-cover object-[62%_46%]"
        />
        {/* left veil under the headline */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,9,32,.84)_0%,rgba(11,9,32,.6)_26%,rgba(11,9,32,.2)_48%,rgba(11,9,32,0)_68%)]" />
        {/* top/bottom veil */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,7,26,.62)_0%,rgba(9,7,26,.12)_20%,rgba(9,7,26,0)_50%,rgba(9,7,26,.58)_84%,rgba(9,7,26,.86)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_12%_46%,rgba(12,10,30,.5),transparent_62%)]" />
      </div>

      {/* breathing warm glow around the constellation */}
      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute right-[6%] top-[6%] hidden h-[56%] w-[54%] rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(255,190,110,.3),rgba(255,140,80,.09)_46%,transparent_72%)] md:block"
      />
      {/* twinkling sparks */}
      <div className="hero-specks pointer-events-none absolute inset-0" aria-hidden="true">
        {SPECKS.map((p, i) => (
          <i
            key={i}
            style={
              {
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.s}px`,
                height: `${p.s}px`,
                '--d': `${p.d}s`,
                '--dl': `${p.dl}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="container-x relative flex min-h-[100svh] flex-col pb-6 pt-24 md:pb-8 md:pt-28">
        <div ref={textRef} className="hero-par-text my-auto w-full max-w-[780px] py-8 will-change-transform">
          <p className="mb-5 font-mono text-[10px] font-semibold uppercase tracking-[.2em] text-white/70 md:mb-6 md:text-[11px]">
            Знания создают свободу
          </p>

          <h1 className="hero-h1">
            <HeroLine delay={0.04}>MIND</HeroLine>
            <HeroLine delay={0.13}>AS SYSTEM</HeroLine>
          </h1>

          <p className="mt-5 font-mono text-[10.5px] font-medium uppercase tracking-[.2em] text-white/85 md:mt-6 md:text-[12.5px]">
            Курс мнемотехник · {total} уроков
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-7">
            <Magnetic>
              <a
                href={`#/lesson/${recId}`}
                className="home-btn-primary inline-flex h-11 items-center gap-2.5 rounded-full px-6 text-[15px] font-semibold text-white md:h-12 md:px-7"
              >
                Продолжить
                <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" />
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={onScrollToPath}
              className="inline-flex h-11 items-center rounded-full border border-white/45 bg-white/15 px-5 text-[14px] font-medium text-white transition-colors hover:bg-white/25 md:h-12 md:px-6 md:text-[15px]"
            >
              Весь путь
            </button>
          </div>

          <div
            className="mt-7 inline-flex md:mt-8"
            role="img"
            aria-label={`Прогресс курса: ${pct}%, пройдено ${done} из ${total} уроков`}
            title={`Пройдено ${done} из ${total} уроков`}
            style={{ '--line': 'rgba(255,255,255,.24)', '--red': '#ff9a4d' } as React.CSSProperties}
          >
            <ProgressRing value={pct} size={92} stroke={5}>
              <span className="font-serif text-[21px] font-semibold tabular-nums text-white">
                {pct}
                <span className="text-[14px] text-white/80">%</span>
              </span>
            </ProgressRing>
          </div>
        </div>

        <div className="pt-4 text-center">
          <p
            className="font-serif text-[12px] font-medium uppercase tracking-[.22em] text-white md:text-[14px]"
            style={{ textShadow: '0 2px 18px rgba(8,6,26,.75)' }}
          >
            Память — не дар, а система
          </p>
          <p className="mt-2 font-mono text-[9px] font-medium uppercase tracking-[.16em] text-white/75 md:text-[10.5px]">
            {DATA.modules.length} модулей · {total} уроков · {minutes} минут на урок · офлайн
          </p>
        </div>
      </div>
    </section>
  );
}
