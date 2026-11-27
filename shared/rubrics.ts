import type { Level } from './types';

/**
 * Versioned, level-anchored interview rubrics. Each dimension lists observable
 * signals; a level's bar is the number of distinct signals an answer must show.
 * Changing a rubric's dimensions, signals or bars requires a new version so
 * saved assessments are never silently reinterpreted.
 */
export interface RubricSignal {
  id: string;
  label: string;
  terms?: string[];
  pattern?: RegExp;
  /** Satisfied when the answer covers at least half of the exercise's topic groups. */
  problemTopics?: true;
}
export interface RubricDimension {
  id: string;
  title: string;
  description: string;
  signals: RubricSignal[];
  bar: Record<Level, number>;
  expectations: Record<Level, string>;
  failure: string;
  probe: string;
  remediation: { lesson: string; quiz: string }[];
}
export interface Rubric {
  id: string;
  title: string;
  tracks: string[];
  dimensions: RubricDimension[];
}

const quantity = /\b\d+(?:[.,]\d+)?\s*(?:k|m|b|million|billion|thousand|qps|rps|tps|ms|seconds?|gb|tb|pb|mb|requests?|users?|writes?|reads?)\b/i;
const structure: RubricSignal = { id: 'signposting', label: 'Signposts the structure of the answer', terms: ['first', 'second', 'then', 'next', 'finally', 'to start', 'i will start', "i'll start", 'let me start', 'step one'] };
const assumptions: RubricSignal = { id: 'explicit-assumptions', label: 'States assumptions explicitly', terms: ['i assume', 'assuming', 'my assumption', 'i am assuming', "i'm assuming", 'we assume'] };
const summary: RubricSignal = { id: 'summary', label: 'Summarizes decisions', terms: ['to summarize', 'to summarise', 'in summary', 'to recap', 'recap', 'overall', 'in short'] };
const checkIns: RubricSignal = { id: 'check-ins', label: 'Checks in at decision points', terms: ['does that', 'would you like', 'shall i', 'should i go deeper', 'happy to go deeper', 'let me know', 'if we have time', 'want me to'] };

const designCommunication: RubricDimension = {
  id: 'communication',
  title: 'Communication',
  description: 'Makes reasoning easy to follow and steer.',
  signals: [structure, assumptions, summary, checkIns],
  bar: { Junior: 1, 'Mid-level': 2, Senior: 2, Staff: 3, Manager: 3 },
  expectations: {
    Junior: 'Explains reasoning in an order the interviewer can follow.',
    'Mid-level': 'Structures the answer and states the assumptions it relies on.',
    Senior: 'Signposts structure, states assumptions and keeps decisions visible.',
    Staff: 'Leads the conversation: signposts, checks in at decision points and summarizes trade-offs.',
    Manager: 'Leads the conversation, checks alignment and summarizes decisions for the audience.',
  },
  failure: 'Thinks in an unordered stream, so the interviewer cannot follow or steer the discussion.',
  probe: 'Summarize your approach in three sentences, name the assumptions it depends on, and tell me where you would go deeper.',
  remediation: [{ lesson: 'system-design/introduction', quiz: 'requirements' }, { lesson: 'code/introduction', quiz: 'arrays-hashing' }],
};

export const rubrics: Rubric[] = [
  {
    id: 'design-v1',
    title: 'System and AI design',
    tracks: ['system-design', 'ml-system-design'],
    dimensions: [
      {
        id: 'navigation',
        title: 'Problem navigation',
        description: 'Clarifies requirements, scope and constraints before designing.',
        signals: [
          { id: 'functional', label: 'Names functional requirements', terms: ['functional requirement', 'requirement', 'user can', 'users can', 'users should', 'must support', 'core feature', 'use case'] },
          { id: 'non-functional', label: 'Names non-functional requirements', terms: ['non-functional', 'latency', 'availability', 'durab', 'consisten', 'throughput', 'p99', 'sla', 'slo'] },
          { id: 'scope', label: 'Sets scope or asks clarifying questions', terms: ['out of scope', 'in scope', 'scope', 'clarify', 'i would ask', 'prioritiz', 'prioritis'] },
          { id: 'scale', label: 'Quantifies scale', pattern: quantity },
        ],
        bar: { Junior: 1, 'Mid-level': 2, Senior: 3, Staff: 4, Manager: 3 },
        expectations: {
          Junior: 'States the main functional requirements and asks at least one clarifying question.',
          'Mid-level': 'Separates functional from non-functional requirements and names the key constraint.',
          Senior: 'Drives scope, quantifies scale and prioritizes the requirements that shape the design.',
          Staff: 'Frames requirements around risk, quantifies scale and identifies the constraint that dominates the architecture.',
          Manager: 'Clarifies goals, constraints and success criteria, and agrees scope before designing.',
        },
        failure: 'Jumps into components before agreeing what must be built and at what scale.',
        probe: 'Before going further: which requirements are in scope, and what scale are you designing for? Put numbers on traffic, data and latency.',
        remediation: [{ lesson: 'system-design/requirements', quiz: 'requirements' }, { lesson: 'system-design/capacity-estimation', quiz: 'capacity-estimation' }, { lesson: 'ml-system-design/introduction', quiz: 'ml-product-metrics' }],
      },
      {
        id: 'solution',
        title: 'Solution design',
        description: 'Proposes a coherent design that serves the core flow.',
        signals: [
          { id: 'api', label: 'Defines the interface or API', terms: ['api', 'endpoint', 'get /', 'post /', 'rpc', 'grpc', 'request', 'response'] },
          { id: 'data-model', label: 'Defines the data model and storage', terms: ['schema', 'table', 'data model', 'database', 'index', 'primary key', 'partition key', 'document store', 'column'] },
          { id: 'components', label: 'Names the main components', terms: ['service', 'queue', 'cache', 'load balancer', 'worker', 'gateway', 'storage', 'stream', 'broker', 'cdn'] },
          { id: 'flow', label: 'Walks through a request end to end', terms: ['end to end', 'end-to-end', 'read path', 'write path', 'when a user', 'the flow', 'request flow', 'sequence'] },
          { id: 'topics', label: "Covers the exercise's core topics", problemTopics: true },
        ],
        bar: { Junior: 2, 'Mid-level': 3, Senior: 4, Staff: 4, Manager: 3 },
        expectations: {
          Junior: 'Proposes a working high-level design with its main components.',
          'Mid-level': 'Defines the API, data model and components for the core flow.',
          Senior: "Connects API, data model and components through a complete request path that covers the exercise's core topics.",
          Staff: 'Designs a complete, evolvable system and explains how the core flow survives growth.',
          Manager: 'Proposes a credible design and explains how the core flow serves the product goal.',
        },
        failure: 'Lists boxes without showing how a request moves through them or where data is stored.',
        probe: 'Walk me through one request end to end: which API is called, which components it touches, and what is written where?',
        remediation: [{ lesson: 'system-design/api-design', quiz: 'api-design' }, { lesson: 'system-design/data-modeling', quiz: 'data-modeling' }, { lesson: 'ml-system-design/rag-retrieval', quiz: 'rag-retrieval' }],
      },
      {
        id: 'depth',
        title: 'Technical depth and trade-offs',
        description: 'Explains why choices were made, what breaks and what it costs.',
        signals: [
          { id: 'trade-off', label: 'Compares alternatives', terms: ['trade-off', 'tradeoff', 'trade off', 'instead of', 'rather than', 'alternative', 'downside', 'versus', ' vs '] },
          { id: 'failure-handling', label: 'Handles failures', terms: ['fail', 'outage', 'retry', 'retries', 'timeout', 'idempoten', 'fallback', 'circuit breaker', 'dead letter', 'backoff', 'recover'] },
          { id: 'scaling', label: 'Finds bottlenecks and scales them', terms: ['shard', 'partition', 'replica', 'replicat', 'horizontal', 'scale out', 'bottleneck', 'hot key', 'hotspot', 'fan-out', 'fan out'] },
          { id: 'consistency', label: 'Reasons about consistency and concurrency', terms: ['consisten', 'transaction', 'lock', 'race', 'ordering', 'exactly once', 'at least once', 'eventual', 'quorum', 'conflict'] },
          { id: 'observability', label: 'Plans how to detect problems', terms: ['metric', 'monitor', 'alert', 'dashboard', 'tracing', 'logging', 'slo', 'evaluation'] },
        ],
        bar: { Junior: 1, 'Mid-level': 2, Senior: 3, Staff: 4, Manager: 2 },
        expectations: {
          Junior: 'Explains why at least one choice was made.',
          'Mid-level': 'Explains a trade-off and one failure mode.',
          Senior: 'Identifies the bottleneck, handles failures and justifies trade-offs.',
          Staff: 'Reasons about failure domains, consistency and operability across the system, and justifies the cost of each choice.',
          Manager: 'Explains the key trade-offs and their operational cost.',
        },
        failure: 'Names technologies without explaining why, what breaks or what it costs.',
        probe: 'What breaks first at ten times the load, and what would you trade away to fix it? Name the alternative you rejected.',
        remediation: [{ lesson: 'system-design/tradeoffs', quiz: 'tradeoffs' }, { lesson: 'system-design/reliability', quiz: 'reliability' }, { lesson: 'ml-system-design/inference-serving', quiz: 'inference-serving' }],
      },
      designCommunication,
    ],
  },
  {
    id: 'object-design-v1',
    title: 'Low-level design',
    tracks: ['low-level-design'],
    dimensions: [
      {
        id: 'navigation',
        title: 'Problem navigation',
        description: 'Clarifies use cases, entities and edge cases before modeling.',
        signals: [
          { id: 'use-cases', label: 'Names the use cases', terms: ['requirement', 'use case', 'actor', 'user can', 'must support', 'scenario'] },
          { id: 'entities', label: 'Identifies the core entities', terms: ['entity', 'entities', 'noun', 'core object', 'domain object'] },
          { id: 'scope', label: 'Sets scope or asks clarifying questions', terms: ['out of scope', 'scope', 'clarify', 'i would ask', 'assum'] },
          { id: 'edge-cases', label: 'Calls out edge cases', terms: ['edge case', 'invalid', 'empty', 'duplicate', 'boundary', 'concurrent'] },
        ],
        bar: { Junior: 1, 'Mid-level': 2, Senior: 3, Staff: 3, Manager: 2 },
        expectations: {
          Junior: 'Names the main use case and asks a clarifying question.',
          'Mid-level': 'Lists use cases and the core entities before modeling.',
          Senior: 'Drives use cases, entities, scope and edge cases before writing classes.',
          Staff: 'Frames the model around change: which use cases are stable and which will evolve.',
          Manager: 'Clarifies the use cases and agrees scope before modeling.',
        },
        failure: 'Starts writing classes before agreeing which behavior the model must support.',
        probe: 'Which use cases must this model support today, and which edge cases would break a naive version?',
        remediation: [{ lesson: 'low-level-design/introduction', quiz: 'object-modeling' }],
      },
      {
        id: 'modeling',
        title: 'Object modeling',
        description: 'Assigns clear responsibilities, interfaces and relationships.',
        signals: [
          { id: 'classes', label: 'Defines classes or types', terms: ['class', 'type', 'model', 'record', 'struct'] },
          { id: 'interfaces', label: 'Defines interfaces or contracts', terms: ['interface', 'abstract', 'contract', 'protocol', 'trait'] },
          { id: 'responsibilities', label: 'Assigns responsibilities', terms: ['responsib', 'encapsulat', 'owns', 'method', 'single responsibility'] },
          { id: 'relationships', label: 'Explains relationships', terms: ['composition', 'inherit', 'has a', 'is a', 'association', 'aggregat', 'depends on', 'dependency'] },
          { id: 'topics', label: "Covers the exercise's core topics", problemTopics: true },
        ],
        bar: { Junior: 2, 'Mid-level': 3, Senior: 4, Staff: 4, Manager: 3 },
        expectations: {
          Junior: 'Proposes classes that hold the main data and behavior.',
          'Mid-level': 'Defines classes, interfaces and their responsibilities.',
          Senior: "Defines cohesive classes behind interfaces with clear relationships that cover the exercise's core topics.",
          Staff: 'Produces a model whose boundaries make likely changes cheap.',
          Manager: 'Proposes a credible model and explains its responsibilities.',
        },
        failure: 'Creates classes that only hold data, or one class that does everything.',
        probe: 'Which class owns this behavior, what interface does it expose, and what does it depend on?',
        remediation: [{ lesson: 'low-level-design/object-modeling', quiz: 'object-modeling' }, { lesson: 'low-level-design/interfaces', quiz: 'interfaces' }],
      },
      {
        id: 'behavior',
        title: 'Behavior and robustness',
        description: 'Handles state, errors, concurrency and extension.',
        signals: [
          { id: 'state', label: 'Models state and transitions', terms: ['state', 'transition', 'status', 'enum', 'lifecycle'] },
          { id: 'errors', label: 'Defines error handling', terms: ['error', 'exception', 'invalid', 'validation', 'reject', 'result type'] },
          { id: 'concurrency', label: 'Handles concurrency', terms: ['concurren', 'thread', 'lock', 'mutex', 'atomic', 'race', 'synchroni'] },
          { id: 'extension', label: 'Plans for extension', terms: ['extend', 'extensib', 'strategy', 'factory', 'observer', 'pattern', 'open/closed', 'open-closed', 'plug'] },
          { id: 'testing', label: 'Explains how to test it', terms: ['test', 'unit test', 'mock', 'fake', 'verify'] },
        ],
        bar: { Junior: 1, 'Mid-level': 2, Senior: 3, Staff: 4, Manager: 2 },
        expectations: {
          Junior: 'Handles at least one invalid input or state.',
          'Mid-level': 'Models state and errors explicitly.',
          Senior: 'Handles state, errors and concurrency, and explains how to test them.',
          Staff: 'Makes invariants enforceable, safe under concurrency, extensible and testable.',
          Manager: 'Explains how the design stays correct and how it is tested.',
        },
        failure: 'Only covers the happy path; invalid states, errors and concurrent use are ignored.',
        probe: 'What happens when two callers do this at the same time, or the input is invalid? How would you test it?',
        remediation: [{ lesson: 'low-level-design/state-machines', quiz: 'state-machines' }, { lesson: 'low-level-design/concurrency', quiz: 'concurrency' }, { lesson: 'low-level-design/error-contracts', quiz: 'error-contracts' }],
      },
      { ...designCommunication, remediation: [{ lesson: 'low-level-design/design-walkthrough', quiz: 'design-principles' }] },
    ],
  },
  {
    id: 'coding-v1',
    title: 'Coding',
    tracks: ['code', 'ai-coding', 'code-review'],
    dimensions: [
      {
        id: 'understanding',
        title: 'Problem understanding',
        description: 'Restates the problem, constraints and examples before solving.',
        signals: [
          { id: 'restate', label: 'Restates the goal, input and output', terms: ['the goal', 'we need to', 'input', 'output', 'return'] },
          { id: 'constraints', label: 'Asks about constraints', terms: ['constraint', 'size', 'range', 'sorted', 'duplicate', 'negative', 'empty', 'null', 'unicode'] },
          { id: 'examples', label: 'Works through an example', terms: ['example', 'for instance', 'e.g.', 'walk through', 'dry run', 'trace'] },
          { id: 'clarify', label: 'Clarifies assumptions', terms: ['clarify', 'assum', 'i would ask', 'edge case'] },
        ],
        bar: { Junior: 1, 'Mid-level': 2, Senior: 3, Staff: 3, Manager: 2 },
        expectations: {
          Junior: 'Restates what must be returned.',
          'Mid-level': 'Restates the problem and asks about its constraints.',
          Senior: 'Restates the problem, pins down constraints and checks understanding with an example.',
          Staff: 'Pins down constraints and examples, and identifies which constraint drives the solution.',
          Manager: 'Restates the problem and confirms the constraints.',
        },
        failure: 'Starts coding before confirming input, output and constraints.',
        probe: 'Before you continue: what are the input sizes and edge cases, and can you walk one small example through by hand?',
        remediation: [{ lesson: 'code/introduction', quiz: 'arrays-hashing' }, { lesson: 'ai-coding/codebase-navigation', quiz: 'codebase-navigation' }],
      },
      {
        id: 'approach',
        title: 'Approach and complexity',
        description: 'Moves from a baseline to an efficient approach and analyses it.',
        signals: [
          { id: 'complexity', label: 'States time and space complexity', pattern: /\bo\([^)]{1,20}\)|\b(?:linear|logarithmic|quadratic|constant) (?:time|space)\b|\bcomplexity\b/i },
          { id: 'baseline', label: 'Starts from a baseline', terms: ['brute force', 'naive', 'simple approach', 'first idea', 'baseline'] },
          { id: 'technique', label: 'Names an appropriate technique', terms: ['hash', 'two pointer', 'binary search', 'heap', 'dynamic programming', 'memo', 'greedy', 'bfs', 'dfs', 'sliding window', 'prefix', 'stack', 'union find', 'trie', 'sort'] },
          { id: 'trade-off', label: 'Explains a trade-off', terms: ['trade-off', 'tradeoff', 'instead of', 'rather than', 'memory', 'space for'] },
          { id: 'topics', label: "Covers the exercise's core topics", problemTopics: true },
        ],
        bar: { Junior: 2, 'Mid-level': 3, Senior: 4, Staff: 4, Manager: 3 },
        expectations: {
          Junior: 'Finds a working approach and names its technique.',
          'Mid-level': 'Finds an efficient approach and states its complexity.',
          Senior: 'Moves from a baseline to an efficient approach, states complexity and explains the trade-off.',
          Staff: 'Chooses the approach deliberately against alternatives and the stated constraints.',
          Manager: 'Explains a credible approach and its cost.',
        },
        failure: 'Jumps to code with no stated approach, or never analyses its cost.',
        probe: 'What is the time and space complexity, and what simpler approach did you improve on?',
        remediation: [{ lesson: 'code/complexity', quiz: 'arrays-hashing' }, { lesson: 'code/dynamic-programming', quiz: 'dynamic-programming' }],
      },
      {
        id: 'correctness',
        title: 'Correctness and testing',
        description: 'Proves the solution works and finds its own bugs.',
        signals: [
          { id: 'edge-cases', label: 'Covers edge cases', terms: ['edge case', 'empty', 'single element', 'overflow', 'boundary', 'zero', 'negative', 'duplicate'] },
          { id: 'tests', label: 'Tests the solution', terms: ['test', 'assert', 'verify', 'expected output', 'check the output'] },
          { id: 'invariant', label: 'Explains why it is correct', terms: ['invariant', 'correct because', 'proof', 'guarantee', 'why it works', 'always holds'] },
          { id: 'debugging', label: 'Finds and fixes bugs', terms: ['bug', 'off by one', 'off-by-one', 'fix', 'debug', 'failing'] },
        ],
        bar: { Junior: 1, 'Mid-level': 2, Senior: 3, Staff: 3, Manager: 2 },
        expectations: {
          Junior: 'Checks the solution against one example.',
          'Mid-level': 'Tests normal and edge cases.',
          Senior: 'Tests edge cases, explains why the solution is correct and fixes bugs it finds.',
          Staff: 'Establishes correctness with invariants and targeted tests before being asked.',
          Manager: 'Explains how the solution is verified.',
        },
        failure: 'Declares the solution done without testing it or considering edge cases.',
        probe: 'Which edge cases would break this, and how would you test it before shipping?',
        remediation: [{ lesson: 'code/testing-solutions', quiz: 'arrays-hashing' }, { lesson: 'ai-coding/verification', quiz: 'verification' }],
      },
      { ...designCommunication, remediation: [{ lesson: 'code/introduction', quiz: 'arrays-hashing' }] },
    ],
  },
  {
    id: 'behavioral-v1',
    title: 'Behavioral',
    tracks: ['behavioral'],
    dimensions: [
      {
        id: 'ownership',
        title: 'Ownership',
        description: 'Shows the candidate’s own decisions and actions, not only the team’s.',
        signals: [
          { id: 'personal-actions', label: 'Describes personal actions', pattern: /\bi (?:led|built|decided|proposed|wrote|owned|drove|created|designed|negotiated|convinced|organi[sz]ed|asked|met|changed|started|took|set up|pushed|implemented|analy[sz]ed|escalated|mentored|reviewed|rewrote|scheduled)\b/i },
          { id: 'responsibility', label: 'States personal responsibility', terms: ['my responsibility', 'my role', 'i was responsible', 'i owned', 'i was accountable', 'my job'] },
          { id: 'decision', label: 'Explains a personal decision', terms: ['i decided', 'i chose', 'my decision', 'i recommended', 'i proposed'] },
          { id: 'initiative', label: 'Shows initiative', terms: ['i noticed', 'i realized', 'i realised', 'on my own', 'i volunteered', 'without being asked'] },
        ],
        bar: { Junior: 1, 'Mid-level': 2, Senior: 2, Staff: 3, Manager: 3 },
        expectations: {
          Junior: 'Describes what they personally did.',
          'Mid-level': 'Separates personal actions from the team’s and states their responsibility.',
          Senior: 'Owns a decision and the actions that followed.',
          Staff: 'Shows initiative beyond their remit and owns the decision and its consequences.',
          Manager: 'Owns decisions about people and direction, and the actions that followed.',
        },
        failure: 'Says "we" throughout, so the interviewer cannot tell what the candidate did.',
        probe: 'What did you personally decide and do, separate from the team? Use "I".',
        remediation: [{ lesson: 'behavioral/introduction', quiz: 'behavioral-storytelling' }],
      },
      {
        id: 'scope',
        title: 'Scope and influence',
        description: 'Shows difficulty, stakeholders and influence that match the level.',
        signals: [
          { id: 'stakeholders', label: 'Names stakeholders', terms: ['stakeholder', 'cross-functional', 'other team', 'teams', 'manager', 'customer', 'partner', 'leadership', 'director'] },
          { id: 'difficulty', label: 'Explains what made it hard', terms: ['conflict', 'disagree', 'ambigu', 'risk', 'deadline', 'pressure', 'trade-off', 'constraint', 'pushback'] },
          { id: 'influence', label: 'Influences others', terms: ['influence', 'convinc', 'align', 'persuad', 'mentor', 'coach', 'buy-in'] },
          { id: 'breadth', label: 'Shows breadth of impact', terms: ['organization', 'organisation', 'company-wide', 'across the org', 'multiple teams', 'roadmap', 'strategy', 'hiring'] },
        ],
        bar: { Junior: 1, 'Mid-level': 1, Senior: 2, Staff: 3, Manager: 3 },
        expectations: {
          Junior: 'Explains what made the situation difficult.',
          'Mid-level': 'Explains the difficulty and who was involved.',
          Senior: 'Navigates difficulty with stakeholders beyond their own team.',
          Staff: 'Influences multiple teams through ambiguity and conflict.',
          Manager: 'Aligns stakeholders and teams through ambiguity, and develops people.',
        },
        failure: 'The story is too small or too easy for the target level.',
        probe: 'Who disagreed or had to be convinced, and how did you bring them along?',
        remediation: [{ lesson: 'behavioral/leadership', quiz: 'behavioral-leadership' }, { lesson: 'behavioral/conflict', quiz: 'behavioral-conflict' }],
      },
      {
        id: 'results',
        title: 'Results and evidence',
        description: 'Ends with a measurable outcome and evidence for it.',
        signals: [
          { id: 'quantified', label: 'Quantifies the result', pattern: /\b\d+(?:[.,]\d+)?\s*(?:%|percent|x\b|ms|seconds|minutes|hours|days|weeks|months|users|customers|engineers|million|k\b)/i },
          { id: 'outcome', label: 'States the outcome', terms: ['as a result', 'the result', 'outcome', 'launched', 'shipped', 'reduced', 'increased', 'improved', 'saved', 'delivered'] },
          { id: 'evidence', label: 'Explains how the result was measured', terms: ['measured', 'metric', 'data showed', 'feedback', 'survey', 'dashboard'] },
        ],
        bar: { Junior: 1, 'Mid-level': 2, Senior: 2, Staff: 3, Manager: 3 },
        expectations: {
          Junior: 'States what happened in the end.',
          'Mid-level': 'States a concrete outcome and quantifies it.',
          Senior: 'Quantifies the outcome and ties it to the original goal.',
          Staff: 'Quantifies the outcome, explains how it was measured and its lasting effect.',
          Manager: 'Quantifies outcomes for the team and the business, with evidence.',
        },
        failure: 'The story ends without a concrete, measurable result.',
        probe: 'What was the measurable result, and how do you know it was caused by what you did?',
        remediation: [{ lesson: 'behavioral/introduction', quiz: 'behavioral-storytelling' }],
      },
      {
        id: 'reflection',
        title: 'Reflection',
        description: 'Shows what the candidate learned and changed.',
        signals: [
          { id: 'learned', label: 'States a lesson', terms: ['learned', 'learnt', 'lesson', 'taught me', 'realized that', 'realised that'] },
          { id: 'differently', label: 'Would act differently', terms: ['next time', 'differently', 'in hindsight', 'looking back', 'mistake'] },
          { id: 'applied', label: 'Applied the lesson since', terms: ['since then', 'now i', 'i now', 'changed how i', 'ever since', 'i started'] },
        ],
        bar: { Junior: 1, 'Mid-level': 1, Senior: 2, Staff: 2, Manager: 2 },
        expectations: {
          Junior: 'States one lesson.',
          'Mid-level': 'States a lesson specific to the situation.',
          Senior: 'Explains what they would do differently and how they applied it.',
          Staff: 'Explains a change in how they operate, applied since.',
          Manager: 'Explains what changed in how they lead, applied since.',
        },
        failure: 'No reflection, or a generic lesson that could follow any story.',
        probe: 'What would you do differently next time, and where have you applied that since?',
        remediation: [{ lesson: 'behavioral/failure', quiz: 'behavioral-failure' }],
      },
      {
        id: 'structure',
        title: 'Story structure',
        description: 'Tells a complete situation, task, action and result story.',
        signals: [
          { id: 'situation', label: 'Sets the situation', terms: ['situation', 'context', 'background', 'at the time', 'we were'] },
          { id: 'task', label: 'States the task or goal', terms: ['my task', 'the goal', 'the task', 'needed to', 'responsible for'] },
          { id: 'actions', label: 'Sequences the actions', terms: ['first i', 'so i', 'i then', 'then i', 'my approach', 'next i'] },
          { id: 'result', label: 'Closes with the result', terms: ['in the end', 'as a result', 'ultimately', 'outcome', 'finally'] },
        ],
        bar: { Junior: 2, 'Mid-level': 3, Senior: 3, Staff: 3, Manager: 3 },
        expectations: {
          Junior: 'Gives the situation and what happened.',
          'Mid-level': 'Tells a complete story with situation, actions and result.',
          Senior: 'Tells a concise, complete story that spends most of its time on actions.',
          Staff: 'Tells a concise, complete story chosen to show staff-level scope.',
          Manager: 'Tells a concise, complete story chosen to show leadership scope.',
        },
        failure: 'Rambles through background and never reaches the actions or the result.',
        probe: 'Give me that in order: the situation, your goal, what you did, and the result.',
        remediation: [{ lesson: 'behavioral/introduction', quiz: 'behavioral-storytelling' }],
      },
    ],
  },
];

/** Project workbench reviews: how a candidate works with an AI assistant, not only the final code. */
export const aiCollaborationRubric: Rubric = {
  id: 'ai-collaboration-v1',
  title: 'AI-assisted coding',
  tracks: [],
  dimensions: [
    {
      id: 'decomposition',
      title: 'Task decomposition',
      description: 'Breaks the task into steps before delegating any of it.',
      signals: [
        { id: 'plan', label: 'States a plan or sequence of steps', terms: ['plan', 'first', 'step', 'then', 'break it', 'split', 'smaller'] },
        { id: 'scope', label: 'Pins down requirements and acceptance', terms: ['requirement', 'acceptance', 'scope', 'constraint', 'expected behavior', 'expected behaviour'] },
        { id: 'locate', label: 'Locates the code to change', terms: ['file', 'function', 'module', 'call site', 'entry point'] },
      ],
      bar: { Junior: 1, 'Mid-level': 2, Senior: 2, Staff: 3, Manager: 2 },
      expectations: {
        Junior: 'States what has to change before asking for code.',
        'Mid-level': 'Plans the change and its acceptance before delegating.',
        Senior: 'Plans the change in steps, with acceptance criteria, before delegating any step.',
        Staff: 'Plans the change, its acceptance and where it lives, and delegates only well-bounded steps.',
        Manager: 'Frames the task and its acceptance before delegating.',
      },
      failure: 'Hands the whole task to the assistant without a plan or acceptance criteria.',
      probe: 'Before asking the assistant anything: what are the steps, and how will you know each one is done?',
      remediation: [{ lesson: 'ai-coding/codebase-navigation', quiz: 'codebase-navigation' }],
    },
    {
      id: 'prompting',
      title: 'Specific requests',
      description: 'Gives the assistant the context, constraints and examples it needs.',
      signals: [
        { id: 'context', label: 'Supplies relevant context', terms: ['given', 'context', 'the current code', 'this function', 'this file', 'existing'] },
        { id: 'constraints', label: 'States constraints', terms: ['must', 'should not', "don't", 'do not', 'without', 'keep', 'only'] },
        { id: 'examples', label: 'Gives examples or expected output', terms: ['example', 'expected', 'for instance', 'input', 'returns'] },
        { id: 'format', label: 'Specifies the shape of the answer', terms: ['signature', 'diff', 'patch', 'return type', 'format'] },
      ],
      bar: { Junior: 1, 'Mid-level': 2, Senior: 3, Staff: 3, Manager: 2 },
      expectations: {
        Junior: 'Asks for a specific piece of work rather than "fix it".',
        'Mid-level': 'Gives context and constraints with each request.',
        Senior: 'Gives context, constraints and expected behavior with each request.',
        Staff: 'Writes requests that are specific enough to be checked mechanically.',
        Manager: 'Gives context and constraints with each request.',
      },
      failure: 'Vague requests produce plausible code that solves a different problem.',
      probe: 'Rewrite your last request with the context, the constraints and the expected output.',
      remediation: [{ lesson: 'ai-coding/introduction', quiz: 'ai-coding-ownership' }],
    },
    {
      id: 'verification',
      title: 'Verifying assistant output',
      description: 'Treats assistant output as a draft to test, not an answer.',
      signals: [
        { id: 'tests', label: 'Tests the output', terms: ['test', 'assert', 'ran', 'run it', 'passes', 'failed'] },
        { id: 'review', label: 'Reviews the output line by line', terms: ['reviewed', 'checked', 'read through', 'verified', 'confirmed'] },
        { id: 'edge-cases', label: 'Checks edge cases', terms: ['edge case', 'empty', 'null', 'boundary', 'overflow', 'duplicate'] },
        { id: 'rejection', label: 'Rejects or corrects wrong suggestions', terms: ['rejected', 'wrong', 'incorrect', 'did not use', "didn't use", 'hallucinat', 'corrected', 'not what i asked'] },
      ],
      bar: { Junior: 1, 'Mid-level': 2, Senior: 3, Staff: 4, Manager: 2 },
      expectations: {
        Junior: 'Runs the output against an example.',
        'Mid-level': 'Tests the output and reviews it before accepting.',
        Senior: 'Tests, reviews and checks edge cases, and corrects what is wrong.',
        Staff: 'Verifies systematically and shows where assistant output was rejected or corrected.',
        Manager: 'Explains how assistant output was checked before it was accepted.',
      },
      failure: 'Accepts assistant output because it looks right.',
      probe: 'How do you know the assistant’s code is correct? Show the test or the line you changed.',
      remediation: [{ lesson: 'ai-coding/verification', quiz: 'verification' }],
    },
    {
      id: 'ownership',
      title: 'Ownership of the change',
      description: 'Explains the final change and why it is right.',
      signals: [
        { id: 'change', label: 'Describes the change', terms: ['changed', 'added', 'removed', 'implemented', 'refactor', 'fixed'] },
        { id: 'rationale', label: 'Explains why', terms: ['because', 'so that', 'to avoid', 'instead of', 'rather than'] },
        { id: 'risk', label: 'Names a remaining risk', terms: ['risk', 'limitation', 'follow-up', 'not covered', 'todo', 'known issue'] },
        { id: 'topics', label: "Covers the exercise's core topics", problemTopics: true },
      ],
      bar: { Junior: 1, 'Mid-level': 2, Senior: 3, Staff: 3, Manager: 2 },
      expectations: {
        Junior: 'Describes what changed.',
        'Mid-level': 'Describes the change and why it is right.',
        Senior: "Explains the change, its rationale and a remaining risk, covering the exercise's core topics.",
        Staff: 'Owns the change as if it were their own code, including its risks and follow-ups.',
        Manager: 'Explains the change and its risk.',
      },
      failure: 'Cannot explain the submitted change without the assistant.',
      probe: 'Explain this change as if you wrote every line: why is it right, and what is still risky?',
      remediation: [{ lesson: 'ai-coding/introduction', quiz: 'ai-coding-ownership' }],
    },
  ],
};

export function rubricFor(track: string): Rubric {
  const rubric = rubrics.find(candidate => candidate.tracks.includes(track));
  if (!rubric) throw new Error(`No interview rubric covers the ${track} discipline.`);
  return rubric;
}

export function rubricById(id: string): Rubric | undefined {
  return id === aiCollaborationRubric.id ? aiCollaborationRubric : rubrics.find(rubric => rubric.id === id);
}

/** The rubric as the examiner sees it: the level's expectations, failure patterns and signals. */
export function rubricBrief(rubric: Rubric, level: Level) {
  return { id: rubric.id, level, dimensions: rubric.dimensions.map(dimension => ({
    id: dimension.id, title: dimension.title, description: dimension.description,
    expectation: dimension.expectations[level], failure: dimension.failure, signals: dimension.signals.map(signal => signal.label),
  })) };
}

/** Prefer remediation in the exercise's own learning track. */
export function remediationFor(dimension: RubricDimension, track: string) {
  const learningTrack = track === 'code-review' ? 'ai-coding' : track;
  return dimension.remediation.find(item => item.lesson.startsWith(`${learningTrack}/`)) ?? dimension.remediation[0];
}
