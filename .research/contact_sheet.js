const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const VEH = path.join(ROOT, 'public', 'images', 'vehicles');
const OUT = path.join(__dirname, '_chk');

const args = process.argv.slice(2);
const pick = args[0] || 'first';        // first | featured | sample
const count = parseInt(args[1] || '24', 10);
const name = args[2] || 'sheet';
const start = parseInt(args[3] || '0', 10);

(async () => {
  const dirs = fs.readdirSync(VEH).filter(d => fs.existsSync(path.join(VEH, d, 'manifest.json')));
  const manifests = dirs.map(d => JSON.parse(fs.readFileSync(path.join(VEH, d, 'manifest.json'), 'utf8')));
  manifests.sort((a, b) => (a.slug < b.slug ? -1 : 1));

  let list;
  if (pick === 'featured') {
    const inv = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'inventory.json'), 'utf8'));
    const slugs = inv.vehicles.filter(v => v.featured).map(v => v.slug);
    list = manifests.filter(m => slugs.includes(m.slug));
  } else if (pick === 'sample') {
    const step = Math.max(1, Math.floor(manifests.length / count));
    list = manifests.filter((_, i) => i % step === 0).slice(0, count);
  } else {
    list = manifests.slice(start, start + count);
  }

  const COLS = 4, CELL = 300, PAD = 6;
  const rows = Math.ceil(list.length / COLS);
  const W = COLS * (CELL + PAD) + PAD, H = rows * (CELL + PAD) + PAD;
  const comp = [];
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    if (!m.images.length) continue;
    const img = m.images[0];
    const p = path.join(VEH, m.slug, img.file);
    if (!fs.existsSync(p)) continue;
    const buf = await sharp(p).resize(CELL, CELL, { fit: 'cover' }).jpeg({ quality: 80 }).toBuffer();
    const x = PAD + (i % COLS) * (CELL + PAD);
    const y = PAD + Math.floor(i / COLS) * (CELL + PAD);
    comp.push({ input: buf, left: x, top: y });
    const label = `${pick === 'first' ? '[' + (start + i) + '] ' : ''}${m.brand || ''} ${m.model || ''} ${m.year || ''}`.trim();
    const svg = `<svg width="${CELL}" height="26" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="rgba(0,0,0,0.72)"/>
      <text x="6" y="18" font-family="Arial" font-size="13" fill="#fff">${label.replace(/&/g, 'and').slice(0, 40)}</text>
    </svg>`;
    comp.push({ input: Buffer.from(svg), left: x, top: y + CELL - 26 });
  }
  fs.mkdirSync(OUT, { recursive: true });
  await sharp({ create: { width: W, height: H, channels: 3, background: '#111' } })
    .composite(comp).jpeg({ quality: 82 }).toFile(path.join(OUT, name + '.jpg'));
  console.log('wrote', path.join(OUT, name + '.jpg'), 'vehicles', list.length);
})();
