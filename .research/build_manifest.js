const fs = require('fs');
const path = require('path');

const DIR = 'C:/Users/sylaj/Documents/Qoder/2026-12-14/f5fc3738/.research';
const g = JSON.parse(fs.readFileSync(path.join(DIR, 'gathered.json'), 'utf8'));

// second pass unicode decode for double-escaped sequences
function decodeUnicode(s) {
  if (!s) return s;
  return s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function ctpArea(u) {
  const m = u.match(/ctp=([^&]*)/);
  if (!m) return 0;
  const mm = m[1].match(/(\d+)x(\d+)/);
  if (!mm) return 0;
  return parseInt(mm[1], 10) * parseInt(mm[2], 10);
}

function cstpArea(u) {
  const m = u.match(/cstp=([^&]*)/);
  if (!m) return 0;
  const mm = m[1].match(/(\d+)x(\d+)/);
  if (!mm) return 0;
  return parseInt(mm[1], 10) * parseInt(mm[2], 10);
}

function mediaIdOf(u) {
  const m = u.split('?')[0].split('/').pop().match(/^(\d+)_(\d+)_/);
  return m ? m[2] : null;
}

function prefix9(id) {
  return parseInt(String(id).slice(0, 9), 10);
}

const posts = [];
for (const p of g) {
  const pid = p.pid;
  const p9 = prefix9(pid);
  const all = (p.albumUris || []).concat(p.domImgs || []);

  // group candidate urls by media file
  const byFile = new Map();
  for (const u of all) {
    const file = u.split('?')[0].split('/').pop();
    const mid = mediaIdOf(u);
    if (!mid) continue;
    const owned = Math.abs(prefix9(mid) - p9) <= 3;
    if (!owned) continue;
    if (!byFile.has(file)) byFile.set(file, []);
    byFile.get(file).push(u);
  }

  const images = [];
  for (const [file, variants] of byFile) {
    let best = variants[0];
    for (const v of variants) {
      const score = ctpArea(v) * 1000 + cstpArea(v);
      const bestScore = ctpArea(best) * 1000 + cstpArea(best);
      if (score > bestScore) best = v;
    }
    images.push({ file, url: best, mediaId: mediaIdOf(best), w: ctpArea(best) ? best.match(/ctp=[^&]*(\d+)x(\d+)/).slice(1).map(Number) : null });
  }
  images.sort((a, b) => String(a.mediaId).localeCompare(String(b.mediaId)));

  posts.push({
    postId: pid,
    title: p.title,
    caption: decodeUnicode(p.caption),
    createdAt: p.creation_time ? new Date(p.creation_time * 1000).toISOString() : null,
    pfbid: p.pfbid,
    albumCount: p.albumCount,
    imageCount: images.length,
    images,
  });
}

fs.writeFileSync(path.join(DIR, 'posts_manifest.json'), JSON.stringify(posts, null, 1));

let ti = 0;
for (const p of posts) {
  ti += p.imageCount;
  console.log(p.postId, '|', (p.createdAt || '').slice(0, 10), '| album', p.albumCount, '| imgs', p.imageCount, '|', String(p.caption || '').replace(/\n/g, ' / ').slice(0, 95));
}
console.log('TOTAL images', ti, '| posts', posts.length);
