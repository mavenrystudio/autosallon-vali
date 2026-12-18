function() {
  var html = document.documentElement.innerHTML;
  var BS = String.fromCharCode(92);
  var res = { url: location.href, title: document.title, posts: [], albums: [] };

  function unesc(s) {
    var out = '', i = 0;
    while (i < s.length) {
      var ch = s.charAt(i);
      if (ch === BS) {
        var n = s.charAt(i + 1);
        if (n === 'n') { out += '\n'; i += 2; continue; }
        if (n === 't') { out += '\t'; i += 2; continue; }
        if (n === 'u') { out += String.fromCharCode(parseInt(s.substr(i + 2, 4), 16)); i += 6; continue; }
        out += n; i += 2; continue;
      }
      out += ch; i++;
    }
    return out;
  }

  function grabStr(str, key) {
    var k = str.indexOf(key);
    if (k === -1) return null;
    var st = k + key.length, out = '', i = st;
    while (i < str.length) {
      var ch = str.charAt(i);
      if (ch === BS) { out += str.charAt(i + 1); i += 2; continue; }
      if (ch === '"') break;
      out += ch; i++;
    }
    return unesc(out);
  }

  function collectUris(seg) {
    var uris = [], seen = {}, p = 0;
    while (true) {
      var u = seg.indexOf('"uri":"', p);
      if (u === -1) break;
      var s2 = u + 7, out = '', j = s2;
      while (j < seg.length) {
        var ch = seg.charAt(j);
        if (ch === BS) { out += seg.charAt(j + 1); j += 2; continue; }
        if (ch === '"') break;
        out += ch; j++;
      }
      var val = unesc(out);
      if (val.indexOf('scontent') > -1 && seen[val] === undefined) { seen[val] = 1; uris.push(val); }
      p = u + 7;
    }
    return uris;
  }

  var KEY = '"post_id":"';
  var p = 0;
  while (true) {
    var k = html.indexOf(KEY, p);
    if (k === -1) break;
    var id = '';
    var i = k + KEY.length;
    while (i < html.length && html.charAt(i) !== '"') { id += html.charAt(i); i++; }
    var seg = html.substring(k, k + 200000);
    var caption = grabStr(seg, '"message":{"text":"');
    var cidx = seg.indexOf('creation_time');
    var ct = cidx > -1 ? parseInt(seg.substr(cidx + 15, 12), 10) : null;
    if (ct === null) {
      var bidx = html.lastIndexOf('creation_time', k);
      if (bidx > -1) {
        var bv = parseInt(html.substr(bidx + 15, 12), 10);
        if (!isNaN(bv)) ct = bv;
      }
    }
    var pk = seg.indexOf('story_fbid=pfbid');
    var pbid = pk > -1 ? seg.substring(pk + 11, pk + 80).split('"')[0].split('&')[0].split(BS)[0] : '';
    res.posts.push({ postId: id, caption: caption, creation_time: ct, pfbid: pbid });
    p = k + KEY.length;
  }

  var AT = 'all_subattachments';
  var a = 0;
  while (true) {
    var ak = html.indexOf(AT, a);
    if (ak === -1) break;
    var cnt = null;
    var cm = html.substring(ak, ak + 60).match(/count.:(\d+)/);
    if (cm) cnt = parseInt(cm[1], 10);
    var tok = null;
    var tm = html.substring(Math.max(0, ak - 300), ak).match(/mediaset_token...([A-Za-z0-9.]+)/);
    if (tm) tok = tm[1];
    res.albums.push({ token: tok, count: cnt, uris: collectUris(html.substring(ak, ak + 900000)) });
    a = ak + AT.length;
  }

  res.albumIds = [];
  var aset = 'set=a.';
  var ap = 0;
  while (true) {
    var ak2 = html.indexOf(aset, ap);
    if (ak2 === -1) break;
    var id = '';
    var i2 = ak2 + aset.length;
    while (i2 < html.length && html.charAt(i2) >= '0' && html.charAt(i2) <= '9') { id += html.charAt(i2); i2++; }
    if (id.length > 10 && res.albumIds.indexOf(id) === -1) res.albumIds.push(id);
    ap = ak2 + aset.length;
  }

  var fall = [];
  var imgs = document.querySelectorAll('img');
  for (var z = 0; z < imgs.length; z++) {
    var s = imgs[z].getAttribute('src') || '';
    if (s.indexOf('scontent') === -1) continue;
    if (s.indexOf('s100x100') > -1 || s.indexOf('s60x60') > -1 || s.indexOf('p100x100') > -1) continue;
    if (s.indexOf('s40x40') > -1 || s.indexOf('s160x160') > -1 || s.indexOf('s720x720') > -1) continue;
    fall.push(s);
  }
  res.domImgs = fall.slice(0, 120);
  return res;
}
