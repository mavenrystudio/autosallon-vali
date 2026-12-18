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
  const PID = '122233384772480060';
  const w = await grab('https://www.facebook.com/61564401827268/posts/' + PID);
  out.wwwProbe = { len: w.html.length, hasTiguan: w.html.indexOf('TIGUAN') > -1,
    hasAllSub: w.html.indexOf('all_subattachments') > -1, hasStory: w.html.indexOf('S:_I61564401827268') > -1,
    hasCreationTime: w.html.indexOf('"creation_time"') > -1,
    hasCometFeed: w.html.indexOf('CometTimelineFeed') > -1,
    title: (w.html.match(/<title[^>]*>([^<]{0,90})/) || [])[1] || null };
  const postIds = [...new Set((w.html.match(/"post_id":"(\d{15,20})"/g) || []))].slice(0, 8);
  out.wwwProbe.postIds = postIds;

  const txt = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
  const pGood = await grab('https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268/posts/' + PID) + '&show_text=true');
  const pBad = await grab('https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268/posts/122233384790480060') + '&show_text=true');
  out.pluginGood = { len: pGood.html.length, text: txt(pGood.html).slice(0, 700) };
  out.pluginBad = { len: pBad.html.length, text: txt(pBad.html).slice(0, 500) };
  return out;
}
