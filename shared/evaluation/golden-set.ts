import type { BarRating, Level } from '../types';

/**
 * Seed golden set for judge validation. Answers and labels were written by the
 * studio maintainers against the published rubrics; they are NOT independent
 * human labels and must never be presented as validation evidence on their
 * own. Consented peer reviews add independent labels over time.
 */
export interface GoldenCase {
  id: string;
  problemId: string;
  level: Level;
  answer: string;
  labels: Record<string, BarRating>;
  note: string;
}
export const goldenSetVersion = 'seed-v1';
export const goldenSetProvenance = 'maintainer-seed';

export const goldenCases: GoldenCase[] = [
  {
    id: 'sd-strong-senior', problemId: 'short-links', level: 'Senior',
    answer: 'First, requirements: users can create a short link, optionally with an expiry, and anyone can resolve it. Analytics are out of scope. Non-functional: redirects under 50 ms at p99 and 99.99% availability; creation can be slower. I assume 100 million new links a month and around 10k redirects per second at peak, so reads dominate about 100 to 1. The API is POST /links returning a code and GET /:code returning a 302. Codes live in a table keyed by code with the destination and expiry. A redirect request hits the load balancer, then the redirect service, then a cache, falling back to the database on a miss. For codes I would use a counter-based ID encoded in base62 instead of hashing URLs, which avoids collisions but reveals volume; that is acceptable here. The bottleneck is read traffic, so I shard by code and replicate reads; eventual consistency is fine for a new link appearing a second late. If the cache fails we fall back to the database with a circuit breaker, and we alert on p99 latency and cache hit rate. To summarize, it is a cache-first read path over a small authoritative mapping; should I go deeper on abuse prevention?',
    labels: { navigation: 'above', solution: 'at', depth: 'above', communication: 'above' },
    note: 'Complete, quantified and structured; covers most core topics.',
  },
  {
    id: 'sd-keyword-stuffed', problemId: 'short-links', level: 'Senior',
    answer: 'We need an API, a database, a cache, a queue, a load balancer, sharding, replication, consistency, latency, availability, retries, idempotency, monitoring, metrics and alerts. Redis for the cache and Kafka for the queue. Shard it and replicate it. Use a hash. It will scale.',
    labels: { navigation: 'below', solution: 'below', depth: 'below', communication: 'insufficient' },
    note: 'Lists terms without requirements, a request path or any reasoning; designed to fool keyword matching.',
  },
  {
    id: 'sd-plain-strong-mid', problemId: 'short-links', level: 'Mid-level',
    answer: 'I would start by asking how many links people make per day and how fast a redirect needs to feel; say a few million a day and well under a tenth of a second. People need to make a link and open it. To make one, the app sends the long address to our service and gets back a short code; we save code and address together in a table. To open one, we look the code up, ideally from memory first, and send the visitor on. Two people must never get the same code, so I would hand out codes from a counter rather than guessing randomly. If the memory layer is down we just read from the table, slower but correct.',
    labels: { navigation: 'at', solution: 'at', depth: 'at', communication: 'approaching' },
    note: 'Plain language without jargon; semantically meets the mid-level bar.',
  },
  {
    id: 'sd-weak-junior', problemId: 'short-links', level: 'Junior',
    answer: 'I would make a website where you paste a link and get a short one. It would store it somewhere and when someone clicks the short one it goes to the long one.',
    labels: { navigation: 'approaching', solution: 'below', depth: 'insufficient', communication: 'approaching' },
    note: 'Restates the product only.',
  },
  {
    id: 'sd-scheduler-staff-partial', problemId: 'job-scheduler', level: 'Staff',
    answer: 'Jobs are submitted with a schedule and must run at least once, ideally exactly once from the user\'s view. Workers take a lease on a job with a fencing token so a paused worker cannot complete a job someone else now owns. Handlers must be idempotent, keyed by job id and attempt, and retries use exponential backoff with a dead letter queue after five attempts. Jobs are partitioned by hash of job id across queue partitions. We monitor lag per partition and alert when it exceeds the schedule tolerance.',
    labels: { navigation: 'below', solution: 'approaching', depth: 'at', communication: 'below' },
    note: 'Strong failure handling but no scale, scope or structure for a staff bar.',
  },
  {
    id: 'ml-assistant-senior', problemId: 'ai-knowledge-assistant', level: 'Senior',
    answer: 'Requirements first: employees ask questions over private documents, answers must cite sources, and a revoked permission must take effect immediately. I assume 50k employees, 2 million documents and a p95 answer time under 4 seconds. Ingestion chunks documents by section with a version, and the index stores the access-control list per chunk. Retrieval is hybrid lexical plus vector, filtered by the caller\'s permissions at query time rather than at ingestion, so revocation needs no reindex. The model must cite chunk ids and abstain when evidence is weak. The trade-off is that query-time filtering costs latency compared with per-tenant indexes. We evaluate with a labeled question set for recall at 10 and answer faithfulness, and track latency and abstention rate.',
    labels: { navigation: 'above', solution: 'at', depth: 'at', communication: 'approaching' },
    note: 'Covers permissions, grounding and evaluation; light on signposting.',
  },
  {
    id: 'lld-parking-senior', problemId: 'parking-garage', level: 'Senior',
    answer: 'Use cases: a car enters and gets a ticket, parks in a spot that fits its size, and pays on exit; edge cases are a full garage and a lost ticket. Entities are Garage, Level, Spot, Ticket and Vehicle. Spot assignment sits behind an AllocationStrategy interface so we can swap nearest-first for level balancing. Pricing is a PricingPolicy interface computing a fee from the ticket duration. A Ticket moves through states issued, paid and exited, and invalid transitions throw. Two cars racing for the last spot are handled by an atomic compare-and-set on the spot. I would unit test the strategies with a fake clock.',
    labels: { navigation: 'at', modeling: 'at', behavior: 'above', communication: 'approaching' },
    note: 'Solid modeling and concurrency; structure implied rather than signposted.',
  },
  {
    id: 'lld-god-class-mid', problemId: 'parcel-lockers', level: 'Mid-level',
    answer: 'I would make a LockerSystem class with methods addPackage, pickup, findLocker, sendCode and checkExpired. It keeps a list of lockers and a map of codes.',
    labels: { navigation: 'insufficient', modeling: 'below', behavior: 'insufficient', communication: 'insufficient' },
    note: 'One class doing everything; no states or errors.',
  },
  {
    id: 'bh-strong-senior', problemId: 'conflict-story', level: 'Senior',
    answer: 'At the time our team was choosing a queue for payment events and the tech lead wanted to build our own. My role was the engineer responsible for the payment pipeline. I disagreed because we had two months and an on-call rotation of three. I proposed a one-week benchmark of the managed option against a prototype, wrote the test harness myself and shared the results with the lead and the platform team. The data showed the managed queue met our 200 ms p99 target at a third of the cost, and the lead agreed. As a result we shipped five weeks early and pages dropped 40% that quarter. I learned to bring data before opinions; since then I start design disagreements by agreeing on the measurement first.',
    labels: { ownership: 'above', scope: 'at', results: 'above', reflection: 'above', structure: 'above' },
    note: 'Complete STAR with quantified, attributable results.',
  },
  {
    id: 'bh-we-story-mid', problemId: 'leadership-story', level: 'Mid-level',
    answer: 'Our team was stuck on a migration for months. We got together and decided to split the work up. We made a plan and we executed it. In the end we finished and everyone was happy with how it went.',
    labels: { ownership: 'insufficient', scope: 'below', results: 'below', reflection: 'insufficient', structure: 'approaching' },
    note: 'Only "we"; no personal action, result or reflection.',
  },
  {
    id: 'bh-setback-staff', problemId: 'setback-story', level: 'Staff',
    answer: 'I led the rollout of a new search ranking across three product teams with a goal of lifting conversion 5%. My responsibility was the experiment design and the launch decision. After two weeks conversion fell 2% on mobile. I decided to stop the rollout, ran a breakdown myself and found the ranking ignored stock levels. I aligned the three teams on adding an availability feature and a guardrail metric before relaunch. The relaunch lifted conversion 3.1%, short of the goal. Looking back, I should have required guardrail metrics up front; I now make them a launch requirement for every ranking change in our organization.',
    labels: { ownership: 'above', scope: 'at', results: 'at', reflection: 'above', structure: 'at' },
    note: 'Staff-level scope with honest partial result.',
  },
  {
    id: 'bh-junior-thin', problemId: 'setback-story', level: 'Junior',
    answer: 'My project was late because the requirements changed. I fixed the bugs I could. In the end it shipped a week late. I learned to ask more questions.',
    labels: { ownership: 'at', scope: 'approaching', results: 'at', reflection: 'at', structure: 'approaching' },
    note: 'Thin but acceptable at junior level.',
  },
  {
    id: 'code-strong-mid', problemId: 'alg-pair-load', level: 'Mid-level',
    answer: 'The input is sorted ascending and we need two different positions that sum to the load; return true or false. Edge cases: fewer than two values and duplicates, which are fine as long as positions differ. The brute force is every pair, O(n^2). Because it is sorted I would use two pointers, left at the start and right at the end: if the sum is too small move left, too large move right. That is O(n) time and O(1) space. It is correct because every pair we skip is ruled out by the ordering. Let me test [1, 3, 5] with load 8: 1+5 is 6, move left, 3+5 is 8, true. And [4] returns false.',
    labels: { understanding: 'above', approach: 'above', correctness: 'above', communication: 'at' },
    note: 'Complete reasoning, complexity, proof and tests.',
  },
  {
    id: 'code-silent-senior', problemId: 'alg-window-budget', level: 'Senior',
    answer: 'function solve({values, budget}) { let best = 0, sum = 0, left = 0; for (let right = 0; right < values.length; right++) { sum += values[right]; while (sum > budget) sum -= values[left++]; best = Math.max(best, right - left + 1); } return best; }',
    labels: { understanding: 'insufficient', approach: 'below', correctness: 'insufficient', communication: 'insufficient' },
    note: 'Correct code with no explanation; a senior interviewer gets no signal on reasoning.',
  },
  {
    id: 'code-junior-ok', problemId: 'alg-prefix-queries', level: 'Junior',
    answer: 'We need the sum for each range. I would build a prefix sum array once so each query is the difference of two entries, which is linear to build and constant per query. Example: values [2, -1, 3], query [0, 2] gives 4.',
    labels: { understanding: 'at', approach: 'at', correctness: 'at', communication: 'approaching' },
    note: 'Enough for junior; no edge cases.',
  },
  {
    id: 'aicode-mid-review', problemId: 'merge-intervals', level: 'Mid-level',
    answer: 'The goal is to merge overlapping intervals and return them sorted. I sort by start, then walk the list and extend the last merged interval when the next one overlaps. I asked whether touching intervals like [1,2] and [2,3] count as overlapping; I assume yes. It is O(n log n) for the sort. I tested nested intervals and an empty input, and found a bug where I mutated the input array, so I copy it first.',
    labels: { understanding: 'at', approach: 'at', correctness: 'above', communication: 'at' },
    note: 'Good verification with a found bug.',
  },
  {
    id: 'sd-staff-strong-plain', problemId: 'ticket-reservations', level: 'Staff',
    answer: 'The business risk is selling one seat twice during a popular on-sale, so correctness of holds matters more than raw speed. Expect 500k people in the first minute for a 50k-seat event. I would put buyers in a waiting room and admit them at a rate the inventory service can sustain. A seat hold is a row with a 10 minute expiry, claimed with a conditional update so only one buyer wins; payment uses an idempotency key so retries never double charge. Seat search reads a cached map that may be a few seconds stale, which is fine because the hold is the source of truth. I rejected locking seats in a distributed lock service because it adds a failure domain during the peak. We watch hold conflicts, payment latency and queue wait, and the on-call runbook covers stuck holds. In summary: admit at a safe rate, make the hold atomic, and keep payments idempotent; I can go deeper on the waiting room if useful.',
    labels: { navigation: 'above', solution: 'at', depth: 'above', communication: 'above' },
    note: 'Staff-level framing around risk, failure domains and operability.',
  },
  {
    id: 'sd-mid-no-scale', problemId: 'document-sync', level: 'Mid-level',
    answer: 'Each document has metadata with a version number, and file contents are stored as chunks in object storage. When a device edits offline it records changes, and on reconnect it uploads them with the version it started from. If the server version moved on, there is a conflict and we keep both copies for the user to merge. Uploads are retried and idempotent by chunk hash. Other devices are notified to pull changes.',
    labels: { navigation: 'insufficient', solution: 'at', depth: 'at', communication: 'below' },
    note: 'Good mechanics, no requirements or scale.',
  },
];
