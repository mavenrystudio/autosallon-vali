function() {
  var res = { pf: [], ids: [], h: document.body.scrollHeight };
  var links = document.querySelectorAll('a[href*="story_fbid"]');
  var seen = {};
  for (var i = 0; i < links.length; i++) {
    var h = links[i].getAttribute('href') || '';
    var m = h.match(/story_fbid=([A-Za-z0-9]+)/);
    if (!m || seen[m[1]]) continue;
    seen[m[1]] = 1;
    res.pf.push(m[1]);
    var mid = h.match(/fbid=(\d{8,})/);
    if (mid) res.ids.push(mid[1]);
  }
  return res;
}
