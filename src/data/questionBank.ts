import type { ChapterInfo, Question, QuestionBank } from '../types';

export const ROAD_SIGNS = 'Road signs';
export const TEST_LENGTH = 25;
export const PASS_SCORE = 20;
export const QUICK_LENGTH = 10;

const BANK_URL = `${import.meta.env.BASE_URL}data/question-bank.json`;

export function validateBank(data: unknown): QuestionBank {
  const bank = data as QuestionBank;
  if (!bank || !Array.isArray(bank.questions)) throw new Error('Question bank is missing its questions.');
  for (const q of bank.questions) {
    if (!q.id || q.choices?.length !== 4 || q.answerIndex < 0 || q.answerIndex > 3) {
      throw new Error(`Question ${q?.id ?? '(no id)'} is malformed.`);
    }
  }
  return bank;
}

export async function loadQuestionBank(): Promise<QuestionBank> {
  const res = await fetch(BANK_URL);
  if (!res.ok) throw new Error(`Could not load questions (${res.status}).`);
  return validateBank(await res.json());
}

/** Questions in play: commercial chapter (onClassFTest: false) hidden unless included. */
export function activePool(all: readonly Question[], includeCommercial: boolean): Question[] {
  return includeCommercial ? all.slice() : all.filter((q) => q.onClassFTest);
}

export function chaptersOf(qs: readonly Question[]): ChapterInfo[] {
  const map = new Map<number, ChapterInfo>();
  for (const q of qs) {
    let c = map.get(q.chapter);
    if (!c) {
      c = { chapter: q.chapter, title: q.chapterTitle, categories: [], count: 0 };
      map.set(q.chapter, c);
    }
    c.count++;
    if (!c.categories.includes(q.category)) c.categories.push(q.category);
  }
  return [...map.values()].sort((a, b) => a.chapter - b.chapter);
}
