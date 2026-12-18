function() {
  var imgs = document.querySelectorAll('img');
  var out = [];
  var withOh = 0, without = 0;
  for (var i = 0; i < imgs.length; i++) {
    var s = imgs[i].currentSrc || imgs[i].src || '';
    if (s.indexOf('scontent') === -1) continue;
    if (s.indexOf('oh=') > -1) withOh++; else without++;
    var p = s.split('?')[0];
    out.push({ file: p.split('/').pop(), url: s, signed: s.indexOf('oh=') > -1 });
  }
  var seen = {}, uniq = [];
  for (var j = 0; j < out.length; j++) { if (!seen[out[j].file]) { seen[out[j].file] = 1; uniq.push(out[j]); } }
  return { total: imgs.length, matched: out.length, uniq: uniq.length, withOh: withOh, without: without, sample: uniq.slice(0, 2) };
}
