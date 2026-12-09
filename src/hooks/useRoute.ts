import { useEffect, useState } from 'react';

/** Tiny hash router so the phone's back button works and GitHub Pages needs no rewrites. */
export type Route =
  | { name: 'home' }
  | { name: 'test' }
  | { name: 'study' }
  | { name: 'session'; mode: SessionMode; chapter?: number; category?: string }
  | { name: 'flashcards'; chapter?: number }
  | { name: 'progress' }
  | { name: 'settings' }
  | { name: 'about' };

export type SessionMode = 'chapter' | 'signs' | 'weak' | 'quick';

export function parseHash(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const params = new URLSearchParams(query);
  const chapter = params.get('chapter') ? Number(params.get('chapter')) : undefined;
  const category = params.get('category') ?? undefined;
  switch (path) {
    case 'test':
    case 'study':
    case 'progress':
    case 'settings':
    case 'about':
      return { name: path };
    case 'flashcards':
      return { name: 'flashcards', chapter };
    case 'session': {
      const mode = params.get('mode') as SessionMode | null;
      if (mode && ['chapter', 'signs', 'weak', 'quick'].includes(mode)) return { name: 'session', mode, chapter, category };
      return { name: 'home' };
    }
    default:
      return { name: 'home' };
  }
}

export function href(route: Route): string {
  const params = new URLSearchParams();
  if (route.name === 'session') {
    params.set('mode', route.mode);
    if (route.chapter) params.set('chapter', String(route.chapter));
    if (route.category) params.set('category', route.category);
  }
  if (route.name === 'flashcards' && route.chapter) params.set('chapter', String(route.chapter));
  const q = params.toString();
  return `#/${route.name === 'home' ? '' : route.name}${q ? `?${q}` : ''}`;
}

export function navigate(route: Route) {
  window.location.hash = href(route);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
