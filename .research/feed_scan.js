function() {
  var out = { hrefs: [], texts: [], h: document.body.scrollHeight, y: window.scrollY };
  var as = document.querySelectorAll('a[href*="permalink"], a[href*="story_fbid"], a[href*="posts/"]');
  var seen = {};
  for (var i = 0; i < as.length; i++) {
    var h = as[i].getAttribute('href') || '';
    if (!h) continue;
    var m = h.match(/story_fbid=(pfbid[A-Za-z0-9]+)/);
    var key = m ? m[1] : h;
    if (seen[key]) continue;
    seen[key] = 1;
    out.hrefs.push(h);
  }
  var arts = document.querySelectorAll('div[role="article"]');
  out.arts = arts.length;
  for (var j = 0; j < arts.length; j++) {
    var tx = (arts[j].innerText || '').slice(0, 200);
    if (tx) out.texts.push(tx);
  }
  return out;
}
