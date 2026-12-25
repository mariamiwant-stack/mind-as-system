# Аудит и карта переноса

## Что было (оригинал `../index.html`, 5 839 строк, ~700 КБ)

Однофайловое офлайн-приложение, `lang="ru"`:

- **9 экранов**: `#/` (главная), `#/lesson/N`, `#/lesson/N/play`, `#/games`, `#/game/<id>`, `#/diary`, `#/seals`, `#/settings`, `#/about`.
- **Данные** (извлечены скриптом `scripts/extract-data.mjs` в `src/data/content.json`, без ручного копирования текстов):
  - `DATA` — профиль-демо, 6 модулей, 12 уроков, 5 игр, дневник;
  - `LESSONS` (1–9) — теория, разбор с SVG-схемой, задачи, чек-лист, научная опора;
  - `QUIZ` (1–9) — по 3 вопроса с разбором;
  - `GAMES` + `GAME_*` — 5 игр и их механики; `SEALS` + `SEAL_ICONS`; `THEMES` (3); `ST_LEVELS` (5); `PLAY_STEPS`, `TOC_ITEMS`, `DIARY_EX`, `DOW_SHORT`, `MONTHS_RU`.
- **Состояние**: `ps_swiss_dashboard_v1`, `ps_swiss_lesson_1..9_v1` (урок 5 — `ps_swiss_lesson_v1`), `ps_swiss_games_v1`, `ps_swiss_games_rec_v1`, `ps_swiss_diary_v1`, `ps_swiss_seals_v1`, `ps_intro_v1`.
- **Стиль**: редакционная «бумага и чернила», Literata / Golos Text / JetBrains Mono (WOFF2 base64, 8 @font-face), красный акцент, 3 темы (`contrast` / `light` / `dark`), prefers-reduced-motion.

## Слабые места оригинала

- В ERB-стиле: много дублирования разметки (render-функции собирают HTML строками), один файл на 700 КБ, шрифты в CSS-строках.
- Мало движения: анимации только hover/переходы; hero статичен, гравюра-SVG без 3D.
- Нет выраженной иерархии «бенто»-блоков, монотонная сетка; мелкие подписи и счётчики визуально теряются.
- Доступность средняя: `aria` есть, но нет skip-link; квиз без live-статуса; навигация по TOC без scroll-spy (был IntersectionObserver только в оригинале — перенесён).

## Карта переноса

| Было (ванильный JS) | Стало (React) |
|---|---|
| `renderHeader/Hero/Next/Path/Games/Diary/Seals` | `views/HomeView.tsx` + `components/Layout.tsx` |
| `renderLessonView`, `initLessonScrollSpy`, `bindLessonEvents` | `views/LessonView.tsx` (scroll-spy через IntersectionObserver) |
| `renderPlay`, `goPlayStep`, `finishPlay` | `views/PlayView.tsx` |
| `renderGamesView`, `renderGameView` + 5 механик | `views/GamesView.tsx`, `views/GameView.tsx` (тот же алгоритм и подсчёт очков/звёзд) |
| `renderDiaryView`, `diarySubmit`, календарь, серия | `views/DiaryView.tsx` |
| `renderSealsView`, `syncSeals`, `stampSeal` | `views/SealsView.tsx`, `state/AppContext.tsx` |
| `renderSettingsView`, экспорт/импорт/сброс | `views/SettingsView.tsx` (Radix Dialog вместо самописной модалки) |
| `renderAboutView` | `views/AboutView.tsx` (Radix Accordion для «Как устроен урок») |
| глобальные `DATA/LSN/GSN/DIARY/SEALS` | `AppContext` + `lib/storage.ts` (ключи и форматы сохранены) |
| `toast()` | `Toasts` + `toast()` в контексте (AnimatePresence, live-region) |

## Найденные и исправленные дефекты

1. **Блокирующие exit-анимации.** Первая версия использовала `AnimatePresence mode="wait"` для смены экранов, шагов play и фаз игры. В фоновой вкладке (и при отключённом rAF) exit-анимация не завершается → новый экран не монтируется, навигация «залипает». Заменено на enter-only переходы (новый view монтируется сразу).
2. **404 в консоли.** `fetch('./mascot.riv', HEAD)` и отсутствие favicon давали две ошибки. Проверка Rive вынесена в явный опт-ин (`window.__MASCOT_RIV__`), добавлен инлайн-favicon → консоль чистая.
3. **Потеря контейнера.** У части новых экранов не было `container-x` — контент прилипал к краям на широких экранах. Добавлено.
4. **Рекорды игр.** В оригинале `saveGameRecords()` вызывался только при `isNew`, из-за чего улучшение звёзд без нового рекорда могло не сохраниться. В новой версии запись сохраняется при любом улучшении `rec`/`stars`.
5. **Совместимость.** `ps_intro_v1` не используется (заставки нет), но не удаляется; остальные ключи читаются/пишутся в прежних форматах.

## Проверка (выполнена в браузере на собранном `dist/index.html`, отданном локальным сервером)

- Все 9 маршрутов открываются, заголовки соответствуют экранам.
- Урок 6: клик по задаче (aria-pressed=true), ответ в квизе, «Завершить урок» → `finished:true`, XP 850 → 910.
- Play (урок 7): Теория → Разбор → Практика → Чек-лист → «Урок пройден»; состояние сохраняется.
- Игры: «Карточки» — старт, 16 карточек (medium, 8 пар), HUD «Ходов».
- Дневник: добавление записи 24 → 25, удаление, календарь, серия.
- Печати: 9 карточек, фильтры, вручение.
- Настройки: переключение тем (dark → contrast), сброс через диалог, экспорт/импорт.
- Совместимость: предустановленный `ps_swiss_dashboard_v1` (xp 1234, theme dark, userName «Тест») подхватился после reload (шапка 1234, тёмная тема, приветствие «Тест»).
- Консоль: 0 ошибок; внешних запросов нет.
- Мобильный вид (390×844): 3D заменяется на SVG-фолбэк, вёрстка в одну колонку.
- `prefers-reduced-motion`: Reveal/GSAP/Lenis/aurora/shimmer отключаются (проверено кодом: все анимации обёрнуты в проверку и CSS media query).

## Известные ограничения

- **Spline** и **Rive** — GUI-редакторы; ассеты (`.splinecode`, `.riv`) офлайн не генерируются. В коде оставлены слоты: Rive (`window.__MASCOT_RIV__` + `mascot.riv`) и R3F-сцена как 3D-акцент. Для подключения Spline: `npm i @splinetool/runtime`, положить `scene.splinecode` в `public/`, добавить компонент-обёртку в `HomeView`/`AboutView` вместо R3F-блока.
- Заставка-intro оригинала не воспроизведена (в новой версии её нет).
- Церемония «нажми и держи» для печатей заменена кнопкой «Вручить печать» с тостом; звук печатей как настройка сохранён.
- Импорт прогресса в настройках перезагружает страницу (вместо точечного перерендера), чтобы гарантированно перечитать все слои состояния.
