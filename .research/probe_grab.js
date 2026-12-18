function() {
  var imgs = document.querySelectorAll('img');
  var out = [];
  for (var i = 0; i < imgs.length; i++) {
    var s = imgs[i].currentSrc || imgs[i].src || '';
    if (s.indexOf('scontent') === -1) continue;
    if (s.indexOf('ctp=s417x417') > -1) { out.push(s); }
    if (out.length >= 3) break;
  }
  return out;
}
