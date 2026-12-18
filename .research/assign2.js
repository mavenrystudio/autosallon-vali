const fs = require('fs');
const DIR = 'C:/Users/sylaj/Documents/Qoder/2026-12-14/f5fc3738/.research';
const keyOf = (id) => Math.floor(Number(id) / 1000000);

function load(f) { try { const d = JSON.parse(fs.readFileSync(DIR + '/' + f, 'utf8')); return d.images || d; } catch (e) { return []; } }
const harvest = load('album_deep.json').concat(load('album_deep2.json'));
const gathered = JSON.parse(fs.readFileSync(DIR + '/gathered.json', 'utf8'));

// unique photos
const byFile = new Map();
for (const i of harvest) {
  if (!i.mediaId) continue;
  if (!byFile.has(i.file)) byFile.set(i.file, i);
}
const photos = [...byFile.values()];
console.log('unique photos', photos.length);

// cluster by key gaps
const sorted = photos.slice().sort((a, b) => keyOf(a.mediaId) - keyOf(b.mediaId));
const clusters = [];
let cur = [sorted[0]];
for (let i = 1; i < sorted.length; i++) {
  const gap = keyOf(sorted[i].mediaId) - keyOf(sorted[i - 1].mediaId);
  if (gap > 60) { clusters.push(cur); cur = []; }
  cur.push(sorted[i]);
}
if (cur.length) clusters.push(cur);
console.log('clusters', clusters.length);

// assign each cluster to nearest post key
const posts = gathered.map((g) => ({ pid: g.pid, key: keyOf(g.pid), album: g.albumCount, photos: [] }));
const clusterInfo = clusters.map((c) => ({
  k0: keyOf(c[0].mediaId), k1: keyOf(c[c.length - 1].mediaId), n: c.length, c,
})).filter((c) => c.n >= 3);
console.log('clusters with >=3 photos', clusterInfo.length);

const unmatchedClusters = [];
for (const cl of clusterInfo) {
  let best = null, bestD = Infinity;
  for (const p of posts) {
    const d = Math.min(Math.abs(cl.k0 - p.key), Math.abs(cl.k1 - p.key));
    if (d < bestD) { bestD = d; best = p; }
  }
  if (best && bestD <= 5000) best.photos.push(...cl.c);
  else unmatchedClusters.push(cl);
}
console.log('unmatched clusters', unmatchedClusters.length, unmatchedClusters.slice(0, 10).map((c) => c.k0 + '-' + c.k1 + ':' + c.n).join(' '));

let tot = 0, full = 0;
posts.forEach((p) => {
  tot += p.photos.length;
  const ok = p.album ? p.photos.length >= p.album : p.photos.length > 0;
  if (ok) full++;
  console.log(ok ? 'FULL ' : (p.photos.length ? 'PART ' : 'MISS '), p.pid, 'album', p.album, 'got', p.photos.length);
});
console.log('TOTAL', tot, 'full', full, '/', posts.length);

fs.writeFileSync(DIR + '/assigned.json', JSON.stringify({
  posts: posts.map((p) => ({ postId: p.pid, albumCount: p.album, images: p.photos.map((i) => ({ file: i.file, url: i.url, mediaId: i.mediaId })) })),
  unmatched: unmatchedClusters.map((c) => ({ k0: c.k0, k1: c.k1, n: c.n })),
}, null, 1));
