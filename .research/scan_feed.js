function() {
  var ids = [];
  var seen = {};
  var all = document.querySelectorAll('a[href*="story_fbid"], a[href*="/posts/"]');
  for (var i = 0; i < all.length; i++) {
    var h = all[i].getAttribute('href') || '';
    var m = h.match(/story_fbid=(\d+)/) || h.match(/\/posts\/(\d+)/);
    if (!m) continue;
    if (seen[m[1]]) continue;
    seen[m[1]] = 1;
    ids.push(m[1]);
  }
  var body = document.body.innerText || '';
  return { ids: ids, len: body.length, body: body.substr(0, 6000) };
}
