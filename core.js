// Shared helpers. Pure: used by the browser and by the Worker (server rendering).
export const LANGS = ['az', 'ru'];
export const OWN_PHONE = '+994552611817';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const tr = (lang) => (az, ru) => (lang === 'ru' ? ru : az);
export const pick = (lang, o) => (o && typeof o === 'object' && !Array.isArray(o) ? o[lang] ?? o.az : o);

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

export const num = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const money = (lang, n, deal) => `${num(n)} ₼${deal === 'rent' ? (lang === 'ru' ? '/мес' : '/ay') : deal === 'daily' ? (lang === 'ru' ? '/сутки' : '/gün') : ''}`;
export const date = (iso) => { const [y, m, d] = iso.slice(0, 10).split('-'); return `${d}.${m}.${y}`; };
export const slugify = (s) => String(s).replace(/İ/g, 'i').toLowerCase()
  .replace(/[əƏ]/g, 'e').replace(/[ıİ]/g, 'i').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ğ/g, 'g').replace(/ş/g, 's').replace(/ç/g, 'c')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);

export const isLand = (l) => l.type === 'torpaq';
export const unitPrice = (l) => {
  if (l.deal !== 'sale') return null;
  const size = isLand(l) ? l.sot : l.area;
  return size > 0 ? l.price / size : null;
};
export const sizeText = (lang, l) => (isLand(l) ? `${l.sot} ${lang === 'ru' ? 'сот.' : 'sot'}` : `${l.area} m²`);
export const listingTitle = (lang, l) => {
  const T = tr(lang);
  const rooms = l.rooms && ['menzil', 'ev', 'bag', 'ofis'].includes(l.type) ? T(`${l.rooms} otaqlı `, `${l.rooms}-комн. `) : '';
  const kind = typeName(lang, l.type).toLowerCase();
  const name = `${rooms}${kind}, ${sizeText(lang, l)}, ${district(l.district)?.[lang] ?? ''}`;
  return name.charAt(0).toUpperCase() + name.slice(1);
};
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
