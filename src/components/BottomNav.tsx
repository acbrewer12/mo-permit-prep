import { Icon, type IconName } from './Icon';
import type { Route } from '../hooks/useRoute';

const ITEMS: { to: string; label: string; icon: IconName; match: Route['name'][] }[] = [
  { to: '#/', label: 'Home', icon: 'home', match: ['home'] },
  { to: '#/study', label: 'Study', icon: 'book', match: ['study'] },
  { to: '#/progress', label: 'Progress', icon: 'chart', match: ['progress'] },
  { to: '#/settings', label: 'Settings', icon: 'gear', match: ['settings', 'about'] },
];

export function BottomNav({ route }: { route: Route }) {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {ITEMS.map((i) => {
        const active = i.match.includes(route.name);
        return (
          <a key={i.to} href={i.to} className={`bottom-nav__item${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined}>
            <Icon name={i.icon} />
            <span>{i.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
