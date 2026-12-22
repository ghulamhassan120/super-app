import fs from 'fs';
import path from 'path';
import { DL_DIR } from '../../../../lib/downloader';

export async function GET(req, { params }) {
  const { name } = await params;
  const safe = path.basename(decodeURIComponent(name));
  const file = path.join(DL_DIR, safe);
  if (!fs.existsSync(file)) return new Response('File nahi mili', { status: 404 });
  const data = fs.readFileSync(file);
  return new Response(data, {
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Disposition': `attachment; filename="${safe.replace(/^[a-f0-9]{8}_/, '')}"`,
    },
  });
}
