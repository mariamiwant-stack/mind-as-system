import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'lesson'; lessonId: number }
  | { name: 'play'; lessonId: number }
  | { name: 'games' }
  | { name: 'game'; gameId: string }
  | { name: 'diary' }
  | { name: 'seals' }
  | { name: 'settings' }
  | { name: 'about' };

export function parseHash(hash: string): Route {
  const h = hash || '#/';
  if (h.startsWith('#/lesson')) {
    const m = h.match(/^#\/lesson\/(\d+)/);
    const lessonId = m ? +m[1] : 5;
    if (h.includes('/play')) return { name: 'play', lessonId };
    return { name: 'lesson', lessonId };
  }
  if (h.startsWith('#/games')) return { name: 'games' };
  if (h.startsWith('#/diary')) return { name: 'diary' };
  if (h.startsWith('#/seals')) return { name: 'seals' };
  if (h.startsWith('#/settings')) return { name: 'settings' };
  if (h.startsWith('#/about')) return { name: 'about' };
  const m = h.match(/^#\/game\/([a-z]+)/);
  if (m) return { name: 'game', gameId: m[1] };
  return { name: 'home' };
}

export function navigate(hash: string): void {
  if (window.location.hash === hash) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = hash;
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function routeKey(r: Route): string {
  if (r.name === 'lesson' || r.name === 'play') return `${r.name}:${r.lessonId}`;
  if (r.name === 'game') return `game:${r.gameId}`;
  return r.name;
}
