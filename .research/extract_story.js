function() {
  var html = document.documentElement.innerHTML;
  var out = {};
  var re = /"id":"(\d{8,})","__isMedia":"Photo"[\s\S]{0,2500}?"creation_story":\{"id":"([^"]+)"/g;
  var m;
  var count = 0;
  while ((m = re.exec(html)) !== null) {
    count++;
    var mediaId = m[1];
    var b64 = m[2];
    var decoded = '';
    try { decoded = atob(b64); } catch (e) { decoded = ''; }
    var pm = decoded.match(/V:(\d{8,})/);
    out[mediaId] = pm ? pm[1] : decoded;
  }
  var vals = {};
  var byPost = {};
  for (var k in out) {
    var p = out[k];
    vals[p] = (vals[p] || 0) + 1;
    if (!byPost[p]) byPost[p] = [];
    byPost[p].push(k);
  }
  return { matched: count, posts: Object.keys(byPost).length, sample: Object.keys(byPost).slice(0, 5).map(function (p) { return p + ':' + byPost[p].length; }), map: byPost };
}
