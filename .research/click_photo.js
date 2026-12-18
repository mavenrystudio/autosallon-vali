function() {
  var target = window.__ASV_PID__;
  var links = document.querySelectorAll('a[href*="fbid="]');
  var out = { total: links.length, href: null, clicked: false };
  for (var i = 0; i < links.length; i++) {
    var h = links[i].getAttribute('href') || '';
    if (h.indexOf('set=pcb.' + target) > -1 && h.indexOf('fbid=') > -1) {
      out.href = h;
      links[i].click();
      out.clicked = true;
      break;
    }
  }
  return out;
}
