import { ArrowRight } from 'lucide-react';
import { evaluationReport as report } from '../../shared/evaluation/report';
import type { Agreement } from '../../shared/evaluation/metrics';
import { rubricById } from '../../shared/rubrics';
import { PageHeading } from '../components/primitives';
import { Link } from '../navigation';

const percent = (value: number) => `${Math.round(value * 100)}%`;
const kappa = (value: number | null) => value === null ? 'n/a' : value.toFixed(2);

function Row({ label, value, verdict }: { label: string; value: Agreement; verdict?: number }) {
  return <tr><th scope="row">{label}</th><td>{value.n}</td><td>{percent(value.exact)}</td><td>{percent(value.adjacent)}</td><td>{kappa(value.kappa)}</td>{verdict !== undefined && <td>{percent(verdict)}</td>}</tr>;
}

export function EvaluationPage() {
  const ai = report.ai;
  const judges = [{ name: 'Local evidence check', evaluation: report.local }, ...(ai ? [{ name: `AI examiner · ${ai.model.revision}`, evaluation: ai.evaluation }] : [])];
  return <>
    <PageHeading eyebrow="TRANSPARENCY" title="How we check the examiner." description="Every rating in a report comes from a judge. This page shows how often each judge agrees with labeled answers, and where it fails." />
    <div className="local-notice evaluation-provenance"><strong>Read this first.</strong> The labeled set has {report.goldenSet.cases} answers ({report.goldenSet.version}) that the studio maintainers wrote and labeled against the published rubrics. They are not independent human labels, so these numbers are a regression baseline, not proof of accuracy. No judge here predicts any company's decision.</div>
    <section className="panel evaluation-table" aria-labelledby="evaluation-summary">
      <h2 id="evaluation-summary">Agreement with labels</h2>
      <p className="fine-print">Exact: same rating. Within one step: at most one step apart on the insufficient → below → approaching → at → above scale. Weighted kappa: chance-corrected agreement; 1 is perfect, 0 is chance. Verdict: same overall bar verdict for the answer.</p>
      <div className="table-scroll" tabIndex={0}><table><thead><tr><th scope="col">Judge</th><th scope="col">Ratings</th><th scope="col">Exact</th><th scope="col">Within one step</th><th scope="col">Weighted kappa</th><th scope="col">Verdict</th></tr></thead>
        <tbody>{judges.map(judge => <Row key={judge.name} label={judge.name} value={judge.evaluation.overall} verdict={judge.evaluation.verdict.exact} />)}</tbody></table></div>
      {ai && <p className="fine-print">AI examiner measured {ai.measuredAt} with prompt {ai.prompt} (hash {ai.promptHash.slice(0, 12)}…) through the same server-side quote verification used in reports. Any change to the prompt, the rubric or the assessor must be re-measured before release.</p>}
    </section>
    {judges.map(judge => <section className="panel evaluation-table" key={judge.name} aria-label={`${judge.name} by dimension`}>
      <h2>{judge.name} by dimension</h2>
      <div className="table-scroll" tabIndex={0}><table><thead><tr><th scope="col">Rubric dimension</th><th scope="col">Ratings</th><th scope="col">Exact</th><th scope="col">Within one step</th><th scope="col">Weighted kappa</th></tr></thead>
        <tbody>{judge.evaluation.dimensions.map(d => <Row key={`${d.rubric}/${d.id}`} label={`${rubricById(d.rubric)?.title ?? d.rubric} · ${rubricById(d.rubric)?.dimensions.find(x => x.id === d.id)?.title ?? d.id}`} value={d} />)}</tbody></table></div>
    </section>)}
    <section className="panel evaluation-limits" aria-labelledby="evaluation-limits">
      <h2 id="evaluation-limits">Known limits</h2>
      <ul>
        <li>The labels come from the same people who wrote the rubrics, so agreement is partly circular. Independent labels from consented peer reviews will replace them as they accumulate.</li>
        <li>The local evidence check matches observable signals. It can be fooled by an answer that lists keywords without reasoning, and it misses strong answers written in plain words.</li>
        <li>The AI examiner rates some dimensions more strictly than the labels, and only quotes that appear verbatim in your answer count. A dimension without one earns no credit.</li>
        <li>Each labeled answer is a single turn. Real interviews accumulate evidence across turns, which reports reflect but this set does not.</li>
        <li>No outcome data links these ratings to real interview results yet. Post-interview reports will make that measurable in aggregate.</li>
      </ul>
      <Link className="text-link" to="/premium/mock">Try a mock interview <ArrowRight size={15} /></Link>
    </section>
  </>;
}
