const fs = require('fs');
const path = require('path');

const VEH = path.resolve(__dirname, '..', 'public', 'images', 'vehicles');

// slug -> 1-based index of the photograph that should lead the gallery
const PRIMARY = {
  'bmw-x1-2017-21664840': 3,
  'mercedes-benz-c-class-amg-line-2015': 2,
  'mercedes-benz-c-class-c180-2011': 3,
  'skoda-octavia-2013': 2,
  'volkswagen-golf-6-plus-2013': 3,
  'volkswagen-golf-7-2016-05445988': 3,
  'volkswagen-golf-7.5-2018': 3,
  'volkswagen-golf-8-style-2022': 3,
  'volkswagen-tiguan-2019': 3,
  'volkswagen-touran-2007': 4,
};

function baseOf(entry) {
  return entry.file.replace(/\.jpg$/, '');
}

for (const [slug, idx] of Object.entries(PRIMARY)) {
  const dir = path.join(VEH, slug);
  const mp = path.join(dir, 'manifest.json');
  const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
  if (idx < 1 || idx > m.images.length) { console.log('skip', slug, 'index out of range'); continue; }

  const ordered = [m.images[idx - 1], ...m.images.filter((_, i) => i !== idx - 1)];
  const renames = [];
  ordered.forEach((im, i) => {
    const oldBase = baseOf(im);
    const newBase = String(i + 1).padStart(2, '0') + '-' + slug;
    if (oldBase === newBase) return;
    for (const f of [im.file, im.webp, im.avif, ...(im.variants || []).flatMap(v => [v.jpg, v.webp])]) {
      if (!f) continue;
      const oldName = f.startsWith(oldBase) ? f : null;
      if (!oldName) continue;
      renames.push({ from: oldName, to: newBase + f.slice(oldBase.length) });
    }
    im.file = newBase + '.jpg';
    im.webp = newBase + '.webp';
    im.avif = newBase + '.avif';
    im.variants = (im.variants || []).map(v => ({
      width: v.width,
      jpg: newBase + '-' + v.width + '.jpg',
      webp: newBase + '-' + v.width + '.webp',
    }));
  });

  for (const r of renames) fs.renameSync(path.join(dir, r.from), path.join(dir, r.from + '.tmp'));
  for (const r of renames) fs.renameSync(path.join(dir, r.from + '.tmp'), path.join(dir, r.to));

  m.images = ordered;
  fs.writeFileSync(mp, JSON.stringify(m, null, 2));
  console.log('reordered', slug, '-> primary was #' + idx, '| renamed', renames.length, 'files');
}
