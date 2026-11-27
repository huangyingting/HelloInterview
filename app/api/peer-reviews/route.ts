import { peerReviews, requestPeerReview } from '../../../server/next/network';
import { readJson, routeError } from '../../../server/next/response';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };

export async function GET(request: Request) {
  try {
    return Response.json(await peerReviews(request), { headers });
  } catch (error) {
    return routeError(error, 'network.peer-reviews.failed');
  }
}

export async function POST(request: Request) {
  try {
    return Response.json(await requestPeerReview(request, await readJson(request, 1024)), { headers });
  } catch (error) {
    return routeError(error, 'network.peer-review-request.failed');
  }
}
