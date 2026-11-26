import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysUntil, disciplineReadiness, minimumSessions, targetReadiness } from '../shared/readiness';
import { rubricById, rubricFor } from '../shared/rubrics';
import type { Assessment, BarRating, MockSession, Target } from '../shared/types';

const target: Target = { id: 't', company: 'meta', level: 'Senior', role: 'Engineer', date: '2026-12-10' };
const now = new Date('2026-11-26T15:00:00Z');
function mock(index: number, problemId: string, rubric: string, verdict: Assessment['verdict'], ratings: BarRating[], level: Target['level'] = 'Senior'): MockSession {
  const dimensions = rubricById(rubric)!.dimensions;
  return { id: `m${index}`, problemId, company: 'Meta', level, length: 3, question: 'q', focus: 0, draft: '', revision: 3, turns: [],
    createdAt: `2026-11-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`, completedAt: `2026-11-${String(index + 1).padStart(2, '0')}T11:00:00.000Z`,
    assessment: { rubric, level, verdict, dimensions: dimensions.map((d, i) => ({ id: d.id, rating: ratings[i] ?? 'at', signals: [], evidence: [] })) } };
}

test('readiness is never claimed from fewer than three assessed sessions at the target level', () => {
  const sessions = [mock(1, 'short-links', 'design-v1', 'above', ['above', 'above', 'above', 'above']), mock(2, 'short-links', 'design-v1', 'at', [])];
  const design = disciplineReadiness(rubricFor('system-design'), 'Senior', sessions);
  assert.equal(design.status, 'gathering');
  assert.equal(design.sessions, 2);
  assert.equal(disciplineReadiness(rubricFor('system-design'), 'Staff', sessions).status, 'no-evidence');
  const result = targetReadiness(target, sessions, now);
  assert.deepEqual(result.readiness.map(r => r.rubric.id), ['design-v1', 'behavioral-v1', 'coding-v1']);
  assert.equal(result.daysLeft, 14);
  assert.match(result.next.title, /System and AI design/);
  assert.match(result.next.description, new RegExp(`2 of ${minimumSessions}`));
  assert.match(result.next.to, /mode=exam/);
  assert.match(result.next.to, /level=Senior/);
});

test('consistency across recent sessions decides the status, and the weakest latest dimension decides the action', () => {
  const design = [
    mock(1, 'short-links', 'design-v1', 'at', ['at', 'at', 'at', 'at']),
    mock(2, 'short-links', 'design-v1', 'below', ['at', 'at', 'insufficient', 'at']),
    mock(3, 'short-links', 'design-v1', 'at', ['at', 'above', 'below', 'at']),
  ];
  const range = disciplineReadiness(rubricFor('system-design'), 'Senior', design);
  assert.equal(range.status, 'inconsistent');
  assert.equal(range.atBar, 2);
  assert.deepEqual(range.dimensions.find(d => d.id === 'depth'), { id: 'depth', title: 'Technical depth and trade-offs', latest: 'below', low: 'insufficient', high: 'at' });
  assert.equal(disciplineReadiness(rubricFor('system-design'), 'Senior', design.map(m => ({ ...m, assessment: { ...m.assessment!, verdict: 'at' } }))).status, 'reliable');
  assert.equal(disciplineReadiness(rubricFor('system-design'), 'Senior', design.map(m => ({ ...m, assessment: { ...m.assessment!, verdict: 'below' } }))).status, 'not-yet');

  const behavioral = [4, 5, 6].map(i => mock(i, 'conflict-story', 'behavioral-v1', 'at', []));
  const coding = [7, 8, 9].map(i => mock(i, 'alg-pair-load', 'coding-v1', 'at', []));
  const all = [...design, ...behavioral, ...coding];
  const later = targetReadiness(target, all, now);
  assert.equal(later.next.title, 'Strengthen technical depth and trade-offs');
  assert.equal(later.next.to, '/learn/system-design/tradeoffs');
  const close = targetReadiness({ ...target, date: '2026-11-27' }, all, now);
  assert.equal(close.daysLeft, 1);
  assert.match(close.next.description, /tomorrow: too close for new material/);
  assert.match(close.next.to, /^\/premium\/mock\?/);
  const strong = targetReadiness(target, all.map(m => ({ ...m, assessment: { ...m.assessment!, verdict: 'at', dimensions: m.assessment!.dimensions.map(d => ({ ...d, rating: 'at' as const })) } })), now);
  assert.equal(strong.next.title, 'Keep it warm');
});

test('unknown companies fall back to disciplines with evidence, and dates are UTC calendar days', () => {
  const custom = targetReadiness({ ...target, company: 'Personal Target', date: '' }, [mock(1, 'conflict-story', 'behavioral-v1', 'at', [])], now);
  assert.deepEqual(custom.readiness.map(r => r.rubric.id), ['behavioral-v1']);
  assert.equal(custom.daysLeft, null);
  assert.deepEqual(targetReadiness({ ...target, company: 'Personal Target' }, [], now).readiness.map(r => r.rubric.id), ['design-v1', 'coding-v1', 'behavioral-v1']);
  assert.equal(daysUntil('2026-11-26', now), 0);
  assert.equal(daysUntil('2026-11-25', now), -1);
  assert.equal(daysUntil('next week', now), null);
});
