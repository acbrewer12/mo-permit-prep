import { useMemo, useState } from 'react';
import { ScreenHeader } from '../components/ScreenHeader';
import { SessionBar } from '../components/SessionBar';
import { QuestionMeta, GuideRef } from '../components/QuestionMeta';
import { SignFor } from '../components/SignFor';
import { Icon } from '../components/Icon';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { useProgress } from '../hooks/useProgress';
import { useFocusQuestion, useRevealAction } from '../hooks/useQuiz';
import { chapterQuestions } from '../data/selection';
import { shuffle } from '../data/shuffle';

export function FlashcardsScreen({ chapter }: { chapter?: number }) {
  const { pool, chapters } = useQuestionBank();
  const { answer } = useProgress();
  const [round, setRound] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const deck = useMemo(() => shuffle(chapterQuestions(pool, chapter)), [pool, chapter, round]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const card = deck[index];
  const ch = chapters.find((c) => c.chapter === chapter);
  const back = chapter ? '#/study' : '#/';

  useFocusQuestion(card?.id);
  useRevealAction(flipped ? card?.id ?? null : null, '.btn-row--rate');

  const rate = (knew: boolean) => {
    if (!card) return;
    // Self-rating counts like an answer for mastery and weak spots.
    answer(card.id, knew);
    if (knew) setKnown((k) => k + 1);
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  const title = ch ? `Flashcards · Ch. ${ch.chapter}` : 'Flashcards';

  if (!card) {
    return (
      <>
        <ScreenHeader title={title} back={back} />
        <main className="screen" id="main">
          <section className="result-hero card result-hero--study" aria-live="polite">
            <span className="result-hero__badge" aria-hidden="true"><Icon name="cards" size={32} /></span>
            <h2 className="result-hero__title">Deck finished</h2>
            <p className="result-hero__score"><strong>{known}</strong> / {deck.length} known</p>
          </section>
          <div className="btn-row">
            <button type="button" className="btn btn--primary" onClick={() => { setRound((r) => r + 1); setIndex(0); setKnown(0); }}>
              <Icon name="refresh" size={20} /> Shuffle again
            </button>
            <a className="btn btn--ghost" href="#/">Home</a>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <ScreenHeader title={title} back={back} />
      <main className="screen" id="main">
        <SessionBar noun="Card" index={index} total={deck.length} extra={<span className="muted">{known} known</span>} />
        <div className={`flashcard${flipped ? ' flashcard--flipped' : ''}`}>
          <button
            type="button"
            className="flashcard__inner"
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? 'Show question' : 'Show answer'}
            aria-describedby="fc-live"
          >
            <span className="flashcard__face flashcard__front card" aria-hidden={flipped}>
              <QuestionMeta q={card} />
              <SignFor id={card.id} stage="before" size={110} />
              <span className="q-text" id="q-text" tabIndex={-1}>{card.question}</span>
              <span className="flashcard__hint"><Icon name="flip" size={18} /> Tap to flip</span>
            </span>
            <span className="flashcard__face flashcard__back card" aria-hidden={!flipped}>
              <span className="flashcard__label">Answer</span>
              <SignFor id={card.id} stage="after" size={96} />
              <span className="flashcard__answer">{card.choices[card.answerIndex]}</span>
              <span className="flashcard__explain">{card.explanation} <GuideRef q={card} /></span>
            </span>
          </button>
          <p id="fc-live" className="visually-hidden" aria-live="polite">
            {flipped ? `Answer: ${card.choices[card.answerIndex]}. ${card.explanation}` : ''}
          </p>
        </div>
        <div className="btn-row btn-row--rate">
          <button type="button" className="btn btn--wrong" onClick={() => rate(false)} disabled={!flipped}>
            <Icon name="x" size={20} /> Didn’t know
          </button>
          <button type="button" className="btn btn--correct" onClick={() => rate(true)} disabled={!flipped}>
            <Icon name="check" size={20} /> Knew it
          </button>
        </div>
        {!flipped && <p className="muted small center">Flip the card, then rate yourself.</p>}
      </main>
    </>
  );
}
