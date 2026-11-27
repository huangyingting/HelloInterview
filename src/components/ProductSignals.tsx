import { ContentStatus, useContent } from '../content';

interface Signals {
  generatedAt: string;
  activation: { eligible: number; activated: number; share: number | null };
  honestSignal: { assessed: number; withFailingDimension: number; share: number | null };
  habit: { starters: number; habitual: number; share: number | null };
  improvement: { measured: number; medianSteps: number | null };
}
const percent = (value: number | null) => value === null ? 'n/a' : `${Math.round(value * 100)}%`;

/** Aggregate product signals from the strategy; counts only, never individual records. */
export function ProductSignals() {
  const resource = useContent<Signals>('/api/staff/product-metrics');
  if (!resource.value) return <ContentStatus {...resource} />;
  const s = resource.value;
  return <section className="panel product-signals" aria-labelledby="product-signals">
    <h2 id="product-signals">Product signals</h2>
    <div className="workspace-metrics">
      <div><span>ACTIVATION</span><strong>{percent(s.activation.share)}</strong><small>{s.activation.activated} of {s.activation.eligible} accounts finished an exam-conditions mock within 7 days</small></div>
      <div><span>HONEST SIGNAL</span><strong>{percent(s.honestSignal.share)}</strong><small>{s.honestSignal.withFailingDimension} of {s.honestSignal.assessed} reports name a below-bar or missing dimension</small></div>
      <div><span>HABIT</span><strong>{percent(s.habit.share)}</strong><small>{s.habit.habitual} of {s.habit.starters} candidates completed 3 mocks within 14 days</small></div>
      <div><span>IMPROVEMENT</span><strong>{s.improvement.medianSteps === null ? 'n/a' : `${s.improvement.medianSteps > 0 ? '+' : ''}${s.improvement.medianSteps}`}</strong><small>median rating steps on the weakest dimension, mock 1 to 3 ({s.improvement.measured} candidates)</small></div>
    </div>
    <p className="fine-print">Computed {new Date(s.generatedAt).toLocaleString()} from saved mock interviews. Definitions follow docs/PRODUCT-STRATEGY.md.</p>
  </section>;
}
