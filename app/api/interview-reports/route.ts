import { createInterviewReport, interviewReports } from '../../../server/next/network';
import { readJson, routeError } from '../../../server/next/response';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };

export async function GET(request: Request) {
  try {
    return Response.json(await interviewReports(request), { headers });
  } catch (error) {
    return routeError(error, 'network.interview-reports.failed');
  }
}

export async function POST(request: Request) {
  try {
    return Response.json(await createInterviewReport(request, await readJson(request, 4096)), { headers });
  } catch (error) {
    return routeError(error, 'network.interview-report-create.failed');
  }
}
