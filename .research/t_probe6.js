async function() {
  const out = {};
  async function grab(url, ms) {
    const ac = new AbortController();
    const to = setTimeout(function() { ac.abort(); }, ms || 8000);
    const t0 = Date.now();
    try {
      const r = await fetch(url, { credentials: 'include', signal: ac.signal });
      const t = await r.text();
      clearTimeout(to);
      return { ok: r.status, ms: Date.now() - t0, len: t.length, html: t };
    } catch (e) { clearTimeout(to); return { ok: 'ERR', ms: Date.now() - t0, len: 0, html: String(e) }; }
  }
  const txt = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
  const pg = await grab('https://www.facebook.com/plugins/page.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268') + '&tabs=timeline&width=500&height=600&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=false', 12000);
  out.pagePlugin = { ok: pg.ok, ms: pg.ms, len: pg.html.length,
    postLinks: [...new Set((pg.html.match(/61564401827268\/posts\/(\d+)/g) || []))].slice(0, 30),
    iframes: (pg.html.match(/<iframe/g) || []).length,
    text: txt(pg.html).slice(0, 400) };
  return out;
}
