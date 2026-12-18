function() {
  var out = { sets: [], albums: [], scrollY: window.scrollY, h: document.body.scrollHeight };
  var as = document.querySelectorAll('a[href*="media/set"], a[href*="set=a."], a[href*="/photos/a."]');
  var seen = {};
  for (var i = 0; i < as.length; i++) {
    var h = as[i].getAttribute('href') || '';
    var m = h.match(/set=a\.(\d+)/) || h.match(/photos\/a\.(\d+)/);
    var id = m ? m[1] : null;
    var txt = '';
    var el = as[i];
    for (var u = 0; u < 8 && el; u++) {
      el = el.parentElement;
      if (!el) break;
      var t = (el.innerText || '').trim();
      if (t.length > txt.length && t.length < 400) txt = t;
    }
    var key = (id || h) + '|' + txt.slice(0, 60);
    if (seen[key]) continue;
    seen[key] = 1;
    out.sets.push({ id: id, href: h.slice(0, 140), text: txt.replace(/\n+/g, ' | ').slice(0, 140) });
  }
  // Relay album nodes: "media_set":{"id":..,"name":..}
  var html = document.documentElement.innerHTML;
  var re = /"media_set":\{[^{}]{0,400}?\}/g;
  var m2;
  var found = [];
  while ((m2 = re.exec(html)) !== null) {
    var seg = m2[0];
    var idm = seg.match(/"id":"?(\d+)"?/);
    var nm = seg.match(/"name":"([^"]*)"/);
    found.push({ id: idm ? idm[1] : null, name: nm ? nm[1] : null });
    if (found.length > 60) break;
  }
  out.albums = found;
  return out;
}
