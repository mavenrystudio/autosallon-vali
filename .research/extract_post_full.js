function() {
  var html = document.documentElement.innerHTML;
  var re = /https:\/\/[a-z0-9.-]*fbcdn\.net[^"'\\ )<>]+/g, m;
  var urls = [];
  while ((m = re.exec(html)) !== null) urls.push(m[0].replace(/&amp;/g, '&'));
  var best = {};
  for (var i = 0; i < urls.length; i++) {
    var u = urls[i];
    var fm = u.match(/\/([0-9]+_[0-9]+_[0-9]+)_n\.(jpg|jpg_)/);
    if (!fm) continue;
    var f = fm[1];
    var w = 0, h = 0;
    var cstp = u.match(/cstp=mx(\d+)x(\d+)/);
    if (cstp) { w = parseInt(cstp[1], 10); h = parseInt(cstp[2], 10); }
    else { var ctp = u.match(/ctp=s(\d+)x(\d+)/); if (ctp) { w = parseInt(ctp[1], 10); h = parseInt(ctp[2], 10); } }
    var area = w * h;
    if (!best[f] || area > best[f].area) best[f] = { file: f, mediaId: fm[1].split('_')[1], photoId: fm[1].split('_')[2], url: u, area: area, w: w, h: h };
  }
  var out = [];
  for (var k in best) out.push({ f: best[k].file, m: best[k].mediaId, p: best[k].photoId, u: best[k].url, w: best[k].w, h: best[k].h });
  var cnt = null, am = html.match(/"all_subattachments":\{"count":(\d+)/);
  if (am) cnt = parseInt(am[1], 10);
  var ct = null, cm = html.match(/"creation_time":(\d{9,12})/);
  if (cm) ct = parseInt(cm[1], 10);
  var midSet = {}, re2 = /"media":\{"__typename":"(?:Photo|Video)","__isNode":"(?:Photo|Video)","id":"(\d{15,20})"/g, m2;
  while ((m2 = re2.exec(html)) !== null) midSet[m2[1]] = 1;
  var title = document.title;
  return { cnt: cnt, ct: ct, imgs: out, mids: Object.keys(midSet), title: title };
}
