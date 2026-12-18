const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', 'public', 'images', 'vehicles');
const inv = JSON.parse(fs.readFileSync('inventory_parsed.json', 'utf8'));
const APPLY = process.argv.includes('--apply');

function slugify(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9.]+/g, '-').replace(/\.{2,}/g, '.').replace(/^-+|-+$/g, '').slice(0, 60);
}

const used = new Map();
const want = new Map();
for (const v of inv) {
  const base = [v.brand, v.model, v.year].filter(Boolean).join(' ');
  let slug = slugify(base) || 'vehicle';
  if (used.has(slug)) slug = slug + '-' + String(v.canonicalId).slice(-14, -6);
  while (used.has(slug)) slug = slug + 'x';
  used.set(slug, 1);
  want.set(v.canonicalId, slug);
}

const stale = [];
for (const d of fs.readdirSync(ROOT)) {
  const mp = path.join(ROOT, d, 'manifest.json');
  if (!fs.existsSync(mp)) continue;
  const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
  const v = inv.find(x => x.canonicalId === m.canonicalId);
  if (!v) { stale.push({ dir: d, why: 'no parsed vehicle' }); continue; }
  const slug = want.get(v.canonicalId);
  if (d !== slug) { stale.push({ dir: d, why: 'slug ' + d + ' -> ' + slug }); continue; }
  if (m.brand !== v.brand || m.model !== v.model || m.year !== v.year) {
    stale.push({ dir: d, why: `manifest ${m.brand}|${m.model}|${m.year} != parsed ${v.brand}|${v.model}|${v.year}` });
  }
}

console.log('stale dirs:', stale.length);
for (const s of stale) console.log(' ', s.dir, '|', s.why);

if (APPLY) {
  for (const s of stale) fs.rmSync(path.join(ROOT, s.dir), { recursive: true, force: true });
  console.log('removed', stale.length, 'directories');
}
