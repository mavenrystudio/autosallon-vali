const fs = require('fs');
const path = require('path');
const dir = __dirname;
const runs = require(path.join(dir, 'unassigned_runs.json'));
const base = JSON.parse(fs.readFileSync(path.join(dir, 'sweepBase_hits.json'), 'utf8'));
const known = JSON.parse(fs.readFileSync(path.join(dir, 'sweepK_hits.json'), 'utf8'));

// runs already resolved
const resolved = new Set(base.map(h => h.run));
const todo = [];
for (let i = 0; i < runs.length; i++) if (!resolved.has(i)) todo.push(i);

const out = [];
const STEPS = [
  [132, 1600, 6],
  [-1600, -18, 6],
  [1600, 6000, 12],
  [-6000, -1600, 12]
];
for (const idx of todo) {
  const r = runs[idx];
  for (const [lo, hi, step] of STEPS) {
    for (let d = lo; d <= hi; d += step) {
      const k = r.k1 + d;
      if (k % 6 !== 2) continue;
      out.push({ run: idx, postId: k * 1000000 + 480060, d: d, n: r.n, k1: r.k1 });
    }
  }
}
fs.writeFileSync(path.join(dir, 'sweepWide2.json'), JSON.stringify(out));
console.log('todo runs', todo.length, 'candidates', out.length);
