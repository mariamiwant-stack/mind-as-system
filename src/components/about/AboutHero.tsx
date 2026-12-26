import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import heroImg from '../../assets/about/hero.jpg';
import { ARROW_SVG } from '../../data/content';
import { cn } from '../../lib/utils';
import { Magnetic, RawSvg } from '../fx';

/*
 * Masked headline line. Base state is fully visible; the slide-up is a CSS class that exists
 * only while the tab is visible and the line is in view (shared `hero-line-play` keyframes),
 * so a background tab or stalled rAF can never leave the title hidden.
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

/* Two-level glass stat tile (big value on top, small caption below). */
function HeroTile({ top, bottom }: { top: string; bottom: string }) {
  return (
    <span className="inline-flex min-w-[88px] flex-col justify-center rounded-xl border border-white/20 bg-[#0c0b26]/70 px-3.5 py-2.5">
      <span className="font-mono text-[17px] font-bold leading-none tabular-nums text-white">{top}</span>
      <span className="mt-1.5 font-mono text-[8.5px] font-semibold uppercase leading-none tracking-[.16em] text-white/70">
        {bottom}
      </span>
    </span>
  );
}

export function AboutHero({
  modules,
  lessonsTotal,
  openLessons,
  onProgram,
  onSources,
}: {
  modules: number;
  lessonsTotal: number;
  openLessons: number;
  onProgram: () => void;
  onSources: () => void;
}) {
  const secRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const inView = useInView(secRef, { margin: '0px' });

  return (
    <section
      ref={secRef}
      aria-label="О курсе — главный экран"
      data-cursor-light="dark"
      className={cn('about-hero relative isolate overflow-hidden text-white', !inView && 'is-paused')}
    >
      {/* key visual + contrast veils */}
      <div ref={wrapRef} className="absolute inset-[-3%] -z-10 will-change-transform" aria-hidden="true">
        <img
          ref={imgRef}
          src={heroImg}
          alt=""
          draggable={false}
          decoding="async"
          className="hero-par-img h-full w-full scale-[1.04] object-cover object-[62%_42%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,28,.94)_0%,rgba(8,8,28,.82)_28%,rgba(8,8,28,.38)_52%,rgba(8,8,28,0)_74%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,6,22,.62)_0%,rgba(6,6,22,.14)_20%,rgba(6,6,22,0)_50%,rgba(6,6,22,.56)_84%,rgba(6,6,22,.86)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_8%_46%,rgba(10,8,30,.62),transparent_64%)]" />
      </div>

      <div className="container-x relative flex min-h-[100svh] flex-col pb-6 pt-24 md:pb-8 md:pt-28">
        <div ref={textRef} className="hero-par-text my-auto w-full max-w-[760px] py-8 will-change-transform">
          <p className="mb-5 font-mono text-[10px] font-semibold uppercase tracking-[.2em] text-white/75 md:mb-6 md:text-[11px]">
            Программа · Методика · Источники
          </p>

          <h1 className="games-hero-title uppercase">
            <HeroLine delay={0.04}>Как устроен</HeroLine>
            <HeroLine delay={0.13}>курс</HeroLine>
          </h1>

          <p className="mt-5 font-mono text-[10.5px] font-medium uppercase tracking-[.2em] text-white/85 md:mt-6 md:text-[12.5px]">
            {modules} модулей · {lessonsTotal} уроков · 15 минут на урок
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-7">
            <Magnetic>
              <button
                type="button"
                onClick={onProgram}
                className="home-btn-primary inline-flex h-11 items-center gap-2.5 rounded-full px-6 text-[15px] font-semibold text-white md:h-12 md:px-7"
              >
                К программе
                <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" />
              </button>
            </Magnetic>
            <button
              type="button"
              onClick={onSources}
              className="inline-flex h-11 items-center rounded-full border border-white/45 bg-white/15 px-5 text-[14px] font-medium text-white transition-colors hover:bg-white/25 md:h-12 md:px-6 md:text-[15px]"
            >
              К источникам
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-stretch gap-2.5 md:mt-7">
            <HeroTile top={`${modules}`} bottom="модулей" />
            <HeroTile top={`${lessonsTotal}`} bottom="уроков" />
            <HeroTile top={`${openLessons}`} bottom="открыто" />
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-4 text-center md:flex-row md:items-center md:justify-between md:text-left">
          <p
            className="font-serif text-[12px] font-medium uppercase tracking-[.22em] text-white md:text-[14px]"
            style={{ textShadow: '0 2px 18px rgba(8,6,26,.75)' }}
          >
            Память — это навык, а не талант
          </p>
          <p className="font-mono text-[9px] font-medium uppercase tracking-[.16em] text-white/75 md:text-[10.5px]">
            Программа · Методика · Источники · офлайн
          </p>
        </div>
      </div>
    </section>
  );
}
