import { PASS_SCORE, TEST_LENGTH } from '../data/questionBank';
import type { Readiness } from '../lib/progress';

const LABELS = {
  none: { text: 'No tests yet', tone: 'muted' },
  'not-yet': { text: 'Keep studying', tone: 'wrong' },
  close: { text: 'Almost ready', tone: 'warn' },
  ready: { text: 'Ready!', tone: 'correct' },
} as const;

export function ReadinessMeter({ r }: { r: Readiness }) {
  const label = LABELS[r.level];
  const pct = Math.round(r.value * 100);
  const passPct = (PASS_SCORE / TEST_LENGTH) * 100;
  return (
    <section className="card readiness" aria-labelledby="ready-h">
      <div className="row-between">
        <h2 id="ready-h" className="card__title">Ready for the test?</h2>
        <span className={`pill pill--${label.tone}`}>{label.text}</span>
      </div>
      <div
        className="meter"
        role="meter"
        aria-label="Test readiness, average of last 5 practice tests"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={r.level === 'none' ? 'No practice tests yet' : `${pct}% average, ${label.text}`}
      >
        <span className={`meter__fill meter__fill--${r.level}`} style={{ width: `${pct}%` }} />
        <span className="meter__mark" style={{ left: `${passPct}%` }} aria-hidden="true" />
      </div>
      <p className="muted small">
        {r.level === 'none'
          ? `Take a practice test to see how close you are. Passing is ${PASS_SCORE} of ${TEST_LENGTH}.`
          : `Last ${r.recent.length} ${r.recent.length === 1 ? 'test' : 'tests'}: ${r.recent
              .map((t) => t.score)
              .join(', ')} of ${TEST_LENGTH}. Passed ${r.passes}. The line marks a pass (${PASS_SCORE}).`}
      </p>
    </section>
  );
}
