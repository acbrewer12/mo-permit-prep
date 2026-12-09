import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { readJSON, writeJSON } from '../lib/storage';
import { emptyProgress, recordAnswer, recordTest, type Progress, type TestRecord } from '../lib/progress';

const KEY = 'mo-permit:progress';

interface Ctx {
  progress: Progress;
  answer: (id: string, correct: boolean) => void;
  saveTest: (t: TestRecord) => void;
  reset: () => void;
}

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(() => readJSON(KEY, emptyProgress()));

  useEffect(() => writeJSON(KEY, progress), [progress]);

  const answer = useCallback((id: string, correct: boolean) => setProgress((p) => recordAnswer(p, id, correct)), []);
  const saveTest = useCallback((t: TestRecord) => setProgress((p) => recordTest(p, t)), []);
  const reset = useCallback(() => setProgress(emptyProgress()), []);

  return <ProgressContext.Provider value={{ progress, answer, saveTest, reset }}>{children}</ProgressContext.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
