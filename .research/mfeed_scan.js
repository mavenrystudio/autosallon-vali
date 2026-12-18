function() {
  var res = { posts: [], h: document.body.scrollHeight, y: window.scrollY, len: document.body.innerText.length };
  var links = document.querySelectorAll('a[href*="story_fbid"], a[href*="/posts/"], a[href*="permalink"], a[href*="fbid="]');
  var seen = {};
  for (var i = 0; i < links.length; i++) {
    var h = links[i].getAttribute('href') || '';
    var m = h.match(/story_fbid=([A-Za-z0-9]+)/) || h.match(/fbid=(\d{8,})/);
    var key = m ? m[1] : h;
    if (seen[key]) continue;
    seen[key] = 1;
    var txt = '';
    var el = links[i];
    for (var up = 0; up < 10 && el; up++) {
      el = el.parentElement;
      if (!el) break;
      var t = (el.innerText || '').trim();
      if (t.length > txt.length && t.length < 1500) txt = t;
    }
    res.posts.push({ href: h.slice(0, 160), key: key, text: txt.slice(0, 300) });
  }
  // Also: article blocks
  var arts = document.querySelectorAll('div[data-store*="post"], div[role="article"], div._5rtr, div._5jmm');
  res.arts = arts.length;
  var atexts = [];
  for (var j = 0; j < arts.length; j++) {
    var tx = (arts[j].innerText || '').trim();
    if (tx.length > 20) atexts.push(tx.slice(0, 300));
  }
  res.artsText = atexts;
  return res;
}
