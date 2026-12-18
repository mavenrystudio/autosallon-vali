const fs = require('fs');
const DIR = 'C:/Users/sylaj/Documents/Qoder/2026-12-14/f5fc3738/.research';
const keyOf = (id) => Math.floor(Number(id) / 1000000);
function load(f) { try { const d = JSON.parse(fs.readFileSync(DIR + '/' + f, 'utf8')); return d.images || d; } catch (e) { return []; } }

const harvest = load('album_deep.json').concat(load('album_deep2.json'));
const byFile = new Map();
for (const i of harvest) if (i.mediaId && !byFile.has(i.file)) byFile.set(i.file, i);
const photos = [...byFile.values()].map((p) => ({ ...p, k: keyOf(p.mediaId) }));

const gathered = JSON.parse(fs.readFileSync(DIR + '/gathered.json', 'utf8'));
const posts = [];

for (const g of gathered) {
  const seen = new Set();
  const cand = [];
  for (const u of g.albumUris || []) {
    const f = u.split('?')[0].split('/').pop();
    const m = f.match(/^(\d+)_(\d+)_/);
    if (!m) continue;
    if (!/480060$/.test(m[2])) continue;
    if (seen.has(f)) continue;
    seen.add(f);
    if (!byFile.has(f)) continue;
    cand.push({ file: f, url: u, mediaId: byFile.get(f).mediaId, k: keyOf(byFile.get(f).mediaId) });
    if (cand.length >= 12) break;
  }
  // pick the densest anchor cluster (spacing <= 2000)
  cand.sort((a, b) => a.k - b.k);
  let best = [];
  for (const c of cand) {
    const grp = best.length && c.k - best[best.length - 1].k <= 2000 ? best : best.slice();
    grp.push(c);
    best = grp;
  }
  let bestGrp = [], bestSize = 0;
  for (let i = 0; i < cand.length; i++) {
    const grp = cand.filter((c) => Math.abs(c.k - cand[i].k) <= 2000);
    if (grp.length > bestSize) { bestSize = grp.length; bestGrp = grp; }
  }
  posts.push({ postId: g.pid, album: g.albumCount || 0, anchors: bestGrp, imgs: [] });
}

for (const p of photos) {
  let best = null, bestD = Infinity;
  for (const q of posts) {
    for (const a of q.anchors) {
      const d = Math.abs(p.k - a.k);
      if (d < bestD) { bestD = d; best = q; }
    }
  }
  if (best) best.imgs.push({ ...p, d: bestD });
}

const report = [];
for (const q of posts) {
  q.imgs.sort((a, b) => a.d - b.d);
  q.imgs = q.imgs.slice(0, q.album || q.imgs.length);
  const ks = q.imgs.map((i) => i.k);
  const maxGap = ks.length > 1 ? Math.max(...ks.slice(1).map((k, i) => k - ks[i])) : 0;
  report.push({ postId: q.postId, album: q.album, got: q.imgs.length, maxD: q.imgs.length ? q.imgs[q.imgs.length - 1].d : -1, maxGap });
}
report.sort((a, b) => (b.maxD - a.maxD));
for (const r of report) console.log(r.maxD > 600 ? 'RISK' : 'ok  ', r.postId, 'album', r.album, 'got', r.got, 'maxD', r.maxD, 'maxGap', r.maxGap);
console.log('TOTAL', report.reduce((s, r) => s + r.got, 0), 'sumAlbum', report.reduce((s, r) => s + r.album, 0));

fs.writeFileSync(DIR + '/assigned.json', JSON.stringify({
  posts: posts.map((p) => ({ postId: p.postId, albumCount: p.album, images: p.imgs.map((i) => ({ file: i.file, url: i.url, mediaId: i.mediaId })) })),
}, null, 1));
