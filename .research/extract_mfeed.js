function() {
  var html = document.documentElement.innerHTML;
  var BS = String.fromCharCode(92);
  function unesc(s) {
    var out = '', i = 0;
    while (i < s.length) {
      var ch = s.charAt(i);
      if (ch === BS) {
        var n = s.charAt(i + 1);
        if (n === 'n') { out += '\n'; i += 2; continue; }
        if (n === 't') { out += '\t'; i += 2; continue; }
        if (n === 'u') { out += String.fromCharCode(parseInt(s.substr(i + 2, 4), 16)); i += 6; continue; }
        if (n === '"') { out += '"'; i += 2; continue; }
        if (n === '/') { out += '/'; i += 2; continue; }
        out += n; i += 2; continue;
      }
      out += ch; i++;
    }
    return out;
  }
  function grabStr(str, key) {
    var k = str.indexOf(key);
    if (k === -1) return null;
    var out = '', i = k + key.length;
    while (i < str.length) { var ch = str.charAt(i); if (ch === BS) { out += str.charAt(i + 1); i += 2; continue; } if (ch === '"') break; out += ch; i++; }
    return unesc(out);
  }

  var posts = {};
  var KEY = '"post_id":"';
  var p = 0;
  while (true) {
    var k = html.indexOf(KEY, p);
    if (k === -1) break;
    p = k + KEY.length;
    var postId = grabStr(html, KEY);
    if (!postId) continue;
    var seg = html.substr(k, 150000);
    var rec = posts[postId] || (posts[postId] = { postId: postId, mediaIds: [] });
    if (!rec.caption) {
      var mi = seg.indexOf('"message":{"text":"');
      if (mi !== -1) { var c = grabStr(seg, '"message":{"text":"'); if (c && c.length > 3) rec.caption = c; }
    }
    if (!rec.creation_time) {
      var cidx = seg.indexOf('"creation_time":');
      if (cidx !== -1) { var v = parseInt(seg.substr(cidx + 15, 12), 10); if (!isNaN(v)) rec.creation_time = v; }
    }
    if (rec.count === undefined) {
      var am = seg.match(/"all_subattachments":\{"count":(\d+)/);
      if (am) rec.count = parseInt(am[1], 10);
    }
    var re = /"media":\{"__typename":"(?:Photo|Video)","__isNode":"(?:Photo|Video)","id":"(\d{8,})"/g, m;
    while ((m = re.exec(seg)) !== null) if (rec.mediaIds.indexOf(m[1]) === -1) rec.mediaIds.push(m[1]);
    if (!rec.pfbid) { var pf = seg.match(/"pfbid([A-Za-z0-9]{30,})/); if (pf) rec.pfbid = pf[1]; }
  }
  var list = [];
  for (var key in posts) list.push(posts[key]);
  list.sort(function (a, b) { return (b.creation_time || 0) - (a.creation_time || 0); });
  // pagination cursors
  var cursors = [], cm = html.match(/"(?:end_cursor|page_end_cursor)":"([^"]{20,300})"/g);
  if (cm) for (var i = 0; i < cm.length && i < 8; i++) cursors.push(cm[i].slice(0, 120));
  return { n: list.length, list: list, cursors: cursors, h: document.body.scrollHeight };
}
