const fs = require('fs');
const path = require('path');
const dir = __dirname;
const runs = require(path.join(dir, 'unassigned_runs.json'));
const assigned = require(path.join(dir, 'assigned.json')).posts;

// media id -> run index (unassigned runs)
const midToRun = new Map();
for (let i = 0; i < runs.length; i++) {
  // runs only carry first/k1; rebuild the full id list from assigned+album data is not possible here,
  // so instead record the range of keys.
}
// build key ranges
const rangeOf = (r) => [r.k0, r.k1];
function runOfKey(k) {
  for (let i = 0; i < runs.length; i++) { const [a, b] = rangeOf(runs[i]); if (k >= a && k <= b) return i; }
  return -1;
}

const hits = JSON.parse(fs.readFileSync(path.join(dir, 'sweepK_hits.json'), 'utf8'));
const resolved = [];
const unresolved = [];
for (const h of hits) {
  const matched = new Set();
  for (const m of h.mids) {
    const k = Math.floor(Number(m) / 1e6);
    const r = runOfKey(k);
    if (r >= 0) matched.add(r);
  }
  if (matched.size) resolved.push({ postId: h.postId, runs: [...matched], n: h.n, d: h.d, cap: (h.cap || '').slice(0, 70) });
  else unresolved.push({ postId: h.postId, cap: (h.cap || '').slice(0, 70), mids: h.mids });
}
console.log('known posts matched to unassigned runs:', resolved.length);
for (const r of resolved) console.log('  ', r.postId, 'run', r.runs.join(','), '|', r.cap);
console.log('known posts not matched to any unassigned run:', unresolved.length);
for (const r of unresolved.slice(0, 8)) console.log('  ', r.postId, '|', r.cap, '| mids', r.mids.join(','));

// also: for known posts, compare plugin mids vs assigned images
console.log('\n--- assignment check for known posts ---');
let mism = 0;
for (const h of hits) {
  const p = assigned.find(x => x.postId === h.postId);
  if (!p) continue;
  const assignedSet = new Set(p.images.map(i => i.mediaId));
  const inAssigned = h.mids.filter(m => assignedSet.has(m)).length;
  const inRuns = h.mids.filter(m => runOfKey(Math.floor(Number(m) / 1e6)) >= 0).length;
  if (inAssigned === 0) { mism++; console.log('  NO OVERLAP with assigned:', h.postId, h.mids.join(','), '|', (h.cap || '').slice(0, 60)); }
  else if (inAssigned < h.mids.length - 1) { console.log('  partial:', h.postId, inAssigned + '/' + h.mids.length, 'inRuns=' + inRuns); }
}
console.log('posts with zero overlap:', mism);
