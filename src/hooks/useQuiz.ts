import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PreparedQuestion, Question } from '../types';
import { prepareAll } from '../data/shuffle';

export interface AnswerRecord {
  pq: PreparedQuestion;
  chosen: string;
  correct: boolean;
}

/**
 * Runs one session over a fixed set of questions. Order and choices are shuffled
 * once when the session starts (and again on restart).
 */
export function useQuiz(questions: readonly Question[]) {
  const [seed, setSeed] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = useMemo(() => prepareAll(questions), [questions, seed]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);

  const current = items[index] as PreparedQuestion | undefined;
  const done = items.length > 0 && index >= items.length;

  /** Lock in an answer for the current question. Returns the record. */
  const commit = useCallback(
    (choice: string): AnswerRecord | null => {
      if (!current) return null;
      const rec = { pq: current, chosen: choice, correct: choice === current.correctText };
      setAnswers((a) => [...a, rec]);
      return rec;
    },
    [current],
  );

  const next = useCallback(() => {
    setSelected(null);
    setIndex((i) => i + 1);
  }, []);

  const restart = useCallback(() => {
    setSeed((s) => s + 1);
    setIndex(0);
    setSelected(null);
    setAnswers([]);
  }, []);

  return { items, index, current, done, selected, setSelected, answers, commit, next, restart };
}

/** Move focus to the question heading when the question changes (helps screen readers and keyboards). */
export function useFocusQuestion(key: string | undefined) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    document.getElementById('q-text')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [key]);
}

/** 1-4 or A-D picks a choice; Enter moves on. */
export function useAnswerKeys(choices: string[] | undefined, onPick: (c: string) => void, onEnter: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !choices) return;
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
      if (i >= 0 && i < choices.length) {
        e.preventDefault();
        onPick(choices[i]);
      } else if (k === 'enter' && t.tagName !== 'BUTTON') {
        e.preventDefault();
        onEnter();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choices, onPick, onEnter]);
}

/** After an answer is picked, scroll so the explanation and the Next button are both on screen. */
export function useRevealAction(selected: string | null, selector = '.action-bar') {
  useEffect(() => {
    if (selected === null) return;
    const el = document.querySelector(selector);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Wait a frame so the feedback box is laid out first.
    requestAnimationFrame(() => el.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }));
  }, [selected, selector]);
}
