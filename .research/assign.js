const fs = require('fs');
const DIR = 'C:/Users/sylaj/Documents/Qoder/2026-12-14/f5fc3738/.research';

const keyOf = (id) => Math.floor(Number(id) / 1000000); // strip trailing '480060'

function loadHarvest(file) {
  try {
    const d = JSON.parse(fs.readFileSync(DIR + '/' + file, 'utf8'));
    return d.images || d;
  } catch (e) { return []; }
}

const harvest = loadHarvest('album_deep.json').concat(loadHarvest('album_deep2.json'));
const gathered = JSON.parse(fs.readFileSync(DIR + '/gathered.json', 'utf8'));

// known own photos per post (from the post page album payload)
const known = new Map();
for (const g of gathered) {
  const pk = keyOf(g.pid);
  const list = [];
  for (const u of g.albumUris || []) {
    const f = u.split('?')[0].split('/').pop();
    const m = f.match(/^(\d+)_(\d+)_/);
    if (!m) continue;
    const off = keyOf(m[2]) - pk;
    if (off >= -60000 && off <= 60000) list.push({ off, file: m[2], url: u });
  }
  known.set(g.pid, list);
}

// offsets per post
const offs = new Map();
for (const g of gathered) {
  const l = known.get(g.pid) || [];
  const o = l.map((x) => x.off);
  offs.set(g.pid, { min: o.length ? Math.min(...o) : 0, max: o.length ? Math.max(...o) : 0, n: o.length });
}
console.log('offset spread sample:');
[...offs.entries()].slice(0, 12).forEach(([k, v]) => console.log(' ', k, 'min', v.min, 'max', v.max, 'n', v.n));

// assign harvest photos to posts
const assigned = new Map();
gathered.forEach((g) => { assigned.set(g.pid, new Map()); });
const unassigned = [];

for (const img of harvest) {
  if (!img.mediaId) continue;
  const mk = keyOf(img.mediaId);
  let best = null, bestD = Infinity;
  for (const [pid, r] of offs) {
    if (mk < r.min || mk > r.max) continue;
    const pk = keyOf(pid);
    const d = Math.abs(mk - pk);
    if (d < bestD) { bestD = d; best = pid; }
  }
  if (!best) { unassigned.push(img); continue; }
  const m = assigned.get(best);
  if (!m.has(img.file)) m.set(img.file, img);
}

let tot = 0, full = 0;
const rows = [];
for (const g of gathered) {
  const m = assigned.get(g.pid);
  const cnt = m.size;
  tot += cnt;
  const ok = g.albumCount ? cnt >= g.albumCount : cnt > 0;
  if (ok) full++;
  rows.push({ pid: g.pid, album: g.albumCount, got: cnt, ok });
}
rows.forEach((r) => console.log(r.ok ? 'FULL ' : (r.got ? 'PART ' : 'MISS '), r.pid, 'album', r.album, 'got', r.got));
console.log('TOTAL assigned', tot, '| full', full, '/', rows.length, '| unassigned photos', unassigned.length);

fs.writeFileSync(DIR + '/assigned.json', JSON.stringify({
  posts: gathered.map((g) => ({
    postId: g.pid,
    albumCount: g.albumCount,
    images: [...assigned.get(g.pid).values()].map((i) => ({ file: i.file, url: i.url, mediaId: i.mediaId })),
  })),
}, null, 1));
