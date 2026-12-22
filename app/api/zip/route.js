import fs from 'fs';
import path from 'path';
import archiver from 'archiver';
import { jobs, DL_DIR } from '../../../lib/downloader';

export async function GET(req) {
  const ids = (new URL(req.url).searchParams.get('ids') || '').split(',').filter(Boolean);
  const done = ids.map((id) => jobs.get(id)).filter((j) => j && j.status === 'done' && j.file);
  if (!done.length) return new Response('Abhi koi video ready nahi', { status: 404 });

  const zip = archiver('zip', { zlib: { level: 0 } });
  const chunks = [];
  zip.on('data', (c) => chunks.push(c));
  const finished = new Promise((resolve) => zip.on('end', resolve));
  done.forEach((j) => zip.file(path.join(DL_DIR, j.file), { name: j.file.replace(/^[a-f0-9]{8}_/, '') }));
  zip.finalize();
  await finished;

  return new Response(Buffer.concat(chunks), {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="super-app-videos.zip"',
    },
  });
}
