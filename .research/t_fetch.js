async function() {
  const ids = window.__t || [122233384772480060, 122233384790480060, 122232417674480060];
  const res = [];
  for (const id of ids) {
    try {
      const r = await fetch('https://www.facebook.com/61564401827268/posts/' + id, { credentials: 'include' });
      const t = await r.text();
      res.push({ id, status: r.status, len: t.length, hasId: t.indexOf('"post_id":"' + id + '"') > -1, notAvail: t.indexOf("isn\'t available at this time") > -1, title: (t.match(/<title>([^<]{0,80})/) || [])[1] || null });
    } catch (e) { res.push({ id, err: String(e) }); }
  }
  return res;
}
