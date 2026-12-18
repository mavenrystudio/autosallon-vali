const fs = require('fs');
const path = require('path');
const dir = __dirname;

const unassigned = require(path.join(dir, 'unassigned_runs.json'));
const assigned = require(path.join(dir, 'assigned.json')).posts;

const SUFFIX = 480060;
const DELTAS = [];
for (let d = 18; d <= 126; d += 6) DELTAS.push(d);

const cands = [];
const seen = new Set();
for (let i = 0; i < unassigned.length; i++) {
  const r = unassigned[i];
  for (const d of DELTAS) {
    const key = r.k1 + d;
    const pid = key * 1000000 + SUFFIX;
    const c = { run: i, postId: pid, d: d, n: r.n, k1: r.k1 };
    const k = String(pid);
    if (!seen.has(k)) { seen.add(k); cands.push(c); }
  }
}
fs.writeFileSync(path.join(dir, 'candidates.json'), JSON.stringify(cands));
console.log('runs', unassigned.length, 'candidates', cands.length);
console.log('sample', JSON.stringify(cands.slice(0, 3)));
console.log('last', JSON.stringify(cands.slice(-2)));
