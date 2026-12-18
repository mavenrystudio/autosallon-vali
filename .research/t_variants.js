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
  const reAcc = new RegExp('"accessibility_caption":', 'g');
  const reAccVal = new RegExp('"accessibility_caption":"((?:[^"\\\\]|\\\\.)*)"', 'g');
  const reStory = new RegExp('"creation_story":\\{"id":"([^"]+)"', 'g');
  const reCnt = new RegExp('"all_subattachments":\\{"count":(\\d+)');
  const reCap = new RegExp('"message":\\{"text":"((?:[^"\\\\]|\\\\.)*)"');
  const a = await grab('https://www.facebook.com/media/set/?set=a.122107395326480060');
  const acaps = []; let mm;
  while ((mm = reAccVal.exec(a.html)) !== null && acaps.length < 6) acaps.push(mm[1].slice(0, 160));
  const st = []; while ((mm = reStory.exec(a.html)) !== null && st.length < 3) st.push(mm[1]);
  out.album = { ok: a.ok, ms: a.ms, len: a.len, accCap: (a.html.match(reAcc) || []).length, caps: acaps, story: st };
  const w = await grab('https://www.facebook.com/61564401827268/posts/' + PID);
  out.www = { ok: w.ok, ms: w.ms, len: w.len, hasPid: w.html.indexOf('"post_id":"' + PID + '"') > -1,
    cnt: (w.html.match(reCnt) || [])[1] || null, cap: (w.html.match(reCap) || [])[1] || null };
  const m = await grab('https://m.facebook.com/61564401827268/posts/' + PID);
  out.mob = { ok: m.ok, ms: m.ms, len: m.len, hasPid: m.html.indexOf('"post_id":"' + PID + '"') > -1,
    cnt: (m.html.match(reCnt) || [])[1] || null, cap: (m.html.match(reCap) || [])[1] || null };
  const purl = 'https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268/posts/' + PID) + '&show_text=true';
  const p = await grab(purl);
  out.plugin = { ok: p.ok, ms: p.ms, len: p.len, hasPid: p.html.indexOf(PID) > -1,
    cap: (p.html.match(reCap) || [])[1] || null };
  return out;
}
