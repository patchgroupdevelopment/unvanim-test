// Shared helpers. Pure: used by the browser and by the Worker (server rendering).
export const LANGS = ['az', 'ru'];
export const OWN_PHONE = '+994552611817';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const tr = (lang) => (az, ru) => (lang === 'ru' ? ru : az);
export const pick = (lang, o) => (o && typeof o === 'object' && !Array.isArray(o) ? o[lang] || o.az || o.ru : o);

export const DISTRICTS = [
  ['bineqedi', 'Binəqədi', 'Бинагади', 49.82, 40.466], ['qaradag', 'Qaradağ', 'Гарадаг', 49.66, 40.29],
  ['xetai', 'Xətai', 'Хатаи', 49.9, 40.384], ['xezer', 'Xəzər', 'Хазар', 50.13, 40.43],
  ['nerimanov', 'Nərimanov', 'Нариманов', 49.87, 40.41], ['nesimi', 'Nəsimi', 'Насими', 49.835, 40.392],
  ['nizami', 'Nizami', 'Низами', 49.944, 40.4], ['pirallahi', 'Pirallahı', 'Пираллахи', 50.34, 40.473],
  ['sabuncu', 'Sabunçu', 'Сабунчу', 49.97, 40.443], ['sebail', 'Səbail', 'Сабаиль', 49.832, 40.362],
  ['suraxani', 'Suraxanı', 'Сураханы', 50.01, 40.417], ['yasamal', 'Yasamal', 'Ясамал', 49.81, 40.385],
  ['abseron', 'Abşeron', 'Абшерон', 49.73, 40.47], ['sumqayit', 'Sumqayıt', 'Сумгаит', 49.67, 40.589],
].map(([slug, az, ru, lon, lat]) => ({ slug, az, ru, lon, lat }));
export const district = (slug) => DISTRICTS.find((d) => d.slug === slug);

export const TYPES = {
  menzil: ['Mənzil', 'Квартира', 'Mənzillər', 'Квартиры'],
  ev: ['Ev / villa', 'Дом / вилла', 'Evlər və villalar', 'Дома и виллы'],
  bag: ['Bağ evi', 'Дача', 'Bağ evləri', 'Дачи'],
  torpaq: ['Torpaq', 'Участок', 'Torpaq sahələri', 'Земельные участки'],
  ofis: ['Ofis', 'Офис', 'Ofislər', 'Офисы'],
  obyekt: ['Obyekt', 'Объект', 'Obyektlər', 'Коммерческие объекты'],
  qaraj: ['Qaraj', 'Гараж', 'Qarajlar', 'Гаражи'],
};
export const typeName = (lang, k, plural) => TYPES[k]?.[(plural ? 2 : 0) + (lang === 'ru' ? 1 : 0)] ?? k;
export const DEALS = { sale: ['Satış', 'Продажа'], rent: ['Aylıq kirayə', 'Аренда помесячно'], daily: ['Günlük kirayə', 'Посуточно'] };
export const DOCS = { cixaris: ['Çıxarış', 'Выписка (чыхарыш)'], kupca: ['Kupça', 'Купчая'], muqavile: ['Müqavilə', 'Договор'], serencam: ['Sərəncam', 'Распоряжение'], belediyye: ['Bələdiyyə sənədi', 'Муниципальный документ'], yoxdur: ['Sənəd göstərilməyib', 'Документ не указан'] };
export const REPAIRS = { temirli: ['Təmirli', 'С ремонтом'], orta: ['Orta təmirli', 'Средний ремонт'], temirsiz: ['Təmirsiz', 'Без ремонта'] };
export const PURPOSES = { yasayis: ['Yaşayış tikintisi', 'Жилое строительство'], bag: ['Bağ', 'Садовый'], kommersiya: ['Kommersiya', 'Коммерческий'], kend: ['Kənd təsərrüfatı', 'Сельхоз'] };
export const UTIL = { gas: ['Qaz', 'Газ'], water: ['Su', 'Вода'], power: ['İşıq', 'Электричество'], sewer: ['Kanalizasiya', 'Канализация'], road: ['Yol', 'Дорога'] };
export const COMPLEX_STATUS = { plan: ['Layihə mərhələsi', 'Проект'], building: ['Tikilir', 'Строится'], done: ['Təhvil verilib', 'Сдан'] };
export const label = (lang, map, k) => map[k]?.[lang === 'ru' ? 1 : 0] ?? '';

// "10 – 20 ₼", or one side only: "20 ₼-dək" / "до 20 ₼", "10 ₼-dən" / "от 10 ₼".
export function priceRange(lang, lo, hi) {
  const T = tr(lang), a = +lo || 0, b = +hi || 0;
  return a && b ? `${num(a)} – ${num(b)} ₼` : b ? T(`${num(b)} ₼-dək`, `до ${num(b)} ₼`) : a ? T(`${num(a)} ₼-dən`, `от ${num(a)} ₼`) : '';
}
export const num = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// Decimal numbers in text are written with a comma; data and structured data keep the dot.
export const dec = (n) => String(n).replace('.', ',');
export const money = (lang, n, deal) => `${num(n)} ₼${deal === 'rent' ? (lang === 'ru' ? '/мес' : '/ay') : deal === 'daily' ? (lang === 'ru' ? '/сутки' : '/gün') : ''}`;
// The day in Baku (UTC+4 all year) of a moment, as YYYY-MM-DD. A value that is already a plain date stays as it is.
export const bakuDay = (at = Date.now()) => (/^\d{4}-\d\d-\d\d$/.test(at) ? at : new Date(+new Date(at) + 4 * 36e5).toISOString().slice(0, 10));
export const date = (iso) => { const [y, m, d] = bakuDay(iso).split('-'); return `${d}.${m}.${y}`; };
export const slugify = (s) => String(s).replace(/İ/g, 'i').toLowerCase()
  .replace(/[əƏ]/g, 'e').replace(/[ıİ]/g, 'i').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ğ/g, 'g').replace(/ş/g, 's').replace(/ç/g, 'c')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);

export const isLand = (l) => l.type === 'torpaq';
export const unitPrice = (l) => {
  if (l.deal !== 'sale') return null;
  const size = isLand(l) ? l.sot : l.area;
  return size > 0 ? l.price / size : null;
};
export const sizeText = (lang, l) => (isLand(l) ? `${dec(l.sot)} ${lang === 'ru' ? 'сот.' : 'sot'}` : `${dec(l.area)} m²`);
// The settlements the listing's own address names, inside its own district.
export const townsOf = (l) => {
  const text = `-${slugify(`${l.place?.az ?? ''} ${l.address ?? ''}`)}-`;
  return (SETTLEMENTS[l.district] ?? []).filter(([az]) => text.includes(`-${slugify(az)}-`));
};
// The most exact place we know: settlement, else metro with its district, else the district.
export const placeName = (lang, l) => {
  const town = townsOf(l).at(-1), area = district(l.district)?.[lang] ?? '';
  if (town) return town[lang === 'ru' ? 1 : 0];
  if (!l.metro) return area;
  const metro = metroName(lang, l.metro);
  return `${lang === 'ru' ? 'м.' : 'm.'} ${metro}${area && !metro.includes(area) ? `, ${area}` : ''}`;
};
// "Bilgəh q." and "пос. Бильгя" are shown as the plain name everywhere.
export const plainPlace = (s) => String(s ?? '').replace(/\s+q(əs)?\.(?=\s*(,|$))/g, '').replace(/(^|,\s*)пос\.\s*/g, '$1').replace(/\.$/, '');
const plainTitle = (lang, l) => {
  const T = tr(lang);
  const rooms = l.rooms && ['menzil', 'ev', 'bag', 'ofis'].includes(l.type) ? T(`${l.rooms} otaqlı `, `${l.rooms}-комн. `) : '';
  const kind = typeName(lang, l.type).toLowerCase();
  return [`${rooms}${kind}`, sizeText(lang, l), placeName(lang, l)].filter(Boolean).join(', ');
};
export const listingTitle = (lang, l) => { const name = plainTitle(lang, l); return name.charAt(0).toUpperCase() + name.slice(1); };
// The heading of the listing page says first what is offered: "Satılır: 3 otaqlı mənzil, 123,5 m², Xırdalan".
const OFFER = { sale: ['Satılır', 'Продаётся'], rent: ['Kirayə verilir', 'Сдаётся'], daily: ['Günlük kirayə', 'Посуточно'] };
export const dealTitle = (lang, l) => `${OFFER[l.deal][lang === 'ru' ? 1 : 0]}: ${plainTitle(lang, l)}`;
export const listingPath = (l) => `elan/${l.id}-${slugify(listingTitle('az', l))}`;

// Link builder. Static test link uses hash routes; the server version uses real paths.
export const makeHref = (mode, base = '') => (lang, path = '', query) => {
  const q = query ? new URLSearchParams(Object.entries(query).filter(([, v]) => v !== '' && v != null && v !== false)).toString() : '';
  const tail = `/${lang}/${path}${q ? '?' + q : ''}`;
  return mode === 'hash' ? '#' + tail : base + tail;
};

// Baku metro stations: Azerbaijani name -> Russian name. Listings store the Azerbaijani one.
export const METRO_RU = {
  '20 Yanvar': '20 Января', '28 May': '28 Мая', '8 Noyabr': '8 Ноября', 'Avtovağzal': 'Автовокзал', 'Azadlıq prospekti': 'Азадлыг проспекти', 'Bakmil': 'Бакмил',
  'Cəfər Cabbarlı': 'Джафар Джаббарлы', 'Dərnəgül': 'Дарнагюль', 'Əhmədli': 'Ахмедлы', 'Elmlər Akademiyası': 'Элмляр Академиясы', 'Gənclik': 'Гянджлик',
  'Həzi Aslanov': 'Ази Асланов', 'Xalqlar Dostluğu': 'Халглар Достлугу', 'Xocəsən': 'Ходжасан', 'İçərişəhər': 'Ичеришехер', 'İnşaatçılar': 'Иншаатчылар', 'Koroğlu': 'Короглу',
  'Qara Qarayev': 'Гара Гараев', 'Memar Əcəmi': 'Мемар Аджеми', 'Məhəmməd Hadi': 'Мухаммед Хади', 'Neftçilər': 'Нефтчиляр', 'Nəriman Nərimanov': 'Нариман Нариманов',
  'Nəsimi': 'Насими', 'Nizami': 'Низами', 'Sahil': 'Сахил', 'Şah İsmayıl Xətai': 'Шах Исмаил Хатаи', 'Ulduz': 'Улдуз',
};
export const metroName = (lang, m) => (lang === 'ru' && METRO_RU[m]) || m;

// Settlements by district. A listing belongs to one only when its own address names it and the district agrees.
export const SETTLEMENTS = {
  abseron: [['Xırdalan', 'Хырдалан', 'в Хырдалане'], ['Masazır', 'Масазыр'], ['Saray', 'Сарай'], ['Novxanı', 'Новханы'], ['Mehdiabad', 'Мехтиабад'], ['Digah', 'Дигях'], ['Məmmədli', 'Мамедли'], ['Fatmayı', 'Фатмаи'], ['Görədil', 'Горадиль'], ['Hökməli', 'Хокмели'], ['Ceyranbatan', 'Джейранбатан'], ['Qobu', 'Гобу'], ['Güzdək', 'Гюздек']],
  bineqedi: [['Biləcəri', 'Биладжары'], ['Rəsulzadə', 'Расулзаде'], ['Xocəsən', 'Ходжасан'], ['Sulutəpə', 'Сулутепе']],
  qaradag: [['Lökbatan', 'Локбатан'], ['Səngəçal', 'Сангачал'], ['Ələt', 'Алят'], ['Müşfiqabad', 'Мушфигабад'], ['Qızıldaş', 'Гызылдаш'], ['Puta', 'Пута']],
  xezer: [['Mərdəkan', 'Мардакян'], ['Buzovna', 'Бузовна'], ['Binə', 'Бина'], ['Şüvəlan', 'Шувелан'], ['Qala', 'Гала'], ['Zirə', 'Зиря'], ['Türkan', 'Тюркян'], ['Şağan', 'Шаган']],
  sabuncu: [['Bilgəh', 'Бильгя'], ['Pirşağı', 'Пиршаги'], ['Nardaran', 'Нардаран'], ['Maştağa', 'Маштага'], ['Kürdəxanı', 'Кюрдаханы'], ['Zabrat', 'Забрат'], ['Bakıxanov', 'Бакиханов'], ['Ramana', 'Рамана'], ['Balaxanı', 'Балаханы']],
  suraxani: [['Hövsan', 'Говсан'], ['Qaraçuxur', 'Гарачухур'], ['Əmircan', 'Амираджан'], ['Bülbülə', 'Бюльбюля'], ['Yeni Günəşli', 'Ени Гюнешли'], ['Zığ', 'Зых']],
  sebail: [['Badamdar', 'Бадамдар'], ['Bibiheybət', 'Биби-Эйбат']],
  nizami: [['Keşlə', 'Кешля']],
};

// Pages of one person. Search never sees them, and the visitor counter is never on them.
export const PRIVATE = ['kabinet', 'daxil-ol', 'idxal', 'admin', 'secilmisler', 'muqayise', 'devet'];
// Whose page a listing belongs to: 'makler:x', 'complex:x', 'agency:x' or null for a private person.
export const pageOf = (l) => l.page ?? (l.agency ? 'agency:' + l.agency : null);
// The posting form is open to all, but what is typed there is personal, so it is not counted either.
export const uncounted = (path) => [...PRIVATE, 'elan-ver'].includes(path.split('/')[0]);
// Cloudflare Web Analytics. These are public values of the snippet, one per address; any other address counts nothing.
const COUNTERS = { 'unvanim.az': '481d1f7ff6414db28d188a42fcaa9501', 'www.unvanim.az': '481d1f7ff6414db28d188a42fcaa9501', 'patchgroupdevelopment.github.io': 'ccbb8c91bd4246d29949ca016d1ff0dd' };
export const counterToken = (host) => (Object.hasOwn(COUNTERS, host) ? COUNTERS[host] : null);
