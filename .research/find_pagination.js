function() {
  var html = document.documentElement.innerHTML;
  var out = { links: [], docids: [], queryIds: [] };
  var as = document.querySelectorAll('a[href]');
  for (var i = 0; i < as.length; i++) {
    var h = as[i].getAttribute('href') || '';
    if (!h) continue;
    if (/timeline|page=|cursor|section=|posts/i.test(h) && out.links.indexOf(h) === -1) out.links.push(h.slice(0, 300));
  }
  var m, re = /"doc_id":(\d+)/g;
  while ((m = re.exec(html)) !== null) if (out.docids.indexOf(m[1]) === -1) out.docids.push(m[1]);
  re = /"query_id":"?(\d+)"?/g;
  while ((m = re.exec(html)) !== null) if (out.queryIds.indexOf(m[1]) === -1) out.queryIds.push(m[1]);
  // scrollable containers
  var sc = [];
  var divs = document.querySelectorAll('div');
  for (var j = 0; j < divs.length && sc.length < 12; j++) {
    if (divs[j].scrollHeight > divs[j].clientHeight + 300 && divs[j].clientHeight > 200) {
      sc.push({ cls: (divs[j].className || '').toString().slice(0, 60), sh: divs[j].scrollHeight, ch: divs[j].clientHeight });
    }
  }
  out.scrollers = sc;
  return out;
}
