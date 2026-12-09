import type { Question } from '../types';
import { sample } from './shuffle';
import { ROAD_SIGNS, TEST_LENGTH } from './questionBank';

/** A practice test: TEST_LENGTH distinct random questions. Never repeats a question. */
export function buildPracticeTest(pool: readonly Question[], random: () => number = Math.random): Question[] {
  return sample(pool, TEST_LENGTH, random);
}

export function roadSignQuestions(pool: readonly Question[]): Question[] {
  return pool.filter((q) => q.category === ROAD_SIGNS);
}

export function chapterQuestions(pool: readonly Question[], chapter?: number, category?: string): Question[] {
  return pool.filter((q) => (!chapter || q.chapter === chapter) && (!category || q.category === category));
}
