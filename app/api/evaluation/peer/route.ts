import { peerAgreement } from '../../../../server/next/network';
import { routeError } from '../../../../server/next/response';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return Response.json(await peerAgreement(), { headers: { 'Cache-Control': 'public, max-age=300' } });
  } catch (error) {
    return routeError(error, 'network.peer-agreement.failed');
  }
}
