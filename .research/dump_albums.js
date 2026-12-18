function() {
  var html = document.documentElement.innerHTML;
  var out = {};
  // look for album containers
  var keys = {};
  var re = /"([A-Za-z_]{3,40})":\{/g, m;
  var c = 0;
  while ((m = re.exec(html)) !== null && c < 4000) {
    var k = m[1];
    if (!keys[k]) keys[k] = 0;
    keys[k]++;
    c++;
  }
  out.topKeys = Object.keys(keys).filter(function (k) { return /album|media_set|child|name|id/i.test(k); }).slice(0, 40);
  // search for album name strings near 'name":"'
  var names = [];
  var re2 = /"name":"([^"]{2,80})"/g;
  while ((m = re2.exec(html)) !== null) {
    if (names.indexOf(m[1]) === -1) names.push(m[1]);
    if (names.length > 120) break;
  }
  out.names = names;
  // album_set / media_set ids
  var aids = {};
  var re3 = /"album_id":"?(\d+)"?/g;
  while ((m = re3.exec(html)) !== null) aids[m[1]] = 1;
  out.albumIds = Object.keys(aids).slice(0, 60);
  out.albumIdCount = Object.keys(aids).length;
  var re4 = /"media_set":\{[^]{0,400}/g;
  var ms = html.match(re4);
  out.mediaSet = ms ? ms[0].slice(0, 400) : null;
  return out;
}
