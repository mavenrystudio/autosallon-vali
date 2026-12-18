async function() {
  const out = {};
  const r = await fetch('https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268/posts/122233384772480060') + '&show_text=true', { credentials: 'include' });
  const h = await r.text();
  out.len = h.length;
  const idx = h.indexOf('122233384568480060');
  out.ctx = h.slice(Math.max(0, idx - 400), idx + 400);
  const all = [...new Set((h.match(/\d{15,20}/g) || []))];
  out.ids = all.length;
  out.sample = all.slice(0, 12);
  out.ends480060 = all.filter(x => x.slice(-6) === '480060').length;
  const keys = [...new Set((h.match(/"[a-z_]{3,20}":/g) || []))];
  out.keys = keys.slice(0, 60);
  return out;
}
