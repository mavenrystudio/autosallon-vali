const fs = require('fs');
const path = require('path');
const dir = __dirname;
const runs = require(path.join(dir, 'unassigned_runs.json'));
const assigned = require(path.join(dir, 'assigned.json')).posts;
const hits = JSON.parse(fs.readFileSync(path.join(dir, 'sweepK_hits.json'), 'utf8'));

const allRuns = [];
for (const p of assigned) {
  const ks = p.images.map(i => Math.floor(Number(i.mediaId) / 1e6)).sort((a, b) => a - b);
  if (ks.length) allRuns.push({ kind: 'A', id: p.postId, k0: ks[0], k1: ks[ks.length - 1], n: p.images.length });
}
runs.forEach((r, i) => allRuns.push({ kind: 'U', id: i, k0: r.k0, k1: r.k1, n: r.n }));
allRuns.sort((a, b) => a.k0 - b.k0);

const targets = ['122142029468480060', '122142868598480060', '122143434362480060', '122162803892480060'];
for (const t of targets) {
  const h = hits.find(x => x.postId === t);
  const keys = h.mids.filter(m => m !== t).map(m => Math.floor(Number(m) / 1e6)).sort((a, b) => a - b);
  console.log('\n== post', t, 'postKey', Math.floor(Number(t) / 1e6), 'midKeys', keys[0], '..', keys[keys.length - 1]);
  const near = allRuns.filter(r => Math.abs(r.k0 - keys[0]) < 3000000).slice(0, 6);
  near.forEach(r => console.log('   run', r.kind, r.id, 'k0', r.k0, 'k1', r.k1, 'n', r.n, 'deltaToFirstMid', keys[0] - r.k0));
}

console.log('\n--- run boundary listing (first 12 runs) ---');
allRuns.slice(0, 12).forEach(r => console.log(r.kind, r.id, r.k0, r.k1, 'n=' + r.n, 'gap=' + (r.k0 - (allRuns[allRuns.indexOf(r) - 1] ? allRuns[allRuns.indexOf(r) - 1].k1 : r.k0))));

console.log('\n--- gaps between consecutive runs (key units) ---');
const gaps = [];
for (let i = 1; i < allRuns.length; i++) gaps.push(allRuns[i].k0 - allRuns[i - 1].k1);
gaps.sort((a, b) => a - b);
console.log('min', gaps[0], 'p25', gaps[Math.floor(gaps.length * 0.25)], 'median', gaps[Math.floor(gaps.length / 2)], 'p75', gaps[Math.floor(gaps.length * 0.75)], 'max', gaps[gaps.length - 1]);
