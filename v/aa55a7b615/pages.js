// Pages of complexes, realtors, agencies and developers: the admin's lists and access, the owners' own panel and
// the one-time link through which a person gets into it.
import { esc, tr, num, label } from './core.js';
import { icon, avatar, emptyBox } from './views.js';
import { PAGES, PAGE_PATH, OWNED, KIND_NAME, FIELD_ERRORS, filled } from './profile-rules.js';
import { api } from './api.js';
import * as editor from './editor.js';
import { state, page, input, btn, ask, act, dialog, needSignIn, cabinetRow, renewBox, STATUS } from './account.js';

let app;
export function init(hooks) { app = hooks; editor.bind(document.getElementById('app')); }
export const forget = editor.forget;
const LIST = { complex: 'complexes', makler: 'maklers', agency: 'agencies', developer: 'developers' };
export const isPage = (tab) => tab in LIST;
const TEXT = {
  complex: { add: ['Yeni kompleks', 'Новый комплекс'], empty: ['Hələ kompleks yoxdur.', 'Комплексов пока нет.'] },
  makler: { add: ['Yeni makler', 'Новый риелтор'], empty: ['Hələ makler yoxdur.', 'Риелторов пока нет.'] },
  agency: { add: ['Yeni agentlik', 'Новое агентство'], empty: ['Hələ agentlik yoxdur.', 'Агентств пока нет.'] },
  developer: { add: ['Yeni inşaatçı', 'Новый застройщик'], empty: ['Hələ inşaatçı yoxdur.', 'Застройщиков пока нет.'] },
};
const words = (ctx) => (p) => p[ctx.lang === 'ru' ? 1 : 0];
export const pagePath = (kind, id) => `${PAGE_PATH[kind]}/${id}`;
const when = (ctx, v) => { const d = new Date(new Date(v).getTime() + 144e5).toISOString(); return `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}, ${d.slice(11, 16)}`; }; // Baku is always UTC+4

/* ---------- admin: lists ---------- */
function listTab(ctx, kind) {
  const T = tr(ctx.lang), W = words(ctx), a = state.admin, q = (ctx.query.q ?? '').trim().toLocaleLowerCase('az'), show = ctx.query.status ?? '';
  const all = a.catalog[LIST[kind]], to = (o) => ctx.href(ctx.lang, 'admin', { tab: kind, ...o });
  const items = all.filter((x) => (!q || `${x.name} ${x.phone ?? ''} ${x.id}`.toLocaleLowerCase('az').includes(q)) && (!show || (show === 'hidden' ? x.hidden : show === 'demo' ? x.demo : !x.hidden)));
  const row = (x) => {
    const n = a.pages[`${kind}:${x.id}`] ?? {}, own = OWNED.includes(kind), pic = { name: x.name, logo: x.logo ?? x.photo ?? x.cover ?? x.photos?.[0] };
    return `<li${x.hidden ? ' class="off"' : ''}><a class="thumb" href="${to({ id: x.id })}" tabindex="-1" aria-hidden="true">${avatar(ctx, pic)}</a><div class="grow"><strong><a href="${to({ id: x.id })}">${esc(x.name)}</a></strong>
<span class="meta">${[x.phone && esc(x.phone), own && T(`${n.listings?.live ?? 0} elan yayımda`, `объявлений: ${n.listings?.live ?? 0}`), own && (n.people ? T(`girişi olan: ${n.people}`, `с доступом: ${n.people}`) : T('giriş verilməyib', 'доступ не выдан')), T(`${filled(kind, x)}% dolu`, `заполнено ${filled(kind, x)}%`)].filter(Boolean).join(' · ')}</span>
<span class="badges">${x.hidden ? `<span class="tag st-closed">${T('Gizlidir', 'Скрыта')}</span>` : ''}${x.demo ? `<span class="tag sample">${T('Nümunə', 'Пример')}</span>` : ''}${x.verified ? `<span class="tag checked">✓ ${T('Yoxlanılıb', 'Проверено')}</span>` : ''}</span></div>
<div class="mine-actions"><a class="btn primary" href="${to({ id: x.id })}">${T('Redaktə et', 'Изменить')}</a>${own ? `<a class="btn" href="${to({ id: x.id, view: 'access' })}">${T('Giriş ver', 'Дать доступ')}</a>` : ''}
<details class="more"><summary>${T('Daha çox', 'Ещё')}</summary><div>${x.hidden ? '' : `<a class="btn" href="${ctx.href(ctx.lang, pagePath(kind, x.id))}" target="_blank" rel="noopener">${T('Saytda bax', 'Открыть на сайте')}</a>`}${btn(x.hidden ? 'page-show' : 'page-hide', x.hidden ? T('Saytda göstər', 'Показать на сайте') : T('Gizlət', 'Скрыть'), `${kind}:${x.id}`)}${btn('page-delete', T('Sil', 'Удалить'), `${kind}:${x.id}`)}</div></details></div></li>`;
  };
  const opt = [['', T('Hamısı', 'Все')], ['live', T('Saytda', 'На сайте')], ['hidden', T('Gizli', 'Скрытые')], ['demo', T('Nümunə', 'Примеры')]];
  const hint = T('Ad və ya telefon', 'Название или телефон');
  return `<p class="actions"><a class="btn primary" href="${to({ id: 'new' })}">${icon.plus}${W(TEXT[kind].add)}</a></p>
${all.length ? `<form class="finder" data-form="find" data-tab="${kind}" role="search"><input type="search" name="q" value="${esc(ctx.query.q ?? '')}" placeholder="${hint}" aria-label="${hint}"><select name="status" aria-label="${T('Status', 'Статус')}">${opt.map(([v, t]) => `<option value="${v}"${v === show ? ' selected' : ''}>${t}</option>`).join('')}</select><button class="btn primary">${T('Axtar', 'Найти')}</button></form>` : ''}
${items.length ? `<p class="meta">${T('Tapıldı', 'Найдено')}: <b data-total>${items.length}</b></p><ul class="mine panel-list">${items.map(row).join('')}</ul>` : emptyBox(icon.agency, all.length ? T('Uyğun səhifə tapılmadı.', 'Ничего не найдено.') : W(TEXT[kind].empty))}`;
}

/* ---------- admin: one page ---------- */
const savePage = (kind, id) => (data) => api('admin/page', { kind, id, data });
function editTab(ctx, kind) {
  const T = tr(ctx.lang), W = words(ctx), fresh = ctx.query.id === 'new', one = fresh ? null : state.one;
  const back = `<a class="btn back-link" href="${ctx.href(ctx.lang, 'admin', { tab: kind })}">${icon.left}${T('Siyahıya qayıt', 'К списку')}</a>`;
  if (!fresh && !one) return `${back}${emptyBox(icon.agency, T('Bu səhifə tapılmadı.', 'Страница не найдена.'))}`;
  const id = one?.data.id ?? null, x = one?.data ?? {}, own = OWNED.includes(kind), view = fresh ? 'edit' : ctx.query.view ?? 'edit';
  const to = (v) => ctx.href(ctx.lang, 'admin', { tab: kind, id, ...(v === 'edit' ? {} : { view: v }) });
  const views = [['edit', T('Səhifə', 'Страница')], ...(own ? [['access', T('Giriş', 'Доступ')], ['listings', T('Elanlar', 'Объявления')]] : []), ['log', T('Dəyişikliklər', 'Изменения')]];
  let body;
  if (view === 'access' && own) body = accessView(ctx, kind, one);
  else if (view === 'listings' && own) body = listingsView(ctx, kind, one);
  else if (view === 'log') body = one.log.length ? logList(ctx, one.log.map((r) => ({ ...r, kind, page_id: id })), true) : emptyBox(icon.clock, T('Hələ dəyişiklik yoxdur.', 'Изменений пока нет.'));
  else {
    const ed = editor.open(app, { kind, id, data: x, admin: true, lists: state.admin.catalog, save: savePage(kind, id), path: (i) => ctx.href(ctx.lang, pagePath(kind, i)) });
    ed.after = async (out) => { await app.refresh(); if (id == null) app.go('admin', { tab: kind, id: out.id }); else state.one.data = out.data; };
    body = editor.html();
  }
  return `${back}<header class="pg-head"><h2>${id ? esc(x.name) : W(TEXT[kind].add)}</h2>${x.hidden ? `<span class="tag st-closed">${T('Gizlidir', 'Скрыта')}</span>` : ''}${x.demo ? `<span class="tag sample">${T('Nümunə', 'Пример')}</span>` : ''}</header>
${id ? `<nav class="tabs pg-tabs">${views.map(([k, t]) => `<a href="${to(k)}"${k === view ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>` : ''}${body}`;
}

function accessView(ctx, kind, one) {
  const T = tr(ctx.lang), key = `${kind}:${one.data.id}`, link = state.link?.key === key ? state.link : null;
  return `${link ? `<section class="result publish ed-link"><h2>${T('Link hazırdır', 'Ссылка готова')}</h2><p>${T(`Bu linki özünüz <b>${esc(link.email)}</b> sahibinə göndərin (WhatsApp, e-poçt). Sayt heç kimə heç nə göndərmir. Link ${link.days} gün keçərlidir və bir dəfə işləyir. Səhifədən çıxandan sonra bir daha göstərilmir.`, `Отправьте эту ссылку владельцу <b>${esc(link.email)}</b> сами (WhatsApp, почта). Сайт ничего не отправляет. Ссылка действует ${link.days} дней и срабатывает один раз. После ухода со страницы её больше не увидеть.`)}</p>
<div class="ed-line"><input readonly value="${esc(link.link)}" aria-label="${T('Link', 'Ссылка')}">${btn('copy-link', T('Köçür', 'Скопировать'), '', 'primary')}</div></section>` : ''}
<section class="panel"><h2>${T('Giriş ver', 'Дать доступ')}</h2><p class="meta">${T('Bu adam yalnız bu səhifəni və onun elanlarını görəcək. Şifrəni linkdən özü qoyur. E-poçtla artıq hesab varsa, səhifə ona qoşulur.', 'Человек увидит только эту страницу и её объявления. Пароль он задаёт сам по ссылке. Если аккаунт с такой почтой есть, страница добавится к нему.')}</p>
<form class="post-form narrow" data-form="page-invite" data-key="${esc(key)}"><div class="post-grid">${input('email', T('E-poçtu', 'Эл. почта'), 'type="email" required autocomplete="off"')}</div><div class="post-nav"><span></span><button class="btn primary">${T('Link yarat', 'Создать ссылку')}</button></div></form></section>
${one.invites.length ? `<h2>${T('Gözləyən linklər', 'Ожидающие ссылки')}</h2><ul class="mine panel-list">${one.invites.map((v) => `<li><div class="grow"><strong>${esc(v.email)}</strong><span class="meta">${v.reset ? T('Şifrəni yeniləmək üçün', 'Для нового пароля') : T('Giriş üçün', 'Для входа')} · ${T('bitir', 'до')} ${when(ctx, v.expires)}</span></div><div class="mine-actions">${btn('invite-again', T('Yeni link', 'Новая ссылка'), `${key}|${v.email}|${v.reset ? 1 : ''}`)}${btn('invite-cancel', T('Linki ləğv et', 'Отменить ссылку'), `${key}|${v.id}`)}</div></li>`).join('')}</ul>` : ''}
<h2>${T('Girişi olanlar', 'У кого есть доступ')}</h2>${one.members.length ? `<ul class="mine panel-list">${one.members.map((m) => `<li><div class="grow"><strong>${esc(m.name)}</strong><span class="meta">${esc(m.email)}</span></div><div class="mine-actions">${btn('invite-again', T('Şifrə üçün link', 'Ссылка для пароля'), `${key}|${m.email}|1`)}${btn('access-remove', T('Girişi ləğv et', 'Убрать доступ'), `${key}|${m.id}`)}</div></li>`).join('')}</ul>` : emptyBox(icon.user, T('Hələ heç kimə giriş verilməyib.', 'Доступ пока никому не выдан.'))}`;
}
function listingsView(ctx, kind, one) {
  const T = tr(ctx.lang), key = `${kind}:${one.data.id}`, to = (id) => ctx.href(ctx.lang, 'admin', { tab: 'elan', id });
  return `<p class="actions"><a class="btn primary" href="${ctx.href(ctx.lang, 'elan-ver', { page: key })}">${icon.plus}${T('Bu səhifə adından elan ver', 'Объявление от имени этой страницы')}</a></p>${numbers(ctx, one.stats)}
${one.listings.length ? `<ul class="mine panel-list">${one.listings.map((l) => `<li><div class="grow"><strong><a href="${to(l.id)}">№${l.id}</a></strong><span class="meta">${num(l.price)} ₼</span><span class="tag st-${l.status}">${label(ctx.lang, STATUS, l.status)}</span></div><div class="mine-actions"><a class="btn" href="${to(l.id)}">${T('Tam bax', 'Открыть')}</a><a class="btn" href="${ctx.href(ctx.lang, 'elan-ver', { edit: l.id })}">${T('Düzəlt', 'Исправить')}</a></div></li>`).join('')}</ul>` : emptyBox(icon.sale, T('Bu səhifənin elanı yoxdur.', 'У страницы нет объявлений.'))}`;
}

/* ---------- last changes ---------- */
const DID = { create: ['Səhifə yaradıldı', 'Страница создана'], edit: ['Dəyişdirildi', 'Изменена'], hide: ['Gizlədildi', 'Скрыта'], show: ['Saytda göstərildi', 'Показана на сайте'], delete: ['Silindi', 'Удалена'], restore: ['Əvvəlki halı qaytarıldı', 'Возвращён прежний вид'], invite: ['Giriş linki yaradıldı', 'Создана ссылка для доступа'], 'access-on': ['Giriş qəbul edildi', 'Доступ принят'], 'access-off': ['Giriş ləğv edildi', 'Доступ убран'] };
function fieldNames(ctx, kind, keys) {
  const W = words(ctx), T = tr(ctx.lang), names = new Set();
  for (const k of keys ?? []) for (const s of PAGES[kind] ?? []) for (const f of s.fields) if (f.k === k || f.k.startsWith(k + '.')) names.add(f.az ? W([f.az, f.ru]) : T('Texniki məlumat', 'Технические данные'));
  return [...names].slice(0, 6).join(', ');
}
function logList(ctx, items, inside) {
  const T = tr(ctx.lang), W = words(ctx);
  return `<ul class="mine panel-list ed-log">${items.map((r) => { const what = r.action === 'create' ? '' : fieldNames(ctx, r.kind, r.fields); return `<li><div class="grow"><strong>${inside ? '' : `<a href="${ctx.href(ctx.lang, 'admin', { tab: r.kind, id: r.page_id })}">${esc(r.name ?? r.page_id)}</a> · `}${esc(W(DID[r.action] ?? [r.action, r.action]))}</strong><span class="meta">${esc(r.who ?? '')} · ${when(ctx, r.at)}${inside ? '' : ` · ${W(KIND_NAME[r.kind])}`}</span>${what ? `<span class="meta">${esc(what)}</span>` : ''}</div>${r.restorable ? `<div class="mine-actions">${btn('page-restore', T('Əvvəlki halına qaytar', 'Вернуть прежний вид'), r.id)}</div>` : ''}</li>`; }).join('')}</ul>`;
}
export function logTab(ctx) {
  const T = tr(ctx.lang), items = state.list?.items ?? [];
  return `<p class="lead">${T('Səhifələri kim, nə vaxt və necə dəyişib. İstənilən dəyişikliyi geri qaytara bilərsiniz.', 'Кто, когда и что менял на страницах. Любое изменение можно отменить.')}</p>${items.length ? logList(ctx, items) : emptyBox(icon.clock, T('Hələ dəyişiklik yoxdur.', 'Изменений пока нет.'))}`;
}
export const pagesTab = (ctx, kind) => (ctx.query.id ? editTab(ctx, kind) : listTab(ctx, kind));

// Whose listing it is, and the form that gives it to somebody else.
export const ownerOptions = (ctx, cur, first) => { const c = state.admin.catalog, W = words(ctx); return `${first}${OWNED.map((k) => (c[LIST[k]].length ? `<optgroup label="${W(KIND_NAME[k])}">${c[LIST[k]].map((x) => `<option value="${k}:${esc(x.id)}"${cur === `${k}:${x.id}` ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>` : '')).join('')}`; };
export function ownerForm(ctx, one) {
  const T = tr(ctx.lang), cur = one.page?.key ?? '';
  return `<details class="panel ed-owner"><summary>${T('Elanı başqasına keçir', 'Передать объявление другому')}</summary><form class="post-form" data-form="listing-owner" data-id="${one.listing.id}"><div class="post-grid"><label class="wide"><span>${T('Elan kimindir', 'Чьё объявление')}</span><select name="page" data-owner>${ownerOptions(ctx, cur, `<option value="">${T('Şəxsi elan (adını aşağıda yazın)', 'Частное лицо (укажите ниже)')}</option>`)}</select></label>
<div class="wide post-grid" data-person${cur ? ' hidden' : ''}>${input('name', T('Ad', 'Имя'), 'maxlength="60"', cur ? '' : one.listing.poster.name)}${input('phone', T('Telefon', 'Телефон'), 'type="tel"', cur ? '' : one.listing.poster.phone)}${input('email', T('Hesabının e-poçtu (varsa)', 'Почта его аккаунта (если есть)'), 'type="email"', cur ? '' : one.owner?.email ?? '')}</div></div><div class="post-nav"><span></span><button class="btn primary">${T('Keçir', 'Передать')}</button></div></form></details>`;
}

/* ---------- own panel ---------- */
export function numbers(ctx, s) {
  const T = tr(ctx.lang);
  return !s ? '' : `<div class="counts own"><div class="count"><b>${num(s.views)}</b><span>${T('baxış', 'просмотров')}</span></div><div class="count"><b>${num(s.call)}</b><span>${T('zəng düyməsi', 'нажатий «Позвонить»')}</span></div><div class="count"><b>${num(s.wa)}</b><span>WhatsApp</span></div></div><p class="meta">${T(`Səhifə və elanlar üzrə son ${s.days} gün. Yalnız real saylar, sizin öz baxışlarınız sayılmır.`, `Страница и объявления за последние ${s.days} дней. Только реальные числа, ваши собственные просмотры не считаются.`)}</p>`;
}
export function ownPanel(ctx) {
  const T = tr(ctx.lang), W = words(ctx), { page: p, listings, agents, personal } = state.me, pages = ctx.me.pages ?? [];
  const only = p?.key ?? ctx.query.page ?? '', view = p ? ctx.query.view ?? 'listings' : 'listings', to = (q) => ctx.href(ctx.lang, 'kabinet', q), x = p?.data;
  const pick = pages.length + (personal ? 1 : 0) > 1 ? `<nav class="chips links own-pick" aria-label="${T('Səhifələriniz', 'Ваши страницы')}">${pages.map((o) => `<a href="${to({ page: o.key })}"${o.key === only ? ' aria-current="page"' : ''}>${esc(o.name)}</a>`).join('')}${personal ? `<a href="${to({ page: 'me' })}"${only === 'me' ? ' aria-current="page"' : ''}>${T('Şəxsi elanlarım', 'Мои личные объявления')}</a>` : ''}</nav>` : '';
  const add = `<a class="btn primary" href="${ctx.href(ctx.lang, 'elan-ver', p ? { page: p.key } : {})}">${icon.plus}${T('Yeni elan', 'Новое объявление')}</a>`;
  const tabs = !p ? '' : `<nav class="tabs pg-tabs">${[['listings', `${T('Elanlar', 'Объявления')} <b>${listings.length}</b>`], ['page', T('Səhifəm', 'Моя страница')], ...(p.kind === 'agency' ? [['team', T('Agentlər', 'Агенты')]] : [])].map(([k, t]) => `<a href="${to({ page: p.key, ...(k === 'listings' ? {} : { view: k }) })}"${k === view ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  let body;
  if (view === 'page') {
    const ed = editor.open(app, { kind: p.kind, id: p.id, data: x, admin: false, save: (data) => api('page', { kind: p.kind, id: p.id, data }), path: (i) => ctx.href(ctx.lang, pagePath(p.kind, i)) });
    ed.after = async (out) => { state.me.page.data = out.data; await app.refresh(); };
    body = editor.html();
  } else if (view === 'team') body = `<section class="panel"><h2>${T('Agentlər', 'Агенты')}</h2><p class="meta">${T('Agent öz e-poçtu ilə girir və agentliyin elanlarını idarə edir.', 'Агент входит со своей почтой и ведёт объявления агентства.')}</p><ul class="near">${agents.map((a) => `<li><span>${esc(a.name)}</span><span class="meta">${esc(a.email)}</span></li>`).join('')}</ul></section>
<form class="post-form" data-form="agent"><div class="post-grid">${input('name', T('Agentin adı', 'Имя агента'), 'required')}${input('email', T('E-poçt', 'Эл. почта'), 'type="email" required')}${input('password', T('Müvəqqəti şifrə', 'Временный пароль'), 'type="text" required minlength="8" autocomplete="off"')}</div><div class="post-nav"><span></span><button class="btn">${T('Agent əlavə et', 'Добавить агента')}</button></div></form>`;
  else body = `${p ? numbers(ctx, p.stats) : ''}${renewBox(ctx, listings)}${listings.length ? `<ul class="mine">${listings.map((l) => cabinetRow(ctx, l)).join('')}</ul>` : emptyBox(icon.sale, T('Elanlarınız, onların vəziyyəti və baxış sayı burada olacaq.', 'Здесь будут ваши объявления, их статус и число просмотров.'), add, T('Hələ elan yoxdur', 'Объявлений пока нет'))}`;
  const n = p ? filled(p.kind, x) : 100;
  return page(p ? x.name : ctx.query.page === 'me' ? T('Şəxsi elanlarım', 'Мои личные объявления') : T('Mənim elanlarım', 'Мои объявления'), `${p ? `<p class="lead">${W(KIND_NAME[p.kind])}${x.verified ? ` <span class="tag checked">✓ ${T('Yoxlanılıb', 'Проверено')}</span>` : ''}</p>` : ''}${pick}
<p class="actions">${add}${p?.kind === 'agency' || ctx.me.admin ? `<a class="btn" href="${ctx.href(ctx.lang, 'idxal')}">${T('Excel-dən idxal', 'Импорт из Excel')}</a>` : ''}${p && !x.hidden ? `<a class="btn" href="${ctx.href(ctx.lang, pagePath(p.kind, p.id))}">${T('Saytda bax', 'На сайте')}</a>` : ''}${ctx.me.admin ? `<a class="btn" href="${ctx.href(ctx.lang, 'admin')}">${T('Admin panel', 'Админ-панель')}</a>` : ''}${btn('notify', `${icon.bell}${T('Bildirişləri aç', 'Включить уведомления')}`)}<a class="btn" href="${ctx.href(ctx.lang, 'daxil-ol')}">${icon.user}${esc(ctx.me.name)}</a></p>
${x?.hidden ? `<section class="panel notice"><p>${T('Səhifəniz hazırda saytda görünmür. Redaktə edə bilərsiniz, göstərilməsinə sayt rəhbərliyi qərar verir.', 'Ваша страница сейчас не видна на сайте. Вы можете её редактировать, показ решает администрация сайта.')}</p></section>` : ''}
${p && view === 'listings' && n < 70 ? `<section class="panel notice"><p>${T(`Səhifəniz <b>${n}%</b> doludur. Dolu səhifəyə daha rahat baxılır.`, `Страница заполнена на <b>${n}%</b>. Полную страницу смотреть удобнее.`)}</p><a class="btn" href="${to({ page: p.key, view: 'page' })}">${T('Səhifəni doldur', 'Заполнить страницу')}</a></section>` : ''}${tabs}${body}`);
}

/* ---------- the one-time link ---------- */
export function invitePage(ctx, token) {
  const T = tr(ctx.lang), v = state.invite, title = T('Səhifənizə giriş', 'Доступ к вашей странице');
  if (!v || v.error) return page(title, emptyBox(icon.alert, v?.error === 'tooMany' ? T('Çox cəhd oldu. Bir az sonra yenidən açın.', 'Слишком много попыток. Откройте чуть позже.') : T('Link bir dəfə və 7 gün işləyir. Yenisini sizə bu linki göndərən adamdan istəyin.', 'Ссылка срабатывает один раз и действует 7 дней. Попросите новую у того, кто её прислал.'), `<a class="btn primary" href="${ctx.href(ctx.lang, 'daxil-ol')}">${T('Daxil ol', 'Войти')}</a>`, T('Bu link artıq işləmir', 'Ссылка больше не работает')));
  const kind = words(ctx)(KIND_NAME[v.kind]), pass = (text, how) => input('password', text, `type="password" required minlength="8" autocomplete="${how}"`), hidden = `<input type="hidden" name="token" value="${esc(token)}">`;
  const form = (fields, button, note) => `<p>${note}</p><form class="post-form narrow" data-form="invite">${hidden}<input type="email" name="username" value="${esc(v.email)}" autocomplete="username" hidden><div class="post-grid">${fields}</div><div class="post-nav"><button class="btn primary">${button}</button></div></form>`;
  const body = {
    new: () => form(`${input('name', T('Adınız', 'Ваше имя'), 'required maxlength="60" autocomplete="name"')}${pass(T('Yeni şifrə (ən azı 8 simvol)', 'Новый пароль (минимум 8 символов)'), 'new-password')}`, T('Şifrəni qoy və daxil ol', 'Задать пароль и войти'), T('Adınızı yazın və özünüzə şifrə qoyun. Sonra elə bu e-poçt və şifrə ilə girəcəksiniz.', 'Укажите имя и придумайте пароль. Потом вы будете входить с этой почтой и паролем.')),
    signin: () => form(pass(T('Şifrəniz', 'Ваш пароль'), 'current-password'), T('Daxil ol və səhifəni qoş', 'Войти и добавить страницу'), T('Bu e-poçtla artıq hesabınız var. Şifrənizi yazın, səhifə hesabınıza qoşulacaq.', 'Аккаунт с этой почтой уже есть. Введите пароль, и страница добавится к нему.')),
    ready: () => form('', T('Səhifəni qoş', 'Добавить страницу'), T('Hesabınıza daxil olmusunuz. Səhifəni qoşmaq üçün düyməni basın.', 'Вы уже вошли. Нажмите кнопку, чтобы добавить страницу.')),
    reset: () => form(pass(T('Yeni şifrə (ən azı 8 simvol)', 'Новый пароль (минимум 8 символов)'), 'new-password'), T('Şifrəni dəyiş və daxil ol', 'Сменить пароль и войти'), T('Yeni şifrə qoyun. Köhnə şifrə və açıq girişlər bağlanacaq.', 'Задайте новый пароль. Старый пароль и открытые входы перестанут работать.')),
    google: () => `<p>${T('Bu e-poçtun hesabı Google ilə açılıb. Google ilə daxil olun, sonra bu linki yenidən açın.', 'Аккаунт с этой почтой создан через Google. Войдите через Google и откройте ссылку ещё раз.')}</p>${app.boot.google ? `<p><a class="btn primary" href="/auth/google">${T('Google ilə daxil ol', 'Войти через Google')}</a></p>` : ''}`,
  }[v.mode];
  return page(title, `<section class="acc invite"><p class="meta">${kind}</p><h2>${esc(v.name)}</h2><p class="meta">${esc(v.email)}</p>${body ? body() : ''}</section>`);
}

/* ---------- actions ---------- */
const parts = (ref) => { const [kind, id] = ref.split(':'); return { kind, id }; };
const T2 = () => tr(app.ctx().lang);
const nameOf = ({ kind, id }) => state.admin.catalog[LIST[kind]].find((x) => x.id === id)?.name ?? id;
async function invite(ref, email, reset) {
  const at = parts(ref), out = await api('admin/invite', { ...at, email, reset: !!reset });
  state.link = { key: ref, email: out.email ?? email, link: out.link, days: out.days };
  await app.refresh(); app.show(true);
  document.querySelector('.ed-link')?.scrollIntoView({ block: 'center' });
}
export const ACTIONS = {
  'page-hide': async (ref) => { const T = T2(), at = parts(ref); if (await ask(T('Səhifə gizlədilsin?', 'Скрыть страницу?'), T(`«${esc(nameOf(at))}» saytda görünməyəcək. Elanları qalır. İstənilən vaxt qaytara bilərsiniz.`, `«${esc(nameOf(at))}» исчезнет с сайта. Объявления останутся. Вернуть можно в любой момент.`), T('Gizlət', 'Скрыть'), false)) return act('admin/page-hide', { ...at, hidden: true }); },
  'page-show': (ref) => act('admin/page-hide', { ...parts(ref), hidden: false }),
  'page-delete': (ref) => deleteDialog(parts(ref)),
  'page-restore': async (id) => { const T = T2(); if (!(await ask(T('Əvvəlki hal qaytarılsın?', 'Вернуть прежний вид?'), T('Səhifə bu dəyişiklikdən əvvəlki halına qayıdacaq. Bunu da geri qaytarmaq olar.', 'Страница станет такой, какой была до этого изменения. Это тоже можно отменить.'), T('Qaytar', 'Вернуть'), false))) return; editor.forget(); await act('admin/page-restore', { log: +id }); app.toast(T('Qaytarıldı.', 'Восстановлено.')); },
  'copy-link': async () => { const T = T2(); try { await navigator.clipboard.writeText(state.link.link); app.toast(T('Link kopyalandı.', 'Ссылка скопирована.')); } catch { document.querySelector('.ed-link input')?.select(); app.toast(T('Linki seçdim, özünüz köçürün.', 'Ссылка выделена, скопируйте её.')); } },
  'invite-again': (ref) => { const [key, email, reset] = ref.split('|'); return invite(key, email, reset); },
  'invite-cancel': (ref) => { const [key, id] = ref.split('|'); state.link = null; return act('admin/invite-cancel', { ...parts(key), invite: +id || id }); },
  'access-remove': async (ref) => { const T = T2(), [key, id] = ref.split('|'); if (await ask(T('Giriş ləğv edilsin?', 'Убрать доступ?'), T('Bu adam səhifəni daha idarə edə bilməyəcək və dərhal hesabından çıxarılacaq. Səhifə və elanlar qalır.', 'Человек больше не сможет управлять страницей и сразу выйдет из аккаунта. Страница и объявления останутся.'), T('Ləğv et', 'Убрать'))) return act('admin/access-remove', { ...parts(key), user: +id }); },
  'hide-demo': async (on) => { const T = T2(); await act('admin/hide-demo', { on: !!on }); app.toast(on ? T('Nümunələr saytdan yığışdırıldı.', 'Примеры убраны с сайта.') : T('Nümunələr yenidən görünür.', 'Примеры снова видны.')); },
};
function deleteDialog(at) {
  const T = T2(), n = state.admin.pages[`${at.kind}:${at.id}`]?.listings?.n ?? 0, complexes = at.kind === 'developer' ? state.admin.catalog.complexes.filter((c) => c.developer === at.id) : [];
  if (complexes.length) return void dialog(`<h2>${T('Bu inşaatçını silmək olmur', 'Этого застройщика нельзя удалить')}</h2><p>${T(`Ona bağlı kompleks var: ${esc(complexes.map((c) => c.name).join(', '))}. Əvvəlcə həmin kompleksin inşaatçısını dəyişin.`, `К нему привязаны комплексы: ${esc(complexes.map((c) => c.name).join(', '))}. Сначала укажите у них другого застройщика.`)}</p>`);
  const d = dialog(`<h2>${T('Səhifə silinsin?', 'Удалить страницу?')}</h2><p><b>${esc(nameOf(at))}</b></p>${n ? `<p>${T(`Bu səhifənin ${n} elanı var. Onlarla nə edək?`, `У страницы объявлений: ${n}. Что с ними сделать?`)}</p><label class="check"><input type="radio" name="listings" value="close" checked> <span>${T('Elanlar bağlansın (saytda görünməyəcək, silinmir)', 'Закрыть объявления (исчезнут с сайта, но не удалятся)')}</span></label><label class="check"><input type="radio" name="listings" value="keep"> <span>${T('Elanlar yayımda qalsın, sadəcə bu səhifəyə bağlı olmasın', 'Оставить объявления на сайте без этой страницы')}</span></label>` : `<p>${T('Səhifənin elanı yoxdur.', 'Объявлений у страницы нет.')}</p>`}<p class="meta">${T('Girişi olan adamların girişi də bağlanır. Səhifəni «Son dəyişikliklər»dən qaytarmaq olar.', 'Доступ людей к странице тоже закроется. Страницу можно вернуть в разделе «Последние изменения».')}</p><p class="actions"><button type="button" class="btn danger yes">${T('Sil', 'Удалить')}</button><button type="button" class="btn no">${T('Ləğv et', 'Отмена')}</button></p>`);
  d.querySelector('.no').addEventListener('click', () => d.close());
  d.querySelector('.yes').addEventListener('click', async (e) => {
    e.target.disabled = true;
    try { await api('admin/page-delete', { ...at, listings: d.querySelector('[name=listings]:checked')?.value ?? 'close' }); d.close(); editor.forget(); await app.refresh(); app.go('admin', { tab: at.kind }); app.toast(T('Səhifə silindi.', 'Страница удалена.')); } catch { e.target.disabled = false; app.toast(T('Alınmadı. Yenidən yoxlayın.', 'Не получилось. Повторите.')); }
  });
}
export const FORMS = {
  'page-invite': (v, form) => invite(form.dataset.key, v.email.trim(), false),
  'listing-owner': async (v, form) => { const T = T2(), id = +form.dataset.id; await act('admin/listing-owner', v.page ? { id, page: v.page } : { id, name: v.name, phone: v.phone, email: v.email }); app.toast(T('Elan keçirildi.', 'Объявление передано.')); },
  invite: async (v) => {
    const { kind, id } = state.invite;
    await api('invite', { token: v.token, name: v.name, password: v.password });
    history.replaceState(null, '', app.ctx().href(app.ctx().lang, 'kabinet'));
    await app.refresh(); app.go('kabinet', { page: `${kind}:${id}` });
  },
};
export const fieldError = (ctx, fields) => { const code = Object.values(fields ?? {})[0]; return code ? words(ctx)(FIELD_ERRORS[code] ?? FIELD_ERRORS.choose) : ''; };
