function() {
  var html = document.documentElement.innerHTML;
  var i = html.indexOf('"grid_media"');
  if (i === -1) return { err: 'no grid_media' };
  var seg = html.substr(i, 400000);
  var j = seg.indexOf('"edges"');
  var seg2 = seg.substr(j);
  // find first complete node object by brace matching
  var ns = seg2.indexOf('"node":{');
  var depth = 0, end = -1;
  for (var k = ns + 6; k < seg2.length; k++) {
    var ch = seg2.charAt(k);
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) { end = k + 1; break; } }
  }
  var nodeStr = seg2.substring(ns + 7, end - 1);
  var keys = [];
  var re = /"([A-Za-z_]+)":/g, m;
  while ((m = re.exec(nodeStr)) !== null) if (keys.indexOf(m[1]) === -1) keys.push(m[1]);
  return { nodeLen: nodeStr.length, keys: keys, node: nodeStr.slice(0, 3000) };
}
