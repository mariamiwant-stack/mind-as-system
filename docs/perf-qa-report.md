# QA-отчёт: плавность скролла и hero (2026-12-26, финальная версия)

## Как измерялось
- Edge 159 headless (CDP), 1440×900, DPR 1; локальная сборка `dist/index.html` через `http://127.0.0.1:4317/`.
- Сценарии: `idle` 1.5 c; `scrollDown` 70 колёс по 120 px; `scrollUp` 70 колёс по −120 px; `mouseHero` 160 pointermove по `.hero-cinema`.
- Метрики: rAF-дельты (avg / p95 / p99 / max, число кадров >50/>100 мс), LoAF (`long-animation-frame`), `longtask`, `Tracing` (`devtools.timeline`), `Performance.getMetrics`.
- Примечание о среде: в части промежуточных прогонов headless отдавал кадры на 30 Гц (idle 33.3 мс при пустом about:blank 16.7 мс) — эти прогоны (`qa-after3/4.json`) в таблицу не включены. Финальный замер `qa-final.json` — 60 Гц (idle 16.7 мс). Предыдущий замер на той же сборке до правок этого раунда — `qa-now.json` (60 Гц).

## Итог: baseline → финал (60 Гц)

| фаза | метрика | baseline | финал |
|---|---|---|---|
| idle | avg / p99 / max | 17.4 / 50.0 / 50.0 | 16.7 / 17.1 / 17.1 |
| idle | >50 мс / LoAF total-max | 0 / 51-51 | 0 / 0-0 |
| scrollDown | avg / p95 / p99 / max | 21.4 / 19.2 / 283.1 / 316.5 | 19.7 / 16.8 / 166.5 / 249.9 |
| scrollDown | >50 мс / >100 мс / LoAF total-max | 6 / 3 / 1177-310 | 4 / 3 / 716-248 |
| scrollUp | avg / p99 / max | 16.9 / 17.7 / 67.9 | 16.7 / 16.9 / 17.0 |
| scrollUp | >50 мс / LoAF total-max | 1 / 65-65 | 0 / 0-0 |
| mouseHero | avg / p95 / p99 / max | 22.9 / 17.3 / 199.9 / 648.3 | 20.0 / 16.8 / 166.7 / 266.6 |
| mouseHero | >50 мс / >100 мс / LoAF total-max | 7 / 6 / 2017-650 | 6 / 4 / 1003-281 |

Контроль: `longtask` = 0 во всех фазах, ошибок консоли 0, `npm run build` (tsc --noEmit + vite) — ок, `dist/index.html` 7 170,68 kB.
Промежуточное состояние до правок этого раунда (`qa-now.json`): scrollDown max 366.5 / LoAF 6-1227-371; mouseHero max 866.3 / LoAF 7-2594-870.

## A/B-эксперименты
- CSS scroll-driven параллакс отключён: scrollDown max 333 мс, LoAF 5/329 — не меняется; Recalc scrollDown 42 против 71 → не причина пиков.
- torch-beam отключён (NOBEAM): mouseHero чистый (max 33.3, LoAF 0) → **canvas-луч — причина пиков mouseHero**; scrollDown без изменений (max 249.8) → у скролла отдельная причина.
- GL-рендерер в headless: `ANGLE (AMD, AMD Radeon(TM) Graphics, Direct3D11)` — не SwiftShader; тем не менее пики — `GPUTask` в GPU-процессе.

## Причины (трейс trace2.json + LoAF)
- Главный поток рендерера лёгкий: `RunTask` >12 мс — всего 9 шт. / 132 мс / max 22 мс. `UpdateLayoutTree` 569 вызовов / 664 мс (в основном поддеревья 55–57 элементов — `[data-anim-paused] *`), `Layerize` 560/447 мс, `Commit` 560/367 мс, `FireAnimationFrame` 1324/488 мс.
- Пики — `GPUTask` в GPU-процессе (CrGpuMain): 292 / 324 / 586 / 299 / 315 / 588 мс. Атрибуции скриптов у LoAF нет → время уходит на GPU-работу (растеризация/компоновка/шейдеры), а не на JS.
- **mouseHero**: спайки отрисовки canvas-луча (полноэкранный 2D canvas: градиенты, `drawImage` спрайтов, `lighter`). Больше всего страдают первые ~2–3 с после появления луча — «холодные» кадры и компиляция пайплайнов.
- **scrollDown**: пики при первом прокручивании вниз (первичная растеризация/компоновка секций ниже hero в GPU-процессе). `scrollUp` после этого чистый — контент уже отрисован.

## Внесённые правки
1. `src/components/home/HeroCinema.tsx` — кеш `getBoundingClientRect()` в pointer-parallax (инвалидация по scroll/resize вместо чтения на каждый pointermove).
2. `src/components/cursor/torchBeam.ts`:
   - lowPower-режим: DPR 0.75 (было 1.0/1.25), отрисовка через кадр (~30 Гц), половина пылинок;
   - быстрый вход в lowPower: 2 кадра с `rawDt > 34 мс` → экономный режим сразу (раньше — окно 1.2 с);
   - прогрев: через 900 мс после старта (пока курсор ещё не двигался) один раз отрисовать все эффекты в тёмном и светлом режиме и очистить canvas — Skia/GPU компилируют пайплайны заранее, первый проход мыши идёт без «ступенек».

## Раунд 2: точечная пауза анимаций и диагностика GPU-пиков

### Правки раунда 2
3. `src/App.tsx` — пауза анимаций вне вьюпорта переведена на точечный WAAPI: при выходе секции из вьюпорта паузим только `getAnimations({ subtree: true })` со статусом `running` (`a.pause()`), при входе — возобновляем только поставленные нами на паузу (`a.play()`). Атрибут `data-anim-paused` остался маркером состояния; `data-anim-sleep` для скрытой вкладки не тронут.
4. `src/index.css` — убрано универсальное правило `[data-anim-paused], [data-anim-paused] *, … { animation-play-state: paused !important }`; правило `html[data-anim-sleep] *` оставлено.
5. `src/components/home/HeroCinema.tsx` — pointer-parallax пишет `transform` только при изменении округлённого смещения (шаг 0.02 px), при затухании lerp доводит точно до цели и останавливает rAF; в хвосте движения кадры не будят пересчёт стилей впустую.
6. `src/components/cursor/torchBeam.ts` — lowPower DPR 0.75 → 0.5.

### Замеры после правок раунда 2 (probe2, 60 Гц, 1440×900)
| фаза | метрика | base2 (до раунда 2) | waapi1 (после) |
|---|---|---|---|
| idle | avg/max, Recalc | 17.0/17, 105 | 16.7/17, 108 |
| scrollDown | p99/max, >100, LoAF | 183.1/200, 3, 5/204 | 199.8/200, 3, 5/213 |
| scrollUp | max, Recalc | 16.9, 329 | 16.8, 327 |
| mouseHero | p99/max, >100, LoAF | 166.7/300, 4, 7/305 | 166.5/317, 4, 8/324 |

`qa-perf.mjs`: `qa-final2.json` — scrollDown max 333.5 / LoAF 6-1087-336, mouseHero max 583.1 / LoAF 8-1763-594; `qa-final3.json` — scrollDown max 333.1 / LoAF 6-1108-336, mouseHero max 848.6 / LoAF 8-2217-844 (idle в final2 дал LoAF 100, в final3 — 0). Разброс между прогонами большой (mouseHero max 267–849). `longtask` 0, ошибок консоли 0, `tsc --noEmit` + `npm run build` ок (`dist/index.html` 7 171,02 kB).
→ Правки раунда 2 метрики не изменили (в пределах шума).

### Новые данные о причинах
- **scrollDown — растрирование тайлов в GPU-процессе.** `trace-gpu.json` (`analyze-gpu.mjs`): `GPUTask` 336.1 мс → `RendererRasterWorker` 336.0 мс → `RasterDecoderImpl::DoEndRasterCHROMIUM::Flush` 314.9 мс (ещё 266.5 и 63.5 мс), `SkiaOutputSurfaceImplOnGpu::FinishPaintRenderPass` 170.1 / 70.4 мс, `SwapBuffers` до 68.2 мс. Главный поток рендерера за весь скролл лёгкий: `FireAnimationFrame` max 15.4 мс, `FunctionCall` max 15.3 мс, `UpdateLayoutTree` 129 вызовов / 112 мс (max 13.0). То есть это первичное растрирование новых тайлов, а не JS/лейаут.
- **RecalcStyleCount — тики анимаций в headless, а не `[data-anim-paused] *`.** `chk2.mjs`: twinkle вкл → 60 пересчётов/с, выкл → 1/с; один div с CSS-анимацией opacity/transform → 50/с; с `will-change` → 60/с. `chk3.mjs`: SMIL `<animate opacity>` → 43/с, SMIL `animateTransform` → 62/с, WAAPI → 122/с. В headless любой способ анимации (CSS/SMIL/WAAPI) даёт пересчёт стилей на кадр: idle 108 пересчётов на 108 кадров (twinkle), mouseHero 329 на 325 кадров (twinkle + запись transform параллакса). Убрать до +≤50 можно только выключив анимации, т.е. ценой дизайна. Правка WAAPI снимает пересчёт всего поддерева при переключении паузы, но не пересчёт от тиков.
- **mouseHero — canvas-луч в GPU-процессе headless, независимо от пикселей и DOM.** Не помогли: `hoverOff` (`a,button{pointer-events:none}` — max 766, LoAF 6/765); `display:none` на canvas; отключение pointer-параллакса; lowPower DPR 0.5. Частично помогло только отключение twinkle (LoAF 4/198). Чисто — только когда компонент луча не смонтирован (NOBEAM: max 33.3). Т.е. пики даёт сам факт выполнения draw-команд canvas в GPU-процессе headless; на живом GPU в обычном окне не проверено.

## Что осталось (DoD не выполнен полностью)
- scrollDown: 3 кадра >100 мс (max 249.9 в `qa-final`, 333.1 в `qa-final3`), LoAF 6 (max 336) — растрирование новых тайлов в GPU-процессе headless; без упрощения контента не убирается.
- mouseHero: 4–5 кадров >100 мс (max 266.6 в `qa-final`, 583–849 в `qa-final2/3`), LoAF 8 (max 281–844) — canvas-луч в headless; идеал без луча — 17 мс.
- RecalcStyleCount: ~+500 пересчётов за прогон (~1 на кадр с анимацией) — причина в тиках анимаций в headless; цель +≤50 без отключения анимаций недостижима.

## Файлы
- `src/components/home/HeroCinema.tsx`, `src/components/cursor/torchBeam.ts`, `src/App.tsx`, `src/index.css`
- `docs/prompt-perf-qa-optimizer.md`, `docs/perf-qa-report.md`
- Харнесс: `%TEMP%\gigatool\qa-perf\` — `qa-perf.mjs`, `qa-trace.mjs`, `analyze-trace.mjs`, `analyze2.mjs`, `analyze-gpu.mjs`, `probe.mjs`, `probe2.mjs`, `chk2.mjs`, `chk3.mjs`, `trace-gpu.mjs`; результаты `qa-baseline.json`, `qa-after.json`, `qa-after2.json`, `qa-noparallax.json`, `qa-nobeam.json`, `qa-now.json`, `qa-final.json`, `qa-final2.json`, `qa-final3.json`, `trace2.json`, `trace-gpu.json`.
- `dist/index.html` пересобран (`npm run build`).
