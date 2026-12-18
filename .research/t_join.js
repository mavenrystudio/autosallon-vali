const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Referer': 'https://www.facebook.com/', 'Accept-Language': 'en-US,en;q=0.9' };
const signed = JSON.parse(fs.readFileSync('signed_dom.json', 'utf8'));
function dims(b) { let i = 2; while (i < b.length) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1]; if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } return [0, 0]; }
(async () => {
  const pid = '122233384772480060';
  const url = 'https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/61564401827268/posts/' + pid) + '&show_text=true';
  const html = await (await fetch(url, { headers: H })).text();
  const imgs = [...new Set([...html.matchAll(/https:\/\/scontent[^"'\\ ]+?\.jpg[^"'\\ ]*/g)].map(m => m[0].replace(/&amp;/g, '&')))];
  console.log('plugin imgs', imgs.length);
  for (const u of imgs) {
    const f = (u.match(/\/([0-9]+_[0-9]+_[0-9]+)_n\.jpg/) || [])[1];
    const inSigned = f && signed[f + '_n.jpg'];
    const r = await fetch(u, { headers: H });
    const b = Buffer.from(await r.arrayBuffer());
    console.log('PLUGIN ', (f || '?').slice(0, 40).padEnd(42), r.status, String(b.length).padStart(7), dims(b).join('x'), 'inAlbum:', !!inSigned);
    if (inSigned) {
      const hi = inSigned.replace(/ctp=s\d+x\d+/, 'ctp=s' + (inSigned.match(/cstp=mx(\d+x\d+)/) || [, '960x720'])[1]);
      const r2 = await fetch(hi, { headers: H });
      const b2 = Buffer.from(await r2.arrayBuffer());
      console.log('ALBUM  ', hi.includes('cstp=mx') ? 'cstp' : 'nocstp', r2.status, String(b2.length).padStart(7), dims(b2).join('x'));
    }
  }
})();
