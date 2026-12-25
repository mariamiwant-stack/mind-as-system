import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import heroImg from '../../assets/games/hero.jpg';
import { ARROW_SVG, GAME_LEVELS, ICONS } from '../../data/content';
import { cn, seededValue } from '../../lib/utils';
import { Magnetic, RawSvg } from '../fx';

/* ---------- deterministic decorative layers ---------- */
const SPECKS = Array.from({ length: 26 }, (_, i) => ({
  x: 28 + seededValue(i * 3 + 1) * 68,
  y: 6 + seededValue(i * 7 + 2) * 66,
  s: 2 + seededValue(i * 11 + 5) * 4.6,
  d: 2.8 + seededValue(i * 13 + 3) * 2.4,
  dl: seededValue(i * 17 + 9) * 3,
}));

/* 15 star nodes (3 per trainer) laid along the garland arc above the gates. */
const GARLAND_NODES = 15;
const GARLAND_PATH = 'M 24 214 Q 720 26 1416 206';
const GARLAND = Array.from({ length: GARLAND_NODES }, (_, i) => {
  const t = (i + 0.5) / GARLAND_NODES;
  const mt = 1 - t;
  const x = mt * mt * 24 + 2 * mt * t * 720 + t * t * 1416;
  const y = mt * mt * 214 + 2 * mt * t * 26 + t * t * 206;
  return { x, y, d: 2.6 + seededValue(i * 7 + 3) * 2.4, dl: seededValue(i * 11 + 5) * 3 };
});

function StarGarland({ lit }: { lit: number }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-[46%] md:block" aria-hidden="true">
      <svg className="h-full w-full" viewBox="0 0 1440 420" preserveAspectRatio="none">
        <path d={GARLAND_PATH} fill="none" stroke="rgba(255,214,140,.32)" strokeWidth="1.2" strokeDasharray="2 7" />
        {GARLAND.map((n, i) => {
          const on = i < lit;
          return (
            <g
              key={i}
              className="games-star-node"
              style={{ '--d': `${n.d}s`, '--dl': `${n.dl}s` } as React.CSSProperties}
            >
              <circle cx={n.x} cy={n.y} r={on ? 7.5 : 4} fill={on ? 'rgba(255,196,96,.4)' : 'rgba(255,224,170,.12)'} />
              <circle cx={n.x} cy={n.y} r={on ? 3.2 : 1.8} fill={on ? '#ffd07c' : 'rgba(255,232,196,.55)'} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/*
 * Masked headline line. Base state is fully visible; the slide-up is a CSS class that exists
 * only while the tab is visible and the line is in view (shared `hero-line-play` keyframes
 * from the homepage), so a background tab or stalled rAF can never hide the title.
 */
function HeroLine({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-5% 0px' });
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(false);

  useEffect(() => {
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

export function GamesHero({
  gamesCount,
  totalStars,
  maxStars,
  playedToday,
  startHref,
  onHowItWorks,
}: {
  gamesCount: number;
  totalStars: number;
  maxStars: number;
  playedToday: number;
  startHref: string;
  onHowItWorks: () => void;
}) {
  const secRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const inView = useInView(secRef, { margin: '0px' });

  /* Scroll parallax (scrub): the key visual sinks slower than the page. */
  useEffect(() => {
    const sec = secRef.current;
    const img = imgRef.current;
    if (!sec || !img) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
            opacity: 0.3,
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
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      wrap.style.transform = `translate3d(${(cx * -10).toFixed(2)}px, ${(cy * -8).toFixed(2)}px, 0)`;
      if (text) text.style.transform = `translate3d(${(cx * 6).toFixed(2)}px, ${(cy * 4).toFixed(2)}px, 0)`;
      const settled = Math.abs(tx - cx) < 0.002 && Math.abs(ty - cy) < 0.002;
      raf = settled ? 0 : requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const r = sec.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    sec.addEventListener('pointermove', onMove);
    sec.addEventListener('pointerleave', onLeave);
    return () => {
      sec.removeEventListener('pointermove', onMove);
      sec.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={secRef}
      aria-label="Тренажёры — главный экран"
      data-cursor-light="dark"
      className={cn('games-hero relative isolate overflow-hidden text-white', !inView && 'is-paused')}
    >
      {/* key visual + contrast veils */}
      <div ref={wrapRef} className="absolute inset-[-3%] -z-10 will-change-transform" aria-hidden="true">
        <img
          ref={imgRef}
          src={heroImg}
          alt=""
          draggable={false}
          decoding="async"
          className="hero-par-img h-full w-full scale-[1.04] object-cover object-[62%_44%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,28,.86)_0%,rgba(8,8,28,.62)_26%,rgba(8,8,28,.2)_50%,rgba(8,8,28,0)_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,6,22,.62)_0%,rgba(6,6,22,.12)_20%,rgba(6,6,22,0)_50%,rgba(6,6,22,.58)_84%,rgba(6,6,22,.86)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_10%_46%,rgba(10,8,30,.55),transparent_62%)]" />
      </div>

      {/* garland of 15 progress stars (lit = earned stars) */}
      <StarGarland lit={totalStars} />

      {/* breathing warm glow */}
      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute right-[8%] top-[8%] hidden h-[48%] w-[48%] rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,180,110,.22),rgba(255,140,80,.06)_50%,transparent_72%)] md:block"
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
        <div ref={textRef} className="hero-par-text my-auto w-full max-w-[760px] py-8 will-change-transform">
          <p className="mb-5 font-mono text-[10px] font-semibold uppercase tracking-[.2em] text-white/75 md:mb-6 md:text-[11px]">
            Тренировка · {gamesCount} игр
          </p>

          <h1 className="games-hero-title">
            <HeroLine delay={0.04}>ИГРЫ</HeroLine>
            <HeroLine delay={0.13}>ДЛЯ ПАМЯТИ</HeroLine>
          </h1>

          <p className="mt-5 font-mono text-[10.5px] font-medium uppercase tracking-[.2em] text-white/85 md:mt-6 md:text-[12.5px]">
            Курс мнемотехник · {gamesCount} тренажёров
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-7">
            <Magnetic>
              <a
                href={startHref}
                className="home-btn-primary inline-flex h-11 items-center gap-2.5 rounded-full px-6 text-[15px] font-semibold text-white md:h-12 md:px-7"
              >
                Начать тренировку
                <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" />
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={onHowItWorks}
              className="inline-flex h-11 items-center rounded-full border border-white/45 bg-white/15 px-5 text-[14px] font-medium text-white transition-colors hover:bg-white/25 md:h-12 md:px-6 md:text-[15px]"
            >
              Как это работает
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 md:mt-7">
            <span className="inline-flex h-9 items-center gap-2 rounded-full border border-white/20 bg-[#0c0b26]/70 px-3.5 font-mono text-[10.5px] font-semibold uppercase tracking-[.12em] text-white/90">
              <RawSvg svg={ICONS.grid} className="h-3.5 w-3.5 text-[#9fc4ff]" />
              {gamesCount} игр
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-full border border-white/20 bg-[#0c0b26]/70 px-3.5 font-mono text-[10.5px] font-semibold uppercase tracking-[.12em] text-white/90">
              <RawSvg svg={ICONS.star} className="h-3.5 w-3.5 text-[#ffcf7a]" />
              {totalStars} / {maxStars} звёзд
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-full border border-white/20 bg-[#0c0b26]/70 px-3.5 font-mono text-[10.5px] font-semibold uppercase tracking-[.12em] text-white/90">
              <RawSvg svg={ICONS.calendar} className="h-3.5 w-3.5 text-[#ffb07a]" />
              Сегодня {playedToday}
            </span>
          </div>
        </div>

        <div className="pt-4 text-center">
          <p
            className="font-serif text-[12px] font-medium uppercase tracking-[.22em] text-white md:text-[14px]"
            style={{ textShadow: '0 2px 18px rgba(8,6,26,.75)' }}
          >
            Память растёт в игре
          </p>
          <p className="mt-2 font-mono text-[9px] font-medium uppercase tracking-[.16em] text-white/75 md:text-[10.5px]">
            {gamesCount} залов · {GAME_LEVELS.length} уровня · 3 звезды · офлайн
          </p>
        </div>
      </div>
    </section>
  );
}
