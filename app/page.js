'use client';
import { useEffect, useRef, useState } from 'react';

const LABELS = {
  queued: '⏳ Line mein hai',
  downloading: '⬇ Download ho rahi hai',
  done: '✅ Ready',
  error: '❌',
};

export default function Home() {
  const [links, setLinks] = useState('');
  const [jobs, setJobs] = useState([]);
  const timer = useRef(null);

  const getLinks = () => links.split('\n').map((s) => s.trim()).filter(Boolean);
  const doneCount = jobs.filter((j) => j.status === 'done').length;

  async function downloadAll() {
    const urls = getLinks().slice(0, 50);
    if (!urls.length) { alert('Pehle links dalo'); return; }
    const res = await fetch('/api/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls }),
    });
    const data = await res.json();
    setJobs(data.jobs);
    clearInterval(timer.current);
    timer.current = setInterval(() => poll(data.jobs.map((j) => j.id)), 1500);
  }

  async function poll(ids) {
    const res = await fetch('/api/jobs?ids=' + ids.join(','));
    const data = await res.json();
    setJobs(data.jobs);
    if (!data.jobs.some((j) => j.status === 'queued' || j.status === 'downloading')) {
      clearInterval(timer.current);
    }
  }

  useEffect(() => () => clearInterval(timer.current), []);

  return (
    <main style={styles.body}>
      <div style={styles.wrap}>
        <h1 style={styles.h1}>⚡ Super <span style={{ color: '#38bdf8' }}>App</span></h1>
        <p style={styles.sub}>
          Bulk Video Downloader — YouTube / TikTok / Facebook ke <b>50 links tak</b> dalo
          (har link nayi line par), ek click mein saari download.
        </p>
        <div style={styles.card}>
          <textarea
            style={styles.textarea}
            value={links}
            onChange={(e) => setLinks(e.target.value)}
            placeholder={'https://www.youtube.com/watch?v=...\nhttps://www.tiktok.com/@user/video/...\nhttps://www.facebook.com/.../videos/...'}
          />
          <div style={styles.row}>
            <button style={styles.go} onClick={downloadAll}>⬇ Download All</button>
            {doneCount > 0 && (
              <button
                style={styles.zip}
                onClick={() => { window.location = '/api/zip?ids=' + jobs.map((j) => j.id).join(','); }}
              >
                📦 Sab ZIP mein download karo ({doneCount})
              </button>
            )}
            <span style={{ color: '#94a3b8', fontSize: 14 }}>
              {Math.min(getLinks().length, 50)} / 50 links
            </span>
          </div>
        </div>

        {jobs.map((j) => (
          <div key={j.id} style={styles.job}>
            <div style={styles.url}>{j.url}</div>
            {j.title && <div style={styles.title}>{j.title}</div>}
            <div style={styles.bar}>
              <div style={{ ...styles.fill, width: j.progress + '%' }} />
            </div>
            <div style={{ fontSize: 13, marginTop: 6, color: COLORS[j.status] }}>
              {LABELS[j.status]}
              {j.status === 'downloading' && ' ' + Math.floor(j.progress) + '%'}
              {j.status === 'error' && ' ' + j.error}
              {j.status === 'done' && (
                <> &nbsp;<a style={styles.dl} href={'/api/file/' + encodeURIComponent(j.file)}>Download karo</a></>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

const COLORS = { queued: '#facc15', downloading: '#facc15', done: '#4ade80', error: '#f87171' };

const styles = {
  body: { background: 'linear-gradient(135deg,#0f172a,#1e1b4b)', color: '#e2e8f0', minHeight: '100vh', padding: '32px 16px', fontFamily: "'Segoe UI',system-ui,sans-serif" },
  wrap: { maxWidth: 820, margin: '0 auto' },
  h1: { fontSize: 34, margin: 0 },
  sub: { color: '#94a3b8', margin: '6px 0 24px' },
  card: { background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.12)', borderRadius: 16, padding: 20 },
  textarea: { width: '100%', height: 180, background: '#0b1220', color: '#e2e8f0', border: '1px solid #334155', borderRadius: 12, padding: 14, fontSize: 14, resize: 'vertical', boxSizing: 'border-box' },
  row: { display: 'flex', gap: 12, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' },
  go: { border: 0, borderRadius: 10, padding: '13px 26px', fontSize: 16, fontWeight: 700, cursor: 'pointer', background: 'linear-gradient(90deg,#0ea5e9,#6366f1)', color: '#fff' },
  zip: { border: 0, borderRadius: 10, padding: '13px 26px', fontSize: 16, fontWeight: 700, cursor: 'pointer', background: '#16a34a', color: '#fff' },
  job: { background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 12, padding: 14, marginTop: 12 },
  url: { fontSize: 13, color: '#94a3b8', wordBreak: 'break-all' },
  title: { fontWeight: 600, marginTop: 4, wordBreak: 'break-all' },
  bar: { height: 8, background: '#1e293b', borderRadius: 99, marginTop: 10, overflow: 'hidden' },
  fill: { height: '100%', background: 'linear-gradient(90deg,#0ea5e9,#22c55e)', transition: 'width .4s' },
  dl: { color: '#38bdf8', fontWeight: 700, textDecoration: 'none' },
};
