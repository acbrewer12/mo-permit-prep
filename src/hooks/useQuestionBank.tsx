import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ChapterInfo, Question } from '../types';
import { activePool, chaptersOf, loadQuestionBank } from '../data/questionBank';
import { useSettings } from './useSettings';

interface BankState {
  status: 'loading' | 'ready' | 'error';
  error?: string;
  all: Question[];
  /** Questions in play under current settings. */
  pool: Question[];
  chapters: ChapterInfo[];
}

const BankContext = createContext<BankState | null>(null);

export function QuestionBankProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const [all, setAll] = useState<Question[]>([]);
  const [status, setStatus] = useState<BankState['status']>('loading');
  const [error, setError] = useState<string>();

  useEffect(() => {
    loadQuestionBank()
      .then((b) => {
        setAll(b.questions);
        setStatus('ready');
      })
      .catch((e: Error) => {
        setError(e.message);
        setStatus('error');
      });
  }, []);

  const value = useMemo<BankState>(() => {
    const pool = activePool(all, settings.includeCommercial);
    return { status, error, all, pool, chapters: chaptersOf(pool) };
  }, [all, status, error, settings.includeCommercial]);

  return <BankContext.Provider value={value}>{children}</BankContext.Provider>;
}

export function useQuestionBank(): BankState {
  const ctx = useContext(BankContext);
  if (!ctx) throw new Error('useQuestionBank must be used inside QuestionBankProvider');
  return ctx;
}
