import type { PreparedQuestion } from '../types';
import { Icon } from './Icon';
import { GuideRef } from './QuestionMeta';
import { SignFor } from './SignFor';

export function Feedback({ pq, correct }: { pq: PreparedQuestion; correct: boolean }) {
  return (
    <div className={`feedback feedback--${correct ? 'correct' : 'wrong'}`} role="status">
      <p className="feedback__head">
        <span className="feedback__icon" aria-hidden="true">
          <Icon name={correct ? 'check' : 'x'} size={18} />
        </span>
        {correct ? 'Correct!' : 'Not quite.'}
      </p>
      {!correct && (
        <p className="feedback__answer">
          <span className="muted">Right answer: </span>
          <strong>{pq.correctText}</strong>
        </p>
      )}
      <div className="feedback__body">
        <SignFor id={pq.question.id} stage="after" size={96} />
        <p>
          {pq.question.explanation} <GuideRef q={pq.question} />
        </p>
      </div>
    </div>
  );
}
