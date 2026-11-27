import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assessEvidence } from '../shared/assessment';
import { problems } from '../shared/catalog';
import { goldenCases } from '../shared/evaluation/golden-set';
import { agreement, evaluateJudge } from '../shared/evaluation/metrics';
import { evaluationReport } from '../shared/evaluation/report';
import { rubricFor } from '../shared/rubrics';
import { managedAiPrompts } from '../server/ai/config';
import { digest } from '../server/jobs/schema';

test('agreement metrics follow their definitions', () => {
  assert.deepEqual(agreement([]), { n: 0, exact: 0, adjacent: 0, kappa: null });
  assert.deepEqual(agreement([['at', 'at'], ['below', 'below'], ['above', 'above']]), { n: 3, exact: 1, adjacent: 1, kappa: 1 });
  assert.deepEqual(agreement([['at', 'at'], ['at', 'at']]), { n: 2, exact: 1, adjacent: 1, kappa: null });
  const off = agreement([['insufficient', 'above'], ['above', 'insufficient'], ['at', 'approaching'], ['below', 'below']]);
  assert.equal(off.exact, 0.25);
  assert.equal(off.adjacent, 0.5);
  assert.ok(off.kappa! < 0);
});

test('every golden case labels exactly its rubric dimensions on a real exercise', () => {
  assert.equal(new Set(goldenCases.map(item => item.id)).size, goldenCases.length);
  for (const item of goldenCases) {
    const problem = problems.find(candidate => candidate.id === item.problemId);
    assert.ok(problem, item.id);
    assert.deepEqual(Object.keys(item.labels).sort(), rubricFor(problem.track).dimensions.map(d => d.id).sort(), item.id);
  }
});

test('the published local judge evaluation is current; rubric or assessor changes require regenerating it', () => {
  const local = evaluateJudge(goldenCases, Object.fromEntries(goldenCases.map(item => [item.id, assessEvidence(problems.find(p => p.id === item.problemId)!, item.level, item.answer)])));
  assert.deepEqual(local, evaluationReport.local, 'Run npm run eval:judges and review the agreement change.');
  assert.equal(evaluationReport.goldenSet.cases, goldenCases.length);
});

test('the published AI examiner evaluation measured the current examiner prompt; prompt changes require re-measurement', () => {
  assert.ok(evaluationReport.ai, 'Measure the managed AI examiner with npm run eval:judges -- --ai.');
  assert.equal(evaluationReport.ai.prompt, managedAiPrompts.examiner.version);
  assert.equal(evaluationReport.ai.promptHash, digest(managedAiPrompts.examiner.text), 'The examiner prompt changed after its evaluation; re-measure it.');
  assert.equal(evaluationReport.ai.evaluation.cases, goldenCases.length);
});
