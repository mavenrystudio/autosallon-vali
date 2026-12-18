// Regenerates the responsive variant set for every vehicle photograph.
// A variant is written only when the original is wider than it, so a 960px source never
// gets an upscaled 1600px file. Every width carries jpg, webp and avif so <picture> can
// offer all three formats at every breakpoint.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const VEHICLES = path.join(ROOT, 'public', 'images', 'vehicles');
const WIDTHS = [640, 1024, 1600];

(async () => {
  let written = 0, skipped = 0;
  for (const slug of fs.readdirSync(VEHICLES)) {
    const dir = path.join(VEHICLES, slug);
    const manifestPath = path.join(dir, 'manifest.json');
    if (!fs.existsSync(manifestPath)) continue;
    const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    for (const img of m.images) {
      const src = path.join(dir, img.file);
      if (!fs.existsSync(src)) { skipped++; continue; }
      const meta = await sharp(src).metadata();
      const variants = [];
      for (const w of WIDTHS) {
        if (meta.width <= w) continue;
        const base = img.file.replace(/\.jpg$/, '');
        const names = { width: w, jpg: `${base}-${w}.jpg`, webp: `${base}-${w}.webp`, avif: `${base}-${w}.avif` };
        const resized = sharp(src).resize({ width: w, withoutEnlargement: true });
        await resized.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(dir, names.jpg));
        await resized.clone().webp({ quality: 82 }).toFile(path.join(dir, names.webp));
        await resized.clone().avif({ quality: 55 }).toFile(path.join(dir, names.avif));
        written += 3;
        variants.push(names);
      }
      img.variants = variants;
    }
    fs.writeFileSync(manifestPath, JSON.stringify(m, null, 1));
  }
  console.log('variant files written', written, '| images without source', skipped);
})();
