const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Referer': 'https://www.facebook.com/', 'Accept-Language': 'en-US,en;q=0.9' };
const PAGE_ID = '61564401827268';
const OUT_ROOT = path.resolve(__dirname, '..', 'public', 'images', 'vehicles');
const MAX_PER_VEHICLE = 6;
const CANDIDATES = 10;
const MASTER_EDGE = 1600;
const VARIANT_WIDTHS = [640];
const CONCURRENCY = 5;
const RIGHTS = 'Photographs published by Auto Salloni VALI on their own Facebook page. Redistribution rights for the dealership to confirm.';

function slugify(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9.]+/g, '-').replace(/\.{2,}/g, '.').replace(/^-+|-+$/g, '').slice(0, 60);
}

function maxRes(url) {
  const cstp = url.match(/cstp=mx(\d+)x(\d+)/);
  if (!cstp) return url;
  const w = cstp[1], h = cstp[2];
  if (url.match(/ctp=s\d+x\d+/)) return url.replace(/ctp=s\d+x\d+/, 'ctp=s' + w + 'x' + h);
  return url + '&ctp=s' + w + 'x' + h;
}

async function fetchBuf(url) {
  for (const u of [maxRes(url), url]) {
    try {
      const r = await fetch(u, { headers: H });
      if (!r.ok) continue;
      const b = Buffer.from(await r.arrayBuffer());
      if (b.length > 3000 && b[0] === 0xFF && b[1] === 0xD8) return b;
    } catch (e) { /* try next variant */ }
  }
  return null;
}

async function aHash(buf) {
  const data = await sharp(buf).greyscale().resize(8, 8, { fit: 'fill' }).raw().toBuffer();
  const avg = data.reduce((a, b) => a + b, 0) / data.length;
  let bits = '';
  for (let i = 0; i < 64; i++) bits += data[i] > avg ? '1' : '0';
  return bits;
}
function hamming(a, b) {
  let d = 0;
  for (let i = 0; i < 64; i++) if (a[i] !== b[i]) d++;
  return d;
}

(async () => {
  const inv = JSON.parse(fs.readFileSync('inventory_parsed.json', 'utf8'));
  const imgs = JSON.parse(fs.readFileSync('vehicle_images.json', 'utf8'));
  fs.mkdirSync(OUT_ROOT, { recursive: true });

  const used = new Map();
  const slugs = new Map();
  for (const v of inv) {
    const base = [v.brand, v.model, v.year].filter(Boolean).join(' ');
    let slug = slugify(base) || 'vehicle';
    if (used.has(slug)) slug = slug + '-' + String(v.canonicalId).slice(-14, -6);
    while (used.has(slug)) slug = slug + 'x';
    used.set(slug, 1);
    slugs.set(v.canonicalId, slug);
  }
  fs.writeFileSync('vehicle_slugs.json', JSON.stringify(Object.fromEntries(slugs), null, 1));

  let vehDone = 0, imgTotal = 0, imgFailed = 0, vehNoImg = 0;
  const allManifests = [];

  async function processVehicle(v) {
    const slug = slugs.get(v.canonicalId);
    const dir = path.join(OUT_ROOT, slug);
    const list = imgs[v.canonicalId] || [];
    if (!list.length) { vehNoImg++; console.log('NO IMAGES for', v.canonicalId, v.brand, v.model); return null; }
    if (fs.existsSync(path.join(dir, 'manifest.json'))) { vehDone++; return null; }
    fs.mkdirSync(dir, { recursive: true });

    const fetched = [];
    for (const c of list.slice(0, CANDIDATES)) {
      const buf = await fetchBuf(c.url);
      if (!buf) { imgFailed++; continue; }
      let hash = null, meta = null;
      try {
        hash = await aHash(buf);
        meta = await sharp(buf).metadata();
      } catch (e) { continue; }
      fetched.push({ ...c, buf, hash, w: meta.width, h: meta.height });
    }

    const selected = [];
    for (const f of fetched) {
      if (selected.length >= MAX_PER_VEHICLE) break;
      let dup = false;
      for (const s of selected) if (hamming(f.hash, s.hash) < 5) { dup = true; break; }
      if (!dup) selected.push(f);
    }
    if (!selected.length && fetched.length) selected.push(fetched[0]);

    const files = [];
    for (let i = 0; i < selected.length; i++) {
      const s = selected[i];
      const name = String(i + 1).padStart(2, '0') + '-' + slug;
      const outBase = path.join(dir, name);
      const meta = await sharp(s.buf).rotate().metadata();
      const fit = meta.width > meta.height ? { width: MASTER_EDGE } : { height: MASTER_EDGE };
      await sharp(s.buf).rotate().resize({ ...fit, withoutEnlargement: true })
        .jpeg({ quality: 80, progressive: true, mozjpeg: true }).toFile(outBase + '.jpg');
      await sharp(s.buf).rotate().resize({ ...fit, withoutEnlargement: true })
        .webp({ quality: 76 }).toFile(outBase + '.webp');
      await sharp(s.buf).rotate().resize({ ...fit, withoutEnlargement: true })
        .avif({ quality: 48, effort: 2 }).toFile(outBase + '.avif');
      const variants = [];
      for (const w of VARIANT_WIDTHS) {
        const vn = name + '-' + w;
        await sharp(s.buf).rotate().resize({ width: w, withoutEnlargement: true })
          .jpeg({ quality: 78, progressive: true, mozjpeg: true }).toFile(path.join(dir, vn + '.jpg'));
        await sharp(s.buf).rotate().resize({ width: w, withoutEnlargement: true })
          .webp({ quality: 72 }).toFile(path.join(dir, vn + '.webp'));
        variants.push({ width: w, jpg: vn + '.jpg', webp: vn + '.webp' });
      }
      const fbidM = s.file ? String(s.file).match(/_(\d{10,})$/) : null;
      files.push({
        file: name + '.jpg', webp: name + '.webp', avif: name + '.avif',
        variants,
        sourceMediaId: s.m ? String(s.m) : null,
        sourceFile: s.file || null,
        sourcePhotoUrl: fbidM ? 'https://www.facebook.com/photo.php?fbid=' + fbidM[1] : null,
        sourceUrl: s.url || '',
        originalWidth: s.w, originalHeight: s.h,
        alt: `${v.brand || ''} ${v.model || ''}${v.year ? ' ' + v.year : ''} — Auto Salloni VALI`.trim(),
      });
      imgTotal++;
    }

    const postId = v.postIds[0];
    const m = {
      slug,
      canonicalId: v.canonicalId,
      postIds: v.postIds,
      brand: v.brand, model: v.model, year: v.year,
      source: 'Facebook page "Auto Salloni VALI | Pristina" — public post ' + postId,
      sourceUrl: 'https://www.facebook.com/' + PAGE_ID + '/posts/' + postId,
      capturedAt: new Date().toISOString(),
      rights: RIGHTS,
      images: files,
    };
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(m, null, 2));
    vehDone++;
    if (vehDone % 10 === 0) console.log(`vehicles ${vehDone}/${inv.length} images ${imgTotal} failed ${imgFailed}`);
    return m;
  }

  let idx = 0;
  async function worker() {
    while (idx < inv.length) {
      const v = inv[idx++];
      const m = await processVehicle(v);
      if (m) allManifests.push(m);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  fs.writeFileSync('image_manifests.json', JSON.stringify(allManifests, null, 1));
  console.log('DONE vehicles', vehDone, 'images', imgTotal, 'failed', imgFailed, 'noImg', vehNoImg);
})();
