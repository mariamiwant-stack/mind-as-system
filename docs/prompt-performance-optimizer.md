# Промпт «Профи-оптимизация производительности без изменения дизайна»

Готовый промпт для сильного ИИ-агента: ускорить и успокоить интерфейс «Память как система» (устранить лаги, подвисания, мерцания, добиться ощущения 200 FPS), **не меняя дизайн, концепцию и вёрстку**.

Как пользоваться: скопируй блок **«ПРОМПТ»** (раздел 1) целиком и отправь агенту. Разделы 2–5 — справочник: разведка горячих точек, скрипты замеров, чек-лист приёмки.

---

## 0. Кратко: что уже известно о проекте (разведка)

Проект: `C:\Users\filya\Documents\MultiTool\HomeChats\Chat-336\redesign` (Vite + React 19 + TS + Tailwind v4 + Motion + GSAP 3.15 + Lenis; сборка одним файлом `vite-plugin-singlefile` → `dist/index.html` ≈ 7,2 МБ).

| # | Где | Что подозрительно |
|---|---|---|
| 1 | `src/components/cursor/torchBeam.ts` (33 КБ, ~990 строк), `TorchBeamCursor.tsx`, монтируется в `App.tsx:167` | Полноэкранный `fixed` `<canvas>` (z-70, `pointer-events:none`) со своим rAF-циклом на **всех** страницах; слушатели `pointermove`/`scroll` (passive, capture); зоны `data-cursor-light="dark"/"light"`. Проверить: рисует ли каждый кадр вне зон/в покое, размер канваса и DPR, стоимость композита `lighter`, кэш градиентов/спрайтов, пауза в `hidden` |
| 2 | `src/index.css` — 54 `animation:`, из них ~23 `infinite` | `hero-twinkle` (`.hero-specks i`), `hero-breathe`, `games-star-node`, `mg-twinkle` (`Sparks` в каждой схеме — 20–26 узлов × несколько схем), `ff-pulse`, `mg-breath`, `mc-breathe`, `mc-halo`, `ag-stream`, `spin-slow`, `shimmer`, `fig-pulse`, `about-dot-pulse`. Вне вьюпорта не останавливаются |
| 3 | `src/index.css` ~207 (`body/.grain::before`) | `position:fixed; inset:0; z-index:70` шумовой слой (data-URI `feTurbulence`) поверх всего — проверить, что растрируется один раз на своём слое и не перерисовывается при скролле/анимациях |
| 4 | `src/index.css` ~220 (`.aurora`) | `filter: blur(80px)` + `animation: var(--animate-aurora)` — анимируемый блюр большого пятна; тяжёлый пиксельный проход |
| 5 | `src/components/Layout.tsx:33-49` | `window.addEventListener('scroll', measure)` → `setScrolled(...)` на каждом событии скролла (Lenis шлёт очень часто) — React-состояние и ререндер шапки в зоне порога |
| 6 | `src/App.tsx:46-100` | Lenis + `gsap.ticker.add` + `lenis.on('scroll', ScrollTrigger.update)` + `lagSmoothing(0)`; на смене маршрута `window.scrollTo(0,0)` + `lenis.scrollTo(0,{immediate:true})` + `ScrollTrigger.refresh()` через 420 мс |
| 7 | `src/components/motion.tsx` | `RawSvg`, `MaskLine`, `ReadingThread`: динамический импорт `gsap` + `gsap/ScrollTrigger` в каждом хуке, отдельный ScrollTrigger на каждый SVG/линию (`once:true` у RawSvg), `ReadingThread` — scroll-linked `scrub:0.35` на `scaleY`. Всего по проекту ~47 упоминаний ScrollTrigger |
| 8 | Hero-секции: `HeroCinema.tsx:126-160`, `AboutHero.tsx:156`, `DiaryHero.tsx:216`, `GameHero.tsx:164`, `GamesHero.tsx:180`, `LessonHero.tsx:175`, `SealsHero.tsx:160` | `pointermove`-параллакс через rAF + `translate3d` (хороший паттерн), но: `getBoundingClientRect()` в каждом `pointermove`, отдельный rAF-цикл на каждый hero, `.style.translate` + `.style.transform` одновременно |
| 9 | `src/components/fx.tsx` (SpotlightCard, TiltCard, Magnetic) | `onMouseMove` на карточках (CSS-переменные/трансформации) — проверить, нет ли setState/ререндеров и тяжёлых repaint'ов (box-shadow, background) |
| 10 | Схемы: `figures/MotionChain.tsx` и др. | SMIL `<animateMotion>`-бегунки (9 с, бесконечно), много Motion-анимаций `pathLength`/`pop`/`scale`, CSS-петли `mc-*`, `Sparks` (20–26 twinkle-узлов на схему), двойной `useInView` (`figkit.tsx`) |
| 11 | Однофайловая сборка | `dist/index.html` ≈ 7,18 МБ (gzip ≈ 4,6 МБ); 38 изображений = 3,70 МБ инлайнятся data-URI (base64 ≈ +33 %): долгий парсинг HTML, декодирование фонов при смене маршрута → возможные «мерцания» и задержки первого кадра |
| 12 | `src/state/AppContext.tsx` | `useMemo/useCallback` уже есть; проверить, что значение контекста стабильно и не ререндерит всё дерево на каждое изменение (прогресс/XP/тосты) |

---

## 1. ПРОМПТ (копировать целиком)

```text
Ты — senior performance-инженер (Chrome DevTools, rendering pipeline, Web Vitals, React 19, GSAP, Motion, Lenis, Canvas 2D, SVG). Твоя задача — ускорить и «успокоить» интерфейс проекта «Память как система»: убрать лаги, подвисания, замирания и мерцания, сделать прокрутку, движение мыши, переключение маршрутов и анимации максимально плавными (ощущение 200 FPS: без единого пропущенного кадра и без пиков на main thread), НЕ меняя дизайн, концепцию, вёрстку, тексты и поведение.

## Проект
- Папка: C:\Users\filya\Documents\MultiTool\HomeChats\Chat-336\redesign
- Стек: Vite + React 19 + TypeScript + Tailwind v4 + Motion + GSAP 3.15 + Lenis + Radix; сборка одним файлом через vite-plugin-singlefile → dist/index.html. Офлайн, без внешних запросов.
- Запуск/сборка: npx.cmd tsc --noEmit; npm.cmd run build; node scripts/serve.mjs → http://127.0.0.1:4317/ (изолированный профиль для замеров; 4318 — реальный профиль, данные не менять).
- Инструменты и исходники библиотек на диске D: D:\DesignWebStack\ (GSAP — в т.ч. исходники плагинов, Motion, Lenis, Magic UI/Aceternity-паттерны, three.js/r3f). Используй их документацию/исходники для правильных API (gsap.ticker, ScrollTrigger, Lenis, Motion).
- Тяжёлые места уже известны (стартовые гипотезы, проверяй профилировщиком, а не на веру):
  1) src/components/cursor/torchBeam.ts + TorchBeamCursor.tsx (монтируется в App.tsx:167): полноэкранный fixed <canvas> z-70 со своим rAF-циклом на всех страницах; слушатели pointermove/scroll; зоны data-cursor-light="dark"|"light".
  2) src/index.css: ~54 animation, из них ~23 infinite (hero-twinkle на .hero-specks i, hero-breathe, games-star-node, mg-twinkle в каждой схеме 20–26 узлов, ff-pulse, mg-breath, mc-breathe, mc-halo, ag-stream, spin-slow, shimmer, fig-pulse, about-dot-pulse) — не останавливаются вне вьюпорта.
  3) src/index.css ~207: .grain::before — position:fixed inset:0 z-70 с data-URI feTurbulence-шумом (проверить композитный слой/перерисовки).
  4) src/index.css ~220: .aurora — filter: blur(80px) + animation (очень дорого).
  5) src/components/Layout.tsx:33-49: scroll-listener → setScrolled на каждом событии скролла (Lenis шлёт часто).
  6) src/App.tsx:46-100: Lenis + gsap.ticker + lenis.on('scroll', ScrollTrigger.update); на смене маршрута scrollTo + ScrollTrigger.refresh() через 420 мс.
  7) src/components/motion.tsx: RawSvg/MaskLine/ReadingThread — динамические import('gsap')/import('gsap/ScrollTrigger') в каждом хуке, отдельный ScrollTrigger на каждый SVG/линию; ReadingThread — scrub:0.35 на scaleY.
  8) Hero-параллаксы (HeroCinema.tsx:126-160, AboutHero.tsx:156, DiaryHero.tsx:216, GameHero.tsx:164, GamesHero.tsx:180, LessonHero.tsx:175, SealsHero.tsx:160): pointermove + rAF + translate3d, но getBoundingClientRect() в каждом pointermove и свой rAF-цикл на каждый hero.
  9) src/components/fx.tsx: SpotlightCard/TiltCard/Magnetic — onMouseMove на карточках (проверить ререндеры и repaint'ы).
  10) Схемы src/components/figures/*: SMIL <animateMotion> (MotionChain, бегунки 9 с), пачки Motion-анимаций pathLength/pop, CSS-петли mc-*, Sparks (20–26 узлов на схему), двойной useInView в figkit.tsx.
  11) Однофайловая сборка: dist/index.html ≈ 7,18 МБ (gzip ≈ 4,6 МБ), 38 изображений 3,70 МБ инлайнятся base64 → долгий парсинг и декод при смене маршрутов (возможный источник «мерцаний»).
  12) src/state/AppContext.tsx — проверить стабильность value и частоту ререндеров всего дерева.

## ЖЁСТКИЕ ОГРАНИЧЕНИЯ (нарушение = провал задачи)
1. НЕ трогать вёрстку: JSX-разметка компонентов (элементы, порядок, обёртки, классы, тексты, атрибуты, props/API) остаётся байт-в-байт той же. Нельзя добавлять/удалять классы, менять тексты, размеры, цвета, отступы, радиусы, тени, шрифты, прозрачности, z-index, состав и количество видимых элементов.
2. НЕ менять дизайн, концепцию и анимационный рисунок: те же траектории, тайминги, количество искр/частиц, свечения, blur, шум-зерно, курсорный луч, Lenis smooth scroll, параллаксы, GSAP/Motion-эффекты, печати, руны. Никаких «упрощу анимацию, чтобы было быстрее».
3. НЕ отключать и не урезать функции: курсорный луч (TorchBeam), Lenis, ScrollTrigger-эффекты, схемы, игры, тосты, темы, reduced-motion, клавиатуру, aria.
4. НЕ менять маршруты (#/…), ключи localStorage (ps_swiss_*), формат данных, single-file сборку (выход остаётся один dist/index.html; новые зависимости запрещены; можно использовать уже установленные и D:\DesignWebStack как источник знаний).
5. Разрешено менять только «внутренности»: TS/TSX-логику компонентов (хуки, эффекты, refs, memo, планировщики, rAF, наблюдатели, canvas-код, GSAP-настройки), в CSS — ТОЛЬКО производительно-нейтральные для вида свойства: will-change (точечно, снимать после), contain, content-visibility (только если нет CLS/скачков прокрутки), transform: translateZ(0) для изоляции слоя, animation-play-state: paused для элементов ВНЕ вьюпорта (при полном сохранении вида видимой области), backface-visibility, pointer-events только если это не влияет на клики/выделение. Атрибуты вроде decoding="async"/fetchpriority на существующих <img> можно ставить через DOM-API в эффектах, не меняя JSX.
6. Если сомневаешься, меняет ли правка вид/поведение — не делай её или докажи скриншот-диффом, что вид идентичен (тема contrast/light/dark, 1440×900 и 390×844, состояния покоя/ховера/активности/победы).

## Что считается полезной оптимизацией (примеры легальных мер)
- React: memo/useMemo/useCallback для тяжёлых подписок и компонентов; state → ref для 60-герцовых обновлений; отказ от setState в pointermove/scroll; стабильные ключи; батчинг; вынос констант/массивов из рендера; ленивое создание объектов.
- Кадровый цикл: один общий rAF-планировщик/тикер на приложение; dirty-флаги; остановка rAF, когда ничего не движется; пауза при document.hidden и вне вьюпорта; throttle до частоты дисплея; time-corrected dt.
- Слушатели: passive: true для scroll/pointermove/touch; без capture, где не нужен; единый обработчик вместо многих; снятие в cleanup; НЕ читать layout (getBoundingClientRect/offsetHeight/scrollTop) в pointermove/scroll — кэшировать прямоугольники и пересчитывать по resize/scroll в rAF; разделять чтение и запись DOM (никакого layout thrashing).
- Компоновка: анимировать только transform/opacity; не анимировать filter/blur/box-shadow/width/height/top/left; will-change точечно (на реально анимируемых элементах, снимать по завершении); свои композитные слои для больших анимируемых блоков; изоляция через contain: layout paint style / content-visibility (проверить отсутствие мерцания и сдвига полосы прокрутки).
- Бесконечные CSS-анимации: оставить визуал, но останавливать (animation-play-state: paused через класс/атрибут, управляемый IntersectionObserver) всё, что вне вьюпорта; по возможности использовать только transform/opacity-петли; при выборе «много мелких элементов» — не плодить анимации на невидимых дублях.
- Canvas-луч (torchBeam): dirty-rect/частичная перерисовка, отметка «ничего не изменилось — не рисуем», пауза вне зон/в покое/в hidden, ограничение частоты отрисовки до частоты дисплея, кэш градиентов/спрайтов/цветов, отказ от аллокаций в кадре, корректный DPR-скейл без размытия (если уменьшишь разрешение — докажи скриншотами, что вид не изменился), context: { alpha: true, desynchronized: true } где уместно, отказ от перечитывания getBoundingClientRect в pointermove.
- GSAP/Lenis: не плодить глобальные ScrollTrigger.refresh() (один раз после стабилизации раскладки: шрифты/картинки/hero); создавать триггеры лениво (когда секция близко к вьюпорту); once:true где возврат не нужен; batch/один контекст на компонент; корректный revert; ScrollTrigger.config({ ignoreMobileResize: true }) при необходимости; Lenis не должен слать ScrollTrigger.update чаще, чем нужно; один тикер (gsap.ticker) — не дублировать requestAnimationFrame.
- Motion (framer-motion): бесконечные/простые петли переводить на CSS/WAAPI без изменения вида; не монтировать анимации для невидимых элементов; AnimatePresence аккуратно; useInView-гейты на вход; не допускать параллельных тяжёлых Motion-анимаций на десятках узлов (если это не меняет картинку — группировать/ускорять завершение).
- SMIL <animateMotion> (бегунки цепочек): если профиль показывает, что SMIL грузит main thread — заменить на CSS transform/rAF-движение по тому же пути и с той же скоростью (вид 1:1), иначе оставить.
- Загрузка и декод: прогрев/декодирование фоновых картинок следующего маршрута (new Image().decode()), decoding="async" через DOM-атрибут, avoid decode во время анимации появления; проверить порядок шрифтов/LCP; при желании — пережатие ассетов только если результат визуально идентичен (скриншот-дифф), размеры и пропорции те же.
- Мерцания: найди источники (старт hero-line/reveal из скрытого состояния, ScrollTrigger.refresh на смене маршрута, декод изображений, view-transition темы, Lenis scrollTo, content-visibility) и убери причину, не меняя дизайн (например, невидимое состояние не должно «мигать»; состояние покоя всегда видимое).
- Утечки: после 10 переходов между маршрутами число слушателей, ScrollTrigger, rAF-циклов, канвасов и анимаций не должно расти; все эффекты с cleanup.

## Запрещено (антипаттерны)
- Убирать/упрощать анимации, искры, свечения, blur, зерно, луч, параллаксы; уменьшать число видимых частиц; менять тайминги «на глаз».
- Менять JSX/классы/тексты/цвета/отступы/шрифты/структуру; добавлять или удалять DOM-узлы; менять props и API компонентов.
- Прятать тяжёлое через display:none/visibility:hidden/opacity:0 (меняет вид/доступность).
- Отключать Lenis/GSAP/луч/rive «чтобы не тормозило»; ставить transition: all; вешать will-change на всё; вводить вечные setInterval; читать layout в цикле; хранить 60-герцовые значения в React state; добавлять зависимости; разбивать сборку на несколько файлов; менять localStorage/маршруты; ломать reduced-motion и клавиатуру.

## Цели (замерять до/после, «ощущение 200 FPS»)
- Главный поток: JS-работа ≤ 4 мс на кадр (p95) при прокрутке и движении мыши по hero; ни одного кадра > 16.7 мс (по возможности p99 ≤ 8 мс), 0 long tasks (> 50 мс) во время скролла/pointer-движения.
- Покой/idle: rAF-циклы останавливаются, активны только видимые анимации; CPU около нуля.
- Переключение маршрута: первый осмысленный кадр < 100 мс, без белой вспышки и скачков; ≤ 1 long task (< 80 мс) на переход; декод фонов не блокирует появление.
- CLS ≈ 0; мерцаний нет (проверить покадровыми скриншотами/записью экрана).
- Память/утечки: после 10 переходов туда-обратно счётчики слушателей/ScrollTrigger/анимаций/канвасов стабильны; heap не растёт монотонно.
- Сборка: npx.cmd tsc --noEmit — 0 ошибок; npm.cmd run build — ок; dist/index.html не больше +3 % (лучше меньше); консоль — 0 ошибок/предупреждений.
- Визуальный регресс: скриншоты «до/после» идентичны (темы contrast/light/dark; 1440×900 и 390×844; состояния: покой, hover, активный шаг схемы, победа/печать, открытое меню).

## Методика работы (обязательна)
1) Baseline: замерь метрики на маршрутах #/, #/lesson/6, #/lesson/4, #/games, #/diary, #/settings; сценарии: холодная загрузка, скролл 5 с, движение мыши по hero, клики в схеме, 10 переходов между маршрутами, переключение темы. Сохрани скриншоты в docs/perf/before/ и цифры в отчёт.
   ВАЖНО: замеры делай в ВИДИМОЙ вкладке браузера. В фоновой вкладке rAF/таймеры троттлятся — цифры недостоверны. Если пользуешься встроенным браузером MultiTool и вкладка «hidden» — открой реальное окно (computer_use / отдельный Chrome/Edge) или хотя бы предупреди об ограничении.
2) Профилируй: DevTools Performance (CPU 4× slowdown), Rendering (Paint flashing, Layer borders, FPS meter), PerformanceObserver (longtask, layout-shift, event timing), счётчик активных анимаций document.getAnimations(), самодельный rAF-сэмплер (код в разделе 3).
3) Гипотезы → правки ПО ОДНОЙ → замер «до/после» → вывод. Не меняй то, что профиль не подтвердил.
4) После правок: полный регресс — визуальные диффы, темы, 390, reduced-motion, клавиатура (Tab/Enter/Space в схемах), логика схем/игр, консоль, сборка.
5) Отчёт: docs/perf-report.md (таблица метрик до/после, файлы и суть правок, что проверено, что не удалось измерить, риски).

## Формат ответа
- Сначала — план и список гипотез по горячим точкам (кратко).
- Затем — правки по одной с замерами.
- В конце — отчёт: метрики до/после, список файлов, визуальная проверка (скриншоты), сборка, консоль, честные ограничения.
- Если какой-то пункт нельзя выполнить без изменения дизайна/вёрстки — НЕ делай его, явно напиши почему и предложи безопасную альтернативу.
```

---

## 2. Горячие точки: что именно смотреть (шпаргалка агенту)

1. **`TorchBeamCursor` / `torchBeam.ts`.** Открыть `#/` и `#/lesson/6`: в DevTools → Performance посмотреть, сколько времени занимает rAF-колбэк луча; в Layers/Paint flashing — перерисовывается ли canvas, когда мышь стоит, когда она вне hero, когда вкладка скрыта. Проверить: размер `canvas.width/height` и DPR, наличие `clearRect` каждый кадр, аллокации в цикле, `desynchronized`, кэш градиентов. На тач/reduced-motion код уже не стартует — не трогать это условие.
2. **Бесконечные CSS-анимации.** `document.getAnimations().filter(a => a.playState === 'running').length` на каждом маршруте (до/после). Проверить, что анимации ниже вьюпорта не «крутятся»: например, через IntersectionObserver добавлять класс-паузу (вид видимой области не меняется). Учесть: `mg-twinkle`/`Sparks` есть на каждом SVG-схеме (2–3 десятка узлов), `hero-twinkle` — на каждом hero.
3. **`.grain::before`.** Fixed-слой с шумом поверх контента — убедиться, что он в собственном композитном слое и не вызывает repaint контента под ним; проверить на скролле (Paint flashing должен молчать).
4. **`.aurora`.** `filter: blur(80px)` на анимируемом элементе — замерить Paint/Composite; если используется, заменить на эквивалентный предразмытый слой (радиальный градиент с альфой/`background-image` без блюр-фильтра), сверить скриншотом.
5. **`Layout.tsx` (33–49).** `measure` на каждом scroll-событии: обернуть в rAF-throttle, сравнивать с текущим значением, `passive: true` уже есть; убедиться, что нет лишних ререндеров (React DevTools Profiler / Performance).
6. **`App.tsx` (46–100).** Lenis + ScrollTrigger: один ли refresh на маршрут, нет ли дублей при StrictMode, не блокирует ли `lenis.scrollTo(0)` первый кадр; `lagSmoothing(0)` — проверить, не даёт ли пропусков при подвисаниях.
7. **`motion.tsx`.** `RawSvg` создаёт ScrollTrigger на каждый SVG-рисунок (в уроках их много: демо, сайдбар, «следующий шаг», success-экран) — проверить число триггеров на `#/lesson/6` (`ScrollTrigger.getAll().length` через динамический импорт), ленивое создание (по `useInView` с rootMargin), один общий `gsap.context`.
8. **Hero-параллаксы (7 компонентов).** `getBoundingClientRect` в `pointermove` → кэшировать rect (обновлять по resize/scroll); rAF-цикл уже само-останавливается в покое (`settled`) — проверить это у всех; не писать `.style.translate` и `.style.transform` одновременно (только один механизм).
9. **`fx.tsx` (SpotlightCard/TiltCard/Magnetic).** Убедиться, что `onMouseMove` не вызывает setState (только CSS-переменные/прямые записи), и что тени/градиенты не вызывают дорогой repaint на каждом движении мыши.
10. **Схемы (`figures/*`).** SMIL-бегунки в MotionChain (2 круга, 9 с) и `motion`-анимации: проверить, что rAF-воронка Motion не крутится постоянно, когда всё завершено; `Sparks` — 20–26 twinkle на схему; `useFigureMotion` — двойной `useInView` на схему (ок, но проверить, что не создаёт лишних наблюдателей).
11. **Сборка/ассеты.** В `dist/index.html` 7,18 МБ base64: замерить FCP/LCP, время декода и появление hero-фона при переходах; прогрев картинки следующего маршрута (`img.decode()`), `decoding="async"` через DOM-атрибут; проверить, что байты не растут после оптимизаций.
12. **React-дерево.** Проверить, что `AppProvider` value стабилен; что частые события (таймер игры, скролл-прогресс, наведение) не ререндерят страницы целиком; использовать `memo` на тяжёлых списках/секциях, не меняя JSX.

---

## 3. Скрипты замеров (вставлять в консоль/через browser evaluate в ВИДИМОЙ вкладке)

```js
// 1) Сэмплер кадров (кадр = rAF-дельта). Запускай на 4–6 секунд во время прокрутки/движения мыши.
window.__perfStart = (ms = 4000) => new Promise((resolve) => {
  const deltas = []; let t0 = 0; let last = 0;
  const loop = (t) => {
    if (!t0) { t0 = last = t; requestAnimationFrame(loop); return; }
    deltas.push(t - last); last = t;
    if (t - t0 < ms) requestAnimationFrame(loop);
    else {
      const sorted = [...deltas].sort((a, b) => a - b);
      const q = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
      const avg = deltas.reduce((s, x) => s + x, 0) / deltas.length;
      resolve({
        frames: deltas.length,
        fps: +(1000 / avg).toFixed(1),
        p50: +q(0.5).toFixed(2), p95: +q(0.95).toFixed(2), p99: +q(0.99).toFixed(2), max: +q(0.999).toFixed(2),
        over16_7: deltas.filter((x) => x > 16.7).length,
        over33: deltas.filter((x) => x > 33).length,
      });
    }
  };
  requestAnimationFrame(loop);
});

// 2) Long tasks (включить до сценария, потом прочитать).
window.__longTasks = [];
new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__longTasks.push(Math.round(e.duration)); })
  .observe({ type: 'longtask', buffered: true });

// 3) Сдвиги раскладки.
window.__cls = 0;
new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
  .observe({ type: 'layout-shift', buffered: true });

// 4) Активные анимации / утечки.
window.__anim = () => ({
  running: document.getAnimations().filter((a) => a.playState === 'running').length,
  all: document.getAnimations().length,
});
window.__leakProbe = () => ({
  canvases: document.querySelectorAll('canvas').length,
  running: document.getAnimations().filter((a) => a.playState === 'running').length,
});
```

Проверка GSAP-триггеров (из консоли, после динамического импорта):
```js
const m = await import('/assets/…'); // проще: window.__st = (await import('gsap/ScrollTrigger')).ScrollTrigger.getAll().length — только в dev/через Vite
```

---

## 4. Чек-лист приёмки

- [ ] JSX/классы/тексты/структура не изменены (diff по разметке пустой; скриншоты до/после идентичны в contrast/light/dark, 1440×900 и 390×844, в ключевых состояниях).
- [ ] Все функции на месте: TorchBeam-луч, Lenis, GSAP-параллаксы/триггеры, схемы и их игры, печати, темы, reduced-motion, клавиатура/aria.
- [ ] Scroll: 0 long tasks > 50 мс; p95 кадра ≤ 8 мс (в идеале ≤ 6 мс); ни одного > 33 мс.
- [ ] Pointer-движение по hero: p95 ≤ 8 мс; луч не рисует лишнего в покое/вне зон/hidden.
- [ ] Покой: rAF-циклы остановлены, активны только видимые анимации; CPU ≈ 0.
- [ ] Переходы маршрутов: первый кадр < 100 мс, без вспышек/сдвигов; ≤ 1 long task < 80 мс.
- [ ] 10 переходов туда-обратно: число канвасов/анимаций/ScrollTrigger/слушателей не растёт; heap стабилен.
- [ ] `npx.cmd tsc --noEmit` — 0 ошибок; `npm.cmd run build` — ок; `dist/index.html` ≤ +3 % (лучше меньше); консоль — 0.
- [ ] Отчёт `docs/perf-report.md` с таблицей метрик до/после и списком правок; `docs/perf/before/*`, `docs/perf/after/*` — скриншоты.

## 5. Частые ошибки, из-за которых «оптимизация» ломает проект

- Заменить `filter: blur`/тени/зерно на «похожее» — визуал меняется; так нельзя, только эквивалент с проверкой скриншотами.
- Уменьшить число искр/частиц/лучей или замедлить анимации — меняется рисунок; запрещено.
- Добавить `will-change: transform` на сотни элементов — память/композитор страдают; только точечно.
- Спрятать `display:none` нижние секции — ломает доступность/скролл/поиск; вместо этого `content-visibility: auto` + `contain-intrinsic-size` (проверить CLS) и пауза анимаций вне вьюпорта.
- Замерять FPS в фоновой вкладке встроенного браузера — цифры недостоверны (rAF/таймеры троттлятся).
- Чинить `ScrollTrigger.refresh()` частыми вызовами — наоборот, плодит пики; refresh — один раз после стабилизации макета.
