import { ScreenHeader } from '../components/ScreenHeader';
import { MissedList } from '../components/MissedList';
import { Icon } from '../components/Icon';
import type { AnswerRecord } from '../hooks/useQuiz';
import { formatTime } from '../hooks/useTimer';
import { PASS_SCORE } from '../data/questionBank';
import { passed } from '../lib/progress';

export function TestResults({ answers, seconds, onAgain }: { answers: AnswerRecord[]; seconds: number; onAgain: () => void }) {
  const score = answers.filter((a) => a.correct).length;
  const total = answers.length;
  const ok = passed({ score, total });
  return (
    <>
      <ScreenHeader title="Results" back="#/" />
      <main className="screen" id="main">
        <section className={`result-hero card result-hero--${ok ? 'pass' : 'fail'}`} aria-live="polite">
          <span className="result-hero__badge" aria-hidden="true">
            <Icon name={ok ? 'trophy' : 'refresh'} size={32} />
          </span>
          <h2 className="result-hero__title">{ok ? 'You passed!' : 'Not a pass yet'}</h2>
          <p className="result-hero__score">
            <strong>{score}</strong> / {total} correct
          </p>
          <p className="muted">
            {ok ? 'Passing is ' : 'You need '}
            {PASS_SCORE} to pass · {Math.round((score / total) * 100)}% · time {formatTime(seconds)}
          </p>
        </section>
        <div className="btn-row">
          <button type="button" className="btn btn--primary" onClick={onAgain}>
            <Icon name="refresh" size={20} /> New test
          </button>
          <a className="btn btn--ghost" href="#/">Home</a>
        </div>
        <h2 className="section-title">{total - score ? `Missed questions (${total - score})` : 'Missed questions'}</h2>
        <MissedList answers={answers} />
      </main>
    </>
  );
}
