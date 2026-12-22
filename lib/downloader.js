// Bulk download engine: yt-dlp queue, 3 parallel, progress tracking.
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export const DL_DIR = path.join(process.cwd(), 'downloads');
fs.mkdirSync(DL_DIR, { recursive: true });

// survive hot-reload in dev
const g = globalThis;
if (!g.__jobs) { g.__jobs = new Map(); g.__queue = []; g.__running = 0; }
export const jobs = g.__jobs;
const queue = g.__queue;
const MAX_PARALLEL = 3;

function ytdlpCmd() {
  const local = path.join(process.cwd(), '.pylibs', 'bin', 'yt-dlp');
  return fs.existsSync(local) ? local : 'yt-dlp';
}

function next() {
  while (g.__running < MAX_PARALLEL && queue.length) runJob(queue.shift());
}
function finish(job, error) { job.status = 'error'; job.error = error; g.__running--; next(); }

function runJob(job) {
  g.__running++;
  job.status = 'downloading';
  const out = path.join(DL_DIR, job.id + '_%(title).80s.%(ext)s');
  const args = [
    '--no-playlist', '--newline', '--no-warnings',
    '-f', 'bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b',
    '--merge-output-format', 'mp4',
    '-o', out, job.url,
  ];
  const proc = spawn(ytdlpCmd(), args, {
    env: { ...process.env, PYTHONPATH: path.join(process.cwd(), '.pylibs') },
  });
  let err = '';
  proc.stdout.on('data', (d) => {
    const text = d.toString();
    const m = text.match(/\[download\]\s+([\d.]+)%/);
    if (m) job.progress = Math.min(99, parseFloat(m[1]));
  });
  proc.stderr.on('data', (d) => { err += d.toString(); });
  proc.on('error', (e) => finish(job, 'yt-dlp nahi mila. Pehle install karo: pip install yt-dlp (' + e.message + ')'));
  proc.on('close', (code) => {
    if (code === 0) {
      const files = fs.readdirSync(DL_DIR).filter((f) => f.startsWith(job.id + '_'));
      if (files.length) { job.file = files[0]; job.title = files[0].slice(job.id.length + 1); }
      job.progress = 100; job.status = 'done'; g.__running--; next();
    } else {
      finish(job, (err.trim().split('\n').pop() || 'Download fail ho gaya').slice(0, 300));
    }
  });
}

export function createJobs(urls) {
  const created = urls.slice(0, 50).map((url) => {
    const job = { id: crypto.randomBytes(4).toString('hex'), url, status: 'queued', progress: 0, title: '', file: '', error: '' };
    jobs.set(job.id, job); queue.push(job); return job;
  });
  next();
  return created;
}
