const fs = require('fs');
const path = require('path');
const DIR = 'C:/Users/sylaj/Documents/Qoder/2026-12-14/f5fc3738/.research';

const albums = JSON.parse(fs.readFileSync(path.join(DIR, 'albums.json'), 'utf8'));
const gathered = JSON.parse(fs.readFileSync(path.join(DIR, 'gathered.json'), 'utf8'));

function decodeUnicode(s) {
  if (!s) return s;
  return s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

const out = [];
for (const g of gathered) {
  const pid = g.pid;
  const p9 = parseInt(pid.slice(0, 9), 10);
  const rec = albums[pid] || { images: [], albumCount: g.albumCount };
  const own = (rec.images || [])
    .filter((i) => i.mediaId && Math.abs(parseInt(String(i.mediaId).slice(0, 9), 10) - p9) <= 3)
    .filter((i) => /\.(jpg|jpeg|png)$/i.test(i.file));
  // dedupe by file, keep best area
  const best = new Map();
  for (const i of own) {
    const cur = best.get(i.file);
    if (!cur || (i.area || 0) > (cur.area || 0)) best.set(i.file, i);
  }
  const images = [...best.values()].sort((a, b) => String(a.mediaId).localeCompare(String(b.mediaId)));

  out.push({
    postId: pid,
    permalink: 'https://www.facebook.com/61564401827268/posts/' + pid + '/',
    pfbid: g.pfbid || null,
    createdAt: g.creation_time ? new Date(g.creation_time * 1000).toISOString() : null,
    albumCount: g.albumCount || null,
    imageCount: images.length,
    caption: decodeUnicode(g.caption),
    images: images.map((i) => ({ file: i.file, url: i.url, mediaId: i.mediaId })),
  });
}

fs.writeFileSync(path.join(DIR, 'posts_manifest.json'), JSON.stringify(out, null, 1));

let tot = 0;
for (const p of out) {
  tot += p.imageCount;
  const flag = p.albumCount && p.imageCount >= p.albumCount ? 'OK ' : (p.imageCount ? 'PART' : 'MISS');
  console.log(flag, p.postId, (p.createdAt || '').slice(0, 10), 'album', p.albumCount, 'got', p.imageCount, '|', String(p.caption || '').replace(/\n/g, ' / ').slice(0, 80));
}
console.log('TOTAL images', tot, 'posts', out.length);
