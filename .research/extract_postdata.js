function() {
  var html = document.documentElement.innerHTML;
  var out = { postIds: [], caps: [] };
  var re = /"post_id":"(\d+)"/g, m;
  while ((m = re.exec(html)) !== null) if (out.postIds.indexOf(m[1]) === -1) out.postIds.push(m[1]);
  var re2 = /"message":\{"text":"((?:[^"\\]|\\.){10,900})"/g;
  while ((m = re2.exec(html)) !== null) {
    var t = m[1].replace(/\\u([0-9a-fA-F]{4})/g, function (x, h) { return String.fromCharCode(parseInt(h, 16)); })
      .replace(/\\n/g, ' ').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    if (out.caps.indexOf(t) === -1) out.caps.push(t);
  }
  var re3 = /"all_subattachments":\{"count":(\d+)/g;
  var cnts = [];
  while ((m = re3.exec(html)) !== null) cnts.push(parseInt(m[1], 10));
  out.counts = cnts;
  return out;
}
