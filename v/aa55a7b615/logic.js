// Filtering, sorting, geometry and comparison. Pure functions.
import { unitPrice, isLand, pageOf } from './core.js';

export const parsePoly = (s) => (s ? s.split(';').map((p) => p.split(',').map(Number)).filter((p) => p.length === 2 && p.every(Number.isFinite)) : []);
export function inPolygon([x, y], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const n = (v) => (v === '' || v == null || !Number.isFinite(+v) ? null : +v);
export function filterListings(list, q = {}) {
  const min = n(q.min), max = n(q.max), amin = n(q.amin), amax = n(q.amax), poly = parsePoly(q.area);
  return list.filter((l) => {
    if (l.status && l.status !== 'active') return false;
    if (q.deal === 'kiraye') { if (l.deal === 'sale') return false; } else if (q.deal && l.deal !== q.deal) return false;
    if (q.type && l.type !== q.type) return false;
    if (q.district && l.district !== q.district) return false;
    if (q.metro && l.metro !== q.metro) return false;
    if (min != null && l.price < min) return false;
    if (max != null && l.price > max) return false;
    const size = isLand(l) ? l.sot : l.area; // land is measured in sot, the rest in m²
    if (amin != null && size < amin) return false;
    if (amax != null && size > amax) return false;
    if (q.rooms && (q.rooms === '4' ? l.rooms < 4 : l.rooms !== +q.rooms)) return false;
    if (q.build === 'new' && !l.newBuild) return false;
    if (q.build === 'old' && l.newBuild !== false) return false;
    if (q.doc && l.doc !== q.doc) return false;
    if (q.mortgage && !l.mortgage) return false;
    if (q.repair && l.repair !== q.repair) return false;
    if (q.seller === 'owner' && (pageOf(l) || l.own)) return false;
    if (['agency', 'makler', 'complex'].includes(q.seller) && !pageOf(l)?.startsWith(q.seller + ':')) return false;
    if (q.video && !l.video) return false;
    for (const k of ['gas', 'water', 'power', 'sewer', 'road']) if (q[k] && !l.land?.[k]) return false;
    if (q.purpose && l.land?.purpose !== q.purpose) return false;
    if (poly.length > 2 && !inPolygon([l.lon, l.lat], poly)) return false;
    return true;
  });
}

export function sortListings(list, sort) {
  const by = {
    cheap: (a, b) => a.price - b.price,
    dear: (a, b) => b.price - a.price,
    unit: (a, b) => (unitPrice(a) ?? Infinity) - (unitPrice(b) ?? Infinity),
    big: (a, b) => (b.area || b.sot * 100) - (a.area || a.sot * 100),
  }[sort] ?? ((a, b) => b.created.localeCompare(a.created) || b.id - a.id);
  // Prices per sale, month and day are different units: by price they are listed as separate groups.
  const group = (l) => ({ rent: 1, daily: 2 })[l.deal] ?? 0;
  return [...list].sort(['cheap', 'dear', 'unit'].includes(sort) ? (a, b) => group(a) - group(b) || by(a, b) : by);
}

export const similar = (l, list, count = 3) => list
  .filter((o) => o.id !== l.id && o.status === 'active' && o.deal === l.deal && o.type === l.type)
  .sort((a, b) => (a.district !== l.district) - (b.district !== l.district) || Math.abs(a.price - l.price) - Math.abs(b.price - l.price))
  .slice(0, count);

export function filterComplexes(list, q = {}) {
  const max = n(q.price);
  return list.filter((c) => (!q.district || c.district === q.district) && (!q.metro || c.metro === q.metro)
    && (max == null || c.priceFrom <= max) && (!q.year || c.handover.startsWith(q.year)) && (!q.status || c.status === q.status));
}

// Straight-line distances from map data only.
const metres = (a, b) => {
  const k = Math.PI / 180, dx = (b[0] - a[0]) * k * Math.cos(((a[1] + b[1]) / 2) * k), dy = (b[1] - a[1]) * k;
  return Math.hypot(dx, dy) * 6371000;
};
function toSegment(p, a, b) {
  const c = Math.cos((p[1] * Math.PI) / 180);
  const ax = (a[0] - p[0]) * c, ay = a[1] - p[1], dx = (b[0] - a[0]) * c, dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(ax + t * dx, ay + t * dy) * 111195;
}
const toLines = (p, lines) => lines.reduce((best, line) => line.slice(1).reduce((m, b, i) => Math.min(m, toSegment(p, line[i], b)), best), Infinity);
export const roundDistance = (m) => (m < 1000 ? Math.max(50, Math.round(m / 50) * 50) : Math.round(m / 100) * 100);
export function distances(l, geo) {
  if (!l.lat || !l.lon) return {};
  const p = [l.lon, l.lat];
  const stations = geo.METRO.map(([az, lon, lat, ru]) => ({ az, ru, m: metres(p, [lon, lat]) })).sort((a, b) => a.m - b.m);
  return { metro: stations[0] && { ...stations[0], m: roundDistance(stations[0].m) }, sea: roundDistance(toLines(p, geo.COAST)), road: roundDistance(toLines(p, geo.ROADS)) };
}

// The closest place of a list [name, lon, lat, ...], with a rounded straight-line distance.
export function nearest(l, list) {
  let best = null, m = Infinity;
  for (const item of list ?? []) { const d = metres([l.lon, l.lat], [item[1], item[2]]); if (d < m) { m = d; best = item; } }
  return best && { item: best, m: roundDistance(m) };
}

export function mortgage(price, downPercent, years, rate) {
  const loan = price * (1 - downPercent / 100), r = rate / 1200, m = years * 12;
  if (loan <= 0 || m <= 0) return 0;
  return r ? (loan * r) / (1 - (1 + r) ** -m) : loan / m;
}

// An empty posting form.
export const blank = () => ({ step: 0, deal: 'sale', type: '', district: '', address: '', lat: null, lon: null, land: { boundary: [] }, doc: '', price: '', area: '', sot: '', rooms: '', floor: '', floors: '', newBuild: '', repair: '', mortgage: '', complex: '', photos: [], hashes: [], text: '', kind: 'owner', page: '', agency: '', name: '', phone: '', agree: false, weekly: false });
