import type { Summary } from '../lib/progress';

export function StatGrid({ s }: { s: Summary }) {
  const items = [
    { value: s.percent === null ? '–' : `${s.percent}%`, label: 'Correct' },
    { value: `${s.seen}`, label: `of ${s.total} seen` },
    { value: `${s.mastered}`, label: 'Mastered' },
    { value: `${s.streakDays}`, label: s.streakDays === 1 ? 'Day streak' : 'Day streak' },
  ];
  return (
    <dl className="stat-grid card">
      {items.map((i) => (
        <div key={i.label} className="stat">
          <dd className="stat__value">{i.value}</dd>
          <dt className="stat__label">{i.label}</dt>
        </div>
      ))}
    </dl>
  );
}
