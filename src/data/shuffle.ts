import type { PreparedQuestion, Question } from '../types';

/** Fisher-Yates shuffle. Returns a new array. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Pick `count` distinct questions (never repeats). */
export function sample<T>(items: readonly T[], count: number, random: () => number = Math.random): T[] {
  return shuffle(items, random).slice(0, Math.min(count, items.length));
}

export function correctText(q: Question): string {
  return q.choices[q.answerIndex];
}

/** Shuffle the choices for display; the right answer is tracked by its text. */
export function prepare(q: Question, random: () => number = Math.random): PreparedQuestion {
  return { question: q, choices: shuffle(q.choices, random), correctText: correctText(q) };
}

export function prepareAll(qs: readonly Question[], random: () => number = Math.random): PreparedQuestion[] {
  return shuffle(qs, random).map((q) => prepare(q, random));
}
