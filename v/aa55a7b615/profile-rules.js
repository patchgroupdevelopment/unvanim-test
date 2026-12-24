// What a page of a complex, realtor, agency or developer consists of. One list drives the form, the checks in the
// browser and the checks on the server, so the three can never disagree.
import { DISTRICTS, COMPLEX_STATUS } from './core.js';
import { BANNED, normalisePhone } from './rules.js';

export const PAGE_KINDS = ['complex', 'makler', 'agency', 'developer'];
export const OWNED = ['complex', 'makler', 'agency']; // kinds that can have their own panel
export const PAGE_PATH = { complex: 'kompleks', makler: 'makler', agency: 'agentlik', developer: 'insaatcilar' };
export const KIND_NAME = { complex: ['Yaşayış kompleksi', 'Жилой комплекс'], makler: ['Makler', 'Риелтор'], agency: ['Agentlik', 'Агентство'], developer: ['İnşaatçı', 'Застройщик'] };

export const AMENITY_KEYS = ['yard', 'playground', 'security', 'cctv', 'parking', 'lift', 'generator', 'pool', 'gym', 'lobby', 'concierge', 'kindergarten', 'shop', 'cafe', 'pharmacy', 'ramp', 'storage', 'charge'];
export const TECH_KEYS = ['structure', 'facade', 'heating', 'gas', 'water', 'lifts', 'finish', 'docs'];
export const GROUP_KEYS = ['out', 'in', 'yard', 'view'];
const PLAN_KEYS = ['sale', 'few', 'sold'];
const AREAS = DISTRICTS.map((d) => d.slug), STATUS = Object.keys(COMPLEX_STATUS);

// t: type. need: must be filled in. admin: only an administrator may change it.
const f = (k, t, az, ru, more = {}) => ({ k, t, az, ru, ...more });
const NAME = f('name', 'text', 'Ad', 'Название', { max: 80, min: 2, need: 1 });
const PHONE = (need) => f('phone', 'phone', 'Telefon', 'Телефон', { need, hint: ['Zəng düyməsi bu nömrəyə gedir.', 'На этот номер ведёт кнопка звонка.'] });
const WHATS = f('whatsapp', 'phone', 'WhatsApp nömrəsi', 'Номер WhatsApp', { hint: ['Boş qalsa, telefon nömrəsi işlədilir.', 'Если пусто, берётся номер телефона.'] });
const ADDRESS = f('address', 'pair', 'Ünvan', 'Адрес', { max: 160 });
const LOGO = f('logo', 'photo', 'Loqo', 'Логотип');
const VERIFIED = f('verified', 'flag', '«Yoxlanılıb» nişanı', 'Значок «Проверено»', { admin: 1, hint: ['Yalnız siz görürsünüz və dəyişirsiniz.', 'Видите и меняете только вы.'] });
const ABOUT = f('about', 'pair', 'Haqqında', 'О себе', { max: 1500, long: 1 });

const step = (key, az, ru, fields, hint) => ({ key, name: [az, ru], fields, hint });
export const PAGES = {
  complex: [
    step('main', 'Əsas', 'Главное', [
      f('name', 'text', 'Kompleksin adı', 'Название комплекса', { max: 80, min: 2, need: 1 }),
      f('tagline', 'pair', 'Bir cümlə ilə', 'Одной фразой', { max: 120, hint: ['Açılış şəklinin üstündə görünür.', 'Видна на первом фото.'] }),
      f('developer', 'developer', 'İnşaatçı', 'Застройщик', { need: 1, admin: 1 }),
      f('district', 'select', 'Rayon', 'Район', { need: 1, from: AREAS }), f('metro', 'metro', 'Metro', 'Метро', { max: 40 }),
      f('status', 'select', 'Status', 'Статус', { need: 1, from: STATUS }), f('handover', 'month', 'Təhvil ayı', 'Месяц сдачи', { need: 1 }),
      f('priceFrom', 'number', '1 m² qiyməti, ₼-dan', 'Цена за м², от ₼', { need: 1, min: 100, max: 100000 }), PHONE(0), WHATS]),
    step('place', 'Yer', 'Место', [f('point', 'map', 'Xəritədə yer', 'Место на карте', { need: 1 }), f('address', 'pair', 'Ünvan', 'Адрес', { max: 160 })], ['Binanın yerinə xəritədə bir dəfə toxunun.', 'Нажмите на карте туда, где стоит дом.']),
    step('photos', 'Şəkillər', 'Фото', [
      f('cover', 'photo', 'Açılış şəkli', 'Главное фото', { hint: ['Səhifənin ən böyük şəkli.', 'Самое большое фото страницы.'] }), LOGO,
      f('gallery', 'gallery', 'Qalereya', 'Галерея', { max: 30 }),
      f('film', 'video', 'Açılış üçün səssiz qısa video', 'Короткое видео без звука для первого экрана', { hint: ['MP4, 25 MB-dək. Şəklin yerində dönür.', 'MP4 до 25 МБ. Крутится на месте фото.'] }),
      f('videos', 'videos', 'Videolar', 'Видео', { max: 6 })]),
    step('numbers', 'Rəqəmlər', 'Цифры', [
      f('buildings', 'number', 'Bina sayı', 'Корпусов', { min: 1, max: 200, int: 1 }), f('floors', 'number', 'Mərtəbə', 'Этажей', { min: 1, max: 100, int: 1 }), f('flats', 'number', 'Mənzil sayı', 'Квартир', { min: 1, max: 20000, int: 1 }),
      f('land', 'number', 'Ərazi, hektar', 'Территория, га', { min: 0.01, max: 1000 }), f('ceiling', 'number', 'Tavan hündürlüyü, m', 'Высота потолков, м', { min: 2, max: 10 }), f('parking', 'number', 'Parkinq yeri', 'Мест на парковке', { min: 1, max: 20000, int: 1 })]),
    step('about', 'Haqqında', 'Описание', [f('about', 'pair', 'Kompleks haqqında', 'О комплексе', { max: 4000, long: 1 }),
      f('amenities', 'checks', 'Kompleksdə nə var', 'Что есть в комплексе', { from: AMENITY_KEYS }), ...TECH_KEYS.map((k) => f('tech.' + k, 'pair', '', '', { max: 160 }))]),
    step('plans', 'Planlar', 'Планировки', [f('plans', 'rows', 'Mənzil planları', 'Планировки', { max: 60, add: ['Plan əlavə et', 'Добавить планировку'], fields: [
      f('name', 'text', 'Adı (məsələn, 2A)', 'Название (например, 2A)', { max: 30 }), f('rooms', 'number', 'Otaq', 'Комнат', { need: 1, min: 1, max: 20, int: 1 }),
      f('area', 'number', 'Sahə, m²', 'Площадь, м²', { need: 1, min: 8, max: 2000 }), f('max', 'number', 'Sahə, m²-dək', 'Площадь до, м²', { min: 8, max: 2000 }),
      f('price', 'number', 'Qiymət, ₼', 'Цена, ₼', { min: 1000, max: 100000000 }), f('state', 'select', 'Vəziyyət', 'Состояние', { from: PLAN_KEYS }), f('photo', 'photo', 'Planın şəkli', 'Рисунок плана')] })]),
    step('master', 'Ərazi planı', 'План территории', [f('master.photo', 'photo', 'Ərazi planının şəkli', 'Рисунок плана территории'), f('master.pins', 'rows', 'Binalar', 'Корпуса', { max: 40, pins: 1, add: ['Bina əlavə et', 'Добавить корпус'], fields: [
      f('x', 'number', '', '', { min: 0, max: 100, need: 1, hidden: 1 }), f('y', 'number', '', '', { min: 0, max: 100, need: 1, hidden: 1 }), f('name', 'pair', 'Adı', 'Название', { max: 40, need: 1 }),
      f('floors', 'number', 'Mərtəbə', 'Этажей', { min: 1, max: 100, int: 1 }), f('flats', 'number', 'Mənzil', 'Квартир', { min: 1, max: 5000, int: 1 }), f('handover', 'month', 'Təhvil', 'Сдача'), f('status', 'select', 'Status', 'Статус', { from: STATUS })] })], ['Şəkli yükləyin, sonra binanı seçib şəkildə yerinə toxunun.', 'Загрузите рисунок, выберите корпус и нажмите на его место.']),
    step('build', 'Tikinti', 'Стройка', [f('progress', 'rows', 'Tikintinin gedişi', 'Ход строительства', { max: 60, add: ['Ay əlavə et', 'Добавить месяц'], fields: [
      f('date', 'month', 'Ay', 'Месяц', { need: 1 }), f('percent', 'number', 'Hazırlıq, %', 'Готовность, %', { need: 1, min: 0, max: 100, int: 1 }), f('note', 'pair', 'Nə edilib', 'Что сделано', { max: 300 }), f('photo', 'photo', 'Şəkil', 'Фото')] })]),
    step('pay', 'Ödəniş', 'Оплата', [f('pay.cash', 'pair', 'Nağd ödəniş', 'Наличные', { max: 200 }), f('pay.down', 'number', 'Daxili kredit: ilkin ödəniş, %', 'Рассрочка: первый взнос, %', { min: 0, max: 100, int: 1 }),
      f('pay.months', 'number', 'Daxili kredit: neçə ay', 'Рассрочка: месяцев', { min: 1, max: 360, int: 1 }), f('pay.inst', 'pair', 'Daxili kredit haqqında qeyd', 'Примечание к рассрочке', { max: 200 }), f('pay.mortgage', 'pair', 'İpoteka', 'Ипотека', { max: 200 })]),
    step('office', 'Satış ofisi', 'Офис продаж', [f('office.address', 'pair', 'Ofisin ünvanı', 'Адрес офиса', { max: 160 }), f('office.hours', 'pair', 'İş saatları', 'Часы работы', { max: 80 }),
      f('office.phones', 'phones', 'Ofisin telefonları', 'Телефоны офиса', { max: 4 }), f('brochure', 'file', 'Buklet (PDF)', 'Буклет (PDF)', { hint: ['15 MB-dək.', 'До 15 МБ.'] })]),
    step('texts', 'Sual və xəbər', 'Вопросы и новости', [f('faq', 'rows', 'Suallar və cavablar', 'Вопросы и ответы', { max: 30, add: ['Sual əlavə et', 'Добавить вопрос'], fields: [f('q', 'pair', 'Sual', 'Вопрос', { max: 160, need: 1 }), f('a', 'pair', 'Cavab', 'Ответ', { max: 900, need: 1, long: 1 })] }),
      f('news', 'rows', 'Yeniliklər və təkliflər', 'Новости и предложения', { max: 60, add: ['Yenilik əlavə et', 'Добавить новость'], fields: [f('date', 'day', 'Tarix', 'Дата', { need: 1 }), f('title', 'pair', 'Başlıq', 'Заголовок', { max: 120, need: 1 }), f('text', 'pair', 'Mətn', 'Текст', { max: 900, long: 1 }), f('photo', 'photo', 'Şəkil', 'Фото')] })]),
  ],
  makler: [step('main', 'Makler', 'Риелтор', [f('name', 'text', 'Ad, soyad', 'Имя, фамилия', { max: 60, min: 2, need: 1 }), f('photo', 'photo', 'Şəkil', 'Фото'), PHONE(1), WHATS, f('areas', 'checks', 'İşlədiyi rayonlar', 'Районы работы', { from: AREAS }), ABOUT, f('agency', 'agency', 'Agentlik (varsa)', 'Агентство (если есть)', { admin: 1 }), VERIFIED])],
  agency: [step('main', 'Agentlik', 'Агентство', [f('name', 'text', 'Agentliyin adı', 'Название агентства', { max: 60, min: 3, need: 1 }), LOGO, PHONE(1), WHATS, f('district', 'select', 'Rayon', 'Район', { from: AREAS }), ADDRESS,
    f('about', 'pair', 'Haqqında', 'Об агентстве', { max: 1500, long: 1 }), f('agents', 'names', 'Agentlərin adları', 'Имена агентов', { max: 60 }), VERIFIED])],
  developer: [step('main', 'İnşaatçı', 'Застройщик', [NAME, LOGO, PHONE(0), WHATS, ADDRESS, f('about', 'pair', 'Haqqında', 'О компании', { max: 1500, long: 1 })])],
};
export const fieldsOf = (kind) => PAGES[kind].flatMap((s) => s.fields);
export const at = (o, path) => path.split('.').reduce((x, k) => x?.[k], o);
export function put(o, path, v) {
  const keys = path.split('.'), last = keys.pop();
  let x = o;
  for (const k of keys) x = x[k] ??= {};
  if (v === undefined) delete x[last]; else x[last] = v;
}

// Older complexes have "rooms, from, to" instead of plans, and one list of photos instead of a gallery.
export function opened(kind, x) {
  const c = structuredClone(x ?? {});
  if (kind !== 'complex') return c;
  if (!c.plans?.length && c.layouts?.length) c.plans = c.layouts.map((p) => ({ rooms: p.rooms, area: p.min, max: p.max, state: 'sale' }));
  if (!c.gallery?.length && c.photos?.length) c.gallery = [{ group: 'out', photos: [...c.photos] }];
  c.cover ??= c.photos?.[0];
  return c;
}

const banned = new RegExp(`(^|[^\\p{L}])(${BANNED.join('|')})`, 'iu');
const PHOTO = /^\/media\/[\w-]+\.(jpg|webp|png)$/, FILM = /^\/media\/[\w-]+\.(mp4|webm)$/, PDF = /^(\/media\/[\w-]+|doc\/[\w-]+)\.pdf$/;
const blank = (v) => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.values(v).some((x) => !blank(x)));
const clean1 = (v, long) => String(v ?? '').replace(long ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, ' ').replace(long ? /[^\S\n]+/g : /\s+/g, ' ').trim();
const inBaku = (lon, lat) => lon > 44 && lon < 51.5 && lat > 38 && lat < 42;

// Only known fields with known shapes come out. errors: { 'plans.2.area': 'code' }. files: every picture, video and
// document used, for the server to check whose they are.
export function cleanProfile(kind, input) {
  const errors = {}, files = [], data = {};
  const fail = (path, code) => { errors[path] ??= code; };
  const file = (path, v, ok) => {
    if (typeof v === 'number' && Number.isInteger(v)) { files.push([path, v]); return v; }
    if (typeof v !== 'string' || !ok.test(v)) { fail(path, 'badFile'); return undefined; }
    files.push([path, v]); return v;
  };
  const text = (path, v, { max, min = 0, long }) => {
    const s = clean1(v, long);
    if (s.length > max) fail(path, 'long');
    if (s && s.length < min) fail(path, 'short');
    if (banned.test(s)) fail(path, 'words');
    return s;
  };
  const video = (path, v) => {
    const w = Math.round(+v?.w) || 1280, h = Math.round(+v?.h) || 720, size = { w: Math.min(Math.max(w, 1), 8000), h: Math.min(Math.max(h, 1), 8000) };
    if (Number.isInteger(v?.n)) { files.push([path, 'n' + v.n]); return { n: v.n, ...size }; }
    const src = file(path, v?.src, FILM), poster = v?.poster ? file(path, v.poster, PHOTO) : null;
    return src ? { src, ...(poster ? { poster } : {}), ...size } : undefined;
  };
  const photos = (path, list, max) => {
    const all = Array.isArray(list) ? [...new Set(list)] : [];
    if (all.length > max) fail(path, 'many');
    return all.slice(0, max).map((p) => file(path, p, PHOTO)).filter((p) => p !== undefined);
  };
  const one = (fl, path, v) => {
    switch (fl.t) {
      case 'text': case 'metro': return text(path, v, fl);
      case 'pair': { const az = text(path, typeof v === 'string' ? v : v?.az, fl), ru = text(path + '.ru', typeof v === 'string' ? '' : v?.ru, fl); return az || ru ? { az, ru } : undefined; }
      case 'number': {
        if (v == null || v === '') return undefined;
        const n = typeof v === 'number' ? v : +String(v).replace(/[\s\u00a0₼]/g, '').replace(',', '.');
        if (!Number.isFinite(n) || (fl.int && !Number.isInteger(n))) return void fail(path, 'number');
        if (n < fl.min || n > fl.max) return void fail(path, 'range');
        return n;
      }
      case 'month': case 'day': {
        if (!v) return undefined;
        const m = /^(\d{4})-(\d\d)(?:-(\d\d))?$/.exec(String(v)), y = +m?.[1], d = fl.t === 'day' ? +m?.[3] : 1;
        if (!m || y < 1990 || y > 2060 || +m[2] < 1 || +m[2] > 12 || !(d >= 1) || new Date(Date.UTC(y, m[2] - 1, d)).getUTCDate() !== d) return void fail(path, 'date');
        return String(v).slice(0, fl.t === 'day' ? 10 : 7);
      }
      case 'phone': { if (!clean1(v)) return undefined; if (/^\+994000000\d{3}$/.test(v)) return v; /* the made-up numbers of the samples */ const p = normalisePhone(v); return p ?? void fail(path, 'phone'); }
      case 'phones': return (Array.isArray(v) ? v : []).filter((p) => clean1(p)).slice(0, fl.max).map((p, i) => normalisePhone(p) ?? void fail(`${path}.${i}`, 'phone')).filter(Boolean);
      case 'names': return (Array.isArray(v) ? v : []).map((n) => text(path, n, { max: 60 })).filter(Boolean).slice(0, fl.max);
      case 'select': if (!v) return undefined; return fl.from.includes(v) ? v : void fail(path, 'choose');
      case 'developer': case 'agency': if (!v) return undefined; return /^[a-z0-9-]{1,80}$/.test(v) ? v : void fail(path, 'choose');
      case 'checks': return fl.from.filter((k) => Array.isArray(v) && v.includes(k));
      case 'flag': return v === true;
      case 'photo': return v == null || v === '' ? undefined : file(path, v, PHOTO);
      case 'file': return !v ? undefined : file(path, v, PDF);
      case 'video': if (!v) return undefined; if (Number.isInteger(v)) { files.push([path, 'n' + v]); return v; } return typeof v === 'string' ? file(path, v, FILM) : undefined;
      case 'videos': { const all = Array.isArray(v) ? v : []; if (all.length > fl.max) fail(path, 'many'); return all.slice(0, fl.max).map((x, i) => video(`${path}.${i}`, x)).filter(Boolean); }
      case 'gallery': return GROUP_KEYS.map((group) => ({ group, photos: photos(`${path}.${group}`, (Array.isArray(v) ? v : []).filter((g) => g?.group === group).flatMap((g) => (Array.isArray(g.photos) ? g.photos : [])), fl.max) })).filter((g) => g.photos.length);
      case 'map': return undefined;
      case 'rows': {
        const all = Array.isArray(v) ? v : [];
        if (all.length > fl.max) fail(path, 'many');
        // A row nobody has typed in is dropped, not refused.
        return all.slice(0, fl.max).map((r, i) => [r, i]).filter(([r]) => r && typeof r === 'object' && fl.fields.some((x) => !x.hidden && x.k !== 'state' && !blank(r[x.k]))).map(([r, i]) => {
          const out = {};
          for (const x of fl.fields) { const got = one(x, `${path}.${i}.${x.k}`, r[x.k]); if (blank(got)) { if (x.need) fail(`${path}.${i}.${x.k}`, x.hidden ? 'pin' : 'need'); } else out[x.k] = got; }
          return out;
        });
      }
      default: return undefined;
    }
  };
  const from = input && typeof input === 'object' ? input : {};
  for (const fl of fieldsOf(kind)) {
    if (fl.t === 'map') {
      const lat = +from.lat, lon = +from.lon;
      if (from.lat != null && from.lon != null && inBaku(lon, lat)) Object.assign(data, { lat, lon }); else fail(fl.k, 'point');
      continue;
    }
    const v = one(fl, fl.k, at(from, fl.k));
    if (blank(v) || v === false) { if (fl.need) fail(fl.k, 'need'); } else put(data, fl.k, v);
  }
  for (const [i, p] of (data.plans ?? []).entries()) if (p.max && p.max < p.area) fail(`plans.${i}.max`, 'range');
  if (kind === 'complex') { // cards show the first of these
    const all = [...new Set([data.cover, ...(data.gallery ?? []).flatMap((g) => g.photos)])].filter((p) => p != null);
    data.photos = all; if (data.master && !data.master.photo) delete data.master;
  }
  return { data, errors, files };
}

// How much of the page is filled in, in whole percent. A group such as the technical details counts once.
export function filled(kind, x) {
  const groups = {};
  for (const fl of fieldsOf(kind)) { if (fl.admin) continue; const g = fl.k.startsWith('tech.') ? 'tech' : fl.k.split('.')[0]; groups[g] ||= fl.t === 'map' ? x.lat != null : !blank(at(x, fl.k)); }
  const all = Object.values(groups);
  return Math.round((all.filter(Boolean).length / all.length) * 100);
}
export const FIELD_ERRORS = {
  need: ['Bu sahəni doldurun', 'Заполните это поле'], short: ['Çox qısadır', 'Слишком коротко'], long: ['Mətn çox uzundur, qısaldın', 'Слишком длинно, сократите'], words: ['Mətndə qadağan olunmuş söz var', 'В тексте есть запрещённое слово'],
  number: ['Yalnız rəqəm yazın', 'Впишите только цифры'], range: ['Bu rəqəm düzgün görünmür', 'Число выглядит неверным'], date: ['Tarixi seçin', 'Выберите дату'], phone: ['Nömrə düzgün deyil. Nümunə: 050 234 56 78', 'Неверный номер. Пример: 050 234 56 78'],
  choose: ['Siyahıdan seçin', 'Выберите из списка'], point: ['Xəritədə yerinə toxunun', 'Нажмите на место на карте'], pin: ['Bu binanın yerinə şəkildə toxunun', 'Нажмите на место этого корпуса на рисунке'], badFile: ['Bu fayl qəbul olunmadı, yenidən yükləyin', 'Файл не принят, загрузите заново'],
  many: ['Çoxdur, bir hissəsini silin', 'Слишком много, удалите часть'],
};
