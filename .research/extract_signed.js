function() {
  var html = document.documentElement.innerHTML;
  var out = [];
  var re = /"uri":"(https?:\\?\/\\?\/[^"]+?)"/g;
  var m;
  while ((m = re.exec(html)) !== null) {
    var u = m[1]
      .replace(/\\\//g, '/')
      .replace(/\\u0026/g, '&')
      .replace(/\\u003d/g, '=')
      .replace(/\\u0025/g, '%')
      .replace(/\\\u0026/g, '&');
    if (u.indexOf('scontent') === -1) continue;
    if (u.indexOf('.jpg') === -1 && u.indexOf('.png') === -1 && u.indexOf('.webp') === -1) continue;
    var pathOnly = u.split('?')[0];
    out.push({ file: pathOnly.split('/').pop(), url: u });
  }
  var byFile = {};
  var order = [];
  for (var i = 0; i < out.length; i++) {
    var f = out[i].file;
    if (!byFile[f]) { byFile[f] = out[i].url; order.push(f); }
  }
  var res = [];
  for (var j = 0; j < order.length; j++) {
    var u2 = byFile[order[j]];
    var mm = order[j].match(/^(\d+)_(\d+)_/);
    res.push({ file: order[j], url: u2, mediaId: mm ? mm[2] : null, signed: u2.indexOf('oh=') > -1 });
  }
  return { url: location.href, n: res.length, signed: res.filter(function (x) { return x.signed; }).length, images: res };
}
