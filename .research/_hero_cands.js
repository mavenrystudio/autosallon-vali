const sharp = require('sharp');
const inv = require('../data/inventory.json');

(async () => {
  const L = inv.vehicles.filter(v => !v.archived);
  const cands = L.filter(v => v.images[0] && v.images[0].width >= 1600);
  const W = 480, H = 360, cols = 4, rows = Math.ceil(cands.length / cols);
  const comps = [];
  for (let i = 0; i < cands.length; i++) {
    const v = cands[i];
    const buf = await sharp('../public' + v.images[0].file).resize(W, H, { fit: 'cover' }).toBuffer();
    const x = (i % cols) * W, y = Math.floor(i / cols) * H;
    const svg = Buffer.from('<svg width="' + W + '" height="34"><rect width="100%" height="100%" fill="#000" opacity="0.75"/><text x="8" y="23" font-family="Arial" font-size="18" fill="#fff">[' + i + '] ' + v.slug.slice(0, 34) + '</text></svg>');
    comps.push({ input: buf, left: x, top: y });
    comps.push({ input: svg, left: x, top: y });
  }
  await sharp({ create: { width: cols * W, height: rows * H, channels: 3, background: '#111' } })
    .composite(comps).jpeg({ quality: 85 }).toFile('_chk/hero_candidates.jpg');
  console.log('ok', cands.length, cands.map((v, i) => i + ':' + v.slug).join(' | '));
})();
