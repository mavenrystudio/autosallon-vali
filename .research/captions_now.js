function() {
  var out = [];
  var nodes = document.querySelectorAll('div[data-ad-preview="message"], div[dir="auto"]');
  for (var i = 0; i < nodes.length; i++) {
    var t = (nodes[i].innerText || '').trim();
    if (!t || t.length < 15 || t.length > 500) continue;
    if (/^(Facebook|Photo|Video|Shared post|Write a comment)$/.test(t)) continue;
    if (out.indexOf(t) === -1) out.push(t);
  }
  return { n: out.length, texts: out, h: document.body.scrollHeight };
}
