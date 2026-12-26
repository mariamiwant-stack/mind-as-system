import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import heroImg from '../../assets/home/hero.jpg';
import { ARROW_SVG, DATA, LESSONS } from '../../data/content';
import { cn } from '../../lib/utils';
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
