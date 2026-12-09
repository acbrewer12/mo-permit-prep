import { QUESTION_SIGNS, SIGN_LABELS } from '../data/signs';
import { RoadSign } from './RoadSign';

/** Draws the sign for a question, if it has one, at the right moment. */
export function SignFor({ id, stage, size }: { id: string; stage: 'before' | 'after'; size?: number }) {
  const art = QUESTION_SIGNS[id];
  if (!art || art.when !== stage) return null;
  return (
    <span className={`sign-figure sign-figure--${stage}`}>
      <RoadSign sign={art.sign} label={SIGN_LABELS[art.sign]} size={size} />
    </span>
  );
}
