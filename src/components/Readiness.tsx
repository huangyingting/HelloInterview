import { ArrowRight } from 'lucide-react';
import { ratingLabels } from '../../shared/assessment';
import { minimumSessions, readinessLabels, targetReadiness, type ReadinessStatus } from '../../shared/readiness';
import type { MockSession, Target } from '../../shared/types';
import { Link } from '../navigation';
import { Badge } from './primitives';

const tones: Record<ReadinessStatus, string> = { 'no-evidence': '', gathering: '', 'not-yet': 'hard', inconsistent: 'amber', reliable: 'green' };

export function TargetReadiness({ target, mocks }: { target: Target; mocks: MockSession[] }) {
  const { readiness, daysLeft, next } = targetReadiness(target, mocks);
  return <section className="readiness" aria-label={`${target.company} readiness`}>
    <div className="readiness-heading"><span className="eyebrow">READINESS · {target.level.toUpperCase()} BAR</span>{daysLeft !== null && <span className="fine-print">{daysLeft < 0 ? 'Interview date has passed' : daysLeft === 0 ? 'Interview today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`}</span>}</div>
    <ul>{readiness.map(item => <li key={item.rubric.id}>
      <div><strong>{item.rubric.title}</strong><span className="fine-print">{item.sessions ? `${item.atBar} of ${item.sessions} recent sessions at the bar` : `0 of ${minimumSessions} sessions needed`}</span></div>
      <Badge tone={tones[item.status]}>{readinessLabels[item.status]}</Badge>
      {item.dimensions.length > 0 && <p className="readiness-ranges">{item.dimensions.map(d => <span key={d.id} title={`Latest: ${ratingLabels[d.latest]}`}>{d.title}: {d.low === d.high ? ratingLabels[d.low] : `${ratingLabels[d.low]} to ${ratingLabels[d.high]}`}</span>)}</p>}
    </li>)}</ul>
    <div className="readiness-next"><div><span className="eyebrow">NEXT BEST ACTION</span><h3>{next.title}</h3><p>{next.description}</p></div><Link className="button secondary small" to={next.to}>{next.action} <ArrowRight size={15} /></Link></div>
    <p className="fine-print">From your most recent {target.level} mock assessments: local evidence checks against the published rubrics, not a prediction of any company's decision.</p>
  </section>;
}
