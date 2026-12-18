function() {
  var html = document.documentElement.innerHTML;
  var BS = String.fromCharCode(92);
  function unesc(s) {
    var out = '', i = 0;
    while (i < s.length) {
      var ch = s.charAt(i);
      if (ch === BS) { var n = s.charAt(i + 1); if (n === 'n') { out += '\n'; i += 2; continue; } if (n === 'u') { out += String.fromCharCode(parseInt(s.substr(i + 2, 4), 16)); i += 6; continue; } out += n; i += 2; continue; }
      out += ch; i++;
    }
    return out;
  }
  var posts = [];
  var KEY = '"post_id":"';
  var p = 0;
  while (true) {
    var k = html.indexOf(KEY, p);
    if (k === -1) break;
    p = k + KEY.length;
    var id = '';
    var i = k + KEY.length;
    while (i < html.length && html.charAt(i) !== '"') { id += html.charAt(i); i++; }
    var seg = html.substr(k, 120000);
    // caption: find message text
    var cap = null, mi = seg.indexOf('"message":{"text":"');
    if (mi !== -1) {
      var st = mi + '"message":{"text":"'.length, out = '', j = st;
      while (j < seg.length) { var ch = seg.charAt(j); if (ch === BS) { out += seg.charAt(j + 1); j += 2; continue; } if (ch === '"') break; out += ch; j++; }
      cap = unesc(out);
    }
    var cidx = seg.indexOf('"creation_time":');
    var ct = cidx > -1 ? parseInt(seg.substr(cidx + 15, 12), 10) : null;
    var cnt = null, am = seg.match(/"all_subattachments":\{"count":(\d+)/);
    if (am) cnt = parseInt(am[1], 10);
    // media ids
    var mids = [], re = /"media":\{"__typename":"(?:Photo|Video)","__isNode":"(?:Photo|Video)","id":"(\d{8,})"/g, m;
    while ((m = re.exec(seg)) !== null) mids.push(m[1]);
    var pf = seg.match(/"pfbid([A-Za-z0-9]{30,})/);
    posts.push({ id: id, ct: ct, cnt: cnt, mids: mids.length, firstMid: mids[0], pfbid: pf ? pf[1] : null, cap: cap ? cap.slice(0, 90) : null });
  }
  return { n: posts.length, posts: posts };
}
