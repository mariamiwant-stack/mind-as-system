import hero1 from '../assets/lessons/hero-1.jpg';
import hero2 from '../assets/lessons/hero-2.jpg';
import hero3 from '../assets/lessons/hero-3.jpg';
import hero4 from '../assets/lessons/hero-4.jpg';
import hero5 from '../assets/lessons/hero-5.jpg';
import hero6 from '../assets/lessons/hero-6.jpg';
import hero7 from '../assets/lessons/hero-7.jpg';
import hero8 from '../assets/lessons/hero-8.jpg';
import hero9 from '../assets/lessons/hero-9.jpg';

export interface LessonHeroMeta {
  /** Две строки короткого названия урока для hero-h1 (в разметке — как есть, CSS uppercase). */
  lines: [string, string];
  /** Короткий тег урока для подзаголовка hero: «60 XP · 15 МИНУТ · ОДИН КАНАЛ». */
  tag: string;
  /** Слоган внизу hero. */
  slogan: string;
}

export const LESSON_HERO: Record<number, LessonHeroMeta> = {
  0: { lines: ['Что вы получите', 'за курс'], tag: 'результаты курса', slogan: 'Честная картина результата' },
  1: { lines: ['Как работает', 'память'], tag: 'Кривая забывания', slogan: 'Без повтора след тает' },
  2: { lines: ['Внимание', 'и фокус'], tag: 'Один канал', slogan: 'Внимание — входная дверь памяти' },
  3: { lines: ['Сила', 'образов'], tag: 'Яркая картинка', slogan: 'Образ запоминается сам' },
  4: { lines: ['Метод', 'ассоциаций'], tag: 'Цепочка связей', slogan: 'Свяжи новое с знакомым' },
  5: { lines: ['Принцип', 'локаций'], tag: 'Место запоминает', slogan: 'Место держит память' },
  6: { lines: ['Построение', 'дворца'], tag: 'Дворец памяти', slogan: 'Дворец строится по шагам' },
  7: { lines: ['Числовые', 'коды'], tag: 'Цифра как образ', slogan: 'Цифры превращаются в картинки' },
  8: { lines: ['Системы', 'запоминания'], tag: 'Система всего', slogan: 'Система важнее зубрёжки' },
  9: { lines: ['Память', 'в работе'], tag: 'Навык каждый день', slogan: 'Память работает каждый день' },
};

export const LESSON_HERO_IMG: Record<number, string> = {
  0: hero1,
  1: hero1,
  2: hero2,
  3: hero3,
  4: hero4,
  5: hero5,
  6: hero6,
  7: hero7,
  8: hero8,
  9: hero9,
};

/** Фолбэк для уроков вне конфига: две строки из title, тег — tech. */
export function lessonHeroMeta(lesson: { number: number; title: string; tech: string }): LessonHeroMeta {
  const known = LESSON_HERO[lesson.number];
  if (known) return known;
  const short = lesson.title.replace(/^Урок\s+\d+\.\s*/, '').trim() || lesson.title;
  const words = short.split(/\s+/);
  const half = Math.ceil(words.length / 2);
  return {
    lines: [words.slice(0, half).join(' '), words.slice(half).join(' ') || ''],
    tag: lesson.tech,
    slogan: '',
  };
}

export function lessonHeroImg(number: number): string {
  return LESSON_HERO_IMG[number] || LESSON_HERO_IMG[2];
}
