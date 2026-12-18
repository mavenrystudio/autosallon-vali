function() {
  var html = document.documentElement.innerHTML;
  var BS = String.fromCharCode(92);
  var files = {}, order = [];

  function area(u) {
    var m = u.match(/ctp=([^&]*)/);
    if (!m) return 0;
    var mm = m[1].match(/(\d+)x(\d+)/);
    if (!mm) return 0;
    return parseInt(mm[1], 10) * parseInt(mm[2], 10);
  }

  var p = 0;
  while (true) {
    var k = html.indexOf('scontent', p);
    if (k === -1) break;
    var st = html.lastIndexOf('//', k);
    if (st < 0) { p = k + 7; continue; }
    var j = k + 8, e = j;
    while (e < html.length) {
      var c = html.charAt(e);
      if (c === '"' || c === BS || c === '<' || c === ' ' || c === '&') break;
      e++;
    }
    var u = html.substring(st + 2, e).split(BS).join('');
    if (u.indexOf('.jpg') > -1 || u.indexOf('.png') > -1 || u.indexOf('.avif') > -1 || u.indexOf('.webp') > -1) {
      var pathOnly = u.split('?')[0];
      var f = pathOnly.split('/').pop();
      if (!files[f]) { files[f] = { file: f, url: u, area: area(u) }; order.push(f); }
      else if (area(u) > files[f].area) { files[f].url = u; files[f].area = area(u); }
    }
    p = k + 7;
  }

  var out = [];
  for (var i = 0; i < order.length; i++) {
    var rec = files[order[i]];
    var mid = null;
    var m = rec.file.match(/^(\d+)_(\d+)_/);
    if (m) mid = m[2];
    out.push({ file: rec.file, url: rec.url, mediaId: mid, area: rec.area });
  }
  return { url: location.href, images: out };
}
