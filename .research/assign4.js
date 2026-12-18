const fs = require('fs');
const DIR = 'C:/Users/sylaj/Documents/Qoder/2026-12-14/f5fc3738/.research';
const keyOf = (id) => Math.floor(Number(id) / 1000000);
function load(f) { try { const d = JSON.parse(fs.readFileSync(DIR + '/' + f, 'utf8')); return d.images || d; } catch (e) { return []; } }

const harvest = load('album_deep.json').concat(load('album_deep2.json'));
const byFile = new Map();
for (const i of harvest) if (i.mediaId && !byFile.has(i.file)) byFile.set(i.file, i);
const photos = [...byFile.values()].map((p) => ({ ...p, k: keyOf(p.mediaId) })).sort((a, b) => a.k - b.k);

const runs = [];
let cur = [];
for (const p of photos) {
  if (cur.length && p.k - cur[cur.length - 1].k > 400) { runs.push(cur); cur = []; }
  cur.push(p);
}
if (cur.length) runs.push(cur);
const runOf = new Map();
runs.forEach((r, idx) => r.forEach((p) => runOf.set(p.file, idx)));

const gathered = JSON.parse(fs.readFileSync(DIR + '/gathered.json', 'utf8'));
const posts = [];

for (const g of gathered) {
  const anchors = [];
  for (const u of g.albumUris || []) {
    const f = u.split('?')[0].split('/').pop();
    const m = f.match(/^(\d+)_(\d+)_/);
    if (!m) continue;
    if (!/480060$/.test(m[2])) continue;
    if (!byFile.has(f)) continue;
    anchors.push({ file: f, url: u, mediaId: m[2] });
  }
  const votes = new Map();
  for (const a of anchors) {
    const ri = runOf.get(a.file);
    if (ri === undefined) continue;
    votes.set(ri, (votes.get(ri) || 0) + 1);
  }
  let bestRun = null, bestVotes = 0;
  for (const [ri, v] of votes) if (v > bestVotes) { bestVotes = v; bestRun = ri; }
  const imgs = bestRun !== null ? runs[bestRun].slice() : [];
  // guarantee the post payload's own photos are included (some may sit outside the run)
  const have = new Set(imgs.map((i) => i.file));
  for (const a of anchors) if (!have.has(a.file)) { have.add(a.file); imgs.push({ file: a.file, url: a.url, mediaId: a.mediaId }); }
  imgs.sort((a, b) => keyOf(a.mediaId) - keyOf(b.mediaId));
  posts.push({ postId: g.pid, albumCount: g.albumCount || 0, images: imgs });
}

let tot = 0, full = 0, extra = 0;
for (const p of posts) {
  tot += p.images.length;
  const d = p.images.length - p.albumCount;
  if (p.albumCount && p.images.length >= p.albumCount) full++;
  if (d > 0) extra += d;
  console.log(d === 0 ? 'EXACT' : (d > 0 ? 'OVER ' : 'UNDER'), p.postId, 'album', p.albumCount, 'got', p.images.length, 'run', bestRunOf(posts, p));
}
console.log('TOTAL', tot, 'full', full, '/', posts.length, 'extra', extra);
function bestRunOf(all, p) { return p._run; }
fs.writeFileSync(DIR + '/assigned.json', JSON.stringify({
  posts: posts.map((p) => ({ postId: p.postId, albumCount: p.albumCount, images: p.images.map((i) => ({ file: i.file, url: i.url, mediaId: i.mediaId })) })),
}, null, 1));
