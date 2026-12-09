import type { PreparedQuestion } from '../types';
import { Icon } from './Icon';

interface Props {
  pq: PreparedQuestion;
  selected: string | null;
  /** When true, show right/wrong on the choices and lock them. */
  revealed: boolean;
  onSelect: (choice: string) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function ChoiceList({ pq, selected, revealed, onSelect }: Props) {
  return (
    <ul className="choices" role="list">
      {pq.choices.map((c, i) => {
        const isSel = selected === c;
        const isRight = c === pq.correctText;
        let state = '';
        if (revealed && isRight) state = 'correct';
        else if (revealed && isSel) state = 'wrong';
        else if (isSel) state = 'selected';
        return (
          <li key={c}>
            <button
              type="button"
              className={`choice${state ? ` choice--${state}` : ''}`}
              onClick={() => onSelect(c)}
              aria-pressed={!revealed ? isSel : undefined}
              aria-disabled={revealed || undefined}
            >
              <span className="choice__letter" aria-hidden="true">
                {state === 'correct' ? <Icon name="check" size={18} /> : state === 'wrong' ? <Icon name="x" size={18} /> : LETTERS[i]}
              </span>
              <span className="choice__text">{c}</span>
              {state === 'correct' && <span className="visually-hidden"> (correct answer)</span>}
              {state === 'wrong' && <span className="visually-hidden"> (your answer, incorrect)</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
