import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../state/AppContext';
import { ARROW_SVG, BACK_SVG, CHECK_SVG, DATA, GAMES_SEED, ICONS, THEMES, type ThemeDef } from '../data/content';
import { LS } from '../lib/storage';
import { cn, levelRoman, pluralDays } from '../lib/utils';
import { RawSvg, Reveal, ProgressRing } from '../components/fx';
import { withThemeReveal } from '../lib/motion';
import { Dialog, DialogContent } from '../components/ui';
import { CompactHero } from '../components/CompactHero';
import { PageFooter } from '../components/PageFooter';
import settingsHero from '../assets/settings/hero.jpg';

const CLOCK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

function safeParse<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v == null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}

export default function SettingsView() {
  const app = useApp();
  const { profile, saveName, setTheme, toggleSfx, toast, level, diaryStats, sealStats, doneCount, pct } = app;
  const [name, setName] = useState(profile.userName || '');
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState(false);
  const [importErr, setImportErr] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const savedTimer = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const nm = (profile.userName || '').trim() || 'Путник';

  const submitName = (e: React.FormEvent) => {
    e.preventDefault();
    const val = name.trim();
    if (!val) {
      setErr('Введите имя');
      return;
    }
    setErr('');
    saveName(val);
    setSaved(true);
    toast('Профиль сохранён');
    if (savedTimer.current) window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(false), 2400);
  };

  const chooseTheme = (t: ThemeDef, e?: React.MouseEvent<HTMLButtonElement>) => {
    const origin = e ? { x: e.clientX, y: e.clientY } : null;
    withThemeReveal(origin, () => setTheme(t.id as 'contrast' | 'light' | 'dark'));
    toast('Тема: ' + t.name);
  };

  const exportProgress = () => {
    const payload = {
      app: 'mind-as-system',
      version: 1,
      exportedAt: new Date().toISOString(),
      dashboard: safeParse(LS.KEY, {}),
      lesson: safeParse(LS.LESSON, {}),
      lesson0: safeParse(LS.LESSON0, {}),
      lesson1: safeParse(LS.LESSON1, {}),
      lesson2: safeParse(LS.LESSON2, {}),
      lesson3: safeParse(LS.LESSON3, {}),
      lesson4: safeParse(LS.LESSON4, {}),
      lesson6: safeParse(LS.LESSON6, {}),
      lesson7: safeParse(LS.LESSON7, {}),
      lesson8: safeParse(LS.LESSON8, {}),
      lesson9: safeParse(LS.LESSON9, {}),
      games: safeParse(LS.GAMES, {}),
      gameRecords: safeParse(LS.REC, {}),
      diary: safeParse(LS.DIARY, []),
      seals: safeParse(LS.SEALS, []),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mind-as-system-progress.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Прогресс экспортирован');
  };

  const importFile = (file: File | undefined) => {
    setImportErr('');
    if (!file) return;
    const map: Record<string, string> = {
      dashboard: LS.KEY,
      lesson: LS.LESSON,
      lesson0: LS.LESSON0,
      lesson1: LS.LESSON1,
      lesson2: LS.LESSON2,
      lesson3: LS.LESSON3,
      lesson4: LS.LESSON4,
      lesson6: LS.LESSON6,
      lesson7: LS.LESSON7,
      lesson8: LS.LESSON8,
      lesson9: LS.LESSON9,
      games: LS.GAMES,
      gameRecords: LS.REC,
      diary: LS.DIARY,
      seals: LS.SEALS,
    };
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(String(reader.result));
        if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('bad');
        const keys = Object.keys(map);
        if (!keys.some((k) => d[k] !== undefined)) throw new Error('bad');
        keys.forEach((k) => {
          if (d[k] !== undefined) localStorage.setItem(map[k], JSON.stringify(d[k]));
        });
        toast('Импортировано');
        window.setTimeout(() => window.location.reload(), 350);
      } catch {
        setImportErr('Неверный файл');
        toast('Неверный файл');
      }
    };
    reader.readAsText(file);
  };

  const resetAll = () => {
    setResetOpen(false);
    Object.values(LS).forEach((k) => {
      try { localStorage.removeItem(k); } catch { /* ignore */ }
    });
    try {
      const zeroRec: Record<string, unknown> = {};
      GAMES_SEED.forEach((g) => {
        zeroRec[g.id] = { easy: { rec: 0, stars: 0 }, medium: { rec: 0, stars: 0 }, hard: { rec: 0, stars: 0 } };
      });
      localStorage.setItem(LS.KEY, JSON.stringify({ settingsClicks: 0, xp: 0, lessonsDone: 0, userName: 'бро', theme: 'contrast', sfx: true, fresh: true }));
      localStorage.setItem(LS.DIARY, '[]');
      localStorage.setItem(LS.GAMES, '{}');
      localStorage.setItem(LS.REC, JSON.stringify(zeroRec));
      sessionStorage.setItem('ps_toast', 'Прогресс сброшен');
    } catch { /* ignore */ }
    window.location.hash = '#/';
    window.location.reload();
  };

  const sectionHead = (n: string, title: string, id: string) => (
    <div className="flex items-baseline gap-3">
      <span className="font-mono text-[13px] font-bold tabular-nums text-[var(--hc-accent)]">{n}</span>
      <h2 id={id} className="font-serif text-[30px] font-semibold tracking-[-.015em] text-[var(--hc-ink)] md:text-[33px]">
        {title}
      </h2>
    </div>
  );

  const statTiles: [string, string][] = [
    ['Уровень', levelRoman(profile.xp)],
    ['XP', String(profile.xp)],
    ['Серия', `${diaryStats.streak} ${pluralDays(diaryStats.streak)}`],
  ];

  const asideStats: [string, string | number][] = [
    ['XP', profile.xp],
    ['Серия', diaryStats.streak],
    ['Печати', `${sealStats.got} / ${sealStats.total}`],
  ];

  return (
    <div className="home-cinema settings-page">
      <CompactHero
        image={settingsHero}
        eyebrow={`Профиль · Уровень ${levelRoman(profile.xp)}`}
        lines={['Настройки']}
        sub="Имя · Тема · Звук печатей · Данные прогресса"
        slogan="Всё хранится только в этом браузере"
        credits="Профиль · Оформление · Звук · Данные"
        actions={[
          { label: 'К курсу', href: '#/' },
          { label: 'О курсе', href: '#/about' },
        ]}
        tiles={[
          { icon: ICONS.star, text: `${profile.xp} XP` },
          { icon: ICONS.flame, text: `серия ${diaryStats.streak}` },
          { icon: ICONS.palace, text: `уровень ${levelRoman(profile.xp)}` },
        ]}
      />

      <div className="container-x relative z-10 pb-2 pt-12 md:pt-16">
        <div className="mx-auto w-full max-w-[1240px]">
          {/* Крошки */}
          <nav className="flex flex-wrap items-center justify-between gap-4" aria-label="Навигация">
            <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
              <a
                href="#/"
                className="inline-flex items-center gap-2 font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
              >
                <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                Курс
              </a>
              <span className="text-[var(--hc-line-2)]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[var(--hc-ink)]">Настройки</span>
            </div>
            <div className="flex items-center gap-3">
              <RawSvg svg={CLOCK_SVG} className="hidden h-4 w-4 text-[var(--hc-muted)] sm:block" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                Профиль · Ур. {levelRoman(profile.xp)}
              </span>
            </div>
          </nav>

          {/* Шапка страницы */}
          <header className="mt-8 grid items-end gap-10 border-b border-[var(--hc-line)] pb-8 md:mt-10 md:pb-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="home-eyebrow !text-[var(--hc-accent)]">Профиль</p>
              <h1 className="mt-3 font-serif text-[clamp(34px,4.2vw,56px)] font-semibold leading-[1.02] tracking-[-.03em] text-[var(--hc-ink)]">
                Настройки
              </h1>
              <p className="mt-5 max-w-[56ch] text-[19px] leading-[1.6] text-[var(--hc-ink-2)] md:mt-6 md:text-[20px]">
                Имя, тема, звук печатей и данные прогресса. Всё хранится только в этом браузере.
              </p>
            </div>
            <div className="flex flex-wrap items-stretch gap-3 lg:col-span-4 lg:justify-end">
              {statTiles.map(([lab, val]) => (
                <div key={lab} className="game-stat min-w-[104px] rounded-[16px] px-4 py-3.5">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                    {lab}
                  </div>
                  <div className="mt-2 font-mono text-[20px] font-bold leading-none tabular-nums text-[var(--hc-ink)]">
                    {val}
                  </div>
                </div>
              ))}
            </div>
          </header>

          {/* Тело: секции + профиль в сайдбаре */}
          <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 xl:gap-14">
            <main className="flex min-w-0 flex-col gap-20 md:gap-24 lg:col-span-8">
              {/* 01 Профиль */}
              <Reveal>
                <section aria-labelledby="set-profile-title">
                  {sectionHead('01', 'Профиль', 'set-profile-title')}
                  <div className="settings-card mt-7 rounded-[20px] p-6 md:p-8">
                    <form onSubmit={submitName} className="max-w-[540px]" noValidate>
                      <label className="block">
                        <span className="home-eyebrow">Как тебя звать</span>
                        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                          <input
                            value={name}
                            onChange={(e) => {
                              setName(e.target.value);
                              setErr('');
                            }}
                            placeholder="Имя"
                            aria-invalid={err ? true : undefined}
                            className={cn(
                              'settings-input h-12 flex-1 rounded-full border bg-transparent px-5 text-[16px] text-[var(--hc-ink)] outline-none transition-colors focus:border-[var(--hc-ink)]',
                              err ? 'border-[var(--err-text)]' : 'border-[var(--hc-line-2)]',
                            )}
                          />
                          <button
                            type="submit"
                            className="home-btn-primary inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold text-white"
                          >
                            Сохранить
                          </button>
                        </div>
                      </label>
                      {err ? (
                        <p className="mt-3 text-[14px] font-semibold text-[var(--err-text)]" role="alert">
                          {err}
                        </p>
                      ) : null}
                      {saved ? (
                        <p className="mt-3 text-[14px] font-semibold text-[var(--ok)]" role="status">
                          Профиль сохранён
                        </p>
                      ) : null}
                    </form>
                  </div>
                </section>
              </Reveal>

              {/* 02 Тема */}
              <Reveal>
                <section aria-labelledby="set-theme-title">
                  {sectionHead('02', 'Тема', 'set-theme-title')}
                  <div className="mt-7 grid gap-4 sm:grid-cols-3" role="radiogroup" aria-label="Тема оформления">
                    {THEMES.map((t) => {
                      const active = profile.theme === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={(e) => chooseTheme(t, e)}
                          className={cn(
                            'settings-card rounded-[20px] p-4 text-left transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]',
                            active && 'settings-card--active',
                          )}
                        >
                          <span className="mb-3.5 flex h-12 overflow-hidden rounded-xl border border-[var(--hc-line)]">
                            {t.swatch.map((c, i) => (
                              <span key={i} className="flex-1" style={{ background: c }} />
                            ))}
                          </span>
                          <span className="flex items-center justify-between gap-2 font-serif text-[18px] font-semibold text-[var(--hc-ink)]">
                            {t.name}
                            {active ? (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--hc-accent)] text-white">
                                <RawSvg svg={CHECK_SVG} className="h-3 w-3" />
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-1 block text-[13px] leading-relaxed text-[var(--hc-muted)]">{t.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </Reveal>

              {/* 03 Звук печатей */}
              <Reveal>
                <section aria-labelledby="set-sfx-title">
                  {sectionHead('03', 'Звук печатей', 'set-sfx-title')}
                  <div className="settings-card mt-7 flex flex-wrap items-center gap-5 rounded-[20px] p-6 md:p-8">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={profile.sfx}
                      onClick={() => {
                        toggleSfx();
                        toast(profile.sfx ? 'Звук печатей выключен' : 'Звук печатей включён');
                      }}
                      className={cn(
                        'relative h-8 w-14 shrink-0 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hc-accent)]',
                        profile.sfx ? 'border-transparent bg-[var(--hc-accent)]' : 'border-[var(--hc-line-2)] bg-[var(--hc-card-2)]',
                      )}
                    >
                      <motion.span
                        layout
                        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                        className="absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white shadow"
                        style={{ left: profile.sfx ? 30 : 3 }}
                      />
                    </button>
                    <span className="text-[16px] text-[var(--hc-ink)]">
                      Звук печатей: <b className="font-semibold">{profile.sfx ? 'вкл' : 'выкл'}</b>
                    </span>
                  </div>
                </section>
              </Reveal>

              {/* 04 Данные */}
              <Reveal>
                <section aria-labelledby="set-data-title">
                  {sectionHead('04', 'Данные', 'set-data-title')}
                  <div className="settings-card mt-7 rounded-[20px] p-6 md:p-8">
                    <div className="flex flex-wrap items-center gap-3">
                      <button type="button" onClick={exportProgress} className="settings-btn">
                        Экспортировать прогресс
                      </button>
                      <button type="button" onClick={() => fileRef.current?.click()} className="settings-btn">
                        Импортировать
                      </button>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="application/json,.json"
                        className="hidden"
                        onChange={(e) => {
                          importFile(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </div>
                    {importErr ? (
                      <p className="mt-3 text-[14px] font-semibold text-[var(--err-text)]" role="alert">
                        {importErr}
                      </p>
                    ) : null}
                    <p className="mt-4 max-w-[62ch] text-[14px] leading-relaxed text-[var(--hc-muted)]">
                      Файл прогресса содержит уроки, тренажёры, дневник, печати и настройки. Импорт заменит текущие данные.
                    </p>
                  </div>
                </section>
              </Reveal>

              {/* 05 Опасная зона */}
              <Reveal>
                <section aria-labelledby="set-danger-title">
                  {sectionHead('05', 'Опасная зона', 'set-danger-title')}
                  <div className="settings-card settings-card--danger mt-7 rounded-[20px] p-6 md:p-8">
                    <p className="max-w-[62ch] text-[15.5px] leading-relaxed text-[var(--hc-ink-2)]">
                      Сброс удалит уроки, тренажёры, дневник, печати и настройки. Действие необратимо.
                    </p>
                    <button
                      type="button"
                      onClick={() => setResetOpen(true)}
                      className="mt-5 inline-flex h-12 items-center rounded-full border border-[var(--danger-bg)] px-6 text-[14.5px] font-semibold text-[var(--danger-bg)] transition-colors hover:bg-[var(--red-pale)]"
                    >
                      Сбросить весь прогресс
                    </button>
                  </div>
                </section>
              </Reveal>

              <a
                href="#/about"
                className="group inline-flex items-center gap-2 text-[14.5px] font-semibold text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
              >
                О курсе: программа, методика, источники
                <RawSvg svg={ARROW_SVG} className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </a>
            </main>

            {/* Сайдбар: карточка профиля */}
            <aside className="min-w-0 lg:col-span-4" aria-label="Профиль">
              <div className="flex flex-col gap-6 md:gap-7 lg:sticky lg:top-24">
                <div className="lesson-aside-card rounded-[22px] p-6 md:p-7">
                  <div className="flex items-center gap-4">
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#1b2440] font-serif text-[26px] font-semibold text-[#fff1dd]">
                      {nm.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-serif text-[22px] font-semibold tracking-[-.01em] text-[var(--hc-ink)]">
                        {nm}
                      </div>
                      <div className="mt-1 font-mono text-[12px] text-[var(--hc-muted)]">
                        Уровень {levelRoman(profile.xp)}
                      </div>
                    </div>
                  </div>

                  <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--hc-line)] pt-5">
                    {asideStats.map(([lab, val]) => (
                      <div key={lab}>
                        <dt className="font-mono text-[10px] font-semibold uppercase tracking-[.14em] text-[var(--hc-muted)]">
                          {lab}
                        </dt>
                        <dd className="mt-1.5 font-mono text-[20px] font-bold tabular-nums text-[var(--hc-ink)]">
                          {val}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-6 border-t border-[var(--hc-line)] pt-5">
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span className="text-[var(--hc-ink-2)]">Прогресс уровня</span>
                      <span className="font-mono text-[12px] text-[var(--hc-muted)]">{level.pct}%</span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--hc-line)]" aria-hidden="true">
                      <i
                        className="block h-full rounded-full bg-[linear-gradient(90deg,#ffb067,#ff6a3d)]"
                        style={{ width: `${Math.max(0, Math.min(100, level.pct))}%` }}
                      />
                    </div>
                    <p className="mt-3 text-[14px] text-[var(--hc-ink-2)]">
                      {level.next ? `до «${level.next.name}» — ${level.next.xp - profile.xp} XP` : 'Максимальный уровень'}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-4 border-t border-[var(--hc-line)] pt-5">
                    <ProgressRing value={pct} size={58} stroke={4}>
                      <span className="font-mono text-[11px] font-bold text-[var(--hc-ink)]">{pct}%</span>
                    </ProgressRing>
                    <div className="text-[14.5px] leading-relaxed text-[var(--hc-ink-2)]">
                      Пройдено <b className="font-mono text-[var(--hc-ink)]">{doneCount}</b> из {DATA.lessonsTotal} уроков
                    </div>
                  </div>
                </div>

                <a
                  href="#/"
                  className="inline-flex items-center gap-2 font-semibold text-[14.5px] text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-accent)]"
                >
                  <RawSvg svg={BACK_SVG} className="h-4 w-4" />
                  Вернуться к курсу
                </a>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <PageFooter />

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent title="Сбросить весь прогресс?" description="Будут удалены уроки, тренажёры, дневник, печати и настройки.">
          <span className="eyebrow mb-3 block">Опасное действие</span>
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.01em]">Сбросить весь прогресс?</h2>
          <p className="mt-3 text-base leading-relaxed text-ink-2">
            Будут удалены уроки, тренажёры, дневник, печати и настройки. Действие необратимо.
          </p>
          <div className="mt-7 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => setResetOpen(false)}
              className="inline-flex h-11 items-center rounded-full border border-[var(--line-3,#c9c4b8)] px-5 text-[14px] font-semibold text-[var(--ink-2,#5a5a66)] transition-colors hover:border-[var(--ink)]"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex h-11 items-center rounded-full bg-[var(--danger-bg,#b42318)] px-5 text-[14px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              Сбросить
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
