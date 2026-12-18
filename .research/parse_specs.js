const fs = require('fs');
const crypto = require('crypto');

const BRANDS = [
  { name: 'Volkswagen', re: /\b(vw|volkswagen)\b/i, aliases: ['vw', 'volkswagen'] },
  { name: 'Audi', re: /\baudi\b/i, aliases: ['audi'] },
  { name: 'BMW', re: /\bbmw\b/i, aliases: ['bmw'] },
  { name: 'Mercedes-Benz', re: /\bmercedes[-\s]?benz\b|\bmercedes\b|\b(e\d{3}|c\d{3}|s\d{3}|ml\s?\d{3}[a-z]?|gle|glc|gla|cls|vito|sprinter)\b/i, aliases: ['mercedes-benz', 'mercedes benz', 'mercedes'] },
  { name: 'Škoda', re: /\b(skoda|škoda|oktavia|octavia)\b/i, aliases: ['skoda', 'škoda', 'shkoda'] },
  { name: 'Peugeot', re: /\bpeugeot\b/i, aliases: ['peugeot'] },
  { name: 'Renault', re: /\brenault\b/i, aliases: ['renault'] },
  { name: 'Opel', re: /\bopel\b/i, aliases: ['opel'] },
  { name: 'Ford', re: /\bford\b/i, aliases: ['ford'] },
  { name: 'Toyota', re: /\btoyota\b/i, aliases: ['toyota'] },
  { name: 'Honda', re: /\bhonda\b/i, aliases: ['honda'] },
  { name: 'SEAT', re: /\bseat\b/i, aliases: ['seat'] },
  { name: 'Cupra', re: /\bcupra\b/i, aliases: ['cupra'] },
  { name: 'Hyundai', re: /\bhyundai\b/i, aliases: ['hyundai'] },
  { name: 'Kia', re: /\bkia\b/i, aliases: ['kia'] },
  { name: 'Fiat', re: /\bfiat\b/i, aliases: ['fiat'] },
  { name: 'Alfa Romeo', re: /\balfa\s?romeo\b/i, aliases: ['alfa romeo', 'alfa'] },
  { name: 'Mazda', re: /\bmazda\b/i, aliases: ['mazda'] },
  { name: 'Volvo', re: /\bvolvo\b/i, aliases: ['volvo'] },
  { name: 'Citroën', re: /\b(citroen|citroën)\b/i, aliases: ['citroen', 'citroën'] },
  { name: 'Dacia', re: /\bdacia\b/i, aliases: ['dacia'] },
  { name: 'Suzuki', re: /\bsuzuki\b/i, aliases: ['suzuki'] },
  { name: 'Nissan', re: /\bnissan\b/i, aliases: ['nissan'] },
  { name: 'Chevrolet', re: /\b(chevrolet|chevy)\b/i, aliases: ['chevrolet'] },
  { name: 'Jeep', re: /\bjeep\b/i, aliases: ['jeep'] },
  { name: 'Land Rover', re: /\bland\s?rover\b|\brange\s?rover\b/i, aliases: ['land rover', 'range rover'] },
  { name: 'Porsche', re: /\bporsche\b/i, aliases: ['porsche'] },
  { name: 'MINI', re: /\bmini\b/i, aliases: ['mini'] },
  { name: 'Tesla', re: /\btesla\b/i, aliases: ['tesla'] },
  { name: 'Jaguar', re: /\bjaguar\b|\bxj\b/i, aliases: ['jaguar'] },
];

const MODEL_BRAND = [
  [/\b(golf|tiguan|passat|polo|pollo|caddy|touran|sharan|amarok|beetle|jetta|phaeton|golf\s?plus|eos|t-?roc)\b/i, 'Volkswagen'],
  [/\b(octavia|oktavia|superb|karoq|kamiq|yeti)\b/i, 'Škoda'],
  [/\b(ibiza|leon|arona|ateca)\b/i, 'SEAT'],
  [/\b(clio|megane|captur|kangoo|koleos)\b/i, 'Renault'],
  [/\b(corsa|astra|insignia|mokka)\b/i, 'Opel'],
  [/\b(fiesta|focus|mondeo|ecosport|puma|kuga)\b/i, 'Ford'],
  [/\b(yaris|corolla|aygo)\b/i, 'Toyota'],
  [/\b(civic|accord|jazz)\b/i, 'Honda'],
  [/\b(punto|500|doblo|panda|ducato)\b/i, 'Fiat'],
  [/\b(giulia|giulietta|mito|stelvio)\b/i, 'Alfa Romeo'],
  [/\b(v40|v60|v90|s60|xc40|xc60|xc90)\b/i, 'Volvo'],
  [/\b(c3|c4|ds3|berlingo)\b/i, 'Citroën'],
  [/\b(duster|sandero|logan)\b/i, 'Dacia'],
  [/\b(swift|vitara|baleno)\b/i, 'Suzuki'],
  [/\b(qashqai|juke|micra)\b/i, 'Nissan'],
  [/\b(cruze|captiva)\b/i, 'Chevrolet'],
  [/\b(compass|renegade)\b/i, 'Jeep'],
  [/\b(evoque|discovery|defender)\b/i, 'Land Rover'],
  [/\b(panamera|cayenne|macan)\b/i, 'Porsche'],
  [/\b(cooper|countryman|clubman)\b/i, 'MINI'],
  [/\b(i20|i30|tucson)\b/i, 'Hyundai'],
  [/\b(sportage|sorento|ceed)\b/i, 'Kia'],
  [/\b(208|3008|5008)\b/i, 'Peugeot'],
  [/\b(\d{2}\s?d\s?gti|gti)\b/i, 'Volkswagen'],
];

// words that may extend a model name
const CONTINUATION = new Set(['maxi', 'sportback', 'sportback', 'combi', 'plus', 'variant', 'vrs', 'hse', 'matrix',
  'style', 'line', 'edition', 'active', 'ambition', 'elegance', 'highline', 'trendline', 'comfort', 'life',
  'executive', 'premium', 'quattro', 's-line', 'x-drive', 'xdrive', '4matic', 'gti', 'gte', 'tsi',
  'bluemotion', 'allspace', 'crosscampus', 'cabrio', 'coupe', 'cabriolet', 'sw', 'avant', 'awd', '4x4',
  'r-line', 'allroad', 'allroad', 'carnivan', 'multivan', 'sharan', 'limousine', 'coupe', 'roadster',
  'gts', 'gts', 's', 'se', 'x', 'xe', 'x5', 'x3', 'x6', 'm', 'amg', 'black', 'edition', 'life', 'jump', 'titanium']);

// words that terminate model parsing
const MODEL_STOP = new Set(['viti', 'vit', 'prodhimit', 'motori', 'motor', 'motorri', 'te', 'tel', 'km',
  'full', 'opcion', 'opcione', 'opsion', 'gjendje', 'me', 'nga', 'në', 'per', 'për', 'automatik', 'automati',
  'automatikë', 'dsg', 'diesel', 'benzin', 'manual', 'manuell', 'si', 'foto', 'whatsapp', 'cmimi', 'super',
  'tërë', 'mirë', 'shumë', 'dogan', 'doganë', 'import', 'origjin', 'germani', 'gjermani', 'zvicr', 'sllojt',
  'petrol', 'dizel', 'menjaq', 'fuqizë', 'fuqiz', 'hp', 'ps', 'kw', 'variant', 'version', 'paket', 'paketë',
  'white', 'black', 'grey', 'blue', 'red', 'ka', 'vin', 'tax', 'tvsh', 'ashnjë', 'ishte', 'janë', 'do', 'jo',
  'deri', 'prej', 'garantuar', 'garantim', 'kilometra', 'kilometrazh', 'modeli', 'model', 'versioni',
  'sinjalizim', 'sistem', 'sistemi', 'funksion', 'funksione', 'ndihmes', 'ndihmës', 'vetia', 'veti',
  'karakteristik', 'specifik', 'teknik', 'plotësisht', 'origjinale', 'kilometer', 'kilometrazhi',
  'me', 'të', 'në', 'nga', 'te', 'si', 'fiskal', 'targ', 'aftersales', 'librezë', 'service', 'servis',
  'që', 'duhet', 'janë', 'shum', 'gjith', 'çdo', 'mbet', 'jan', 'vit', 'prodhim']);

const FUEL = [
  ['Diesel', /\b(diesel|dizel|tdi|tdsi|bitdi|dci|hdi|mhd|cgdi|cdi|crdi)\b/i],
  // "turbo" is deliberately absent: turbocharged diesels are common, so the word alone
  // says nothing about the fuel.
  ['Benzin', /\b(benzin|benzina|petrol|gasoline|tfsi|tsi|vvt|16v)\b/i],
  ['Hibrid', /\b(hybrid|hibrid)\b/i],
  ['Elektrik', /\b(elektrik|electric)\b/i],
  ['LNG', /\b(lng|cng)\b/i],
];
// Manufacturer engine codes carry the fuel type but sit glued to digits ("35tdi", "116d"),
// where \b never matches, so they need their own patterns.
const FUEL_CODE = [
  ['Diesel', /(?<![\p{L}\p{N}])\d{2,3}\s?(?:tdi|tdsi|dci|hdi|cdi|crdi|mhd|cgdi)(?![\p{L}\p{N}])/iu],
  ['Diesel', /(?<![\p{L}\p{N}])\d{2,3}d(?![\p{L}\p{N}])/iu],
  ['Benzin', /(?<![\p{L}\p{N}])\d{2,3}\s?(?:tfsi|tsi)(?![\p{L}\p{N}])/iu],
];
const TRANSMISSION = [
  ['DSG', /\bdsg\b/i], ['Tiptronic', /\btiptronic\b/i],
  ['Automatik', /\b(automatik|automatic|automat)\b/i], ['Manuell', /\b(manuell|manual|manuale)\b/i],
];

function parseYear(c) {
  let m = c.match(/\b(\d{1,2})\/(\d{4})\b/);
  if (m) return { year: +m[2], month: +m[1] };
  m = c.match(/\b(19[89]\d|20[0-2]\d)\b/);
  if (m) return { year: +m[1], month: null };
  return { year: null, month: null };
}
function parseMileage(c, year) {
  const pats = [
    /(?<![\p{N}])(\d{1,3}(?:[.,]\d{3})+)\s*km\b/iu,
    /(?<![\p{N}])(\d{1,3}(?: \d{3})+)\s*km\b/iu,
    /(\d{3,7})\s*km\b/i,
    /\bkm\s*[:=]?\s*(\d{1,3}(?:[.,]\d{3})+)/i,
    /\bkm\s*[:=]?\s*(\d{3,7})\b/i,
    /\bkilometra\s*[:=]?\s*(\d{1,3}(?:[.,]\d{3})+)/i,
    /\bkilomet(?:er|ra|razh[ië])\s*[:=]?\s*(\d{1,3}(?:[.,]\d{3})+)/i,
  ];
  for (const re of pats) {
    for (const m of c.matchAll(new RegExp(re.source, re.flags.includes('u') ? 'giu' : 'gi'))) {
      const n = m[1].replace(/[.,\s]/g, '');
      if (!/^\d{3,7}$/.test(n)) continue;
      // "viti 12-2012 km" must not be read as a mileage of 2012
      const before = c.slice(Math.max(0, m.index - 8), m.index);
      if (/\d{1,2}\s*[-\/.]\s*$/.test(before)) continue;
      const value = parseInt(n, 10);
      if (year && value === year) continue;
      return value;
    }
  }
  return null;
}
function parseMileageSafe(c, year) {
  const km = parseMileage(c, year);
  // "250 KM" in a 2012 car post means 250.000 km; publishing 250 km would be wrong and
  // inventing 250.000 km would be worse, so leave it null and flag it for the owner.
  if (km != null && km < 1000) return { value: null, raw: (c.match(/(\d{1,3}\s?km\b)/i) || [])[0] || null };
  return { value: km, raw: null };
}
function parsePrice(c) {
  const t = c.replace(/\s/g, ' ');
  let m = t.match(/(\d[\d.]*)\s*(?:€|\bEUR\b)/i);
  if (m) { const n = m[1].replace(/\./g, ''); if (/^\d{4,7}$/.test(n)) return { value: +n, raw: m[0].trim() }; }
  m = t.match(/(?:€|\bEUR\b)\s*(\d[\d.]*)/i);
  if (m) { const n = m[1].replace(/\./g, ''); if (/^\d{4,7}$/.test(n)) return { value: +n, raw: m[0].trim() }; }
  m = t.match(/(?:cmimi|çmimi|cmim|price|prez)\s*[:\-]?\s*(\d[\d.,\s]{2,12})/i);
  if (m) { const n = m[1].replace(/[\s.,]/g, ''); if (/^\d{4,7}$/.test(n)) return { value: +n, raw: m[0].trim() }; }
  return null;
}
function parseEngine(c) {
  const pats = [
    /\b(\d{1,2}\s?\.\s?\d)\s*(?:v\d\s*)?(bitdi)\b/i,
    /\b(\d{1,2}\s?\.\s?\d)\s*(tdi|tdsi)\b/i,
    /\b(\d{1,2}\s?\.\s?\d)\s*diesel\b/i,
    /\b(\d{1,2}\s?\.\s?\d)\s*(tfsi|tsi|benzin|petrol)\b/i,
    /\b(\d{2,3})\s*tdi\b/i,
  ];
  for (const p of pats) { const m = c.match(p); if (m) return m[0].replace(/\s+/g, ' ').trim(); }
  return null;
}
function parsePower(c) {
  const m = c.match(/(\d{2,3})\s*(ps|hp|bhp|cv)\b/i) || c.match(/(\d{2,3})\s*kw\b/i);
  if (!m) return null;
  const v = parseInt(m[1], 10);
  return { value: /kw/i.test(m[2]) ? Math.round(v * 1.35962) : v, unit: 'PS', raw: m[0].trim() };
}
// JS \b only understands ASCII word characters, so "Škoda" would never match \bškoda\b.
const ub = (s) => new RegExp('(?<![\\p{L}\\p{N}])' + s.replace(/[-\s]/g, '[-\\s]?') + '(?![\\p{L}\\p{N}])', 'iu');

function parseModel(c, brandEntry) {
  let rest = c;
  const stripLead = s => s.replace(/^[^\p{L}\p{N}]+/u, '');
  const NOISE = /^(shitet|shitur|u\s+shitur|sold|offert|speciale|offer|te\s+shitur|per\s+shitje|për\s+shitje|në\s+shitje|ne\s+shitje|vehikul|vetur[ae]|super|makina|automjeti|automjet|kjo\s+veturë)\b[\s:,.\-]*/i;
  rest = stripLead(rest);
  for (let i = 0; i < 6; i++) {
    const before = rest;
    rest = stripLead(rest.replace(NOISE, ''));
    if (rest === before) break;
  }
  let rangeRover = false;
  if (brandEntry && brandEntry.name === 'Land Rover') {
    // "Range Rover" is the model line, not a brand alias to strip
    if (/\brange\s?rover\b/i.test(rest)) { rest = rest.replace(/\brange\s?rover\b/i, 'RangeRover'); rangeRover = true; }
  }
  if (brandEntry && !rangeRover) {
    // longest alias first, so "volkswagen" is not pre-empted by a later "vw".
    // Anchored to the start: the brand must be the token the model follows, otherwise a
    // later "Volkswagen" in the caption would be stripped and "VW" would become the model.
    const aliases = [...brandEntry.aliases].sort((a, b) => b.length - a.length);
    for (const alias of aliases) {
      const re = new RegExp('^' + ub(alias).source + '[\\s:.,\\-]*', 'iu');
      if (re.test(rest)) { rest = rest.replace(re, ' '); break; }
    }
  }
  rest = stripLead(rest);
  const tokens = rest.split(/\s+/).filter(Boolean);
  const model = [];
  const trim = [];
  const ENGINE_TOKENS = new Set(['1.0', '1.2', '1.3', '1.4', '1.5', '1.6', '1.8', '1.9', '2.0', '2.2', '2.5',
    '2.7', '3.0', '3.2', '3.6', '4.0', '4.2', '5.0', '6.0']);
  for (let i = 0; i < tokens.length && model.length < 3; i++) {
    const t = tokens[i].replace(/[^\w.\-À-ɏ]/g, '');
    if (!t) continue;
    const low = t.toLowerCase();
    if (model.length === 0) {
      if (/\d{4}/.test(t)) break;
      model.push(t); continue;
    }
    if (MODEL_STOP.has(low)) break;
    if (/\d{4}/.test(t)) break;
    if (/^\d{1,2}(\.\d)?$/.test(t)) {
      if (ENGINE_TOKENS.has(low)) break;
      model.push(t); continue;
    }
    if (CONTINUATION.has(low)) { model.push(t); continue; }
    if (low === 'matic' && model.length && /^\d+$/.test(model[model.length - 1])) {
      model[model.length - 1] += 'matic'; continue;
    }
    if (/^[A-Z]?\d{2,3}[A-Za-z]{0,3}$/.test(t) && model.length === 1) { model.push(t); continue; }
    if (/^\d{2,3}[A-Za-z]{1,3}$/i.test(t)) break;   // 35tdi
    if (/^[a-z]{1,5}$/i.test(t) && model.length >= 1 && trim.length < 3) { trim.push(t); continue; }
    break;
  }
  const m = model.join(' ').trim();
  return { model: m || null, trim: trim.join(' ').trim() || null };
}

function normalizeCase(model) {
  if (!model) return model;
  let m = model.split(' ').map(t => {
    if (/^[A-Z]{4,}$/.test(t) && !t.includes('-')) {
      return t.charAt(0) + t.slice(1).toLowerCase();
    }
    if (/^[a-z]{3,}$/.test(t)) return t.charAt(0).toUpperCase() + t.slice(1);
    return t;
  }).join(' ');
  // clear spelling slips in published captions
  m = m.replace(/\bPollo\b/g, 'Polo');
  m = m.replace(/\bMl(\d+[A-Za-z]*)\b/g, (s0, d) => 'ML' + d.toUpperCase());
  m = m.replace(/RangeRover/g, 'Range Rover');
  m = m.replace(/^T-ROK\b/i, 'T-ROC');
  return m;
}

function parseEquipment(raw) {
  const equip = [];
  for (let l of raw.split(/\n+/)) {
    l = l.replace(/^[\s\W_]+/, '').replace(/[*•▪️✔✅🔥💎📅⚙️🕹️🛣️📞📲📍📩🚘🚐🚗]/gu, '').trim();
    if (!l || l.length < 3 || l.length > 70) continue;
    if (/^(full\s?(option|opcione?|opsion)|me\s?dogan|per\s?me\s?shum|tel\b|whatsapp|auto\s?salloni|prishtin|nuk\s|mund\s|nga\s|cmimi|cmim|si\b|viti|motori|motorri|menjaq|karakteristikat|kushtet|shum|mir\b|dogan|per\s?seri|about\b|foto|cilësi|gjendj|ndërrues|pajisje|ndihm|seri|kusht|paketë\s+e\b|objekt|shënim|për\s?cmim|për\s?më\s?shum|na\s?kontaktoni|a\s?kontaktoni|kontaktoni)/i.test(l)) continue;
    if (/\d{3,6}\s*km/i.test(l)) continue;
    equip.push(l);
  }
  return [...new Set(equip)].slice(0, 30);
}

// Facebook captions often use "mathematical styled" letters (e.g. 𝙑𝙒 𝙋𝘼𝙎𝙎𝘼𝙏).
// Map just that block back to ASCII so keyword matching works; original caption is kept for display.
function demoji(s) {
  return s.replace(/[\u{1D400}-\u{1D7FF}]/gu, c => c.normalize('NFKD'));
}

const raw = JSON.parse(fs.readFileSync('posts_caption.json', 'utf8'));
const byCanon = new Map();
for (const r of raw) {
  if (!r.owned) continue;
  const key = r.canonicalId || r.postId;
  if (!byCanon.has(key)) byCanon.set(key, { canonicalId: key, aliases: [], ts: r.ts, cap: r.cap });
  const g = byCanon.get(key);
  g.aliases.push(r.postId);
  if (!g.cap && r.cap) g.cap = r.cap;
  if (!g.ts && r.ts) g.ts = r.ts;
}

const VEHICLE_RE = /\b(vw|volkswagen|audi|bmw|mercedes|golf|tiguan|passat|polo|pollo|caddy|shkoda|skoda|octavia|oktavia|range rover|land rover|jaguar|seat|cupra|renault|opel|peugeot|ford|toyota|honda|fiat|alfa|volvo|citro|dacia|suzuki|nissan|jeep|porsche|mini|tesla|t-roc|a\d\b|\b[cemsq]\d\d\b|ml\d\d\d\w?|e\d\d\d|shkoda|astra|corsa|clio|focus|fiesta|yaris|polo\s?evo)\b/i;

const out = [];
for (const g of byCanon.values()) {
  const cap = (g.cap || '').trim().normalize('NFC');
  const flat = demoji(cap).normalize('NFC').replace(/\s+/g, ' ');
  if (!VEHICLE_RE.test(flat)) continue;
  let brandEntry = null;
  for (const b of BRANDS) {
    if (b.re.test(flat) || b.aliases.some(a => ub(a).test(flat))) { brandEntry = b; break; }
  }
  let brandSource = brandEntry ? 'explicit' : null;
  if (!brandEntry) {
    for (const [re, name] of MODEL_BRAND) if (re.test(flat)) { brandEntry = BRANDS.find(b => b.name === name); brandSource = 'model'; break; }
  }
  const y = parseYear(flat);
  const mileage = parseMileageSafe(flat, y.year);
  const pm = [...flat.matchAll(/(\d[\d.]*)\s*(?:€|\bEUR\b)/gi)].map(m => ({ raw: m[0].trim(), value: +m[1].replace(/\./g, '') })).filter(p => p.value >= 1000 && p.value <= 400000);
  const price = pm.length ? pm[0] : parsePrice(flat);
  let fuel = null; for (const [n, re] of FUEL) { if (re.test(flat)) { fuel = n; break; } }
  if (!fuel) { for (const [n, re] of FUEL_CODE) { if (re.test(flat)) { fuel = n; break; } } }
  let transmission = null; for (const [n, re] of TRANSMISSION) { if (re.test(flat)) { transmission = n; break; } }
  const mp = parseModel(flat, brandSource === 'explicit' ? brandEntry : null);
  const power = parsePower(flat);
  let status = 'Unverified';
  // A sales post does not establish current availability; only explicit sold/reserved
  // statements are retained as source signals.
  if (/\b(u\s+shitur|e\s+shitur|shitur|sold)\b/i.test(flat)) status = 'Sold';
  else if (/\b(rezervuar|reserved)\b/i.test(flat)) status = 'Reserved';
  out.push({
    canonicalId: g.canonicalId,
    postIds: g.aliases,
    postedAt: g.ts ? new Date(parseInt(g.ts, 10) * 1000).toISOString() : null,
    brand: brandEntry ? brandEntry.name : null,
    brandSource,
    model: normalizeCase(mp.model), trim: mp.trim,
    year: y.year, month: y.month,
    mileageKm: mileage.value,
    mileageRaw: mileage.raw,
    engine: parseEngine(flat),
    power: power ? power.value : null,
    fuel, transmission,
    price: price ? price.value : null, priceRaw: price ? price.raw : null,
    priceCount: pm.length,
    status,
    equipment: parseEquipment(cap),
    caption: cap,
  });
}
out.sort((a, b) => (a.postedAt < b.postedAt ? 1 : a.postedAt > b.postedAt ? -1 : 0));
fs.writeFileSync('inventory_parsed.json', JSON.stringify(out, null, 1));
console.log('canonical posts total:', byCanon.size, '| vehicles:', out.length);
console.log('brands:', JSON.stringify(out.reduce((a, o) => (a[o.brand || '?'] = (a[o.brand || '?'] || 0) + 1, a), {})));
console.log('year:', out.filter(o => o.year).length, '| mileage:', out.filter(o => o.mileageKm).length,
  '| engine:', out.filter(o => o.engine).length, '| fuel:', out.filter(o => o.fuel).length,
  '| transmission:', out.filter(o => o.transmission).length, '| price:', out.filter(o => o.price).length,
  '| model:', out.filter(o => o.model).length, '| power:', out.filter(o => o.power).length);
console.log('status:', JSON.stringify(out.reduce((a, o) => (a[o.status] = (a[o.status] || 0) + 1, a), {})));
console.log('\nNO MODEL:');
for (const o of out.filter(x => !x.model)) console.log(' -', o.canonicalId, '|', o.caption.replace(/\n/g, ' ').slice(0, 110));
