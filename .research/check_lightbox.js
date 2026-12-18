function() {
  var els = document.querySelectorAll('[aria-label="Next photo"]');
  var out = { next: els.length, imgs: [], href: location.href };
  var imgs = document.querySelectorAll('img');
  for (var i = 0; i < imgs.length; i++) {
    var s = imgs[i].getAttribute('src') || '';
    if (s.indexOf('scontent') > -1 && s.indexOf('s100x100') === -1 && s.indexOf('p100x100') === -1 && s.indexOf('s40x40') === -1 && s.indexOf('s160x160') === -1) {
      out.imgs.push(s);
    }
  }
  return out;
}
