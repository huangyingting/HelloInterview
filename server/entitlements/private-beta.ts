import { z } from 'zod';
import type { Database } from '../db/connection';
import { Entitlements, type GrantRequest } from './index';

/**
 * Invite-only private beta: Pro workflows are free during the beta. Each
 * member receives an explicit, audited promotion grant with a fixed window,
 * so re-issuing it is idempotent and the grant appears in access history and
 * owner exports like any other source. Enabled by PRIVATE_BETA_PRO_ACCESS=true.
 */
export const privateBetaStartsAt = Date.UTC(2026, 10, 27);
export const privateBetaEndsAt = privateBetaStartsAt + 180 * 86_400_000;

export function privateBetaAccessEnabled(env: Readonly<Record<string, string | undefined>> = process.env) {
  const value = env.PRIVATE_BETA_PRO_ACCESS;
  if (value !== undefined && value !== 'true' && value !== 'false') throw new Error('PRIVATE_BETA_PRO_ACCESS must be true or false.');
  return value === 'true';
}

export function privateBetaGrant(owner: string): GrantRequest {
  return {
    owner: z.uuid().parse(owner),
    source: { kind: 'promotion', key: `private-beta-2026:${owner}` },
    policy: 'pro-v1',
    startsAt: privateBetaStartsAt,
    endsAt: privateBetaEndsAt,
    evidence: { actor: 'private-beta-policy', reason: 'Invite-only private beta: Pro workflows are free for invited members during the beta.' },
  };
}

/** Issues the beta grant once; later calls return the same grant. Does nothing after the beta window or when disabled. */
export async function ensurePrivateBetaAccess(db: Database, owner: string, now = Date.now()) {
  if (!privateBetaAccessEnabled() || now >= privateBetaEndsAt) return null;
  return new Entitlements(db).issue(privateBetaGrant(owner));
}

/** Backfill for members who joined before the policy was enabled. */
export async function backfillPrivateBetaAccess(db: Database) {
  const rows = await db.prepare(`SELECT u.id FROM users u JOIN managed_accounts a ON a.user_id=u.id WHERE a.status='active' ORDER BY u.id`).all();
  let issued = 0;
  for (const row of rows) if (await ensurePrivateBetaAccess(db, String(row.id))) issued += 1;
  return { accounts: rows.length, granted: issued };
}
