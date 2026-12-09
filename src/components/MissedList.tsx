import type { AnswerRecord } from '../hooks/useQuiz';
import { Icon } from './Icon';
import { GuideRef, QuestionMeta } from './QuestionMeta';
import { SignFor } from './SignFor';

export function MissedList({ answers }: { answers: AnswerRecord[] }) {
  const missed = answers.filter((a) => !a.correct);
  if (!missed.length) return <p className="muted center">You didn’t miss any. Nice work!</p>;
  return (
    <ol className="missed" aria-label="Missed questions">
      {missed.map(({ pq, chosen }) => (
        <li key={pq.question.id} className="card missed__item">
          <QuestionMeta q={pq.question} />
          <h3 className="missed__q">{pq.question.question}</h3>
          <p className="missed__line missed__line--wrong">
            <Icon name="x" size={18} />
            <span><span className="visually-hidden">Your answer: </span>{chosen}</span>
          </p>
          <p className="missed__line missed__line--correct">
            <Icon name="check" size={18} />
            <span><span className="visually-hidden">Right answer: </span><strong>{pq.correctText}</strong></span>
          </p>
          <div className="feedback__body">
            <SignFor id={pq.question.id} stage="after" size={80} />
            <SignFor id={pq.question.id} stage="before" size={80} />
            <p className="muted">
              {pq.question.explanation} <GuideRef q={pq.question} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
