// Search pages with their own address: /az/satiliq/menzil/2-otaqli/xirdalan. Pure functions, used by the pages, the sitemap and the index rules.
import { tr, num, money, date, slugify, DISTRICTS, METRO_RU, isLand, unitPrice } from './core.js';

export const LAND_DEALS = { satiliq: ['Satılıq', 'на продажу'], kiraye: ['Kirayə', 'в аренду'] };
// az plural, ru plural, short az, short ru, listing types, filter for the full search page
export const LAND_TYPES = {
  menzil: { az: 'mənzillər', ru: 'квартиры', short: ['Mənzil', 'Квартиры'], types: ['menzil'], q: { type: 'menzil' } },
  'heyet-evi': { az: 'həyət evləri, villalar və bağ evləri', ru: 'дома, виллы и дачи', short: ['Həyət evi, villa', 'Дома, виллы'], types: ['ev', 'bag'], q: { type: 'ev' } },
  torpaq: { az: 'torpaq sahələri', ru: 'земельные участки', short: ['Torpaq', 'Участки'], types: ['torpaq'], q: { type: 'torpaq' } },
  'ofis-obyekt': { az: 'ofis və obyektlər', ru: 'офисы и коммерческие объекты', short: ['Ofis, obyekt', 'Офисы, объекты'], types: ['ofis', 'obyekt'], q: { type: 'ofis' } },
  'yeni-tikili': { az: 'yeni tikili mənzillər', ru: 'квартиры в новостройках', short: ['Yeni tikili', 'Новостройки'], types: ['menzil'], fresh: true, q: { type: 'menzil', build: 'new' } },
};
const ROOMS = { '1-otaqli': 1, '2-otaqli': 2, '3-otaqli': 3, '4-otaqli': 4 }; // the last one means 4 and more

// Settlements by district. A listing belongs to one only when its own address names it and the district agrees.
const SETTLEMENTS = {
  abseron: [['Xırdalan', 'Хырдалан', 'в Хырдалане'], ['Masazır', 'Масазыр'], ['Saray', 'Сарай'], ['Novxanı', 'Новханы'], ['Mehdiabad', 'Мехтиабад'], ['Digah', 'Дигях'], ['Məmmədli', 'Мамедли'], ['Fatmayı', 'Фатмаи'], ['Görədil', 'Горадиль'], ['Hökməli', 'Хокмели'], ['Ceyranbatan', 'Джейранбатан'], ['Qobu', 'Гобу'], ['Güzdək', 'Гюздек']],
  bineqedi: [['Biləcəri', 'Биладжары'], ['Rəsulzadə', 'Расулзаде'], ['Xocəsən', 'Ходжасан'], ['Sulutəpə', 'Сулутепе']],
  qaradag: [['Lökbatan', 'Локбатан'], ['Səngəçal', 'Сангачал'], ['Ələt', 'Алят'], ['Müşfiqabad', 'Мушфигабад'], ['Qızıldaş', 'Гызылдаш'], ['Puta', 'Пута']],
  xezer: [['Mərdəkan', 'Мардакян'], ['Buzovna', 'Бузовна'], ['Binə', 'Бина'], ['Şüvəlan', 'Шувелан'], ['Qala', 'Гала'], ['Zirə', 'Зиря'], ['Türkan', 'Тюркян'], ['Şağan', 'Шаган']],
  sabuncu: [['Bilgəh', 'Бильгя'], ['Pirşağı', 'Пиршаги'], ['Nardaran', 'Нардаран'], ['Maştağa', 'Маштага'], ['Kürdəxanı', 'Кюрдаханы'], ['Zabrat', 'Забрат'], ['Bakıxanov', 'Бакиханов'], ['Ramana', 'Рамана'], ['Balaxanı', 'Балаханы']],
  suraxani: [['Hövsan', 'Говсан'], ['Qaraçuxur', 'Гарачухур'], ['Əmircan', 'Амираджан'], ['Bülbülə', 'Бюльбюля'], ['Yeni Günəşli', 'Ени Гюнешли'], ['Zığ', 'Зых']],
  sebail: [['Badamdar', 'Бадамдар'], ['Bibiheybət', 'Биби-Эйбат']],
  nizami: [['Keşlə', 'Кешля']],
};
const locative = (w) => w + (/[aıou][^aeəıioöuü]*$/i.test(w) ? 'da' : 'də');
const PLACES = {};
for (const d of DISTRICTS) PLACES[d.slug] = d.slug === 'sumqayit' ? { kind: 'district', az: d.az, ru: d.ru, inAz: 'Sumqayıtda', inRu: 'в Сумгаите', district: d.slug }
  : { kind: 'district', az: d.az, ru: d.ru, inAz: `${d.az} rayonunda`, inRu: d.slug === 'abseron' ? 'в Абшеронском районе' : `в районе ${d.ru}`, district: d.slug };
for (const [dist, list] of Object.entries(SETTLEMENTS)) for (const [az, ru, inRu] of list) PLACES[slugify(az)] = { kind: 'town', az, ru, inAz: locative(az), inRu: inRu ?? `в пос. ${ru}`, district: dist };
for (const [az, ru] of Object.entries(METRO_RU)) PLACES['metro-' + slugify(az)] = { kind: 'metro', az: `m. ${az}`, ru: `м. ${ru}`, inAz: `${az} metrosunun yaxınlığında`, inRu: `у метро ${ru}`, metro: az };
export { PLACES };

export function placesOf(l) {
  const out = [];
  if (PLACES[l.district]) out.push(l.district);
  const text = `-${slugify(`${l.place?.az ?? ''} ${l.address ?? ''}`)}-`;
  for (const [az] of SETTLEMENTS[l.district] ?? []) if (text.includes(`-${slugify(az)}-`)) out.push(slugify(az));
  if (l.metro && METRO_RU[l.metro]) out.push('metro-' + slugify(l.metro));
  return out;
}
const typesOf = (l) => Object.entries(LAND_TYPES).filter(([, t]) => t.types.includes(l.type) && (!t.fresh || l.newBuild)).map(([k]) => k);
const roomsOf = (l) => (l.type === 'menzil' && l.rooms ? `${Math.min(l.rooms, 4)}-otaqli` : '');

// "satiliq/menzil/2-otaqli/xirdalan" -> its parts. Any other order or word is not a page.
export function parseLanding(path) {
  const [deal, ...rest] = path.split('/');
  if (!Object.hasOwn(LAND_DEALS, deal)) return null;
  const p = { deal, type: '', rooms: '', place: '' };
  if (Object.hasOwn(LAND_TYPES, rest[0] ?? '')) p.type = rest.shift();
  if (p.type === 'menzil' && Object.hasOwn(ROOMS, rest[0] ?? '')) p.rooms = rest.shift();
  if (Object.hasOwn(PLACES, rest[0] ?? '')) p.place = rest.shift();
  return rest.length ? null : p;
}
export const landingPath = (p) => [p.deal, p.type, p.type === 'menzil' ? p.rooms : '', p.place].filter(Boolean).join('/');
const live = (l) => !l.status || l.status === 'active';
export const landingList = (listings, p) => listings.filter((l) => live(l) && (p.deal === 'satiliq') === (l.deal === 'sale')
  && (!p.type || typesOf(l).includes(p.type)) && (!p.rooms || roomsOf(l) === p.rooms) && (!p.place || placesOf(l).includes(p.place)));
// The same choice on the full search page, where every filter is available.
export function landingQuery(p) {
  const place = PLACES[p.place];
  return { deal: p.deal === 'satiliq' ? 'sale' : 'kiraye', ...LAND_TYPES[p.type]?.q, ...(p.rooms ? { rooms: ROOMS[p.rooms] } : {}), ...(place?.district ? { district: place.district } : {}), ...(place?.metro ? { metro: place.metro } : {}) };
}

const cap = (s) => s.charAt(0).toLocaleUpperCase('az') + s.slice(1);
const capRu = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export function landingTitle(lang, p) {
  const t = LAND_TYPES[p.type], place = PLACES[p.place], n = ROOMS[p.rooms];
  if (lang === 'ru') {
    const what = n ? (n === 4 ? 'квартиры от 4 комнат' : `${n}-комнатные квартиры`) : t?.ru ?? 'недвижимость';
    return `${capRu(what)} ${LAND_DEALS[p.deal][1]} ${place?.inRu ?? 'в Баку и на Абшероне'}`;
  }
  const what = `${n ? (n === 4 ? '4 və daha çox otaqlı ' : `${n} otaqlı `) : ''}${t?.az ?? 'əmlak'}`;
  return cap(`${place?.inAz ?? 'Bakıda və Abşeronda'} ${p.deal === 'satiliq' ? 'satılıq' : 'kirayə'} ${what}`);
}
export const partName = (lang, key, v) => (key === 'deal' ? (lang === 'ru' ? { satiliq: 'Продажа', kiraye: 'Аренда' } : { satiliq: 'Satılıq', kiraye: 'Kirayə' })[v]
  : key === 'type' ? LAND_TYPES[v].short[lang === 'ru' ? 1 : 0] : key === 'rooms' ? `${ROOMS[v]}${ROOMS[v] === 4 ? '+' : ''} ${lang === 'ru' ? 'комн.' : 'otaqlı'}` : PLACES[v][lang]);
// Breadcrumb steps above and including this page.
export function landingTrail(lang, p) {
  const steps = [], at = { deal: p.deal, type: '', rooms: '', place: '' };
  for (const k of ['deal', 'type', 'rooms', 'place']) if (p[k]) { at[k] = p[k]; steps.push([partName(lang, k, p[k]), landingPath(at)]); }
  return steps;
}

const span = (values, f = num) => { const a = Math.min(...values), b = Math.max(...values); return f(a) === f(b) ? f(a) : `${f(a)} – ${f(b)}`; };
const area = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
// Sentences computed from the listings on the page; nothing here is written by hand.
export function facts(lang, list) {
  const T = tr(lang), out = [], by = (d) => list.filter((l) => l.deal === d);
  for (const [deal, az, ru] of [['sale', 'Satış qiyməti', 'Цена продажи'], ['rent', 'Aylıq kirayə', 'Аренда в месяц'], ['daily', 'Günlük kirayə', 'Аренда в сутки']]) {
    const prices = by(deal).map((l) => l.price);
    if (prices.length) out.push([T(az, ru), `${span(prices)} ₼`]);
  }
  const land = list.filter((l) => isLand(l) && l.sot), homes = list.filter((l) => !isLand(l) && l.area);
  const unit = (xs) => xs.map(unitPrice).filter(Boolean);
  if (land.length) out.push([T('Torpaq sahəsi', 'Площадь участка'), `${span(land.map((l) => l.sot), area)} ${T('sot', 'сот.')}`]);
  if (unit(land).length) out.push([T('1 sotun qiyməti', 'Цена за сотку'), `${span(unit(land))} ₼`]);
  if (homes.length) out.push([T('Tikili sahəsi', 'Площадь помещения'), `${span(homes.map((l) => l.area), area)} m²`]);
  if (unit(homes).length) out.push([T('1 m²-in qiyməti', 'Цена за м²'), `${span(unit(homes))} ₼`]);
  const docs = list.filter((l) => l.doc === 'cixaris').length;
  if (docs) out.push([T('Çıxarışı olan', 'С выпиской (чыхарыш)'), `${docs}`]);
  out.push([T('Son yenilənmə', 'Обновлено'), date(newest(list))]);
  return out;
}
export const newest = (list) => list.map((l) => (l.updated ?? l.created).slice(0, 10)).sort().at(-1);
export const priceText = (lang, list) => { const sale = list.filter((l) => l.deal === 'sale'), use = sale.length ? sale : list.filter((l) => l.deal === 'rent').length ? list.filter((l) => l.deal === 'rent') : list; return `${span(use.map((l) => l.price))} ${money(lang, 0, use[0].deal).slice(2)}`; };

// Every page a listing appears on.
const pagesOf = (l) => {
  const deal = l.deal === 'sale' ? 'satiliq' : 'kiraye', r = roomsOf(l), out = [];
  for (const place of ['', ...placesOf(l)]) for (const type of ['', ...typesOf(l)]) for (const rooms of type === 'menzil' && r ? ['', r] : ['']) out.push(landingPath({ deal, type, rooms, place }));
  return out;
};
function sets(list) {
  const map = new Map();
  for (const l of list) for (const p of [...pagesOf(l), 'rayon/' + l.district]) map.set(p, [...(map.get(p) ?? []), l.id]);
  return map;
}
// Neighbouring pages that really have listings: [{ key, items: [[label, path, count]] }]
export function neighbours(lang, listings, p) {
  const map = sets(listings.filter(live)), here = landingPath(p);
  const group = (key, variants) => ({ key, items: variants.map((v) => { const q = { ...p, ...v }, path = landingPath(q); return [q, path, map.get(path)?.length ?? 0]; }).filter(([, path, n]) => n && path !== here) });
  const place = PLACES[p.place];
  const near = Object.entries(PLACES).filter(([, x]) => !place || x.kind !== 'metro' || place.kind === 'metro');
  const out = [
    { ...group('rooms', ['menzil', ''].includes(p.type) ? Object.keys(ROOMS).map((rooms) => ({ type: 'menzil', rooms })) : []) },
    { ...group('type', Object.keys(LAND_TYPES).map((type) => ({ type, rooms: '' }))) },
    { ...group('place', near.map(([slug]) => ({ place: slug }))) },
    { ...group('deal', [{ deal: p.deal === 'satiliq' ? 'kiraye' : 'satiliq' }]) },
  ];
  for (const g of out) {
    if (g.key === 'place') g.items.sort((a, b) => b[2] - a[2]).splice(18);
    g.items = g.items.map(([q, path, n]) => [g.key === 'deal' ? landingTitle(lang, q) : partName(lang, g.key, q[g.key]), path, n]);
  }
  return out.filter((g) => g.items.length);
}
// Links for the home page: the biggest pages of each kind.
export function topPages(lang, listings, limit = 14) {
  // The same rule as for search engines, so the list has no two links to the same listings.
  const map = sets(listings.filter(live)), open = indexable(listings.map((l) => ({ ...l, demo: false })));
  return [...map].map(([path, ids]) => [parseLanding(path), path, ids.length]).filter(([p, path]) => p && open.has(path) && (p.type || p.place) && !(p.type && p.place && p.rooms))
    .sort((a, b) => b[2] - a[2] || a[1].split('/').length - b[1].split('/').length || a[1].localeCompare(b[1])).slice(0, limit).map(([p, path, n]) => [landingTitle(lang, p), path, n]);
}

// Which pages search engines may keep. A page needs a real live listing and must differ from every page above it:
// the same set of listings, 80% and more of a wider page, or a narrow page with one listing stays readable but out of the index.
const rank = (path) => { const p = parseLanding(path); return !p ? 2 : p.type ? (p.rooms ? 4 : 1) + (p.place ? 4 : 0) : p.place ? 3 : 0; };
export function indexable(listings) {
  const map = sets(listings.filter((l) => live(l) && !l.demo)), out = new Set(), seen = new Set();
  const wider = (path) => {
    const p = parseLanding(path);
    if (!p) return [];
    const up = [];
    for (const type of new Set(['', p.type])) for (const rooms of new Set(['', p.rooms])) for (const place of new Set(['', p.place, PLACES[p.place]?.district ?? ''])) up.push(landingPath({ deal: p.deal, type, rooms, place }));
    if (PLACES[p.place]?.district) up.push('rayon/' + PLACES[p.place].district);
    return [...new Set(up)].filter((u) => u !== path);
  };
  for (const path of [...map.keys()].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))) {
    const ids = map.get(path), key = [...ids].sort((a, b) => a - b).join();
    // One listing in one place or room count is the listing's own page over again.
    if ((rank(path) > 1 && ids.length < 2) || seen.has(key) || wider(path).some((u) => map.has(u) && ids.length >= map.get(u).length * 0.8)) continue;
    seen.add(key); out.add(path);
  }
  const all = listings.filter((l) => live(l) && !l.demo).map((l) => l.id).sort((a, b) => a - b).join();
  if (all && !seen.has(all)) out.add('elanlar');
  return out;
}
export const landingUpdated = (listings) => { const at = new Map(); for (const l of listings) if (live(l) && !l.demo) for (const p of [...pagesOf(l), 'rayon/' + l.district, 'elanlar', '']) { const d = newest([l]); if (d > (at.get(p) ?? '')) at.set(p, d); } return at; };
