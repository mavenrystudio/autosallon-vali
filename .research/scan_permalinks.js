function() {
  var res = { posts: [], h: document.body.scrollHeight, y: window.scrollY };
  // find permalinks
  var links = document.querySelectorAll('a[href*="permalink"], a[href*="story_fbid"]');
  var seen = {};
  for (var i = 0; i < links.length; i++) {
    var h = links[i].getAttribute('href') || '';
    var m = h.match(/story_fbid=([A-Za-z0-9]+)/);
    if (!m) continue;
    var key = m[1];
    if (seen[key]) continue;
    seen[key] = 1;
    var node = links[i];
    // climb to a container that holds text
    var txt = '';
    var el = node;
    for (var up = 0; up < 8 && el; up++) {
      el = el.parentElement;
      if (!el) break;
      var t = (el.innerText || '').trim();
      if (t.length > txt.length && t.length < 1200) txt = t;
    }
    res.posts.push({ pfbid: key, text: txt.slice(0, 200) });
  }
  return res;
}
