function() {
  window.__asv = window.__asv || { cand: [], hits: [], idx: 0, done: false, busy: false, errors: 0, started: Date.now() };
  var S = window.__asv;
  if (S.busy) return { busy: true, idx: S.idx, total: S.cand.length, hits: S.hits.length, done: S.done };
  S.busy = true;

  var BASE = 'https://www.facebook.com/plugins/post.php?href=';
  var reCapEsc = new RegExp('\\\\"message\\\\":\\{\\\\\"text\\\\":\\\\"((?:[^\\\\\\\\]|\\\\\\\\.)*?)\\\\"\\}', 's');
  var reCapPlain = new RegExp('"message":\\{"text":"((?:[^"\\\\]|\\\\.)*)"', 's');
  var reMid = new RegExp('(?:fbid=|photo_id=|media_id=|"id":")(\\d{15,20})', 'g');
  var reTs = new RegExp('(?:data-utime="|"creation_time":|"publish_time":|"timestamp":)(\\d{9,12})', 'g');
  var reTime = new RegExp('>([^<>]{2,24})</abbr>|\\u00ab([^<>]{2,24})\\u00bb', 'g');

  function strip(h) {
    return h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ')
      .replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'")
      .replace(/&nbsp;/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ').trim();
  }

  function parse(html, postId) {
    if (html.indexOf('no longer available') > -1) return null;
    var cap = null;
    var m = reCapEsc.exec(html);
    if (m) cap = m[1];
    if (!cap) { m = reCapPlain.exec(html); if (m) cap = m[1]; }
    var text = strip(html);
    if (!cap) {
      var p = text.indexOf('Auto Salloni VALI');
      cap = p > -1 ? text.slice(p + 15) : text;
    }
    cap = cap.replace(/\\n/g, '\n').replace(/\\u([0-9a-fA-F]{4})/g, function(_, h) { return String.fromCharCode(parseInt(h, 16)); });
    if (cap.indexOf('See more') > -1) cap = cap.slice(0, cap.indexOf('See more'));
    cap = cap.replace(/\\"/g, '"').trim();
    var mids = [], mm, seen = {};
    reMid.lastIndex = 0;
    while ((mm = reMid.exec(html)) !== null) { if (!seen[mm[1]]) { seen[mm[1]] = 1; mids.push(mm[1]); } }
    var ts = [], reTs2 = new RegExp(reTs.source, 'g');
    while ((mm = reTs2.exec(html)) !== null) { if (ts.indexOf(mm[1]) < 0) ts.push(mm[1]); }
    var tt = [], reTime2 = new RegExp(reTime.source, 'g');
    while ((mm = reTime2.exec(html)) !== null) { var v = (mm[1] || mm[2] || '').trim(); if (v) tt.push(v); }
    return { postId: postId, cap: cap.slice(0, 1800), mids: mids, ts: ts.slice(0, 4), tt: tt.slice(0, 4), len: html.length, text: text.slice(0, 2200) };
  }

  async function fetchOne(c) {
    var url = BASE + encodeURIComponent('https://www.facebook.com/61564401827268/posts/' + c.postId) + '&show_text=true';
    for (var attempt = 0; attempt < 2; attempt++) {
      try {
        var ac = new AbortController();
        var to = setTimeout(function() { ac.abort(); }, 12000);
        var r = await fetch(url, { credentials: 'include', signal: ac.signal });
        clearTimeout(to);
        var h = await r.text();
        var p = parse(h, c.postId);
        if (p) { p.run = c.run; p.d = c.d; p.n = c.n; p.k1 = c.k1; return p; }
        return null;
      } catch (e) {
        if (attempt === 1) { S.errors++; return null; }
      }
    }
    return null;
  }

  async function worker() {
    var CONC = 6;
    while (S.idx < S.cand.length) {
      var batch = S.cand.slice(S.idx, S.idx + CONC);
      S.idx += batch.length;
      var res = await Promise.all(batch.map(fetchOne));
      for (var i = 0; i < res.length; i++) if (res[i]) S.hits.push(res[i]);
    }
    S.done = true;
    S.busy = false;
  }

  worker();
  return { started: true, total: S.cand.length };
}
