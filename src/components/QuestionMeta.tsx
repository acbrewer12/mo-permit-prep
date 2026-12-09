import type { Question } from '../types';

export function QuestionMeta({ q }: { q: Question }) {
  return (
    <span className="q-meta">
      <span>Ch. {q.chapter}</span>
      <span aria-hidden="true">·</span>
      <span>{q.category}</span>
    </span>
  );
}

export function GuideRef({ q }: { q: Question }) {
  return <span className="guide-ref">Guide p. {q.page}</span>;
}
