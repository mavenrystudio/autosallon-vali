const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Referer': 'https://www.facebook.com/', 'Accept-Language': 'en-US,en;q=0.9' };
const posts = JSON.parse(fs.readFileSync('posts_all.json', 'utf8'));
const signed = JSON.parse(fs.readFileSync('signed_dom.json', 'utf8'));

function unesc(s) {
  return s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\\//g, '/').replace(/\\"/g, '"').replace(/\\n/g, '\n');
}

async function get(postId) {
  const url = 'https://www.facebook.com/plugins/post.php?href=' +
    encodeURIComponent('https://www.facebook.com/61564401827268/posts/' + postId) + '&show_text=true';
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch(url, { headers: H, signal: ctl.signal });
    const html = await r.text();
    if (r.status !== 200 || html.length < 20000) return { postId, ok: false, len: html.length };
    const imgs = [...new Set([...html.matchAll(/https:\/\/scontent[^"'\\ ]+?\.jpg[^"'\\ ]*/g)].map(m => m[0].replace(/&amp;/g, '&')))];
    const photos = [];
    for (const u of imgs) {
      const fm = u.match(/\/([0-9]+_[0-9]+_[0-9]+)_n\.jpg/);
      if (!fm) continue;
      const file = fm[1] + '_n.jpg';
      const mediaId = fm[1].split('_')[1];
      const photoId = fm[1].split('_')[2];
      const hi = signed[file] || null;
      photos.push({ file, mediaId, photoId, pluginUrl: u, albumUrl: hi });
    }
    // dedupe by mediaId keeping best
    const seen = new Map();
    for (const p of photos) if (!seen.has(p.mediaId)) seen.set(p.mediaId, p);
    const list = [...seen.values()];
    // caption + timestamp
    let cap = null;
    let cm = html.match(/\\"message\\":\{\\"text\\":\\"((?:[^\\]|\\.)*?)\\"/s) || html.match(/"message":\{"text":"((?:[^"\\]|\\.)*)"/s);
    if (cm) cap = unesc(cm[1]);
    let ts = null;
    const tm = html.match(/(?:data-utime="|"creation_time":|"publish_time":)(\d{9,12})/);
    if (tm) ts = tm[1];
    let cnt = null;
    const am = html.match(/"all_subattachments":\{"count":(\d+)/);
    if (am) cnt = parseInt(am[1], 10);
    return { postId, ok: true, len: html.length, photos: list, cap, ts, cnt, nImg: list.length };
  } catch (e) {
    return { postId, ok: false, err: String(e.message || e) };
  } finally { clearTimeout(t); }
}

(async () => {
  const out = [];
  const CONC = 6;
  let idx = 0, done = 0;
  async function worker() {
    while (idx < posts.length) {
      const i = idx++;
      const r = await get(posts[i].postId);
      out.push(r);
      done++;
      if (done % 40 === 0) {
        const ok = out.filter(o => o.ok).length;
        const ph = out.filter(o => o.ok).reduce((a, o) => a + o.photos.length, 0);
        const hi = out.filter(o => o.ok).reduce((a, o) => a + o.photos.filter(p => p.albumUrl).length, 0);
        console.log(`${done}/${posts.length} ok=${ok} photos=${ph} withHiRes=${hi} (${(100 * hi / Math.max(1, ph)).toFixed(1)}%)`);
        fs.writeFileSync('post_images.json', JSON.stringify(out));
      }
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  fs.writeFileSync('post_images.json', JSON.stringify(out));
  const ok = out.filter(o => o.ok);
  console.log('DONE', out.length, 'ok', ok.length);
  console.log('total photos', ok.reduce((a, o) => a + o.photos.length, 0));
  console.log('with hi-res', ok.reduce((a, o) => a + o.photos.filter(p => p.albumUrl).length, 0));
  console.log('posts with count', ok.filter(o => o.cnt != null).length);
  const counts = ok.map(o => ({ n: o.photos.length, c: o.cnt })).filter(x => x.c != null);
  console.log('cnt sample', counts.slice(0, 10));
  const mismatch = ok.filter(o => o.cnt != null && o.photos.length !== o.cnt);
  console.log('mismatch photos vs all_subattachments.count:', mismatch.length);
  for (const m of mismatch.slice(0, 10)) console.log('  ', m.postId, 'imgs', m.photos.length, 'cnt', m.cnt);
})();
