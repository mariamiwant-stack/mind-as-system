# Mind as system — redesign

Переосмысленная версия однофайлового прототипа `../index.html` (курс мнемотехник «Mind as system»).
Оригинал не тронут и остаётся источником контента.

## Что это

- **Vite + React 19 + TypeScript**, **Tailwind CSS v4** (`@theme inline`, токены трёх тем), **shadcn/ui-стиль** компоненты на Radix.
- **Motion** (Framer Motion) — переходы экранов, микровзаимодействия, списки, счётчики.
- **GSAP + ScrollTrigger** — reveal-анимации скролла, появление hero-заголовка по словам.
- **Lenis** — плавный скролл, синхронизированный с ScrollTrigger (отключается при `prefers-reduced-motion`).
- **Three.js + React Three Fiber** — 3D-сцена «созвездие памяти» в hero (архитектура «созвездие узлов + вложенные многогранники»), лениво-безопасный фолбэк: SVG на узких экранах / reduced motion / без WebGL.
- **Aceternity/Magic UI-паттерны** — spotlight-карточки, aurora-фон, 3D-tilt, magnetic-кнопки, number ticker, progress ring, shimmer — реализованы локально, без внешних зависимостей.
- **Rive / Spline** — предусмотрены слоты:
  - Rive: `src/components/RiveCanvas.tsx` + `Mascot.tsx`. Положите `mascot.riv` рядом с итоговым `index.html` и включите `window.__MASCOT_RIV__ = './mascot.riv'` (например, `<script>` в конце `index.html`) — заработает `@rive-app/react-canvas`. Без ассета используется идентичный по состояниям SVG+Motion «живой маскот», запросы в сеть не делаются.
  - Spline: сцена не входит в поставку (её нельзя сгенерировать офлайн — нужен редактор Spline). Роль 3D-акцента выполняет собственный R3F-объект; для подключения Spline добавьте `@splinetool/runtime` и `scene.splinecode` по инструкции в `docs/audit.md`.

## Запуск

```powershell
# из папки redesign
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc --noEmit && vite build → dist/index.html (один файл, офлайн)
npm run preview
```

**Готовый продукт:** `dist/index.html` — один самодостаточный файл (~2,66 МБ, gzip ~890 КБ): шрифты base64, CSS и JS инлайнятся через `vite-plugin-singlefile`. Открывается двойным кликом (file://) без интернета.

## Структура

```
redesign/
├─ dist/index.html            # итоговая сборка (один файл)
├─ index.html                 # шаблон Vite
├─ scripts/
│  ├─ extract-data.mjs        # извлечение данных из ../index.html → src/data/content.json
│  ├─ about-text.mjs, themes.mjs
│  └─ serve.mjs               # локальный статик-сервер для проверки
├─ src/
│  ├─ data/content.ts         # типизированный доступ к контенту (уроки, квизы, игры, печати…)
│  ├─ lib/                    # storage (совместимый с оригиналом), utils, hash-роутер
│  ├─ state/AppContext.tsx    # профиль, уроки, игры, дневник, печати, тосты
│  ├─ components/             # Layout, ui (shadcn-стиль), fx (Reveal, Spotlight…), Hero3D, Mascot, RiveCanvas
│  ├─ views/                  # 9 экранов: Home, Lesson, Play, Games, Game, Diary, Seals, Settings, About
│  └─ index.css               # токены, темы, шрифты, утилиты
└─ docs/
   ├─ audit.md                # инвентаризация, карта переноса, найденные дефекты
   ├─ design-system.md        # арт-дирекшн и дизайн-система
   └─ screenshots/            # скриншоты проверки (1440 / 390, светлая / тёмная)
```

## Совместимость данных

Ключи `localStorage` оригинальные: `ps_swiss_dashboard_v1`, `ps_swiss_lesson_1_v1`…`ps_swiss_lesson_9_v1` (урок 5 — `ps_swiss_lesson_v1`), `ps_swiss_games_v1`, `ps_swiss_games_rec_v1`, `ps_swiss_diary_v1`, `ps_swiss_seals_v1`, `ps_intro_v1`.
Hash-маршруты тоже: `#/`, `#/lesson/N`, `#/lesson/N/play`, `#/games`, `#/game/<id>`, `#/diary`, `#/seals`, `#/settings`, `#/about`.

## Ограничения

- Rive-анимация и Spline-сцена не созданы (это GUI-редакторы; офлайн их не сгенерировать) — используются слоты с фолбэками, см. выше.
- Intro-заставка оригинала не переносилась (в новой версии её нет; ключ `ps_intro_v1` игнорируется, не мешает).
- Вступление/звук печатей: звук — настройка сохраняется, но ceremony-экран вручения заменён на «Вручить печать» с тостом.
