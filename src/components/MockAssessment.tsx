import { ArrowDown, ArrowRight, ArrowUp, Minus } from 'lucide-react';
import { failingDimensions, ratingDelta, ratingLabels } from '../../shared/assessment';
import { remediationFor, rubricById } from '../../shared/rubrics';
import type { Assessment, BarRating, MockSession } from '../../shared/types';
import { Link } from '../navigation';
import { Badge } from './primitives';

const tones: Record<BarRating, string> = { insufficient: 'hard', below: 'hard', approaching: 'amber', at: 'green', above: 'green' };

export function RatingBadge({ rating }: { rating: BarRating }) {
  return <Badge tone={tones[rating]}>{ratingLabels[rating]}</Badge>;
}

/** The latest earlier completed session assessed against the same rubric and level. */
export function previousAssessed(session: MockSession, mocks: MockSession[]) {
  return mocks
    .filter(m => m.id !== session.id && m.assessment?.rubric === session.assessment?.rubric && m.level === session.level && m.completedAt && session.completedAt && m.completedAt < session.completedAt)
    .sort((a, b) => b.completedAt!.localeCompare(a.completedAt!))[0];
}

function Delta({ value }: { value: number }) {
  if (value > 0) return <span className="assessment-delta up"><ArrowUp size={14} aria-hidden="true" />Improved</span>;
  if (value < 0) return <span className="assessment-delta down"><ArrowDown size={14} aria-hidden="true" />Dropped</span>;
  return <span className="assessment-delta"><Minus size={14} aria-hidden="true" />Unchanged</span>;
}

export function AssessmentReport({ assessment, track, previous }: { assessment: Assessment; track: string; previous?: Assessment }) {
  const rubric = rubricById(assessment.rubric);
  if (!rubric) return null;
  const dimension = (id: string) => rubric.dimensions.find(d => d.id === id)!;
  const failing = failingDimensions(assessment);
  return <>
    <section className="panel assessment-verdict" aria-labelledby="assessment-verdict">
      <span className="eyebrow">{assessment.level.toUpperCase()} BAR · {rubric.title.toUpperCase()}</span>
      <h2 id="assessment-verdict">{ratingLabels[assessment.verdict]}</h2>
      <p>Measured against the published <strong>{assessment.rubric}</strong> rubric for {assessment.level} answers. A signal counts only when it can be quoted from your answers; anything not said earns no credit.</p>
      <p className="fine-print">{assessment.judge === 'ai'
        ? "AI examiner judged against this rubric. The server kept only quotes it found verbatim in your answers; a rating without one earns no credit, and the verdict is computed from the ratings, not taken from the model. Not a prediction of any company's decision."
        : "Local evidence check, not AI. This compares your words with the rubric. It is not a prediction of any company's decision."} <Link to="/evaluation">How we check the examiner</Link></p>
    </section>
    {failing.length > 0 && <section className="panel assessment-failing" aria-labelledby="assessment-failing">
      <h2 id="assessment-failing">What would keep you below the bar</h2>
      <ol>{failing.map(item => {
        const d = dimension(item.id), fix = remediationFor(d, track);
        return <li key={item.id}>
          <div className="assessment-row-heading"><strong>{d.title}</strong><RatingBadge rating={item.rating} /></div>
          <p>{d.failure}</p>
          <p><span className="eyebrow">THE {assessment.level.toUpperCase()} BAR</span> {d.expectations[assessment.level]}</p>
          {item.evidence.length ? <blockquote>{item.evidence[0]}</blockquote> : <p className="fine-print">Nothing in your answers showed this signal.</p>}
          {item.rationale && <p className="assessment-rationale">{item.rationale}</p>}
          <div className="assessment-links"><Link className="text-link" to={`/learn/${fix.lesson}`}>Study the lesson <ArrowRight size={14} /></Link><Link className="text-link" to={`/quiz/${fix.quiz}`}>Check with a quiz <ArrowRight size={14} /></Link></div>
        </li>;
      })}</ol>
    </section>}
    <section className="panel assessment-dimensions" aria-labelledby="assessment-dimensions">
      <h2 id="assessment-dimensions">Evidence by dimension</h2>
      {assessment.dimensions.map(item => {
        const d = dimension(item.id), before = previous?.dimensions.find(p => p.id === item.id);
        return <article key={item.id}>
          <div className="assessment-row-heading"><strong>{d.title}</strong><span>{before && <Delta value={ratingDelta(before.rating, item.rating)} />}<RatingBadge rating={item.rating} /></span></div>
          <p className="fine-print">{d.expectations[assessment.level]}</p>
          {item.evidence.map(quote => <blockquote key={quote}>{quote}</blockquote>)}
          {item.rationale && <p className="assessment-rationale">{item.rationale}</p>}
          {assessment.judge !== 'ai' && <p className="assessment-signals">{d.signals.map(signal => <span key={signal.id} className={item.signals.includes(signal.id) ? 'seen' : ''}>{item.signals.includes(signal.id) ? '✓' : '○'} {signal.label}</span>)}</p>}
        </article>;
      })}
      {previous && <p className="fine-print">Compared with your previous {rubric.title} session at this level.</p>}
    </section>
  </>;
}
