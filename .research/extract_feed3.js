function() {
  var out = [];
  var seen = {};
  var all = document.querySelectorAll('a[href]');
  for (var i = 0; i < all.length; i++) {
    var h = all[i].getAttribute('href') || '';
    var m = h.match(/story_fbid=(\d+)/);
    if (!m) continue;
    if (seen[m[1]]) continue;
    seen[m[1]] = 1;
    out.push(m[1]);
  }
  // also collect all visible text lines that look like vehicle captions
  var lines = [];
  var body = document.body.innerText || '';
  var parts = body.split('\n');
  for (var k = 0; k < parts.length; k++) {
    var t = parts[k].trim();
    if (t.length < 12 || t.length > 220) continue;
    if (!/[A-Za-z]{3}/.test(t)) continue;
    lines.push(t);
  }
  return { postIds: out, lineCount: lines.length, lines: lines };
}
