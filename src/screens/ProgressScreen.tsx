import { useMemo } from 'react';
import { ScreenHeader } from '../components/ScreenHeader';
import { StatGrid } from '../components/StatGrid';
import { ReadinessMeter } from '../components/ReadinessMeter';
import { ChapterProgressList } from '../components/ChapterProgress';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { useProgress } from '../hooks/useProgress';
import { formatTime } from '../hooks/useTimer';
import { passed, readiness, summarize } from '../lib/progress';

export function ProgressScreen() {
  const { pool, chapters } = useQuestionBank();
  const { progress } = useProgress();
  const s = useMemo(() => summarize(pool, progress), [pool, progress]);
  const r = useMemo(() => readiness(progress.tests), [progress.tests]);
  const tests = progress.tests.slice(-10).reverse();

  return (
    <>
      <ScreenHeader title="Progress" back="#/" />
      <main className="screen" id="main">
        {s.answered === 0 && !progress.tests.length ? (
          <EmptyState icon="chart" title="No progress yet">
            <p className="muted">Answer a few questions and your stats will show up here.</p>
            <a className="btn btn--primary" href="#/session?mode=quick">Start a Quick 10</a>
          </EmptyState>
        ) : (
          <StatGrid s={s} />
        )}
        <ReadinessMeter r={r} />
        <section className="card" aria-labelledby="ch-all-h">
          <h2 id="ch-all-h" className="card__title">Chapters mastered</h2>
          <p className="muted small">A question is mastered when you get it right twice in a row.</p>
          <ChapterProgressList chapters={chapters} pool={pool} progress={progress} />
        </section>
        <section className="card" aria-labelledby="tests-h">
          <h2 id="tests-h" className="card__title">Recent practice tests</h2>
          {tests.length ? (
            <ul className="test-list" role="list">
              {tests.map((t) => {
                const ok = passed(t);
                return (
                  <li key={t.date} className="test-row">
                    <span className={`pill pill--${ok ? 'correct' : 'wrong'}`}>
                      <Icon name={ok ? 'check' : 'x'} size={14} /> {ok ? 'Pass' : 'Fail'}
                    </span>
                    <span><strong>{t.score}</strong>/{t.total}</span>
                    <span className="muted small">{new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {formatTime(t.seconds)}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="muted">No tests yet. <a className="link" href="#/test">Take one now</a>.</p>
          )}
        </section>
      </main>
    </>
  );
}
