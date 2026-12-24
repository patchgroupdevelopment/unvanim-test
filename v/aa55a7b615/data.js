// Invented demo data (labelled "Nümunə" on screen, no real companies, people or numbers) plus our own real listings.
import { lepePark } from './sample-complex.js';
import { OWN_PHONE, DISTRICTS } from './core.js';

// Free stock pictures (Unsplash License), sources listed in PICTURES.md.
const fake = (n) => `+9940000000${String(n).padStart(2, '0')}`; // unreachable on purpose
export const developers = [
  { id: 'sahil-insaat', name: 'Nümunə İnşaat "Sahil"', about: { az: 'Uydurma inşaatçı şirkət. Səhifənin necə görünəcəyini göstərmək üçündür.', ru: 'Вымышленный застройщик для демонстрации страницы.' }, phone: fake(1) },
  { id: 'gunbatan-insaat', name: 'Nümunə İnşaat "Günbatan"', about: { az: 'Uydurma inşaatçı şirkət, nümunə üçün.', ru: 'Вымышленный застройщик, пример.' }, phone: fake(2) },
  { id: 'bagca-insaat', name: 'Nümunə İnşaat "Bağça"', about: { az: 'Uydurma inşaatçı şirkət, nümunə üçün.', ru: 'Вымышленный застройщик, пример.' }, phone: fake(3) },
];

const cx = (id, name, developer, dist, metro, lat, lon, priceFrom, handover, status, buildings, floors, layouts, photos, video) => ({
  id, name: `"${name}" (Nümunə)`, developer, district: dist, metro, lat, lon, priceFrom, handover, status, buildings, floors,
  layouts: layouts.map(([rooms, min, max]) => ({ rooms, min, max })), photos, video, phone: fake(31 + ['lepe-park', 'nefes-bagi', 'seher-meydani', 'yelken', 'xezri-residence'].indexOf(id)),
  about: { az: `"${name}" uydurma yaşayış kompleksidir. Qiymət, müddət və planlar nümunədir.`, ru: `"${name}" — вымышленный жилой комплекс. Цены, сроки и планировки приведены для примера.` },
});
export const complexes = [
  cx('lepe-park', 'Ləpə Park', 'sahil-insaat', 'sebail', 'İçərişəhər', 40.355, 49.828, 2900, '2027-06', 'building', 3, 16, [[1, 48, 55], [2, 72, 84], [3, 104, 122]], [400, 401], null),
  cx('nefes-bagi', 'Nəfəs Bağı', 'bagca-insaat', 'yasamal', 'İnşaatçılar', 40.388, 49.803, 1850, '2026-12', 'building', 5, 12, [[1, 45, 52], [2, 66, 78], [3, 92, 110]], [402, 403], null),
  cx('seher-meydani', 'Səhər Meydanı', 'gunbatan-insaat', 'nerimanov', 'Gənclik', 40.402, 49.856, 2350, '2025-09', 'done', 2, 18, [[2, 70, 88], [3, 100, 130], [4, 140, 165]], [404, 405], null),
  cx('yelken', 'Yelkən Evləri', 'sahil-insaat', 'xezer', '', 40.56, 49.99, 1600, '2028-03', 'plan', 8, 3, [[3, 110, 140], [4, 160, 210]], [406, 407], null),
  cx('xezri-residence', 'Xəzri Residence', 'gunbatan-insaat', 'xetai', 'Həzi Aslanov', 40.373, 49.953, 1500, '2027-12', 'building', 4, 14, [[1, 42, 50], [2, 62, 75], [3, 88, 101]], [408, 409], null),
];
Object.assign(complexes[0], lepePark);

// Invented realtors for the test pages; `has` are the sample listings shown as theirs.
export const maklers = [
  { id: 'numune-makler-a', name: 'Nümunə Makler "A"', agency: 'mavi-acar', areas: ['yasamal', 'nesimi', 'nerimanov'], phone: fake(61), verified: true, about: { az: 'Uydurma makler. Səhifənin necə görünəcəyini göstərmək üçündür.', ru: 'Вымышленный риелтор. Показывает, как будет выглядеть страница.' }, has: [1002, 1004, 1014, 1016] },
  { id: 'numune-makler-b', name: 'Nümunə Makler "B"', areas: ['xezer', 'sabuncu'], phone: fake(62), about: { az: 'Uydurma makler, nümunə üçün.', ru: 'Вымышленный риелтор, пример.' }, has: [1008, 1009, 1018] },
  { id: 'numune-makler-c', name: 'Nümunə Makler "C"', areas: ['bineqedi', 'xetai'], phone: fake(63), about: { az: 'Uydurma makler, nümunə üçün.', ru: 'Вымышленный риелтор, пример.' }, has: [1011, 1022, 1023] },
];
export const agencies = [
  { id: 'mavi-acar', name: 'Nümunə Agentlik "Mavi Açar"', verified: true, district: 'nesimi', address: { az: 'Nəsimi r-nu (nümunə ünvan)', ru: 'Насиминский р-н (пример адреса)' }, phone: fake(21), since: 2026, agents: ['Agent A (nümunə)', 'Agent B (nümunə)', 'Agent C (nümunə)'], about: { az: 'Uydurma agentlik. Mənzil satışı və kirayəsi.', ru: 'Вымышленное агентство. Продажа и аренда квартир.' } },
  { id: 'sahil-evleri', name: 'Nümunə Agentlik "Sahil Evləri"', verified: true, district: 'xezer', address: { az: 'Xəzər r-nu (nümunə ünvan)', ru: 'Хазарский р-н (пример адреса)' }, phone: fake(22), since: 2026, agents: ['Agent D (nümunə)', 'Agent E (nümunə)'], about: { az: 'Uydurma agentlik. Bağ evləri, villalar, torpaq.', ru: 'Вымышленное агентство. Дачи, виллы, участки.' } },
  { id: 'kohne-sheher', name: 'Nümunə Agentlik "Köhnə Şəhər"', verified: false, district: 'sebail', address: { az: 'Səbail r-nu (nümunə ünvan)', ru: 'Сабаильский р-н (пример адреса)' }, phone: fake(23), since: 2026, agents: ['Agent F (nümunə)'], about: { az: 'Uydurma agentlik. Ofis və obyektlər.', ru: 'Вымышленное агентство. Офисы и объекты.' } },
];

const METRO_AT = { nesimi: '28 May', yasamal: 'Elmlər Akademiyası', nerimanov: 'Nəriman Nərimanov', xetai: 'Həzi Aslanov', nizami: 'Qara Qarayev', sebail: 'İçərişəhər', bineqedi: 'Azadlıq prospekti', sabuncu: 'Koroğlu', suraxani: 'Əhmədli' };
// id, deal, type, district, price, area, sot, rooms, floor, floors, new, doc, mortgage, repair, seller, photos, extra
const rows = [
  [1001, 'sale', 'menzil', 'nesimi', 215000, 96, 0, 3, 7, 16, true, 'cixaris', true, 'temirli', 'mavi-acar', [410, 411, 412], { priceOld: 228000 }],
  [1002, 'sale', 'menzil', 'yasamal', 128000, 64, 0, 2, 4, 12, true, 'muqavile', false, 'temirsiz', 'owner', [413, 414], { complex: 'nefes-bagi' }],
  [1003, 'sale', 'menzil', 'nerimanov', 265000, 118, 0, 3, 11, 18, true, 'cixaris', true, 'temirli', 'mavi-acar', [415, 416, 417], { complex: 'seher-meydani' }],
  [1004, 'sale', 'menzil', 'xetai', 94000, 58, 0, 2, 3, 5, false, 'kupca', false, 'orta', 'owner', [418, 419], {}],
  [1005, 'sale', 'menzil', 'nizami', 112000, 71, 0, 3, 2, 9, false, 'cixaris', true, 'orta', 'owner', [420, 421], {}],
  [1006, 'sale', 'menzil', 'sebail', 392000, 122, 0, 3, 9, 16, true, 'muqavile', false, 'temirli', 'mavi-acar', [422, 423], { complex: 'lepe-park' }],
  [1007, 'sale', 'ev', 'xezer', 385000, 260, 8, 5, 0, 2, false, 'cixaris', false, 'temirli', 'sahil-evleri', [424, 425, 426], { priceOld: 410000 }],
  [1008, 'sale', 'ev', 'xezer', 240000, 180, 6, 4, 0, 2, false, 'kupca', false, 'temirli', 'owner', [427, 428], {}],
  [1009, 'sale', 'ev', 'sabuncu', 98000, 110, 3, 3, 0, 1, false, 'belediyye', false, 'orta', 'owner', [429, 430], {}],
  [1010, 'sale', 'bag', 'xezer', 155000, 120, 10, 3, 0, 1, false, 'kupca', false, 'orta', 'sahil-evleri', [431, 432], {}],
  [1011, 'sale', 'torpaq', 'xezer', 143000, 0, 11, 0, 0, 0, false, 'cixaris', false, '', 'owner', [433], { land: ['yasayis', 'gas,water,power,road'] }],
  [1012, 'sale', 'torpaq', 'xezer', 252000, 0, 21, 0, 0, 0, false, 'belediyye', false, '', 'sahil-evleri', [434], { land: ['bag', 'water,power,road'] }],
  [1013, 'sale', 'torpaq', 'abseron', 36000, 0, 6, 0, 0, 0, false, 'serencam', false, '', 'owner', [435], { land: ['yasayis', 'power,road'] }],
  [1014, 'rent', 'menzil', 'nesimi', 750, 62, 0, 2, 5, 9, false, 'cixaris', false, 'temirli', 'owner', [436, 437], {}],
  [1015, 'rent', 'menzil', 'yasamal', 1100, 90, 0, 3, 8, 14, true, 'cixaris', false, 'temirli', 'mavi-acar', [438, 439], {}],
  [1016, 'rent', 'menzil', 'nerimanov', 550, 45, 0, 1, 6, 12, true, 'muqavile', false, 'temirli', 'owner', [440, 441], {}],
  [1017, 'daily', 'bag', 'xezer', 220, 140, 6, 4, 0, 2, false, 'kupca', false, 'temirli', 'sahil-evleri', [442, 443], {}],
  [1018, 'daily', 'menzil', 'sebail', 95, 55, 0, 2, 3, 5, false, 'cixaris', false, 'temirli', 'owner', [444, 445], {}],
  [1019, 'rent', 'ofis', 'nesimi', 2400, 140, 0, 5, 3, 10, true, 'cixaris', false, 'temirli', 'kohne-sheher', [446, 447], {}],
  [1020, 'sale', 'obyekt', 'sebail', 310000, 85, 0, 0, 1, 5, false, 'cixaris', false, 'orta', 'kohne-sheher', [448, 449], {}],
  [1021, 'sale', 'qaraj', 'bineqedi', 9500, 18, 0, 0, 0, 1, false, 'kupca', false, '', 'owner', [450], {}],
  [1022, 'sale', 'menzil', 'xetai', 84000, 50, 0, 1, 10, 14, true, 'muqavile', false, 'temirsiz', 'owner', [451, 452], { complex: 'xezri-residence' }],
  [1023, 'sale', 'menzil', 'bineqedi', 76000, 55, 0, 2, 5, 9, false, 'cixaris', true, 'orta', 'owner', [453, 454], {}],
  [1024, 'sale', 'ev', 'xezer', 199000, 150, 5, 4, 0, 2, false, 'cixaris', true, 'temirli', 'sahil-evleri', [455, 456], { status: 'sold' }],
  [1025, 'sale', 'menzil', 'sebail', 151000, 48, 0, 1, 6, 16, true, 'muqavile', false, 'temirli', 'mavi-acar', [507, 505], { complex: 'lepe-park' }],
  [1026, 'sale', 'menzil', 'sebail', 262000, 84, 0, 2, 12, 16, true, 'muqavile', false, 'temirli', 'owner', [508, 511], { complex: 'lepe-park' }],
];
const DESC = {
  az: 'Bu, nümunə elandır. Ünvan, qiymət və məlumatlar uydurmadır, yalnız saytın necə işlədiyini göstərir.',
  ru: 'Это демонстрационное объявление. Адрес, цена и данные вымышлены и показывают только работу сайта.',
};

export const listings = rows.map((r, i) => {
  const [id, deal, type, dist, price, area, sot, rooms, floor, floors, isNew, doc, mortgage, repair, seller, photos, x] = r;
  const d = DISTRICTS.find((q) => q.slug === dist);
  const agency = seller === 'owner' ? null : seller;
  const lat = +(d.lat + ((i % 5) - 2) * 0.0045).toFixed(5);
  const lon = +(d.lon + ((i % 7) - 3) * 0.004).toFixed(5);
  const day = String(22 - (i % 20)).padStart(2, '0');
  const l = {
    id, deal, type, district: dist, metro: METRO_AT[dist] || '', price, area, sot, rooms, floor, floors, newBuild: isNew, doc, mortgage, repair,
    agency, complex: x.complex || null, video: x.video || null, photos, priceOld: x.priceOld || null, status: x.status || 'active',
    own: false, demo: true, lat, lon, created: `2026-12-${day}`, updated: `2026-12-${day}`, desc: DESC,
    poster: agency ? { kind: 'agency', name: agencies.find((a) => a.id === agency).name, phone: fake(20 + agencies.findIndex((a) => a.id === agency) + 1) }
      : { kind: 'owner', name: 'Ev sahibi (nümunə)', phone: fake(40 + i) },
  };
  if (x.land) {
    const set = x.land[1].split(',');
    const s = Math.sqrt(sot * 100) / 2;
    const dy = s / 111000, dx = s / 85000;
    l.land = { purpose: x.land[0], ...Object.fromEntries(['gas', 'water', 'power', 'sewer', 'road'].map((k) => [k, set.includes(k)])), boundary: [[lon - dx, lat - dy], [lon + dx, lat - dy], [lon + dx, lat + dy], [lon - dx, lat + dy]].map((p) => p.map((v) => +v.toFixed(6))) };
  }
  return l;
});
// real:start  Unvanim.az's own listings; map positions are approximate.
const own = [
  {"id": 1101, "deal": "sale", "type": "torpaq", "district": "sabuncu", "metro": "", "place": {"az": "Sea Breeze yaxınlığı", "ru": "рядом с Sea Breeze"}, "price": 660000, "area": 0, "sot": 11, "rooms": 0, "floor": 0, "floors": 0, "newBuild": null, "doc": "cixaris", "mortgage": null, "repair": "", "agency": null, "complex": null, "video": 1, "photos": [100, 101, 102, 103], "priceOld": null, "status": "active", "own": true, "demo": false, "approx": true, "lat": 40.58, "lon": 49.99, "created": "2026-12-23", "updated": "2026-12-23", "desc": {"az": "Sea Breeze yaxınlığında, yolun tam kənarında 11 sot torpaq satılır. Daş hasarı və darvazası var, sahədə ağaclar var. Biznes və obyekt üçün əlverişlidir. Xəzər dənizi 1,5 km, Sea Breeze 2 km.", "ru": "Участок 11 соток рядом с Sea Breeze, прямо у дороги. Есть каменный забор и ворота, на участке деревья. Подходит под бизнес и коммерческий объект. До Каспия 1,5 км, до Sea Breeze 2 км."}, "poster": {"kind": "owner", "name": "Unvanim.az", "phone": OWN_PHONE}},
  {"id": 1102, "deal": "sale", "type": "bag", "district": "sabuncu", "metro": "", "place": {"az": "Sea Breeze yaxınlığı", "ru": "рядом с Sea Breeze"}, "price": 960000, "area": 150, "sot": 16, "rooms": 4, "floor": 0, "floors": 0, "newBuild": null, "doc": "cixaris", "mortgage": null, "repair": "temirli", "agency": null, "complex": null, "video": 2, "photos": [120, 121, 122, 123, 124], "priceOld": null, "status": "active", "own": true, "demo": false, "approx": true, "lat": 40.578, "lon": 49.996, "created": "2026-12-23", "updated": "2026-12-23", "desc": {"az": "Sea Breeze yaxınlığında, yolun tam kənarında 16 sot torpaqda 150 m², 4 otaqlı təmirli bağ evi satılır. Taxta döşəmə və pilləkən, mətbəx mebeli, radiator, kondisioner. Həyətdə şam ağacları və köşk. Biznes və obyekt üçün də yararlıdır.", "ru": "Дачный дом 150 м², 4 комнаты, на участке 16 соток рядом с Sea Breeze, прямо у дороги. С ремонтом: деревянный пол и лестница, кухонная мебель, радиаторы, кондиционер. Во дворе сосны и беседка. Подходит и под бизнес."}, "poster": {"kind": "owner", "name": "Unvanim.az", "phone": OWN_PHONE}},
  {"id": 1103, "deal": "sale", "type": "torpaq", "district": "sabuncu", "metro": "", "place": {"az": "Pirşağı q.", "ru": "пос. Пиршаги"}, "price": 320000, "area": 0, "sot": 8, "rooms": 0, "floor": 0, "floors": 0, "newBuild": null, "doc": "cixaris", "mortgage": null, "repair": "", "agency": null, "complex": null, "video": 3, "photos": [140, 141, 142, 143], "priceOld": null, "status": "active", "own": true, "demo": false, "approx": true, "lat": 40.573, "lon": 49.9, "created": "2026-12-23", "updated": "2026-12-23", "desc": {"az": "Bilgəh-Pirşağı əsas yolunun tam kənarında 8 sot torpaq satılır. Ölçüsü 40 × 20 m, düzgün formalı. Biznes, obyekt və ya fərdi ev üçün əlverişlidir. Xəzər dənizi 2 km.", "ru": "Участок 8 соток прямо у основной дороги Бильгя–Пиршаги. Размер 40 × 20 м, правильная форма. Подходит под бизнес, объект или частный дом. До Каспия 2 км."}, "poster": {"kind": "owner", "name": "Unvanim.az", "phone": OWN_PHONE}},
  {"id": 1104, "deal": "sale", "type": "ev", "district": "bineqedi", "metro": "", "place": {"az": "Rəsulzadə q.", "ru": "пос. Расулзаде"}, "price": 1700000, "area": 1200, "sot": 4, "rooms": 10, "floor": 0, "floors": 0, "newBuild": null, "doc": "cixaris", "mortgage": null, "repair": "", "agency": null, "complex": null, "video": 4, "photos": [160, 161, 162, 163, 164, 165, 166, 167, 168], "priceOld": null, "status": "active", "own": true, "demo": false, "approx": true, "lat": 40.423, "lon": 49.822, "created": "2026-12-23", "updated": "2026-12-23", "desc": {"az": "Heydər Məscidinin yaxınlığında, 4 sot torpaqda 1200 m² villa satılır. 10 otaq, ağ karkas: divarlar suvanıb, qapı və pəncərələr yerindədir. Panoram pəncərələr, döşənmiş həyət, damda geniş terras və şəhər mənzərəsi. Lift üçün yer hazırdır. Heydər Məscidi 1 km, Heydər Əliyev Parkı 1 km.", "ru": "Вилла 1200 м² на участке 4 сотки рядом с мечетью Гейдара. 10 комнат, белый каркас: стены оштукатурены, окна и двери установлены. Панорамные окна, мощёный двор, большая терраса на крыше с видом на город. Подготовлено место под лифт. До мечети 1 км, до парка Гейдара Алиева 1 км."}, "poster": {"kind": "owner", "name": "Unvanim.az", "phone": OWN_PHONE}},
  {"id": 1105, "deal": "sale", "type": "torpaq", "district": "sabuncu", "metro": "", "place": {"az": "Bilgəh q.", "ru": "пос. Бильгя"}, "price": 2800000, "area": 0, "sot": 100, "rooms": 0, "floor": 0, "floors": 0, "newBuild": null, "doc": "cixaris", "mortgage": null, "repair": "", "agency": null, "complex": null, "video": 5, "photos": [180, 181, 182, 183], "priceOld": null, "status": "active", "own": true, "demo": false, "approx": true, "lat": 40.57, "lon": 50.04, "created": "2026-12-23", "updated": "2026-12-23", "desc": {"az": "Bilgəhdə, Whitestone Estate Bilgah villa layihəsinin yanında 1 ha (100 sot) torpaq satılır. Bütöv satılır, 2 ayrı çıxışı var. Ətrafı villalar və bağ evləridir, villa şəhərciyi üçün uyğundur. Xəzər dənizi təxminən 1,5 km.", "ru": "Участок 1 га (100 соток) в Бильгя, рядом с проектом вилл Whitestone Estate Bilgah. Продаётся целиком, два отдельных выезда. Вокруг виллы и дачи, подходит под коттеджный посёлок. До Каспия около 1,5 км."}, "poster": {"kind": "owner", "name": "Unvanim.az", "phone": OWN_PHONE}},
  {"id": 1106, "deal": "sale", "type": "torpaq", "district": "sabuncu", "metro": "", "place": {"az": "Pirşağı q., Sea Breeze yanı", "ru": "пос. Пиршаги, у Sea Breeze"}, "price": 630000, "area": 0, "sot": 21, "rooms": 0, "floor": 0, "floors": 0, "newBuild": null, "doc": "cixaris", "mortgage": null, "repair": "", "agency": null, "complex": null, "video": 6, "photos": [200, 201, 202, 203], "priceOld": null, "status": "active", "own": true, "demo": false, "approx": true, "lat": 40.576, "lon": 49.975, "created": "2026-12-23", "updated": "2026-12-23", "desc": {"az": "Sea Breeze yanında 21 sot torpaq satılır. Üzərində 2 mərtəbəli yarımçıq tikili var. 2 ayrı girişi var, bütöv və ya 12 + 9 sot satıla bilər. Luna Park 270 m, Xəzər dənizi 1,1 km.", "ru": "Участок 21 сотка рядом с Sea Breeze. На участке двухэтажная недостроенная постройка. Два отдельных въезда, можно купить целиком или частями 12 + 9 соток. До Luna Park 270 м, до Каспия 1,1 км."}, "poster": {"kind": "owner", "name": "Unvanim.az", "phone": OWN_PHONE}},
  {"id": 1108, "deal": "sale", "type": "menzil", "district": "abseron", "metro": "", "place": {"az": "Xırdalan, parkın yanı", "ru": "Хырдалан, у парка"}, "price": 216125, "area": 123.5, "sot": 0, "rooms": 3, "floor": 0, "floors": 0, "newBuild": null, "doc": "", "mortgage": null, "repair": "temirsiz", "agency": null, "complex": null, "video": 7, "photos": [220, 221, 222, 223, 224, 225, 226], "priceOld": null, "status": "active", "own": true, "demo": false, "approx": true, "lat": 40.455, "lon": 49.745, "created": "2026-12-23", "updated": "2026-12-23", "desc": {"az": "Xırdalan parkının yanında 123,5 m² təmirsiz mənzil satılır. Balkondan açıq şəhər mənzərəsi.", "ru": "Квартира 123,5 м² без ремонта рядом с Хырдаланским парком. С балкона открытый вид на город."}, "poster": {"kind": "owner", "name": "Unvanim.az", "phone": OWN_PHONE}},
];
// real:end
// Every catalogue entry here is invented.
for (const x of [...complexes, ...developers, ...agencies, ...maklers]) x.demo = true;
for (const m of maklers) for (const l of listings.filter((x) => m.has.includes(x.id))) Object.assign(l, { page: 'makler:' + m.id, poster: { kind: 'makler', name: m.name, phone: m.phone } });
for (const m of maklers) delete m.has;
export const data = { listings: [...own, ...listings], complexes, developers, agencies, maklers };
