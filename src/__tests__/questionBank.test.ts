import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { activePool, chaptersOf, PASS_SCORE, ROAD_SIGNS, TEST_LENGTH, validateBank } from '../data/questionBank';
import { buildPracticeTest } from '../data/selection';
import { prepare } from '../data/shuffle';
import { QUESTION_SIGNS, SIGN_LABELS } from '../data/signs';
import { dayStreak, emptyProgress, isMastered, isWeak, readiness, recordAnswer, weakSpots } from '../lib/progress';

const bank = validateBank(JSON.parse(readFileSync(resolve(__dirname, '../../public/data/question-bank.json'), 'utf8')));
const all = bank.questions;

describe('question bank', () => {
  it('loads all 417 questions', () => {
    expect(all).toHaveLength(417);
    expect(bank.count).toBe(417);
  });

  it('has unique ids and 4 distinct choices per question', () => {
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    for (const q of all) expect(new Set(q.choices).size).toBe(4);
  });

  it('hides the commercial chapter unless included', () => {
    const classF = activePool(all, false);
    expect(classF).toHaveLength(407);
    expect(classF.some((q) => q.chapter === 15)).toBe(false);
    expect(activePool(all, true)).toHaveLength(417);
    expect(chaptersOf(classF)).toHaveLength(15);
  });

  it('has 64 road-sign questions', () => {
    expect(all.filter((q) => q.category === ROAD_SIGNS)).toHaveLength(64);
  });

  it('only draws signs for road-sign questions that exist', () => {
    const ids = new Set(all.filter((q) => q.category === ROAD_SIGNS).map((q) => q.id));
    for (const id of Object.keys(QUESTION_SIGNS)) expect(ids.has(id), id).toBe(true);
  });

  it('draws one sign per distinct sign and uses every one', () => {
    const used = new Set(Object.values(QUESTION_SIGNS).map((s) => s.sign));
    expect([...used].sort()).toEqual(Object.keys(SIGN_LABELS).sort());
  });
});

describe('practice test', () => {
  it(`has ${TEST_LENGTH} questions and never repeats one (1,000 runs)`, () => {
    const pool = activePool(all, false);
    for (let i = 0; i < 1000; i++) {
      const t = buildPracticeTest(pool);
      expect(t).toHaveLength(TEST_LENGTH);
      expect(new Set(t.map((q) => q.id)).size).toBe(TEST_LENGTH);
      expect(t.every((q) => q.onClassFTest)).toBe(true);
    }
  });

  it('leaves out commercial questions even when that chapter is turned on', () => {
    const pool = activePool(all, true);
    for (let i = 0; i < 200; i++) expect(buildPracticeTest(pool).every((q) => q.onClassFTest)).toBe(true);
  });

  it('pass mark is 20 of 25', () => expect(PASS_SCORE).toBe(20));
});

describe('choice shuffling', () => {
  it('tracks the right answer by text, wherever it lands', () => {
    for (const q of all) {
      const pq = prepare(q);
      expect(pq.choices.slice().sort()).toEqual(q.choices.slice().sort());
      expect(pq.correctText).toBe(q.choices[q.answerIndex]);
    }
  });

  it('moves the right answer around', () => {
    const q = all[0];
    const positions = new Set(Array.from({ length: 200 }, () => prepare(q).choices.indexOf(q.choices[q.answerIndex])));
    expect(positions.size).toBe(4);
  });
});

describe('progress', () => {
  it('masters after 2 right in a row, and a miss makes it weak until re-learned', () => {
    let p = emptyProgress();
    p = recordAnswer(p, 'a', true);
    expect(isMastered(p.stats.a)).toBe(false);
    p = recordAnswer(p, 'a', true);
    expect(isMastered(p.stats.a)).toBe(true);
    p = recordAnswer(p, 'a', false);
    expect(isWeak(p.stats.a)).toBe(true);
    p = recordAnswer(p, 'a', true);
    expect(isWeak(p.stats.a)).toBe(true);
    p = recordAnswer(p, 'a', true);
    expect(isWeak(p.stats.a)).toBe(false);
  });

  it('orders weak spots by most missed', () => {
    let p = emptyProgress();
    const [q1, q2] = all;
    p = recordAnswer(p, q1.id, false);
    p = recordAnswer(p, q2.id, false);
    p = recordAnswer(p, q2.id, false);
    expect(weakSpots(all, p).map((q) => q.id)).toEqual([q2.id, q1.id]);
  });

  it('counts a day streak ending today or yesterday', () => {
    const now = new Date(2026, 11, 9, 12);
    expect(dayStreak(['2026-12-07', '2026-12-08', '2026-12-09'], now)).toBe(3);
    expect(dayStreak(['2026-12-07', '2026-12-08'], now)).toBe(2);
    expect(dayStreak(['2026-12-06'], now)).toBe(0);
  });

  it('rates readiness from the last 5 tests', () => {
    const t = (score: number) => ({ date: 0, score, total: 25, seconds: 0 });
    expect(readiness([]).level).toBe('none');
    expect(readiness([t(15), t(16)]).level).toBe('not-yet');
    expect(readiness([t(19), t(20), t(21)]).level).toBe('close');
    expect(readiness([t(10), t(23), t(23), t(24), t(22), t(23)]).level).toBe('ready');
  });
});
