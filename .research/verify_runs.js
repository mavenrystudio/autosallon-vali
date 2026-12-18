const fs = require('fs');
const path = require('path');
const dir = __dirname;
const runs = require(path.join(dir, 'unassigned_runs.json'));
const base = JSON.parse(fs.readFileSync(path.join(dir, 'sweepBase_hits.json'), 'utf8'));
const wide = JSON.parse(fs.readFileSync(path.join(dir, 'sweepWide2_hits.json'), 'utf8'));
const known = JSON.parse(fs.readFileSync(path.join(dir, 'sweepK_hits.json'), 'utf8'));

const all = [...base, ...wide];
// group hits by run
const byRun = new Map();
for (const h of all) {
  if (!byRun.has(h.run)) byRun.set(h.run, []);
  byRun.get(h.run).push(h);
}

function midsWithin(h, r, tol) {
  const photoKeys = h.mids.filter(m => m !== h.postId).map(m => Math.floor(Number(m) / 1e6));
  if (!photoKeys.length) return null;
  const inRange = photoKeys.filter(k => k >= r.k0 - tol && k <= r.k1 + tol);
  return { n: photoKeys.length, inRange: inRange.length, min: Math.min(...photoKeys), max: Math.max(...photoKeys) };
}

const TOL = 60;
const resolved = [];
const ambiguous = [];
const unresolved = [];
for (let i = 0; i < runs.length; i++) {
  const cands = byRun.get(i) || [];
  const scored = cands.map(h => ({ h, m: midsWithin(h, runs[i], TOL) })).filter(x => x.m && x.m.inRange >= 2);
  if (scored.length === 1) resolved.push(scored[0]);
  else if (scored.length > 1) ambiguous.push({ run: i, opts: scored.map(s => ({ pid: s.h.postId, d: s.h.d, inR: s.m.inRange, n: s.m.n, cap: (s.h.cap || '').slice(0, 60) })) });
  else unresolved.push({ run: i, cands: cands.map(h => ({ pid: h.postId, d: h.d, cap: (h.cap || '').slice(0, 55) })) });
}
console.log('resolved', resolved.length, 'ambiguous', ambiguous.length, 'unresolved', unresolved.length);
console.log('\nAMBIGUOUS:');
for (const a of ambiguous) console.log('  run', a.run, JSON.stringify(a.opts));
console.log('\nUNRESOLVED (candidate exists but mids not in run):');
for (const u of unresolved.slice(0, 60)) console.log('  run', u.run, u.cands.map(c => c.pid + '(d' + c.d + ') ' + c.cap).join(' || ') || 'NO CANDIDATES');

// output resolved mapping
const mapping = resolved.map(r => ({ run: r.h.run, postId: r.h.postId, d: r.h.d, inRange: r.m.inRange, mids: r.m.n, cap: (r.h.cap || '').slice(0, 80) }));
fs.writeFileSync(path.join(dir, 'run_mapping.json'), JSON.stringify(mapping));
console.log('\nwrote run_mapping.json', mapping.length);
