import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { AppProvider, useApp } from './state/AppContext';
import { useRoute, routeKey } from './lib/router';
import { GAME_IDS, LESSONS } from './data/content';
import { Header, Footer, Toasts } from './components/Layout';
import { TorchBeamCursor } from './components/cursor/TorchBeamCursor';
import HomeView from './views/HomeView';
import LessonView from './views/LessonView';
import PlayView from './views/PlayView';
import GamesView from './views/GamesView';
import GameView from './views/GameView';
import DiaryView from './views/DiaryView';
import SealsView from './views/SealsView';
import SettingsView from './views/SettingsView';
import AboutView from './views/AboutView';

function AppInner() {
  const route = useRoute();
  const app = useApp();
  const { profile, recommendedLessonId, toast } = app;
  const lenisRef = useRef<{ scrollTo: (t: number, o?: Record<string, unknown>) => void; destroy: () => void } | null>(null);
  const key = routeKey(route);

  /* theme attribute */
  useEffect(() => {
    const root = document.documentElement;
    if (profile.theme === 'contrast') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', profile.theme);
  }, [profile.theme]);

  /* validate hash routes (legacy behaviour) */
  useEffect(() => {
    if ((route.name === 'lesson' || route.name === 'play') && !LESSONS[route.lessonId]) {
      toast(`Урок ${route.lessonId} — впереди`);
      const rec = recommendedLessonId;
      window.location.replace(rec ? `#/lesson/${rec}` : '#/');
      return;
    }
    if (route.name === 'game' && !GAME_IDS.includes(route.gameId)) {
      toast('Тренажёр не найден');
      window.location.replace('#/games');
    }
  }, [route, recommendedLessonId, toast]);

  /*
   * Lenis smooth scroll без GSAP-тикера: свой rAF-цикл, без ScrollTrigger.update на каждом
   * скролле (параллакс hero и Reveal теперь на CSS/IntersectionObserver).
   * Отключено при prefers-reduced-motion.
   */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    let destroyed = false;
    let raf = 0;
    let cleanup: (() => void) | undefined;
    (async () => {
      try {
        const { default: Lenis } = await import('lenis');
        if (destroyed) return;
        const LenisCtor = (Lenis as unknown as { default?: typeof Lenis })?.default ?? Lenis;
        const lenis = new (LenisCtor as unknown as new (opts: Record<string, unknown>) => {
          raf: (t: number) => void;
          destroy: () => void;
          scrollTo: (t: number, o?: Record<string, unknown>) => void;
        })({ duration: 1.05, smoothWheel: true, wheelMultiplier: 1 });
        lenisRef.current = lenis;
        let last = performance.now();
        const tick = (time: number) => {
          const dt = Math.min(100, time - last);
          last = time;
          lenis.raf(time);
          void dt;
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        cleanup = () => {
          cancelAnimationFrame(raf);
          lenis.destroy();
          lenisRef.current = null;
        };
      } catch {
        /* graceful fallback: native scroll */
      }
    })();
    return () => {
      destroyed = true;
      cleanup?.();
    };
  }, []);

  /* scroll top on route change */
  useEffect(() => {
    window.scrollTo(0, 0);
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [key]);

  /* Производительность: в скрытой вкладке все CSS-анимации на паузе */
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      if (document.hidden) root.setAttribute('data-anim-sleep', '');
      else root.removeAttribute('data-anim-sleep');
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      root.removeAttribute('data-anim-sleep');
    };
  }, []);

  /* Производительность: секции страницы вне вьюпорта (+200px запаса) не крутят CSS-анимации.
     Пауза точечная — через WAAPI только у реально запущенных анимаций поддерева.
     Атрибут data-anim-paused остаётся маркером состояния, но без универсального
     `[data-anim-paused] *` в CSS: тот пересчитывал стили всего поддерева при каждом переключении. */
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const scope = document.getElementById('content');
    if (!scope) return;
    const els = Array.from(scope.querySelectorAll<HTMLElement>('section, figure, aside, footer, header'));
    if (!els.length) return;
    const paused = new Map<Element, Animation[]>();
    const resume = (el: Element) => {
      const list = paused.get(el);
      if (!list) return;
      paused.delete(el);
      for (const a of list) {
        try {
          if (a.playState === 'paused') a.play();
        } catch {
          /* анимация уже отвязана от DOM */
        }
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) {
            el.removeAttribute('data-anim-paused');
            resume(el);
          } else {
            el.setAttribute('data-anim-paused', '');
            if (paused.has(el)) continue;
            const list: Animation[] = [];
            if (typeof el.getAnimations === 'function') {
              for (const a of el.getAnimations({ subtree: true })) {
                if (a.playState !== 'running') continue;
                try {
                  a.pause();
                  list.push(a);
                } catch {
                  /* пропускаем неподдерживаемые анимации */
                }
              }
            }
            if (list.length) paused.set(el, list);
          }
        }
      },
      { rootMargin: '200px 0px' },
    );
    for (const el of els) io.observe(el);
    return () => {
      io.disconnect();
      for (const el of els) {
        el.removeAttribute('data-anim-paused');
        resume(el);
      }
    };
  }, [key]);

  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const view = (() => {
    switch (route.name) {
      case 'lesson':
        return <LessonView lessonId={route.lessonId} />;
      case 'play':
        return <PlayView lessonId={route.lessonId} />;
      case 'games':
        return <GamesView />;
      case 'game':
        return <GameView gameId={route.gameId} />;
      case 'diary':
        return <DiaryView />;
      case 'seals':
        return <SealsView />;
      case 'settings':
        return <SettingsView />;
      case 'about':
        return <AboutView />;
      default:
        return <HomeView />;
    }
  })();

  return (
    <div className="grain relative flex min-h-screen flex-col" data-cursor-light="light">
      <a
        href="#content"
        className="sr-only z-[200] rounded-md bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        К содержимому
      </a>
      <Header routeName={route.name} />
      <main id="content" className="flex-1">
        {/* Enter-only transition: the new view mounts immediately, so navigation never waits for an exit animation
            (important for keyboard users, background tabs and prefers-reduced-motion). */}
        <motion.div
          key={key}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          {view}
        </motion.div>
      </main>
      {route.name !== 'home' &&
        route.name !== 'games' &&
        route.name !== 'diary' &&
        route.name !== 'seals' &&
        route.name !== 'about' &&
        route.name !== 'lesson' &&
        route.name !== 'game' &&
        route.name !== 'play' &&
        route.name !== 'settings' && <Footer />}
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
      <TorchBeamCursor />
    </AppProvider>
  );
}
