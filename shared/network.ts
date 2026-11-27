import type { ReadinessStatus } from './readiness';
import type { Assessment, BarRating, Level, Whiteboard } from './types';

/** Post-interview reports: structured fields only, so no free text can carry NDA-protected or identifying content. */
export const interviewRounds = ['phone-screen', 'coding', 'system-design', 'low-level-design', 'ml-system-design', 'ai-coding', 'behavioral', 'other'] as const;
export type InterviewRound = typeof interviewRounds[number];
export const roundLabels: Record<InterviewRound, string> = {
  'phone-screen': 'Phone screen', coding: 'Coding', 'system-design': 'System design', 'low-level-design': 'Low-level design',
  'ml-system-design': 'AI/ML system design', 'ai-coding': 'AI-assisted coding', behavioral: 'Behavioral', other: 'Other',
};
/** The practice discipline whose readiness a round is compared with. */
export const roundTracks: Partial<Record<InterviewRound, string>> = {
  'phone-screen': 'code', coding: 'code', 'system-design': 'system-design', 'low-level-design': 'low-level-design',
  'ml-system-design': 'ml-system-design', 'ai-coding': 'ai-coding', behavioral: 'behavioral',
};
export const interviewFormats = ['virtual', 'onsite', 'take-home'] as const;
export const aiPolicies = ['allowed', 'not-allowed', 'unknown'] as const;
export const outcomes = ['pending', 'advanced', 'offer', 'rejected', 'withdrew'] as const;
export const outcomeLabels: Record<typeof outcomes[number], string> = { pending: 'Waiting', advanced: 'Advanced', offer: 'Offer', rejected: 'Not advanced', withdrew: 'Withdrew' };
/** Aggregates appear only when at least this many different people reported the same company and round. */
export const minimumReporters = 3;
/** A readiness bucket's pass rate appears only after this many decided outcomes. */
export const minimumCalibration = 10;

export interface ReadinessSnapshot { rubric: string; status: ReadinessStatus; sessions: number; atBar: number }
export interface InterviewReport {
  id: string;
  company: string;
  level: Level;
  round: InterviewRound;
  month: string;
  format: typeof interviewFormats[number];
  aiPolicy: typeof aiPolicies[number];
  topics: string[];
  selfRating: Exclude<BarRating, 'insufficient'>;
  outcome: typeof outcomes[number];
  readiness: ReadinessSnapshot | null;
  revision: number;
  createdAt: string;
}
export interface ReportCell { company: string; round: InterviewRound; reporters: number; formats: Record<string, number>; aiAllowed: number; topics: { id: string; count: number }[] }
export interface CalibrationBucket { status: ReadinessStatus; decided: number; advanced: number | null }
export interface InterviewReportsView { mine: InterviewReport[]; cells: ReportCell[]; calibration: CalibrationBucket[]; window: { from: string; to: string } }

/** Asynchronous peer review of a completed mock interview, anonymous in both directions. */
export interface PeerTranscriptTurn { question: string; answer: string; board?: Whiteboard }
export interface PeerReviewRating { id: string; rating: BarRating; evidence: string[] }
export interface PeerReview { dimensions: PeerReviewRating[]; comment: string }
export interface PeerReviewRequest {
  id: string;
  mockId: string;
  problemId: string;
  track: string;
  rubric: string;
  level: Level;
  status: 'open' | 'claimed' | 'reviewed' | 'withdrawn';
  labelConsent: boolean;
  createdAt: string;
  review: PeerReview | null;
  reviewedAt: string | null;
  flagged: boolean;
}
export interface PeerReviewAssignment { id: string; problemId: string; track: string; rubric: string; level: Level; transcript: PeerTranscriptTurn[]; claimedAt: string; expiresAt: string }
export interface PeerQueueItem { id: string; problemId: string; track: string; rubric: string; level: Level; turns: number; createdAt: string }
export interface PeerReviewsView { requests: PeerReviewRequest[]; assignments: PeerReviewAssignment[]; queue: PeerQueueItem[]; reviewed: number }
export const peerClaimHours = 48;
export const maximumOpenRequests = 3;
export const maximumAssignments = 2;
/** Reviewer comments may not carry contact details. */
export const contactPattern = /https?:\/\/|www\.|[^\s@]+@[^\s@]+\.[a-z]{2,}|\+?\d[\d\s().-]{7,}\d/i;

/** Live peer mock interviews: a scheduled, in-app text room with an interviewer seat on the shared rubric. */
export const peerMockDurations = [30, 45, 60] as const;
/** The room opens this many minutes before the start and accepts messages until this long after the end. */
export const roomEarlyMinutes = 10;
export const roomGraceMinutes = 5;
/** Ratings may be submitted until this long after the scheduled end. */
export const ratingWindowHours = 24;
/** Members absent from this many booked sessions in 30 days cannot schedule or book until older absences age out. */
export const absenceLimit = 2;
export const maximumUpcomingSessions = 3;
export type PeerMockStatus = 'open' | 'booked' | 'live' | 'missed' | 'completed' | 'cancelled' | 'reported';
export type PeerMockRole = 'candidate' | 'interviewer';
export interface PeerMockSummary {
  id: string;
  role: PeerMockRole | null;
  problemId: string;
  track: string;
  rubric: string;
  level: Level;
  startsAt: string;
  durationMinutes: number;
  status: PeerMockStatus;
}
export interface PeerMockMessage { seq: number; role: PeerMockRole; text: string; createdAt: string }
export interface PeerMockRoom extends PeerMockSummary {
  role: PeerMockRole;
  brief: { title: string; description: string; requirements: string[] };
  /** Interviewer seat only: what to probe and how the level's bar reads. */
  guide: { id: string; title: string; expectation: string; probe: string; failure: string }[] | null;
  messages: PeerMockMessage[];
  board: Whiteboard | null;
  opensAt: string;
  closesAt: string;
  canPost: boolean;
  canRate: boolean;
  rating: PeerReview | null;
  judge: Assessment | null;
}
export interface PeerMocksView { mine: PeerMockSummary[]; slots: PeerMockSummary[]; absences: number; restricted: boolean }
