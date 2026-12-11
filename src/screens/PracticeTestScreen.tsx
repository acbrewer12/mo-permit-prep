import { useCallback, useState } from 'react';
import { ScreenHeader } from '../components/ScreenHeader';
import { SessionBar } from '../components/SessionBar';
import { QuestionCard } from '../components/QuestionCard';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Icon } from '../components/Icon';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { useProgress } from '../hooks/useProgress';
import { useAnswerKeys, useFocusQuestion, useQuiz, useRevealAction } from '../hooks/useQuiz';
import { formatTime, useStopwatch } from '../hooks/useTimer';
import { buildPracticeTest } from '../data/selection';
import { TestResults } from './TestResults';

export function PracticeTestScreen() {
  const { pool } = useQuestionBank();
  const [attempt, setAttempt] = useState(0);
  // A new random set for each attempt; the key remounts the test (and its timer).
  const [questions, setQuestions] = useState(() => buildPracticeTest(pool));
  const again = () => {
    setQuestions(buildPracticeTest(pool));
    setAttempt((a) => a + 1);
  };
  return <PracticeTest key={attempt} questions={questions} onAgain={again} />;
}

function PracticeTest({ questions, onAgain }: { questions: ReturnType<typeof buildPracticeTest>; onAgain: () => void }) {
  const { answer, saveTest } = useProgress();
  const quiz = useQuiz(questions);
  const [finished, setFinished] = useState<number | null>(null);
  const { elapsed, read } = useStopwatch(finished === null);
  const [leaving, setLeaving] = useState(false);
  // Ask before throwing away a test that has started.
  const askLeave = () => {
    if (quiz.index === 0 && !quiz.selected) window.location.hash = '#/';
    else setLeaving(true);
  };

  const advance = useCallback(() => {
    if (!quiz.selected || !quiz.current) return;
    quiz.commit(quiz.selected);
    const last = quiz.index === quiz.items.length - 1;
    if (last) {
      // Record everything once the test is complete, so abandoned tests don't count.
      const all = [...quiz.answers, { pq: quiz.current, chosen: quiz.selected, correct: quiz.selected === quiz.current.correctText }];
      all.forEach((a) => answer(a.pq.question.id, a.correct));
      const seconds = read();
      saveTest({ date: Date.now(), score: all.filter((a) => a.correct).length, total: all.length, seconds });
      setFinished(seconds);
    }
    quiz.next();
  }, [quiz, answer, saveTest, read]);

  useFocusQuestion(quiz.current?.question.id);
  useAnswerKeys(quiz.current?.choices, quiz.setSelected, advance);
  useRevealAction(quiz.selected);

  if (finished !== null && quiz.done) {
    return <TestResults answers={quiz.answers} seconds={finished} onAgain={onAgain} />;
  }
  if (!quiz.current) return null;

  const isLast = quiz.index === quiz.items.length - 1;
  return (
    <>
      <ScreenHeader title="Practice test" back="#/" onBack={askLeave} />
      <main className="screen" id="main">
        <SessionBar
          index={quiz.index}
          total={quiz.items.length}
          extra={
            <span className="timer" aria-label={`Time elapsed ${formatTime(elapsed)}`}>
              <Icon name="clock" size={16} /> {formatTime(elapsed)}
            </span>
          }
        />
        <QuestionCard pq={quiz.current} selected={quiz.selected} revealed={false} onSelect={quiz.setSelected} />
        <div className="action-bar">
          <button type="button" className="btn btn--primary btn--block" disabled={!quiz.selected} onClick={advance}>
            {isLast ? 'Finish test' : 'Next question'}
            <Icon name={isLast ? 'check' : 'next'} size={20} />
          </button>
        </div>
        <ConfirmDialog
          open={leaving}
          title="Leave this test?"
          body="Your answers so far won’t be saved, and the test won’t count toward your score."
          confirmLabel="Leave test"
          onCancel={() => setLeaving(false)}
          onConfirm={() => {
            setLeaving(false);
            window.location.hash = '#/';
          }}
        />
      </main>
    </>
  );
}
