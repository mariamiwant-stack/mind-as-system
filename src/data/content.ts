import raw from './content.json';

export type GameLevelId = 'easy' | 'medium' | 'hard';

export interface LessonTask {
  title: string;
  desc: string;
  crit: string;
}

export interface Lesson {
  id: number;
  number: number;
  module: number;
  moduleTitle: string;
  title: string;
  lead: string;
  xp: number;
  minutes: number;
  tech: string;
  moduleDone: number;
  moduleTotal: number;
  courseDone: number;
  courseTotal: number;
  next: { title: string; desc: string; xp: number; minutes: number };
  theory: { lead: string; body: string[]; note: string };
  demo: { lab: string; steps: string[]; fig: string; figCap: string };
  tasks: LessonTask[];
  checklist: string[];
  science: string[];
}

export interface QuizItem {
  q: string;
  opts: string[];
  a: number;
  why: string;
}

export interface ModuleLesson {
  t: string;
  s: 'done' | 'current' | 'future';
}

export interface ModuleDef {
  n: string;
  title: string;
  current?: boolean;
  lessons: ModuleLesson[];
}

export interface DataDef {
  userName: string;
  theme: string;
  sfx: boolean;
  fresh: boolean;
  xp: number;
  lessonsDone: number;
  lessonsTotal: number;
  modules: ModuleDef[];
  games: { name: string; rec: number; icon: string }[];
  diary: { days: string[]; values: number[]; todayIndex: number; weekTotal: number };
}

export interface GameDef {
  id: string;
  name: string;
  icon: string;
  plays: number;
  def: GameLevelId;
  desc: string;
  lv: Record<GameLevelId, { rec: number; stars: number }>;
}

export interface SealRule {
  type: 'lessons' | 'module' | 'diary' | 'streak' | 'stars';
  n?: number;
  idx?: number;
  game?: string;
}

export interface SealDef {
  id: string;
  name: string;
  icon: string;
  cond: string;
  rule: SealRule;
}

export interface ThemeDef {
  id: string;
  name: string;
  sub: string;
  swatch: string[];
}

export const DATA = raw.DATA as DataDef;
export const ICONS = raw.ICONS as Record<string, string>;
export const QUIZ = raw.QUIZ as Record<string, QuizItem[]>;
export const PLAY_STEPS = raw.PLAY_STEPS as { n: string; name: string }[];
export const GAMES_SEED = raw.GAMES as GameDef[];
export const GAME_LEVELS = raw.GAME_LEVELS as { id: GameLevelId; label: string }[];
export const TOC_ITEMS = raw.TOC_ITEMS as { id: string; n: string; t: string }[];
export const THEMES = raw.THEMES as ThemeDef[];
export const ST_LEVELS = raw.ST_LEVELS as { xp: number; name: string }[];
export const DIARY_EX = raw.DIARY_EX as string[];
export const DOW_SHORT = raw.DOW_SHORT as string[];
export const MONTHS_RU = raw.MONTHS_RU as string[];
export const GAME_TIME = raw.GAME_TIME as Record<GameLevelId, number>;
export const GAME_PAIRS = raw.GAME_PAIRS as Record<GameLevelId, number>;
export const GAME_SEQ = raw.GAME_SEQ as Record<GameLevelId, number>;
export const GAME_DIGITS = raw.GAME_DIGITS as Record<GameLevelId, number>;
export const GAME_TARGETS = raw.GAME_TARGETS as Record<GameLevelId, number>;
export const GAME_WORDS = raw.GAME_WORDS as string[];
export const GAME_SYMS = raw.GAME_SYMS as Record<string, string>;
export const GAME_DIGIT_SYMBOL = raw.GAME_DIGIT_SYMBOL as string[];
export const GAME_RULES = raw.GAME_RULES as Record<string, string[]>;
export const GAME_IDS = raw.GAME_IDS as string[];
export const SEAL_DEFS = raw.SEALS as SealDef[];
export const LESSONS = raw.LESSONS as Record<string, Lesson>;

export const GAME_CARD_BACK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 5l7 7-7 7-7-7z"/></svg>';

export const SEAL_ICONS: Record<string, string> = {
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V4"/><path d="M6 5h11l-2 4 2 4H6"/></svg>',
  target: ICONS.target,
  book: ICONS.book,
  palace: ICONS.palace,
  laurel: ICONS.laurel,
  flame: ICONS.flame,
  numbers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8 4L6 20M16 4l-2 16M4 9h16M3 15h16"/></svg>',
  speech: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 3z"/></svg>',
  marathon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V8a8 8 0 0116 0v12"/><path d="M8 20V9a4 4 0 018 0v11"/><path d="M4 20h16"/></svg>',
};

export const GAME_SYM_KEYS = Object.keys(GAME_SYMS);

export const CHECK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
export const ARROW_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
export const BACK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>';
export const SEAL_SVG =
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="14.2"/><path d="M8.5 23.5V12.6c0-2.4 3.2-4.6 7.5-4.6s7.5 2.2 7.5 4.6v10.9"/><path d="M8.5 18.1h15"/><path d="M11.6 23.5v-5.4M14.6 23.5v-5.4M17.4 23.5v-5.4M20.4 23.5v-5.4"/><circle cx="16" cy="11.2" r="1.2" fill="var(--red)" stroke="none"/></svg>';
/*
 * Логотип «Mind as system»: монета (богатство) + мозг (память, IQ) + четырёхлучевая искра (идея).
 * Штрихи наследуют currentColor, искра — фирменный тёплый оранжевый.
 */
export const BRAND_MARK =
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="17.9" r="11.4" stroke="currentColor"/><g transform="translate(8.8 11.36) scale(0.6)" stroke-width="2.583"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/></g><path d="M16 1.7Q16.7 4.5 19.5 5.2Q16.7 5.9 16 8.7Q15.3 5.9 12.5 5.2Q15.3 4.5 16 1.7Z" fill="#ff9a3d" stroke="none"/></svg>';
