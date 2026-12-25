# Motion spec — «Память как система» (продакшн-слой)

Токены движения (CSS `:root` + `src/lib/motion.ts`):

| Токен | Значение |
|---|---|
| `--motion-fast` / `MOTION.fast` | 120 ms — hover/press-микрореакции |
| `--motion-base` / `MOTION.base` | 200 ms — состояния кнопок/табов |
| `--motion-medium` / `MOTION.medium` | 300 ms — enter экранов, тултипы |
| `--motion-slow` / `MOTION.slow` | 600 ms — появления карточек, draw-stagger |
| `--motion-reveal` / `MOTION.reveal` | 900 ms — reveal секций, маски строк, счётчики |
| `--motion-stagger` / `MOTION.stagger` | 55 ms — шаг stagger |
| `--motion-ease-out` | `cubic-bezier(.16, 1, .3, 1)` — основной (expo-out) |
| `--motion-ease-inout` | `cubic-bezier(.65, 0, .35, 1)` |

## Сцены

| Сцена | Триггер | Тайминг / изинг | Инструмент | Reduced-motion фолбэк | Риск |
|---|---|---|---|---|---|
| Кинетический hero-заголовок (слова из-под линии + fade-подзаголовок) | mount главной, 1 раз за сессию (`sessionStorage.ps_hero_played`) | 1.05 s / stagger 55 ms / expo.out; fade 0.9 s, задержка 0.28 s | GSAP (`gsap.fromTo` внутри `gsap.context`) | заголовок сразу видим, анимация не запускается | повтор при возврате на главную исключён флагом сессии |
| Hero 3D «созвездие памяти» | mount + pointer + scroll | непрерывно (`useFrame`), lerp 0.04 | R3F / Three.js | SVG-фолбэк (на ≤900 px, без WebGL, при reduced motion) | пауза вне вьюпорта (`frameloop=never`), dpr ≤ 1.75, без 3D на мобилках |
| Появление секций (Reveal) | ScrollTrigger `top 88%`, once | 0.85 s / power3.out, y=26 | GSAP ScrollTrigger | контент виден сразу (без inline-скрытия) | cleanup `ctx.revert()` при unmount |
| Маска строк заголовков (`MaskLine`) | `whileInView`, once | 0.9 s / expo-out, y 112%→0 | Motion | `initial=false` — текст статичен | `overflow-hidden` с `pb` — не режет выносные элементы |
| Draw-SVG схем (`DrawSvg`) | ScrollTrigger `top 86%`, once | 0.75 s, stagger 28 ms, power2.out | GSAP + `pathLength=1` | линии сразу видны (dash-атрибуты не ставятся) | после complete снимаются dash-стили; меняет только `stroke-*` |
| Пульс «горячего» узла + hover-увеличение фигуры | CSS / hover | 2.8 s ease-in-out | CSS keyframes | анимация выключена глобальным reduced-motion | только `transform`/`opacity` |
| «Дворец растёт» (`PalaceProgress`) | изменение `doneCount` | `stroke-dashoffset` 1.1 s expo-out, задержка 40 ms × индекс | CSS transition + inline offset | дворец сразу в конечном состоянии | 9 сегментов, `stroke-dashoffset` — GPU-friendly |
| «Красная нить» чтения урока (`ReadingThread`) | ScrollTrigger `scrub 0.35` | scrub, без easing | GSAP ScrollTrigger | нить скрыта (`scaleY(0)`), текст не задет | `position: absolute; pointer-events: none`, только ≥lg |
| Переход шагов play | клик «Далее/Назад/степпер» | 0.38 s / expo-out, сдвиг ±26 px по направлению | Motion (`key={step}`) | enter-анимация отключается (`reduced` проверяется в App; для Motion допустим мгновенный mount) | без `AnimatePresence mode=wait` — не блокирует навигацию |
| Квиз: верно / неверно | клик по варианту | верно: scale 1→1.015→1 + ripple 0.7 s; неверно: shake 0.4 s (x −5/5/−3/3) | Motion | без движения, остаётся цвет/статус | `aria-live` на счёте, `role=status` на разборе |
| Задача: галочка + тик | клик по заданию | scale 1→1.3→1 + rotate −7°→0, 0.32 s | Motion + WebAudio tick (если `sfx`) | только смена цвета/иконки | звук — только по жесту, громкость 0.035 |
| Церемония печати (`StampCeremony`) | клик «Вручить печать» → hold 800 ms (pointer или Space/Enter) | кольцо давления — rAF; таймер 800 ms — авторитетное завершение; halo 0.7 s; 14 чернильных брызг 0.65–0.9 s; thud WebAudio + `navigator.vibrate(12)` | Motion + rAF + setTimeout + WebAudio | одно нажатие ставит печать сразу (hold не требуется) | rAF может троттлиться в фоне → завершение по таймеру; cleanup при закрытии |
| Смена темы | клик по карточке темы в настройках | `::view-transition-new(root)` clip-path circle 0.55 s expo-out из координат клика | View Transitions API (`withThemeReveal`) | мгновенная смена темы | фолбэк при отсутствии API; класс `vt-theme` снимается по `finished` и по таймауту 900 ms |
| Тосты | добавление/удаление | spring 420/30, enter/exit 0.2–0.3 s | Motion (`AnimatePresence`) | мгновенно | до 3 одновременно, `aria-live=polite` |
| Счётчики (NumberTicker) | изменение значения | 0.9 s ease-out cubic (rAF) | rAF | сразу конечное число | cleanup rAF |
| Aurora-фон / shimmer / seal-orb | постоянно | 22 s / 2.4–3.4 s / 26 s | CSS | `animation: none` | только `transform`/`opacity`, `pointer-events:none` |
| «Карта дворца» | кнопка в шапке или клавиша `K` | Radix Dialog, fade overlay 0.2 s | Radix + Motion | без изменений | не срабатывает при вводе текста и с модификаторами; Esc/overlay/ссылка закрывают |
| Режим чтения урока | кнопка в крошках | мгновенное переключение layout (main 12 колонок, aside скрыт) | React state | — | `aria-pressed`, aside `aria-hidden` |

## Правила

- Новые анимации не добавлять без строки в этой таблице.
- Всё, что двигается, — только `transform` / `opacity` / `clip-path` / `stroke-dashoffset`; layout-свойства не анимируются.
- Все слушатели/таймеры/rAF/GSAP-контексты чистятся при unmount (проверено: `Reveal`, `DrawSvg`, `ReadingThread`, `StampCeremony`, `Hero3D` через `frameloop`).
- Прерывание навигации не зависит от завершения exit-анимаций: view монтируется сразу (enter-only).
- На мобильных: 3D не монтируется, остаются SVG-фолбэк и облегчённые CSS-эффекты.
