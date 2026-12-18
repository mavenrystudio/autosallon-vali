function() {
  var html = document.documentElement.innerHTML;
  var photoCount = (html.match(/"__isMedia":"Photo"/g) || []).length;
  var storyCount = (html.match(/"creation_story"/g) || []).length;
  var gridCount = (html.match(/"grid_media"/g) || []).length;
  var out = {};
  var re = /"id":"(\d{8,})","__isMedia":"Photo"([\s\S]{0,6000}?)"creation_story":\{"id":"([^"]+)"/g;
  var m;
  while ((m = re.exec(html)) !== null) {
    var b64 = m[3];
    var dec = '';
    try { dec = atob(b64); } catch (e) {}
    var pm = dec.match(/:V:(\d{8,})/);
    out[m[1]] = pm ? pm[1] : dec;
  }
  var byPost = {};
  for (var k in out) {
    var p = out[k];
    if (!byPost[p]) byPost[p] = [];
    byPost[p].push(k);
  }
  return { photoCount: photoCount, storyCount: storyCount, gridCount: gridCount, mapped: Object.keys(out).length, posts: Object.keys(byPost).length };
}
