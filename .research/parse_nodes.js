const fs = require('fs');
const s = fs.readFileSync('C:/Users/sylaj/Documents/Qoder/2026-12-14/f5fc3738/.research/feed.html', 'utf8');

const idx = s.indexOf('all_subattachments');
const nk = s.indexOf('nodes', idx);
const start = s.indexOf('[', nk);
let depth = 0, end = -1;
for (let i = start; i < s.length; i++) {
  const c = s[i];
  if (c === '\\') { i++; continue; }
  if (c === '[') depth++;
  else if (c === ']') { depth--; if (depth === 0) { end = i; break; } }
}
console.log('array span', start, end, 'len', end - start);
const arr = s.substring(start, end + 1);

const uris = [];
let p = 0;
while (true) {
  const k = arr.indexOf('uri\\\":\\"', p);
  if (k === -1) break;
  const st = k + 'uri\\":\\"'.length;
  let o = '', j = st;
  while (j < arr.length) {
    const c = arr[j];
    if (c === '\\') {
      const n = arr[j + 1];
      if (n === '/') { o += '/'; j += 2; continue; }
      o += n; j += 2; continue;
    }
    if (c === '"') break;
    o += c; j++;
  }
  uris.push(o);
  p = k + 7;
}
console.log('uris', uris.length);
const files = [...new Set(uris.map(u => u.split('?')[0].split('/').pop()))];
console.log('unique files', files.length);
files.forEach(f => console.log('  ', f));
console.log('--- tail of array ---');
console.log(JSON.stringify(arr.substr(-600)));
