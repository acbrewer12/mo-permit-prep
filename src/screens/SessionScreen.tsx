import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Question } from '../types';
import { ScreenHeader } from '../components/ScreenHeader';
import { SessionBar } from '../components/SessionBar';
import { QuestionCard } from '../components/QuestionCard';
import { MissedList } from '../components/MissedList';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { useProgress } from '../hooks/useProgress';
import { useAnswerKeys, useFocusQuestion, useQuiz, useRevealAction, type SavedSession } from '../hooks/useQuiz';
import { readJSON, removeKey, writeJSON } from '../lib/storage';
import type { SessionMode } from '../hooks/useRoute';
import { chapterQuestions, roadSignQuestions } from '../data/selection';
import { sample } from '../data/shuffle';
import { QUICK_LENGTH } from '../data/questionBank';
import { weakSpots, type Progress } from '../lib/progress';

interface Props {
  mode: SessionMode;
  chapter?: number;
  category?: string;
}

function pickQuestions(mode: SessionMode, pool: Question[], p: Progress, chapter?: number, category?: string): Question[] {
  switch (mode) {
    case 'quick':
      return sample(pool, QUICK_LENGTH);
    case 'signs':
      return roadSignQuestions(pool);
    case 'weak':
      return weakSpots(pool, p);
    case 'chapter':
      return chapterQuestions(pool, chapter, category);
  }
}

/** Instant-feedback study session: study by chapter, road signs, weak spots, Quick 10. */
export function SessionScreen({ mode, chapter, category }: Props) {
  const { pool, chapters } = useQuestionBank();
  const { progress } = useProgress();
  const [round, setRound] = useState(0);
  // Pick once per round, so answering doesn't reshuffle the current set (weak spots change as you answer).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => pickQuestions(mode, pool, progress, chapter, category), [mode, pool, chapter, category, round]);

  const ch = chapters.find((c) => c.chapter === chapter);
  const title =
    mode === 'quick' ? `Quick ${QUICK_LENGTH}` : mode === 'signs' ? 'Road signs' : mode === 'weak' ? 'Weak spots' : ch ? `Ch. ${ch.chapter}: ${ch.title}` : 'All chapters';

  if (!questions.length) {
    return (
      <>
        <ScreenHeader title={title} back="#/" />
        <main className="screen" id="main">
          {mode === 'weak' ? (
            <EmptyState icon="target" title="No weak spots yet">
              <p className="muted">Questions you miss show up here until you get them right twice in a row.</p>
              <a className="btn btn--primary" href="#/session?mode=quick">Try Quick 10</a>
            </EmptyState>
          ) : (
            <EmptyState icon="book" title="No questions here">
              <a className="btn btn--primary" href="#/study">Pick a chapter</a>
            </EmptyState>
          )}
        </main>
      </>
    );
  }
  // Chapter study (including all chapters) can be long, so it remembers where you left off.
  const saveKey = mode === 'chapter' ? `mo-permit:session:chapter:${chapter ?? 'all'}:${category ?? 'all'}` : undefined;
  return (
    <Session
      key={round}
      title={title}
      questions={questions}
      saveKey={saveKey}
      onAgain={() => {
        if (saveKey) removeKey(saveKey);
        setRound((r) => r + 1);
      }}
      back={mode === 'chapter' ? '#/study' : '#/'}
    />
  );
}

function Session({ title, questions, onAgain, back, saveKey }: { title: string; questions: Question[]; onAgain: () => void; back: string; saveKey?: string }) {
  const { answer } = useProgress();
  const [saved] = useState(() => (saveKey ? readJSON<SavedSession | null>(saveKey, null) : null));
  const quiz = useQuiz(questions, saved);
  const revealed = quiz.selected !== null;

  // Save after every answer; forget the session once it's finished.
  useEffect(() => {
    if (!saveKey) return;
    if (quiz.done || quiz.answers.length === 0) {
      if (quiz.done) removeKey(saveKey);
      return;
    }
    writeJSON(saveKey, {
      order: quiz.items.map((i) => i.question.id),
      answers: quiz.answers.map((a) => ({ id: a.pq.question.id, chosen: a.chosen, correct: a.correct })),
    } satisfies SavedSession);
  }, [saveKey, quiz.done, quiz.items, quiz.answers]);

  const pick = useCallback(
    (c: string) => {
      if (quiz.selected !== null || !quiz.current) return;
      quiz.setSelected(c);
      const rec = quiz.commit(c);
      if (rec) answer(rec.pq.question.id, rec.correct);
    },
    [quiz, answer],
  );
  const next = useCallback(() => {
    if (quiz.selected !== null) quiz.next();
  }, [quiz]);

  useFocusQuestion(quiz.current?.question.id);
  useAnswerKeys(quiz.current?.choices, pick, next);
  useRevealAction(quiz.selected);

  if (quiz.done) {
    const score = quiz.answers.filter((a) => a.correct).length;
    return (
      <>
        <ScreenHeader title={title} back={back} />
        <main className="screen" id="main">
          <section className="result-hero card result-hero--study" aria-live="polite">
            <span className="result-hero__badge" aria-hidden="true"><Icon name="check" size={32} /></span>
            <h2 className="result-hero__title">Session complete</h2>
            <p className="result-hero__score"><strong>{score}</strong> / {quiz.answers.length} correct</p>
          </section>
          <div className="btn-row">
            <button type="button" className="btn btn--primary" onClick={onAgain}><Icon name="refresh" size={20} /> Go again</button>
            <a className="btn btn--ghost" href="#/">Home</a>
          </div>
          <h2 className="section-title">Review what you missed</h2>
          <MissedList answers={quiz.answers} />
        </main>
      </>
    );
  }
  if (!quiz.current) return null;
  const right = quiz.answers.filter((a) => a.correct).length;
  const isLast = quiz.index === quiz.items.length - 1;

  return (
    <>
      <ScreenHeader title={title} back={back} />
      <main className="screen" id="main">
        <SessionBar index={quiz.index} total={quiz.items.length} extra={<span className="muted">{right} right</span>} />
        {quiz.resumed && quiz.index > 0 && (
          <p className="resume-note small">
            <span className="muted">Picked up where you left off.</span>
            <button type="button" className="link link-btn" onClick={onAgain}>Start over</button>
          </p>
        )}
        <QuestionCard pq={quiz.current} selected={quiz.selected} revealed={revealed} onSelect={pick} />
        <div className="action-bar">
          {revealed ? (
            <button type="button" className="btn btn--primary btn--block" onClick={next}>
              {isLast ? 'See results' : 'Next question'} <Icon name="next" size={20} />
            </button>
          ) : (
            <p className="muted small center">Tap an answer to check it.</p>
          )}
        </div>
      </main>
    </>
  );
}
