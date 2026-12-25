import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { DOW_SHORT, MONTHS_RU, ST_LEVELS } from '../data/content';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function dateISO(d: Date): string {
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}

export function todayISO(): string {
  return dateISO(new Date());
}

export function daysAgoISO(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dateISO(d);
}

export function parseISO(s: string): Date {
  const p = s.split('-').map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}

export function fmtDate(iso: string): string {
  const p = iso.split('-');
  return p[2] + '.' + p[1] + '.' + p[0];
}

export function pluralDays(n: number): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return 'день';
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return 'дня';
  return 'дней';
}

export function fmtTime(s: number): string {
  s = Math.max(0, Math.floor(s));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

export function stLevelInfo(xp: number) {
  let i = 0;
  for (let k = 0; k < ST_LEVELS.length; k++) {
    if (xp >= ST_LEVELS[k].xp) i = k;
  }
  const cur = ST_LEVELS[i];
  const next = ST_LEVELS[i + 1];
  const pct = next
    ? Math.max(0, Math.min(100, Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100)))
    : 100;
  return { i, cur, next, pct };
}

const LEVEL_ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function levelRoman(xp: number): string {
  const i = stLevelInfo(xp).i;
  return LEVEL_ROMAN[i] || String(i + 1);
}

export function greetingWord(): string {
  const h = new Date().getHours();
  return h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
}

export function lessonNumberFromText(t: string): number {
  const mm = String(t || '').match(/^(\d+)\./);
  return mm ? +mm[1] : 0;
}

export function shuffleArr<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function seededValue(seed: number): number {
  // deterministic pseudo-random for stable decorative layouts
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function moduleMonth(m: number): string {
  return MONTHS_RU[m] || '';
}

export { DOW_SHORT };
