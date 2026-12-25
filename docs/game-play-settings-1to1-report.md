# Тренажёры, пошаговый режим и настройки — перерисовка 1:1

Отчёт о переработке оставшихся экранов «Память как система» в стилистике «семьи» (как Курс, Тренажёры, Дневник, Печати, О курсе, Урок).

Дата: 2026-12-24

## Что сделано

### Ассеты
- `scripts/make-game-assets.ps1` — ресайз (1500 px, JPEG q72) 6 сгенерированных hero-фонов:
  - `src/assets/games/hero-{cards,chain,back,grid,shuffle}.jpg` (107–183 КБ)
  - `src/assets/settings/hero.jpg` (117 КБ)
- Оригиналы (2720×1536) лежат в `Chat-371`: `game-hero-*.jpg`, `settings-hero-wide.jpg`.

### Общие компоненты
- `src/components/PageFooter.tsx` — слим-футер «семьи»: эмблема + «Память как система» | «О курсе» | слоган, фон `assets/home/footer-city.jpg`.
- `src/components/CompactHero.tsx` — компактный hero (фото, eyebrow, строки заголовка, подзаголовок, плитки, действия, слоган) для `play` и `settings`.
- `src/components/game/GameHero.tsx` — полноэкранный hero игры (`min-h-[100svh]`): фон, искры, glow, GSAP-параллакс, `HeroLine` (reveal `hero-line-play`), `HeroTile`, `Magnetic`, кнопки «Начать игру» / «Все тренажёры», чипы рекорд / секунды / звёзды, слоган.
- `src/data/gameHero.ts` — конфиг hero для 5 тренажёров (`GAME_HERO`, `GAME_HERO_IMG`, `gameHeroMeta`, `gameHeroImg`).

### Экраны
- `src/views/GameView.tsx` — все 5 страниц `#/game/<id>`: `GameHero` → крошки → `LevelSwitch tone="warm"` → шапка (`h1` — название игры, лид, мета, рекорд со звёздами) → 4 стат-карточки `.game-stat` (время, очки, результат, рекорд) → поле `#game-field` с состоянием ready (правила 01–03 и «Начать игру») → playing (сетка карточек `.game-card--back/--open/--matched`, последовательности, сетка, микс) → result (звёзды, очки/время/рекорд, «Играть ещё», «К списку тренажёров»); сайдбар — Правила, Уровни (3 строки с активной полосой), иллюстрация `side-art.jpg`; `PageFooter`. Игровая логика (`createGameData`, `computeScore`, таймер, `finishGame`, обработчики, `LevelSwitch`, `gameLevelSpec`) перенесена 1:1.
- `src/views/PlayView.tsx` — `#/lesson/<n>/play`: `CompactHero` + крошки → степпер `.play-step` (4 шага: Теория, Разбор, Практика, Чек-лист) → контент шага (`TheoryBlock`, `DemoBlock`, `TasksBlock`+`QuizBlock`, `ChecklistBlock`+`ScienceBlock`), кнопки «Назад» / «Далее» / «Завершить урок · +XP»; экран «Урок пройден» (XP, карточка следующего урока с `LessonFigure compact mode="raw"`, «Вручить печать» при необходимости, «Перейти к следующему», «Вернуться к курсу»); `PageFooter`.
- `src/views/SettingsView.tsx` — `#/settings`: `CompactHero` + крошки + шапка с плитками (уровень, XP, серия) → секции 01 Профиль (форма имени), 02 Тема (`THEMES`, `withThemeReveal`), 03 Звук печатей (`role="switch"` с Motion-бегунком), 04 Данные (экспорт / импорт JSON), 05 Опасная зона (сброс с диалогом) → сайдбар (карточка профиля: буква-аватар, XP, серия, печати, прогресс уровня, `ProgressRing`, «Пройдено X из 12 уроков»); `PageFooter`.
- `src/components/Layout.tsx` — `overHero` расширен на `game`, `play`, `settings` (шапка поверх тёмного hero).
- `src/App.tsx` — глобальный футер не рендерится на `game`, `play`, `settings` (используется `PageFooter`).
- `src/index.css` — новый блок «Game / Play / Settings 1:1»: `.game-page`, `.play-page`, `.settings-page`, `.game-hero`, `.compact-hero`, `.compact-hero-title`, `.game-stat`, `.game-field`, `.game-card--back/--open/--matched`, `.game-chip`, `.game-slot`, `.play-step--current/--done/--todo` (базовые размеры/рамки — утилитами в разметке), `.settings-card`, `.settings-card--active`, `.settings-card--danger`, `.settings-input`, `.settings-btn`, правила `is-paused` и `prefers-reduced-motion`.

## Проверка
- `npx.cmd tsc --noEmit` — 0 ошибок (exit 0).
- `npm.cmd run build` — успешно; `dist/index.html` 7 050 385 байт (6,72 МиБ).
- Консоль браузера на 4318 и 4317 — 0 сообщений.
- Логика в браузере (4318, профиль не изменялся):
  - `#/game/cards`: hero, шапка, 4 стат-карточки, правила, 3 карточки сайдбара, `PageFooter`; «Начать игру» → скролл к полю, 16 карточек (8 пар), открытие карточек (`--open`), таймер довёл до экрана результата («Попробуй ещё», очки/время/рекорд, «Играть ещё», «К списку тренажёров»).
  - `#/game/chain`, `#/game/back`, `#/game/grid`, `#/game/shuffle`: hero с верными заголовками, старт, шаг запоминания с последовательностью/цифрами/словами, кнопки «Начать заново» и «Проверить».
  - `#/lesson/2/play`: `CompactHero`, один `h1`, степпер 4 шага; «Далее» ×3 переключает шаги (cur/done), на 4-м шаге — «Завершить урок · +60 XP».
  - `#/lesson/2/play` на изолированном профиле 4317 (урок уже пройден): экран «Урок пройден», XP, карточка следующего урока, «Перейти к следующему» / «Вернуться к курсу», `PageFooter`.
  - `#/settings`: `CompactHero`, 7 `.settings-card`, поля имени, 3 темы, переключатель звука (`role="switch"`, aria-checked меняется), экспорт/импорт, сброс.
- Ширина 390×844 (1440×900 и 768 ранее): `scrollWidth - innerWidth ≤ 0` на `#/settings`, `#/lesson/2/play`, `#/game/{cards,chain,grid}`; на каждой странице один `h1`; лишних футеров нет (по одному `PageFooter`).
- Скриншоты в `docs/screenshots/`:
  - `game-cards-hero-1440x900.jpg`
  - `game-cards-play-1440x900.jpg`
  - `game-cards-result-1440x900.jpg`
  - `game-cards-hero-390x844.jpg`
  - `lesson-play-1440x900.jpg`
  - `settings-hero-1440x900.jpg`
  - `settings-sections-1440x900.jpg`

## Ограничения проверки
- Вкладка панели браузера в фоновом режиме (`visibilityState === 'hidden'`): таймеры `setTimeout`/`requestAnimationFrame` троттлятся, поэтому в headless не удалось дождаться возврата несовпавших карточек и увидеть класс `--matched`/анимацию смены темы через View Transition. Код этих путей перенесён без изменений из рабочей версии и проверен чтением; визуально подтверждены старт игры, открытие карточек, экран результата и работа шагов.
- Модалки `RulesDialog`, `PalaceMap`, `StampCeremony` в этот проход не переоформлялись (остались в прежнем стиле). В новом `GameView` правила показываются инлайн, поэтому `RulesDialog` с этих страниц не вызывается.

## Что осталось (не входило в текущий проход)
- Переоформление модалок `PalaceMap` и `StampCeremony` под стилистику «семьи» — по желанию.
