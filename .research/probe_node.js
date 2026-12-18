function() {
  var html = document.documentElement.innerHTML;
  var k = html.indexOf('"grid_media"');
  if (k === -1) return { err: 'no grid_media' };
  var seg = html.substr(k, 4000);
  // find first node after grid_media
  var n = seg.indexOf('"node":');
  if (n === -1) return { err: 'no node', seg: seg.substr(0, 1200) };
  var nodeSeg = seg.substr(n, 3000);
  return { nodeSeg: nodeSeg };
}
