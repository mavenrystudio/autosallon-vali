const https = require('https');
function dims(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return { type: 'png', w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { type: 'jpg', h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    const len = buf.readUInt16BE(i + 2);
    i += 2 + len;
  }
  return { type: 'unknown' };
}
function get(url) {
  return new Promise((res) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36', 'Accept': 'image/avif,image/webp,image/*,*/*;q=0.8', 'Referer': 'https://www.facebook.com/' } }, (r) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => { const b = Buffer.concat(chunks); res({ status: r.statusCode, len: b.length, ct: r.headers['content-type'], ...dims(b) }); });
    }).on('error', (e) => res({ error: e.message }));
  });
}
(async () => {
  const base = process.argv[2];
  const ctps = ['s590x590','s720x720','s960x720','s1080x810','s1200x900','s1440x1080','s1920x1440','s2048x2048','s1080x1920','s1440x2560'];
  for (const c of ctps) {
    const u = base.replace(/ctp=[^&]*/, 'ctp=' + c);
    const r = await get(u);
    console.log(c.padEnd(12), JSON.stringify(r));
  }
})();
