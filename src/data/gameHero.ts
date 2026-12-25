import heroCards from '../assets/games/hero-cards.jpg';
import heroChain from '../assets/games/hero-chain.jpg';
import heroBack from '../assets/games/hero-back.jpg';
import heroGrid from '../assets/games/hero-grid.jpg';
import heroShuffle from '../assets/games/hero-shuffle.jpg';

export interface GameHeroMeta {
  /** Строки короткого названия игры для hero (последняя — необязательна). */
  lines: [string, string?];
  /** Короткий тег для подзаголовка hero. */
  tag: string;
  /** Слоган внизу hero. */
  slogan: string;
}

export const GAME_HERO: Record<string, GameHeroMeta> = {
  cards: { lines: ['Карточки'], tag: 'Найди пары', slogan: 'Внимание любит пары' },
  chain: { lines: ['Цепочка'], tag: 'Запомни порядок', slogan: 'Порядок — половина памяти' },
  back: { lines: ['Обратное', 'воспроизведение'], tag: 'С конца', slogan: 'Проверь прочность связей' },
  grid: { lines: ['Числовые', 'пары'], tag: 'Цифры и образы', slogan: 'Цифра становится образом' },
  shuffle: { lines: ['Смешение'], tag: 'Слова среди помех', slogan: 'Не отвлекайся на помехи' },
};

export const GAME_HERO_IMG: Record<string, string> = {
  cards: heroCards,
  chain: heroChain,
  back: heroBack,
  grid: heroGrid,
  shuffle: heroShuffle,
};

export function gameHeroMeta(id: string, fallbackName: string): GameHeroMeta {
  return (
    GAME_HERO[id] || {
      lines: [fallbackName],
      tag: 'Тренажёр',
      slogan: 'Тренируй память каждый день',
    }
  );
}

export function gameHeroImg(id: string): string {
  return GAME_HERO_IMG[id] || GAME_HERO_IMG.cards;
}
