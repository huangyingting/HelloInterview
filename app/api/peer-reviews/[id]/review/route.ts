import { submitPeerReview } from '../../../../../server/next/network';
import { readJson, routeError } from '../../../../../server/next/response';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    return Response.json(await submitPeerReview(request, id, await readJson(request, 16384)), { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return routeError(error, 'network.peer-review-submit.failed');
  }
}
