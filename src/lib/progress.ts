import type { ChapterInfo, Question } from '../types';
import { PASS_SCORE, TEST_LENGTH } from '../data/questionBank';

export interface QuestionStat {
  seen: number;
  correct: number;
  wrong: number;
  /** Correct answers in a row, most recent first. Reset by a miss. */
  streak: number;
  lastSeen: number;
}

export interface TestRecord {
  date: number;
  score: number;
  total: number;
  seconds: number;
}

export interface Progress {
  version: 1;
  stats: Record<string, QuestionStat>;
  /** Local dates (YYYY-MM-DD) with at least one answer. */
  days: string[];
  tests: TestRecord[];
}

export const MASTERY_STREAK = 2;

export const emptyProgress = (): Progress => ({ version: 1, stats: {}, days: [], tests: [] });

export function dayKey(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function recordAnswer(p: Progress, id: string, correct: boolean, now: Date = new Date()): Progress {
  const prev = p.stats[id] ?? { seen: 0, correct: 0, wrong: 0, streak: 0, lastSeen: 0 };
  const next: QuestionStat = {
    seen: prev.seen + 1,
    correct: prev.correct + (correct ? 1 : 0),
    wrong: prev.wrong + (correct ? 0 : 1),
    streak: correct ? prev.streak + 1 : 0,
    lastSeen: now.getTime(),
  };
  const today = dayKey(now);
  return {
    ...p,
    stats: { ...p.stats, [id]: next },
    days: p.days.includes(today) ? p.days : [...p.days, today],
  };
}

export function recordTest(p: Progress, t: TestRecord): Progress {
  return { ...p, tests: [...p.tests, t].slice(-50) };
}

export const isMastered = (s?: QuestionStat) => !!s && s.streak >= MASTERY_STREAK;

/** Missed at least once and not answered right twice in a row since. */
export const isWeak = (s?: QuestionStat) => !!s && s.wrong > 0 && s.streak < MASTERY_STREAK;

/**
 * Weak spots: questions missed and not yet re-learned (2 right in a row), most-missed first.
 * If that list is short, top it up with the most-missed questions overall.
 */
export function weakSpots(pool: readonly Question[], p: Progress, minCount = 10): Question[] {
  const missRate = (q: Question) => {
    const s = p.stats[q.id];
    return s ? s.wrong / s.seen : 0;
  };
  const byMisses = (a: Question, b: Question) =>
    (p.stats[b.id]?.wrong ?? 0) - (p.stats[a.id]?.wrong ?? 0) || missRate(b) - missRate(a);
  const weak = pool.filter((q) => isWeak(p.stats[q.id])).sort(byMisses);
  if (weak.length >= minCount) return weak;
  const extra = pool
    .filter((q) => !isWeak(p.stats[q.id]) && (p.stats[q.id]?.wrong ?? 0) >= 2)
    .sort(byMisses)
    .slice(0, minCount - weak.length);
  return [...weak, ...extra];
}

export interface Summary {
  answered: number;
  correct: number;
  percent: number | null;
  seen: number;
  total: number;
  mastered: number;
  weak: number;
  streakDays: number;
}

export function summarize(pool: readonly Question[], p: Progress, now: Date = new Date()): Summary {
  let answered = 0, correct = 0, seen = 0, mastered = 0, weak = 0;
  for (const q of pool) {
    const s = p.stats[q.id];
    if (!s) continue;
    seen++;
    answered += s.seen;
    correct += s.correct;
    if (isMastered(s)) mastered++;
    if (isWeak(s)) weak++;
  }
  return {
    answered,
    correct,
    percent: answered ? Math.round((correct / answered) * 100) : null,
    seen,
    total: pool.length,
    mastered,
    weak,
    streakDays: dayStreak(p.days, now),
  };
}

/** Consecutive days studied, ending today (or yesterday, so the streak isn't lost before you study today). */
export function dayStreak(days: readonly string[], now: Date = new Date()): number {
  const set = new Set(days);
  const d = new Date(now);
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export type ReadinessLevel = 'none' | 'not-yet' | 'close' | 'ready';

export interface Readiness {
  level: ReadinessLevel;
  /** 0..1, average score of the last 5 tests. */
  value: number;
  recent: TestRecord[];
  passes: number;
}

export function readiness(tests: readonly TestRecord[]): Readiness {
  const recent = tests.slice(-5);
  if (!recent.length) return { level: 'none', value: 0, recent, passes: 0 };
  const value = recent.reduce((a, t) => a + t.score / t.total, 0) / recent.length;
  const passes = recent.filter((t) => passed(t)).length;
  const passRatio = PASS_SCORE / TEST_LENGTH;
  let level: ReadinessLevel = 'not-yet';
  if (recent.length >= 3 && passes === recent.length && value >= passRatio + 0.08) level = 'ready';
  else if (value >= passRatio - 0.04) level = 'close';
  return { level, value, recent, passes };
}

export const passed = (t: Pick<TestRecord, 'score' | 'total'>) =>
  t.score >= Math.ceil((PASS_SCORE / TEST_LENGTH) * t.total);

export function chapterCounts(ch: ChapterInfo, pool: readonly Question[], p: Progress) {
  let seen = 0, mastered = 0;
  for (const q of pool) {
    if (q.chapter !== ch.chapter) continue;
    const s = p.stats[q.id];
    if (s) seen++;
    if (isMastered(s)) mastered++;
  }
  return { seen, mastered, total: ch.count };
}
