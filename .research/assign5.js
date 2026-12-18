const fs = require('fs');
const DIR = 'C:/Users/sylaj/Documents/Qoder/2026-12-14/f5fc3738/.research';
const keyOf = (id) => Math.floor(Number(id) / 1000000);
function load(f) { try { const d = JSON.parse(fs.readFileSync(DIR + '/' + f, 'utf8')); return d.images || d; } catch (e) { return []; } }

const harvest = load('album_deep.json').concat(load('album_deep2.json'));
const byFile = new Map();
for (const i of harvest) if (i.mediaId && !byFile.has(i.file)) byFile.set(i.file, i);
const photos = [...byFile.values()].map((p) => ({ ...p, k: keyOf(p.mediaId) }));

const gathered = JSON.parse(fs.readFileSync(DIR + '/gathered.json', 'utf8'));
const posts = gathered.map((g) => ({ postId: g.pid, album: g.albumCount || 0, anchors: [], imgs: [] }));

// own photos = first distinct albumUris files that exist in the harvest
for (let i = 0; i < gathered.length; i++) {
  const g = gathered[i];
  const seen = new Set();
  for (const u of g.albumUris || []) {
    const f = u.split('?')[0].split('/').pop();
    if (seen.has(f)) continue;
    if (!byFile.has(f)) continue;
    seen.add(f);
    posts[i].anchors.push({ file: f, url: u, mediaId: byFile.get(f).mediaId, k: keyOf(byFile.get(f).mediaId) });
    if (posts[i].anchors.length >= 6) break;
  }
}

// assign every harvested photo to the post whose anchor set is nearest
for (const p of photos) {
  let best = null, bestD = Infinity;
  for (const q of posts) {
    if (!q.anchors.length) continue;
    for (const a of q.anchors) {
      const d = Math.abs(p.k - a.k);
      if (d < bestD) { bestD = d; best = q; }
    }
  }
  if (best) best.imgs.push({ ...p, d: bestD });
}

// trim each post to its album size (nearest anchors win)
const report = [];
for (const q of posts) {
  q.imgs.sort((a, b) => a.d - b.d);
  const keep = q.imgs.slice(0, q.album || q.imgs.length);
  const maxD = keep.length ? keep[keep.length - 1].d : -1;
  report.push({ postId: q.postId, album: q.album, got: keep.length, maxD, anchors: q.anchors.length });
  q.imgs = keep;
}
report.sort((a, b) => (b.maxD - a.maxD));
for (const r of report) console.log(r.maxD > 500 ? 'RISK' : 'ok  ', r.postId, 'album', r.album, 'got', r.got, 'maxD', r.maxD, 'anchors', r.anchors);
const tot = report.reduce((s, r) => s + r.got, 0);
console.log('TOTAL', tot, 'sumAlbum', report.reduce((s, r) => s + r.album, 0));

fs.writeFileSync(DIR + '/assigned.json', JSON.stringify({
  posts: posts.map((p) => ({ postId: p.postId, albumCount: p.album, images: p.imgs.map((i) => ({ file: i.file, url: i.url, mediaId: i.mediaId })) })),
}, null, 1));
