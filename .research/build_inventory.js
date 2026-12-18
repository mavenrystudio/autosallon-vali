import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PAGE_ID = '61564401827268';
const PAGE_URL = 'https://www.facebook.com/61564401827268/';
const PAGE_NAME = 'Auto Salloni VALI | Pristina';
const ROOT = path.resolve(__dirname, '..');

const inv = JSON.parse(fs.readFileSync(path.join(__dirname, 'inventory_parsed.json'), 'utf8'));
const vimg = JSON.parse(fs.readFileSync(path.join(__dirname, 'vehicle_images.json'), 'utf8'));
const slugs = JSON.parse(fs.readFileSync(path.join(__dirname, 'vehicle_slugs.json'), 'utf8'));

const NOISE = [
  // Word-boundary lookaheads replace \b throughout: JavaScript ignores non-ASCII letters
  // when it looks for a boundary, so "telefoni" and "kontakti" never matched "\b".
  /^\s*(?:telefon\w*|tel\w*|whats+\s*app\w*|whatsapp\w*)(?!\p{L})/iu,
  /auto[\s-]*salloni[\s-]*vali/iu,
  /na\s+kontaktoni/iu,
  /kontaktoni\s*$/iu,
  /zgjedhja\s*jua(j|u)/iu,
  /^\s*p[eë]r\s+m[eë]\s+shum[eë]?\s+inf/iu,
  /p[eë]r\s+çmim/iu,
  /cmimi\s*[:=]/iu,
  /^(?:prishtin|qakllavic|çagllavic|lagja|vlg)(?!\p{L})/iu,
  /^(?:lokacioni|adresa|faleminderit)(?!\p{L})/iu,
  /^\s*\d{3}[\s-]?\d{3}[\s-]?\d{3}/u,
  /^\s*(?:numri\s+telefonit|kontakt\w*|info)(?!\p{L})/iu,
  // Notes the dealership left for itself inside a post; they are not customer-facing copy.
  /ma\s+konfirmo/iu,
  /para\s+postimit/iu,
];

// Bullet lines that state a specification rather than a feature. The parser already lifts
// these into structured fields, so they belong with the description, not the equipment list.
const SPEC_LINE = [
  /^viti\b/i, /^vit\b/i, /^prodhimi\b/i, /^modeli\b/i,
  /^motori\b/i, /^motor\b/i, /^fuqia\b/i, /^transmisioni\b/i, /^transmetimi\b/i,
  /^nd[eë]rruesi\b/i, /^ndrruesit\b/i, /^kilometra\b/i, /^kilometrazhi\b/i,
  /^\d[\d.,\s]*\s*km\b/i,
  /km\s*[–-]\s*t[eë]\s+garantuar/i,
  /^(?:dsg\s+)?(?:automatik|manual|manuell)\.{0,3}$/i,
];

// Bulleted prose about the car's condition reads as a feature list entry otherwise.
// The lookahead replaces \b: JavaScript word boundaries ignore non-ASCII letters, so
// "shumë\b" never matches the Albanian spelling.
const PROSE_LINE = /^(?:vetura|veturë|veture|makina|automjeti|kjo|ky|shumë|shume|një|nje|gjendje|gjendja|mundësi|mund)(?!\p{L})/iu;

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{2705}\u{25AA}\u{2022}\u{2B50}\u{25C6}\u{2757}\u{FE0F}\u{1D400}-\u{1D7FF}]/gu;

// Bullet markers must be detected before the emoji strip, otherwise every equipment line
// looks like prose. Markers outside the BMP need a code-point lookup: the first UTF-16
// unit of an emoji such as 🔹 is a lone surrogate and never matches a plain string.
const BULLETS = new Set([
  '🔹', '✅', '✔', '•', '*', '▪', '⭐', '➡', '➤', '◆', '●', '▫', '🔸', '🔵', '🔴',
  '🟡', '🟢', '⚪', '◼', '◻', '▸', '▹', '❖', '✦', '✧', '🔶', '🔷', '🟠', '🟣', '⚫',
  // Decorative markers the dealership uses on its option lists.
  '✨', '⚡', '🔥', '💎', '💯', '🔧', '🛡', '📐', '🔊', '💡', '🔔', '🔑', '🛞', '🎨',
  '🏁', '🎯', '🛠',
]);

// Contact tails: a label plus the dealership phone number, or the number on its own.
const CONTACT_TAIL = [
  /\s*(?:tel(?:efon)?|whats\s*app|whatsapp|info(?:rmata)?|kontakt(?:o|i|oni)?|contact(?:o|us)?|numri\s+telefonit)\s*[:.]?\s*\+?\d[\d\s\-()]{5,}\s*$/i,
  /\s*\+?383[\s-]?\d{2}[\s-]?\d{3}[\s-]?\d{3}\s*$/,
  /\s*\d{3}[\s-]?\d{3}[\s-]?\d{3}\s*$/,
];

function stripContact(line) {
  let previous;
  do {
    previous = line;
    for (const re of CONTACT_TAIL) line = line.replace(re, '');
    line = line.trim();
  } while (line !== previous && line);
  return line.replace(/[\s,;:.\-–—]+$/, '').trim();
}

function splitCaption(cap, model) {
  const description = [];
  const equipment = [];
  const modelWord = model ? model.split(/\s+/)[0].toLowerCase() : null;
  for (const raw of cap.split(/\n+/)) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const isBullet = BULLETS.has(String.fromCodePoint(trimmed.codePointAt(0)));
    let l = trimmed.replace(EMOJI, '').replace(/\s{2,}/g, ' ').trim();
    l = l.replace(/^[\s\W_]+/, '').trim();
    if (!l) continue;
    if (NOISE.some(r => r.test(l))) continue;
    if (/:$/.test(l)) continue;                       // section headers such as "PAJISJET:"
    // A phone number is dropped together with its label; whatever precedes it stays.
    l = stripContact(l);
    if (!l || l.length < 3) continue;
    // A line that still carries a number is a contact line, not a feature.
    if (/\d{3}[\s-]?\d{3}[\s-]?\d{3}/.test(l)) continue;
    const isSpec = SPEC_LINE.some(r => r.test(l));
    const isTitle = modelWord && new RegExp('(?<![\\p{L}])' + modelWord + '(?![\\p{L}])', 'iu').test(l);
    if (isBullet && !isSpec && !isTitle && !PROSE_LINE.test(l) && l.length <= 90) equipment.push(l);
    else description.push(l);
  }
  return { description, equipment };
}

function statusWord(s) {
  return s === 'Sold' ? 'sold' : s === 'Reserved' ? 'reserved' : 'unverified';
}

// The dealership published one post containing two separate Golf 8 vehicles. Its four
// photographs show both cars side by side, so the post cannot be split into two listings
// without attributing one car's photographs to the other. It is published as a single
// listing for the first vehicle; the Golf 8 Life it also advertises has its own post.
const MULTI = {
  '122229680156480060': {
    primary: { model: 'Golf 8 Style', year: 2022, month: null, mileageKm: 180000, price: 21900, trim: 'Style' },
    alsoAdvertised: 'Golf 8 Life 2021 · 200.000 km · 18.700 €',
  },
};

const FEATURED_IDS = new Set([
  '122233384772480060', // VW Tiguan 3x R-Line 12/2023
  '122232417674480060', // VW Caddy Maxi 2.0 TDI 7 ulëse
  '122231380700480060', // Audi A6 matrix premium 12/2016
  '122231107304480060', // Audi A6 35TDI quattro 2018
  '122230745048480060', // VW Golf 7.5 1.6 TDI 2020
  '122230340582480060', // Jaguar XE 2.0 diesel 2016
  '122229968342480060', // Mercedes-Benz E250 4Matic 2012
  '122229680156480060', // VW Golf 8 Style 2022 (post me dy variante)
]);

function imgEntries(canonicalId, slug) {
  const manifestPath = path.join(ROOT, 'public', 'images', 'vehicles', slug, 'manifest.json');
  if (!fs.existsSync(manifestPath)) return [];
  const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  return m.images.map(i => ({
    file: `/images/vehicles/${slug}/${i.file}`,
    webp: `/images/vehicles/${slug}/${i.webp}`,
    avif: `/images/vehicles/${slug}/${i.avif}`,
    variants: (i.variants || []).map(x => ({
      width: x.width,
      jpg: `/images/vehicles/${slug}/${x.jpg}`,
      webp: `/images/vehicles/${slug}/${x.webp}`,
      avif: `/images/vehicles/${slug}/${x.avif}`,
    })),
    width: i.originalWidth, height: i.originalHeight,
    alt: i.alt,
    sourcePhotoUrl: i.sourcePhotoUrl || null,
  }));
}

const vehicles = [];
for (const v of inv) {
  const baseSlug = slugs[v.canonicalId];
  if (!baseSlug) { console.log('no slug for', v.canonicalId); continue; }
  const variants = MULTI[v.canonicalId];
  const { description: descLines, equipment: equip } = splitCaption(v.caption, v.model);

  if (variants) {
    const vr = variants.primary;
    vehicles.push({
      id: baseSlug,
      slug: baseSlug,
      canonicalId: v.canonicalId,
      sourceUrl: `https://www.facebook.com/${PAGE_ID}/posts/${v.postIds[0]}`,
      postedAt: v.postedAt ? v.postedAt.slice(0, 10) : null,
      brand: v.brand,
      model: vr.model,
      trim: vr.trim,
      year: vr.year,
      month: vr.month,
      mileageKm: vr.mileageKm,
      mileageNote: null,
      engine: null,
      power: null,
      fuel: null,
      transmission: null,
      price: vr.price,
      pricePublished: true,
      status: 'unverified',
      featured: FEATURED_IDS.has(v.canonicalId),
      alsoAdvertised: variants.alsoAdvertised,
      galleryNote: 'Fototitë e këtij postimi përfshijnë të dyja veturat e publikuara në të.',
      equipment: [],
      description: descLines.join('\n'),
      sourceCaption: v.caption,
      images: imgEntries(v.canonicalId, baseSlug),
    });
    continue;
  }

  const desc = descLines.join('\n');
  vehicles.push({
    id: baseSlug,
    slug: baseSlug,
    canonicalId: v.canonicalId,
    sourceUrl: `https://www.facebook.com/${PAGE_ID}/posts/${v.postIds[0]}`,
    postedAt: v.postedAt ? v.postedAt.slice(0, 10) : null,
    brand: v.brand,
    model: v.model,
    trim: v.trim,
    year: v.year,
    month: v.month,
    mileageKm: v.mileageKm,
    mileageNote: v.mileageRaw || null,
    engine: v.engine,
    power: v.power,
    fuel: v.fuel,
    transmission: v.transmission,
    price: v.price,
    pricePublished: v.price != null,
    status: statusWord(v.status),
    featured: FEATURED_IDS.has(v.canonicalId),
    equipment: equip,
    description: desc,
    sourceCaption: v.caption,
    images: imgEntries(v.canonicalId, baseSlug),
  });
}

vehicles.sort((a, b) => (a.postedAt < b.postedAt ? 1 : a.postedAt > b.postedAt ? -1 : 0));

// Reposts. The dealership re-publishes the same car over months and never marks a post
// sold, so 26 brand/model/year groups hold more than one post. Only one signal proves two
// posts describe one car: an identical published mileage to the kilometre. Groups without
// that signal are left untouched, because they may well be different cars.
const byMileage = new Map();
for (const v of vehicles) {
  v.clusterKey = [v.brand, v.model, v.year].join('|');
  v.archived = false;
  if (v.mileageKm == null) continue;
  const k = v.clusterKey + '|' + v.mileageKm;
  if (!byMileage.has(k)) byMileage.set(k, []);
  byMileage.get(k).push(v);
}
for (const group of byMileage.values()) {
  if (group.length < 2) continue;
  const canonical = group[0];                       // already sorted newest first
  for (const v of group.slice(1)) {
    v.archived = true;
    v.duplicateOf = canonical.slug;
    v.archivedReason = `Postim i përsëritur i ${canonical.slug} (${canonical.postedAt}), me kilometrazh identik ${canonical.mileageKm} km.`;
  }
}

const out = {
  generatedAt: new Date().toISOString(),
  source: {
    pageName: PAGE_NAME,
    pageUrl: PAGE_URL,
    pageId: PAGE_ID,
    method: 'Public Facebook posts read via the public post embed and the page timeline. No login, paywall or download restriction was bypassed.',
    note: 'Every field below is copied from the dealership\'s own published post. Fields the dealership did not publish are null.',
  },
  contact: {
    phone: '+38348800325',
    phoneDisplay: '+383 48 800 325',
    whatsapp: '+38348800325',
    secondaryPhone: '+38346126339',
    secondaryPhoneDisplay: '+383 46 126 339',
    location: 'Çagllavicë, Prishtinë, Kosovë',
  },
  vehicles,
};

fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data', 'inventory.json'), JSON.stringify(out, null, 1));

const stat = {
  vehicles: vehicles.length,
  published: vehicles.filter(v => !v.archived).length,
  archivedReposts: vehicles.filter(v => v.archived).length,
  withImages: vehicles.filter(v => v.images.length).length,
  withPrice: vehicles.filter(v => v.pricePublished).length,
  byBrand: vehicles.reduce((a, v) => (a[v.brand || '?'] = (a[v.brand || '?'] || 0) + 1, a), {}),
  byStatus: vehicles.reduce((a, v) => (a[v.status] = (a[v.status] || 0) + 1, a), {}),
  byFuel: vehicles.reduce((a, v) => (a[v.fuel || 'n/p'] = (a[v.fuel || 'n/p'] || 0) + 1, a), {}),
  byTransmission: vehicles.reduce((a, v) => (a[v.transmission || 'n/p'] = (a[v.transmission || 'n/p'] || 0) + 1, a), {}),
  withYear: vehicles.filter(v => v.year).length,
  withMileage: vehicles.filter(v => v.mileageKm).length,
  yearRange: [Math.min(...vehicles.filter(v => v.year).map(v => v.year)), Math.max(...vehicles.filter(v => v.year).map(v => v.year))],
};
fs.writeFileSync(path.join(ROOT, 'data', 'inventory_stats.json'), JSON.stringify(stat, null, 1));
console.log(JSON.stringify(stat, null, 1));
