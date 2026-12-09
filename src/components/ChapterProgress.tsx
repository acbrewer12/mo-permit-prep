import type { ChapterInfo, Question } from '../types';
import { chapterCounts, type Progress } from '../lib/progress';
import { ProgressBar } from './ProgressBar';

export function ChapterProgressList({ chapters, pool, progress, limit }: { chapters: ChapterInfo[]; pool: readonly Question[]; progress: Progress; limit?: number }) {
  const list = limit ? chapters.slice(0, limit) : chapters;
  return (
    <ul className="chapter-list" role="list">
      {list.map((ch) => {
        const c = chapterCounts(ch, pool, progress);
        return (
          <li key={ch.chapter} className="chapter-row">
            <div className="row-between">
              <span className="chapter-row__name">
                <span className="chapter-row__num">{ch.chapter}</span> {ch.title}
              </span>
              <span className="muted small nowrap">{c.mastered}/{c.total}</span>
            </div>
            <ProgressBar value={c.mastered} max={c.total} label={`Chapter ${ch.chapter} mastered`} tone={c.mastered === c.total ? 'success' : 'primary'} />
          </li>
        );
      })}
    </ul>
  );
}
