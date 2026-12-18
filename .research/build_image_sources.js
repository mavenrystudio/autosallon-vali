const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const VEH_DIR = path.join(ROOT, 'public', 'images', 'vehicles');
const PAGE_ID = '61564401827268';
const RIGHTS = 'Photographs published by Auto Salloni VALI on their own Facebook page. Redistribution rights for the dealership to confirm.';

const dirs = fs.readdirSync(VEH_DIR).filter(d => fs.existsSync(path.join(VEH_DIR, d, 'manifest.json')));

const rows = [];
const vehicles = [];
for (const slug of dirs) {
  const m = JSON.parse(fs.readFileSync(path.join(VEH_DIR, slug, 'manifest.json'), 'utf8'));
  vehicles.push({
    slug,
    brand: m.brand, model: m.model, year: m.year,
    sourceUrl: m.sourceUrl,
    capturedAt: m.capturedAt,
    imageCount: m.images.length,
  });
  for (const im of m.images) {
    rows.push({
      file: `public/images/vehicles/${slug}/${im.file}`,
      vehicle: `${m.brand || ''} ${m.model || ''}${m.year ? ' ' + m.year : ''}`.trim(),
      slug,
      postUrl: m.sourceUrl,
      photoUrl: im.sourcePhotoUrl || null,
      sourceMediaId: im.sourceMediaId || null,
      originalResolution: `${im.originalWidth}x${im.originalHeight}`,
      capturedAt: m.capturedAt,
      rights: RIGHTS,
    });
  }
}

const index = {
  generatedAt: new Date().toISOString(),
  source: {
    pageName: 'Auto Salloni VALI | Pristina',
    pageUrl: `https://www.facebook.com/${PAGE_ID}/`,
    pageId: PAGE_ID,
    method: 'Public Facebook posts read through the page timeline and the public post embed. No login, paywall or download restriction was bypassed.',
  },
  rights: RIGHTS,
  rightsNote: 'Every photograph below was published by Auto Salloni VALI on their own page. The dealership should confirm that it holds the rights to reuse them on its own website.',
  totals: { vehicles: vehicles.length, images: rows.length },
  vehicles,
  images: rows,
};
fs.writeFileSync(path.join(ROOT, 'data', 'image-sources.json'), JSON.stringify(index, null, 1));

const md = [];
md.push('# Image sources');
md.push('');
md.push('Every vehicle photograph on this site was published by **Auto Salloni VALI** on their own Facebook page.');
md.push('');
md.push(`- Page: https://www.facebook.com/${PAGE_ID}/`);
md.push('- Collection method: public Facebook posts read through the page timeline and the public post embed. No login, paywall or download restriction was bypassed.');
md.push(`- Vehicles with photographs: **${vehicles.length}**`);
md.push(`- Total photographs: **${rows.length}**`);
md.push('');
md.push('## Rights');
md.push('');
md.push(RIGHTS);
md.push('');
md.push('The dealership should confirm that it holds the rights to reuse these photographs on its own website. Until that confirmation, treat the catalogue images as pending clearance.');
md.push('');
md.push('## Branding');
md.push('');
md.push('| File | Source |');
md.push('| --- | --- |');
md.push(`| \`public/images/branding/logo.jpg\` | Facebook page profile picture of Auto Salloni VALI |`);
md.push(`| \`public/images/branding/wordmark.jpg\` | Crop of the same profile picture, wordmark only |`);
md.push('');
md.push('## Per-vehicle sources');
md.push('');
md.push('| Vehicle | Photographs | Source post |');
md.push('| --- | --- | --- |');
for (const v of vehicles) {
  md.push(`| ${v.brand || ''} ${v.model || ''}${v.year ? ' ' + v.year : ''} | ${v.imageCount} | ${v.sourceUrl} |`);
}
md.push('');
md.push('The full per-image record, including the original resolution and the individual photo permalink, is in `data/image-sources.json`. Each vehicle folder also carries its own `manifest.json`.');
md.push('');

fs.writeFileSync(path.join(ROOT, 'public', 'images', 'SOURCES.md'), md.join('\n'));
console.log('vehicles', vehicles.length, 'images', rows.length);
console.log('wrote data/image-sources.json and public/images/SOURCES.md');
