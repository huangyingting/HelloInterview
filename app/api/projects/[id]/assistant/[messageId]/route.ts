import { enqueueManagedAi } from '../../../../../../server/next/ai';
import { readJson, routeError } from '../../../../../../server/next/response';

/** Queues the managed AI reply for one recorded assistant request; the reply is published into the project log. */
export async function POST(request: Request, context: { params: Promise<{ messageId: string }> }) {
  try {
    const { messageId } = await context.params;
    return Response.json(await enqueueManagedAi(request, 'tutor', messageId, await readJson(request, 4096)), {
      status: 202,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (error) {
    return routeError(error, 'learning.project-assistant-reply.failed');
  }
}
