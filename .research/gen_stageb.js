const fs = require('fs');
const path = require('path');
const dir = __dirname;
const runs = require(path.join(dir, 'unassigned_runs.json'));
const miss = JSON.parse(fs.readFileSync(path.join(dir, 'stageB_runs.json'), 'utf8'));
const out = [];
const BASE = -6000;
for (const i of miss) {
  // deltas must be 0 (mod 6) so that (k1 + d) stays on the post-id grid
  for (let d = BASE; d <= 6000; d += 6) {
    if (d >= 18 && d <= 126) continue;
    const k = runs[i].k1 + d;
    if (k % 6 !== 2) continue;
    out.push({ run: i, postId: k * 1000000 + 480060, d: d, n: runs[i].n, k1: runs[i].k1 });
  }
}
fs.writeFileSync(path.join(dir, 'sweepB.json'), JSON.stringify(out));
console.log('stageB candidates', out.length, 'runs', miss.length);
