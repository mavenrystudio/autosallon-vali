function() {
  var imgs = document.querySelectorAll('img');
  var land = null, port = null;
  for (var i = 0; i < imgs.length; i++) {
    var s = imgs[i].currentSrc || imgs[i].src || '';
    if (s.indexOf('scontent') === -1) continue;
    if (!land && s.indexOf('ctp=s417x417') > -1) land = s;
    if (!port && s.indexOf('ctp=s552x414') > -1) port = s;
    if (land && port) break;
  }
  return { land: land, port: port };
}
