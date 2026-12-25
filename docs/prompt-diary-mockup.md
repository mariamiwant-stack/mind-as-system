# Промпт для генерации макета страницы «Дневник» (`#/diary`) — кинематографичный аниме key visual

Стилистика — как у макета «Тренажёры» (`docs/prompt-games-mockup.md`): modern Japanese animated film key-visual, светящаяся ручная живопись, насыщенные цвета, градиентное небо, кинематографичный контровой свет; контентная часть — на тёплой бумаге (#F5F2EB) с современным чистым веб-UI. Промпт самодостаточен: модель не знает о проекте, все тексты и структура — в тексте.

## Как пользоваться

1. Если генератор принимает референс-картинку (GPT-image, GigaChat image) — приложите макет страницы «Тренажёры» (или референс главной) как style reference и начните промпт фразой: «Keep the visual style of the attached reference: cinematic anime key visual, luminous hand-painted background, vivid gradient sky, warm rim light, the same warm paper UI below the hero, and draw the next page of the same site: …» — дальше основной промпт.
2. Сгенерируйте 3–4 варианта, вертикаль 2:3 (или 9:16). Полный макет — основной промпт. Если текст в полном макете «плывёт» — сгенерируйте hero 16:9 (ниже) и отдельно блок статистики/таблицы, затем соберите референс из двух картинок.
3. Выбранную картинку положите в `docs/refs/diary-1to1.jpg` или пришлите в чат — я перерисую её 1:1 в коде (hero, статистика, календарь, форма, таблица записей, футер) и оживлю.

---

## ПРОМПТ (основной — вся страница, вертикаль 2:3)

Full-page website page design, desktop layout, tall vertical mockup (2:3), modern Japanese animated film key-visual aesthetic, luminous hand-painted backgrounds, vivid saturated colors, cinematic lighting. Top navigation bar, slim and translucent over the hero: a small circular emblem logo (an engraved palace arch), the brand name "Память как система" in elegant serif, menu links "Курс", "Тренажёры", "Дневник", "Печати", "О курсе" in small monospaced caps (with "Дневник" active, underlined with warm orange), and a compact stats cluster "850 XP" and "5 / 12".

Hero section, full-width cinematic key visual: a colossal observatory-library tower of the Memory Palace at golden hour, its spiral staircase and towering shelves of glowing books and scrolls rising into the clouds, a giant brass hourglass lantern glowing at the top, an open luminous journal in the foreground whose pages fly up into the sky like glowing birds and paper sheets; on the wet stone steps in the centre a confident young woman with long dark hair in a long dark coat and flowing red scarf, seen from behind, looking back over her shoulder, wind in her hair, holding the glowing journal, a thin red thread of light winding from the book up the stairs; above the tower a sweeping arc of seven glowing golden-vermilion star nodes (five bright with small flame trails, two dim) like a constellation of days; huge towering cumulonimbus clouds, vivid gradient sky from deep cobalt blue through violet and magenta to warm orange and pink, sun rays, lens flare, floating paper pages and sparks, mirror reflections on wet stone, cinematic low-angle composition, ultra-detailed, atmospheric lighting, vibrant colors, 2D anime film still with intricate engraved detail on the palace architecture, masterpiece, best quality, 8k.

Hero typography, over the left half of the scene: small spaced uppercase monospaced eyebrow "ТРЕНИРОВКА · КАЖДЫЙ ДЕНЬ"; huge bold serif title "ДНЕВНИК ТРЕНИРОВОК" in two lines, white with warm orange-pink rim light and a subtle glow; spaced uppercase monospaced subtitle "КУРС МНЕМОТЕХНИК · УЧЁТ ТРЕНИРОВОК"; two rounded pill buttons, "Новая запись" (solid warm gradient) and "К тренажёрам" (translucent glass with a thin light border); three compact stat chips "18 ЗАПИСЕЙ", "★ СЕРИЯ 5 ДНЕЙ", "9 ЗА 7 ДНЕЙ"; at the bottom edge of the hero, tagline "КАЖДЫЙ ДЕНЬ — НОВЫЙ УЗЕЛ ПАМЯТИ" and small credits line "ЗАПИСИ · КАЛЕНДАРЬ · СЕРИЯ · ОФЛАЙН".

Below the hero, on a warm paper background (#F5F2EB) with vivid colored accents, soft cyan-orange glow and clean modern web UI: section kicker "ТВОЙ РИТМ" and big dark serif heading "Статистика недели", small caption on the right; a row of three rounded paper cards with soft shadows — a wide weekly bar-chart card with seven warm-gradient bars labelled "Пн Вт Ср Чт Пт Сб Вс", numbers above the bars (0, 1, 0, 2, 1, 3, 2, today's bar glowing orange) and the caption "9 записей за 7 дней · в среднем 1.3 в день"; a narrow streak card with a glowing flame emblem, a big number "5", the word "дней", caption "Лучшая серия: 14 дней", a thin progress bar and small text "до 7 дней — 2"; a calendar card titled "Декабрь 2026" with small ‹ › arrows, weekday caps "Пн Вт Ср Чт Пт Сб Вс" and a grid of day numbers where days with entries are filled dark circles and today is ringed in warm orange.

Below: section "Новая запись" — a full-width rounded paper form card with four fields in one row: "УПРАЖНЕНИЕ" with a dropdown showing "Цепочка", "РЕЗУЛЬТАТ" with "74", "ВРЕМЯ, МИН" with "12", "ЗАМЕТКА" with "Образы стали ярче", a dark ink pill button "Сохранить запись →" and the tiny note "Результат сохраняется в браузере и никуда не отправляется." Below: section "Записи" with a small counter "18 шт." and a clean table with monospaced caps header "ДАТА · УПРАЖНЕНИЕ · РЕЗУЛЬТАТ · ВРЕМЯ · ЗАМЕТКА" and five rows: "23 декабря · Цепочка · 64 · 12 мин · Образы стали ярче", "22 декабря · Дворец · 71 · 15 мин · Новая локация — маяк", "21 декабря · Числа · 46 · 10 мин · 7 и 8 путаются", "20 декабря · Имена · 9 · 8 мин · Запомнил всех гостей", "19 декабря · Интервалы · 4 · 9 мин · Перерыв 1 день", each with a small "×" delete icon at the far right. Below: a slim band "Как вести дневник" with three numbered tips "01 Записывай сразу после тренировки, пока образы ещё живы.", "02 Смотри на график раз в неделю: важна не цифра, а ритм.", "03 Возвращайся к записям перед сном — так повторяется пройденное." and a small link "К тренажёрам →" on the right. Slim footer: circular palace-arch logo and "Память как система" in serif, separator and link "О КУРСЕ", right caption "ЛУЧШАЯ ВЕРСИЯ ТЕБЯ НАЧИНАЕТСЯ ЗДЕСЬ", faint panoramic palace silhouette along the bottom edge.

Glassmorphism panels, subtle neon rim light, warm glow, generous spacing, strong visual hierarchy, consistent typography. Exact spelling, Russian Cyrillic only (except the abbreviation "XP"), clean typography, strong page hierarchy, no extra text, no Latin letters, no lorem ipsum, no watermark, no brand logos, no browser chrome, no scrollbar, only the one woman described. Masterpiece, best quality, 8k.

---

## ПРОМПТ (короткий — только hero-экран, 16:9)

Wide desktop website hero section mockup, 16:9, modern Japanese animated film key-visual aesthetic, luminous hand-painted background, vivid saturated cinematic lighting. Full-bleed scene: a colossal observatory-library tower of the Memory Palace at golden hour, spiral staircase and towering shelves of glowing books rising into the clouds, a giant brass hourglass lantern glowing at the top; an open luminous journal in the foreground whose pages fly up into the sky like glowing birds; on the wet stone steps in the centre a confident young woman with long dark hair in a long dark coat and flowing red scarf, seen from behind, looking back over her shoulder, wind in her hair, holding the glowing journal, a thin red thread of light winding up the stairs; above the tower a sweeping arc of seven glowing golden-vermilion star nodes (five bright with small flame trails, two dim); huge towering cumulonimbus clouds, vivid gradient sky from deep cobalt blue through violet and magenta to warm orange and pink, sun rays, lens flare, floating paper pages and sparks, mirror reflections on wet stone, cinematic low-angle composition, ultra-detailed, atmospheric lighting, vibrant colors, 2D anime film still with intricate engraved detail on the palace architecture, masterpiece, best quality, 8k. Over the left half of the scene: small spaced uppercase monospaced eyebrow "ТРЕНИРОВКА · КАЖДЫЙ ДЕНЬ"; huge bold serif title "ДНЕВНИК ТРЕНИРОВОК" in two lines, white with warm orange-pink rim light and a subtle glow; spaced uppercase monospaced subtitle "КУРС МНЕМОТЕХНИК · УЧЁТ ТРЕНИРОВОК"; two rounded pill buttons "Новая запись" (solid warm gradient) and "К тренажёрам" (translucent glass, thin light border); compact stat chips "18 ЗАПИСЕЙ", "★ СЕРИЯ 5 ДНЕЙ", "9 ЗА 7 ДНЕЙ"; at the bottom edge, tagline "КАЖДЫЙ ДЕНЬ — НОВЫЙ УЗЕЛ ПАМЯТИ" and small credits "ЗАПИСИ · КАЛЕНДАРЬ · СЕРИЯ · ОФЛАЙН". Slim translucent top navigation bar: circular palace-arch logo, "Память как система", links "Курс", "Тренажёры", "Дневник" (active), "Печати", "О курсе", stats "850 XP · 5 / 12". Exact spelling, Russian Cyrillic only (except "XP"), clean typography, strong hierarchy, no extra text, no Latin letters, no watermark, no brand logos, no browser chrome.

---

## Негатив-лист

искажённые буквы, опечатки, «кракозябры» вместо кириллицы, латиница и английские подписи (кроме «XP»), lorem ipsum, лишние слова, лишние персонажи, машины, городская суета, фотореализм, 3D-рендер, тёмный/чёрный фон контентной части, неоновая киберпанк-вывеска, клипарт, эмодзи, рамка браузера, скроллбар, курсор, водяные знаки, логотипы брендов, обрезанный текст, мелкий нечитаемый текст, перекрывающиеся надписи, кривая сетка, размытие, низкий контраст.

---

## Чек-лист приёмки макета (перед перерисовкой в код)

- [ ] Шапка: эмблема, «Память как система», меню (активный пункт «Дневник»), чипы «850 XP» и «5 / 12».
- [ ] Hero: кинематографичный key visual (башня-обсерватория/библиотека, светящийся дневник, героиня с алыми шарфом и нитью, дуга из семи звёзд-дней, градиентное небо); слева — заголовок «ДНЕВНИК ТРЕНИРОВОК», подзаголовок, две кнопки, чипы статистики, внизу — слоган и кредиты.
- [ ] Секция «Статистика недели»: три карточки — недельный график (Пн–Вс, числа, сегодняшний столбец акцентом), «Серия» (5 дней, лучшая серия, прогресс), календарь (месяц, сетка, дни с записями залиты, сегодня в кольце).
- [ ] Секция «Новая запись»: четыре поля (Цепочка, 74, 12, «Образы стали ярче»), кнопка «Сохранить запись →», примечание о браузере.
- [ ] Секция «Записи»: таблица с шапкой и 5 строками (дата, упражнение, результат, время, заметка, ×).
- [ ] «Как вести дневник»: три совета 01–03 и ссылка «К тренажёрам →».
- [ ] Футер: эмблема, название, «О КУРСЕ», «ЛУЧШАЯ ВЕРСИЯ ТЕБЯ НАЧИНАЕТСЯ ЗДЕСЬ».
- [ ] Палитра: тёмный кинематографичный hero (кобальт → фиолет → маджента → оранжевый/розовый), тёплая бумага контента, тёплый градиент акцентов.
- [ ] Нет латиницы (кроме «XP»), нет «кракозябр», сетка ровная, текст крупный и читаемый.

## Заметки по анимации (что заложить в макет и что я оживлю в коде)

- Hero: параллакс слоёв (небо и облака / башня и книги / героиня и дневник / парящие страницы), пылинки и искры, «дыхание» закатного свечения, колыхание плаща, волос и шарфа; звёзды-дни зажигаются по одной по мере роста серии; красная нить дорисовывается SVG-штрихом; парящие страницы медленно дрейфуют.
- График недели: столбцы вырастают по очереди, числа тикают, сегодняшний столбец светится; серия — заполнение полосы с count-up; календарь — появление дней каскадом, залитые дни «запечатываются» по очереди.
- Таблица и форма: stagger-появление строк, наведение — подсветка строки, кнопка «Сохранить запись» — лёгкое свечение и сдвиг стрелки; удаление — плавное схлопывание строки.
- «Как вести дневник»: номера-«таймкоды» с count-up, тонкая линия-нить под заголовками.
- Всё — с `prefers-reduced-motion` (статичный кадр), паузой вне вьюпорта и без вечных таймеров.
