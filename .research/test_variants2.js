const fs = require('fs');
const s = JSON.parse(fs.readFileSync('signed_dom.json', 'utf8'));
const keys = Object.keys(s);
const u = s[keys[0]].replace(/&amp;/g, '&');
const base = u.split('&oh=')[0];
const variants = {
  orig: u,
  nostp: u.replace(/stp=dst-jpg_s\d+x\d+_/, 'stp=dst-jpg_'),
  ctp960: u.replace(/ctp=s\d+x\d+/, 'ctp=s960x720'),
  ctp1536: u.replace(/ctp=s\d+x\d+/, 'ctp=s1536x2048'),
  plain: base,
  plainctp: base + '&ctp=s1536x2048'
};
(async () => {
  for (const [k, v] of Object.entries(variants)) {
    try {
      const r = await fetch(v, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const b = Buffer.from(await r.arrayBuffer());
      fs.writeFileSync('v_' + k + '.jpg', b);
      // parse jpeg dims
      let i = 2, w = 0, h = 0;
      while (i < b.length) {
        if (b[i] !== 0xFF) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
          h = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); break;
        }
        i += 2 + b.readUInt16BE(i + 2);
      }
      console.log(k.padEnd(9), r.status, String(b.length).padStart(8), w + 'x' + h);
    } catch (e) { console.log(k, 'ERR', e.message); }
  }
})();
