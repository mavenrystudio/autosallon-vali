const fs = require('fs');
const path = require('path');
const dir = __dirname;
const runs = require(path.join(dir, 'unassigned_runs.json'));
const known = JSON.parse(fs.readFileSync(path.join(dir, 'sweepK_hits.json'), 'utf8'));
const knownIds = new Set(known.map(h => h.postId));

const base = JSON.parse(fs.readFileSync(path.join(dir, 'sweepBase_hits.json'), 'utf8'));
const wide = JSON.parse(fs.readFileSync(path.join(dir, 'sweepWide2_hits.json'), 'utf8'));
const resolvedRuns = new Set([...base, ...wide].map(h => h.run));

const out = [];
const seen = new Set();
const push = (run, postId, d) => {
  if (seen.has(postId)) return;
  seen.add(postId);
  const r = runs[run];
  out.push({ run, postId, d, n: r ? r.n : 0, k1: r ? r.k1 : 0 });
};
// base window for every run
for (let i = 0; i < runs.length; i++) for (let d = 18; d <= 126; d += 6) push(i, (runs[i].k1 + d) * 1000000 + 480060, d);
// wide window for unresolved runs
for (let i = 0; i < runs.length; i++) {
  if (resolvedRuns.has(i)) continue;
  for (let d = -8000; d <= 8000; d += 6) {
    if (d >= 18 && d <= 126) continue;
    const k = runs[i].k1 + d;
    if (k % 6 !== 2) continue;
    push(i, k * 1000000 + 480060, d);
  }
}
// known posts
known.forEach(h => push(-2, Number(h.postId), 0));

fs.writeFileSync(path.join(dir, 'sweepAll.json'), JSON.stringify(out));
console.log('candidates', out.length, 'unresolvedRuns', runs.length - resolvedRuns.size);
