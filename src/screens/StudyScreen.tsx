import { useState } from 'react';
import { ScreenHeader } from '../components/ScreenHeader';
import { Icon } from '../components/Icon';
import { ProgressBar } from '../components/ProgressBar';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { useProgress } from '../hooks/useProgress';
import { href } from '../hooks/useRoute';
import { chapterCounts } from '../lib/progress';

export function StudyScreen() {
  const { pool, chapters } = useQuestionBank();
  const { progress } = useProgress();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <ScreenHeader title="Study by chapter" back="#/" />
      <main className="screen" id="main">
        <p className="muted">Pick a chapter, or narrow it to one topic. You’ll see right away if each answer is right.</p>
        <a className="btn btn--ghost btn--block" href={href({ name: 'session', mode: 'chapter' })}>
          <Icon name="book" size={20} /> Study all chapters
        </a>
        <ul className="study-list" role="list">
          {chapters.map((ch) => {
            const c = chapterCounts(ch, pool, progress);
            const isOpen = open === ch.chapter;
            const panelId = `ch-panel-${ch.chapter}`;
            return (
              <li key={ch.chapter} className="card study-item">
                <button
                  type="button"
                  className="study-item__head"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : ch.chapter)}
                >
                  <span className="chapter-row__num">{ch.chapter}</span>
                  <span className="study-item__title">
                    {ch.title}
                    <span className="muted small">{ch.count} questions · {c.mastered} mastered</span>
                  </span>
                  <Icon name="next" className={`chev${isOpen ? ' chev--open' : ''}`} />
                </button>
                <ProgressBar value={c.mastered} max={c.total} label={`Chapter ${ch.chapter} mastered`} />
                {isOpen && (
                  <div id={panelId} className="study-item__panel">
                    <a className="btn btn--primary btn--block" href={href({ name: 'session', mode: 'chapter', chapter: ch.chapter })}>
                      Study whole chapter
                    </a>
                    {ch.categories.length > 1 && (
                      <>
                        <p className="small muted">Or one topic:</p>
                        <div className="chips">
                          {ch.categories.map((cat) => (
                            <a key={cat} className="chip" href={href({ name: 'session', mode: 'chapter', chapter: ch.chapter, category: cat })}>
                              {cat} <span className="muted">({pool.filter((q) => q.chapter === ch.chapter && q.category === cat).length})</span>
                            </a>
                          ))}
                        </div>
                      </>
                    )}
                    <a className="btn btn--ghost btn--block" href={href({ name: 'flashcards', chapter: ch.chapter })}>
                      <Icon name="cards" size={20} /> Flashcards for this chapter
                    </a>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
