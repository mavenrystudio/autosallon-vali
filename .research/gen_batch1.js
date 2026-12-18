const fs = require('fs');
const path = require('path');
const dir = __dirname;
const cands = require(path.join(dir, 'candidates.json'));
const assigned = require(path.join(dir, 'assigned.json')).posts;

const out = [];
for (const p of assigned) out.push({ run: -2, postId: p.postId, d: 0, n: p.albumCount, k1: 0 });
for (const pid of [122230639406480060, 122191868654480060, 122195481044480060]) {
  out.push({ run: -1, postId: pid, d: 0, n: 0, k1: 0 });
}
// wide delta window for the first 3 unassigned runs
for (let r = 0; r < 3; r++) {
  const base = cands.find(c => c.run === r);
  if (!base) continue;
  for (let d = 132; d <= 1600; d += 6) {
    out.push({ run: r, postId: (base.k1 + d) * 1000000 + 480060, d: d, n: base.n, k1: base.k1 });
  }
}
fs.writeFileSync(path.join(dir, 'batch1.json'), JSON.stringify(out));
console.log('batch1', out.length);
