import { withdrawPeerReview } from '../../../../../server/next/network';
import { routeError } from '../../../../../server/next/response';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    return Response.json(await withdrawPeerReview(request, id), { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return routeError(error, 'network.peer-review-withdraw.failed');
  }
}
