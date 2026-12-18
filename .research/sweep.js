const fs = require('fs');
const path = require('path');
const dir = __dirname;

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const HDRS = { 'User-Agent': UA, 'Referer': 'https://www.facebook.com/', 'Accept-Language': 'en-US,en;q=0.9' };

const strip = (h) => h
  .replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'")
  .replace(/&nbsp;/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ').trim();

function parse(html, postId) {
  if (html.indexOf('no longer available') > -1) return null;
  if (html.indexOf('nuk \u00ebsht\u00eb m\u00eb i disponuesh\u00ebm') > -1) return null;
  if (html.indexOf('Auto Salloni VALI') < 0) return null;
  if (html.length < 60000) return null;
  if (html.indexOf('fbid=' + postId) < 0) return null;
  let cap = null;
  let m = html.match(/\\"message\\":\{\\"text\\":\\"((?:[^\\]|\\.)*?)\\"/s);
  if (m) cap = m[1];
  if (!cap) { m = html.match(/"message":\{"text":"((?:[^"\\]|\\.)*)"/s); if (m) cap = m[1]; }
  const text = strip(html);
  if (!cap) {
    const p = text.indexOf('Auto Salloni VALI');
    cap = p > -1 ? text.slice(p + 17) : text;
  }
  cap = cap.replace(/\\n/g, '\n').replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\"/g, '"').replace(/\\\//g, '/').trim();
  if (cap.indexOf('See more') > -1) cap = cap.slice(0, cap.indexOf('See more'));
  const mids = [...new Set([...html.matchAll(/fbid=(\d{15,20})/g)].map(x => x[1]))];
  const ts = [...new Set([...html.matchAll(/(?:data-utime="|"creation_time":|"publish_time":|"timestamp":)(\d{9,12})/g)].map(x => x[1]))];
  return { postId, cap: cap.slice(0, 2400), mids, ts, textLen: text.length };
}

async function fetchPost(postId) {
  const url = 'https://www.facebook.com/plugins/post.php?href=' +
    encodeURIComponent('https://www.facebook.com/61564401827268/posts/' + postId) + '&show_text=true';
  try {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 20000);
    const r = await fetch(url, { headers: HDRS, signal: ctl.signal });
    clearTimeout(to);
    if (!r.ok) return null;
    const h = await r.text();
    return parse(h, String(postId));
  } catch (e) { return null; }
}

async function main() {
  const candFile = process.argv[2];
  const outFile = process.argv[3];
  const cands = JSON.parse(fs.readFileSync(path.join(dir, candFile), 'utf8'));
  const hits = [];
  let done = 0, errors = 0;
  const CONC = 8;
  const t0 = Date.now();
  let idx = 0;
  async function worker() {
    while (idx < cands.length) {
      const batch = cands.slice(idx, idx + CONC);
      idx += batch.length;
      const res = await Promise.all(batch.map(c => fetchPost(c.postId)));
      res.forEach((p, i) => { if (p) { p.run = batch[i].run; p.d = batch[i].d; p.n = batch[i].n; p.k1 = batch[i].k1; hits.push(p); } });
      done += batch.length;
      if (done % 200 === 0) {
        fs.writeFileSync(path.join(dir, outFile), JSON.stringify(hits));
        const el = (Date.now() - t0) / 1000;
        console.log(`  ${done}/${cands.length} hits=${hits.length} err=${errors} ${(done / el).toFixed(1)}/s`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  fs.writeFileSync(path.join(dir, outFile), JSON.stringify(hits));
  console.log(`DONE ${done} hits=${hits.length} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
main();
