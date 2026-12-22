// Super App — Bulk Video Downloader
// Paste up to 50 YouTube / TikTok / Facebook links, download all in one click.
// Engine: yt-dlp (pip install yt-dlp) + ffmpeg for merging best video+audio.
const express = require('express');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const archiver = require('archiver');

const app = express();
const PORT = process.env.PORT || 4000;
const DL_DIR = path.join(__dirname, 'downloads');
fs.mkdirSync(DL_DIR, { recursive: true });
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// jobs: id -> { id, url, status, progress, title, file, error }
const jobs = new Map();
let running = 0;
const MAX_PARALLEL = 3;
const queue = [];

function ytdlpCmd() {
  // Prefer a locally bundled copy (./.pylibs/bin/yt-dlp), else system yt-dlp.
  const local = path.join(__dirname, '.pylibs', 'bin', 'yt-dlp');
  return fs.existsSync(local) ? local : 'yt-dlp';
}

function runJob(job) {
  running++;
  job.status = 'downloading';
  const out = path.join(DL_DIR, job.id + '_%(title).80s.%(ext)s');
  const args = [
    '--no-playlist', '--newline', '--no-warnings',
    '-f', 'bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b',
    '--merge-output-format', 'mp4',
    '-o', out, job.url,
  ];
  const proc = spawn(ytdlpCmd(), args, { env: { ...process.env, PYTHONPATH: path.join(__dirname, '.pylibs') } });
  let err = '';
  proc.stdout.on('data', (d) => {
    const text = d.toString();
    const m = text.match(/\[download\]\s+([\d.]+)%/);
    if (m) job.progress = Math.min(99, parseFloat(m[1]));
    const dest = text.match(/Destination:\s+(.+)/) || text.match(/Merging formats into "(.+)"/);
    if (dest) job.file = path.basename(dest[1].trim());
  });
  proc.stderr.on('data', (d) => { err += d.toString(); });
  proc.on('error', (e) => finish(job, 'yt-dlp nahi mila. Pehle install karo: pip install yt-dlp (' + e.message + ')'));
  proc.on('close', (code) => {
    if (code === 0) {
      // find the produced file
      const files = fs.readdirSync(DL_DIR).filter((f) => f.startsWith(job.id + '_'));
      if (files.length) { job.file = files[0]; job.title = files[0].slice(job.id.length + 1); }
      job.progress = 100; job.status = 'done'; running--; next();
    } else {
      finish(job, (err.trim().split('\n').pop() || 'Download fail ho gaya').slice(0, 300));
    }
  });
}
function finish(job, error) { job.status = 'error'; job.error = error; running--; next(); }
function next() { while (running < MAX_PARALLEL && queue.length) runJob(queue.shift()); }

// POST /api/download  { urls: [...] }  (max 50)
app.post('/api/download', (req, res) => {
  const urls = (req.body.urls || []).map((u) => String(u).trim()).filter(Boolean).slice(0, 50);
  if (!urls.length) return res.status(400).json({ error: 'Kam se kam 1 link dalo' });
  const created = urls.map((url) => {
    const job = { id: crypto.randomBytes(4).toString('hex'), url, status: 'queued', progress: 0, title: '', file: '', error: '' };
    jobs.set(job.id, job); queue.push(job); return job;
  });
  next();
  res.json({ jobs: created });
});

// GET /api/jobs?ids=a,b,c
app.get('/api/jobs', (req, res) => {
  const ids = String(req.query.ids || '').split(',').filter(Boolean);
  res.json({ jobs: ids.map((id) => jobs.get(id)).filter(Boolean) });
});

// GET /api/file/:name  single video
app.get('/api/file/:name', (req, res) => {
  const name = path.basename(req.params.name);
  const file = path.join(DL_DIR, name);
  if (!fs.existsSync(file)) return res.status(404).send('File nahi mili');
  res.download(file, name.replace(/^[a-f0-9]{8}_/, ''));
});

// GET /api/zip?ids=a,b,c  all done videos in one zip
app.get('/api/zip', (req, res) => {
  const ids = String(req.query.ids || '').split(',').filter(Boolean);
  const done = ids.map((id) => jobs.get(id)).filter((j) => j && j.status === 'done' && j.file);
  if (!done.length) return res.status(404).send('Abhi koi video ready nahi');
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', 'attachment; filename="super-app-videos.zip"');
  const zip = archiver('zip', { zlib: { level: 0 } }); // store only: videos already compressed
  zip.pipe(res);
  done.forEach((j) => zip.file(path.join(DL_DIR, j.file), { name: j.file.replace(/^[a-f0-9]{8}_/, '') }));
  zip.finalize();
});

app.listen(PORT, () => console.log('Super App chal raha hai: http://localhost:' + PORT));
