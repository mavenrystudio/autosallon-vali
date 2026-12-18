const fs = require('fs');

const caps = JSON.parse(fs.readFileSync('posts_caption.json', 'utf8'));
const canonOf = new Map();
for (const c of caps) canonOf.set(String(c.postId), c.owned ? (c.canonicalId || String(c.postId)) : null);

const signed = JSON.parse(fs.readFileSync('signed_dom.json', 'utf8'));

const groups = new Map();   // canonicalId -> { file -> {url, w, h, area} }
const rejected = { suffix: 0, distance: 0, other: 0, avatar: 0 };

// A photo published by Auto Salloni VALI has a media id in the page's own object-id space
// (ends with 480060). The page avatar (786453036_122221497638480060_*) appears on every post
// and is not a vehicle photograph.
const AVATAR_ID = '122221497638480060';
function isOwnPhoto(mediaId, postId) {
  if (!mediaId) { rejected.suffix++; return false; }
  if (!/480060$/.test(mediaId)) { rejected.suffix++; return false; }
  if (mediaId === AVATAR_ID) { rejected.avatar++; return false; }
  return true;
}

function addFile(canon, file, url, w, h, mediaId, postId) {
  if (!canon) { rejected.other++; return; }
  if (!isOwnPhoto(mediaId, postId)) return;
  // the browser sweep reports the CDN basename, the post embed appends "_n.jpg"
  const key = String(file).replace(/_n\.jpg$/, '');
  if (!groups.has(canon)) groups.set(canon, new Map());
  const g = groups.get(canon);
  const area = (w || 0) * (h || 0);
  const prev = g.get(key);
  if (!prev || area > prev.area) g.set(key, { file: key, url, w: w || 0, h: h || 0, area, m: mediaId });
}

let browserN = 0, pluginN = 0;
if (fs.existsSync('browser_posts.json')) {
  for (const b of JSON.parse(fs.readFileSync('browser_posts.json', 'utf8'))) {
    if (!b.ok) continue;
    const canon = canonOf.get(String(b.postId));
    if (!canon) continue;
    browserN++;
    for (const im of b.imgs || []) {
      let w = im.w, h = im.h;
      if (!w || !h) { const c = im.u.match(/cstp=mx(\d+)x(\d+)/) || im.u.match(/ctp=s(\d+)x(\d+)/); if (c) { w = +c[1]; h = +c[2]; } }
      addFile(canon, im.f, im.u, w, h, im.m, b.postId);
    }
  }
}
if (fs.existsSync('post_images.json')) {
  for (const p of JSON.parse(fs.readFileSync('post_images.json', 'utf8'))) {
    if (!p.ok) continue;
    const canon = canonOf.get(String(p.postId));
    if (!canon) continue;
    pluginN++;
    for (const ph of p.photos || []) {
      if (ph.albumUrl) {
        let w = 0, h = 0; const c = ph.albumUrl.match(/cstp=mx(\d+)x(\d+)/); if (c) { w = +c[1]; h = +c[2]; }
        addFile(canon, ph.file, ph.albumUrl, w, h, ph.mediaId, p.postId);
      } else {
        let w = 0, h = 0; const c = ph.pluginUrl.match(/ctp=s(\d+)x(\d+)/); if (c) { w = +c[1]; h = +c[2]; }
        addFile(canon, ph.file, ph.pluginUrl, w, h, ph.mediaId, p.postId);
      }
    }
  }
}

const out = {};
for (const [canon, g] of groups) {
  const list = [...g.values()].sort((a, b) => b.area - a.area);
  out[canon] = list;
}
fs.writeFileSync('vehicle_images.json', JSON.stringify(out));
const sizes = Object.values(out).map(l => l.length);
console.log('browser records used:', browserN, '| plugin records used:', pluginN);
console.log('canonical vehicles with images:', Object.keys(out).length);
console.log('total distinct photos:', Object.values(out).reduce((a, l) => a + l.length, 0));
console.log('per-vehicle photo count min/max/avg:', Math.min(...sizes), Math.max(...sizes), (sizes.reduce((a, b) => a + b, 0) / sizes.length).toFixed(1));
console.log('vehicles with <5 photos:', sizes.filter(s => s < 5).length);
const areas = Object.values(out).flat().map(x => x.area);
areas.sort((a, b) => b - a);
console.log('best-area percentiles:', areas[0], areas[Math.floor(areas.length * 0.1)], areas[Math.floor(areas.length * 0.5)]);
