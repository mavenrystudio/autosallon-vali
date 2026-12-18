function() {
  var imgs = document.querySelectorAll('img');
  var out = {};
  var n = 0;
  for (var i = 0; i < imgs.length; i++) {
    var s = imgs[i].currentSrc || imgs[i].src || '';
    if (s.indexOf('scontent') === -1) continue;
    if (s.indexOf('oh=') === -1) continue;
    var p = s.split('?')[0];
    var f = p.split('/').pop();
    if (!out[f]) { out[f] = s; n++; }
  }
  return { count: n, data: out };
}
