import { productMetrics } from '../../../../server/next/network';
import { routeError } from '../../../../server/next/response';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    return Response.json(await productMetrics(request), { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return routeError(error, 'network.product-metrics.failed');
  }
}
