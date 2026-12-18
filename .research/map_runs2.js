const fs = require('fs');
const path = require('path');
const dir = __dirname;
const runs = require(path.join(dir, 'unassigned_runs.json'));
const assigned = require(path.join(dir, 'assigned.json')).posts;
const hits = JSON.parse(fs.readFileSync(path.join(dir, 'sweepK_hits.json'), 'utf8'));

// Build full run list: assigned runs (from assigned.json images) + unassigned runs
const allRuns = [];
for (const p of assigned) {
  const ks = p.images.map(i => Math.floor(Number(i.mediaId) / 1e6)).sort((a, b) => a - b);
  if (ks.length) allRuns.push({ kind: 'assigned', postId: p.postId, k0: ks[0], k1: ks[ks.length - 1], n: p.images.length, cnt: p.albumCount });
}
runs.forEach((r, i) => allRuns.push({ kind: 'unassigned', idx: i, k0: r.k0, k1: r.k1, n: r.n }));
allRuns.sort((a, b) => a.k0 - b.k0);
console.log('total runs', allRuns.length, 'assigned', allRuns.filter(r => r.kind === 'assigned').length, 'unassigned', allRuns.filter(r => r.kind === 'unassigned').length);

function findRun(k) {
  for (const r of allRuns) if (k >= r.k0 - 120 && k <= r.k1 + 120) return r;
  return null;
}

const out = [];
for (const h of hits) {
  const p = assigned.find(x => x.postId === h.postId);
  const photoKeys = h.mids.filter(m => m !== h.postId).map(m => Math.floor(Number(m) / 1e6)).sort((a, b) => a - b);
  if (!photoKeys.length) continue;
  const r = findRun(photoKeys[0]);
  const pKey = Math.floor(Number(h.postId) / 1e6);
  const off = r ? (photoKeys[0] - r.k0) : null;
  out.push({
    pid: h.postId, pk: pKey, firstMidKey: photoKeys[0], lastMidKey: photoKeys[photoKeys.length - 1],
    run: r ? (r.kind === 'assigned' ? 'A:' + r.postId : 'U:' + r.idx) : 'none',
    runK0: r ? r.k0 : null, runK1: r ? r.k1 : null, runN: r ? r.n : null,
    dToRunMax: r ? pKey - r.k1 : null, off: off,
    sameAsAssigned: r && r.kind === 'assigned' && r.postId === h.postId,
    cap: (h.cap || '').slice(0, 45)
  });
}
out.sort((a, b) => a.pk - b.pk);
console.log('\npid | run | dToRunMax | off | cap');
for (const o of out) console.log(`${o.pid} | ${o.run} | ${o.dToRunMax} | ${o.off} | ${o.cap}`);
const ok = out.filter(o => o.run === 'A:' + o.pid).length;
console.log('\nplugin-first-mid lands in own assigned run:', ok, '/', out.length);
console.log('lands in unassigned run:', out.filter(o => o.run.startsWith('U:')).length);
console.log('no run:', out.filter(o => o.run === 'none').length);
