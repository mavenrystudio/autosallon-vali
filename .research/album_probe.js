function() {
  var html = document.documentElement.innerHTML;
  var out = { len: html.length, nodes: 0, caps: [], stories: [] };
  var idx = html.indexOf('"grid_media"');
  out.gridIdx = idx;
  if (idx < 0) { out.hasAcc = html.indexOf('accessibility_caption'); return out; }
  var seg = html.substr(idx, 400000);
  var re = /"accessibility_caption":"((?:[^"\\]|\\.)*)"/g, m, n = 0;
  while ((m = re.exec(seg)) !== null && n < 12) { out.caps.push(m[1].slice(0, 220)); n++; }
  out.accCount = (seg.match(/"accessibility_caption":/g) || []).length;
  var re2 = /"creation_story":\{"id":"([^"]+)"/g, k = 0;
  while ((m = re2.exec(seg)) !== null && k < 8) { out.stories.push(m[1]); k++; }
  var re3 = /"media":\{"__typename":"(?:Photo|Video)","__isNode":"(?:Photo|Video)","id":"(\d{15,20})"/g, j = 0;
  out.mids = [];
  while ((m = re3.exec(seg)) !== null && j < 10) { out.mids.push(m[1]); j++; }
  out.vStory = (seg.match(/:V:\d+/g) || []).slice(0, 5);
  return out;
}
