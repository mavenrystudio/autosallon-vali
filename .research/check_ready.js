function() {
  var html = document.documentElement.innerHTML;
  var KEY = '"post_id":"';
  var ids = [], seen = {}, p = 0;
  while (true) {
    var k = html.indexOf(KEY, p);
    if (k === -1) break;
    var id = '';
    var i = k + KEY.length;
    while (i < html.length && html.charAt(i) !== '"') { id += html.charAt(i); i++; }
    if (!seen[id]) { seen[id] = 1; ids.push(id); }
    p = k + KEY.length;
  }
  return ids;
}
