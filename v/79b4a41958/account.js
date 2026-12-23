// Server-only screens: sign-in, my listings, agency import, admin panel, video and report dialogs.
import { esc, tr, num, money, date, label, district, DISTRICTS, COMPLEX_STATUS, listingTitle, listingPath, slugify } from './core.js';
import { message, isExpired } from './rules.js';
import { photo, icon, head, emptyBox, listing } from './views.js';
import { preparePhoto, blank } from './post.js';
import { readXlsx, writeXlsx, HEADERS } from './xlsx.js';
import { makeVideo, still, videoType, postText } from './video.js';

export const state = { me: null, admin: null, list: null, one: null, from: '', import: { rows: null, photos: {}, report: null, names: '' } };
let app; // { boot, ctx(), go(path, query), refresh(), show(), toast(text), saveDraft(draft) }

export async function api(path, body, { method, headers, raw } = {}) {
  const res = await fetch('/api/' + path, { method: method ?? (body === undefined ? 'GET' : 'POST'), headers: { ...(body === undefined || raw ? {} : { 'content-type': 'application/json' }), ...headers }, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) });
  const out = await res.json().catch(() => ({ error: 'server' }));
  if (!res.ok) throw Object.assign(new Error(out.error), { code: out.error, status: res.status });
  return out;
}

const ERRORS = {
  confirmWrong: ['Təsdiq üçün yazdığınız uyğun gəlmir.', 'Подтверждение не совпадает.'], adminAccount: ['Admin hesabı buradan silinmir.', 'Аккаунт администратора здесь не удаляется.'],
  badLogin: ['E-poçt və ya şifrə səhvdir.', 'Неверная почта или пароль.'], emailTaken: ['Bu e-poçtla hesab var.', 'Аккаунт с этой почтой уже есть.'], badEmail: ['E-poçtu düzgün yazın.', 'Проверьте адрес почты.'],
  shortPassword: ['Şifrə ən azı 8 simvol olmalıdır.', 'Пароль должен быть не короче 8 символов.'], name: ['Adınızı yazın.', 'Укажите имя.'], agencyName: ['Agentliyin adını yazın.', 'Укажите название агентства.'],
  phone: ['Telefonu +994 XX XXX XX XX formatında yazın.', 'Укажите телефон в формате +994 XX XXX XX XX.'], tooMany: ['Çox cəhd oldu. Bir az sonra yoxlayın.', 'Слишком много попыток. Повторите позже.'], signIn: ['Əvvəlcə daxil olun.', 'Сначала войдите.'],
  rows: ['Faylda 1-50 sətir olmalıdır.', 'В файле должно быть от 1 до 50 строк.'], badPhoto: ['Şəkil qəbul olunmadı.', 'Фото не принято.'], noConsent: ['Elan sahibi paylaşıma razılıq verməyib.', 'Владелец не дал согласия на публикацию.'], reason: ['Səbəbi yazın.', 'Укажите причину.'], badData: ['Sahələri yoxlayın.', 'Проверьте поля.'],
};
const fail = (e) => app.toast((ERRORS[e.code] ?? ['Alınmadı. Yenidən yoxlayın.', 'Не получилось. Повторите.'])[app.ctx().lang === 'ru' ? 1 : 0]);

export function init(hooks) { app = hooks; bind(); }
export const signedIn = () => !!app.ctx().me;

export async function load(path, me, query = {}) {
  if (path === 'kabinet' || path === 'idxal') state.me = me ? await api('mine') : null;
  if (path !== 'admin') return;
  const tab = query.tab || 'home', find = new URLSearchParams(Object.entries({ q: query.q, status: query.status, page: query.page }).filter(([, v]) => v));
  if (!me?.admin) { state.admin = state.list = state.one = null; return; }
  [state.admin, state.list, state.one] = await Promise.all([
    api('admin'), tab === 'listings' || tab === 'users' ? api(`admin/${tab}?${find}`) : null, tab === 'elan' ? api('admin/listing/' + (+query.id || 0)) : null,
  ]);
  if (tab !== 'elan') state.from = tab;
}

const page = (title, html) => ({ title: `${title} — Unvanim.az`, desc: '', private: true, html: `${head(title)}${html}` });
const input = (name, text, attrs = '', value = '') => `<label><span>${text}</span><input name="${name}" value="${esc(value)}" ${attrs}></label>`;
const area = (name, text, value = '') => `<label class="wide"><span>${text}</span><textarea name="${name}" rows="3">${esc(value)}</textarea></label>`;
const select = (name, text, pairs, cur) => `<label><span>${text}</span><select name="${name}">${pairs.map(([v, t]) => `<option value="${esc(v)}"${String(cur ?? '') === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const btn = (action, text, id = '', cls = '') => `<button type="button" class="btn ${cls}" data-acc="${action}" data-id="${esc(id)}">${text}</button>`;
const needSignIn = (ctx, title) => { const T = tr(ctx.lang); return page(title, emptyBox(icon.user, T('Elanlarınız, onların statistikası və düzəliş düymələri hesabınızdadır.', 'Ваши объявления, их статистика и кнопки для изменений находятся в аккаунте.'), `<a class="btn primary" href="${ctx.href(ctx.lang, 'daxil-ol')}">${T('Daxil ol', 'Войти')}</a><a class="btn" href="${ctx.href(ctx.lang, 'daxil-ol', { new: 1 })}">${T('Pulsuz hesab yarat', 'Создать аккаунт')}</a>`, T('Bu səhifə üçün hesaba daxil olun', 'Войдите, чтобы открыть эту страницу'))); };

/* ---------- sign-in ---------- */
export function loginPage(ctx) {
  const T = tr(ctx.lang);
  if (ctx.me) return page(T('Hesab', 'Аккаунт'), `<section class="acc"><span class="logo big" aria-hidden="true">${esc([...ctx.me.name][0] ?? '')}</span><h2>${esc(ctx.me.name)}</h2><p class="meta">${esc(ctx.me.email)}</p><nav class="acc-links"><a href="${ctx.href(ctx.lang, 'kabinet')}">${icon.sale}<span>${T('Mənim elanlarım', 'Мои объявления')}</span>${icon.right}</a><a href="${ctx.href(ctx.lang, 'secilmisler')}">${icon.heart}<span>${T('Seçilmişlər və axtarışlar', 'Избранное и поиски')}</span>${icon.right}</a><a href="${ctx.href(ctx.lang, 'elan-ver')}">${icon.plus}<span>${T('Pulsuz elan ver', 'Подать бесплатно')}</span>${icon.right}</a>${ctx.me.admin ? `<a href="${ctx.href(ctx.lang, 'admin')}">${icon.shield}<span>${T('Admin panel', 'Админ-панель')}</span>${icon.right}</a>` : ''}</nav>${btn('logout', T('Çıxış', 'Выйти'))}</section>`);
  const creating = ctx.query.new === '1', agency = creating && ctx.query.kind === 'agency', q = { ...(ctx.query.next ? { next: ctx.query.next } : {}) };
  const tabs = `<nav class="tabs"><a href="${ctx.href(ctx.lang, 'daxil-ol', q)}"${creating ? '' : ' aria-current="page"'}>${T('Daxil ol', 'Вход')}</a><a href="${ctx.href(ctx.lang, 'daxil-ol', { ...q, new: 1 })}"${creating && !agency ? ' aria-current="page"' : ''}>${T('Yeni hesab', 'Новый аккаунт')}</a><a href="${ctx.href(ctx.lang, 'daxil-ol', { ...q, new: 1, kind: 'agency' })}"${agency ? ' aria-current="page"' : ''}>${T('Agentlik hesabı', 'Аккаунт агентства')}</a></nav>`;
  return page(creating ? T('Pulsuz hesab', 'Бесплатный аккаунт') : T('Daxil ol', 'Войти'), `<div class="auth">${tabs}<form class="post-form narrow" data-form="${creating ? 'register' : 'login'}"><div class="post-grid">
${creating ? input('name', T('Adınız', 'Ваше имя'), 'required autocomplete="name"') : ''}
${agency ? `<input type="hidden" name="kind" value="agency">${input('agencyName', T('Agentliyin adı', 'Название агентства'), 'required')}${input('phone', T('Agentliyin telefonu', 'Телефон агентства'), 'type="tel" required')}${select('district', T('Rayon', 'Район'), DISTRICTS.map((d) => [d.slug, d[ctx.lang]]))}` : ''}
${input('email', T('E-poçt', 'Эл. почта'), 'type="email" required autocomplete="email"')}
${input('password', T('Şifrə (ən azı 8 simvol)', 'Пароль (минимум 8 символов)'), `type="password" required minlength="8" autocomplete="${creating ? 'new' : 'current'}-password"`)}</div>
<div class="post-nav"><button class="btn primary">${creating ? T('Hesab yarat', 'Создать') : T('Daxil ol', 'Войти')}</button>${app.boot.google ? `<a class="btn" href="/auth/google">${T('Google ilə daxil ol', 'Войти через Google')}</a>` : ''}</div>${creating ? `<p class="meta">${T('Hesab yaratmaqla bunları qəbul edirsiniz:', 'Создавая аккаунт, вы принимаете:')} <a href="${ctx.href(ctx.lang, 'sertler')}">${T('istifadə şərtləri', 'условия использования')}</a>, <a href="${ctx.href(ctx.lang, 'mexfilik')}">${T('məxfilik siyasəti', 'политику конфиденциальности')}</a>.</p>` : ''}</form></div>`);
}

/* ---------- my listings ---------- */
const STATUS = { active: ['Yayımda', 'Опубликовано'], review: ['Yoxlanılır', 'На проверке'], returned: ['Düzəliş lazımdır', 'Нужно исправить'], sold: ['Satıldı', 'Продано'], rented: ['Kirayə verildi', 'Сдано'], closed: ['Bağlanıb', 'Закрыто'], expired: ['Müddəti bitib', 'Истекло'] };
const reasons = (ctx, l) => (l.reasons ?? []).map((c) => esc(message(ctx.lang, c) || c)).join(' ');

export function cabinet(ctx) {
  const T = tr(ctx.lang), title = T('Mənim elanlarım', 'Мои объявления');
  if (!ctx.me || !state.me) return needSignIn(ctx, title);
  const { listings, agency, agents } = state.me;
  const renew = listings.find((l) => String(l.id) === ctx.query.renew && ['active', 'expired'].includes(l.status));
  const row = (l) => {
    const status = l.status === 'active' && isExpired(l) ? 'expired' : l.status;
    return `<li><a class="thumb" href="${ctx.href(ctx.lang, listingPath(l))}">${photo(ctx, l.photos?.[0], '')}</a><div class="grow"><strong>${['active', 'sold', 'rented', 'expired'].includes(l.status) ? `<a href="${ctx.href(ctx.lang, listingPath(l))}">${esc(listingTitle(ctx.lang, l))}</a>` : esc(listingTitle(ctx.lang, l))}</strong>
<span class="meta">№${l.id} · ${money(ctx.lang, l.price, l.deal)}${l.status === 'active' ? ` · ${T('bitir', 'до')} ${date(l.expires, ctx.lang)}` : ''}</span><span class="tag st-${status}">${label(ctx.lang, STATUS, status)}</span>
${['review', 'returned'].includes(l.status) && l.reasons?.length ? `<p class="reason">${reasons(ctx, l)}</p>` : ''}
<p class="stats"><span><b>${l.stats.views}</b> ${T('baxış', 'просмотров')}</span><span><b>${l.stats.wa}</b> WhatsApp</span><span><b>${l.stats.call}</b> ${T('zəng', 'звонков')}</span></p></div>
<div class="mine-actions">${btn('edit', T('Redaktə et', 'Изменить'), l.id)}${['active', 'expired'].includes(l.status) ? btn('renew', T('Yenilə', 'Продлить'), l.id) : ''}${l.status === 'active' ? btn('done', l.deal === 'sale' ? T('Satıldı', 'Продано') : T('Kirayə verildi', 'Сдано'), l.id) : ''}${l.status !== 'closed' ? btn('close', T('Bağla', 'Закрыть'), l.id) : ''}</div></li>`;
  };
  return page(title, `<p class="actions"><a class="btn primary" href="${ctx.href(ctx.lang, 'elan-ver')}">${icon.plus}${T('Yeni elan', 'Новое объявление')}</a>${agency || ctx.me.admin ? `<a class="btn" href="${ctx.href(ctx.lang, 'idxal')}">${T('Excel-dən idxal', 'Импорт из Excel')}</a>` : ''}${ctx.me.admin ? `<a class="btn" href="${ctx.href(ctx.lang, 'admin')}">${T('Admin panel', 'Админ-панель')}</a>` : ''}${btn('notify', `${icon.bell}${T('Bildirişləri aç', 'Включить уведомления')}`)}<a class="btn" href="${ctx.href(ctx.lang, 'daxil-ol')}">${icon.user}${esc(ctx.me.name)}</a></p>
${renew ? `<section class="result queue"><h2>№${renew.id}: ${T('hələ aktualdır?', 'ещё актуально?')}</h2><p>${esc(listingTitle(ctx.lang, renew))}</p><p>${btn('renew', T('Bəli, yenilə', 'Да, продлить'), renew.id, 'primary')} ${btn('done', renew.deal === 'sale' ? T('Satıldı', 'Продано') : T('Kirayə verildi', 'Сдано'), renew.id)}</p></section>` : ''}
${listings.length ? `<ul class="mine">${listings.map(row).join('')}</ul>` : emptyBox(icon.sale, T('Verdiyiniz elanlar, onların vəziyyəti və baxış sayı burada olacaq.', 'Здесь будут ваши объявления, их статус и число просмотров.'), `<a class="btn primary" href="${ctx.href(ctx.lang, 'elan-ver')}">${T('Pulsuz elan ver', 'Подать бесплатно')}</a>`, T('Hələ elanınız yoxdur', 'У вас пока нет объявлений'))}
${agency ? `<section class="block"><h2>${esc(agency.name)}</h2><p><a href="${ctx.href(ctx.lang, 'agentlik/' + agency.id)}">${T('Agentliyin səhifəsi', 'Страница агентства')}</a> · ${agency.verified ? `<span class="tag checked">✓ ${T('Yoxlanılıb', 'Проверено')}</span>` : T('«Yoxlanılıb» nişanı admin yoxlamasından sonra verilir.', 'Значок «Проверено» появится после проверки администратором.')}</p>
<h3>${T('Agentlər', 'Агенты')}</h3><ul class="near">${agents.map((a) => `<li><span>${esc(a.name)}</span><span class="meta">${esc(a.email)}</span></li>`).join('')}</ul>
<form class="post-form" data-form="agent"><div class="post-grid">${input('name', T('Agentin adı', 'Имя агента'), 'required')}${input('email', T('E-poçt', 'Эл. почта'), 'type="email" required')}${input('password', T('Müvəqqəti şifrə', 'Временный пароль'), 'type="text" required minlength="8" autocomplete="off"')}</div><div class="post-nav"><span></span><button class="btn">${T('Agent əlavə et', 'Добавить агента')}</button></div></form></section>` : ''}`);
}

/* ---------- agency import ---------- */
export function importPage(ctx) {
  const T = tr(ctx.lang), title = T('Excel-dən idxal', 'Импорт из Excel');
  if (!ctx.me || (ctx.me.kind !== 'agency' && !ctx.me.admin)) return needSignIn(ctx, title);
  const im = state.import, outcome = { publish: [T('Yayımlanacaq', 'Опубликуется'), T('Yayımlandı', 'Опубликовано'), 'st-active'], queue: [T('Adminə gedəcək', 'Уйдёт на проверку'), T('Adminə getdi', 'На проверке'), 'st-review'], return: [T('Səhv var', 'Есть ошибки'), T('Qəbul olunmadı', 'Не принято'), 'st-returned'] };
  const r = im.report;
  const count = (k) => r.report.filter((x) => x.outcome === k).length;
  return page(title, `<p class="lead">${T('Hər sətir bir elandır (ən çoxu 50). Şəkilləri «Şəkillər» sütununda adı ilə yazın və ya fayl adını sətrin nömrəsi ilə başlayın: 3-1.jpg.', 'Одна строка: одно объявление (до 50). Укажите имена фото в колонке «Şəkillər» или начните имя файла с номера строки: 3-1.jpg.')}</p>
<p>${btn('template', T('Şablonu yüklə', 'Скачать шаблон'))}</p>
<form class="post-form" data-form="import"><div class="post-grid"><label class="upload pickfile"><input type="file" name="sheet" accept=".xlsx"><b>${T('Excel faylı (.xlsx)', 'Файл Excel (.xlsx)')}</b><span class="btn">${T('Fayl seçin', 'Выбрать файл')}</span><small>${im.rows ? `${esc(im.name)}: ${im.rows.length} ${T('sətir', 'строк')}` : T('Fayl seçilməyib', 'Файл не выбран')}</small></label>
<label class="upload pickfile"><input type="file" name="pictures" accept="image/*" multiple><b>${T('Şəkillər', 'Фото')}</b><span class="btn">${T('Şəkilləri seçin', 'Выбрать фото')}</span><small>${Object.keys(im.photos).length ? `${T('Şəkillər', 'Фото')}: ${Object.keys(im.photos).length}` : T('Şəkil seçilməyib', 'Фото не выбраны')}</small></label></div>
<p class="form-error" role="status" id="import-progress"></p>
<div class="post-nav">${btn('check-import', T('Yoxla (yadda saxlamır)', 'Проверить (без сохранения)'))}${r?.dry && count('return') < r.report.length ? btn('run-import', T('İdxal et', 'Импортировать'), '', 'primary') : '<span></span>'}</div></form>
${r ? `<h2>${r.dry ? T('Yoxlama hesabatı', 'Отчёт проверки') : T('İdxal nəticəsi', 'Результат импорта')}</h2><p class="badges"><span class="tag st-active">${outcome.publish[r.dry ? 0 : 1]}: ${count('publish')}</span><span class="tag st-review">${outcome.queue[r.dry ? 0 : 1]}: ${count('queue')}</span><span class="tag st-returned">${outcome.return[r.dry ? 0 : 1]}: ${count('return')}</span></p>
<div class="scroll-x"><table class="rep"><tr><th>${T('Sətir', 'Строка')}</th><th>№</th><th>${T('Nəticə', 'Итог')}</th><th>${T('Səbəb', 'Причина')}</th></tr>${r.report.map((x) => `<tr><td>${x.row}</td><td>${esc(x.no)}</td><td><span class="tag ${outcome[x.outcome][2]}">${outcome[x.outcome][r.dry ? 0 : 1]}</span></td><td>${x.errors.map((e) => esc(e[ctx.lang])).join(' ')}</td></tr>`).join('')}</table></div>` : ''}`);
}

/* ---------- admin panel ---------- */
const TABS = [['home', 'Ümumi baxış', 'Обзор'], ['queue', 'Növbə', 'Очередь'], ['reports', 'Şikayətlər', 'Жалобы'], ['listings', 'Elanlar', 'Объявления'], ['users', 'İstifadəçilər', 'Пользователи'], ['agency', 'Agentliklər', 'Агентства'], ['complex', 'Komplekslər', 'Комплексы'], ['developer', 'İnşaatçılar', 'Застройщики'], ['bot', 'Bot', 'Бот'], ['weekly', 'Həftənin elanı', 'Объявление недели']];
const PUBLIC = ['active', 'sold', 'rented', 'expired'];

function catalogForm(ctx, kind, x, data) {
  const T = tr(ctx.lang), about = x.about ?? {};
  const common = `${input('name', T('Ad', 'Название'), 'required', x.name ?? '')}${kind !== 'complex' ? input('phone', T('Telefon', 'Телефон'), 'type="tel"', x.phone ?? '') : ''}${area('aboutAz', T('Haqqında (AZ)', 'Описание (AZ)'), about.az)}${area('aboutRu', T('Haqqında (RU)', 'Описание (RU)'), about.ru)}`;
  const districts = DISTRICTS.map((d) => [d.slug, d[ctx.lang]]);
  const extra = kind === 'agency' ? `${select('district', T('Rayon', 'Район'), districts, x.district)}${input('addressAz', T('Ünvan (AZ)', 'Адрес (AZ)'), '', x.address?.az)}${input('addressRu', T('Ünvan (RU)', 'Адрес (RU)'), '', x.address?.ru)}<label class="check wide"><input type="checkbox" name="verified"${x.verified ? ' checked' : ''}> ${T('Yoxlanılıb (sənədlərini özüm yoxladım)', 'Проверено (я сам проверил документы)')}</label>`
    : kind === 'complex' ? `${select('district', T('Rayon', 'Район'), districts, x.district)}${select('developer', T('İnşaatçı', 'Застройщик'), data.developers.map((d) => [d.id, d.name]), x.developer)}${input('priceFrom', '₼/m²', 'type="number" required', x.priceFrom)}${input('handover', T('Təhvil (İİİİ-AA)', 'Сдача (ГГГГ-ММ)'), 'pattern="\\d{4}-\\d\\d" required', x.handover)}${select('status', T('Status', 'Статус'), Object.keys(COMPLEX_STATUS).map((k) => [k, label(ctx.lang, COMPLEX_STATUS, k)]), x.status)}${input('buildings', T('Korpus', 'Корпуса'), 'type="number"', x.buildings ?? 1)}${input('floors', T('Mərtəbə', 'Этажи'), 'type="number"', x.floors ?? 1)}${input('lat', 'Lat', '', x.lat)}${input('lon', 'Lon', '', x.lon)}${input('layouts', T('Planlar: otaq:min-max; ...', 'Планировки: комнаты:мин-макс; ...'), '', (x.layouts ?? []).map((p) => `${p.rooms}:${p.min}-${p.max}`).join('; '))}<label class="upload wide"><span>${T('Şəkillər', 'Фото')}: ${x.photos?.length ?? 0}</span><input type="file" name="pictures" accept="image/*" multiple></label>` : '';
  return `<form class="post-form" data-form="catalog" data-kind="${kind}" data-id="${esc(x.id ?? '')}"><h3>${x.id ? esc(x.name) : T('Yeni', 'Новая запись')}</h3><div class="post-grid">${common}${extra}</div><div class="post-nav">${x.id ? btn('catalog-remove', T('Sil', 'Удалить'), `${kind}:${x.id}`) : '<span></span>'}<button class="btn primary">${T('Yadda saxla', 'Сохранить')}</button></div></form>`;
}

// What an admin can do with a listing, by its state. Rare and hard-to-undo actions sit under "more".
function decisions(ctx, l, full) {
  const T = tr(ctx.lang), go = { review: T('Yayımla', 'Опубликовать'), returned: T('Yayımla', 'Опубликовать'), closed: T('Yayıma qaytar', 'Вернуть в публикацию'), expired: T('Yayıma qaytar', 'Вернуть в публикацию') }[l.status];
  return `${go ? btn('approve', go, l.id, 'primary') : ''}<a class="btn" href="${ctx.href(ctx.lang, 'elan-ver', { edit: l.id })}">${T('Düzəlt', 'Исправить')}</a>${full ? '' : `<a class="btn" href="${ctx.href(ctx.lang, 'admin', { tab: 'elan', id: l.id })}">${T('Tam bax', 'Открыть')}</a>`}${['review', 'active'].includes(l.status) ? btn('return', T('Qaytar', 'Вернуть'), l.id) : ''}${l.status === 'active' ? btn('close-listing', T('Bağla', 'Закрыть'), l.id) : ''}
<details class="more"><summary>${T('Daha çox', 'Ещё')}</summary><div>${btn('block', T('Nömrəni blokla', 'Заблокировать номер'), l.poster.phone)}${btn('erase-listing', T('Tam sil', 'Удалить совсем'), l.id)}</div></details>`;
}

const finder = (ctx, tab, hint, statuses) => {
  const T = tr(ctx.lang), q = ctx.query;
  return `<form class="finder" data-form="find" data-tab="${tab}" role="search"><input type="search" name="q" value="${esc(q.q ?? '')}" placeholder="${hint}" aria-label="${hint}"><select name="status" aria-label="${T('Status', 'Статус')}">${[['', T('Hamısı', 'Все')], ...statuses].map(([v, t]) => `<option value="${v}"${(q.status ?? '') === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select><button class="btn primary">${T('Axtar', 'Найти')}</button></form>`;
};
function pager(ctx, r) {
  const T = tr(ctx.lang), to = (page) => ctx.href(ctx.lang, 'admin', { ...ctx.query, page });
  return r.pages < 2 ? '' : `<nav class="pager" aria-label="${T('Səhifələr', 'Страницы')}">${r.page > 1 ? `<a class="btn" href="${to(r.page - 1)}">${icon.left}${T('Əvvəlki', 'Назад')}</a>` : '<span></span>'}<span>${r.page} / ${r.pages}</span>${r.page < r.pages ? `<a class="btn" href="${to(r.page + 1)}">${T('Növbəti', 'Дальше')}${icon.right}</a>` : '<span></span>'}</nav>`;
}

// The complete listing as visitors would see it, while it may still be hidden from them.
function fullView(ctx, one) {
  const T = tr(ctx.lang), { listing: l, owner, stats, reports } = one;
  const from = { web: T('sayt', 'сайт'), telegram: 'Telegram', import: 'Excel', excel: 'Excel', seed: T('nümunə', 'пример') }[one.source] ?? one.source;
  const about = `<section class="panel about"><p><span class="tag st-${l.status}">${label(ctx.lang, STATUS, l.status)}</span>${PUBLIC.includes(l.status) ? ` <a href="${ctx.href(ctx.lang, listingPath(l))}">${T('Saytda bax', 'Открыть на сайте')}</a>` : ` ${T('Ziyarətçilər görmür.', 'Посетители не видят.')}`}</p>
${l.reasons?.length ? `<p class="reason">${reasons(ctx, l)}</p>` : ''}${reports.map((r) => `<p class="reason">${T('Şikayət', 'Жалоба')}: ${esc(r.reason)}</p>`).join('')}
<p class="price"><b>${money(ctx.lang, l.price, l.deal)}</b></p>
<table class="facts"><tr><th>${T('Elan verən', 'Автор')}</th><td>${esc(l.poster.name)}, <a href="tel:${esc(l.poster.phone)}">${esc(l.poster.phone)}</a></td></tr>${owner ? `<tr><th>${T('Hesab', 'Аккаунт')}</th><td>${esc(owner.email)}${owner.blocked ? ` (${T('bloklanıb', 'заблокирован')})` : ''}</td></tr>` : ''}<tr><th>${T('Mənbə', 'Источник')}</th><td>${esc(from ?? '')}</td></tr><tr><th>${T('Müddəti', 'Срок')}</th><td>${date(l.expires)}</td></tr><tr><th>${T('Baxış / zəng / WhatsApp', 'Просмотры / звонки / WhatsApp')}</th><td>${stats.views} / ${stats.call} / ${stats.wa}</td></tr></table></section>`;
  const list = [l, ...ctx.data.listings.filter((x) => x.id !== l.id)];
  const { html } = listing({ ...ctx, preview: true, data: { ...ctx.data, listings: list } }, l.id);
  return `${about}${html}<div class="decide">${decisions(ctx, l, true)}</div>`;
}

export function adminPage(ctx) {
  const T = tr(ctx.lang), title = T('Admin panel', 'Админ-панель');
  if (!ctx.me?.admin || !state.admin) return needSignIn(ctx, title);
  const a = state.admin, tab = ctx.query.tab || 'home', found = state.list ?? { items: [], total: 0, page: 1, pages: 1 };
  const badge = { queue: a.counts.queue, reports: a.counts.reports };
  const to = (q) => ctx.href(ctx.lang, 'admin', q);
  const row = (l, actions, note = '') => `<li><a class="thumb" href="${to({ tab: 'elan', id: l.id })}" tabindex="-1" aria-hidden="true">${photo(ctx, l.photos?.[0], '')}</a><div class="grow">${note}<strong><a href="${to({ tab: 'elan', id: l.id })}">${esc(listingTitle(ctx.lang, l))}</a></strong><span class="meta">№${l.id} · ${money(ctx.lang, l.price, l.deal)} · ${date(l.created)}</span><span class="meta">${esc(l.poster.name)} · ${esc(l.poster.phone)}</span><span class="tag st-${l.status}">${label(ctx.lang, STATUS, l.status)}</span>${l.reasons?.length ? `<p class="reason">${reasons(ctx, l)}</p>` : ''}${l.status === 'review' && l.text ? `<p class="meta">${esc(l.text.length > 160 ? l.text.slice(0, 160) + '…' : l.text)}</p>` : ''}</div><div class="mine-actions">${actions}</div></li>`;
  const list = (items, empty) => (items.length ? `<ul class="mine panel-list">${items.join('')}</ul>` : emptyBox(icon.check, empty));
  const canNotify = app.boot.vapid && 'Notification' in window && 'PushManager' in window;
  const notices = canNotify && Notification.permission !== 'granted' ? `<section class="panel notice"><p>${T('Yeni elan və şikayət gələndə bu cihaza bildiriş gəlsin?', 'Присылать уведомления о новых объявлениях и жалобах на это устройство?')}</p>${btn('notify', T('Bildirişləri aç', 'Включить уведомления'), '', 'primary')}</section>` : '';
  const views = {
    home: () => {
      const big = (n, text, q) => `<a class="count${n && q.tab !== 'listings' ? ' on' : ''}" href="${to(q)}"><b>${num(n)}</b><span>${text}</span></a>`;
      const line = (text, k) => `<tr><th>${text}</th><td>${num(a.counts.day[k])}</td><td>${num(a.counts.week[k])}</td></tr>`;
      return `<div class="counts">${big(a.counts.queue, T('yoxlama gözləyir', 'ждут проверки'), { tab: 'queue' })}${big(a.counts.reports, T('açıq şikayət', 'открытых жалоб'), { tab: 'reports' })}${big(a.counts.active, T('yayımda olan elan', 'опубликовано'), { tab: 'listings', status: 'active' })}</div>${notices}
<table class="facts period"><thead><tr><td></td><th scope="col">${T('Bu gün', 'Сегодня')}</th><th scope="col">${T('Son 7 gün', '7 дней')}</th></tr></thead><tbody>${line(T('Yeni elanlar', 'Новые объявления'), 'listings')}${line(T('Yeni hesablar', 'Новые аккаунты'), 'users')}${line(T('Elana baxışlar', 'Просмотры объявлений'), 'views')}${line(T('Zəng düyməsi', 'Нажатия «Позвонить»'), 'call')}${line(T('WhatsApp düyməsi', 'Нажатия WhatsApp'), 'wa')}</tbody></table>
<p class="meta">${T('Yalnız saytın öz bazasındakı saylar, Bakı vaxtı ilə. Nümunə elanlar sayılmır.', 'Только данные нашей базы, по бакинскому времени. Примеры не учитываются.')}</p>`;
    },
    queue: () => `${list(a.queue.map((l) => row(l, decisions(ctx, l))), T('Növbə boşdur.', 'Очередь пуста.'))}${a.counts.queue > a.queue.length ? `<p class="meta">${T(`Ən köhnə ${a.queue.length} elan göstərilir, cəmi ${a.counts.queue}.`, `Показаны ${a.queue.length} самых старых из ${a.counts.queue}.`)}</p>` : ''}`,
    reports: () => list(a.reports.map((r) => (r.listing ? row(r.listing, `${btn('report-done', T('Baxıldı', 'Рассмотрено'), r.id, 'primary')}${decisions(ctx, r.listing).replace('btn primary', 'btn')}`, `<p class="reason">${T('Şikayət', 'Жалоба')}: ${esc(r.reason)}</p>`) : `<li><div class="grow"><strong>№${r.listing_id}</strong><p class="reason">${esc(r.reason)}</p></div><div class="mine-actions">${btn('report-done', T('Baxıldı', 'Рассмотрено'), r.id, 'primary')}</div></li>`)), T('Şikayət yoxdur.', 'Жалоб нет.')),
    listings: () => `${finder(ctx, 'listings', T('Elan №, telefon, ad və ya ünvan', '№, телефон, имя или адрес'), Object.keys(STATUS).map((k) => [k, label(ctx.lang, STATUS, k)]))}<p class="meta">${T('Tapıldı', 'Найдено')}: <b data-total>${found.total}</b></p>${list(found.items.map((l) => row(l, decisions(ctx, l))), T('Uyğun elan tapılmadı.', 'Ничего не найдено.'))}${pager(ctx, found)}`,
    users: () => `${finder(ctx, 'users', T('№, telefon, ad və ya e-poçt', '№, телефон, имя или почта'), [['active', T('Aktiv', 'Активные')], ['blocked', T('Bloklanıb', 'Заблокированы')], ['owner', T('Sahiblər', 'Собственники')], ['agency', T('Agentliklər', 'Агентства')], ['admin', T('Adminlər', 'Администраторы')]])}<p class="meta">${T('Tapıldı', 'Найдено')}: <b data-total>${found.total}</b></p>
${list(found.items.map((u) => `<li><div class="grow"><strong>${esc(u.name)}</strong><span class="meta">№${u.id} · ${esc(u.email)}${u.phone ? ` · ${esc(u.phone)}` : ''}</span><span class="meta">${u.admin ? 'admin' : u.kind === 'agency' ? T('agentlik', 'агентство') : T('sahib', 'собственник')} · ${date(u.created)} · <a href="${to({ tab: 'listings', q: u.email })}">${T(`${u.listings} elan`, `объявлений: ${u.listings}`)}</a></span>${u.blocked ? `<span class="tag st-closed">${T('Bloklanıb', 'Заблокирован')}</span>` : ''}</div>${u.admin ? '' : `<div class="mine-actions">${btn(u.blocked ? 'user-unblock' : 'user-block', u.blocked ? T('Blokdan çıxar', 'Разблокировать') : T('Blokla', 'Заблокировать'), u.id)}${btn('erase-user', T('Tam sil', 'Удалить совсем'), u.id)}</div>`}</li>`), T('Uyğun hesab tapılmadı.', 'Ничего не найдено.'))}${pager(ctx, found)}
<h2>${T('Bloklanmış nömrələr', 'Заблокированные номера')}</h2><form class="post-form narrow" data-form="block"><div class="post-grid">${input('phone', T('Telefon', 'Телефон'), 'type="tel" required')}${input('reason', T('Səbəb', 'Причина'))}</div><div class="post-nav"><span></span><button class="btn">${T('Blokla', 'Заблокировать')}</button></div></form>${list(a.blocked.map((b) => `<li><div class="grow"><strong>${esc(b.phone)}</strong><span class="meta">${esc(b.reason ?? '')}</span></div><div class="mine-actions">${btn('unblock', T('Blokdan çıxar', 'Разблокировать'), b.phone)}</div></li>`), T('Bloklanan nömrə yoxdur.', 'Нет заблокированных номеров.'))}`,
    bot: () => `<section class="panel switch-row"><div><h2 id="manual-t">${T('Bütün elanları əvvəlcə mən təsdiq edim', 'Сначала я подтверждаю все объявления')}</h2><p class="meta">${a.manual ? T('Açıqdır: botdan keçən hər elan da növbəyə düşür və siz «Yayımla» deyənə qədər görünmür.', 'Включено: даже прошедшие бота объявления ждут вашего решения.') : T('Bağlıdır: botdan keçən elan dərhal yayımlanır, yalnız şübhəli elanlar sizə gəlir.', 'Выключено: прошедшие бота объявления публикуются сразу, к вам приходят только спорные.')}</p></div><button type="button" class="switch" role="switch" aria-checked="${a.manual}" aria-labelledby="manual-t" data-acc="manual" data-id="${a.manual ? '' : 1}"><i></i></button></section>
<section class="panel"><h2>${T('Bildirişlər', 'Уведомления')}</h2><p class="meta">${T('Növbəyə elan və ya şikayət düşəndə gəlir. 15 dəqiqədə ən çoxu bir bildiriş, içində ümumi say.', 'Приходят, когда появляется объявление на проверку или жалоба. Не чаще одного за 15 минут, с общим числом.')}</p>
<p>${!canNotify ? T('Bu brauzer və ya server bildiriş göstərə bilmir.', 'Этот браузер или сервер не поддерживает уведомления.') : btn('notify', T('Bu cihazda bildirişləri aç', 'Включить на этом устройстве'), '', 'primary')}</p>
<p>${!a.telegram.on ? T('Telegram: bot açarı hələ əlavə olunmayıb.', 'Telegram: ключ бота ещё не добавлен.') : a.telegram.linked ? `${T('Telegram qoşulub.', 'Telegram подключён.')} ${btn('telegram-off', T('Ayır', 'Отключить'))}` : `${T('Telegram-a qoşmaq üçün botumuza bu mesajı yazın', 'Чтобы подключить Telegram, отправьте нашему боту')}: <code>/admin ${esc(a.telegram.code)}</code>`}</p></section>
<h2>${T('Botun hədləri', 'Пороги бота')}</h2><form class="post-form narrow" data-form="settings"><div class="post-grid">${[['perDay', T('Bir nömrədən gündə elan', 'Объявлений с номера в день')], ['expireDays', T('Elanın müddəti, gün', 'Срок объявления, дней')], ['queueLow', T('Növbə: adi qiymətin bu qatından ucuz', 'Проверка: дешевле обычной цены в')], ['queueHigh', T('Növbə: bu qatından baha', 'Проверка: дороже в')], ['rejectLow', T('Rədd: bu qatından ucuz', 'Отказ: дешевле в')], ['rejectHigh', T('Rədd: bu qatından baha', 'Отказ: дороже в')], ['textSame', T('Mətn oxşarlığı (0-1)', 'Схожесть текста (0-1)')]].map(([k, t]) => input(k, t, 'type="number" step="0.01" min="0.01" required', a.bot[k])).join('')}</div><div class="post-nav"><span></span><button class="btn primary">${T('Yadda saxla', 'Сохранить')}</button></div></form>`,
    weekly: () => {
      const { chosen } = a;
      return `<p class="lead">${T('Yalnız sahibinin razılıq verdiyi elanlar. Heç nə avtomatik paylaşılmır: hər paylaşım üçün sizin razılığınız lazımdır.', 'Только объявления с согласия автора. Ничего не публикуется автоматически: каждая публикация требует вашего решения.')}</p>
${chosen ? `<section class="result publish weekly"><h2>№${chosen.id}: ${esc(listingTitle(ctx.lang, chosen))}</h2><p>${btn('video', T('Video və şəkil hazırla', 'Сделать видео и картинку'), chosen.id, 'primary')} ${btn('weekly', T('Seçimi ləğv et', 'Отменить выбор'), '')}</p><div class="post-grid">${['az', 'ru'].map((g) => `<label class="wide"><span>${T('Mətn', 'Подпись')} ${g.toUpperCase()}</span><textarea rows="5" readonly data-caption="${g}">${esc(postText(chosen, g, app.boot.base || location.origin))}</textarea></label>`).join('')}</div></section>` : ''}
${list(a.candidates.map((l) => row(l, `<span class="meta">${T('xal', 'балл')} ${l.score}</span>${l.id === a.weekly ? `<b>${T('Seçilib', 'Выбрано')}</b>` : btn('weekly', T('Seç', 'Выбрать'), l.id)}`)), T('Razılıq verən elan hələ yoxdur.', 'Пока нет объявлений с согласием.'))}`;
    },
  };
  for (const kind of ['agency', 'complex', 'developer']) views[kind] = () => {
    const items = a.catalog[kind === 'agency' ? 'agencies' : kind === 'complex' ? 'complexes' : 'developers'];
    const edit = items.find((x) => x.id === ctx.query.id);
    return `<div class="chips links">${items.map((x) => `<a href="${ctx.href(ctx.lang, 'admin', { tab: kind, id: x.id })}">${esc(x.name)}${x.verified ? ' ✓' : ''}</a>`).join('')}<a href="${ctx.href(ctx.lang, 'admin', { tab: kind })}">+ ${T('Yeni', 'Новая')}</a></div>${catalogForm(ctx, kind, edit ?? {}, a.catalog)}`;
  };
  if (tab === 'elan' && state.one) return { ...page(title, ''), html: `<div class="full-view"><a class="btn back-link" href="${to({ tab: PANEL_BACK.includes(state.from) ? state.from : 'queue' })}">${icon.left}${T('Panelə qayıt', 'Назад в панель')}</a>${fullView(ctx, state.one)}</div>` };
  const now = views[tab] ? tab : 'home';
  return page(title, `<label class="tab-pick"><span>${T('Bölmə', 'Раздел')}</span><select data-tab-pick>${TABS.map(([k, az, ru]) => `<option value="${k}"${k === now ? ' selected' : ''}>${T(az, ru)}${badge[k] ? ` (${badge[k]})` : ''}</option>`).join('')}</select></label>
<nav class="tabs panel-tabs">${TABS.map(([k, az, ru]) => `<a href="${to({ tab: k })}"${k === now ? ' aria-current="page"' : ''}>${T(az, ru)}${badge[k] ? ` <b>${badge[k]}</b>` : ''}</a>`).join('')}</nav>${views[now]()}`);
}
const PANEL_BACK = ['queue', 'reports', 'listings', 'weekly'];

// A listing the panel has on screen, wherever it came from.
const known = (id) => [state.one?.listing, ...(state.admin?.queue ?? []), ...(state.admin?.reports ?? []).map((r) => r.listing), ...(state.list?.items ?? []), state.admin?.chosen, ...(state.admin?.candidates ?? [])].find((l) => l?.poster && l.id === +id);

// The normal posting form, filled in with somebody's listing.
const toDraft = (l) => ({ ...blank(), ...l, price: l.price || '', area: l.area || '', sot: l.sot || '', rooms: l.rooms || '', floor: l.floor || '', floors: l.floors || '', land: l.land ?? { boundary: [] }, complex: l.complex ?? '', text: l.text ?? l.desc?.az ?? l.desc ?? '', textRu: l.desc?.ru ?? '', photos: [...(l.photos ?? [])], hashes: [...(l.hashes ?? [])], kind: l.poster.kind, name: l.poster.name, phone: l.poster.phone, id: l.id, step: 0, agree: false });
export const editDraft = async (id) => ({ ...toDraft((await api('admin/listing/' + id)).listing), editing: true });

/* ---------- dialogs ---------- */
function dialog(html) {
  document.querySelector('dialog.modal')?.remove();
  const d = document.createElement('dialog');
  d.className = 'modal';
  d.innerHTML = `<button type="button" class="x" aria-label="${tr(app.ctx().lang)('Bağla', 'Закрыть')}">${icon.x}</button>${html}`;
  document.body.append(d);
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.x')) d.close(); });
  d.addEventListener('close', () => d.remove());
  d.showModal();
  return d;
}
const save = (d, blob, name, T) => {
  const url = URL.createObjectURL(blob), file = new File([blob], name, { type: blob.type });
  const box = d.querySelector('.out');
  box.innerHTML = `${blob.type.startsWith('video') ? `<video src="${url}" controls playsinline muted></video>` : `<img src="${url}" alt="">`}<p class="actions"><a class="btn primary" href="${url}" download="${name}">${T('Yüklə', 'Скачать')}</a>${navigator.canShare?.({ files: [file] }) ? `<button type="button" class="btn share">${T('Paylaş', 'Поделиться')}</button>` : ''}</p>`;
  box.querySelector('.share')?.addEventListener('click', () => navigator.share({ files: [file] }).catch(() => {}));
};

export function videoDialog(l) {
  const ctx = app.ctx(), T = tr(ctx.lang), can = !!videoType();
  const d = dialog(`<h2>${T('Elandan video', 'Видео из объявления')}</h2><p class="meta">${can ? T('Şəkilləriniz, qiymət və ünvanla qısa şaquli video. Brauzerinizdə hazırlanır, musiqisiz.', 'Короткое вертикальное видео из ваших фото с ценой и районом. Создаётся в браузере, без музыки.') : T('Bu brauzer video yaza bilmir. Əvəzinə hekayə üçün şəkil hazırlaya bilərsiniz.', 'Этот браузер не умеет записывать видео. Можно сделать картинку для сторис.')}</p>
<p class="actions">${can ? `<button type="button" class="btn primary make-video">${T('Video hazırla', 'Сделать видео')}</button>` : ''}<button type="button" class="btn make-still">${T('Hekayə şəkli', 'Картинка для сторис')}</button></p><progress max="1" value="0" hidden></progress><div class="out"></div>`);
  const bar = d.querySelector('progress');
  const run = async (button, work) => {
    button.disabled = true;
    try { await work(); } catch (e) { d.querySelector('.out').textContent = e.message === 'noPhotos' ? T('Elanda şəkil yoxdur.', 'В объявлении нет фото.') : T('Hazırlamaq alınmadı.', 'Не удалось подготовить.'); }
    button.disabled = false; bar.hidden = true;
  };
  d.querySelector('.make-video')?.addEventListener('click', (e) => run(e.target, async () => { bar.hidden = false; const v = await makeVideo(l, ctx.lang, { asset: '/', progress: (p) => (bar.value = p) }); save(d, v.blob, `unvanim-${l.id}.${v.ext}`, T); }));
  d.querySelector('.make-still').addEventListener('click', (e) => run(e.target, async () => save(d, await still(l, ctx.lang, '/'), `unvanim-${l.id}.png`, T)));
}

export function reportDialog(id) {
  const T = tr(app.ctx().lang);
  const d = dialog(`<h2>${T('Şikayət', 'Жалоба')}</h2><form><label><span>${T('Nə səhvdir?', 'Что не так?')}</span><textarea name="reason" rows="4" required minlength="3" maxlength="300"></textarea></label><p class="actions"><button class="btn primary">${T('Göndər', 'Отправить')}</button></p></form>`);
  d.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try { await api('report', { id, reason: e.target.reason.value }); d.close(); app.toast(T('Şikayət admin növbəsinə göndərildi.', 'Жалоба отправлена администратору.')); }
    catch (err) { fail(err); }
  });
}

// "Are you sure?" in our own window; the promise is true only for the button.
function ask(title, text, yes, danger = true) {
  const d = dialog(`<h2>${title}</h2><p>${text}</p><p class="actions"><button type="button" class="btn ${danger ? 'danger' : 'primary'}" data-yes>${yes}</button><button type="button" class="btn" data-no>${tr(app.ctx().lang)('Ləğv et', 'Отмена')}</button></p>`);
  return new Promise((done) => {
    d.querySelector('[data-yes]').addEventListener('click', () => { done(true); d.close(); });
    d.querySelector('[data-no]').addEventListener('click', () => d.close());
    d.addEventListener('close', () => done(false));
  });
}

// Ready reasons are stored as codes, so the owner reads them in their own language.
const ASK = ['askPhotos', 'askPrice', 'askAddress', 'askText', 'askAds', 'askTwice'];
function returnDialog(id) {
  const { lang } = app.ctx(), T = tr(lang), l = known(id);
  const d = dialog(`<h2>${T('Niyə qaytarılır?', 'Почему возвращаем?')}</h2>${l ? `<p class="meta">№${l.id} · ${esc(listingTitle(lang, l))}</p>` : ''}<form><div class="ready">${ASK.map((c) => `<label class="check"><input type="checkbox" name="code" value="${c}"><span>${esc(message(lang, c))}</span></label>`).join('')}</div><label><span>${T('Öz sözünüzlə (istəyə görə)', 'Своими словами (необязательно)')}</span><textarea name="own" rows="3" maxlength="300"></textarea></label><p class="actions"><button class="btn primary" disabled>${T('Sahibinə qaytar', 'Вернуть автору')}</button></p></form>`);
  const form = d.querySelector('form'), button = form.querySelector('button');
  const read = () => { const f = new FormData(form); return [...f.getAll('code'), f.get('own').trim()].filter(Boolean); };
  form.addEventListener('input', () => { button.disabled = !read().length; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); button.disabled = true;
    try { await act('admin/listing', { id, action: 'return', reasons: read() }); d.close(); app.toast(T('Elan sahibinə qaytarıldı.', 'Объявление возвращено автору.')); }
    catch (err) { fail(err); button.disabled = false; }
  });
}

// Permanent, so the admin types the e-mail of the account or the number of the listing first.
function eraseDialog(kind, x) {
  const T = tr(app.ctx().lang), user = kind === 'user', expect = user ? x.email : String(x.id);
  const what = user
    ? T('Hesab, onun bütün elanları, şəkilləri, girişləri və bildiriş abunəlikləri silinəcək.', 'Будут удалены аккаунт, все его объявления, фото, входы и подписки на уведомления.') + (x.agency_id ? ' ' + T('Bu, agentliyin son hesabıdırsa, agentliyin səhifəsi və bütün elanları da silinəcək.', 'Если это последний аккаунт агентства, удалятся и его страница, и все его объявления.') : '')
    : T('Elan, onun şəkilləri, statistikası və şikayətləri silinəcək.', 'Будут удалены объявление, его фото, статистика и жалобы.');
  const d = dialog(`<h2>${user ? T('Hesabı tam sil', 'Удалить аккаунт совсем') : T('Elanı tam sil', 'Удалить объявление совсем')}</h2><p><strong>${esc(user ? x.name : listingTitle(app.ctx().lang, x))}</strong></p><p>${what} ${T('Geri qaytarmaq olmur.', 'Вернуть будет нельзя.')}</p>
<form><label><span>${user ? T('Təsdiq üçün e-poçtu yazın', 'Для подтверждения введите почту') : T('Təsdiq üçün elanın nömrəsini yazın', 'Для подтверждения введите номер объявления')}: <b>${esc(expect)}</b></span><input name="confirm" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><p class="actions"><button class="btn danger" disabled>${T('Həmişəlik sil', 'Удалить навсегда')}</button></p></form>`);
  const form = d.querySelector('form'), button = form.querySelector('button');
  form.addEventListener('input', () => { button.disabled = form.confirm.value.trim().toLowerCase() !== expect.toLowerCase(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); button.disabled = true;
    try {
      const r = await api('admin/erase-' + kind, { id: x.id, confirm: form.confirm.value });
      d.close();
      if (state.one && app.ctx().query.tab === 'elan') app.go('admin', { tab: state.from || 'queue' }); else { await app.refresh(); app.show(true); }
      app.toast(T(`Silindi. Elan: ${r.listings}, şəkil: ${r.photos}.`, `Удалено. Объявлений: ${r.listings}, фото: ${r.photos}.`));
    } catch (err) { fail(err); button.disabled = false; }
  });
}

/* ---------- notifications ---------- */
export async function subscribe(query) {
  const key = app.boot.vapid;
  if (!key || !('serviceWorker' in navigator) || !('PushManager' in window)) return false;
  if ((await Notification.requestPermission()) !== 'granted') return false;
  const reg = await navigator.serviceWorker.ready;
  const bytes = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes }));
  await api('push', { endpoint: sub.endpoint, query, lang: app.ctx().lang });
  return true;
}

/* ---------- sending a listing ---------- */
async function upload(dataUrl, hash) {
  const blob = await (await fetch(dataUrl)).blob();
  return api('photos', blob, { raw: true, headers: { 'content-type': blob.type, 'x-hash': hash ?? '' } });
}
export async function submitListing(draft) {
  for (let i = 0; i < draft.photos.length; i++) {
    if (typeof draft.photos[i] === 'string' && draft.photos[i].startsWith('data:')) { draft.photos[i] = (await upload(draft.photos[i], draft.hashes[i])).url; app.saveDraft(); }
  }
  return api(draft.id ? 'listings/' + draft.id : 'listings', draft, { method: draft.id ? 'PUT' : 'POST' });
}

/* ---------- events ---------- */
async function uploadAll(files, note) {
  const out = {};
  let i = 0;
  for (const file of files) {
    note.textContent = `${++i}/${files.length}: ${file.name}`;
    const p = await preparePhoto(file, 1200);
    out[file.name] = (await upload(p.url, p.hash)).key;
  }
  note.textContent = '';
  return out;
}
async function runImport(dry) {
  const im = state.import;
  if (!im.rows) return app.toast(tr(app.ctx().lang)('Əvvəlcə Excel faylını seçin.', 'Сначала выберите файл Excel.'));
  im.report = await api('import', { rows: im.rows, photos: im.photos, dry });
  if (!dry) await app.refresh();
  app.show(true);
}

function download(blob, name) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const ACTIONS = {
  logout: async () => { await api('logout', {}); await app.refresh(); app.go('daxil-ol'); },
  notify: async () => { const T = tr(app.ctx().lang); app.toast((await subscribe(null)) ? T('Bildirişlər açıldı.', 'Уведомления включены.') : T('Bu cihazda bildiriş açılmadı.', 'Не удалось включить уведомления.')); },
  edit: (id) => app.edit(toDraft(state.me.listings.find((x) => x.id === +id))),
  renew: (id) => act(`listings/${id}/renew`, {}), done: (id) => act(`listings/${id}/done`, {}), close: (id) => act(`listings/${id}/close`, {}),
  approve: async (id) => { await act('admin/listing', { id, action: 'approve' }); app.toast(tr(app.ctx().lang)('Elan yayımlandı.', 'Объявление опубликовано.')); },
  return: (id) => returnDialog(+id),
  'close-listing': async (id) => { const T = tr(app.ctx().lang); if (await ask(T('Elan bağlansın?', 'Закрыть объявление?'), T('Saytda görünməyəcək, sonra yayıma qaytara bilərsiniz.', 'Оно исчезнет с сайта, позже его можно вернуть.'), T('Bağla', 'Закрыть'), false)) return act('admin/listing', { id, action: 'close' }); },
  block: async (phone) => { const T = tr(app.ctx().lang); if (await ask(T('Nömrə bloklansın?', 'Заблокировать номер?'), T(`${esc(phone)}: bu nömrənin bütün elanları bağlanacaq.`, `${esc(phone)}: все объявления с этим номером закроются.`), T('Blokla', 'Заблокировать'))) return act('admin/block', { phone }); },
  manual: async (on) => { const T = tr(app.ctx().lang); await act('admin/manual', { on: !!on }); app.toast(on ? T('Bundan sonra hər elan əvvəlcə sizə gələcək.', 'Теперь каждое объявление сначала приходит к вам.') : T('Botdan keçən elanlar dərhal yayımlanacaq.', 'Прошедшие бота объявления публикуются сразу.')); },
  'telegram-off': () => act('admin/telegram-off', {}),
  unblock: (phone) => act('admin/unblock', { phone }),
  'report-done': (id) => act('admin/report', { id }),
  'user-block': (id) => act('admin/user', { id, blocked: true }), 'user-unblock': (id) => act('admin/user', { id, blocked: false }),
  'erase-user': (id) => eraseDialog('user', state.list.items.find((u) => u.id === +id)), 'erase-listing': (id) => eraseDialog('listing', known(id)),
  weekly: (id) => act('admin/weekly', { id: id || null }),
  video: (id) => videoDialog(known(id)),
  'catalog-remove': async (ref) => { const [kind, id] = ref.split(':'); const T = tr(app.ctx().lang); if (!(await ask(T('Silinsin?', 'Удалить?'), T('Bu səhifə saytdan silinəcək.', 'Эта страница исчезнет с сайта.'), T('Sil', 'Удалить')))) return; await act('admin/catalog', { kind, remove: true, data: { id, name: id } }); app.go('admin', { tab: kind }); },
  template: () => download(writeXlsx([HEADERS, ['1', 'Mənzil', 'Satış', 'Yasamal', 'İnşaatçılar metrosu yaxınlığı', '', '65', '2', '145000', 'Çıxarış', 'Nümunə sətir: öz mətninizi yazın.', 'Пример строки: напишите свой текст.', '+994 50 123 45 67', 'Ad', '1-1.jpg; 1-2.jpg']]), 'unvanim-sablon.xlsx'),
  'check-import': () => runImport(true), 'run-import': () => runImport(false),
};
async function act(path, body) { await api(path, body); await app.refresh(); app.show(true); }

const FORMS = {
  login: (v) => signInWith('login', v), register: (v) => signInWith('register', v),
  find: (v, form) => app.go('admin', Object.fromEntries(Object.entries({ tab: form.dataset.tab, q: v.q.trim(), status: v.status }).filter(([, x]) => x))),
  agent: (v) => act('agency/agents', v), block: (v) => act('admin/block', v), settings: (v) => act('admin/settings', v),
  catalog: async (v, form) => {
    const { kind } = form.dataset, ctx = app.ctx();
    const list = state.admin.catalog[kind === 'agency' ? 'agencies' : kind === 'complex' ? 'complexes' : 'developers'];
    const old = list.find((x) => x.id === form.dataset.id) ?? {};
    const id = old.id ?? (slugify(v.name) || 'x' + Date.now().toString(36));
    const data = { ...old, id, name: v.name.trim(), about: { az: v.aboutAz, ru: v.aboutRu } };
    if (kind !== 'complex') data.phone = v.phone;
    if (kind === 'agency') Object.assign(data, { district: v.district, address: { az: v.addressAz, ru: v.addressRu }, verified: !!v.verified, agents: old.agents ?? [] });
    if (kind === 'complex') {
      const files = [...form.elements.pictures.files];
      const keys = files.length ? Object.values(await uploadAll(files, form.querySelector('h3'))).map((k) => '/media/' + k) : [];
      Object.assign(data, { district: v.district, developer: v.developer, priceFrom: +v.priceFrom, handover: v.handover, status: v.status, buildings: +v.buildings, floors: +v.floors, lat: +v.lat || district(v.district).lat, lon: +v.lon || district(v.district).lon, metro: old.metro ?? '', phone: old.phone ?? '', photos: [...(old.photos ?? []), ...keys], layouts: v.layouts.split(';').map((s) => s.match(/(\d+)\s*:\s*(\d+)\s*-\s*(\d+)/)).filter(Boolean).map((m) => ({ rooms: +m[1], min: +m[2], max: +m[3] })) });
    }
    await act('admin/catalog', { kind, data });
    app.go('admin', { tab: kind, id });
    app.toast(tr(ctx.lang)('Yadda saxlanıldı.', 'Сохранено.'));
  },
};
async function signInWith(route, v) {
  await api(route, v);
  await app.refresh();
  app.go(app.ctx().query.next === 'elan-ver' ? 'elan-ver' : 'kabinet');
}

function bind() {
  const root = document.getElementById('app');
  root.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-acc]');
    if (!el || el.disabled) return;
    el.disabled = true;
    try { await ACTIONS[el.dataset.acc]?.(el.dataset.id); } catch (err) { fail(err); }
    el.disabled = false;
  });
  root.addEventListener('submit', async (e) => {
    const form = e.target.closest('form'), handler = FORMS[form?.dataset.form];
    if (!handler) return;
    e.preventDefault();
    const button = form.querySelector('button:not([type="button"])');
    if (button) button.disabled = true;
    try { await handler(Object.fromEntries(new FormData(form)), form); } catch (err) { fail(err); }
    if (button) button.disabled = false;
  });
  root.addEventListener('change', async (e) => {
    if (e.target.matches('[data-tab-pick]')) return app.go('admin', { tab: e.target.value });
    if (e.target.matches('form[data-form="find"] select')) return e.target.form.requestSubmit();
    const form = e.target.closest('form[data-form="import"]');
    if (!form) return;
    const im = state.import, T = tr(app.ctx().lang);
    try {
      if (e.target.name === 'sheet') { const file = e.target.files[0]; if (!file) return; im.rows = await readXlsx(await file.arrayBuffer()); im.name = file.name; }
      if (e.target.name === 'pictures') Object.assign(im.photos, await uploadAll([...e.target.files], form.querySelector('#import-progress')));
      im.report = null; app.show(true);
    } catch (err) { err.code ? fail(err) : app.toast(T('Fayl oxunmadı.', 'Файл не прочитан.')); }
  });
}
