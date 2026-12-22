import { jobs } from '../../../lib/downloader';

export async function GET(req) {
  const ids = (new URL(req.url).searchParams.get('ids') || '').split(',').filter(Boolean);
  return Response.json({ jobs: ids.map((id) => jobs.get(id)).filter(Boolean) });
}
