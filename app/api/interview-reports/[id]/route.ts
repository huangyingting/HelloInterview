import { deleteInterviewReport, updateInterviewOutcome } from '../../../../server/next/network';
import { readJson, routeError } from '../../../../server/next/response';

const headers = { 'Cache-Control': 'private, no-store' };

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    return Response.json(await updateInterviewOutcome(request, id, await readJson(request, 1024)), { headers });
  } catch (error) {
    return routeError(error, 'network.interview-report-update.failed');
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    return Response.json(await deleteInterviewReport(request, id), { headers });
  } catch (error) {
    return routeError(error, 'network.interview-report-delete.failed');
  }
}
