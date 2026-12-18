function() {
  var html = document.documentElement.innerHTML;
  var BS = String.fromCharCode(92);

  function readStr(str, key) {
    var k = str.indexOf(key);
    if (k === -1) return null;
    var out = '', i = k + key.length;
    while (i < str.length) {
      var ch = str.charAt(i);
      if (ch === BS) { out += str.charAt(i + 1); i += 2; continue; }
      if (ch === '"') break;
      out += ch; i++;
    }
    return out.replace(/\\u([0-9a-fA-F]{4})/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); });
  }

  var posts = {};
  var KEY = '"post_id":"';
  var p = 0;
  while (true) {
    var k = html.indexOf(KEY, p);
    if (k === -1) break;
    p = k + KEY.length;
    var postId = readStr(html, KEY);
    if (!postId) continue;
    var win = html.substr(k, 120000);
    var rec = posts[postId] || (posts[postId] = { postId: postId, mediaIds: [] });
    if (!rec.caption) {
      var mi = win.indexOf('"message":{"text":"');
      if (mi !== -1) { var c = readStr(win, '"message":{"text":"'); if (c) rec.caption = c; }
    }
    if (!rec.creation_time) { var ct = win.match(/"creation_time":(\d+)/); if (ct) rec.creation_time = parseInt(ct[1], 10); }
    if (!rec.count) { var cm = win.match(/"all_subattachments":\{"count":(\d+)/); if (cm) rec.count = parseInt(cm[1], 10); }
    var ids = [];
    var re = /"media":\{"__typename":"(?:Photo|Video)","__isNode":"(?:Photo|Video)","id":"(\d{8,})"/g;
    var mm;
    while ((mm = re.exec(win)) !== null) ids.push(mm[1]);
    for (var i = 0; i < ids.length; i++) if (rec.mediaIds.indexOf(ids[i]) === -1) rec.mediaIds.push(ids[i]);
    if (!rec.pfbid) { var pf = win.match(/"pfbid([A-Za-z0-9]+)/); if (pf) rec.pfbid = 'pfbid' + pf[1]; }
  }
  var list = [];
  for (var key in posts) list.push(posts[key]);
  list.sort(function (a, b) { return (b.creation_time || 0) - (a.creation_time || 0); });
  return { n: list.length, list: list, h: document.body.scrollHeight, len: html.length };
}
