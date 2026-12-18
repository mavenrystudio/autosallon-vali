const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Referer': 'https://www.facebook.com/', 'Accept-Language': 'en-US,en;q=0.9' };
const PAGE_ID = '61564401827268';

function decodeEntities(s) {
  return s.replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
}

function htmlToText(h) {
  return decodeEntities(
    h.replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  ).replace(/\n{3,}/g, '\n\n').replace(/[ \t]+/g, ' ').trim();
}

function extract(html, postId) {
  // canonical post id + authoritative ownership: permalink points at our page id
  const ownRe = /permalink\.php\?story_fbid=(\d+)&(?:amp;)?id=61564401827268/;
  const om = html.match(ownRe);
  const owned = !!om;
  const canonicalId = om ? om[1] : null;
  // timestamp
  let ts = null;
  const tm = html.match(/data-utime="(\d{9,12})"/);
  if (tm) ts = tm[1];
  // message block
  const mi = html.indexOf('data-testid="post_message"');
  let cap = null;
  if (mi > -1) {
    const g0 = html.indexOf('>', mi);
    let chunk = html.slice(g0 > -1 ? g0 + 1 : mi, (g0 > -1 ? g0 + 1 : mi) + 60000);
    const end = chunk.search(/data-testid="(?!post_message)[a-z_]+"/);
    if (end > 0) chunk = chunk.slice(0, end);
    const di = chunk.indexOf('text_exposed_root"');
    if (di > -1) {
      const gt = chunk.indexOf('>', di);
      chunk = gt > -1 ? chunk.slice(gt + 1) : chunk.slice(di);
    }
    // cut trailing script / json-ld payload
    for (const stop of ['<script', '{"@context"', 'See more']) {
      const si = chunk.indexOf(stop);
      if (si > -1) chunk = chunk.slice(0, si);
    }
    cap = htmlToText(chunk).trim();
  }
  // fallback: json message
  if (!cap) {
    const m = html.match(/"message":\{"text":"((?:[^"\\]|\\.)*)"/s);
    if (m) cap = m[1].replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\//g, '/');
  }
  return { postId, canonicalId, owned, ts, cap };
}

(async () => {
  const posts = JSON.parse(fs.readFileSync('posts_all.json', 'utf8'));
  const out = [];
  const CONC = 8;
  let idx = 0, done = 0;
  async function worker() {
    while (idx < posts.length) {
      const p = posts[idx++];
      const pid = String(p.postId);
      const url = 'https://www.facebook.com/plugins/post.php?href=' +
        encodeURIComponent('https://www.facebook.com/' + PAGE_ID + '/posts/' + pid) + '&show_text=true';
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 25000);
        const r = await fetch(url, { headers: H, signal: ctl.signal });
        clearTimeout(t);
        const html = await r.text();
        const rec = extract(html, pid);
        rec.len = html.length;
        rec.ok = html.length > 20000;
        out.push(rec);
      } catch (e) {
        out.push({ postId: pid, ok: false, err: String(e.message || e) });
      }
      done++;
      if (done % 50 === 0) { fs.writeFileSync('posts_caption.json', JSON.stringify(out)); console.log(done + '/' + posts.length); }
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  out.sort((a, b) => (BigInt(a.postId) < BigInt(b.postId) ? 1 : -1));
  fs.writeFileSync('posts_caption.json', JSON.stringify(out, null, 1));
  console.log('DONE', out.length, 'owned', out.filter(o => o.owned).length, 'withCap', out.filter(o => o.cap).length);
  const canon = new Set(out.filter(o => o.canonicalId).map(o => o.canonicalId));
  console.log('unique canonical posts:', canon.size);
  const notOwned = out.filter(o => !o.owned);
  for (const o of notOwned) console.log('NOT OWNED', o.postId, o.len, (o.cap || '').replace(/\n/g, ' | ').slice(0, 90));
})();
