# ⚡ Super App — Bulk Video Downloader

Pehla feature: **Bulk Video Download**. YouTube / TikTok / Facebook ke 50 links tak dalo, ek click mein saari download, phir sab ek ZIP mein bhi mil jayengi.

## Chalana kese hai (apne PC par)

1. Node.js install ho (tumhare paas hai)
2. Python ke saath yt-dlp install karo:
   ```
   pip install yt-dlp
   ```
   Aur ffmpeg bhi chahiye (best quality video+audio jodne ke liye): https://ffmpeg.org/download.html
3. Is folder mein:
   ```
   npm install
   npm start
   ```
4. Browser mein kholo: http://localhost:4000

## Features

- 50 links tak ek saath (har link nayi line par)
- Ek waqt mein 3 videos download (server par bojh nahi parta), baqi line mein
- Har video ki live progress bar
- Best quality MP4 (video + audio merge)
- Har video alag download, ya **sab ek ZIP** mein
- Fail honay wali video par wajah likhi ati hai, baqi chalti rehti hain

## Note

Sirf apni ya ijazat wali videos download karo. Dusro ki videos dobara upload karne par copyright claim / strike lag sakta hai.
