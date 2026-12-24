// Four-step posting flow and the device-local "my listings" page.
import { bakuDay, esc, tr, num, label, money, typeName, district, DISTRICTS, TYPES, DOCS, REPAIRS, PURPOSES, UTIL, listingTitle, listingPath, slugify } from './core.js';
import { DEFAULTS, check, message, formErrors, normalisePhone, isExpired, ownFields, answer, answerText, PHONE_EXAMPLE, HAS_FLOOR, HAS_ROOMS, HAS_BUILD } from './rules.js';
import { photo, icon, TYPE_ICON, emptyBox, head } from './views.js';

const STEP_FIELDS = [['deal', 'type', 'district', 'address'], ['price', 'area', 'rooms', 'priceWrong', 'areaWrong', 'sotWrong', 'roomsWrong', 'floorWrong', 'floorsWrong', 'floorHigh'], ['photos', 'duplicatePhoto', 'words'], ['name', 'phone', 'limit', 'blocked']];
// What still has to be fixed on one step. Name and phone are judged by the bot after sending.
export const stepErrors = (f, ctx, step) => (step === 3 ? (f.agree || f.editing ? [] : ['agree']) : formErrors(toListing(f, ctx)).filter((c) => STEP_FIELDS[step].includes(c)));
export const stepOf = (code) => Math.max(0, STEP_FIELDS.findIndex((s) => s.includes(code)));

// Pages a listing can be posted from: an administrator may pick any, everybody else only their own.
const FROM = [['complex', 'complexes'], ['makler', 'maklers'], ['agency', 'agencies']];
const GROUP = { complex: ['Yaşayış kompleksləri', 'Жилые комплексы'], makler: ['Maklerlər', 'Риелторы'], agency: ['Agentliklər', 'Агентства'] };
export function pagesFor(ctx) {
  if (!ctx?.api || !ctx.me) return [];
  if (!ctx.me.admin) return ctx.me.pages ?? [];
  return FROM.flatMap(([kind, list]) => (ctx.data[list] ?? []).map((x) => ({ key: `${kind}:${x.id}`, kind, id: x.id, name: x.name, phone: x.phone ?? x.office?.phones?.[0] ?? '' })));
}
// The page this draft belongs to, or null for a private listing. A page the person lost access to does not count.
export function pageOfDraft(f, ctx) {
  const list = pagesFor(ctx);
  return list.find((p) => p.key === f.page) ?? (f.page === 'me' || !list.length || ctx.me.admin ? null : list[0] ?? null);
}
// Another owner brings another phone number, unless the person typed a number of their own.
export function choosePage(f, ctx, key) {
  const old = pageOfDraft(f, ctx);
  if (!f.phone || f.phone === old?.phone) f.phone = '';
  f.page = key;
  f.phone ||= pageOfDraft(f, ctx)?.phone ?? '';
}

export function toListing(f, ctx) {
  const from = pageOfDraft(f, ctx), agency = !ctx?.api && f.kind === 'agency' ? ctx.data.agencies.find((a) => a.id === f.agency) : null;
  return ownFields({
    id: f.id ?? null, deal: f.deal, type: f.type, district: f.district, address: f.address.trim(), lat: f.lat, lon: f.lon, price: +f.price || 0, area: +f.area || 0, sot: +f.sot || 0,
    rooms: +f.rooms || 0, floor: +f.floor || 0, floors: +f.floors || 0, newBuild: answer(f.newBuild), doc: f.doc, mortgage: answer(f.mortgage), repair: f.repair, complex: f.complex || null,
    land: f.type === 'torpaq' ? { ...f.land, ...Object.fromEntries(Object.keys(UTIL).map((k) => [k, f.land[k] === true ? true : null])) } : null, photos: f.photos, hashes: f.hashes, text: f.text.trim(), desc: f.text.trim(), agency: agency?.id ?? null,
    poster: { kind: from?.kind ?? (ctx?.api ? 'owner' : f.kind), name: from?.name ?? f.name.trim(), phone: normalisePhone(f.phone || from?.phone) ?? f.phone }, weekly: !!f.weekly, ...(ctx?.api ? { page: from?.key ?? 'me' } : {}),
  });
}

const opt = (v, t, cur) => `<option value="${esc(v)}"${String(cur) === String(v) ? ' selected' : ''}>${esc(t)}</option>`;

// What a person reads before posting. The same words are on the server page, so they also work without JavaScript.
const PAGE = {
  title: ['Pulsuz əmlak elanı ver: ev, mənzil, torpaq | Unvanim.az', 'Подать объявление о недвижимости бесплатно | Unvanim.az'],
  h1: ['Pulsuz əmlak elanı ver', 'Подать объявление о недвижимости бесплатно'],
  lead: ['Evinizi, mənzilinizi, torpağınızı və ya obyektinizi pulsuz yerləşdirin. Alıcı və kirayəçi sizinlə birbaşa danışır.', 'Разместите дом, квартиру, участок или объект бесплатно. Покупатель и арендатор свяжутся с вами напрямую.'],
  desc: ['Ev, mənzil, torpaq və obyekt elanını pulsuz yerləşdirin. Şəkil əlavə edin, qiyməti yazın, alıcı sizinlə birbaşa danışsın.', 'Разместите объявление о квартире, доме, участке или объекте бесплатно. Добавьте фото и цену, покупатель свяжется с вами напрямую.'],
};
function guide(ctx) {
  const T = tr(ctx.lang), bot = { ...DEFAULTS, ...ctx.data.bot };
  const a = (path, text) => `<a href="${ctx.href(ctx.lang, path)}">${text}</a>`;
  const list = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  return `<div class="post-guide">
<section><h2>${T('Elan üç addımda', 'Объявление в три шага')}</h2><ol class="steps">
<li><h3>${T('Məlumatı yazın', 'Заполните данные')}</h3><p>${T('Əmlakın növünü, yerini və qiymətini yazın.', 'Укажите тип недвижимости, место и цену.')}</p></li>
<li><h3>${T('Şəkilləri əlavə edin', 'Добавьте фото')}</h3><p>${T('Birinci şəkil elanın üzü olur. Sıranı istədiyiniz vaxt dəyişə bilərsiniz.', 'Первое фото станет обложкой. Порядок можно поменять в любой момент.')}</p></li>
<li><h3>${T('Göndərin', 'Отправьте')}</h3><p>${T('Elan avtomatik yoxlanır və yayımlanır. Şübhəli bir şey varsa, əvvəlcə admin baxır.', 'Объявление проверяется автоматически и публикуется. Если что-то вызвало сомнение, сначала его смотрит администратор.')}</p></li></ol></section>
<section><h2>${T('Nə lazımdır', 'Что понадобится')}</h2>${list([
    T('Əməliyyat: satış, aylıq kirayə və ya günlük kirayə.', 'Сделка: продажа, аренда по месяцам или посуточно.'),
    T('Rayon və ünvan. Dəqiq nöqtəni xəritədə göstərmək istəyə görədir.', 'Район и адрес. Точку на карте можно поставить по желанию.'),
    T('Qiymət manatla, sahə kvadratmetrlə. Torpağın sahəsi sotla yazılır.', 'Цена в манатах, площадь в квадратных метрах. Площадь земли указывают в сотках.'),
    T('Mənzil, ev və bağ üçün otaqların sayı.', 'Для квартиры, дома и дачи: число комнат.'),
    T('Ən azı bir şəkil. Kənardan və içəridən işıqlı şəkillər əmlakı daha aydın göstərir.', 'Хотя бы одно фото. Светлые снимки снаружи и внутри лучше показывают объект.'),
    T('Adınız və Azərbaycan mobil nömrəniz: alıcı sizə bu nömrə ilə yazır və ya zəng edir.', 'Имя и мобильный номер Азербайджана: по нему вам напишет или позвонит покупатель.')])}</section>
<section><h2>${T('Şərtlər', 'Условия')}</h2>${list([
    T('Elan vermək, düzəltmək və yeniləmək pulsuzdur.', 'Размещение, правки и продление бесплатны.'),
    T(`Hər elana ${DEFAULTS.photos} şəkilə qədər əlavə edə bilərsiniz.`, `К каждому объявлению можно добавить до ${DEFAULTS.photos} фото.`),
    T(`Elan ${bot.expireDays} gün qalır, sonra onu pulsuz yeniləyirsiniz.`, `Объявление висит ${bot.expireDays} дней, потом его можно бесплатно продлить.`),
    T(`Bir nömrədən bir gündə ${bot.perDay} elana qədər göndərmək olar.`, `С одного номера можно отправить до ${bot.perDay} объявлений в день.`),
    T('Göndərmək üçün pulsuz hesab açılır. Elanı sonra həmin hesabdan dəyişir və ya bağlayırsınız.', 'Для отправки нужен бесплатный аккаунт. Через него вы потом измените или закроете объявление.'),
    T('Qiyməti sonradan endirsəniz, kartda «Qiymət düşüb» nişanı görünür. Əmlak satılanda və ya kirayə veriləndə elanı bağlayın ki, artıq zəng gəlməsin.', 'Если позже снизите цену, на карточке появится метка «Цена снижена». Когда объект продан или сдан, закройте объявление, чтобы не было лишних звонков.')])}
<p>${T(`Bütün tələblər ${a('qaydalar', 'elan yerləşdirmə qaydalarında')} yazılıb. Agentliksinizsə, ${a('agentlikler-ucun', 'agentliklər üçün səhifəyə')} baxın. Alıcı ilə görüşməzdən əvvəl ${a('tehlukesiz-alis', 'təhlükəsizlik məsləhətlərini')} oxuyun.`, `Все требования описаны в ${a('qaydalar', 'правилах размещения')}. Для агентств есть ${a('agentlikler-ucun', 'отдельная страница')}. Перед встречей с покупателем прочитайте ${a('tehlukesiz-alis', 'советы по безопасности')}.`)}</p></section></div>`;
}
// The server's version: everything to read, and a place that the form takes once the scripts are there.
export function postPublic(ctx) {
  const T = tr(ctx.lang);
  return { title: T(...PAGE.title), desc: T(...PAGE.desc), trail: [[T('Elan ver', 'Подать объявление'), 'elan-ver']], html: `<div class="post">${head(T(...PAGE.h1), T(...PAGE.lead))}
<p class="post-wait" role="status">${T('Forma açılır…', 'Форма открывается…')}</p><noscript><p class="note">${T('Formanı doldurmaq üçün brauzerdə JavaScript açıq olmalıdır.', 'Чтобы заполнить форму, включите JavaScript в браузере.')}</p></noscript>
${guide(ctx)}</div>` };
}

export function postPage(ctx) {
  const T = tr(ctx.lang), f = ctx.draft, land = f.type === 'torpaq';
  const names = [T('Növ və ünvan', 'Тип и адрес'), T('Qiymət və sahə', 'Цена и площадь'), T('Şəkillər', 'Фото'), T('Telefon və göndər', 'Телефон и отправка')];
  const fixing = f.editing ? f.id : ctx.result?.editing;
  const title = fixing ? T(`№${fixing} elanına düzəliş`, `Правка объявления №${fixing}`) : T(...PAGE.h1);
  if (f.editing) names[3] = T('Yoxla və saxla', 'Проверка и сохранение');
  const wrong = (...codes) => (ctx.errors ?? []).find((c) => codes.includes(c));
  const hint = (name, code) => (code ? `<small class="err" id="e-${name}">${icon.alert}${esc(message(ctx.lang, code))}</small>` : '');
  const bad = (name, code) => (code ? ` aria-invalid="true" aria-describedby="e-${name}"` : '');
  const CODES = { price: ['price', 'priceWrong'], area: ['area', 'areaWrong'], sot: land ? ['area', 'sotWrong'] : ['sotWrong'], rooms: ['rooms', 'roomsWrong'], floor: ['floorWrong', 'floorHigh'], floors: ['floorsWrong'], address: ['address'], district: ['district'], name: ['name'], phone: ['phone', 'limit', 'blocked'], text: ['words'] };
  const field = (name, text, attrs = '') => { const w = wrong(...(CODES[name] ?? [])); return `<label><span>${text}</span><input name="${name}" value="${esc(f[name])}" ${attrs}${bad(name, w)}>${hint(name, w)}</label>`; };
  const sel = (name, text, inner) => { const w = wrong(...(CODES[name] ?? [])); return `<label><span>${text}</span><select name="${name}"${bad(name, w)}>${inner}</select>${hint(name, w)}</label>`; };
  const radios = (name, text, cls, items) => { const w = wrong(name); return `<fieldset class="wide pick${w ? ' bad' : ''}"${w ? ` aria-describedby="e-${name}"` : ''}><legend>${text}</legend><div class="${cls}">${items.map(([k, t, ico = '']) => `<label><input type="radio" name="${name}" value="${k}"${f[name] === k ? ' checked' : ''}><span>${ico}${t}</span></label>`).join('')}</div>${hint(name, w)}</fieldset>`; };
  const check_ = (name, text, on) => `<label class="check"><input type="checkbox" name="${name}"${on ? ' checked' : ''}${bad(name, wrong(name))}><span>${text}</span></label>`;
  const yesNo = (name, text, yes, no) => { const cur = answerText(answer(f[name])); return sel(name, text, opt('', T('Seçin', 'Выберите'), cur) + opt('yes', yes, cur) + opt('no', no, cur)); };
  const numeric = 'type="number" min="0" inputmode="decimal"';
  // Whose listing it is. Nobody is asked when there is nothing to choose from.
  const owner = () => {
    const list = pagesFor(ctx), now = pageOfDraft(f, ctx);
    if (!list.length) return '';
    if (f.id) return now ? `<p class="wide">${T('Elan bu səhifənindir', 'Объявление принадлежит странице')}: <strong>${esc(now.name)}</strong></p>` : '';
    const mine = opt('me', ctx.me.admin ? T('Şəxsi elan (adını aşağıda yazın)', 'Частное лицо (укажите ниже)') : T('Şəxsi elanım', 'Моё личное объявление'), now?.key ?? 'me');
    const groups = FROM.map(([kind]) => { const of = list.filter((p) => p.kind === kind); return of.length ? `<optgroup label="${T(...GROUP[kind])}">${of.map((p) => opt(p.key, p.name, now?.key ?? 'me')).join('')}</optgroup>` : ''; }).join('');
    return `<label class="wide"><span>${T('Elan kimindir', 'Чьё объявление')}</span><select name="page">${ctx.me.admin ? mine + groups : groups + mine}</select><small>${now ? T(`Elanda «${esc(now.name)}» adı görünəcək və elan həmin səhifəyə düşəcək.`, `В объявлении будет имя «${esc(now.name)}», и оно появится на этой странице.`) : T('Elanda aşağıdakı ad görünəcək.', 'В объявлении будет имя, указанное ниже.')}</small></label>`;
  };
  // The last step shows what is about to be sent.
  const summary = () => {
    const l = toListing(f, ctx);
    return `<div class="wide sum">${photo(ctx, f.photos[0], '', false, '120px')}<div><b>${esc(listingTitle(ctx.lang, l))}</b><span class="meta">${money(ctx.lang, l.price, l.deal)} · ${esc(l.address)}</span></div><button type="button" class="link" data-post="goto" data-i="0">${T('Dəyiş', 'Изменить')}</button></div>`;
  };
  const body = [
    () => `${radios('deal', T('Əməliyyat', 'Сделка'), 'opts', [['sale', T('Satıram', 'Продаю')], ['rent', T('Aylıq kirayə verirəm', 'Сдаю помесячно')], ['daily', T('Günlük kirayə verirəm', 'Сдаю посуточно')]])}
${radios('type', T('Əmlakın növü', 'Тип недвижимости'), 'tiles', Object.keys(TYPES).map((k) => [k, typeName(ctx.lang, k), TYPE_ICON[k]]))}
${sel('district', T('Rayon', 'Район'), opt('', T('Seçin', 'Выберите'), f.district) + DISTRICTS.map((d) => opt(d.slug, d[ctx.lang], f.district)).join(''))}
${field('address', T('Ünvan (küçə, qəsəbə, yaxın yer)', 'Адрес (улица, посёлок, ориентир)'), 'maxlength="120" autocomplete="off"')}
<div class="wide pick-map"><p class="map-note">${icon.pin}<span>${land ? T('Xəritədə sahənin künclərinə toxunaraq sərhədi çəkin.', 'Отметьте на карте углы участка, чтобы нарисовать границу.') : T('İstəsəniz xəritədə yeri qeyd edin.', 'При желании отметьте место на карте.')}</span></p>
<div class="map" data-map='[]' data-draw="${land ? 'boundary' : 'point'}" data-boundary='${JSON.stringify(f.land.boundary)}' data-point='${JSON.stringify(f.lat ? [f.lon, f.lat] : null)}' data-center="${f.district ? `${district(f.district).lon},${district(f.district).lat}` : ''}"></div>
${f.lat || f.land.boundary.length ? `<button type="button" class="link" data-post="clear-map">${T('Xəritə qeydini sil', 'Удалить отметку')}</button>` : ''}</div>`,
    () => `${field('price', f.deal === 'sale' ? T('Qiymət, ₼', 'Цена, ₼') : f.deal === 'rent' ? T('Aylıq qiymət, ₼', 'Цена за месяц, ₼') : T('Günlük qiymət, ₼', 'Цена за сутки, ₼'), numeric)}
${land ? field('sot', T('Sahə, sot', 'Площадь, сот.'), numeric) : field('area', T('Sahə, m²', 'Площадь, м²'), numeric)}
${['ev', 'bag'].includes(f.type) ? field('sot', T('Torpaq, sot', 'Участок, сот.'), numeric) : ''}
${HAS_ROOMS.includes(f.type) ? field('rooms', T('Otaq sayı', 'Комнат'), numeric) : ''}
${HAS_FLOOR.includes(f.type) ? field('floor', T('Mərtəbə', 'Этаж'), numeric) + field('floors', T('Binanın mərtəbəsi', 'Этажей в доме'), numeric) : ''}
${sel('doc', T('Sənəd', 'Документ'), opt('', T('Seçin', 'Выберите'), f.doc) + Object.keys(DOCS).map((k) => opt(k, label(ctx.lang, DOCS, k), f.doc)).join(''))}
${land ? sel('purpose', T('Təyinat', 'Назначение'), opt('', T('Seçin', 'Выберите'), f.land.purpose ?? '') + Object.keys(PURPOSES).map((k) => opt(k, label(ctx.lang, PURPOSES, k), f.land.purpose)).join(''))
    : sel('repair', T('Təmir', 'Ремонт'), opt('', T('Seçin', 'Выберите'), f.repair) + Object.keys(REPAIRS).map((k) => opt(k, label(ctx.lang, REPAIRS, k), f.repair)).join(''))}
${HAS_BUILD.includes(f.type) ? yesNo('newBuild', T('Tikili', 'Дом'), T('Yeni tikili', 'Новостройка'), T('Köhnə tikili', 'Вторичный')) : ''}${f.deal === 'sale' ? yesNo('mortgage', T('İpoteka', 'Ипотека'), T('Mümkündür', 'Возможна'), T('Yoxdur', 'Нет')) : ''}
${land ? `<div class="wide checks">${Object.keys(UTIL).map((k) => check_('util_' + k, label(ctx.lang, UTIL, k), f.land[k])).join('')}</div>` : ''}
${f.type === 'menzil' ? sel('complex', T('Yaşayış kompleksi (istəyə görə)', 'Жилой комплекс (необязательно)'), opt('', '—', f.complex) + ctx.data.complexes.map((c) => opt(c.id, c.name, f.complex)).join('')) : ''}`,
    () => `<div class="wide${wrong('photos', 'duplicatePhoto') ? ' bad' : ''}"><label class="upload drop"><input type="file" name="files" accept="image/*" multiple>${icon.camera}<b>${T('Şəkil əlavə edin', 'Добавьте фото')}</b><small>${T(`Ən çoxu ${DEFAULTS.photos} şəkil. Seçilib: ${f.photos.length}`, `До ${DEFAULTS.photos} фото. Выбрано: ${f.photos.length}`)}</small></label>${hint('photos', wrong('photos', 'duplicatePhoto'))}
${f.photos.length ? `<ul class="uploads">${f.photos.map((p, i) => `<li>${typeof p === 'number' ? photo(ctx, p, `${T('Şəkil', 'Фото')} ${i + 1}`) : `<img src="${esc(p)}" alt="${T('Şəkil', 'Фото')} ${i + 1}">`}${i === 0 ? `<b class="cover">${T('Üz şəkli', 'Обложка')}</b>` : ''}<span class="up-btns"><button type="button" data-post="left" data-i="${i}" aria-label="${T('Əvvələ', 'Левее')}"${i ? '' : ' disabled'}>${icon.left}</button><button type="button" data-post="right" data-i="${i}" aria-label="${T('Sona', 'Правее')}"${i < f.photos.length - 1 ? '' : ' disabled'}>${icon.right}</button><button type="button" data-post="remove" data-i="${i}" aria-label="${T('Sil', 'Удалить')}">${icon.x}</button></span>${i ? `<button type="button" class="link" data-post="cover" data-i="${i}">${T('Üz şəkli et', 'Сделать обложкой')}</button>` : ''}</li>`).join('')}</ul>` : ''}
<p class="meta">${T('Kənardan, qonaq otağından və mətbəxdən işıqlı şəkillər elanı daha aydın göstərir.', 'Светлые фото снаружи, гостиной и кухни лучше показывают объект.')}${ctx.api ? '' : ' ' + T('Sınaq linkində şəkillər yalnız bu cihazda qalır. Video yükləmə hələ yoxdur.', 'На тестовой ссылке фото остаются только на этом устройстве. Загрузки видео пока нет.')}</p></div>
<label class="wide"><span>${T('Təsvir (istəyə görə)', 'Описание (необязательно)')}</span><textarea name="text" rows="5" maxlength="2000"${bad('text', wrong('words'))}>${esc(f.text)}</textarea>${hint('text', wrong('words'))}</label>${f.editing ? `<label class="wide"><span>${T('Təsvir, rusca (istəyə görə)', 'Описание на русском (необязательно)')}</span><textarea name="textRu" rows="4" maxlength="2000">${esc(f.textRu ?? '')}</textarea></label>` : ''}`,
    () => (f.editing ? `${summary()}<p class="wide">${T('Elanın sahibi, nömrəsi və agentliyi dəyişmir', 'Автор, номер и агентство не меняются')}: <strong>${esc(f.name)}, ${esc(f.phone)}</strong></p><p class="wide meta">${T('Növbədə olan elan saxlayandan sonra yayımlanır. Sahibinə bildiriş gedir.', 'Объявление из очереди после сохранения публикуется. Автор получит уведомление.')}</p>` : `${summary()}${ctx.api ? owner() : `${radios('kind', T('Siz kimsiniz', 'Кто вы'), 'opts', [['owner', T('Sahibi', 'Собственник')], ['agency', T('Agentlik', 'Агентство')]])}
${f.kind === 'agency' ? sel('agency', T('Agentlik', 'Агентство'), opt('', T('Siyahıda yoxdur', 'Нет в списке'), f.agency) + ctx.data.agencies.map((a) => opt(a.id, a.name, f.agency)).join('')) : ''}`}
${pageOfDraft(f, ctx) ? '' : field('name', T('Ad', 'Имя'), 'maxlength="60" autocomplete="name"')}
${field('phone', T('Telefon (WhatsApp)', 'Телефон (WhatsApp)'), `type="tel" placeholder="${PHONE_EXAMPLE}" autocomplete="tel"`)}
<div class="wide checks">${check_('agree', `${T('Qaydalarla razıyam, nömrəm elanda görünsün.', 'Согласен с правилами, номер будет виден в объявлении.')} <a href="${ctx.href(ctx.lang, 'qaydalar')}">${T('Qaydalar', 'Правила')}</a>`, f.agree)}${check_('weekly', T('Elanım @unvanim.az səhifəsində pulsuz paylaşıla bilər (istəyə görə).', 'Моё объявление можно бесплатно опубликовать в @unvanim.az (по желанию).'), f.weekly)}</div>${hint('agree', wrong('agree'))}`),
  ][f.step]();
  const r = ctx.result;
  const look = r && { publish: [icon.check, T('Elan yayımlandı', 'Объявление опубликовано'), T('Yoxlama keçdi, elan artıq axtarışda görünür.', 'Проверка пройдена, объявление уже видно в поиске.')], queue: [icon.clock, T('Elan yoxlamaya göndərildi', 'Объявление отправлено на проверку'), T('Admin baxandan sonra yayımlanacaq. Vəziyyəti «Mənim elanlarım» səhifəsində görəcəksiniz.', 'Оно появится после проверки администратором. Статус виден в разделе «Мои объявления».')], return: [icon.alert, T('Düzəliş lazımdır', 'Нужно исправить'), T('Aşağıdakıları düzəldin və yenidən göndərin. Yazdıqlarınız saxlanılıb.', 'Исправьте указанное и отправьте снова. Всё введённое сохранено.')] }[r.outcome];
  if (r?.editing && r.outcome !== 'return') look.splice(0, 3, icon.check, T('Yadda saxlanıldı', 'Сохранено'), T('Düzəliş elana yazıldı, sahibinə bildiriş getdi.', 'Правка сохранена, автор уведомлён.'));
  const result = r ? `<section class="result ${r.outcome}" role="status"><span class="r-ico">${look[0]}</span><div><h2>${look[1]}</h2><p>${look[2]}</p>
${r.reasons.length ? `<ul>${r.reasons.map((c) => `<li><span>${esc(message(ctx.lang, c))}</span>${r.outcome === 'return' && c !== 'blocked' && c !== 'limit' ? `<button type="button" class="link" data-post="goto" data-i="${stepOf(c)}">${T('Düzəlt', 'Исправить')}</button>` : ''}</li>`).join('')}</ul>` : ''}
${r.outcome !== 'return' ? `${ctx.api ? '' : `<p class="meta">${T('Sınaq versiyası: elan yalnız bu cihazda görünür.', 'Тестовая версия: объявление видно только на этом устройстве.')}</p>`}<p class="actions">${r.editing ? `<a class="btn primary" href="${ctx.href(ctx.lang, 'admin', { tab: 'elan', id: r.editing })}">${T('Elana bax', 'Открыть объявление')}</a><a class="btn" href="${ctx.href(ctx.lang, 'admin', { tab: 'queue' })}">${T('Növbəyə qayıt', 'К очереди')}</a>` : `${r.outcome === 'publish' ? `<a class="btn primary" href="${ctx.href(ctx.lang, r.path)}">${T('Elana bax', 'Открыть объявление')}</a>` : ''}<a class="btn" href="${ctx.href(ctx.lang, 'kabinet')}">${T('Mənim elanlarım', 'Мои объявления')}</a><button type="button" class="btn" data-post="goto" data-i="0">${T('Yeni elan', 'Новое объявление')}</button>`}</p>` : ''}</div></section>` : '';
  const account = ctx.api && !ctx.me ? ` ${T('Göndərmək üçün pulsuz hesab lazımdır.', 'Для отправки нужен бесплатный аккаунт.')} <a href="${ctx.href(ctx.lang, 'daxil-ol', { next: 'elan-ver' })}">${T('Daxil ol', 'Войти')}</a>` : '';
  const open = !r || r.outcome === 'return';
  const html = `<div class="post">${head(title, fixing ? '' : T(...PAGE.lead) + ' ' + T('Qaralama bu cihazda avtomatik saxlanılır.', 'Черновик автоматически сохраняется на этом устройстве.') + account)}
${open ? `<ol class="progress" data-now="${T('Addım', 'Шаг')} ${f.step + 1}/4: ${names[f.step]}">${names.map((n, i) => `<li${i === f.step ? ' aria-current="step"' : ''}${i < f.step ? ' class="ok"' : ''}><button type="button" data-post="goto" data-i="${i}"><small>${T('Addım', 'Шаг')} ${i + 1}/4</small>${n}</button></li>`).join('')}</ol>` : ''}
${result}
${open ? `<form class="post-form" data-form="post" novalidate><h2>${names[f.step]}</h2><div class="post-grid">${body}</div>
<p class="form-error" role="alert">${esc(ctx.formError ?? '')}</p>
<div class="post-nav">${f.step ? `<button type="button" class="btn" data-post="back">${icon.left}${T('Geri', 'Назад')}</button>` : '<span></span>'}<button class="btn primary">${f.step === 3 ? (f.editing ? T('Yadda saxla', 'Сохранить') : T('Göndər', 'Отправить')) : T('Davam et', 'Далее')}</button></div></form>` : ''}${fixing || r || f.step ? '' : guide(ctx)}</div>`;
  return fixing ? { title: `${title} | Unvanim.az`, desc: title, html } : { title: T(...PAGE.title), desc: T(...PAGE.desc), html };
}

// Runs the same bot as the server and keeps the result on this device.
export function submitLocal(ctx) {
  const listing = toListing(ctx.draft, ctx);
  const existing = ctx.data.listings;
  const res = check(listing, { existing });
  if (res.outcome === 'return') return res;
  const today = bakuDay();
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
${ctx.mine.length ? `<p class="actions"><a class="btn primary" href="${ctx.href(ctx.lang, 'elan-ver')}">${icon.plus}${T('Yeni elan', 'Новое объявление')}</a><a class="btn" href="${ctx.href(ctx.lang, 'secilmisler')}">${icon.heart}${T('Seçilmişlər', 'Избранное')}</a></p>
<ul class="mine">${ctx.mine.map((m) => {
    const st = m.status === 'active' && isExpired(m) ? 'expired' : m.status, name = esc(listingTitle(ctx.lang, m));
    return `<li><span class="thumb">${photo(ctx, m.photos?.[0], '', false, '160px')}</span><div class="grow"><strong>${m.status === 'active' ? `<a href="${ctx.href(ctx.lang, listingPath(m))}">${name}</a>` : name}</strong><span class="meta">№${m.id} · ${money(ctx.lang, m.price, m.deal)}</span><span class="tag st-${st}">${status(m)}</span>${m.reasons?.length && m.status === 'review' ? `<p class="reason">${m.reasons.map((c) => esc(message(ctx.lang, c))).join(' ')}</p>` : ''}</div>
<div class="mine-actions"><button type="button" class="btn small" data-post="edit" data-id="${m.id}">${T('Redaktə et', 'Изменить')}</button>${m.status === 'active' ? `<button type="button" class="btn small" data-post="done" data-id="${m.id}">${m.deal === 'sale' ? T('Satıldı', 'Продано') : T('Kirayə verildi', 'Сдано')}</button>` : ''}${m.status !== 'closed' ? `<button type="button" class="btn small" data-post="close" data-id="${m.id}">${T('Bağla', 'Закрыть')}</button>` : ''}</div></li>`;
  }).join('')}</ul>`
    : emptyBox(icon.sale, T('Verdiyiniz elanlar, onların vəziyyəti və düzəliş düymələri burada olacaq.', 'Здесь будут ваши объявления, их статус и кнопки для изменений.'), `<a class="btn primary" href="${ctx.href(ctx.lang, 'elan-ver')}">${icon.plus}${T('Pulsuz elan ver', 'Подать бесплатно')}</a><a class="btn" href="${ctx.href(ctx.lang, 'secilmisler')}">${icon.heart}${T('Seçilmişlər', 'Избранное')}</a>`, T('Hələ elanınız yoxdur', 'У вас пока нет объявлений'))}`;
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
