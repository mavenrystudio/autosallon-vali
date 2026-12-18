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
  const pg = await grab('https://www.facebook.com/plugins/page.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268') + '&tabs=timeline&width=500&height=800&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=true');
  out.pagePlugin = { ok: pg.ok, ms: pg.ms, len: pg.html.length, text: txt(pg.html).slice(0, 800),
    postLinks: [...new Set((pg.html.match(/61564401827268\/posts\/(\d+)/g) || []))].slice(0, 40),
    imgs: (pg.html.match(/fbcdn\.net/g) || []).length };

  const pGood = await grab('https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268/posts/' + PID) + '&show_text=true');
  const imgs = [...new Set((pGood.html.match(/https:\/\/[^"'\s]*fbcdn\.net[^"'\s]*/g) || []))];
  out.pluginImgs = { n: imgs.length, sample: imgs.slice(0, 3).map(u => u.slice(0, 200)),
    hasFbImageId: pGood.html.indexOf('122233384568480060') > -1,
    photoIds: [...new Set((pGood.html.match(/"(?:fbid|photo_id|media_id)":"(\d{15,20})"/g) || []))].slice(0, 6) };
  return out;
}
