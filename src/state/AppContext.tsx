import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DATA,
  GAME_LEVELS,
  GAMES_SEED,
  LESSONS,
  type GameDef,
  type GameLevelId,
  type ModuleDef,
} from '../data/content';
import * as S from '../lib/storage';
import { lessonNumberFromText, stLevelInfo, todayISO } from '../lib/utils';
import { diaryStats } from '../lib/storage';

export interface ToastItem {
  id: number;
  msg: string;
}

interface AppStore {
  profile: S.Profile;
  lessons: Record<number, S.LessonState>;
  games: GameDef[];
  gameLevels: Record<string, GameLevelId>;
  diary: S.DiaryEntry[];
  seals: S.Seal[];
  toasts: ToastItem[];

  // derived
  doneCount: number;
  pct: number;
  recommendedLessonId: number | null;
  currentModuleIndex: number;
  lessonStatus: (n: number) => 'done' | 'current' | 'soon';
  isLessonDone: (n: number) => boolean;
  moduleDoneCount: (mod: ModuleDef | undefined) => number;
  prevLessonId: (n: number) => number | null;
  nextLessonId: (n: number) => number | null;
  diaryStats: ReturnType<typeof diaryStats>;
  sealStats: { total: number; got: number; earned: number; progress: number; pct: number };
  level: ReturnType<typeof stLevelInfo>;

  // actions
  patchProfile: (patch: Partial<S.Profile>) => void;
  setTheme: (theme: 'contrast' | 'light' | 'dark') => void;
  toggleSfx: () => void;
  saveName: (name: string) => void;
  updateLesson: (id: number, patch: Partial<S.LessonState> | ((prev: S.LessonState) => S.LessonState)) => void;
  finishLesson: (id: number) => void;
  addDiary: (e: Omit<S.DiaryEntry, 'id' | 'date'>) => void;
  removeDiary: (id: string) => void;
  setGameLevel: (id: string, level: GameLevelId) => void;
  commitGameResult: (id: string, level: GameLevelId, score: number, stars: number) => { isNew: boolean };
  stampSeal: (id: string) => S.Seal | undefined;
  toast: (msg: string) => void;
}

const Ctx = createContext<AppStore | null>(null);

export function useApp(): AppStore {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside <AppProvider>');
  return v;
}

function loadAllLessons(): Record<number, S.LessonState> {
  const out: Record<number, S.LessonState> = {};
  // Ключи берём из контента: урок 0 (вводный) и будущие уроки подхватываются автоматически.
  for (const k of Object.keys(LESSONS)) out[Number(k)] = S.loadLessonState(Number(k));
  return out;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<S.Profile>(() => S.loadProfile());
  const [lessons, setLessons] = useState<Record<number, S.LessonState>>(() => loadAllLessons());
  const [games, setGames] = useState<GameDef[]>(() => {
    const g = S.cloneGames();
    S.loadGameRecords(g);
    return g;
  });
  const [gameLevels, setGameLevels] = useState<Record<string, GameLevelId>>(() => S.loadGameLevels());
  const [diary, setDiary] = useState<S.DiaryEntry[]>(() => S.loadDiary());
  const [seals, setSeals] = useState<S.Seal[]>(() => S.loadSeals());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(1);
  const didInitSeals = useRef(false);

  /* ---------- helpers ---------- */
  const demoEntry = useCallback((n: number) => {
    for (const m of DATA.modules) {
      for (const l of m.lessons || []) {
        if (lessonNumberFromText(l.t) === n) return l;
      }
    }
    return null;
  }, []);

  const isLessonDone = useCallback(
    (n: number) => {
      if (lessons[n]?.finished) return true;
      if (profile.fresh) return false;
      return demoEntry(n)?.s === 'done';
    },
    [lessons, profile.fresh, demoEntry],
  );

  const doneCount = useMemo(() => {
    let c = 0;
    for (const k of Object.keys(LESSONS)) if (isLessonDone(Number(k))) c++;
    return c;
  }, [isLessonDone]);

  const pct = useMemo(
    () => Math.round((doneCount / DATA.lessonsTotal) * 100),
    [doneCount],
  );

  const recommendedLessonId = useMemo(() => {
    const ids = Object.keys(LESSONS).map(Number).sort((a, b) => a - b);
    for (const n of ids) if (!isLessonDone(n)) return n;
    return null;
  }, [isLessonDone]);

  const moduleDoneCount = useCallback(
    (mod: ModuleDef | undefined) => {
      if (!mod) return 0;
      return (mod.lessons || []).filter((l) => isLessonDone(lessonNumberFromText(l.t))).length;
    },
    [isLessonDone],
  );

  const lessonStatus = useCallback(
    (n: number): 'done' | 'current' | 'soon' => {
      if (lessons[n]?.finished) return 'done';
      if (!profile.fresh && demoEntry(n)?.s === 'done') return 'done';
      if (n === recommendedLessonId) return 'current';
      return 'soon';
    },
    [lessons, profile.fresh, demoEntry, recommendedLessonId],
  );

  const currentModuleIndex = useMemo(() => {
    const rec = recommendedLessonId;
    if (!rec) return -1;
    for (let i = 0; i < DATA.modules.length; i++) {
      if (DATA.modules[i].lessons.some((l) => lessonNumberFromText(l.t) === rec)) return i;
    }
    return -1;
  }, [recommendedLessonId]);

  const prevLessonId = useCallback((id: number) => {
    let k = id - 1;
    while (k >= 0 && !LESSONS[k]) k--;
    return k >= 0 ? k : null;
  }, []);

  const nextLessonId = useCallback((id: number) => {
    const k = id + 1;
    return LESSONS[k] ? k : null;
  }, []);

  const dStats = useMemo(() => diaryStats(diary), [diary]);

  const sealStats = useMemo(() => {
    const total = seals.length;
    const got = seals.filter((s) => s.status === 'got').length;
    const earned = seals.filter((s) => s.status === 'earned').length;
    const progress = total - got - earned;
    return { total, got, earned, progress, pct: total ? Math.round((got / total) * 100) : 0 };
  }, [seals]);

  const level = useMemo(() => stLevelInfo(profile.xp), [profile.xp]);

  /* ---------- toasts ---------- */
  const toast = useCallback((msg: string) => {
    const id = toastId.current++;
    setToasts((prev) => [...prev.slice(-2), { id, msg }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  /* ---------- actions ---------- */
  const persistProfile = useCallback((next: S.Profile) => {
    setProfile(next);
    S.saveProfile(next);
  }, []);

  const patchProfile = useCallback(
    (patch: Partial<S.Profile>) => {
      setProfile((prev) => {
        const next = { ...prev, ...patch };
        S.saveProfile(next);
        return next;
      });
    },
    [],
  );

  const setTheme = useCallback(
    (theme: 'contrast' | 'light' | 'dark') => {
      setProfile((prev) => {
        const next = { ...prev, theme };
        S.saveProfile(next);
        return next;
      });
    },
    [],
  );

  const toggleSfx = useCallback(() => {
    setProfile((prev) => {
      const next = { ...prev, sfx: !prev.sfx };
      S.saveProfile(next);
      return next;
    });
  }, []);

  const saveName = useCallback(
    (name: string) => {
      const val = name.trim();
      if (!val) return;
      setProfile((prev) => {
        const next = { ...prev, userName: val };
        S.saveProfile(next);
        return next;
      });
    },
    [],
  );

  const updateLesson = useCallback(
    (id: number, patch: Partial<S.LessonState> | ((prev: S.LessonState) => S.LessonState)) => {
      setLessons((prev) => {
        const cur = prev[id] || S.emptyLessonState();
        const next = typeof patch === 'function' ? patch(cur) : { ...cur, ...patch };
        S.saveLessonState(id, next);
        return { ...prev, [id]: next };
      });
    },
    [],
  );

  const finishLesson = useCallback(
    (id: number) => {
      const L = LESSONS[id];
      if (!L) return;
      const cur = lessons[id];
      if (cur?.finished) return;
      const ly = S.lessonKey(id);
      const next: S.LessonState = { ...(cur || S.emptyLessonState()), finished: true };
      S.saveLessonState(id, next);
      setLessons((prev) => ({ ...prev, [id]: next }));
      setProfile((prev) => {
        const np: S.Profile = {
          ...prev,
          xp: prev.xp + L.xp,
          lessonsDone: Math.min(DATA.lessonsTotal, prev.lessonsDone + 1),
        };
        S.saveProfile(np);
        return np;
      });
      toast(`+${L.xp} XP · урок пройден`);
    },
    [lessons, toast],
  );

  const addDiary = useCallback((e: Omit<S.DiaryEntry, 'id' | 'date'>) => {
    setDiary((prev) => {
      const next: S.DiaryEntry[] = [
        ...prev,
        {
          id: 'e' + Date.now() + Math.floor(Math.random() * 1000),
          date: todayISO(),
          exercise: e.exercise,
          result: e.result,
          time: e.time,
          note: e.note,
        },
      ];
      S.saveDiary(next);
      return next;
    });
  }, []);

  const removeDiary = useCallback((id: string) => {
    setDiary((prev) => {
      const next = prev.filter((x) => x.id !== id);
      S.saveDiary(next);
      return next;
    });
  }, []);

  const setGameLevel = useCallback((id: string, level: GameLevelId) => {
    setGameLevels((prev) => {
      const next = { ...prev, [id]: level };
      S.saveGameLevels(next);
      return next;
    });
  }, []);

  const commitGameResult = useCallback(
    (id: string, levelId: GameLevelId, score: number, stars: number) => {
      const g = games.find((x) => x.id === id);
      const prev = g ? g.lv[levelId].rec : 0;
      const isNew = score > prev;
      setGames((prevGames) => {
        const next = prevGames.map((x) => {
          if (x.id !== id) return x;
          const lv = { ...x.lv, [levelId]: { ...x.lv[levelId] } };
          if (isNew) lv[levelId].rec = score;
          if (stars > lv[levelId].stars) lv[levelId].stars = stars;
          return { ...x, lv };
        });
        S.saveGameRecords(next);
        return next;
      });
      return { isNew };
    },
    [games],
  );

  const stampSeal = useCallback(
    (id: string) => {
      let out: S.Seal | undefined;
      setSeals((prev) => {
        const next = prev.map((s) => {
          if (s.id !== id || s.status !== 'earned') return s;
          const today = todayISO();
          const o: S.Seal = {
            ...s,
            status: 'got',
            gotAt: today,
            earnedAt: s.earnedAt || today,
          };
          out = o;
          return o;
        });
        S.saveSeals(next);
        return next;
      });
      return out;
    },
    [],
  );

  /* ---------- seals sync on every progress change ---------- */
  useEffect(() => {
    const ctx: S.SealContext = {
      doneCount,
      moduleDoneCount: (idx) => moduleDoneCount(DATA.modules[idx]),
      diaryCount: diary.length,
      streak: dStats.streak,
      gameStars: (gameId) => {
        const g = games.find((x) => x.id === gameId);
        if (!g) return 0;
        return Math.max(...GAME_LEVELS.map((l) => g.lv[l.id].stars || 0));
      },
    };
    const { seals: next, fresh } = S.syncSeals(seals, ctx);
    S.saveSeals(next);
    const changed = next.some((s, i) => s.status !== seals[i]?.status || s.cur !== seals[i]?.cur || s.max !== seals[i]?.max);
    if (changed) setSeals(next);
    if (didInitSeals.current && fresh.length) {
      const first = next.find((s) => s.id === fresh[0]);
      if (first) toast('Печать ждёт вручения: «' + first.name + '»');
    }
    didInitSeals.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doneCount, diary.length, dStats.streak, games]);

  const value: AppStore = {
    profile,
    lessons,
    games,
    gameLevels,
    diary,
    seals,
    toasts,
    doneCount,
    pct,
    recommendedLessonId,
    currentModuleIndex,
    lessonStatus,
    isLessonDone,
    moduleDoneCount,
    prevLessonId,
    nextLessonId,
    diaryStats: dStats,
    sealStats,
    level,
    patchProfile,
    setTheme,
    toggleSfx,
    saveName,
    updateLesson,
    finishLesson,
    addDiary,
    removeDiary,
    setGameLevel,
    commitGameResult,
    stampSeal,
    toast,
  };

  // keep persistProfile referenced (used by reset flows / future imports)
  void persistProfile;

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
