function() {
  var html = document.documentElement.innerHTML;
  var out = { url: location.href };
  // Find any 18-digit page-scoped ids (media or post) with 480060 suffix
  var ids = {};
  var re = /(?<![0-9])(\d{15,18}480060)(?![0-9])/g;
  var m;
  while ((m = re.exec(html)) !== null) ids[m[1]] = 1;
  out.pageIds = Object.keys(ids);
  out.pageIdCount = out.pageIds.length;
  // caption-ish text
  var caps = [];
  var re2 = /"text":"((?:[^"\\]|\\.){15,600})"/g;
  while ((m = re2.exec(html)) !== null) {
    var t = m[1];
    if (/vehicle|vitur|vw|mercedes|audi|bmw|opel|ford|renault|golf|tiguan|passat|polo|shume|vetura|sallon/i.test(t)) {
      var d = t.replace(/\\u([0-9a-fA-F]{4})/g, function (x, h) { return String.fromCharCode(parseInt(h, 16)); }).replace(/\\n/g, ' ').replace(/\\"/g, '"');
      if (caps.indexOf(d) === -1) caps.push(d);
    }
  }
  out.caps = caps.slice(0, 30);
  out.capCount = caps.length;
  // counts
  var re3 = /"all_subattachments":\{"count":(\d+)/g;
  var c = [];
  while ((m = re3.exec(html)) !== null) c.push(parseInt(m[1], 10));
  out.counts = c;
  // stories
  var re4 = /"creation_story":\{"id":"([A-Za-z0-9+/=]+)"\}/g;
  var s = {};
  while ((m = re4.exec(html)) !== null) {
    var d2 = ''; try { d2 = atob(m[1]); } catch (e) {}
    var vm = d2.match(/:V:(\d+)/);
    if (vm) s[vm[1]] = 1;
  }
  out.storyPosts = Object.keys(s);
  return out;
}
