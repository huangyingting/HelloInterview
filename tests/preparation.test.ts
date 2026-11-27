import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyState } from '../shared/domain';
import { nextInterviewStep, nextPreparationStep, soonestTarget } from '../shared/preparation';
import { courses, problems, tracks } from '../shared/public-catalog';
import { communityParticipationEnabled } from '../server/next/capabilities';

test('a fresh workspace suggests real material without fabricating user activity', () => {
  const state = emptyState();
  assert.equal(nextPreparationStep(state).to, '/learn/system-design/introduction');
  assert.equal(state.activity.length, 0);
  assert.equal(state.attempts.length, 0);
  assert.deepEqual(state, emptyState());
});

test('saved drafts take priority, then enrolled courses, then the next unfinished lesson', () => {
  const state = emptyState();
  const course = courses[0];
  state.enrollments.push(course.id);
  assert.equal(nextPreparationStep(state).to, course.units[0].steps[0].to);
  state.attempts.push({ id: 'saved-draft', problemId: problems[0].id, answer: '', code: '', nodes: [], edges: [],
    elapsed: 0, level: 'Senior', updatedAt: '2026-01-01T12:00:00Z', completed: false });
  assert.equal(nextPreparationStep(state).to, `/practice/${problems[0].track}/${problems[0].id}?attempt=saved-draft`);
  state.attempts[0].completed = true;
  state.enrollments = [];
  const coding = tracks.find(track => track.id === 'code')!;
  state.read.push(`code/${coding.lessons[0].id}`);
  assert.equal(nextPreparationStep(state).to, `/learn/code/${coding.lessons[1].id}`);
});

test('community publishing is an explicit deployment capability and invalid flags fail closed', () => {
  assert.equal(communityParticipationEnabled({}), false);
  assert.equal(communityParticipationEnabled({ COMMUNITY_WRITES_ENABLED: 'false' }), false);
  assert.equal(communityParticipationEnabled({ COMMUNITY_WRITES_ENABLED: 'true' }), true);
  assert.throws(() => communityParticipationEnabled({ COMMUNITY_WRITES_ENABLED: 'yes' }), /COMMUNITY_WRITES_ENABLED/);
});

test('finishing a track recommends another unfinished track rather than abandoning unread lessons', () => {
  const state = emptyState();
  for (const track of tracks) {
    const next = nextPreparationStep(state);
    assert.equal(next.to, `/learn/${track.id}/${track.lessons[0].id}`);
    assert.equal(next.kind, 'lesson');
    if (state.read.length) assert.equal(next.label, 'EXPLORE ANOTHER TRACK');
    state.read.push(...track.lessons.map(lesson => `${track.id}/${lesson.id}`));
  }
  assert.equal(nextPreparationStep(state).to, '/practice');
});

test('the original behavioral course retains its six saved steps without retroactively adding new quizzes', () => {
  const course = courses.find(item => item.id === 'behavioral')!;
  assert.deepEqual(course.units.flatMap(unit => unit.steps).map(step => [step.type, step.resource]), [
    ['lesson', 'behavioral/introduction'], ['video', 'behavioral'],
    ['lesson', 'behavioral/conflict'], ['practice', 'conflict-story'],
    ['lesson', 'behavioral/failure'], ['practice', 'setback-story'],
  ]);
});

test('the interview-first step resumes an open mock, then follows the soonest target, and steps aside without one', () => {
  const now = new Date('2026-11-27T12:00:00Z');
  const state = emptyState();
  assert.equal(nextInterviewStep(state, now), null);
  state.targets = [
    { id: 'later', company: 'Google', level: 'Staff', role: 'Engineer', date: '2026-12-20' },
    { id: 'undated', company: 'Stripe', level: 'Senior', role: 'Engineer', date: '' },
    { id: 'past', company: 'Apple', level: 'Senior', role: 'Engineer', date: '2026-10-01' },
    { id: 'soon', company: 'Meta', level: 'Senior', role: 'Engineer', date: '2026-12-01' },
  ];
  assert.equal(soonestTarget(state, now)?.id, 'soon');
  const step = nextInterviewStep(state, now)!;
  assert.match(step.label, /^FOR YOUR META SENIOR INTERVIEW · 4 DAYS LEFT$/);
  assert.match(step.to, /mode=exam/);
  state.mocks = [{ id: 'open', problemId: 'short-links', company: 'Meta', level: 'Senior', length: 3, question: 'q', focus: -1, draft: '', revision: 1, turns: [], createdAt: '2026-11-27T11:00:00.000Z',
    exam: { turnLimitSeconds: 600, turnStartedAt: '2026-11-27T11:00:00.000Z', draft: { pastes: 0, focusLosses: 0 } } }];
  const resume = nextInterviewStep(state, now)!;
  assert.equal(resume.to, '/premium/mock/open');
  assert.equal(resume.label, 'YOUR EXAM IS STILL RUNNING');
});
