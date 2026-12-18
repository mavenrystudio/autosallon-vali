async function() {
  const out = {};
  async function grab(url) {
    const r = await fetch(url, { credentials: 'include' });
    const h = await r.text();
    return h;
  }
  const txt = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const h = await grab('https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268/posts/122233384772480060') + '&show_text=true');
  const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1]);
  out.ldCount = ld.length;
  out.ld = ld.map(x => x.slice(0, 700));
  out.hasDatePublished = h.indexOf('datePublished') > -1;
  const dp = (h.match(/"datePublished"\s*:\s*"([^"]+)"/) || [])[1] || null;
  out.datePublished = dp;
  out.udc = (h.match(/"uploadDate"\s*:\s*"([^"]+)"/) || [])[1] || null;
  const mids = [...new Set((h.match(/(?:fbid=|photo_id=|media_id=)(\d{15,20})/g) || []).map(s => s.replace(/[^0-9]/g, '')))].filter(x => x.length > 14);
  out.mids = mids;
  out.text = txt(h).slice(0, 1200);
  return out;
}
