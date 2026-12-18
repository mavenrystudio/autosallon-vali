// The manifests recorded the CDN size cap rather than the dimensions of the file that was
// actually delivered, so every width/height is re-read from the file on disk.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const VEHICLES = path.resolve(__dirname, '..', 'public', 'images', 'vehicles');

(async () => {
  const sizes = {};
  for (const slug of fs.readdirSync(VEHICLES)) {
    const dir = path.join(VEHICLES, slug);
    const manifestPath = path.join(dir, 'manifest.json');
    if (!fs.existsSync(manifestPath)) continue;
    const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    for (const img of m.images) {
      const meta = await sharp(path.join(dir, img.file)).metadata();
      img.originalWidth = meta.width;
      img.originalHeight = meta.height;
      const k = meta.width + 'x' + meta.height;
      sizes[k] = (sizes[k] || 0) + 1;
    }
    fs.writeFileSync(manifestPath, JSON.stringify(m, null, 1));
  }
  console.log(sizes);
})();
