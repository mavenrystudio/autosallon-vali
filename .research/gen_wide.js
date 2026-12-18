const fs = require('fs');
const path = require('path');
const dir = __dirname;
const runs = require(path.join(dir, 'unassigned_runs.json'));
const from = Number(process.argv[2] || 0);
const to = Number(process.argv[3] || 5);
const back = Number(process.argv[4] || 3000);
const fwd = Number(process.argv[5] || 3000);
const out = [];
for (let r = from; r < to; r++) {
  const run = runs[r];
  const lo = run.k0 - back;
  const hi = run.k1 + fwd;
  for (let k = lo; k <= hi; k += 6) {
    if (k % 6 !== 2) continue;
    out.push({ run: r, postId: k * 1000000 + 480060, d: k - run.k1, n: run.n, k1: run.k1 });
  }
}
fs.writeFileSync(path.join(dir, 'sweepW.json'), JSON.stringify(out));
console.log('candidates', out.length, 'runs', from, to);
