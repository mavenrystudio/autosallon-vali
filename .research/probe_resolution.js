const fs = require('fs');
const sharp = require('sharp');

const imgs = JSON.parse(fs.readFileSync('vehicle_images.json', 'utf8'));
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Referer': 'https://www.facebook.com/', 'Accept-Language': 'en-US,en;q=0.9' };

const c = imgs['122231380700480060'][0];
const url = c.url;
console.log('full url:\n', url, '\n');

const variants = [
  ['as-is', url],
  ['ctp=s960x720', url.replace(/ctp=s\d+x\d+/, 'ctp=s960x720')],
  ['cstp=mx2048x1536 + ctp=s2048x1536', url.replace(/cstp=mx\d+x\d+/, 'cstp=mx2048x1536').replace(/ctp=s\d+x\d+/, 'ctp=s2048x1536')],
  ['cstp=mx1920x1440 + ctp=s1920x1440', url.replace(/cstp=mx\d+x\d+/, 'cstp=mx1920x1440').replace(/ctp=s\d+x\d+/, 'ctp=s1920x1440')],
  ['no ctp', url.replace(/&ctp=s\d+x\d+/, '')],
];

(async () => {
  for (const [label, u] of variants) {
    try {
      const r = await fetch(u, { headers: H });
      if (!r.ok) { console.log(label, '-> HTTP', r.status); continue; }
      const b = Buffer.from(await r.arrayBuffer());
      const m = await sharp(b).metadata();
      console.log(label, '->', m.width + 'x' + m.height, (b.length / 1024).toFixed(0) + 'KB');
    } catch (e) { console.log(label, '-> ERR', e.message); }
  }
})();
