import { askProjectAssistant } from '../../../../../server/next/learning';
import { nextAiCapability } from '../../../../../server/next/ai';
import { readJson, routeError } from '../../../../../server/next/response';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    return Response.json(await askProjectAssistant(request, id, await readJson(request, 4096), nextAiCapability() !== null), {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (error) {
    return routeError(error, 'learning.project-assistant.failed');
  }
}
