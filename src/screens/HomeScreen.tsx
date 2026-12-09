import { useMemo } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { ScreenHeader } from '../components/ScreenHeader';
import { StatGrid } from '../components/StatGrid';
import { ReadinessMeter } from '../components/ReadinessMeter';
import { ChapterProgressList } from '../components/ChapterProgress';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { useProgress } from '../hooks/useProgress';
import { href } from '../hooks/useRoute';
import { readiness, summarize, weakSpots } from '../lib/progress';
import { PASS_SCORE, QUICK_LENGTH, ROAD_SIGNS, TEST_LENGTH } from '../data/questionBank';

function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function Tile({ to, icon, title, sub, wide }: { to: string; icon: IconName; title: string; sub: string; wide?: boolean }) {
  return (
    <a className={`tile${wide ? ' tile--wide' : ''}`} href={to}>
      <span className="tile__icon"><Icon name={icon} /></span>
      <span className="tile__title">{title}</span>
      <span className="tile__sub">{sub}</span>
    </a>
  );
}

export function HomeScreen() {
  const { pool, chapters } = useQuestionBank();
  const { progress } = useProgress();
  const s = useMemo(() => summarize(pool, progress), [pool, progress]);
  const r = useMemo(() => readiness(progress.tests), [progress.tests]);
  const weakCount = useMemo(() => weakSpots(pool, progress).length, [pool, progress]);
  const signCount = pool.filter((q) => q.category === ROAD_SIGNS).length;

  const fresh = s.answered === 0 && progress.tests.length === 0;
  const streakLine =
    s.streakDays > 0
      ? `${s.streakDays}-day streak. Keep it going!`
      : fresh
        ? 'Let’s get you ready for your permit test.'
        : 'Study today to start a new streak.';

  return (
    <>
      <ScreenHeader big title={`${greeting()}!`} subtitle={<span className="with-icon">{s.streakDays > 0 && <Icon name="flame" size={18} />}{streakLine}</span>} />
      <main className="screen" id="main">
        {fresh ? (
          <section className="card welcome" aria-labelledby="welcome-h">
            <span className="welcome__icon" aria-hidden="true"><Icon name="car" size={28} /></span>
            <div>
              <h2 id="welcome-h" className="card__title">Welcome!</h2>
              <p className="muted">
                You have {pool.length} practice questions from the Missouri Driver Guide. Try a Quick 10 to warm up, or take a
                practice test to see where you stand. Your score, streak and mastered questions will show up here.
              </p>
            </div>
          </section>
        ) : (
          <StatGrid s={s} />
        )}
        <ReadinessMeter r={r} />
        <a className="hero-btn" href={href({ name: 'test' })}>
          <span className="hero-btn__icon"><Icon name="play" /></span>
          <span>
            <span className="hero-btn__title">Practice test</span>
            <span className="hero-btn__sub">{TEST_LENGTH} questions · {PASS_SCORE} to pass</span>
          </span>
          <Icon name="next" className="hero-btn__chev" />
        </a>
        <nav className="tiles" aria-label="Study modes">
          <Tile to={href({ name: 'session', mode: 'quick' })} icon="bolt" title={`Quick ${QUICK_LENGTH}`} sub="A short session" />
          <Tile to={href({ name: 'study' })} icon="book" title="Study by chapter" sub="Instant feedback" />
          <Tile to={href({ name: 'session', mode: 'signs' })} icon="sign" title="Road signs" sub={`${signCount} questions`} />
          <Tile to={href({ name: 'session', mode: 'weak' })} icon="target" title="Weak spots" sub={weakCount ? `${weakCount} to review` : 'None yet'} />
          <Tile to={href({ name: 'flashcards' })} icon="cards" title="Flashcards" sub="Tap to flip, then rate yourself" wide />
        </nav>
        <section className="card" aria-labelledby="ch-h">
          <div className="row-between">
            <h2 id="ch-h" className="card__title">Chapters mastered</h2>
            <a className="link small" href={href({ name: 'progress' })}>See all</a>
          </div>
          {s.seen ? (
            <ChapterProgressList chapters={chapters} pool={pool} progress={progress} limit={4} />
          ) : (
            <p className="muted small chapter-empty">Your progress in each chapter shows up here as you study. A question counts as mastered when you get it right twice in a row.</p>
          )}
        </section>
      </main>
    </>
  );
}
