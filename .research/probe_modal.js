function() {
  var html = document.documentElement.innerHTML;
  var BS = String.fromCharCode(92);
  function unesc(s) {
    var out = '', i = 0;
    while (i < s.length) {
      var ch = s.charAt(i);
      if (ch === BS) { var n = s.charAt(i + 1); if (n === 'n') { out += '\n'; i += 2; continue; } if (n === 'u') { out += String.fromCharCode(parseInt(s.substr(i + 2, 4), 16)); i += 6; continue; } out += n; i += 2; continue; }
      out += ch; i++;
    }
    return out;
  }
  function grabStr(str, key) {
    var k = str.indexOf(key);
    if (k === -1) return null;
    var out = '', i = k + key.length;
    while (i < str.length) { var ch = str.charAt(i); if (ch === BS) { out += str.charAt(i + 1); i += 2; continue; } if (ch === '"') break; out += ch; i++; }
    return unesc(out);
  }
  var out = { url: location.href };
  // creation stories
  var stories = {}, re = /"creation_story":\{"id":"([A-Za-z0-9+/=]+)"\}/g, m;
  while ((m = re.exec(html)) !== null) {
    var d = ''; try { d = atob(m[1]); } catch (e) {}
    stories[d] = (stories[d] || 0) + 1;
  }
  out.stories = Object.keys(stories).slice(0, 30);
  out.vStories = Object.keys(stories).filter(function (s) { return /:V:\d+/.test(s); });
  // post ids
  var pids = {}, re2 = /"post_id":"(\d{8,})"/g;
  while ((m = re2.exec(html)) !== null) pids[m[1]] = 1;
  out.postIds = Object.keys(pids);
  // captions
  var caps = [], re3 = /"message":\{"text":"((?:[^"\\]|\\.){10,900})"/g;
  while ((m = re3.exec(html)) !== null) {
    var t = unesc(m[1]).replace(/\n/g, ' ').slice(0, 300);
    if (caps.indexOf(t) === -1) caps.push(t);
  }
  out.caps = caps.slice(0, 10);
  // counts
  var cnts = [], re4 = /"all_subattachments":\{"count":(\d+)/g;
  while ((m = re4.exec(html)) !== null) cnts.push(parseInt(m[1], 10));
  out.counts = cnts;
  // photo ids
  var ph = {}, re5 = /"id":"(\d{8,})","__isMedia":"Photo"/g;
  while ((m = re5.exec(html)) !== null) ph[m[1]] = 1;
  out.photoIds = Object.keys(ph);
  out.photoCount = out.photoIds.length;
  return out;
}
