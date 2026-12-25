import {
  DATA,
  DIARY_EX,
  GAME_IDS,
  GAME_LEVELS,
  GAMES_SEED,
  SEAL_DEFS,
  type GameDef,
  type GameLevelId,
  type SealDef,
  type SealRule,
} from '../data/content';
import { daysAgoISO, dateISO, DOW_SHORT, parseISO, todayISO } from './utils';

/* ---- Storage keys (must stay compatible with the original single-file app) ---- */
export const LS = {
  KEY: 'ps_swiss_dashboard_v1',
  LESSON: 'ps_swiss_lesson_v1',
  LESSON1: 'ps_swiss_lesson_1_v1',
  LESSON2: 'ps_swiss_lesson_2_v1',
  LESSON3: 'ps_swiss_lesson_3_v1',
  LESSON4: 'ps_swiss_lesson_4_v1',
  LESSON6: 'ps_swiss_lesson_6_v1',
  LESSON7: 'ps_swiss_lesson_7_v1',
  LESSON8: 'ps_swiss_lesson_8_v1',
  LESSON9: 'ps_swiss_lesson_9_v1',
  GAMES: 'ps_swiss_games_v1',
  REC: 'ps_swiss_games_rec_v1',
  DIARY: 'ps_swiss_diary_v1',
  SEALS: 'ps_swiss_seals_v1',
  INTRO: 'ps_intro_v1',
} as const;

export function lessonKey(id: number): string {
  switch (id) {
    case 1: return LS.LESSON1;
    case 2: return LS.LESSON2;
    case 3: return LS.LESSON3;
    case 4: return LS.LESSON4;
    case 5: return LS.LESSON;
    case 6: return LS.LESSON6;
    case 7: return LS.LESSON7;
    case 8: return LS.LESSON8;
    case 9: return LS.LESSON9;
    default: return 'ps_swiss_lesson_' + id + '_v1';
  }
}

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage disabled / full — silently ignore, like the prototype */
  }
}

/* ---- Profile ---- */
export interface Profile {
  userName: string;
  theme: 'contrast' | 'light' | 'dark';
  sfx: boolean;
  fresh: boolean;
  xp: number;
  lessonsDone: number;
  settingsClicks: number;
}

export function defaultProfile(): Profile {
  return {
    userName: DATA.userName,
    theme: 'contrast',
    sfx: true,
    fresh: false,
    xp: DATA.xp,
    lessonsDone: DATA.lessonsDone,
    settingsClicks: 0,
  };
}

export function loadProfile(): Profile {
  const p = defaultProfile();
  const s = readJSON<Partial<Profile> | null>(LS.KEY, null);
  if (s && typeof s === 'object') {
    if (s.settingsClicks) p.settingsClicks = s.settingsClicks;
    if (s.xp !== undefined) p.xp = s.xp;
    if (s.lessonsDone !== undefined) p.lessonsDone = s.lessonsDone;
    if (s.userName) p.userName = s.userName;
    if (s.theme) p.theme = s.theme;
    if (s.sfx !== undefined) p.sfx = s.sfx;
    p.fresh = !!s.fresh;
  }
  return p;
}

export function saveProfile(p: Profile): void {
  writeJSON(LS.KEY, {
    settingsClicks: p.settingsClicks || 0,
    xp: p.xp,
    lessonsDone: p.lessonsDone,
    userName: p.userName,
    theme: p.theme || 'contrast',
    sfx: p.sfx !== false,
    fresh: !!p.fresh,
  });
}

/* ---- Lesson state ---- */
export interface LessonState {
  tasks: Record<number, boolean>;
  check: Record<number, boolean>;
  finished: boolean;
  step: number;
  quiz: Record<number, number>;
}

export function emptyLessonState(): LessonState {
  return { tasks: {}, check: {}, finished: false, step: 0, quiz: {} };
}

export function loadLessonState(id: number): LessonState {
  const s = readJSON<Partial<LessonState> | null>(lessonKey(id), null);
  const base = emptyLessonState();
  if (!s || typeof s !== 'object') return base;
  return {
    tasks: s.tasks || {},
    check: s.check || {},
    finished: !!s.finished,
    step: Number(s.step) || 0,
    quiz: s.quiz || {},
  };
}

export function saveLessonState(id: number, s: LessonState): void {
  writeJSON(lessonKey(id), s);
}

/* ---- Games: levels + records ---- */
export type GameLevels = Record<GameLevelId, { rec: number; stars: number }>;

export function cloneGames(): GameDef[] {
  return GAMES_SEED.map((g) => ({
    ...g,
    lv: {
      easy: { ...g.lv.easy },
      medium: { ...g.lv.medium },
      hard: { ...g.lv.hard },
    },
  }));
}

export function loadGameRecords(games: GameDef[]): void {
  const s = readJSON<Record<string, Partial<GameLevels>> | null>(LS.REC, null);
  if (!s || typeof s !== 'object') return;
  games.forEach((g) => {
    const saved = s[g.id];
    if (!saved) return;
    GAME_LEVELS.forEach((l) => {
      const sv = saved[l.id];
      if (sv) {
        if (typeof sv.rec === 'number') g.lv[l.id].rec = sv.rec;
        if (typeof sv.stars === 'number') g.lv[l.id].stars = sv.stars;
      }
    });
  });
}

export function saveGameRecords(games: GameDef[]): void {
  const o: Record<string, GameLevels> = {};
  games.forEach((g) => {
    o[g.id] = g.lv;
  });
  writeJSON(LS.REC, o);
}

export function loadGameLevels(): Record<string, GameLevelId> {
  const s = readJSON<Record<string, GameLevelId> | null>(LS.GAMES, null);
  return s && typeof s === 'object' ? s : {};
}

export function saveGameLevels(levels: Record<string, GameLevelId>): void {
  writeJSON(LS.GAMES, levels);
}

/* ---- Diary ---- */
export interface DiaryEntry {
  id: string;
  date: string;
  exercise: string;
  result: number;
  time: number;
  note: string;
}

export function seedDiary(): DiaryEntry[] {
  const arr: DiaryEntry[] = [];
  const week = [0, 1, 2, 3, 4];
  const rest = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 27];
  const all = week.concat(rest);
  const res = [62, 74, 89, 51, 96, 68];
  const tim = [12, 15, 18, 10, 14, 20];
  const notes = ['', '', '', '', 'Последний проход — на одном дыхании', ''];
  all.forEach((n, i) => {
    arr.push({
      id: 'd' + i,
      date: daysAgoISO(n),
      exercise: DIARY_EX[i % DIARY_EX.length],
      result: res[i % res.length],
      time: tim[i % tim.length],
      note: notes[i] || '',
    });
  });
  return arr;
}

export function loadDiary(): DiaryEntry[] {
  const s = readJSON<DiaryEntry[] | null>(LS.DIARY, null);
  if (Array.isArray(s)) return s;
  const seeded = seedDiary();
  writeJSON(LS.DIARY, seeded);
  return seeded;
}

export function saveDiary(diary: DiaryEntry[]): void {
  writeJSON(LS.DIARY, diary);
}

export function diaryStats(diary: DiaryEntry[]) {
  const now = new Date();
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const counts: Record<string, number> = {};
  diary.forEach((e) => {
    counts[e.date] = (counts[e.date] || 0) + 1;
  });

  const week: { iso: string; dow: string; count: number; isToday: boolean }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - i);
    const iso = dateISO(d);
    week.push({ iso, dow: DOW_SHORT[d.getDay()], count: counts[iso] || 0, isToday: i === 0 });
  }
  const weekTotal = week.reduce((s, x) => s + x.count, 0);

  let cur = 0;
  const d = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  if (!counts[dateISO(d)]) d.setDate(d.getDate() - 1);
  while (counts[dateISO(d)]) {
    cur++;
    d.setDate(d.getDate() - 1);
  }

  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  Object.keys(counts)
    .sort()
    .forEach((s) => {
      const dt = parseISO(s);
      if (prev) {
        const diff = Math.round((dt.getTime() - prev.getTime()) / 86400000);
        run = diff === 1 ? run + 1 : 1;
      } else run = 1;
      if (run > best) best = run;
      prev = dt;
    });

  return { total: diary.length, week, weekTotal, streak: cur, best, counts };
}

/* ---- Seals ---- */
export type SealStatus = 'progress' | 'earned' | 'got';

export interface Seal {
  id: string;
  name: string;
  icon: string;
  cond: string;
  rule: SealRule;
  status: SealStatus;
  cur: number;
  max: number;
  gotAt?: string;
  earnedAt?: string;
}

export interface SealContext {
  doneCount: number;
  moduleDoneCount: (idx: number) => number;
  diaryCount: number;
  streak: number;
  gameStars: (gameId?: string) => number;
}

export function ruleProgress(rule: SealRule, ctx: SealContext): { cur: number; max: number; done: boolean } {
  const n = rule.n || 1;
  let raw = 0;
  if (rule.type === 'lessons') raw = ctx.doneCount;
  else if (rule.type === 'module') raw = ctx.moduleDoneCount(rule.idx ?? 0);
  else if (rule.type === 'diary') raw = ctx.diaryCount;
  else if (rule.type === 'streak') raw = ctx.streak;
  else if (rule.type === 'stars') raw = ctx.gameStars(rule.game);
  return { cur: Math.min(raw, n), max: n, done: raw >= n };
}

export function loadSeals(savedOnly?: Seal[]): Seal[] {
  const saved = savedOnly ?? readJSON<Seal[] | null>(LS.SEALS, null) ?? [];
  const byId: Record<string, Seal> = {};
  if (Array.isArray(saved)) saved.forEach((x) => { if (x && x.id) byId[x.id] = x; });
  return SEAL_DEFS.map((d: SealDef) => {
    const o: Seal = {
      id: d.id, name: d.name, icon: d.icon, cond: d.cond, rule: d.rule,
      status: 'progress', cur: 0, max: d.rule.n || 1,
    };
    const old = byId[d.id];
    if (old && old.status === 'got' && old.gotAt) {
      o.status = 'got'; o.gotAt = old.gotAt;
      if (old.earnedAt) o.earnedAt = old.earnedAt;
    } else if (old && (old.status === 'earned' || old.status === 'got') && old.earnedAt) {
      o.status = 'earned'; o.earnedAt = old.earnedAt;
    }
    return o;
  });
}

/** Re-evaluates every seal against current progress. Returns fresh ids (newly earned, not yet stamped). */
export function syncSeals(seals: Seal[], ctx: SealContext): { seals: Seal[]; fresh: string[] } {
  const fresh: string[] = [];
  const today = todayISO();
  const next = seals.map((s) => {
    const p = ruleProgress(s.rule, ctx);
    const o: Seal = { ...s, cur: p.cur, max: p.max };
    if (o.status === 'got') return o;
    if (p.done) {
      if (o.status !== 'earned') {
        o.status = 'earned';
        if (!o.earnedAt) o.earnedAt = today;
        fresh.push(o.id);
      }
    } else if (o.status !== 'earned') {
      o.status = 'progress';
    }
    return o;
  });
  return { seals: next, fresh };
}

export function saveSeals(seals: Seal[]): void {
  writeJSON(LS.SEALS, seals);
}

export function gameStarsForRule(rule: SealRule, games: GameDef[]): number {
  const g = games.find((x) => x.id === rule.game);
  if (!g) return 0;
  return Math.max(...GAME_LEVELS.map((l) => g.lv[l.id].stars || 0));
}

export function dialogSealStats(seals: Seal[]) {
  const total = seals.length;
  const got = seals.filter((s) => s.status === 'got').length;
  const earned = seals.filter((s) => s.status === 'earned').length;
  const progress = total - got - earned;
  return { total, got, earned, progress, pct: total ? Math.round((got / total) * 100) : 0 };
}

export { GAME_IDS, GAME_LEVELS };
