// Four-step posting flow and the device-local "my listings" page.
import { esc, tr, num, label, money, typeName, district, DISTRICTS, TYPES, DOCS, REPAIRS, PURPOSES, UTIL, listingTitle, listingPath, slugify } from './core.js';
import { check, message, normalisePhone, isExpired } from './rules.js';
import { photo } from './views.js';

const STEP_FIELDS = [['deal', 'type', 'district', 'address'], ['price', 'area', 'rooms', 'priceWrong'], ['photos', 'duplicatePhoto', 'words'], ['name', 'phone', 'limit', 'blocked']];
export const blank = () => ({ step: 0, deal: 'sale', type: '', district: '', address: '', lat: null, lon: null, land: { boundary: [] }, doc: '', price: '', area: '', sot: '', rooms: '', floor: '', floors: '', newBuild: false, repair: '', mortgage: false, complex: '', photos: [], hashes: [], text: '', kind: 'owner', agency: '', name: '', phone: '', agree: false, weekly: false });

export function toListing(f, ctx) {
  const agency = f.kind === 'agency' ? ctx.data.agencies.find((a) => a.id === f.agency) : null;
  return {
    id: f.id ?? null, deal: f.deal, type: f.type, district: f.district, address: f.address.trim(), lat: f.lat, lon: f.lon, price: +f.price || 0, area: +f.area || 0, sot: +f.sot || 0,
    rooms: +f.rooms || 0, floor: +f.floor || 0, floors: +f.floors || 0, newBuild: !!f.newBuild, doc: f.doc, mortgage: !!f.mortgage, repair: f.repair, complex: f.complex || null,
    land: f.type === 'torpaq' ? f.land : null, photos: f.photos, hashes: f.hashes, text: f.text.trim(), desc: f.text.trim(), agency: agency?.id ?? null,
    poster: { kind: f.kind, name: f.name.trim(), phone: normalisePhone(f.phone) ?? f.phone }, weekly: !!f.weekly,
  };
}

const opt = (v, t, cur) => `<option value="${esc(v)}"${String(cur) === String(v) ? ' selected' : ''}>${esc(t)}</option>`;

export function postPage(ctx) {
  const T = tr(ctx.lang), f = ctx.draft, land = f.type === 'torpaq';
  const names = [T('Növ və ünvan', 'Тип и адрес'), T('Qiymət və sahə', 'Цена и площадь'), T('Şəkillər', 'Фото'), T('Telefon və göndər', 'Телефон и отправка')];
  const title = T('Pulsuz elan ver', 'Подать бесплатное объявление');
  const field = (name, text, attrs = '') => `<label><span>${text}</span><input name="${name}" value="${esc(f[name])}" ${attrs}></label>`;
  const sel = (name, text, inner) => `<label><span>${text}</span><select name="${name}">${inner}</select></label>`;
  const check_ = (name, text, on) => `<label class="check"><input type="checkbox" name="${name}"${on ? ' checked' : ''}> ${text}</label>`;
  const numeric = 'type="number" min="0" inputmode="decimal"';
  const body = [
    () => `${sel('deal', T('Əməliyyat', 'Сделка'), opt('sale', T('Satıram', 'Продаю'), f.deal) + opt('rent', T('Aylıq kirayə verirəm', 'Сдаю помесячно'), f.deal) + opt('daily', T('Günlük kirayə verirəm', 'Сдаю посуточно'), f.deal))}
${sel('type', T('Növ', 'Тип'), opt('', T('Seçin', 'Выберите'), f.type) + Object.keys(TYPES).map((k) => opt(k, typeName(ctx.lang, k), f.type)).join(''))}
${sel('district', T('Rayon', 'Район'), opt('', T('Seçin', 'Выберите'), f.district) + DISTRICTS.map((d) => opt(d.slug, d[ctx.lang], f.district)).join(''))}
${field('address', T('Ünvan (küçə, qəsəbə, yaxın yer)', 'Адрес (улица, посёлок, ориентир)'), 'maxlength="120" autocomplete="off"')}
<div class="wide"><p>${land ? T('Xəritədə sahənin künclərinə toxunaraq sərhədi çəkin.', 'Отметьте на карте углы участка, чтобы нарисовать границу.') : T('İstəsəniz xəritədə yeri qeyd edin.', 'При желании отметьте место на карте.')}</p>
<div class="map" data-map='[]' data-draw="${land ? 'boundary' : 'point'}" data-boundary='${JSON.stringify(f.land.boundary)}' data-point='${JSON.stringify(f.lat ? [f.lon, f.lat] : null)}' data-center="${f.district ? `${district(f.district).lon},${district(f.district).lat}` : ''}"></div>
${f.lat || f.land.boundary.length ? `<button type="button" class="link" data-post="clear-map">${T('Xəritə qeydini sil', 'Удалить отметку')}</button>` : ''}</div>`,
    () => `${field('price', f.deal === 'sale' ? T('Qiymət, ₼', 'Цена, ₼') : f.deal === 'rent' ? T('Aylıq qiymət, ₼', 'Цена за месяц, ₼') : T('Günlük qiymət, ₼', 'Цена за сутки, ₼'), numeric)}
${land ? field('sot', T('Sahə, sot', 'Площадь, сот.'), numeric) : field('area', T('Sahə, m²', 'Площадь, м²'), numeric)}
${['ev', 'bag'].includes(f.type) ? field('sot', T('Torpaq, sot', 'Участок, сот.'), numeric) : ''}
${['menzil', 'ev', 'bag', 'ofis'].includes(f.type) ? field('rooms', T('Otaq sayı', 'Комнат'), numeric) : ''}
${['menzil', 'ofis', 'obyekt'].includes(f.type) ? field('floor', T('Mərtəbə', 'Этаж'), numeric) + field('floors', T('Binanın mərtəbəsi', 'Этажей в доме'), numeric) : ''}
${sel('doc', T('Sənəd', 'Документ'), opt('', T('Seçin', 'Выберите'), f.doc) + Object.keys(DOCS).map((k) => opt(k, label(ctx.lang, DOCS, k), f.doc)).join(''))}
${land ? sel('purpose', T('Təyinat', 'Назначение'), opt('', T('Seçin', 'Выберите'), f.land.purpose ?? '') + Object.keys(PURPOSES).map((k) => opt(k, label(ctx.lang, PURPOSES, k), f.land.purpose)).join(''))
    : sel('repair', T('Təmir', 'Ремонт'), opt('', T('Seçin', 'Выберите'), f.repair) + Object.keys(REPAIRS).map((k) => opt(k, label(ctx.lang, REPAIRS, k), f.repair)).join(''))}
<div class="wide checks">${land ? Object.keys(UTIL).map((k) => check_('util_' + k, label(ctx.lang, UTIL, k), f.land[k])).join('') : check_('newBuild', T('Yeni tikili', 'Новостройка'), f.newBuild)}${f.deal === 'sale' ? check_('mortgage', T('İpoteka mümkündür', 'Возможна ипотека'), f.mortgage) : ''}</div>
${f.type === 'menzil' ? sel('complex', T('Yaşayış kompleksi (istəyə görə)', 'Жилой комплекс (необязательно)'), opt('', '—', f.complex) + ctx.data.complexes.map((c) => opt(c.id, c.name, f.complex)).join('')) : ''}`,
    () => `<div class="wide"><label class="upload"><span>${T('Şəkil seçin (ən çoxu 10)', 'Выберите фото (до 10)')}</span><input type="file" name="files" accept="image/*" multiple></label>
<ul class="uploads">${f.photos.map((p, i) => `<li>${typeof p === 'number' ? photo(ctx, p, `${T('Şəkil', 'Фото')} ${i + 1}`) : `<img src="${esc(p)}" alt="${T('Şəkil', 'Фото')} ${i + 1}">`}${i === 0 ? `<b>${T('Üz qabığı', 'Обложка')}</b>` : `<button type="button" data-post="cover" data-i="${i}">${T('Üz qabığı et', 'Сделать обложкой')}</button>`}<span><button type="button" data-post="left" data-i="${i}" aria-label="${T('Əvvələ', 'Левее')}">←</button><button type="button" data-post="right" data-i="${i}" aria-label="${T('Sona', 'Правее')}">→</button><button type="button" data-post="remove" data-i="${i}" aria-label="${T('Sil', 'Удалить')}">✕</button></span></li>`).join('')}</ul>
<p class="meta">${ctx.api ? '' : T('Sınaq linkində şəkillər yalnız bu cihazda qalır. Video yükləmə hələ yoxdur.', 'На тестовой ссылке фото остаются только на этом устройстве. Загрузки видео пока нет.')}</p></div>
<label class="wide"><span>${T('Təsvir', 'Описание')}</span><textarea name="text" rows="5" maxlength="2000">${esc(f.text)}</textarea></label>`,
    () => `${sel('kind', T('Siz kimsiniz', 'Кто вы'), opt('owner', T('Sahibi', 'Собственник'), f.kind) + opt('agency', T('Agentlik', 'Агентство'), f.kind))}
${f.kind === 'agency' ? sel('agency', T('Agentlik', 'Агентство'), opt('', T('Siyahıda yoxdur', 'Нет в списке'), f.agency) + ctx.data.agencies.map((a) => opt(a.id, a.name, f.agency)).join('')) : ''}
${field('name', T('Ad', 'Имя'), 'maxlength="60" autocomplete="name"')}
${field('phone', T('Telefon (WhatsApp)', 'Телефон (WhatsApp)'), 'type="tel" placeholder="+994 50 123 45 67" autocomplete="tel"')}
<div class="wide checks">${check_('agree', `${T('Qaydalarla razıyam, nömrəm elanda görünsün.', 'Согласен с правилами, номер будет виден в объявлении.')} <a href="${ctx.href(ctx.lang, 'qaydalar')}">${T('Qaydalar', 'Правила')}</a>`, f.agree)}${check_('weekly', T('Elanım @unvanim.az səhifəsində pulsuz paylaşıla bilər (istəyə görə).', 'Моё объявление можно бесплатно опубликовать в @unvanim.az (по желанию).'), f.weekly)}</div>`,
  ][f.step]();
  const r = ctx.result;
  const result = r ? `<section class="result ${r.outcome}" role="status"><h2>${r.outcome === 'publish' ? T('Elan yayımlandı', 'Объявление опубликовано') : r.outcome === 'queue' ? T('Elan yoxlamaya göndərildi', 'Объявление отправлено на проверку') : T('Düzəliş lazımdır', 'Нужно исправить')}</h2>
${r.reasons.length ? `<ul>${r.reasons.map((c) => `<li>${esc(message(ctx.lang, c))} ${r.outcome === 'return' && c !== 'blocked' && c !== 'limit' ? `<button type="button" class="link" data-post="goto" data-i="${Math.max(0, STEP_FIELDS.findIndex((s) => s.includes(c)))}">${T('Düzəlt', 'Исправить')}</button>` : ''}</li>`).join('')}</ul>` : ''}
${r.outcome !== 'return' ? `<p>${ctx.api ? '' : T('Sınaq versiyası: elan yalnız bu cihazda görünür.', 'Тестовая версия: объявление видно только на этом устройстве.')}</p><p>${r.outcome === 'publish' ? `<a class="btn primary" href="${ctx.href(ctx.lang, r.path)}">${T('Elana bax', 'Открыть объявление')}</a> ` : ''}<a class="btn" href="${ctx.href(ctx.lang, 'kabinet')}">${T('Mənim elanlarım', 'Мои объявления')}</a></p>` : ''}</section>` : '';
  const account = ctx.api && !ctx.me ? ` ${T('Göndərmək üçün pulsuz hesab lazımdır.', 'Для отправки нужен бесплатный аккаунт.')} <a href="${ctx.href(ctx.lang, 'daxil-ol', { next: 'elan-ver' })}">${T('Daxil ol', 'Войти')}</a>` : '';
  const html = `<header class="page-head"><h1>${title}</h1><p class="lead">${T('Qaralama bu cihazda avtomatik saxlanılır.', 'Черновик автоматически сохраняется на этом устройстве.')}${account}</p></header>
<ol class="progress">${names.map((n, i) => `<li${i === f.step ? ' aria-current="step"' : ''}><button type="button" data-post="goto" data-i="${i}">${i + 1}. ${n}</button></li>`).join('')}</ol>
${result}
${r && r.outcome !== 'return' ? '' : `<form class="post-form" data-form="post" novalidate><div class="post-grid">${body}</div>
<p class="form-error" role="alert">${esc(ctx.formError ?? '')}</p>
<div class="post-nav">${f.step ? `<button type="button" class="btn" data-post="back">← ${T('Geri', 'Назад')}</button>` : '<span></span>'}<button class="btn primary">${f.step === 3 ? T('Göndər', 'Отправить') : `${T('Davam et', 'Далее')} →`}</button></div></form>`}`;
  return { title: `${title} — Unvanim.az`, desc: title, html };
}

// Runs the same bot as the server and keeps the result on this device.
export function submitLocal(ctx) {
  const listing = toListing(ctx.draft, ctx);
  const existing = ctx.data.listings;
  const res = check(listing, { existing });
  if (res.outcome === 'return') return res;
  const today = new Date().toISOString().slice(0, 10);
  const old = ctx.mine.find((m) => m.id === listing.id);
  const item = { ...listing, id: listing.id ?? Math.max(9000, ...ctx.mine.map((m) => m.id)) + 1, created: old?.created ?? today, updated: today, local: true, checked: res.outcome === 'publish', demo: false, status: res.outcome === 'publish' ? 'active' : 'review', reasons: res.reasons, priceOld: old && listing.price < old.price ? old.price : old?.priceOld ?? null, draft: { ...ctx.draft, step: 0 } };
  item.history = [...(old?.history ?? []), ...(old?.price === item.price ? [] : [{ at: today, price: item.price }])];
  return { ...res, item, path: listingPath(item) };
}

export function cabinetPage(ctx) {
  const T = tr(ctx.lang);
  const status = (m) => (m.status === 'review' ? T('Yoxlanılır', 'На проверке') : m.status === 'sold' ? T('Satıldı', 'Продано') : m.status === 'rented' ? T('Kirayə verildi', 'Сдано') : m.status === 'closed' ? T('Bağlanıb', 'Закрыто') : isExpired(m) ? T('Müddəti bitib', 'Истекло') : T('Yayımda', 'Опубликовано'));
  const title = T('Mənim elanlarım', 'Мои объявления');
  const html = `<header class="page-head"><h1>${title}</h1><p class="lead">${T('Bu cihazdan verilən elanlar.', 'Объявления, поданные с этого устройства.')}</p></header>
${ctx.mine.length ? `<ul class="mine">${ctx.mine.map((m) => `<li><div><strong>${m.status === 'active' ? `<a href="${ctx.href(ctx.lang, listingPath(m))}">${esc(listingTitle(ctx.lang, m))}</a>` : esc(listingTitle(ctx.lang, m))}</strong><span class="meta">№${m.id} · ${money(ctx.lang, m.price, m.deal)}</span><span class="tag">${status(m)}</span>${m.reasons?.length && m.status === 'review' ? `<p class="meta">${m.reasons.map((c) => esc(message(ctx.lang, c))).join(' ')}</p>` : ''}</div>
<div class="mine-actions"><button type="button" class="btn" data-post="edit" data-id="${m.id}">${T('Redaktə et', 'Изменить')}</button>${m.status === 'active' ? `<button type="button" class="btn" data-post="done" data-id="${m.id}">${m.deal === 'sale' ? T('Satıldı', 'Продано') : T('Kirayə verildi', 'Сдано')}</button>` : ''}${m.status !== 'closed' ? `<button type="button" class="btn" data-post="close" data-id="${m.id}">${T('Bağla', 'Закрыть')}</button>` : ''}</div></li>`).join('')}</ul>`
    : `<div class="empty"><p>${T('Hələ elanınız yoxdur.', 'У вас пока нет объявлений.')}</p><a class="btn primary" href="${ctx.href(ctx.lang, 'elan-ver')}">+ ${T('Pulsuz elan ver', 'Подать бесплатно')}</a></div>`}`;
  return { title: `${title} — Unvanim.az`, desc: '', html, private: true };
}

// Shrinks a picture and returns it with a difference hash used to find repeats.
export async function preparePhoto(file, max = 800) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const h = document.createElement('canvas');
  h.width = 9; h.height = 8;
  const g = h.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, 9, 8);
  const px = g.getImageData(0, 0, 9, 8).data;
  const lum = (x, y) => { const i = (y * 9 + x) * 4; return px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114; };
  let hash = '';
  for (let y = 0; y < 8; y++) { let byte = 0; for (let x = 0; x < 8; x++) byte = (byte << 1) | (lum(x, y) > lum(x + 1, y) ? 1 : 0); hash += byte.toString(16).padStart(2, '0'); }
  return { url: c.toDataURL('image/jpeg', 0.75), hash };
}
