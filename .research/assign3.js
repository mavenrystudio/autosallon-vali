const fs = require('fs');
const DIR = 'C:/Users/sylaj/Documents/Qoder/2026-12-14/f5fc3738/.research';
const keyOf = (id) => Math.floor(Number(id) / 1000000);

function load(f) { try { const d = JSON.parse(fs.readFileSync(DIR + '/' + f, 'utf8')); return d.images || d; } catch (e) { return []; } }
const harvest = load('album_deep.json').concat(load('album_deep2.json'));
const gathered = JSON.parse(fs.readFileSync(DIR + '/gathered.json', 'utf8'));

const byFile = new Map();
for (const i of harvest) { if (i.mediaId && !byFile.has(i.file)) byFile.set(i.file, i); }
const photos = [...byFile.values()];

const posts = gathered.map((g) => ({ postId: g.pid, key: keyOf(g.pid), album: g.albumCount || 0, photos: [] }));

for (const p of photos) {
  const k = keyOf(p.mediaId);
  let best = null, bestD = Infinity;
  for (const q of posts) {
    const d = Math.abs(k - q.key);
    if (d < bestD) { bestD = d; best = q; }
  }
  if (best && bestD <= 6000) best.photos.push(p);
}

// keep the N closest when we have more than the album count
for (const p of posts) {
  if (p.album && p.photos.length > p.album) {
    p.photos.sort((a, b) => Math.abs(keyOf(a.mediaId) - p.key) - Math.abs(keyOf(b.mediaId) - p.key));
    p.photos = p.photos.slice(0, p.album);
  }
}

// guarantee the 5 known own photos from each post page payload
for (const g of gathered) {
  const p = posts.find((x) => x.postId === g.pid);
  const pk = keyOf(g.pid);
  const have = new Set(p.photos.map((i) => i.file));
  for (const u of g.albumUris || []) {
    const f = u.split('?')[0].split('/').pop();
    const m = f.match(/^(\d+)_(\d+)_/);
    if (!m) continue;
    if (Math.abs(keyOf(m[2]) - pk) > 3000) continue;
    if (have.has(f)) continue;
    have.add(f);
    p.photos.push({ file: f, url: u, mediaId: m[2] });
  }
  p.photos.sort((a, b) => String(a.mediaId).localeCompare(String(b.mediaId)));
}

let tot = 0, full = 0;
for (const p of posts) {
  tot += p.photos.length;
  const ok = p.album ? p.photos.length >= p.album : p.photos.length > 0;
  if (ok) full++;
  console.log(ok ? 'FULL ' : (p.photos.length ? 'PART ' : 'MISS '), p.postId, 'album', p.album, 'got', p.photos.length);
}
console.log('TOTAL', tot, 'full', full, '/', posts.length);

fs.writeFileSync(DIR + '/assigned.json', JSON.stringify({
  posts: posts.map((p) => ({ postId: p.postId, albumCount: p.album, images: p.photos })),
}, null, 1));
