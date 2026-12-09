import type { PreparedQuestion } from '../types';
import { ChoiceList } from './ChoiceList';
import { Feedback } from './Feedback';
import { QuestionMeta } from './QuestionMeta';
import { SignFor } from './SignFor';

interface Props {
  pq: PreparedQuestion;
  selected: string | null;
  revealed: boolean;
  onSelect: (choice: string) => void;
}

export function QuestionCard({ pq, selected, revealed, onSelect }: Props) {
  return (
    <article className="q-card card" key={pq.question.id}>
      <QuestionMeta q={pq.question} />
      <SignFor id={pq.question.id} stage="before" />
      <h2 className="q-text" tabIndex={-1} id="q-text">
        {pq.question.question}
      </h2>
      <ChoiceList pq={pq} selected={selected} revealed={revealed} onSelect={onSelect} />
      {revealed && selected && <Feedback pq={pq} correct={selected === pq.correctText} />}
    </article>
  );
}
