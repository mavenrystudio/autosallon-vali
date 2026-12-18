function() {
  var out = { units: [], links: [], h: document.body.scrollHeight };
  // m.facebook feed units
  var sels = ['div[data-store*="post"]', 'div[data-ft*="top_level"]', 'div[role="article"]', 'div._5rtr', 'div.mm'];
  var nodes = null;
  for (var s = 0; s < sels.length; s++) {
    var n = document.querySelectorAll(sels[s]);
    if (n.length > (nodes ? nodes.length : 0)) nodes = n;
  }
  out.unitSel = nodes ? nodes.length : 0;
  if (nodes) {
    for (var i = 0; i < nodes.length; i++) {
      var tx = (nodes[i].innerText || '').trim();
      var lk = nodes[i].querySelectorAll('a[href*="fbid"], a[href*="story_fbid"], a[href*="/posts/"]');
      var ids = [];
      for (var j = 0; j < lk.length; j++) {
        var h = lk[j].getAttribute('href') || '';
        var m = h.match(/fbid=(\d{8,})/) || h.match(/story_fbid=([A-Za-z0-9]+)/);
        if (m && ids.indexOf(m[1]) === -1) ids.push(m[1]);
      }
      out.units.push({ ids: ids, text: tx.slice(0, 400) });
    }
  }
  // pagination links
  var all = document.querySelectorAll('a[href]');
  for (var k = 0; k < all.length; k++) {
    var hh = all[k].getAttribute('href') || '';
    if (/page=|cursor=|timeline\?/.test(hh) && out.links.indexOf(hh) === -1) out.links.push(hh.slice(0, 200));
  }
  return out;
}
