function() {
  var imgs = document.querySelectorAll('img');
  var ctpCount = {};
  var srcsetMax = 0, srcsetSample = null;
  var t = document.querySelectorAll('img[srcset]').length;
  for (var i = 0; i < imgs.length; i++) {
    var s = imgs[i].currentSrc || imgs[i].src || '';
    if (s.indexOf('scontent') === -1) continue;
    var m = s.match(/ctp=([^&]*)/);
    var key = m ? m[1] : (s.indexOf('stp=dst-jpg_fb50') > -1 ? 'fb50' : 'other');
    ctpCount[key] = (ctpCount[key] || 0) + 1;
    var ss = imgs[i].getAttribute('srcset');
    if (ss && ss.length > srcsetMax) { srcsetMax = ss.length; srcsetSample = ss.substr(0, 400); }
  }
  return { ctpCount: ctpCount, withSrcset: t, srcsetMax: srcsetMax, srcsetSample: srcsetSample };
}
