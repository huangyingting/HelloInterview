import { ArrowRight } from 'lucide-react';
import type { PeerMocksView, PeerReviewsView } from '../../shared/network';
import { problems } from '../../shared/public-catalog';
import { useContent } from '../content';
import { Link } from '../navigation';
import { useStudio } from '../store';

const title = (id: string) => problems.find(problem => problem.id === id)?.title ?? id;
const recentDays = 14;

/** Without email, peer practice needs an in-app signal: sessions that are live or soon, reviews that arrived, work waiting. */
export function PeerInbox() {
  const { data } = useStudio();
  const enabled = !!data.user && !!data.capabilities.peerPractice;
  const mocks = useContent<PeerMocksView>(enabled ? '/api/peer-mocks' : null);
  const reviews = useContent<PeerReviewsView>(enabled ? '/api/peer-reviews' : null);
  if (!enabled || !mocks.value || !reviews.value) return null;
  const soon = mocks.value.mine.filter(item => item.status === 'live' || item.status === 'booked' && Date.parse(item.startsAt) - Date.now() < 24 * 3_600_000);
  const received = reviews.value.requests.filter(item => item.status === 'reviewed' && item.reviewedAt && Date.now() - Date.parse(item.reviewedAt) < recentDays * 86_400_000);
  const items = [
    ...soon.map(item => ({ key: item.id, text: `${item.status === 'live' ? 'Room open now' : 'Starts ' + new Date(item.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}: ${title(item.problemId)} (${item.role === 'interviewer' ? 'you interview' : 'you are the candidate'})`, to: `/peer-mocks/${item.id}` })),
    ...reviews.value.assignments.map(item => ({ key: item.id, text: `Finish your review of ${title(item.problemId)}`, to: '/peer-reviews' })),
    ...received.map(item => ({ key: item.id, text: `A peer reviewed your ${title(item.problemId)} interview`, to: `/premium/mock/${item.mockId}` })),
  ];
  const waiting = mocks.value.slots.length + reviews.value.queue.length;
  if (!items.length && !waiting) return null;
  return <section className="panel peer-inbox" aria-labelledby="peer-inbox">
    <span className="eyebrow">PRACTICE WITH PEOPLE</span>
    <h3 id="peer-inbox">Waiting for you</h3>
    {items.length > 0 && <ul>{items.map(item => <li key={item.key}><Link to={item.to}>{item.text} <ArrowRight size={14} /></Link></li>)}</ul>}
    {waiting > 0 && <p className="fine-print">{mocks.value.slots.length ? `${mocks.value.slots.length} candidate${mocks.value.slots.length === 1 ? '' : 's'} need an interviewer` : ''}{mocks.value.slots.length && reviews.value.queue.length ? ' · ' : ''}{reviews.value.queue.length ? `${reviews.value.queue.length} interview${reviews.value.queue.length === 1 ? '' : 's'} need a reviewer` : ''}. <Link to={mocks.value.slots.length ? '/peer-mocks' : '/peer-reviews'}>Help a peer</Link></p>}
  </section>;
}
