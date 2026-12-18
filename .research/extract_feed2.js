function() {
  var out = [];
  var arts = document.querySelectorAll('div[role="article"], div[data-pagelet^="FeedUnit"]');
  for (var i = 0; i < arts.length; i++) {
    var a = arts[i];
    var txt = (a.innerText || '').trim();
    var links = a.querySelectorAll('a[href*="/posts/"], a[href*="story_fbid"], a[href*="/photo"]');
    var hrefs = [];
    for (var j = 0; j < links.length && j < 6; j++) {
      var h = links[j].getAttribute('href') || '';
      var m = h.match(/story_fbid=(\d+)/) || h.match(/\/posts\/(\d+)/) || h.match(/fbid=(\d+)/);
      if (m && hrefs.indexOf(m[1]) === -1) hrefs.push(m[1]);
    }
    var imgs = a.querySelectorAll('img');
    var files = [];
    for (var k = 0; k < imgs.length; k++) {
      var s = imgs[k].currentSrc || imgs[k].src || '';
      if (s.indexOf('scontent') === -1) continue;
      var p = s.split('?')[0];
      var f = p.split('/').pop();
      if (files.indexOf(f) === -1) files.push(f);
    }
    out.push({ idx: i, ids: hrefs, imgs: files.length, text: txt.slice(0, 260) });
  }
  return { count: out.length, arts: out };
}
