async function() {
  const out = {};
  async function grab(url) {
    const t0 = Date.now();
    try {
      const r = await fetch(url, { credentials: 'include' });
      const t = await r.text();
      return { ok: r.status, ms: Date.now() - t0, len: t.length, html: t };
    } catch (e) { return { ok: 'ERR', ms: Date.now() - t0, len: 0, html: String(e) }; }
  }
  const txt = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
  const PID = '122233384772480060';
  const pGood = await grab('https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268/posts/' + PID) + '&show_text=true');
  const imgs = [...new Set((pGood.html.match(/https:\/\/[^"'\s]*fbcdn\.net[^"'\s]*/g) || []))];
  out.pluginImgs = { n: imgs.length, sample: imgs.slice(0, 2).map(u => u.slice(0, 180)),
    hasKnownMediaId: pGood.html.indexOf('122233384568480060') > -1 };
  const pl = await grab('https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268/posts/') + '&show_text=true');
  out.pluginPostsList = { ok: pl.ok, ms: pl.ms, len: pl.html.length, text: txt(pl.html).slice(0, 400) };
  return out;
}
