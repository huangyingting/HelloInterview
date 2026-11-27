import { peerMocks, schedulePeerMock } from '../../../server/next/peer-mocks';
import { readJson, routeError } from '../../../server/next/response';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };

export async function GET(request: Request) {
  try {
    return Response.json(await peerMocks(request), { headers });
  } catch (error) {
    return routeError(error, 'network.peer-mocks.failed');
  }
}

export async function POST(request: Request) {
  try {
    return Response.json(await schedulePeerMock(request, await readJson(request, 2048)), { headers });
  } catch (error) {
    return routeError(error, 'network.peer-mock-schedule.failed');
  }
}
