import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { ARROW_SVG, ICONS } from '../../data/content';
import { cn } from '../../lib/utils';
import { Magnetic, RawSvg } from '../fx';

const CLOCK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

const GRID_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>';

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

/* Glass stat tile with a small icon: «★ 60 XP», «◷ 15 минут», «▦ 5 / 12 ПРОЙДЕНО». */
function HeroTile({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#0c0b26]/70 px-3.5 py-2.5">
      <RawSvg svg={icon} className="h-4 w-4 shrink-0 text-[#ffcf8a]" />
      <span className="font-mono text-[11px] font-semibold uppercase leading-none tracking-[.12em] text-white/90">
        {children}
      </span>
    </span>
  );
}

export function LessonHero({
  heroSrc,
  module,
  moduleTitle,
  number,
  xp,
  minutes,
  lines,
  tag,
  slogan,
  doneCount,
  lessonsTotal,
  onStart,
}: {
  heroSrc: string;
  module: number;
  moduleTitle: string;
  number: number;
  xp: number;
  minutes: number;
  lines: [string, string];
  tag: string;
  slogan: string;
  doneCount: number;
  lessonsTotal: number;
  onStart: () => void;
}) {
  const secRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const inView = useInView(secRef, { margin: '0px' });

  const mod = String(module).padStart(2, '0');
  const num = number === 0 ? '0' : String(number).padStart(2, '0');

  return (
    <section
      ref={secRef}
      aria-label={`Урок ${number}. ${lines.join(' ')} — главный экран`}
      data-cursor-light="dark"
      className={cn('lesson-hero relative isolate overflow-hidden text-white', !inView && 'is-paused')}
    >
      {/* key visual + contrast veils */}
      <div ref={wrapRef} className="absolute inset-[-3%] -z-10 will-change-transform" aria-hidden="true">
        <img
          ref={imgRef}
          src={heroSrc}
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
          <p className="mb-5 font-mono text-[10.5px] font-semibold uppercase tracking-[.2em] text-white/75 md:mb-6 md:text-[11.5px]">
            Модуль {mod} · {moduleTitle} · Урок {num}
          </p>

          <p className="games-hero-title uppercase" aria-label={`${lines[0]} ${lines[1]}`}>
            <HeroLine delay={0.04}>{lines[0]}</HeroLine>
            <HeroLine delay={0.13}>{lines[1]}</HeroLine>
          </p>

          <p className="mt-5 font-mono text-[10.5px] font-medium uppercase tracking-[.2em] text-white/85 md:mt-6 md:text-[12.5px]">
            {xp} XP · {minutes} минут · {tag}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-7">
            <Magnetic>
              <button
                type="button"
                onClick={onStart}
                className="home-btn-primary inline-flex h-11 items-center gap-2.5 rounded-full px-6 text-[15px] font-semibold text-white md:h-12 md:px-7"
              >
                Начать урок
                <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" />
              </button>
            </Magnetic>
            <a
              href={`#/lesson/${number}/play`}
              className="inline-flex h-11 items-center rounded-full border border-white/45 bg-white/15 px-5 text-[14px] font-medium text-white transition-colors hover:bg-white/25 md:h-12 md:px-6 md:text-[15px]"
            >
              Пройти по шагам
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 md:mt-7">
            <HeroTile icon={ICONS.star}>{xp} XP</HeroTile>
            <HeroTile icon={CLOCK_SVG}>{minutes} минут</HeroTile>
            <HeroTile icon={GRID_SVG}>
              {doneCount} / {lessonsTotal} пройдено
            </HeroTile>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-4 text-center md:flex-row md:items-center md:justify-between md:text-left">
          <p
            className="font-serif text-[12px] font-medium uppercase tracking-[.22em] text-white md:text-[14px]"
            style={{ textShadow: '0 2px 18px rgba(8,6,26,.75)' }}
          >
            {slogan}
          </p>
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[.16em] text-white/75 md:text-[11.5px]">
            Теория · Разбор · Практика · Чек-лист
          </p>
        </div>
      </div>
    </section>
  );
}
