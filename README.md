# ⚡ Super App — Bulk Video Downloader (Next.js)

Super app ka pehla feature: **Bulk Video Download**. YouTube / TikTok / Facebook ke 50 links tak dalo, ek click mein saari download, phir sab ek ZIP mein bhi mil jayengi.

Stack: **Next.js (App Router) + React**, API routes backend mein, download engine yt-dlp.

## Chalana kese hai (apne PC par)

1. Node.js install ho
2. yt-dlp install karo:
   ```
   pip install yt-dlp
   ```
   Aur ffmpeg bhi chahiye (best quality video+audio jodne ke liye): https://ffmpeg.org/download.html
3. Is folder mein:
   ```
   npm install
   npm run dev
   ```
4. Browser mein kholo: http://localhost:3000

## Structure

- `app/page.js` — UI (links box, progress bars, ZIP button)
- `app/api/download/route.js` — links le kar jobs shuru karta hai
- `app/api/jobs/route.js` — progress check
- `app/api/file/[name]/route.js` — ek video download
- `app/api/zip/route.js` — saari ready videos ek ZIP mein
- `lib/downloader.js` — yt-dlp queue (ek waqt mein 3 download)

## Note

Sirf apni ya ijazat wali videos download karo. Dusro ki videos dobara upload karne par copyright claim / strike lag sakta hai.
