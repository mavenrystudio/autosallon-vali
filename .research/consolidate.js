const fs = require('fs');
const files = ['gathered.json', 'sweepAll_hits.json', 'sweepB_hits.json', 'sweepBase_hits.json', 'sweepK_hits.json'];

const byId = new Map();
function add(pid, o) {
  pid = String(pid);
  const cur = byId.get(pid) || { postId: pid, cap: null, ts: [], mids: [], src: [] };
  if (o.cap && (!cur.cap || o.cap.length > cur.cap.length)) cur.cap = o.cap;
  for (const t of o.ts || []) if (!cur.ts.includes(String(t))) cur.ts.push(String(t));
  for (const m of o.mids || []) if (!cur.mids.includes(String(m))) cur.mids.push(String(m));
  for (const s of o.src || []) if (!cur.src.includes(s)) cur.src.push(s);
  byId.set(pid, cur);
}

for (const f of files) {
  if (!fs.existsSync(f)) { console.log('skip', f); continue; }
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const arr = Array.isArray(j) ? j : (j.hits || j.posts || []);
  let n = 0;
  for (const p of arr) {
    const pid = p.postId || p.pid || p.id;
    if (!pid) continue;
    add(pid, { cap: p.cap || p.caption || p.title || null, ts: p.ts || (p.time ? [p.time] : []), mids: p.mids || [], src: [f] });
    n++;
  }
  console.log(f, 'raw', n);
}

const posts = [...byId.values()].filter(p => p.cap);
posts.sort((a, b) => {
  const ka = BigInt(a.postId), kb = BigInt(b.postId);
  return ka < kb ? 1 : ka > kb ? -1 : 0;
});
fs.writeFileSync('posts_all.json', JSON.stringify(posts, null, 1));
console.log('TOTAL distinct posts with captions:', posts.length);
const withMids = posts.filter(p => p.mids.length);
console.log('with photo mids:', withMids.length);
const tsOk = posts.filter(p => p.ts.length);
console.log('with timestamp:', tsOk.length);
console.log('\n--- 5 newest ---');
for (const p of posts.slice(0, 5)) console.log(p.postId, p.ts[0] || '?', (p.cap || '').replace(/\s+/g, ' ').slice(0, 110));
console.log('\n--- 5 oldest ---');
for (const p of posts.slice(-5)) console.log(p.postId, p.ts[0] || '?', (p.cap || '').replace(/\s+/g, ' ').slice(0, 110));
