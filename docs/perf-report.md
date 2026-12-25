# Отчёт: оптимизация производительности (этап 1)

Дата: 2026-02 · Область: `Chat-336/redesign` · Ограничения промпта `docs/prompt-performance-optimizer.md`: вёрстка/дизайн/логика без изменений.

## Что сделано (правки по одной)

1. **`src/components/cursor/torchBeam.ts` — цикл canvas-луча**
   - Цикл теперь **засыпает** при нулевой видимости (`vid <= 0.0005`: луч погас / вкладка скрыта / указатель вне зон) и просыпается по `pointermove`/`pointerdown`/`scroll`/`resize`/`visibilitychange` (`wake()`). Раньше rAF-цикл крутился вечно, даже когда на экране ничего не рисовалось.
   - В **глубоком покое** (луч виден, но указатель неподвижен ≥1.2 с, нет нажатия/фларов/искр/hover-перехода) кадры прореживаются до каждого 3-го (~20 fps); при любом движении мгновенно возвращается полная частота. Время `dt` компенсируется, поэтому частота мерцания/дыхания не меняется.
   - Убран **периодический перемер hover-цели** каждые 120 мс (`getBoundingClientRect` + `getComputedStyle` в фоне) — теперь только по факту изменения (`pointermove`, `scroll`, `resize`, смена hover-элемента). Удалено мёртвое поле `hoverTimer`.
   - DPR канваса ограничен `1.5` вместо `2` (мягкое свечение не требует полного Retina; на 2x-экранах это ~1.8× меньше пикселей на кадр).

2. **`src/components/Layout.tsx` — шапка**
   - `setScrolled` на каждом scroll-событии (Lenis шлёт часто) → rAF-троттлинг (не чаще 1 раза в кадр) + `setState` только при смене булева значения, `cancelAnimationFrame` в очистке.

3. **`src/index.css` — глобальная пауза CSS-анимаций**
   - `[data-anim-paused] … { animation-play-state: paused !important }` — для блоков вне вьюпорта;
   - `html[data-anim-sleep] * { animation-play-state: paused !important }` — для скрытой вкладки.
   - Правила ничего не отключают: анимации просто стоят, пока блок не виден, и продолжаются с того же места.

4. **`src/App.tsx` — управление паузой**
   - Эффект: `data-anim-sleep` на `<html>` синхронно с `visibilitychange`.
   - Эффект (зависимость — `key` маршрута): `IntersectionObserver` по `section, figure, aside, footer, header` внутри `#content`, `rootMargin: 200px 0px` → вешает/снимает `data-anim-paused`.

## Проверка

- `npx.cmd tsc --noEmit` — 0 ошибок.
- `npm.cmd run build` — успешно, 2.01 с; `dist/index.html` 7 184 178 байт (было 7 182 442; +1.7 КБ, +0.02 % — лимит +3 % соблюдён).
- Браузер `http://127.0.0.1:4317/` (вкладка перезагружена на новой сборке): консоль — 0 сообщений; главная отрисована как раньше (hero, шапка, прогресс-кольцо, печати).
- В скрытой вкладке `html[data-anim-sleep]` выставляется, все CSS-анимации страницы получают `animation-play-state: paused` (проверено `getComputedStyle`).
- Канвас луча присутствует, при `document.hidden` цикл засыпает (в `dist` присутствуют `isDeepIdle`/`data-anim-sleep`).

## Ограничения проверки (честно)

- Встроенный браузер сейчас в фоновой вкладке (`document.visibilityState === 'hidden'`), поэтому **достоверные FPS-замеры rAF и срабатывание IntersectionObserver в видимой области не сняты**: в скрытой вкладке rAF/таймеры троттлятся, IO-колбэки не доставляются. Логика `data-anim-paused` проверена только по коду/CSS-правилу (выставление атрибута вручную → `getComputedStyle` даёт `paused`); `is-paused` у hero-секций уже существовал в проекте.
- `prefers-reduced-motion: reduce` в headless-режиме не эмулировался; правки его не затрагивают (пауза — свойство `animation-play-state`, при `animation: none` ни на что не влияет).

## Что осталось / кандидаты на следующий этап

1. Снять baseline/after в **видимом** окне на `#/`, `#/lesson/6`, `#/lesson/4`, `#/games`, `#/diary`, `#/settings` по скриптам из `docs/prompt-performance-optimizer.md` (fps, p95, longtask, CLS, `__anim()`, `__leakProbe()`); сравнить скриншоты до/после.
2. `motion.tsx` — один общий контекст/ленивое создание `ScrollTrigger` (сейчас на каждый SVG), `ScrollTrigger.config`/`refresh` после стабилизации раскладки.
3. Hero-параллаксы (`HeroCinema`, `AboutHero`, `DiaryHero`, `GameHero`, `GamesHero`, `LessonHero`, `SealsHero`) — кэш `getBoundingClientRect` вместо чтения на каждом `pointermove`.
4. `fx.tsx` — `SpotlightCard`/`TiltCard`/`Magnetic`: те же кэши rect'ов и rAF-батчинг (сейчас `getBoundingClientRect` в каждом `onMouseMove`).
5. Компонент `Aurora` (3 блоба с `filter: blur(80px)` + `animation`) — проверить, используется ли на страницах; если да — композитинг/замена на radial-gradient без blur.
6. Прогрев/декод фонов при смене маршрута (сейчас 38 ассетов base64 внутри `dist/index.html`).
