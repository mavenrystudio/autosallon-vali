const fs = require('fs');
const path = require('path');
const dir = __dirname;
const hits = JSON.parse(fs.readFileSync(path.join(dir, 'sweepK_hits.json'), 'utf8'));
const assigned = require(path.join(dir, 'assigned.json')).posts;

const rows = hits.map(h => {
  const p = assigned.find(x => x.postId === h.postId);
  const ts = h.ts && h.ts.length ? Number(h.ts[0]) : null;
  return { pid: h.postId, key: Math.floor(Number(h.postId) / 1e6), ts, n: p ? p.albumCount : 0 };
}).filter(r => r.ts);

rows.sort((a, b) => a.ts - b.ts);
console.log('n rows', rows.length);
const first = rows[0], last = rows[rows.length - 1];
console.log('first', new Date(first.ts * 1000).toISOString(), first.key, first.pid);
console.log('last ', new Date(last.ts * 1000).toISOString(), last.key, last.pid);

// linear fit key = C*ts + D
let sx = 0, sy = 0, sxx = 0, sxy = 0, n = rows.length;
for (const r of rows) { sx += r.ts; sy += r.key; sxx += r.ts * r.ts; sxy += r.ts * r.key; }
const C = (n * sxy - sx * sy) / (n * sxx - sx * sx);
const D = (sy - C * sx) / n;
console.log('C =', C, 'D =', D);
let maxRes = 0, resid = [];
for (const r of rows) {
  const pred = C * r.ts + D;
  const res = r.key - pred;
  resid.push(res);
  if (Math.abs(res) > maxRes) maxRes = Math.abs(res);
}
resid.sort((a, b) => a - b);
console.log('residual min/median/max', resid[0].toFixed(1), resid[Math.floor(resid.length / 2)].toFixed(1), resid[resid.length - 1].toFixed(1), 'maxabs', maxRes.toFixed(1));

// key per second of ts (granularity)
const gaps = rows.slice(1).map((r, i) => r.key - rows[i].key);
console.log('key gap per post: min', Math.min(...gaps), 'max', Math.max(...gaps));
const tsGaps = rows.slice(1).map((r, i) => r.ts - rows[i].ts);
console.log('ts gap per post: min', Math.min(...tsGaps), 'max', Math.max(...tsGaps));

// how many key units per second
console.log('keys per second ~', (last.key - first.key) / (last.ts - first.ts));
console.log('keys per day ~', (last.key - first.key) / ((last.ts - first.ts) / 86400));
