import type { ReactNode } from 'react';
import { ProgressBar } from './ProgressBar';

export function SessionBar({ index, total, extra, noun = 'Question' }: { index: number; total: number; extra?: ReactNode; noun?: string }) {
  return (
    <div className="session-bar">
      <div className="row-between small">
        <span>
          {noun} <strong>{Math.min(index + 1, total)}</strong> of {total}
        </span>
        {extra}
      </div>
      <ProgressBar value={index} max={total} label="Session progress" />
    </div>
  );
}
