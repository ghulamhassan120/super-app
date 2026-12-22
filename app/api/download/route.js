import { createJobs } from '../../../lib/downloader';

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const urls = (body.urls || []).map((u) => String(u).trim()).filter(Boolean).slice(0, 50);
  if (!urls.length) return Response.json({ error: 'Kam se kam 1 link dalo' }, { status: 400 });
  return Response.json({ jobs: createJobs(urls) });
}
