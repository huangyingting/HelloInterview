import { peerMockRoom } from '../../../../../server/next/peer-mocks';
import { queryInput, routeError } from '../../../../../server/next/response';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { after } = queryInput(request.url);
    return Response.json(await peerMockRoom(request, id, Array.isArray(after) ? undefined : after), { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return routeError(error, 'network.peer-mock-room.failed');
  }
}
