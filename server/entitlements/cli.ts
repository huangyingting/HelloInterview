import { pathToFileURL } from 'node:url';
import { assertDatabaseVersion } from '../db/migrations';
import { prismaConnection } from '../db/prisma';
import { backfillPrivateBetaAccess, privateBetaAccessEnabled } from './private-beta';

export async function runEntitlementsCommand(command: string) {
  if (command !== 'private-beta') throw new Error('Choose private-beta.');
  if (!privateBetaAccessEnabled()) throw new Error('Set PRIVATE_BETA_PRO_ACCESS=true before issuing private-beta grants.');
  const db = prismaConnection();
  try {
    await assertDatabaseVersion(db);
    return await backfillPrivateBetaAccess(db);
  } finally {
    await db.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runEntitlementsCommand(process.argv[2] ?? '').then(result => console.log(JSON.stringify({ event: 'entitlements.private-beta.backfilled', ...result }))).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Private-beta backfill failed.');
    process.exitCode = 1;
  });
}
