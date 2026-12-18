const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const VEH = path.join(ROOT, 'public', 'images', 'vehicles');
const OUT = path.join(__dirname, '_chk');

const slug = process.argv[2];
const m = JSON.parse(fs.readFileSync(path.join(VEH, slug, 'manifest.json'), 'utf8'));

(async () => {
  const COLS = 4, CELL = 320, PAD = 6;
  const rows = Math.ceil(m.images.length / COLS);
  const W = COLS * (CELL + PAD) + PAD, H = rows * (CELL + PAD) + PAD;
  const comp = [];
  for (let i = 0; i < m.images.length; i++) {
    const p = path.join(VEH, slug, m.images[i].file);
    const buf = await sharp(p).resize(CELL, CELL, { fit: 'cover' }).jpeg({ quality: 82 }).toBuffer();
    const x = PAD + (i % COLS) * (CELL + PAD);
    const y = PAD + Math.floor(i / COLS) * (CELL + PAD);
    comp.push({ input: buf, left: x, top: y });
    const svg = `<svg width="52" height="26" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="rgba(0,0,0,0.8)"/>
      <text x="8" y="19" font-family="Arial" font-size="15" fill="#fff">${i + 1}</text>
    </svg>`;
    comp.push({ input: Buffer.from(svg), left: x, top: y });
  }
  fs.mkdirSync(OUT, { recursive: true });
  const file = path.join(OUT, 'gal_' + slug + '.jpg');
  await sharp({ create: { width: W, height: H, channels: 3, background: '#111' } })
    .composite(comp).jpeg({ quality: 82 }).toFile(file);
  console.log('wrote', file, 'images', m.images.length);
})();
