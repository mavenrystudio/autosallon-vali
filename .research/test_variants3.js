const fs = require('fs');
const a = JSON.parse(fs.readFileSync('assigned.json', 'utf8')).posts;
const url = a[0].images[0].url.replace(/&amp;/g, '&');
console.log('src:', url.slice(0, 220));
const cstp = url.match(/cstp=mx(\d+x\d+)/);
console.log('cstp:', cstp && cstp[1]);
const variants = {
  asis: url,
  ctpMax: cstp ? url.replace(/ctp=s\d+x\d+/, 'ctp=s' + cstp[1]) : null,
  ctpBig: url.replace(/ctp=s\d+x\d+/, 'ctp=s1600x1600'),
  stpBig: url.replace(/stp=dst-jpg_p\d+x\d+_tt6/, 'stp=dst-jpg_tt6')
};
(async () => {
  for (const [k, v] of Object.entries(variants)) {
    if (!v) { console.log(k, 'skip'); continue; }
    try {
      const r = await fetch(v, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const b = Buffer.from(await r.arrayBuffer());
      let i = 2, w = 0, h = 0;
      while (i < b.length) {
        if (b[i] !== 0xFF) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) { h = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); break; }
        i += 2 + b.readUInt16BE(i + 2);
      }
      console.log(k.padEnd(8), r.status, String(b.length).padStart(8), w + 'x' + h);
    } catch (e) { console.log(k, 'ERR', e.message); }
  }
  // how many urls carry cstp and what max sizes exist
  let tot = 0, withCstp = 0; const sizes = {};
  for (const p of a) for (const im of p.images) {
    tot++; const m = im.url.match(/cstp=mx(\d+x\d+)/); if (m) { withCstp++; sizes[m[1]] = (sizes[m[1]] || 0) + 1; }
  }
  console.log('assigned urls', tot, 'withCstp', withCstp);
  console.log('cstp size histogram:', JSON.stringify(sizes));
})();
