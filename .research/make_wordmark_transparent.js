// The wordmark is a crop of the dealership's profile picture and sits on a pure black
// background. A black box is visible wherever the header sits over a photograph, and
// mix-blend-mode cannot remove it because the fixed header is its own stacking context.
// Un-premultiplying against black turns the background into real transparency: for every
// pixel, alpha = max(R,G,B) and colour = colour / alpha, so compositing over black
// reproduces the original exactly.
const path = require('path');
const sharp = require('sharp');

const SRC = path.resolve(__dirname, '..', 'public/images/branding/wordmark.jpg');
const DEST = path.resolve(__dirname, '..', 'public/images/branding/wordmark.png');
const WIDTH = 600;

(async () => {
  const { data, info } = await sharp(SRC)
    .resize({ width: WIDTH })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += info.channels, j += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const max = Math.max(r, g, b);
    if (max < 16) continue; // JPEG noise in the black field
    const alpha = max / 255;
    out[j] = Math.min(255, Math.round(r / alpha));
    out[j + 1] = Math.min(255, Math.round(g / alpha));
    out[j + 2] = Math.min(255, Math.round(b / alpha));
    out[j + 3] = max;
  }

  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(DEST);

  const meta = await sharp(DEST).metadata();
  console.log(`wrote ${path.relative(process.cwd(), DEST)} ${meta.width}x${meta.height} alpha=${meta.hasAlpha}`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
