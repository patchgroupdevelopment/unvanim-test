// Listing bot. Rule based, no AI. Pure: the same code runs in the browser and on the server.
import { bakuDay, isLand } from './core.js';

export const DEFAULTS = { perDay: 5, expireDays: 30, photos: 10, queueLow: 0.35, queueHigh: 3, rejectLow: 0.1, rejectHigh: 10, textSame: 0.85 };
export const BANNED = ['kazino', 'mərc', 'narkotik', 'porno', 'escort', 'intim', 'kredit kartı satılır', 'казино', 'ставки', 'наркот', 'порно', 'эскорт', 'интим'];

// Typical sale price per m² (land: per sot), used only to spot typing mistakes and bait prices.
const BASE = { sebail: 3200, nesimi: 2600, nerimanov: 2400, yasamal: 2200, xetai: 1900, nizami: 1800, bineqedi: 1500, sabuncu: 1300, suraxani: 1200, xezer: 1400, abseron: 900, sumqayit: 1100, qaradag: 900, pirallahi: 800 };
export function typicalUnit(l) {
  const base = BASE[l.district] ?? 1500;
  if (isLand(l)) return base * 7;
  return base * ({ ofis: 1.1, obyekt: 1.4, qaraj: 0.35, bag: 0.8 }[l.type] ?? 1);
}

export const PHONE_EXAMPLE = '+994 50 234 56 78';
export const normalisePhone = (s) => {
  let d = String(s ?? '').replace(/[^\d]/g, '');
  if (d.startsWith('994')) d = d.slice(3);
  else if (d.startsWith('0')) d = d.slice(1);
  return /^(10|50|51|55|60|70|77|99)[2-9]\d{6}$/.test(d) ? '+994' + d : null;
};

const words = (s) => new Set(String(s ?? '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2));
export function textSimilarity(a, b) {
  const x = words(a), y = words(b);
  if (x.size < 8 || y.size < 8) return 0;
  let same = 0;
  for (const w of x) if (y.has(w)) same++;
  return same / (x.size + y.size - same);
}
// Difference hashes are 16 hex characters; up to 5 different bits means the same picture.
export function hashDistance(a, b) {
  if (!a || !b || a.length !== b.length) return 64;
  let bits = 0;
  for (let i = 0; i < a.length; i++) { let x = parseInt(a[i], 16) ^ parseInt(b[i], 16); while (x) { bits += x & 1; x >>= 1; } }
  return bits;
}

export const MESSAGES = {
  manual: ['Hər elana yayımdan əvvəl əməkdaşımız baxır.', 'Каждое объявление перед публикацией смотрит наш сотрудник.'],
  askPhotos: ['Şəkillər aydın deyil və ya bu əmlaka aid deyil. Yeni şəkil əlavə edin.', 'Фото нечёткие или не относятся к этому объекту. Добавьте новые.'],
  askPrice: ['Qiymət səhv görünür, yoxlayın.', 'Цена похожа на ошибку, проверьте её.'],
  askAddress: ['Ünvanı və xəritədəki nöqtəni dəqiqləşdirin.', 'Уточните адрес и точку на карте.'],
  askText: ['Təsviri düzəldin: məlumat çatmır və ya uyğun gəlmir.', 'Исправьте описание: данных не хватает или они не совпадают.'],
  askAds: ['Təsvirdən reklamı, linkləri və əlavə nömrələri silin.', 'Уберите из описания рекламу, ссылки и лишние номера.'],
  askTwice: ['Bu əmlakın elanı saytda artıq var.', 'Объявление об этом объекте на сайте уже есть.'],
  type: ['Əmlakın növünü seçin.', 'Выберите тип недвижимости.'],
  deal: ['Satış və ya kirayə seçin.', 'Выберите продажу или аренду.'],
  district: ['Rayonu seçin.', 'Выберите район.'],
  address: ['Ünvanı yazın (ən azı 5 hərf).', 'Укажите адрес (минимум 5 символов).'],
  price: ['Qiyməti yazın.', 'Укажите цену.'],
  area: ['Sahəni yazın.', 'Укажите площадь.'],
  rooms: ['Otaq sayını yazın.', 'Укажите число комнат.'],
  floorHigh: ['Mərtəbə binanın mərtəbə sayından çox ola bilməz.', 'Этаж не может быть больше числа этажей в доме.'],
  floorWrong: ['Mərtəbə düzgün deyil. 1 ilə 100 arasında tam rəqəm yazın.', 'Неверный этаж. Укажите целое число от 1 до 100.'],
  floorsWrong: ['Binanın mərtəbə sayı düzgün deyil. 1 ilə 100 arasında tam rəqəm yazın.', 'Неверное число этажей. Укажите целое число от 1 до 100.'],
  roomsWrong: ['Otaq sayı düzgün deyil. 1 ilə 50 arasında tam rəqəm yazın.', 'Неверное число комнат. Укажите целое число от 1 до 50.'],
  areaWrong: ['Sahə düzgün deyil. Rəqəmi yoxlayın.', 'Неверная площадь. Проверьте число.'],
  sotWrong: ['Torpağın sahəsi düzgün deyil. Rəqəmi yoxlayın.', 'Неверная площадь участка. Проверьте число.'],
  photos: ['Ən azı 1 şəkil əlavə edin.', 'Добавьте хотя бы 1 фото.'],
  name: ['Adınızı yazın.', 'Укажите имя.'],
  phone: ['Telefon düzgün deyil. Nümunə: ' + PHONE_EXAMPLE + '.', 'Неверный номер. Пример: ' + PHONE_EXAMPLE + '.'],
  agree: ['Qaydalarla razılığı işarələyin.', 'Отметьте согласие с правилами.'],
  words: ['Mətndə qadağan olunmuş söz var.', 'В тексте есть запрещённое слово.'],
  priceWrong: ['Qiymət bu rayon üçün mümkün deyil. Rəqəmi yoxlayın.', 'Такая цена в этом районе невозможна. Проверьте число.'],
  priceOdd: ['Qiymət bu rayon üçün qeyri-adidir, admin yoxlayacaq.', 'Цена необычна для района, проверит администратор.'],
  duplicatePhoto: ['Bu şəkil başqa elanda artıq var, admin yoxlayacaq.', 'Это фото уже есть в другом объявлении, проверит администратор.'],
  duplicateOwn: ['Bu əmlakı artıq yerləşdirmisiniz. Köhnə elanı redaktə edin.', 'Вы уже разместили этот объект. Измените старое объявление.'],
  duplicateText: ['Mətn başqa elana çox oxşayır, admin yoxlayacaq.', 'Текст очень похож на другое объявление, проверит администратор.'],
  limit: ['Bu nömrədən bir gündə çox elan göndərilib. Sabah cəhd edin.', 'С этого номера слишком много объявлений за день. Попробуйте завтра.'],
  blocked: ['Bu nömrə bloklanıb. Bizimlə əlaqə saxlayın.', 'Этот номер заблокирован. Свяжитесь с нами.'],
};
export const message = (lang, code) => MESSAGES[code]?.[lang === 'ru' ? 1 : 0] ?? code;

export function missingFields(l) {
  const out = [];
  if (!l.type) out.push('type');
  if (!l.deal) out.push('deal');
  if (!l.district) out.push('district');
  if (String(l.address ?? '').trim().length < 5) out.push('address');
  if (!(+l.price > 0)) out.push('price');
  if (!(+(l.type === 'torpaq' ? l.sot : l.area) > 0)) out.push('area');
  if (['menzil', 'ev', 'bag'].includes(l.type) && !(+l.rooms > 0)) out.push('rooms');
  if (!l.photoCount && !l.photos?.length) out.push('photos');
  if (String(l.poster?.name ?? '').trim().length < 2) out.push('name');
  if (!normalisePhone(l.poster?.phone)) out.push('phone');
  return out;
}

// Numbers that cannot be true. Empty or 0 means "not answered" and is judged by missingFields.
export function wrongFields(l) {
  const out = [], v = (k) => +(l[k] || 0);
  const whole = (n, max) => n === 0 || (Number.isInteger(n) && n > 0 && n <= max);
  const size = (n, max) => n === 0 || (n > 0 && n <= max);
  if (!whole(v('rooms'), 50)) out.push('roomsWrong');
  if (!size(v('area'), 1e5)) out.push('areaWrong');
  if (!size(v('sot'), 1e5)) out.push('sotWrong');
  const floor = whole(v('floor'), 100), floors = whole(v('floors'), 100);
  if (!floor) out.push('floorWrong');
  if (!floors) out.push('floorsWrong');
  if (floor && floors && v('floors') && v('floor') > v('floors')) out.push('floorHigh');
  if (v('price') < 0 || v('price') > (l.deal === 'rent' || l.deal === 'daily' ? 1e6 : 1e9)) out.push('priceWrong');
  return out;
}
// Everything wrong with the form itself; an impossible number is named once, not also as missing.
export function formErrors(l) {
  const wrong = wrongFields(l), named = { price: 'priceWrong', area: l.type === 'torpaq' ? 'sotWrong' : 'areaWrong', rooms: 'roomsWrong' };
  return [...missingFields(l).filter((c) => !wrong.includes(named[c])), ...wrong];
}
// Which questions belong to which property type; answers left over from another type are dropped.
export const HAS_FLOOR = ['menzil', 'ofis', 'obyekt'], HAS_ROOMS = ['menzil', 'ev', 'bag', 'ofis'], HAS_SOT = ['torpaq', 'ev', 'bag'], HAS_BUILD = ['menzil', 'ofis', 'obyekt', 'ev', 'bag'];
export function ownFields(l) {
  const has = (list) => list.includes(l.type);
  return { ...l, area: l.type === 'torpaq' ? 0 : l.area, sot: has(HAS_SOT) ? l.sot : 0, rooms: has(HAS_ROOMS) ? l.rooms : 0, floor: has(HAS_FLOOR) ? l.floor : 0, floors: has(HAS_FLOOR) ? l.floors : 0,
    newBuild: has(HAS_BUILD) ? l.newBuild : null, mortgage: l.deal === 'sale' ? l.mortgage : null };
}
// yes / no / not answered. Only a real answer becomes true or false.
export const answer = (v) => (v === true || v === 'yes' ? true : v === false || v === 'no' ? false : null);
export const answerText = (v) => ({ true: 'yes', false: 'no' }[v] ?? '');

// Returns { outcome: 'publish' | 'return' | 'queue', reasons: [code] }.
export function check(l, { existing = [], blocked = [], cfg = DEFAULTS, now = new Date() } = {}) {
  const reject = formErrors(l), review = [];
  const phone = normalisePhone(l.poster?.phone);
  if (phone && blocked.includes(phone)) return { outcome: 'return', reasons: ['blocked'] };
  const text = `${l.address ?? ''} ${l.text ?? ''} ${l.poster?.name ?? ''}`.toLowerCase();
  // word start match, so "mərc" does not hit "kommersiya"
  if (BANNED.some((w) => new RegExp(`(^|[^\\p{L}])${w}`, 'u').test(text))) reject.push('words');

  const size = +(l.type === 'torpaq' ? l.sot : l.area);
  if (!reject.includes('priceWrong') && l.deal === 'sale' && +l.price > 0 && size > 0 && l.district) {
    const ratio = l.price / size / typicalUnit(l);
    if (ratio < cfg.rejectLow || ratio > cfg.rejectHigh) reject.push('priceWrong');
    else if (ratio < cfg.queueLow || ratio > cfg.queueHigh) review.push('priceOdd');
  }
  const others = existing.filter((o) => o.id !== l.id);
  const day = bakuDay(now);
  if (phone && others.filter((o) => o.poster?.phone === phone && o.created && bakuDay(o.created) === day).length >= cfg.perDay) reject.push('limit');
  for (const o of others) {
    const samePhoto = (l.hashes ?? []).some((h) => (o.hashes ?? []).some((g) => hashDistance(h, g) <= 5));
    const sameText = textSimilarity(l.text, o.text) >= cfg.textSame;
    if ((samePhoto || sameText) && phone && o.poster?.phone === phone && o.status !== 'sold') {
      if (o.district === l.district && +o.price === +l.price) { reject.push('duplicateOwn'); break; }
    }
    if (samePhoto && !review.includes('duplicatePhoto')) review.push('duplicatePhoto');
    if (sameText && !review.includes('duplicateText')) review.push('duplicateText');
  }
  if (reject.length) return { outcome: 'return', reasons: reject };
  if (review.length) return { outcome: 'queue', reasons: review };
  return { outcome: 'publish', reasons: [] };
}

export const expiresAt = (iso, cfg = DEFAULTS) => new Date(Date.parse(bakuDay(iso)) + cfg.expireDays * 864e5).toISOString().slice(0, 10);
export const isExpired = (l, now = new Date(), cfg = DEFAULTS) => !l.demo && expiresAt(l.updated || l.created, cfg) < bakuDay(now);
