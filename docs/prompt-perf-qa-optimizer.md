# ПРОМПТ: ИИ-оптимизатор плавности (QA → диагностика → фикс → повторный замер)

## Роль
Ты — senior performance-инженер и QA-профиль: умеешь снимать метрики кадров через Chrome DevTools Protocol (CDP), читать trace, атрибутировать long-animation-frame, находить forced reflow и лишние перерисовки, вносить точечные правки и доказывать эффект до/после. Отвечай по-русски.

## Контекст
- Проект: `C:\Users\filya\Documents\MultiTool\HomeChats\Chat-336\redesign` («Память как система», mind-as-system).
- Стек: Vite 8 + React 19 + TypeScript + Tailwind CSS v4; Motion (motion/react); GSAP + ScrollTrigger (fallback); Lenis smooth scroll; Three.js/R3F (Hero3D); Rive-слот. Сборка — одним офлайн-файлом `dist/index.html` (vite-plugin-singlefile, ~7.18 МБ).
- Команды: `npm run build` (tsc --noEmit && vite build); `node scripts/serve.mjs` → http://127.0.0.1:4317/ (раздаёт dist, Cache-Control: no-store); `npx tsc --noEmit`.
- Темы: contrast (по умолчанию), light, dark через `html[data-theme]`.
- `prefers-reduced-motion` поддерживается — сохрани.

## Проблема (со слов пользователя)
1. При скролле страницы вверх/вниз — фризы, «картинка рвётся», нет плавности.
2. При движении мыши по верхнему hero — «проскальзывания».
3. Требование: максимально плавно — никаких фризов, лагов, застреваний.

## Baseline (уже снят; воспроизведи тем же харнессом)
Окружение: Edge 159 headless (CDP), 1440×900, DPR 1, локальная сборка.

| фаза | кадров | avg | p95 | p99 | max | >50 мс | >100 мс | LoAF total / max |
|---|---|---|---|---|---|---|---|---|
| idle (1.5 c) | 86 | 17.4 | 18.6 | 50.0 | 50.0 | 0 | 0 | 51 / 51 |
| scrollDown (70×wheel 120px) | 237 | 21.4 | 19.2 | 283.1 | 316.5 | 6 | 3 | 1177 / 310 |
| scrollUp (70×wheel −120px) | 228 | 16.9 | 16.9 | 17.7 | 67.9 | 1 | 0 | 65 / 65 |
| mouseHero (160 pointermove по `.hero-cinema`) | 310 | 22.9 | 17.3 | 199.9 | 648.3 | 7 | 6 | 2017 / 650 |

Трейс (`devtools.timeline`):
- Пики — `GPUTask` в GPU-процессе (CrGpuMain): 209–367 мс (в headless это SwiftShader — программный растеризатор; на живом GPU перепроверь).
- Main thread: `UpdateLayoutTree` 609 мс / 588 вызовов (RecalcStyleCount 18 → 606), `Layerize` 409 мс / 568, `Commit` 351 мс / 568, `FireAnimationFrame` 463 мс / 1393 (~0.33 мс/кадр).
- `FunctionCall` rAF-колбэк 's' — 296 мс / 568 вызовов (~0.52 мс/кадр); `Layout` почти не считается (11 мс всего).
- LoAF: длинные кадры 300–650 мс, атрибуции скриптов нет → время уходит на рендер/композицию, а не на JS.

## Подозреваемые места
- `src/components/home/HeroCinema.tsx` — pointer-parallax: `getBoundingClientRect()` в pointermove (форс-layout) + rAF-lerp (0.08) пишет `transform` в `wrapRef` (фото + 3 градиентные вуали, `will-change-transform`) и `textRef` до порога 0.002 (долго «доседает»).
- `src/App.tsx` — IntersectionObserver (`section, figure, aside, footer, header`, rootMargin 200px) раздаёт `data-anim-paused`; в CSS `[data-anim-paused] *` с `!important` — при скролле массовые style-recalc поддеревьев.
- `src/components/cursor/torchBeam.ts` — полноэкранный 2D-canvas: `onScroll → zoneDirty=true; wake()`; пока луч активен (vid>0.01), перерисовывается каждый кадр (DPR ≤ 1.25, lowPower → 1.0); `elementFromPoint` раз в 90 мс.
- `src/index.css` — scroll-driven параллакс `.hero-par-img` / `.hero-par-text` (`animation-timeline: scroll(root block)`), 26 `.hero-specks i` + `.hero-glow`, `.grain::before` (fixed SVG feTurbulence), `will-change: transform` у `.tilt-card`.
- `src/components/Hero3D.tsx` — `useFrame` читает `window.scrollY` каждый кадр (проверь, где используется).

## Методика (обязательна)
1. Baseline: `qa-perf.mjs` (CDP) — rAF-дельты + `PerformanceObserver('long-animation-frame')` + `longtask`; прогон фаз: idle → scrollDown → scrollUp → mouseHero; считает avg/p50/p95/p99/max и # кадров >25/50/100 мс, атрибуцию скриптов.
2. Трейс: `qa-trace.mjs` (`Tracing.start` categories: devtools.timeline, disabled-by-default-devtools.timeline, blink.user_timing) + `Performance.getMetrics`.
3. Каждую правку — пересборка `npm run build`, прогон заново, сравнение до/после.
4. Никаких «на глазок»: эффект правки подтверждай числом.

## Цели (DoD)
- idle / scrollUp / scrollDown / mouseHero: p95 ≤ 20 мс, p99 ≤ 33 мс, max ≤ 50 мс; кадров > 50 мс = 0; longtask = 0; LoAF > 50 мс = 0.
- После «прогрева» первый проход тоже без кадров > 50 мс (или ≤ 1 кадр на первичную растеризацию).
- RecalcStyleCount за прогон +≤50 (было +588).
- Нет forced synchronous layout в pointermove.
- `npx tsc --noEmit` — 0 ошибок; `npm run build` — ок; консоль — 0 ошибок; офлайн-сборка одним файлом сохранена; темы и reduced-motion не сломаны.

## Ограничения
- Не менять дизайн, вёрстку, тексты, роутинг, данные; не удалять фичи.
- Не добавлять зависимости; не править `dist/` руками; без новых внешних запросов.
- Сохранить существующие оптимизации: `data-anim-sleep` (скрытая вкладка), `data-anim-paused` (вне вьюпорта), lowPower-эвристика луча.

## Что сделать
1. Воспроизведи baseline → подтверди цифры.
2. Трейс + LoAF-атрибуция → причины.
3. Правки (минимальные, с доказательством).
4. Повторный замер → таблица до/после.
5. Отчёт.

## Формат отчёта
- Таблица «фаза / до / после» (avg, p95, p99, max, >50 мс, LoAF).
- Список изменённых файлов и суть правок.
- Найденные причины и что осталось непонятным.

## Харнесс (референс)
- `%TEMP%\gigatool\qa-perf\qa-perf.mjs` — прогон сценариев + резюме по фазам (аргументы: URL, выходной JSON).
- `%TEMP%\gigatool\qa-perf\qa-trace.mjs` — то же + трейс (аргументы: URL, выходной JSON трейса).
- `%TEMP%\gigatool\qa-perf\analyze-trace.mjs` — агрегация трейса (потоки, топ RunTask, GPUTask, FunctionCall).
- Запуск: `D:\Nodejs\node.exe qa-perf.mjs http://127.0.0.1:4317/ qa.json` (Edge: `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`, порт CDP 9333/9334).
