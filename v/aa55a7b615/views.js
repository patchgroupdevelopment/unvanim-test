// Page renderers. Pure string builders, so the browser and the Worker produce the same markup.
import { pageOf, esc, tr, pick, num, priceRange, dec, money, date, label, typeName, district, DISTRICTS, TYPES, DEALS, DOCS, REPAIRS, PURPOSES, UTIL, COMPLEX_STATUS, OWN_PHONE, metroName, townsOf, plainPlace, listingTitle, dealTitle, listingPath, unitPrice, sizeText, isLand } from './core.js';
import { PAGE_PATH } from './profile-rules.js';
import { HAS_BUILD } from './rules.js';
import { filterListings, sortListings, similar, filterComplexes, distances, mortgage } from './logic.js';
import { MEDIA } from './media.js';
import { INFO, infoLinks, infoPage } from './info.js';
import { parseLanding, landingPath, landingList, landingQuery, landingTitle, landingTrail, neighbours, topPages, facts, priceText, placesOf, LAND_TYPES, PLACES } from './landing.js';

export const icon = {
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-9-9c-1.2-2.9.6-6.5 4-6.5 2 0 3.6 1 5 3 1.4-2 3-3 5-3 3.4 0 5.2 3.6 4 6.5-2 4.6-9 9-9 9z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2.2-1-1 .9c-1.2-.5-2-1.4-2.6-2.6l.9-1-1-2.2z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4c0 1-1 2-2 2A17 17 0 0 1 3 6c0-1 1-2 2-2z"/></svg>',
};
// Text for the description tag: whole words, at most max characters. A short text gets the given closing sentence.
export function clip(text, max = 158, more = '') {
  const t = text.length < 90 && more && text.length + more.length + 2 <= max ? `${text.replace(/[.…]?$/, '.')} ${more}` : text;
  return t.length > max ? t.slice(0, max - 1).replace(/[\s,.:;–-]+\S*$/, '') + '…' : t;
}
const nophoto = (ctx) => `<span class="ph ph-none">${tr(ctx.lang)('Şəkil yoxdur', 'Нет фото')}</span>`;
export const src = (ctx, n, w) => `${ctx.asset}img/${n}-${MEDIA[n].s.find((s) => s >= w) ?? MEDIA[n].s.at(-1)}.webp`;
// A photo is either one of our own pictures (number, see media.js) or a URL of an uploaded one.
export function photo(ctx, p, alt, eager, sizes = '(max-width:760px) 100vw, 640px', box = 4 / 3) {
  if (p == null || (typeof p === 'number' && !MEDIA[p])) return nophoto(ctx);
  // true: the first picture of the page; 'eager': also wanted at once; anything else waits, see .pics in style.css.
  const lazy = eager === true ? ' fetchpriority="high"' : eager ? '' : ' loading="lazy"';
  if (typeof p !== 'number') return `<span class="ph"><img src="${esc(p)}" alt="${esc(alt)}"${lazy}></span>`;
  const m = MEDIA[p];
  // object-fit: cover draws a wide picture wider than its box, so ask for that many more pixels.
  const zoom = Math.max(1, m.w / m.h / box);
  if (zoom > 1.02) sizes = sizes.replace(/(\d+)(vw|px)(?=,|$)/g, (_, n, u) => Math.ceil(n * zoom) + u);
  const set = m.s.map((w) => `${ctx.asset}img/${p}-${w}.webp ${w}w`).join(', ');
  return `<span class="ph"><img src="${src(ctx, p, 960)}" srcset="${set}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}"${m.x != null ? ` style="object-position:${m.x}% ${m.y}%"` : ''}${lazy} decoding="async">${m.c ? `<small class="credit">${esc(m.c)}</small>` : ''}</span>`;
}

export const svg = (d, cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${d}</svg>`;
Object.assign(icon, {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.500 4-6.500 8-6.500s7 2 8 6.500"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  sale: svg('<path d="M3 11l9-7 9 7M5 9.500V20h14V9.500"/><path d="M10 20v-6h4v6"/>'),
  rent: svg('<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9M16 16l3-3M13.500 13.500l2.500-2.500"/>'),
  build: svg('<path d="M4 21V4h10v17M14 10h6v11M2 21h20"/><path d="M7 8h4M7 12h4M7 16h4M17 14h.010M17 17h.010"/>'),
  agency: svg('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.800-4 3.200-6 6.500-6s5.700 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .800 3.200 2.600 3.600 5.500"/>'),
  left: svg('<path d="M15 5l-7 7 7 7"/>'),
  right: svg('<path d="M9 5l7 7-7 7"/>'),
  arrow: svg('<path d="M4 12h16M14 6l6 6-6 6"/>'),
  play: svg('<path d="M8 5l12 7-12 7z"/>', 'fill'),
  pause: svg('<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>', 'fill'),
  sound: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9c1.500 1.500 1.500 4.500 0 6M18.500 6.500c3 3 3 8 0 11"/>'),
  muted: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'),
  full: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  share: svg('<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>'),
  map: svg('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'),
  sliders: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  grid: svg('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>'),
  area: svg('<path d="M4 4h16v16H4z"/><path d="M8 16l8-8M8 12v4h4M12 8h4v4"/>'),
  rooms: svg('<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="2"/>'),
  floor: svg('<path d="M4 20h4v-4h4v-4h4V8h4"/>'),
  doc: svg('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>'),
  pin: svg('<path d="M12 21c-4-4.500-6-7.800-6-11a6 6 0 0 1 12 0c0 3.200-2 6.500-6 11z"/><circle cx="12" cy="10" r="2.200"/>'),
  check: svg('<path d="M4 12.500l5 5L20 6.500"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  cal: svg('<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>'),
  camera: svg('<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.500" r="3.500"/>'),
  shield: svg('<path d="M12 3l8 3v6c0 5-3.500 7.800-8 9-4.500-1.200-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'),
  alert: svg('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.010"/>'),
  bell: svg('<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>'),
});
export const TYPE_ICON = {
  menzil: icon.build, ev: icon.sale,
  bag: svg('<path d="M4 20V11l8-6 8 6v9M2 20h20"/><path d="M9 20v-5h6v5"/>'),
  torpaq: svg('<path d="M3 17l9 4 9-4-9-4zM12 13V4l6 3-6 3"/>'),
  ofis: svg('<path d="M3 8h18v12H3zM9 8V4h6v4M3 13h18"/>'),
  obyekt: svg('<path d="M4 10l1.500-6h13L20 10a3 3 0 0 1-5.300 0 3 3 0 0 1-5.400 0A3 3 0 0 1 4 10zM5 13v7h14v-7"/>'),
  qaraj: svg('<path d="M3 20V9l9-5 9 5v11M7 20v-8h10v8M7 15h10"/>'),
};
export const LOGO = '<svg class="mark" viewBox="0 0 92.9 84.2" aria-hidden="true"><path d="M24.456,2.000 L30.706,2.000 L8.250,42.100 L8.250,56.800 L2.000,47.800 L2.000,42.100 Z M37.156,2.000 L43.406,2.000 L20.950,42.100 L20.950,75.088 L14.700,66.088 L14.700,42.100 Z M49.856,2.000 L56.106,2.000 L33.650,42.100 L33.650,82.200 L27.400,82.200 L27.400,42.100 Z M62.556,2.000 L68.806,2.000 L46.350,42.100 L46.350,82.200 L40.100,82.200 L40.100,42.100 Z M84.650,42.100 L90.900,42.100 L71.850,8.082 L68.725,13.663 Z M71.950,42.100 L78.200,42.100 L65.500,19.421 L62.375,25.002 Z M59.250,42.100 L65.500,42.100 L59.150,30.761 L56.025,36.341 Z"/></svg>';

/* ---------- video ---------- */
const poster = (n) => 300 + n;
export const SECONDS = { 1: 29, 2: 25, 3: 26, 4: 27, 5: 27, 6: 25, 7: 53 };
export function player(ctx, n, title, eager) {
  const T = tr(ctx.lang);
  // The poster is a background, not the poster attribute: the small one the card already loaded lies under the
  // large one, so the window is full at once while the rest is still coming. On a listing page the window is
  // further down: its one picture is asked for when the visitor comes near, see watchVideos in app.js.
  const big = src(ctx, poster(n), 960);
  return `<video playsinline preload="none" ${eager ? `style="background:url('${big}') center/contain no-repeat,url('${src(ctx, poster(n), 480)}') center/contain no-repeat #05101d"` : `style="background:#05101d center/contain no-repeat" data-bg="${big}"`} src="${ctx.asset}vid/${n}.mp4" aria-label="${esc(title)}"${eager ? ' autoplay' : ''}></video>
<button type="button" class="v-big" data-action="v-play" aria-label="${T('Videonu oynat', 'Воспроизвести видео')}">${icon.play}</button>
<div class="v-bar"><button type="button" class="v-play" data-action="v-play" aria-label="${T('Oynat və ya dayandır', 'Пуск или пауза')}">${icon.play}${icon.pause}</button>
<input type="range" class="v-seek" min="0" max="1000" value="0" aria-label="${T('Videoda irəli-geri', 'Перемотка')}">
<button type="button" class="v-mute" data-action="v-mute" aria-pressed="false" aria-label="${T('Səsi aç və ya bağla', 'Включить или выключить звук')}">${icon.sound}${icon.muted}</button>
<button type="button" data-action="v-full" aria-label="${T('Tam ekran', 'Во весь экран')}">${icon.full}</button></div>`;
}
const videoCard = (ctx, l) => {
  const T = tr(ctx.lang), title = listingTitle(ctx.lang, l), s = SECONDS[l.video];
  return `<article class="vcard"><button type="button" class="reel v-open" data-action="v-open" data-id="${l.id}" data-v="${l.video}" aria-label="${T('Videoya bax', 'Смотреть видео')}: ${esc(title)}">${photo(ctx, poster(l.video), title, false, '(max-width:767px) 44vw, 230px')}<span class="v-badge">${icon.play}${s ? `<span>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</span>` : ''}</span></button>
<a href="${ctx.href(ctx.lang, listingPath(l))}"><b>${money(ctx.lang, l.price, l.deal)}</b><span>${esc(where(ctx, l))}</span></a></article>`;
};
// Every active listing with a video, in the order of the home row; the video window steps through it.
export const videoList = (ctx) => active(ctx).filter((l) => l.video).sort((a, b) => a.id - b.id);
export function videoWindow(ctx, l) {
  const T = tr(ctx.lang), nav = (d, i, t) => `<button type="button" class="round vm-${d < 0 ? 'prev' : 'next'}" data-action="v-step" data-d="${d}" aria-label="${t}">${i}</button>`;
  return `<button type="button" class="round vm-close" data-action="close-dialog" aria-label="${T('Bağla', 'Закрыть')}">${icon.x}</button>
<div class="reel">${player(ctx, l.video, listingTitle(ctx.lang, l), true)}</div>
<div class="vm-foot">${nav(-1, icon.left, T('Əvvəlki video', 'Предыдущее видео'))}<a href="${ctx.href(ctx.lang, listingPath(l))}"><b>${money(ctx.lang, l.price, l.deal)}</b><span>${esc(where(ctx, l))}</span><em>${T('Elana bax', 'Открыть объявление')}</em></a>${nav(1, icon.right, T('Növbəti video', 'Следующее видео'))}</div>`;
}
const placeLine = (ctx, l) => (l.place ? plainPlace(pick(ctx.lang, l.place)) : townsOf(l).at(-1)?.[ctx.lang === 'ru' ? 1 : 0] ?? district(l.district)?.[ctx.lang] ?? '');
// The second line adds a place only when it says something new: the metro, or the district of a landmark.
const placeMore = (ctx, l) => (l.metro ? `${tr(ctx.lang)('m.', 'м.')} ${metroName(ctx.lang, l.metro)}` : l.place && !townsOf(l).length ? district(l.district)?.[ctx.lang] : '');
const where = (ctx, l) => `${typeName(ctx.lang, l.type)} · ${placeLine(ctx, l)}`;

const opt = (v, text, cur) => `<option value="${esc(v)}"${String(cur ?? '') === String(v) ? ' selected' : ''}>${esc(text)}</option>`;
const options = (ctx, map, cur, any) => opt('', any, cur) + Object.keys(map).map((k) => opt(k, label(ctx.lang, map, k), cur)).join('');
const districtOptions = (ctx, cur) => opt('', tr(ctx.lang)('Bütün rayonlar', 'Все районы'), cur) + DISTRICTS.map((d) => opt(d.slug, d[ctx.lang], cur)).join('');
export const sample = (ctx, l) => (l.demo ? `<span class="tag sample">${tr(ctx.lang)('Nümunə', 'Пример')}</span>` : '');
export const active = (ctx) => ctx.data.listings.filter((l) => !l.status || l.status === 'active');
// Every empty screen says what is missing and offers the next step.
export const emptyBox = (ico, text, actions = '', title = '') => `<div class="empty"><span class="empty-ico">${ico}</span>${title ? `<h2>${title}</h2>` : ''}<p>${text}</p>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
const empty = (ctx, text, path = 'elanlar') => emptyBox(icon.search, text, `<a class="btn" href="${ctx.href(ctx.lang, path)}">${path === 'yeni-tikililer' ? tr(ctx.lang)('Bütün komplekslər', 'Все комплексы') : tr(ctx.lang)('Bütün elanlar', 'Все объявления')}</a>`);
export const head = (title, sub = '') => `<header class="page-head"><h1>${esc(title)}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}</header>`;
// A button that opens a filtered list. Not a link on purpose: filter combinations have endless addresses and are not
// meant for search engines. A filter that has a page of its own (see landing.js) gets a normal link instead.
export const goForm = (ctx, path, query, inner, cls = 'btn', attrs = '', lang = ctx.lang) => `<form class="go-form" data-form="go" method="get" action="${ctx.href(lang, path)}">${Object.entries(query).filter(([, v]) => v !== '' && v != null && v !== false).map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`).join('')}<button class="${cls}"${attrs}>${inner}</button></form>`;
export const crumbs = (ctx, ...items) => `<nav class="crumbs" aria-label="breadcrumb"><a href="${ctx.href(ctx.lang)}">${tr(ctx.lang)('Ana səhifə', 'Главная')}</a>${items.map(([t, p]) => (p != null ? `<a href="${ctx.href(ctx.lang, p)}">${esc(t)}</a>` : `<span>${esc(t)}</span>`)).join('')}</nav>`;
export const metres = (ctx, m) => (m < 1000 ? `${m} ${tr(ctx.lang)('m', 'м')}` : `${(m / 1000).toFixed(1).replace('.', ',')} ${tr(ctx.lang)('km', 'км')}`);
// Straight-line distances; an approximate point gives none.
export function nearList(ctx, item) {
  const T = tr(ctx.lang), d = ctx.geo && item.lat && !item.approx ? distances(item, ctx.geo) : {};
  return [d.metro && [`${T('Metro', 'Метро')} ${metroName(ctx.lang, d.metro.az)}`, d.metro.m], d.sea && [T('Dəniz', 'Море'), d.sea], d.road && [T('Əsas yol', 'Главная дорога'), d.road]].filter(Boolean);
}
export const mapBox = (points, extra = '') => `<div class="map" data-map='${esc(JSON.stringify(points))}' ${extra}></div>`;
const mapPanel = (ctx, points) => (points.length ? `<section class="panel"><h2>${tr(ctx.lang)('Xəritədə', 'На карте')}</h2>${mapBox(points)}</section>` : '');
// Only what was really answered: a floor, the height of the building, or both.
const floorRow = (ctx, l) => {
  const T = tr(ctx.lang);
  return l.floor ? [T('Mərtəbə', 'Этаж'), l.floors ? `${l.floor}/${l.floors}` : l.floor] : l.floors ? [T('Binanın mərtəbəsi', 'Этажей в доме'), l.floors] : null;
};
export const points = (ctx, list) => list.filter((l) => l.lat).map((l) => ({ id: l.id, lat: l.lat, lon: l.lon, p: money(ctx.lang, l.price, l.deal), t: `${money(ctx.lang, l.price, l.deal)} · ${listingTitle(ctx.lang, l)}`, u: ctx.href(ctx.lang, listingPath(l)), name: listingTitle(ctx.lang, l), demo: !!l.demo,
  facts: [l.rooms ? `${l.rooms} ${tr(ctx.lang)('otaq', 'комн.')}` : '', sizeText(ctx.lang, l), placeMore(ctx, l)].filter(Boolean).join(' · '),
  img: typeof l.photos?.[0] === 'number' ? src(ctx, l.photos[0], 480) : l.photos?.[0] ?? '' }));
export const complexPoints = (ctx, list) => list.map((c) => ({ lat: c.lat, lon: c.lon, t: cname(c), u: ctx.href(ctx.lang, 'kompleks/' + c.id) }));

export function checkedBadge(ctx) {
  const T = tr(ctx.lang);
  const tip = T('Avtomatik yoxlanıb: sahələrin doluluğu, telefon formatı, qiymətin rayona uyğunluğu, təkrar şəkil və mətn. Mülkiyyət və sənədlər yoxlanılmayıb.', 'Проверено автоматически: заполненность полей, формат телефона, соответствие цены району, повторы фото и текста. Право собственности и документы не проверялись.');
  return `<button type="button" class="tag checked" data-action="tip" aria-label="${esc(tip)}" data-tip="${esc(tip)}">✓ ${T('Avtomatik yoxlamadan keçib', 'Прошло автоматическую проверку')}</button>`;
}

// Cards that take the whole width of a phone instead of half of it.
const WIDE = '(max-width:760px) 96vw, 330px';
// rank: the place in the first list of the page, so that its first pictures start at once.
export function card(ctx, l, carousel, wide, rank) {
  const T = tr(ctx.lang), u = ctx.href(ctx.lang, listingPath(l)), title = listingTitle(ctx.lang, l);
  const fav = ctx.user?.fav?.includes(l.id);
  const badge = l.demo ? sample(ctx, l) : l.id === ctx.data.weekly ? `<span class="tag">${T('Həftənin elanı', 'Объявление недели')}</span>` : l.priceOld > l.price ? `<span class="tag drop">${T('Qiymət düşüb', 'Цена снижена')}</span>` : '';
  const sizes = carousel ? '(max-width:760px) 135vw, 480px' : wide ? WIDE : '(max-width:760px) 46vw, 240px';
  const photos = carousel ? (l.photos ?? []).slice(0, 6) : (l.photos ?? []).slice(0, 1);
  const pics = (photos.length ? photos : [null]).map((p, i) => `<a href="${u}"${i ? ' tabindex="-1" aria-hidden="true"' : ''}>${photo(ctx, p, i ? '' : title, !i && (rank === 0 ? true : rank === 1 && 'eager'), sizes, 20 / 19)}</a>`).join('');
  const second = [l.rooms ? `${l.rooms} ${T('otaq', 'комн.')}` : '', sizeText(ctx.lang, l), placeMore(ctx, l)].filter(Boolean).join(' · ');
  const seller = l.page?.startsWith('makler:') && !ctx.path.startsWith('makler/') ? sellerPage(ctx, l) : null;
  const by = seller ? `<a class="by" href="${ctx.href(ctx.lang, seller.path)}">${avatar(ctx, seller.x)}<span>${esc(seller.x.name)}</span></a>` : '';
  return `<article class="card" data-card="${l.id}">
<div class="card-media"><div class="car">${pics}</div>
${photos.length > 1 ? `<button type="button" class="car-btn prev" data-action="car" data-d="-1" aria-label="${T('Əvvəlki şəkil', 'Предыдущее фото')}">${icon.left}</button><button type="button" class="car-btn next" data-action="car" data-d="1" aria-label="${T('Növbəti şəkil', 'Следующее фото')}">${icon.right}</button><span class="dots" aria-hidden="true">${photos.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>` : ''}
${badge ? `<span class="tags">${badge}</span>` : ''}${l.video ? `<span class="v-badge" title="${T('Video var', 'Есть видео')}">${icon.play}</span>` : ''}
<button type="button" class="fav${fav ? ' on' : ''}" data-action="fav" data-id="${l.id}" aria-pressed="${!!fav}" aria-label="${T('Seçilmişlərə əlavə et', 'Добавить в избранное')}">${icon.heart}</button></div>
<div class="card-body"><h3><a href="${u}">${esc(where(ctx, l))}</a></h3>
<p class="meta">${esc(second)}</p>
<p class="price"><b>${money(ctx.lang, l.price, l.deal)}</b>${l.priceOld > l.price ? ` <s>${num(l.priceOld)} ₼</s>` : ''}</p>${by}</div></article>`;
}
export const grid = (ctx, list, carousel, wide, first) => `${first ? `<h2 class="sr">${tr(ctx.lang)('Elanlar', 'Объявления')}</h2>` : ''}<div class="grid${first ? ' first' : ''}">${list.map((l, i) => card(ctx, l, carousel, wide, first ? i : -1)).join('')}</div>`;

export function waLink(ctx, l) {
  const T = tr(ctx.lang);
  const msg = `${l.demo ? T('(Nümunə elan) ', '(Демо-объявление) ') : ''}${T('Salam! Bu elanla maraqlanıram', 'Здравствуйте! Интересует объявление')}: №${l.id}, ${listingTitle(ctx.lang, l)}`;
  const page = sellerPage(ctx, l)?.x, to = page?.whatsapp && page.phone === l.poster.phone ? page.whatsapp : l.poster.phone; // a page may have a separate WhatsApp number
  return `https://wa.me/${to.replace('+', '')}?text=${encodeURIComponent(msg)}`;
}

// Sample complexes carry "(Nümunə)" in the name; the page shows it once, as a label.
export const cname = (c) => c.name.replace(' (Nümunə)', '');
// The page of whoever posted a listing: { kind, path, x } or null for a private person and for a hidden page.
export function sellerPage(ctx, l) {
  const [kind, id] = (pageOf(l) ?? '').split(':');
  const x = id && { makler: ctx.data.maklers, agency: ctx.data.agencies, complex: ctx.data.complexes }[kind]?.find((p) => p.id === id);
  return x ? { kind, path: `${PAGE_PATH[kind]}/${id}`, x } : null;
}
const sellerWord = (ctx, l) => tr(ctx.lang)(...({ makler: ['Makler', 'Риелтор'], complex: ['Yaşayış kompleksi', 'Жилой комплекс'], agency: ['Agentlik', 'Агентство'] }[(pageOf(l) ?? '').split(':')[0]] ?? ['Sahibindən', 'От собственника']));
// A person's photo or a company's logo; the first letter when there is none.
export const avatar = (ctx, x, cls = '') => { const p = x.photo ?? x.logo; return `<span class="logo${cls}${p == null ? '' : x.photo != null ? ' face' : ' own'}" aria-hidden="true">${p == null ? esc(initial(x.name)) : `<img src="${typeof p === 'number' ? src(ctx, p, 200) : esc(p)}" alt="" loading="lazy">`}</span>`; };
export const initial = (name) => (name.split('"')[1] || name).trim().slice(0, 1).toUpperCase();
const verified = (ctx, a) => (a.verified ? `<span class="tag checked">✓ ${a.demo ? tr(ctx.lang)('Yoxlanılıb (nümunə)', 'Проверено (пример)') : tr(ctx.lang)('Yoxlanılıb', 'Проверено')}</span>` : '');
const elan = (ctx, n) => `${n} ${tr(ctx.lang)('elan', n % 10 === 1 && n % 100 !== 11 ? 'объявление' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'объявления' : 'объявлений')}`;

export function complexCard(ctx, c, wide) {
  const T = tr(ctx.lang), u = ctx.href(ctx.lang, 'kompleks/' + c.id);
  return `<article class="card complex"><div class="card-media"><div class="car"><a href="${u}">${photo(ctx, c.photos?.[0], c.name, false, wide ? WIDE : '(max-width:760px) 60vw, 265px', 20 / 19)}</a></div><span class="tags">${c.demo ? sample(ctx, c) : `<span class="tag">${label(ctx.lang, COMPLEX_STATUS, c.status)}</span>`}</span></div>
<div class="card-body"><h3><a href="${u}">${esc(cname(c))}</a></h3><p class="meta">${district(c.district)[ctx.lang]}${c.metro ? ` · ${T('m.', 'м.')} ${esc(metroName(ctx.lang, c.metro))}` : ''} · ${label(ctx.lang, COMPLEX_STATUS, c.status)}</p>
<p class="price">${T('', '<span>от</span> ')}<b>${num(c.priceFrom)} ₼/m²</b>${T(' <span>başlayaraq</span>', '')}</p></div></article>`;
}
// Showcase card of a complex: a large picture with the name on it.
export function showCard(ctx, c) {
  const T = tr(ctx.lang), pic = c.cover ?? c.photos?.[0];
  return `<a class="show-card" href="${ctx.href(ctx.lang, 'kompleks/' + c.id)}">${pic == null ? '' : photo(ctx, pic, '', false, '(max-width:959px) 80vw, 33vw', 0.85)}${c.demo ? sample(ctx, c) : ''}<div><h3>${esc(cname(c).replace(/^["«]|["»]$/g, ''))}</h3><p>${district(c.district)[ctx.lang]}${c.metro ? ` · ${T('m.', 'м.')} ${esc(metroName(ctx.lang, c.metro))}` : ''}</p><p class="price">${c.priceFrom ? `<b>${T(`${num(c.priceFrom)} ₼/m²-dan`, `от ${num(c.priceFrom)} ₼/м²`)}</b>` : ''}<span>${label(ctx.lang, COMPLEX_STATUS, c.status)}</span></p></div></a>`;
}
const agencyCard = (ctx, a) => {
  const T = tr(ctx.lang), count = active(ctx).filter((l) => l.agency === a.id).length;
  return `<a class="agency" href="${ctx.href(ctx.lang, 'agentlik/' + a.id)}">${avatar(ctx, a)}<strong>${esc(a.name)}</strong><span class="meta">${district(a.district)?.[ctx.lang] ?? ''} · ${count} ${T('elan', 'объявл.')}</span>${a.demo ? sample(ctx, a) : a.verified ? `<span class="tag checked">✓ ${T('Yoxlanılıb', 'Проверено')}</span>` : ''}</a>`;
};

// A swipeable row. It only appears when it has enough to fill the screen. href is an address, or a filter as [path, query].
const row = (ctx, title, href, items, cls = '') => {
  const T = tr(ctx.lang);
  return `<section class="block row ${cls}"><div class="block-head"><h2>${Array.isArray(href) ? goForm(ctx, ...href, `${title}<span>${icon.arrow}</span>`, 'head-link') : `<a href="${href}">${title}<span>${icon.arrow}</span></a>`}</h2>
<div class="row-nav"><button type="button" data-action="row" data-d="-1" aria-label="${T('Geri', 'Назад')}">${icon.left}</button><button type="button" data-action="row" data-d="1" aria-label="${T('İrəli', 'Вперёд')}">${icon.right}</button></div></div>
<div class="track">${items.join('')}</div></section>`;
};

function home(ctx) {
  const T = tr(ctx.lang), L = (p, q) => ctx.href(ctx.lang, p, q), all = sortListings(active(ctx));
  const own = [...all].sort((a, b) => (b.own ? 1 : 0) - (a.own ? 1 : 0));
  const rows = [
    [T('Yeni elanlar', 'Новые объявления'), L('elanlar'), own.sort((a, b) => (b.id === ctx.data.weekly) - (a.id === ctx.data.weekly)).slice(0, 14), 6],
    [T('Torpaq sahələri', 'Земельные участки'), L('satiliq/torpaq'), own.filter((l) => l.type === 'torpaq' && l.deal === 'sale'), 6],
    [T('Evlər, villalar və bağ evləri', 'Дома, виллы и дачи'), L('satiliq/heyet-evi'), own.filter((l) => ['ev', 'bag'].includes(l.type) && l.deal === 'sale'), 6],
    [T('Xırdalanda mənzillər', 'Квартиры в Хырдалане'), L('rayon/abseron'), own.filter((l) => l.type === 'menzil' && l.district === 'abseron'), 6],
    [T('Satılan mənzillər', 'Квартиры на продажу'), L('satiliq/menzil'), own.filter((l) => l.type === 'menzil' && l.deal === 'sale'), 6],
    [T('Kirayə', 'Аренда'), L('kiraye'), own.filter((l) => l.deal !== 'sale'), 6],
  ].filter(([, , list, min]) => list.length >= min).map(([t, u, list], n) => row(ctx, t, u, list.map((l, i) => card(ctx, l, false, false, n ? -1 : i)), n ? '' : 'first'));
  const videos = own.filter((l) => l.video).sort((a, b) => a.id - b.id);
  const vids = videos.length >= 4 ? row(ctx, T('Videolu elanlar', 'Объявления с видео'), ['elanlar', { video: 1 }], videos.map((l) => videoCard(ctx, l)), 'videos') : '';
  const cx = ctx.data.complexes.length ? `<section class="block show"><div class="block-head"><h2><a href="${L('yeni-tikililer')}">${T('Yaşayış kompleksləri', 'Жилые комплексы')}<span>${icon.arrow}</span></a></h2></div><div class="cx-cards">${ctx.data.complexes.slice(0, 3).map((c) => showCard(ctx, c)).join('')}</div></section>` : '';
  const ag = ctx.data.agencies.length >= 3 ? `<section class="block"><div class="block-head"><h2><a href="${L('agentlikler')}">${T('Agentliklər', 'Агентства')}<span>${icon.arrow}</span></a></h2></div><div class="agencies">${ctx.data.agencies.slice(0, 3).map((a) => agencyCard(ctx, a)).join('')}</div></section>` : '';
  rows.splice(2, 0, vids);
  const html = `<nav class="m-tabs" aria-label="${T('Bölmələr', 'Разделы')}"><a href="${L('satiliq')}">${icon.sale}<span>${T('Alış', 'Купить')}</span></a><a href="${L('kiraye')}">${icon.rent}<span>${T('Kirayə', 'Снять')}</span></a><a href="${L('yeni-tikililer')}">${icon.build}<span>${T('Yeni tikililər', 'Новостройки')}</span></a><a href="${L('agentlikler')}">${icon.agency}<span>${T('Agentliklər', 'Агентства')}</span></a></nav>
<h1 class="home-h1">${T('Bakı və Abşeronda ev, mənzil və torpaq elanları', 'Квартиры, дома и участки в Баку и на Абшероне')}</h1>
${cx}${rows.join('')}${ag}
${topBlock(ctx)}
<section class="block how"><h2>${T('Elan vermək pulsuzdur', 'Размещение бесплатно')}</h2><p>${T('Elanı yazırsınız, bot yoxlayır, alıcı birbaşa sizə zəng edir və ya WhatsApp-da yazır. VIP və reklam banneri yoxdur.', 'Вы заполняете объявление, бот проверяет, покупатель звонит или пишет вам напрямую. Без VIP и рекламных баннеров.')}</p><a class="btn primary" href="${L('elan-ver')}">${T('Pulsuz elan ver', 'Подать бесплатно')}</a></section>`;
  return { title: T('Unvanim.az: Bakıda əmlak, ev və mənzil satışı, kirayə', 'Недвижимость в Баку: продажа и аренда | Unvanim.az'), desc: T('Pulsuz əmlak portalı: Bakı və Abşeronda satılıq və kirayə mənzil, həyət evi, torpaq və obyekt elanları. Alıcı elan verənlə birbaşa danışır.', 'Бесплатный портал недвижимости: квартиры, дома, участки и объекты в Баку и на Абшероне. Покупатель говорит напрямую с автором объявления.'), html };
}

// Plain links to the biggest search pages.
function topBlock(ctx) {
  const T = tr(ctx.lang), links = topPages(ctx.lang, ctx.data.listings);
  return links.length ? `<section class="block"><h2>${T('Ən çox elan olan səhifələr', 'Разделы, где больше всего объявлений')}</h2><ul class="top-pages">${links.map(([t, p, n]) => `<li><a href="${ctx.href(ctx.lang, p)}">${esc(t)} <span>${n}</span></a></li>`).join('')}</ul></section>` : '';
}

// Whole sentences for a description, as many as search results show.
const fit = (...parts) => parts.filter(Boolean).reduce((all, p) => (all && all.length + p.length + 1 > 160 ? all : `${all} ${p}`.trim()), '');
const direct = (T) => T('Elan verənlə birbaşa əlaqə.', 'Прямая связь с автором.');

// One page per deal, type, number of rooms and place, see landing.js.
function landing(ctx) {
  const T = tr(ctx.lang), p = parseLanding(ctx.path);
  if (!p) return notFound(ctx);
  const list = sortListings(landingList(ctx.data.listings, p)), title = landingTitle(ctx.lang, p), trail = landingTrail(ctx.lang, p);
  const names = { rooms: T('Otaq sayı', 'Число комнат'), type: T('Əmlak növü', 'Тип недвижимости'), place: T('Rayon, qəsəbə, metro', 'Районы, посёлки, метро'), deal: T('Digər elanlar', 'Другие объявления') };
  const near = neighbours(ctx.lang, ctx.data.listings, p);
  const full = (text, cls) => goForm(ctx, 'elanlar', landingQuery(p), text, cls);
  const up = trail.length > 1 ? trail.at(-2) : null;
  const advice = {
    torpaq: T('Baxışdan əvvəl çıxarışda torpağın sahəsini və təyinatını yoxlayın, sərhədi yerində göstərməyi xahiş edin.', 'До просмотра сверьте в выписке площадь и назначение участка и попросите показать границы на месте.'),
    menzil: T('Mərtəbə, sənəd və kommunal borcları elan verəndən zəngdə soruşun, beh yalnız evi gördükdən sonra verilir.', 'Уточните этаж, документы и долги за коммунальные услуги по телефону; задаток дают только после просмотра.'),
    'heyet-evi': T('Evin və torpağın sənədi ayrı ola bilər: çıxarışda hər ikisinin sahəsini yoxlayın.', 'Документы на дом и землю могут быть раздельными: сверьте в выписке обе площади.'),
    'ofis-obyekt': T('Obyektin təyinatını və icazə verilən fəaliyyəti sənəddən dəqiqləşdirin.', 'Назначение помещения и разрешённую деятельность уточните по документам.'),
    'yeni-tikili': T('Yeni tikilidə təhvil tarixini və sənədin növünü (çıxarış və ya müqavilə) dəqiqləşdirin.', 'В новостройке уточните срок сдачи и вид документа (выписка или договор).'),
  }[p.type];
  const html = `${crumbs(ctx, ...trail.map(([t, path], i) => (i === trail.length - 1 ? [t] : [t, path])))}
${head(title, list.length ? `${elan(ctx, list.length)}, ${priceText(ctx.lang, list)}` : '')}
<div class="chips links">${full(`${icon.search}${T('Filtrlər və xəritə', 'Фильтры и карта')}`, '')}${up && list.length ? `<a href="${ctx.href(ctx.lang, up[1])}">${esc(landingTitle(ctx.lang, parseLanding(up[1])))}</a>` : ''}</div>
${list.length ? `<div class="results cx"><div class="result-list">${grid(ctx, list.slice(0, 48), false, true, true)}${list.length > 48 ? full(`${T('Hamısını göstər', 'Показать все')} (${list.length})`) : ''}</div><div class="result-map">${mapBox(points(ctx, list))}</div></div>
<section class="block page-facts"><h2>${T('Bu səhifədəki elanlar rəqəmlərlə', 'Объявления на этой странице в цифрах')}</h2><table class="facts two">${[[T('Elan sayı', 'Объявлений'), list.length], ...facts(ctx.lang, list)].map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}</table>
${list.some((l) => l.demo) ? `<p class="meta">${T('Rəqəmlərə «Nümunə» elanlar da daxildir.', 'В расчёт входят и объявления с пометкой «Пример».')}</p>` : ''}${advice ? `<p>${advice} <a href="${ctx.href(ctx.lang, 'tehlukesiz-alis')}">${T('Təhlükəsiz alış qaydaları', 'Правила безопасной покупки')}</a></p>` : ''}</section>${ctx.guide && !p.place && !p.rooms ? ctx.guide(ctx, p.type || p.deal) : ''}` : emptyBox(icon.search, T('Bu axtarışa uyğun elan hələ yoxdur. Aşağıdakı yaxın səhifələrə baxın və ya elanınızı pulsuz yerləşdirin.', 'Подходящих объявлений пока нет. Посмотрите близкие страницы ниже или разместите своё бесплатно.'), `<a class="btn primary" href="${ctx.href(ctx.lang, up ? up[1] : 'elanlar')}">${up ? esc(landingTitle(ctx.lang, parseLanding(up[1]))) : T('Bütün elanlar', 'Все объявления')}</a><a class="btn" href="${ctx.href(ctx.lang, 'elan-ver')}">${T('Pulsuz elan ver', 'Подать бесплатно')}</a>`)}
${near.map((g) => `<nav class="block near-pages" aria-label="${names[g.key]}"><h2>${names[g.key]}</h2><div class="chips links">${g.items.map(([t, path, n]) => `<a href="${ctx.href(ctx.lang, path)}">${esc(t)} <span>${n}</span></a>`).join('')}</div></nav>`).join('')}`;
  const unit = facts(ctx.lang, list).filter(([k]) => /^(1 |Цена за)/.test(k)).map(([k, v]) => `${k}: ${v}.`);
  return { title: `${title} | Unvanim.az`, desc: list.length ? fit(`${title}: ${elan(ctx, list.length)}, ${priceText(ctx.lang, list)}.`, ...unit, direct(T), T('Şəkillər və xəritə.', 'Фото и карта.')) : `${title}. ${T('Hələ elan yoxdur.', 'Объявлений пока нет.')}`, html, trail, items: list.slice(0, 48) };
}

function search(ctx, forceMap) {
  const T = tr(ctx.lang), q = { ...ctx.query };
  const found = sortListings(filterListings(ctx.data.listings, q), q.sort);
  const path = forceMap ? 'xerite' : 'elanlar';
  const inp = (name, ph) => `<input name="${name}" type="number" min="0" inputmode="numeric" placeholder="${ph}" aria-label="${ph}" value="${esc(q[name] ?? '')}">`;
  // kind: 'land' or 'home' marks a field that only makes sense for that group; app.js switches them with the type.
  const hide = (kind) => kind && (kind === 'land') !== (q.type === 'torpaq');
  const sel = (name, text, inner, kind) => `<label${kind ? ` data-kind="${kind}"` : ''}${hide(kind) ? ' hidden' : ''}><span>${text}</span><select name="${name}"${hide(kind) ? ' disabled' : ''}>${inner}</select></label>`;
  const chk = (name, text) => `<label class="check"><input type="checkbox" name="${name}" value="1"${q[name] ? ' checked' : ''}> ${text}</label>`;
  const metros = [...new Set(ctx.data.listings.map((l) => l.metro).filter(Boolean))].sort();
  const more = ['metro', 'build', 'doc', 'repair', 'seller', 'mortgage', 'video', 'gas', 'water', 'power', 'road', 'rooms', 'amin', 'amax', 'purpose', 'min', 'max', 'district'].filter((k) => q[k]).length;
  const land = q.type === 'torpaq';
  const title = q.type ? typeName(ctx.lang, q.type, true) : q.deal === 'rent' ? T('Aylıq kirayə', 'Аренда помесячно') : q.deal === 'daily' ? T('Günlük kirayə', 'Посуточная аренда') : q.deal === 'kiraye' ? T('Kirayə elanları', 'Аренда') : q.deal === 'sale' ? T('Satılan əmlak', 'Недвижимость на продажу') : T('Bütün elanlar', 'Все объявления');
  const without = (k, v) => { const n = { ...q }; delete n.area; if (v == null) delete n[k]; else n[k] = v; return n; };
  const chip = (k, v, text) => goForm(ctx, path, without(k, String(q[k] ?? '') === v ? null : v), text, `chip${String(q[k] ?? '') === v ? ' on' : ''}`, ` aria-pressed="${String(q[k] ?? '') === v}"`);
  const chips = [chip('deal', 'sale', T('Alış', 'Купить')), chip('deal', 'kiraye', T('Kirayə', 'Снять')), chip('deal', 'daily', T('Günlük', 'Посуточно')), '<i class="sep" aria-hidden="true"></i>', ...['menzil', 'ev', 'torpaq', 'bag', 'ofis', 'obyekt'].map((k) => chip('type', k, typeName(ctx.lang, k))), '<i class="sep" aria-hidden="true"></i>', chip('video', '1', T('Videolu', 'С видео')), chip('seller', 'owner', T('Sahibindən', 'От собственника')), chip('doc', 'cixaris', label(ctx.lang, DOCS, 'cixaris'))].join('');
  const dialog = `<dialog class="fdialog" aria-label="${T('Filtrlər', 'Фильтры')}"><form class="filters" data-form="search" data-live action="${ctx.href(ctx.lang, path)}" method="get">
<header><h2>${T('Filtrlər', 'Фильтры')}</h2><button type="button" class="round" data-action="close-dialog" aria-label="${T('Bağla', 'Закрыть')}">✕</button></header>
<div class="fbody"><input type="hidden" name="area" value="${esc(q.area ?? '')}">
<div class="filter-grid">
${sel('deal', T('Əməliyyat', 'Сделка'), opt('', T('Hamısı', 'Все'), q.deal) + opt('sale', label(ctx.lang, DEALS, 'sale'), q.deal) + opt('rent', label(ctx.lang, DEALS, 'rent'), q.deal) + opt('daily', label(ctx.lang, DEALS, 'daily'), q.deal) + opt('kiraye', T('Bütün kirayə', 'Вся аренда'), q.deal))}
${sel('type', T('Növ', 'Тип'), opt('', T('Hamısı', 'Все'), q.type) + Object.keys(TYPES).map((k) => opt(k, typeName(ctx.lang, k), q.type)).join(''))}
${sel('district', T('Rayon', 'Район'), districtOptions(ctx, q.district))}
${sel('metro', T('Metro', 'Метро'), opt('', T('Fərq etməz', 'Любое'), q.metro) + metros.map((m) => opt(m, metroName(ctx.lang, m), q.metro)).join(''))}
<fieldset><legend>${T('Qiymət, ₼', 'Цена, ₼')}</legend>${inp('min', T('min', 'от'))}${inp('max', T('maks', 'до'))}</fieldset>
<fieldset><legend>${land ? T('Sahə, sot', 'Площадь, сот.') : T('Sahə, m² (torpaq: sot)', 'Площадь, м² (участок: сот.)')}</legend>${inp('amin', T('min', 'от'))}${inp('amax', T('maks', 'до'))}</fieldset>
${sel('purpose', T('Təyinat', 'Назначение'), options(ctx, PURPOSES, q.purpose, T('Fərq etməz', 'Любое')), 'land')}${sel('rooms', T('Otaq', 'Комнаты'), opt('', T('Fərq etməz', 'Любое'), q.rooms) + ['1', '2', '3'].map((v) => opt(v, v, q.rooms)).join('') + opt('4', '4+', q.rooms), 'home')}
${sel('build', T('Tikili', 'Дом'), opt('', T('Fərq etməz', 'Любой'), q.build) + opt('new', T('Yeni tikili', 'Новостройка'), q.build) + opt('old', T('Köhnə tikili', 'Вторичный'), q.build), 'home')}
${sel('doc', T('Sənəd', 'Документ'), options(ctx, DOCS, q.doc, T('Fərq etməz', 'Любой')))}
${sel('repair', T('Təmir', 'Ремонт'), options(ctx, REPAIRS, q.repair, T('Fərq etməz', 'Любой')), 'home')}
${sel('seller', T('Kimdən', 'От кого'), opt('', T('Fərq etməz', 'Любой'), q.seller) + opt('owner', T('Sahibindən', 'От собственника'), q.seller) + opt('makler', T('Makler', 'Риелтор'), q.seller) + opt('agency', T('Agentlik', 'Агентство'), q.seller) + opt('complex', T('Yaşayış kompleksi', 'Жилой комплекс'), q.seller))}
<div class="checks">${chk('mortgage', T('İpoteka', 'Ипотека'))}${chk('video', T('Videolu', 'С видео'))}<span data-kind="land" class="utils"${land ? '' : ' hidden'}>${Object.keys(UTIL).map((k) => chk(k, label(ctx.lang, UTIL, k))).join('')}</span></div></div></div>
<footer><a class="link" href="${ctx.href(ctx.lang, path)}">${T('Sıfırla', 'Сбросить')}</a><button class="btn primary"><span data-found>${foundText(ctx.lang, found.length)}</span></button></footer></form></dialog>`;
  const html = `<div class="chipbar"><div class="chips-scroll">${chips}</div><button type="button" class="chip filter-btn" data-action="filters">${icon.sliders}${T('Filtrlər', 'Фильтры')}${more ? ` <b>${more}</b>` : ''}</button></div>${dialog}
<div class="results${forceMap ? ' view-map' : q.view === 'map' ? ' view-map' : ''}"><div class="result-list">
<div class="toolbar"><h1><span data-count="${found.length}">${found.length}</span> ${T('elan', 'объявл.')}<small>${esc(title)}</small></h1>
<select name="sort" data-sort aria-label="${T('Sıralama', 'Сортировка')}">${opt('', T('Ən yeni', 'Сначала новые'), q.sort)}${opt('cheap', T('Ucuzdan bahaya', 'Сначала дешёвые'), q.sort)}${opt('dear', T('Bahadan ucuza', 'Сначала дорогие'), q.sort)}${opt('unit', T('m² / sot qiyməti', 'Цена за м² / сотку'), q.sort)}${opt('big', T('Sahəyə görə', 'По площади'), q.sort)}</select>
<button type="button" class="btn small save-search" data-action="save-search" title="${T('Axtarışı yadda saxla', 'Сохранить поиск')}">${icon.heart}<span>${T('Axtarışı yadda saxla', 'Сохранить поиск')}</span></button></div>
${found.length ? grid(ctx, found, true, false, true) : empty(ctx, T('Bu filtrlərlə elan tapılmadı.', 'По этим фильтрам ничего не найдено.'))}</div>
<div class="result-map">${mapBox(points(ctx, found), `data-draw="search" data-area="${esc(q.area ?? '')}"`)}<div class="map-tools"><button type="button" class="btn small" data-action="draw">${T('Ərazi seç', 'Выделить область')}</button>${q.area ? `<button type="button" class="btn small" data-action="clear-area">${T('Ərazini sil', 'Убрать область')}</button>` : ''}</div></div></div>
<button type="button" class="map-fab" data-action="view">${q.view === 'map' || forceMap ? `${icon.grid}${T('Siyahı', 'Список')}` : `${icon.map}${T('Xəritə', 'Карта')}`}</button>`;
  return { title: forceMap ? T('Elanlar xəritədə | Unvanim.az', 'Объявления на карте | Unvanim.az') : `${title} | Unvanim.az`,
    desc: forceMap ? T('Bakı və Abşeron əmlak elanları xəritədə: qiymət, sahə, yer. Ərazini özünüz seçin, elanı nöqtədən açın.', 'Объявления о недвижимости в Баку и на Абшероне на карте: цена, площадь, место. Выделите нужный район и откройте объявление с точки.')
      : fit(T(`${title}, Bakı və Abşeron: qiymət, sahə, sənəd, şəkil və xəritə.`, `${title}, Баку и Абшерон: цена, площадь, документ, фото и карта.`), direct(T), T('Filtrlərlə seçin.', 'Выбирайте по фильтрам.')), html, noindexVariant: Object.values(q).filter(Boolean).length > 0 };
}

function contactBox(ctx, l) {
  const T = tr(ctx.lang), by = l.own ? null : sellerPage(ctx, l), unit = unitPrice(l), href = by && ctx.href(ctx.lang, by.path);
  const who = `${l.own ? `<span class="logo" aria-hidden="true">${LOGO}</span>` : avatar(ctx, by?.x ?? { name: l.poster.name })}<p><strong>${esc(l.poster.name)}</strong><span class="meta">${l.own ? T('Saytın öz elanı', 'Собственное объявление сайта') : sellerWord(ctx, l)}</span></p>`;
  return `<aside class="contact"><p class="price"><b>${money(ctx.lang, l.price, l.deal)}</b>${l.priceOld > l.price ? ` <s>${num(l.priceOld)} ₼</s>` : ''}</p>
${unit ? `<p class="meta">${num(unit)} ₼ / ${isLand(l) ? T('sot', 'сотка') : 'm²'}</p>` : ''}
${by ? `<a class="who" href="${href}">${who}</a><a href="${href}">${by.kind === 'complex' ? T('Kompleksin səhifəsi', 'Страница комплекса') : T('Bütün elanları', 'Все объявления')}</a>` : `<div class="who">${who}</div>`}
${l.status === 'active' ? `<div class="contact-actions"><span class="bar-price"><b>${money(ctx.lang, l.price, l.deal)}</b></span><a class="btn primary" data-tap="call" data-id="${l.id}" href="tel:${l.poster.phone}">${icon.phone}<span>${T('Zəng et', 'Позвонить')}</span></a><a class="btn wa" data-tap="wa" data-id="${l.id}" href="${waLink(ctx, l)}" target="_blank" rel="noopener">${icon.wa}<span>WhatsApp</span></a></div>
<button type="button" class="btn" data-action="phone" data-id="${l.id}" data-phone="${esc(l.poster.phone)}">${T('Nömrəni göstər', 'Показать номер')}</button>
${l.demo ? `<p class="meta">${T('Nümunə nömrə: zəng getmir.', 'Демо-номер: звонок не пройдёт.')}</p>` : ''}` : ''}</aside>`;
}

// One strip of photos: a 1 + 4 grid on wide screens, a swipe strip on phones, full screen on click.
export function gallery(ctx, photos, title) {
  const T = tr(ctx.lang), list = photos?.length ? photos : [null];
  const m = typeof list[0] === 'number' ? MEDIA[list[0]] : null;
  const layout = m && m.w < 1280 ? 'tall' : `n${Math.min(list.length, 5)}`;
  return `<div class="gallery ${layout}" data-gallery="${esc(JSON.stringify(list.filter((p) => p != null)))}" data-title="${esc(title)}"><div class="shots">${list.map((p, i) => `<button type="button" data-action="zoom" data-i="${i}" aria-label="${T('Şəkli böyüt', 'Увеличить фото')} ${i + 1}">${photo(ctx, p, `${title}, ${i + 1}`, i === 0, layout === 'tall' ? '(max-width:760px) 100vw, 300px' : layout === 'n1' ? '(max-width:760px) 100vw, 1120px' : layout === 'n2' || !i || (layout === 'n4' && i === 1) ? '(max-width:760px) 100vw, 660px' : '(max-width:760px) 100vw, 420px', layout === 'tall' ? 4 / 5 : 4 / 3)}</button>`).join('')}</div>
<span class="counter" aria-hidden="true"><b>1</b> / ${list.length}</span>
${list.length > 1 ? `<button type="button" class="btn small all" data-action="zoom" data-i="0">${icon.grid}${T('Bütün şəkilləri göstər', 'Показать все фото')}</button>` : ''}</div>`;
}

// ctx.preview: the admin panel shows a listing that visitors may not see yet, without the visitor's buttons.
export function listing(ctx, id) {
  const T = tr(ctx.lang), l = ctx.data.listings.find((x) => x.id === +id);
  if (!l) return notFound(ctx);
  const title = listingTitle(ctx.lang, l), name = dealTitle(ctx.lang, l), unit = unitPrice(l), cx = ctx.data.complexes.find((c) => c.id === l.complex);
  const facts = [
    [T('Elan №', 'Объявление №'), l.id], [T('Növ', 'Тип'), typeName(ctx.lang, l.type)], [T('Əməliyyat', 'Сделка'), label(ctx.lang, DEALS, l.deal)],
    [T('Sahə', 'Площадь'), sizeText(ctx.lang, l)], isLand(l) || !l.sot ? null : [T('Torpaq', 'Участок'), `${dec(l.sot)} ${T('sot', 'сот.')}`],
    l.rooms ? [T('Otaq', 'Комнаты'), l.rooms] : null, floorRow(ctx, l),
    HAS_BUILD.includes(l.type) && l.newBuild != null ? [T('Tikili', 'Дом'), l.newBuild ? T('Yeni tikili', 'Новостройка') : T('Köhnə tikili', 'Вторичный')] : null,
    l.repair ? [T('Təmir', 'Ремонт'), label(ctx.lang, REPAIRS, l.repair)] : null, l.doc ? [T('Sənəd', 'Документ'), label(ctx.lang, DOCS, l.doc)] : null,
    l.deal === 'sale' && l.mortgage != null ? [T('İpoteka', 'Ипотека'), l.mortgage ? T('Mümkündür', 'Возможна') : T('Yoxdur', 'Нет')] : null,
    l.land?.purpose ? [T('Təyinat', 'Назначение'), label(ctx.lang, PURPOSES, l.land.purpose)] : null,
    ...(l.land ? Object.keys(UTIL).filter((k) => l.land[k] != null).map((k) => [label(ctx.lang, UTIL, k), l.land[k] ? T('Var', 'Есть') : T('Yoxdur', 'Нет')]) : []),
    [T('Yerləşdirilib', 'Размещено'), date(l.created)], [T('Yenilənib', 'Обновлено'), date(l.updated || l.created)],
  ].filter(Boolean);
  const key = [
    [icon.area, T('Sahə', 'Площадь'), sizeText(ctx.lang, l)],
    l.rooms ? [icon.rooms, T('Otaq', 'Комнаты'), l.rooms] : null,
    !isLand(l) && l.sot ? [icon.torpaq ?? TYPE_ICON.torpaq, T('Torpaq', 'Участок'), `${dec(l.sot)} ${T('sot', 'сот.')}`] : null,
    floorRow(ctx, l) && [icon.floor, ...floorRow(ctx, l)],
    l.doc ? [icon.doc, T('Sənəd', 'Документ'), label(ctx.lang, DOCS, l.doc)] : null,
    l.repair ? [icon.check, T('Təmir', 'Ремонт'), label(ctx.lang, REPAIRS, l.repair)] : null,
    unit ? [icon.sale, isLand(l) ? T('1 sot', '1 сотка') : '1 m²', `${num(unit)} ₼`] : null,
    [icon.pin, T('Rayon', 'Район'), district(l.district)[ctx.lang]],
  ].filter(Boolean).slice(0, 4);
  const keys = (cls) => `<ul class="keys ${cls}">${key.map(([i, k, v]) => `<li>${i}<span><b>${esc(v)}</b><small>${k}</small></span></li>`).join('')}</ul>`;
  const state = l.status === 'sold' ? T('Satıldı', 'Продано') : l.status === 'rented' ? T('Kirayə verildi', 'Сдано') : l.status === 'expired' ? T('Elanın müddəti bitib', 'Срок объявления истёк') : '';
  const near = nearList(ctx, l);
  const calc = l.deal === 'sale' && state === '' && !ctx.preview ? `<section class="panel"><h2>${T('İpoteka kalkulyatoru', 'Ипотечный калькулятор')}</h2>
<form class="calc" data-form="mortgage" data-price="${l.price}">
<label>${T('İlkin ödəniş, %', 'Первый взнос, %')}<input name="down" type="number" min="0" max="90" value="20"></label>
<label>${T('Müddət, il', 'Срок, лет')}<input name="years" type="number" min="1" max="30" value="15"></label>
<label>${T('İllik faiz, %', 'Ставка, % годовых')}<input name="rate" type="number" min="0" max="40" step="0.1" value="12"></label>
<p>${T('Aylıq ödəniş', 'Платёж в месяц')}: <output>${num(mortgage(l.price, 20, 15, 12))} ₼</output></p></form>
<p class="meta">${T('Təxmini hesablamadır, bank təklifi deyil. Faizi özünüz yazın.', 'Ориентировочный расчёт, не предложение банка. Ставку укажите сами.')}</p></section>` : '';
  const sim = ctx.preview ? [] : similar(l, ctx.data.listings);
  const history = l.history?.length > 1 ? `<section class="panel"><h2>${T('Qiymət tarixçəsi', 'История цены')}</h2><table class="facts">${l.history.map((h) => `<tr><th>${date(h.at)}</th><td>${num(h.price)} ₼</td></tr>`).join('')}</table></section>` : '';
  const fav = ctx.user?.fav?.includes(l.id);
  const tour = l.video && MEDIA[poster(l.video)] ? `<section class="tour" aria-label="${T('Video tur', 'Видеотур')}">
<div class="reel">${player(ctx, l.video, title)}</div>
<div class="tour-info"><h2>${T('Video tur', 'Видеотур')}</h2><p class="tour-title">${esc(title)}</p>${keys('tour-keys')}
<p class="price"><b>${money(ctx.lang, l.price, l.deal)}</b></p>
${l.status === 'active' && !ctx.preview ? `<p class="tour-actions"><a class="btn primary" data-tap="call" data-id="${l.id}" href="tel:${l.poster.phone}">${icon.phone}${T('Zəng et', 'Позвонить')}</a><a class="btn wa" data-tap="wa" data-id="${l.id}" href="${waLink(ctx, l)}" target="_blank" rel="noopener">${icon.wa}WhatsApp</a></p>` : ''}</div></section>` : '';
  const place = placesOf(l).filter((s) => PLACES[s].kind !== 'metro').at(-1) ?? '';
  const at = { deal: l.deal === 'sale' ? 'satiliq' : 'kiraye', type: Object.keys(LAND_TYPES).find((k) => LAND_TYPES[k].types.includes(l.type)) ?? '', rooms: '', place };
  const trail = [...landingTrail(ctx.lang, at), [title, listingPath(l)]];
  const about = String(pick(ctx.lang, l.desc) || l.text || '').replace(/\s+/g, ' ');
  const descr = about.trim() ? `<section class="panel"><h2>${T('Təsvir', 'Описание')}</h2><p>${esc(pick(ctx.lang, l.desc) || l.text)}</p></section>` : '';
  const html = `${ctx.preview ? '' : crumbs(ctx, ...trail.map(([t, path], i) => (i === trail.length - 1 ? [`№${l.id}`] : [t, path])))}${state ? `<p class="state-banner">${state}</p>` : ''}
<div class="listing-page"><header class="listing-head"><div><h1>${esc(name)}</h1><p class="meta"><a href="${ctx.href(ctx.lang, 'rayon/' + l.district)}">${esc(district(l.district)[ctx.lang])}</a>${l.address ? ` · ${esc(l.address)}` : ''} · №${l.id}</p><p class="badges">${sample(ctx, l)}${l.checked ? checkedBadge(ctx) : ''}</p></div>
${ctx.preview ? '' : `<p class="actions"><button type="button" class="link" data-action="share" data-title="${esc(title)}">${icon.share}${T('Paylaş', 'Поделиться')}</button>
<button type="button" class="link save${fav ? ' on' : ''}" data-action="fav" data-id="${l.id}" aria-pressed="${!!fav}">${icon.heart}${fav ? T('Seçilib', 'В избранном') : T('Yadda saxla', 'Сохранить')}</button>
<label class="link"><input type="checkbox" data-action="compare" data-id="${l.id}"${ctx.user?.cmp?.includes(l.id) ? ' checked' : ''}> ${T('Müqayisə', 'Сравнить')}</label>
<button type="button" class="link" data-action="video" data-id="${l.id}" hidden>${T('Video hazırla', 'Сделать видео')}</button></p>`}</header>
${gallery(ctx, l.photos, title)}
<div class="listing"><div class="listing-main">
${keys('')}
${tour ? '' : descr}
${tour}
${tour ? descr : ''}
<section class="panel"><h2>${T('Məlumat', 'Характеристики')}</h2><table class="facts two">${facts.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}</table></section>
${cx ? `<section class="panel"><h2>${T('Yaşayış kompleksi', 'Жилой комплекс')}</h2><a href="${ctx.href(ctx.lang, 'kompleks/' + cx.id)}">${esc(cx.name)}</a></section>` : ''}
<section class="panel"><h2>${T('Yerləşmə', 'Расположение')}</h2>${l.place ? `<p>${esc(plainPlace(pick(ctx.lang, l.place)))}. ${T('Xəritədəki nöqtə təxminidir.', 'Точка на карте приблизительная.')}</p>` : ''}${mapBox(points(ctx, [l]), l.land?.boundary ? `data-boundary='${JSON.stringify(l.land.boundary)}'` : '')}
${near.length ? `<ul class="near">${near.map(([k, m]) => `<li><span>${esc(k)}</span><b>≈ ${metres(ctx, m)}</b></li>`).join('')}</ul><p class="meta">${T('Məsafələr xəritədən düz xətt üzrə hesablanıb.', 'Расстояния по прямой, рассчитаны по карте.')}</p>` : ''}</section>
${history}${calc}
${ctx.preview ? '</div>' : `<p class="safety">${T('Evi görmədən beh göndərməyin.', 'Не отправляйте задаток, не увидев жильё.')} <a href="${ctx.href(ctx.lang, 'tehlukesiz-alis')}">${T('Hansı sənədlər yoxlanmalıdır', 'Какие документы проверить')}</a></p>
<p><button type="button" class="link" data-action="report" data-id="${l.id}">${T('Şikayət et', 'Пожаловаться')}</button></p>
</div>${contactBox(ctx, l)}`}</div></div>
${sim.length ? `<section class="block"><h2>${T('Oxşar elanlar', 'Похожие объявления')}</h2>${grid(ctx, sim)}</section>` : ''}`;
  // The price opens the description, the text of the listing follows; the title is repeated only when the text is too short to say anything.
  const price = `${money(ctx.lang, l.price, l.deal)}.`, start = about.trim().length < 60 ? `${price} ${title}.` : price;
  return { title: `${name} | Unvanim.az`, name, desc: clip(`${start} ${about.trim()}`.trim(), 158, T('Şəkillər, xəritə və elan verənlə birbaşa əlaqə Unvanim.az-da.', 'Фото, карта и прямая связь с автором объявления на Unvanim.az.')), html, listing: l, trail, place };
}

function complexes(ctx) {
  const T = tr(ctx.lang), q = ctx.query, found = filterComplexes(ctx.data.complexes, q);
  const sel = (name, text, inner) => `<select name="${name}" aria-label="${text}"${q[name] ? ' class="on"' : ''}>${inner}</select>`;
  const uniq = (k) => [...new Set(ctx.data.complexes.map((c) => c[k]).filter(Boolean))].sort();
  const title = T('Yeni tikililər: yaşayış kompleksləri', 'Новостройки: жилые комплексы');
  const districts = DISTRICTS.filter((d) => ctx.data.complexes.some((c) => c.district === d.slug));
  const html = `${head(T('Yeni tikililər', 'Новостройки'), T('Kompleksləri rayon, qiymət və təhvil ilinə görə seçin.', 'Выбирайте комплексы по району, цене и году сдачи.'))}
<form class="selbar" data-form="search" action="${ctx.href(ctx.lang, 'yeni-tikililer')}" method="get">
${sel('district', T('Rayon', 'Район'), opt('', T('Rayon', 'Район'), q.district) + districts.map((d) => opt(d.slug, d[ctx.lang], q.district)).join(''))}
${sel('metro', T('Metro', 'Метро'), opt('', T('Metro', 'Метро'), q.metro) + uniq('metro').map((m) => opt(m, metroName(ctx.lang, m), q.metro)).join(''))}
${sel('price', T('m² qiyməti', 'Цена за м²'), opt('', T('m² qiyməti', 'Цена за м²'), q.price) + [1600, 2000, 2500, 3000].map((v) => opt(v, T(`${num(v)} ₼-dək`, `до ${num(v)} ₼`), q.price)).join(''))}
${sel('year', T('Təhvil ili', 'Год сдачи'), opt('', T('Təhvil ili', 'Год сдачи'), q.year) + [...new Set(uniq('handover').map((h) => h.slice(0, 4)))].map((v) => opt(v, v, q.year)).join(''))}
${sel('status', T('Status', 'Статус'), options(ctx, COMPLEX_STATUS, q.status, T('Status', 'Статус')))}
<noscript><button class="btn primary">${T('Göstər', 'Показать')}</button></noscript>${Object.keys(q).length ? `<a class="link" href="${ctx.href(ctx.lang, 'yeni-tikililer')}">${T('Sıfırla', 'Сбросить')}</a>` : ''}</form>
<div class="results cx"><div class="result-list"><p class="meta"><b data-count="${found.length}">${found.length}</b> ${T('kompleks', found.length === 1 ? 'комплекс' : found.length > 1 && found.length < 5 ? 'комплекса' : 'комплексов')}</p>
${found.length ? `<div class="cx-cards two">${found.map((c) => showCard(ctx, c)).join('')}</div>` : empty(ctx, !ctx.data.complexes.length ? T('Hələ yaşayış kompleksi əlavə olunmayıb.', 'Жилых комплексов пока нет.') : T('Uyğun kompleks yoxdur. Filtrlərdən birini götürün.', 'Подходящих комплексов нет. Снимите один из фильтров.'), 'yeni-tikililer')}</div>
${found.length ? `<div class="result-map">${mapBox(complexPoints(ctx, found))}</div>` : ''}</div>`;
  return { title: `${title} | Unvanim.az`, desc: T(`Bakı və Abşeronda yeni tikililər: ${ctx.data.complexes.length} yaşayış kompleksi, m² qiyməti, təhvil tarixi və xəritə.`, `Новостройки Баку и Апшерона: ${ctx.data.complexes.length} жилых комплексов, цена за м², срок сдачи и карта.`), html, noindexVariant: Object.keys(q).length > 0 };
}

const callButtons = (ctx, name, phone, demo, price = '', wa = phone) => {
  const T = tr(ctx.lang);
  if (!phone) return '';
  return `<div class="contact-actions">${price ? `<b class="bar-price">${price}</b>` : ''}<a class="btn primary" href="tel:${phone}">${icon.phone}<span>${T('Zəng et', 'Позвонить')}</span></a><a class="btn wa" href="https://wa.me/${(wa || phone).slice(1)}?text=${encodeURIComponent((demo ? T('(Nümunə) ', '(Демо) ') : '') + T('Salam! ', 'Здравствуйте! ') + name)}" target="_blank" rel="noopener">${icon.wa}<span>WhatsApp</span></a></div>${demo ? `<p class="meta">${T('Nümunə nömrə: zəng getmir.', 'Демо-номер: звонок не пройдёт.')}</p>` : ''}`;
};

// Agency and developer pages share one layout: who they are on the left, what they offer on the right.
export function profile(ctx, { x, name, kind, badges, stats, address, phone, demo, about, aboutTitle, extra = '', body }) {
  return `<div class="firm"><aside class="pcard">${avatar(ctx, x, ' big')}<h1>${esc(name)}</h1><p class="meta">${kind}</p>${badges ? `<p class="badges">${badges}</p>` : ''}
<dl>${stats.map(([v, k]) => `<div><dd>${v}</dd><dt>${k}</dt></div>`).join('')}</dl>
${address ? `<p class="where">${icon.pin}<span>${esc(address)}</span></p>` : ''}${extra}${callButtons(ctx, name, phone, demo, '', x.whatsapp)}</aside>
<div class="pmain">${about ? `<section class="panel"><h2>${aboutTitle ?? tr(ctx.lang)('Haqqında', 'О компании')}</h2><p>${esc(about).replace(/\n/g, '<br>')}</p></section>` : ''}${body}</div></div>`;
}

export function developer(ctx, id) {
  const T = tr(ctx.lang), dev = ctx.data.developers.find((x) => x.id === id);
  if (!dev) return notFound(ctx);
  const list = ctx.data.complexes.filter((c) => c.developer === id);
  const html = profile(ctx, { x: dev, name: dev.name, kind: T('İnşaat şirkəti', 'Строительная компания'), badges: sample(ctx, dev), stats: [[list.length, T('kompleks', 'комплексов')], [list.filter((c) => c.status === 'ready' || c.status === 'done').length, T('təhvil verilib', 'сдано')]], phone: dev.phone, demo: dev.demo, about: pick(ctx.lang, dev.about),
    body: `<section class="panel"><h2>${T('Komplekslər', 'Комплексы')}</h2>${list.length ? `<div class="grid">${list.map((c) => complexCard(ctx, c, true)).join('')}</div>` : empty(ctx, T('Hələ kompleks yoxdur.', 'Комплексов пока нет.'), 'yeni-tikililer')}</section>${mapPanel(ctx, complexPoints(ctx, list))}` });
  return { title: `${dev.name} | Unvanim.az`, desc: clip(`${dev.name}. ${pick(ctx.lang, dev.about) ?? ''}`.trim(), 158, T('Qiymətlər, elanlar, telefon və xəritədə yer Unvanim.az-da.', 'Цены, объявления, телефон и место на карте на Unvanim.az.')), html, demo: !!dev.demo };
}

function agencies(ctx) {
  const T = tr(ctx.lang);
  const one = (a) => {
    const list = sortListings(active(ctx).filter((l) => l.agency === a.id)), pics = list.map((l) => l.photos?.[0]).filter((p) => p != null).slice(0, 3);
    return `<a class="acard" href="${ctx.href(ctx.lang, 'agentlik/' + a.id)}"><span class="acard-pics n${pics.length}">${pics.map((p) => photo(ctx, p, '', false, '(max-width:760px) 66vw, 300px')).join('')}</span>
<span class="acard-top">${avatar(ctx, a)}<span><strong>${esc(a.name)}</strong><span class="meta">${district(a.district)?.[ctx.lang] ?? ''} · ${elan(ctx, list.length)}</span></span></span><span class="badges">${sample(ctx, a)}${verified(ctx, a)}</span></a>`;
  };
  return { title: T('Əmlak agentlikləri | Unvanim.az', 'Агентства недвижимости | Unvanim.az'), desc: T(`Bakıda əmlak agentlikləri: ${ctx.data.agencies.length} agentlik. Səhifələri, agentləri, elanları və telefonları.`, `Агентства недвижимости Баку: ${ctx.data.agencies.length}. Их страницы, агенты, объявления и телефоны.`), html: `${head(T('Agentliklər', 'Агентства'), T('«Yoxlanılıb» nişanı yalnız admin yoxlamasından sonra verilir.', 'Значок «Проверено» даётся только после проверки администратором.'))}
${ctx.data.agencies.length ? `<div class="acards">${ctx.data.agencies.map(one).join('')}</div>` : emptyBox(icon.agency, T('Hələ agentlik yoxdur.', 'Агентств пока нет.'))}
${joinBlock(ctx, 'agency', T('Agentliyiniz var?', 'У вас агентство?'), T('Öz səhifəniz, agentləriniz və Excel-dən toplu elan yükləmə. Pulsuzdur.', 'Своя страница, ваши агенты и загрузка объявлений из Excel. Бесплатно.'), T('Agentliyi əlavə et', 'Добавить агентство'))}` };
}

// A realtor: who they are, then all their live listings.
export function makler(ctx, id) {
  const T = tr(ctx.lang), m = ctx.data.maklers.find((x) => x.id === id);
  if (!m) return notFound(ctx);
  const all = sortListings(active(ctx).filter((l) => l.page === 'makler:' + id)), sale = all.filter((l) => l.deal === 'sale'), rent = all.filter((l) => l.deal !== 'sale');
  const deal = ['sale', 'kiraye'].includes(ctx.query.deal) ? ctx.query.deal : '', list = deal === 'sale' ? sale : deal ? rent : all;
  const firm = m.agency && ctx.data.agencies.find((a) => a.id === m.agency), areas = (m.areas ?? []).map((a) => district(a)?.[ctx.lang]).filter(Boolean);
  const chip = (v, t, n) => goForm(ctx, 'makler/' + id, v ? { deal: v } : {}, `${t} <span class="meta">${n}</span>`, `chip${deal === v ? ' on' : ''}`, ` aria-pressed="${deal === v}"`);
  const html = `${crumbs(ctx, [T('Maklerlər', 'Риелторы'), 'maklerler'], [m.name])}${profile(ctx, { x: m, name: m.name, kind: T('Makler', 'Риелтор'), badges: sample(ctx, m) + verified(ctx, m), stats: [[sale.length, T('satış', 'продажа')], [rent.length, T('kirayə', 'аренда')]], address: areas.join(', '), phone: m.phone, demo: m.demo, about: pick(ctx.lang, m.about), aboutTitle: T('Haqqında', 'О риелторе'),
    extra: firm ? `<a class="agency mini" href="${ctx.href(ctx.lang, 'agentlik/' + firm.id)}">${avatar(ctx, firm)}<strong>${esc(firm.name)}</strong><span class="meta">${T('Agentlik', 'Агентство')}</span></a>` : '',
    body: `<section class="panel"><div class="block-head"><h2>${T('Elanlar', 'Объявления')}</h2>${sale.length && rent.length ? `<div class="chips">${chip('', T('Hamısı', 'Все'), all.length)}${chip('sale', T('Satış', 'Продажа'), sale.length)}${chip('kiraye', T('Kirayə', 'Аренда'), rent.length)}</div>` : ''}</div>${list.length ? grid(ctx, list, false, true) : empty(ctx, T('Hazırda aktiv elan yoxdur.', 'Сейчас нет активных объявлений.'))}</section>${mapPanel(ctx, points(ctx, list))}` })}`;
  const own = all.some((l) => !l.demo);
  return { title: `${m.name}: ${T('makler, elanları', 'риелтор, объявления')} | Unvanim.az`, desc: clip(`${m.name}, ${T('makler', 'риелтор')}${areas.length ? ` (${areas.join(', ')})` : ''}: ${elan(ctx, all.length)}. ${pick(ctx.lang, m.about) ?? ''}`.trim(), 158, T('Bütün elanları, telefon və WhatsApp Unvanim.az-da.', 'Все объявления, телефон и WhatsApp на Unvanim.az.')), html, items: list, demo: !!m.demo || !own, noindexVariant: !!deal };
}

const maklerCard = (ctx, m) => {
  const T = tr(ctx.lang), n = active(ctx).filter((l) => l.page === 'makler:' + m.id).length, firm = m.agency && ctx.data.agencies.find((a) => a.id === m.agency);
  return `<a class="agency person" href="${ctx.href(ctx.lang, 'makler/' + m.id)}">${avatar(ctx, m)}<strong>${esc(m.name)}</strong><span class="meta">${[elan(ctx, n), (m.areas ?? []).slice(0, 2).map((a) => district(a)?.[ctx.lang]).filter(Boolean).join(', '), firm ? esc(firm.name) : ''].filter(Boolean).join(' · ')}</span>${m.demo ? sample(ctx, m) : m.verified ? `<span class="tag checked">✓ ${T('Yoxlanılıb', 'Проверено')}</span>` : ''}</a>`;
};
const joinBlock = (ctx, kind, title, text, action) => `<section class="join"><div><h2>${title}</h2><p>${text}</p></div>${ctx.api ? goForm(ctx, 'daxil-ol', { new: 1, kind }, action, 'btn primary') : `<a class="btn primary" href="https://wa.me/${OWN_PHONE.slice(1)}" target="_blank" rel="noopener">${action}</a>`}</section>`;
function maklers(ctx) {
  const T = tr(ctx.lang), list = ctx.data.maklers, own = list.some((m) => !m.demo && active(ctx).some((l) => !l.demo && l.page === 'makler:' + m.id));
  return { title: T('Maklerlər | Unvanim.az', 'Риелторы | Unvanim.az'), desc: T('Bakı və Abşeronda maklerlər: hər birinin öz səhifəsi, bütün aktiv elanları, telefonu və WhatsApp nömrəsi Unvanim.az-da.', 'Риелторы Баку и Абшерона: у каждого своя страница, все активные объявления, телефон и WhatsApp на Unvanim.az.'), demo: !own,
    html: `${head(T('Maklerlər', 'Риелторы'), T('Adına toxunun: bütün elanları bir yerdə görünür.', 'Нажмите на имя: все объявления риелтора в одном месте.'))}
${list.length ? `<div class="agencies">${list.map((m) => maklerCard(ctx, m)).join('')}</div>` : emptyBox(icon.agency, T('Hələ makler yoxdur.', 'Риелторов пока нет.'))}
${joinBlock(ctx, 'makler', T('Siz maklersiniz?', 'Вы риелтор?'), T('Öz səhifəniz olacaq: şəkliniz, nömrəniz və bütün elanlarınız bir ünvanda. Pulsuzdur.', 'У вас будет своя страница: фото, номер и все объявления по одному адресу. Бесплатно.'), T('Səhifə aç', 'Создать страницу'))}` };
}

export function agency(ctx, id) {
  const T = tr(ctx.lang), a = ctx.data.agencies.find((x) => x.id === id);
  if (!a) return notFound(ctx);
  const list = sortListings(active(ctx).filter((l) => l.agency === id)), sale = list.filter((l) => l.deal === 'sale').length;
  const agents = a.agents ?? [], team = ctx.data.maklers.filter((m) => m.agency === id);
  const html = profile(ctx, { x: a, name: a.name, kind: `${T('Əmlak agentliyi', 'Агентство недвижимости')}${district(a.district) ? ` · ${esc(district(a.district)[ctx.lang])}` : ''}`, badges: sample(ctx, a) + verified(ctx, a), stats: [[sale, T('satış', 'продажа')], [list.length - sale, T('kirayə', 'аренда')], ...(agents.length ? [[agents.length, T('agent', agents.length === 1 ? 'агент' : 'агента')]] : [])], address: pick(ctx.lang, a.address), phone: a.phone, demo: a.demo, about: pick(ctx.lang, a.about),
    body: `${team.length ? `<section class="panel"><h2>${T('Maklerlər', 'Риелторы')}</h2><div class="agencies">${team.map((m) => maklerCard(ctx, m)).join('')}</div></section>` : ''}${agents.length ? `<section class="panel"><h2>${T('Agentlər', 'Агенты')}</h2><ul class="people">${agents.map((n) => `<li><span class="logo" aria-hidden="true">${esc(initial(n))}</span>${esc(n)}</li>`).join('')}</ul></section>` : ''}
<section class="panel"><h2>${T('Elanlar', 'Объявления')} <span class="meta">${list.length}</span></h2>${list.length ? grid(ctx, list, false, true) : empty(ctx, T('Hələ elan yoxdur.', 'Объявлений пока нет.'))}</section>${mapPanel(ctx, points(ctx, list))}` });
  return { title: `${a.name} | Unvanim.az`, desc: clip(`${a.name}. ${pick(ctx.lang, a.about) ?? ''}`.trim(), 158, T('Qiymətlər, elanlar, telefon və xəritədə yer Unvanim.az-da.', 'Цены, объявления, телефон и место на карте на Unvanim.az.')), html, demo: !!a.demo };
}

function districtPage(ctx, slug) {
  const T = tr(ctx.lang), d = district(slug);
  if (!d) return notFound(ctx);
  const list = sortListings(active(ctx).filter((l) => l.district === slug)), cxs = ctx.data.complexes.filter((c) => c.district === slug);
  const title = T(`${d.az}: satılan və kirayə əmlak`, `${d.ru}: продажа и аренда недвижимости`);
  const pages = ['satiliq', 'kiraye'].map((deal) => ({ deal, type: '', rooms: '', place: slug })).filter((p) => landingList(ctx.data.listings, p).length);
  const links = pages.flatMap((p) => [[landingTitle(ctx.lang, p), landingPath(p)], ...neighbours(ctx.lang, ctx.data.listings, p).filter((g) => g.key === 'type').flatMap((g) => g.items.map(([, path]) => [landingTitle(ctx.lang, parseLanding(path)), path]))]);
  const html = `${crumbs(ctx, [T('Elanlar', 'Объявления'), 'elanlar'], [d[ctx.lang]])}${head(title, `${elan(ctx, list.length)}${list.length ? `, ${priceText(ctx.lang, list)}` : ''}`)}
${links.length ? `<div class="chips links">${links.map(([t, path]) => `<a href="${ctx.href(ctx.lang, path)}">${esc(t)}</a>`).join('')}</div>` : ''}
${list.length ? `<div class="results cx"><div class="result-list">${grid(ctx, list, false, true, true)}</div><div class="result-map">${mapBox(points(ctx, list))}</div></div>` : empty(ctx, T('Bu rayonda hələ elan yoxdur.', 'В этом районе пока нет объявлений.'))}
${cxs.length ? `<section class="block"><h2>${T('Yaşayış kompleksləri', 'Жилые комплексы')}</h2><div class="grid">${cxs.map((c) => complexCard(ctx, c)).join('')}</div></section>` : ''}`;
  return { title: `${title} | Unvanim.az`, desc: fit(`${title}: ${elan(ctx, list.length)}.`, ...(list.length ? facts(ctx.lang, list).slice(0, 3).map(([k, v]) => `${k}: ${v}.`) : []), direct(T), T('Şəkillər və xəritə.', 'Фото и карта.')), html, items: list, trail: [[T('Elanlar', 'Объявления'), 'elanlar'], [d[ctx.lang], 'rayon/' + slug]] };
}

// The button of the filter window.
export const foundText = (lang, n) => (n ? `<span data-result>${n}</span> ${tr(lang)('elanı göstər', 'объявл. показать')}` : tr(lang)('Uyğun elan yoxdur', 'Нет подходящих объявлений'));
// "Satış · Mənzil · Nəsimi · 100 000 ₼-dək" instead of raw filter names.
export function searchLabel(ctx, q) {
  const T = tr(ctx.lang), known = ['deal', 'type', 'district', 'metro', 'rooms', 'min', 'max', 'video', 'area', 'sort'];
  const rest = Object.keys(q).filter((k) => !known.includes(k)).length;
  return [q.deal === 'kiraye' ? T('Kirayə', 'Аренда') : q.deal ? label(ctx.lang, DEALS, q.deal) : '', q.type ? typeName(ctx.lang, q.type) : '', q.rooms ? `${q.rooms} ${T('otaq', 'комн.')}` : '', district(q.district)?.[ctx.lang], q.metro ? `${T('m.', 'м.')} ${metroName(ctx.lang, q.metro)}` : '',
    priceRange(ctx.lang, q.min, q.max), q.area ? T('xəritədə çəkilən sahə', 'область на карте') : '', q.video ? T('videolu', 'с видео') : '', rest ? T(`daha ${rest} filtr`, `ещё фильтров: ${rest}`) : ''].filter(Boolean).join(' · ') || T('Bütün elanlar', 'Все объявления');
}

function favorites(ctx) {
  const T = tr(ctx.lang), list = ctx.data.listings.filter((l) => ctx.user?.fav?.includes(l.id)), saved = ctx.user?.searches ?? [];
  const html = `${head(T('Seçilmişlər', 'Избранное'), T('Yalnız bu cihazda saxlanılır.', 'Хранится только на этом устройстве.'))}
${list.length ? grid(ctx, list) : emptyBox(icon.heart, T('Hələ heç nə seçməmisiniz. Elandakı ürəyə toxunun.', 'Пока пусто. Нажмите на сердечко в объявлении.'), `<a class="btn primary" href="${ctx.href(ctx.lang, 'elanlar')}">${T('Elanlara bax', 'Смотреть объявления')}</a>`)}
<section class="block"><h2>${T('Yadda saxlanmış axtarışlar', 'Сохранённые поиски')}</h2>${saved.length ? `<ul class="saved">${saved.map((s, i) => `<li><a href="${ctx.href(ctx.lang, 'elanlar', s)}"><span class="ico">${icon.search}</span><span><b>${esc(searchLabel(ctx, s))}</b><small>${elan(ctx, filterListings(ctx.data.listings, s).length)}</small></span></a><button type="button" class="round" data-action="drop-search" data-i="${i}" aria-label="${T('Sil', 'Удалить')}">${icon.x}</button></li>`).join('')}</ul>` : `<p class="meta">${T('Axtarış səhifəsində «Axtarışı yadda saxla» düyməsini basın.', 'Нажмите «Сохранить поиск» на странице поиска.')}</p>`}</section>`;
  return { title: T('Seçilmişlər | Unvanim.az', 'Избранное | Unvanim.az'), desc: '', html, private: true };
}

function compare(ctx) {
  const T = tr(ctx.lang), ids = (ctx.query.ids ? ctx.query.ids.split(',').map(Number) : ctx.user?.cmp ?? []).slice(0, 3);
  const list = ids.map((i) => ctx.data.listings.find((l) => l.id === i)).filter(Boolean);
  const row = (name, fn) => `<tr><th>${name}</th>${list.map((l) => `<td>${fn(l)}</td>`).join('')}</tr>`;
  const html = `${head(T('Müqayisə', 'Сравнение'), T('Ən çoxu 3 elan.', 'Не более 3 объявлений.'))}
${list.length ? `<div class="scroll-x"><table class="compare"><tr><th></th>${list.map((l) => `<td>${photo(ctx, l.photos?.[0], listingTitle(ctx.lang, l))}<a href="${ctx.href(ctx.lang, listingPath(l))}">${esc(listingTitle(ctx.lang, l))}</a><button type="button" class="link" data-action="compare-remove" data-id="${l.id}">${T('Çıxar', 'Убрать')}</button></td>`).join('')}</tr>
${row(T('Qiymət', 'Цена'), (l) => money(ctx.lang, l.price, l.deal))}${row(T('m² / sot', 'За м² / сотку'), (l) => (unitPrice(l) ? `${num(unitPrice(l))} ₼` : '—'))}${row(T('Sahə', 'Площадь'), (l) => sizeText(ctx.lang, l))}${row(T('Mərtəbə', 'Этаж'), (l) => (l.floor ? floorRow(ctx, l)[1] : '—'))}${row(T('Sənəd', 'Документ'), (l) => l.doc ? label(ctx.lang, DOCS, l.doc) : '—')}</table></div>` : emptyBox(icon.grid, T('Elanın səhifəsində «Müqayisə» seçin, burada yan-yana görəcəksiniz.', 'Отметьте «Сравнить» на странице объявления, и они появятся здесь рядом.'), `<a class="btn primary" href="${ctx.href(ctx.lang, 'elanlar')}">${T('Elanlara bax', 'Смотреть объявления')}</a>`)}`;
  return { title: T('Müqayisə | Unvanim.az', 'Сравнение | Unvanim.az'), desc: '', html, private: true };
}

function localOnly(ctx, title) {
  const T = tr(ctx.lang);
  return { title: `${title} | Unvanim.az`, desc: '', private: true, html: `${head(title)}${emptyBox(icon.user, T('Sınaq linkində hesab yoxdur. Elan vermə və bot yoxlamasını hesabsız sınaya bilərsiniz.', 'На тестовой ссылке нет аккаунтов. Подачу объявления и проверку ботом можно попробовать без входа.'), `<a class="btn primary" href="${ctx.href(ctx.lang, 'elan-ver')}">${icon.plus}${T('Pulsuz elan ver', 'Подать бесплатно')}</a><a class="btn" href="${ctx.href(ctx.lang, 'kabinet')}">${T('Mənim elanlarım', 'Мои объявления')}</a>`)}` };
}

export function notFound(ctx) {
  const T = tr(ctx.lang), L = (p, q) => ctx.href(ctx.lang, p, q);
  return { title: T('Səhifə tapılmadı', 'Страница не найдена'), desc: '', status: 404, private: true, html: `<div class="lost"><span class="lost-n" aria-hidden="true">404</span><h1>${T('Səhifə tapılmadı', 'Страница не найдена')}</h1><p class="lead">${T('Belə səhifə yoxdur və ya silinib. Buradan davam edin:', 'Такой страницы нет или она удалена. Продолжите отсюда:')}</p>
<div class="tiles"><a href="${L('satiliq')}">${icon.sale}${T('Alış', 'Купить')}</a><a href="${L('kiraye')}">${icon.rent}${T('Kirayə', 'Снять')}</a><a href="${L('yeni-tikililer')}">${icon.build}${T('Yeni tikililər', 'Новостройки')}</a><a href="${L('xerite')}">${icon.map}${T('Xəritə', 'Карта')}</a></div><p><a class="btn" href="${L('')}">${T('Ana səhifə', 'На главную')}</a></p></div>` };
}
// Shown when the server does not answer.
export function failed(ctx) {
  const T = tr(ctx.lang);
  return `<div class="lost"><h1>${T('Səhifə açılmadı', 'Страница не открылась')}</h1>${emptyBox(icon.alert, T('Server cavab vermədi. İnternet bağlantınızı yoxlayın və yenidən cəhd edin.', 'Сервер не ответил. Проверьте интернет и попробуйте ещё раз.'), `<button type="button" class="btn primary" data-action="retry">${T('Yenidən cəhd et', 'Повторить')}</button>`)}</div>`;
}

export function render(ctx) {
  const [a = '', b = ''] = ctx.path.split('/');
  const id = b.split('-')[0];
  const routes = {
    '': () => home(ctx), satiliq: () => landing(ctx), kiraye: () => landing(ctx), elanlar: () => search(ctx), xerite: () => search(ctx, true), elan: () => listing(ctx, id),
    'yeni-tikililer': () => complexes(ctx), insaatcilar: () => developer(ctx, b),
    agentlikler: () => agencies(ctx), agentlik: () => agency(ctx, b), maklerler: () => maklers(ctx), makler: () => makler(ctx, b), rayon: () => districtPage(ctx, b),
    secilmisler: () => favorites(ctx), muqayise: () => compare(ctx), ...Object.fromEntries(Object.keys(INFO).map((k) => [k, () => infoPage(ctx, k, { crumbs, head, icon, goForm })])),
    'daxil-ol': () => localOnly(ctx, tr(ctx.lang)('Daxil ol', 'Войти')),
  };
  return (ctx.routes?.[a] ?? routes[a] ?? (() => notFound(ctx)))(b);
}


const PRICES = { sale: [[0, 100000], [100000, 200000], [200000, 400000], [400000, '']], rent: [[0, 700], [700, 1200], [1200, 2500], [2500, '']] };
// The search pill: three segments, each with its own popover.
function searchPill(ctx) {
  const T = tr(ctx.lang), own = parseLanding(ctx.path), q = own ? landingQuery(own) : ctx.query;
  const metros = [...new Set(ctx.data.listings.map((l) => l.metro).filter(Boolean))].sort();
  const used = DISTRICTS.filter((d) => ctx.data.listings.some((l) => l.district === d.slug));
  const radio = (name, v, text, cur, cls = '') => `<label class="${cls}"><input type="radio" name="${name}" value="${esc(v)}"${String(cur ?? '') === String(v) ? ' checked' : ''}><span>${text}</span></label>`;
  const rent = ['rent', 'daily', 'kiraye'].includes(q.deal);
  const where = (q.metro && metroName(ctx.lang, q.metro)) || district(q.district)?.[ctx.lang] || T('Rayon, metro', 'Район, метро');
  const kind = q.type ? typeName(ctx.lang, q.type) : T('Hamısı', 'Все');
  const price = priceRange(ctx.lang, q.min, q.max) || T('İstənilən', 'Любая');
  const seg = (k, name, value) => `<button type="button" class="seg" data-action="seg" data-seg="${k}" aria-expanded="false"><b>${name}</b><span data-value="${k}">${esc(value)}</span></button>`;
  return `<form class="pill pill-form" data-form="search" action="${ctx.href(ctx.lang, 'elanlar')}" method="get" role="search">
<button type="button" class="pill-small" data-action="pill-open"><b>${esc(where === T('Rayon, metro', 'Район, метро') ? T('İstənilən yer', 'Где угодно') : where)}</b><i></i><b>${q.type ? esc(kind) : T('Əmlak', 'Жильё')}</b><i></i><b>${q.min || q.max ? esc(price) : T('Qiymət', 'Цена')}</b><span class="go">${icon.search}</span></button>
<div class="pill-big"><button type="button" class="pill-x round" data-action="pill-close" aria-label="${T('Bağla', 'Закрыть')}">✕</button>
<input type="hidden" name="deal" value="${esc(q.deal ?? '')}">
<div class="segs">${seg('where', T('Yer', 'Где'), where)}${seg('type', T('Əmlak növü', 'Тип жилья'), kind)}${seg('price', T('Qiymət', 'Цена'), price)}<button class="go" aria-label="${T('Axtar', 'Найти')}">${icon.search}<span>${T('Axtar', 'Найти')}</span></button></div>
<div class="pop pop-where" data-pop="where" hidden><p>${T('Rayonlar', 'Районы')}</p><div class="opts">${radio('district', '', T('Hamısı', 'Все'), q.district)}${used.map((d) => radio('district', d.slug, d[ctx.lang], q.district)).join('')}</div>
${metros.length ? `<p>${T('Metro', 'Метро')}</p><div class="opts">${radio('metro', '', T('Fərq etməz', 'Любое'), q.metro)}${metros.map((m) => radio('metro', m, metroName(ctx.lang, m), q.metro)).join('')}</div>` : ''}</div>
<div class="pop pop-type" data-pop="type" hidden><div class="tiles">${radio('type', '', `${icon.grid}${T('Hamısı', 'Все')}`, q.type)}${Object.keys(TYPES).map((k) => radio('type', k, `${TYPE_ICON[k]}${typeName(ctx.lang, k)}`, q.type)).join('')}</div></div>
<div class="pop pop-price" data-pop="price" hidden><p>${T('Qiymət aralığı, ₼', 'Диапазон цены, ₼')}</p><div class="range"><input name="min" type="number" min="0" inputmode="numeric" placeholder="${T('min', 'от')}" aria-label="${T('Minimum qiymət', 'Цена от')}" value="${esc(q.min ?? '')}"><input name="max" type="number" min="0" inputmode="numeric" placeholder="${T('maks', 'до')}" aria-label="${T('Maksimum qiymət', 'Цена до')}" value="${esc(q.max ?? '')}"></div>
<div class="opts">${PRICES[rent ? 'rent' : 'sale'].map(([a, b]) => `<button type="button" class="chip" data-action="range" data-min="${a || ''}" data-max="${b}">${priceRange(ctx.lang, a, b)}</button>`).join('')}</div></div></div></form>`;
}

export function layout(ctx, main) {
  const T = tr(ctx.lang), L = (p, q) => ctx.href(ctx.lang, p, q);
  const other = ctx.lang === 'az' ? 'ru' : 'az';
  const [first = ''] = ctx.path.split('/');
  const own = parseLanding(ctx.path), deal = own ? landingQuery(own).deal : ctx.query.deal;
  const tabs = [
    [icon.sale, T('Alış', 'Купить'), L('satiliq'), deal === 'sale'],
    [icon.rent, T('Kirayə', 'Снять'), L('kiraye'), ['rent', 'daily', 'kiraye'].includes(deal)],
    [icon.build, T('Yeni tikililər', 'Новостройки'), L('yeni-tikililer'), ['yeni-tikililer', 'kompleks', 'insaatcilar'].includes(first)],
    [icon.agency, T('Agentliklər', 'Агентства'), L('agentlikler'), ['agentlikler', 'agentlik', 'maklerler', 'makler'].includes(first)],
  ];
  const links = tabs.map(([i, t, u, on]) => `<a href="${u}"${on ? ' aria-current="page"' : ''}>${i}<span>${t}</span></a>`).join('');
  const menu = [
    [L('secilmisler'), `${T('Seçilmişlər', 'Избранное')}${ctx.user?.fav?.length ? ` (${ctx.user.fav.length})` : ''}`],
    [L('muqayise'), `${T('Müqayisə', 'Сравнить')}${ctx.user?.cmp?.length ? ` (${ctx.user.cmp.length})` : ''}`],
    [L('xerite'), T('Xəritə', 'Карта')],
    [L('maklerler'), T('Maklerlər', 'Риелторы')],
    [L(ctx.me ? 'kabinet' : 'daxil-ol'), ctx.me ? T('Kabinet', 'Кабинет') : T('Daxil ol', 'Войти')],
    [L('kabinet'), T('Mənim elanlarım', 'Мои объявления')],
    [L('elan-ver'), T('Pulsuz elan ver', 'Подать бесплатно')],
  ].map(([u, t]) => `<a href="${u}">${t}</a>`).join('') + `<hr>${infoLinks(ctx, ['haqqimizda', 'suallar', 'tehlukesiz-alis', 'elaqe'])}`;
  const otherName = ` lang="${other}" aria-label="${other === 'ru' ? 'Русский' : 'Azərbaycanca'}"`;
  const langLink = Object.values(ctx.query).some(Boolean) ? goForm(ctx, ctx.path, ctx.query, other.toUpperCase(), 'lang', otherName, other) : `<a class="lang" href="${ctx.href(other, ctx.path)}" hreflang="${other}"${otherName}>${other.toUpperCase()}</a>`;
  const brand = `<a class="brand" href="${L('')}">${LOGO}<span>Unvanim.az</span></a>`;
  const tab = (u, i, t, on, cls) => `<a${cls ? ` class="${cls}"` : ''} href="${u}"${on ? ' aria-current="page"' : ''}>${i}<span>${t}</span></a>`;
  return `<a class="skip" href="#main" data-action="skip">${T('Məzmuna keç', 'К содержимому')}</a>
<header class="hdr ${first === '' ? 'home' : 'inner'} page-${first || 'home'}"><div class="hdr-row">${brand}
<nav class="tabs-main" aria-label="${T('Əsas menyu', 'Главное меню')}">${links}</nav>
<div class="hdr-tail"><a class="btn primary give" href="${L('elan-ver')}">${icon.plus}<span>${T('Pulsuz elan ver', 'Подать бесплатно')}</span></a>${langLink}
<a class="round profile" href="${L(ctx.me ? 'kabinet' : 'daxil-ol')}" aria-label="${ctx.me ? T('Kabinet', 'Кабинет') : T('Daxil ol', 'Войти')}">${icon.user}</a>
<details class="burger"><summary class="round" aria-label="${T('Menyu', 'Меню')}">${icon.menu}</summary><nav>${menu}</nav></details></div></div>
${searchPill(ctx)}</header>
<main id="main" tabindex="-1" class="m-${first || 'home'}">${main}</main>
${['kabinet', 'daxil-ol'].includes(first) ? `<nav class="phone-info" aria-label="${T('Məlumat', 'Информация')}">${infoLinks(ctx)}</nav>` : ''}
${ctx.user?.cmp?.length ? `<a class="compare-bar" href="${L('muqayise')}">${T('Müqayisə et', 'Сравнить')} (${ctx.user.cmp.length})</a>` : ''}
<footer class="foot"><div>${brand}<p>${T('Pulsuz əmlak portalı.', 'Бесплатный портал недвижимости.')}</p></div>
<nav>${tabs.map(([, t, u]) => `<a href="${u}">${t}</a>`).join('')}<a href="${L('xerite')}">${T('Xəritə', 'Карта')}</a></nav>
<nav><a href="${L('elan-ver')}">${T('Elan ver', 'Подать объявление')}</a><a href="${L('kabinet')}">${T('Mənim elanlarım', 'Мои объявления')}</a>${infoLinks(ctx, ['agentlikler-ucun', 'qaydalar', 'tehlukesiz-alis'])}</nav>
<nav>${infoLinks(ctx, ['haqqimizda', 'elaqe', 'suallar', 'sertler', 'mexfilik'])}</nav>
<p class="attr">${[...(ctx.data?.listings || []), ...(ctx.data?.complexes || [])].some((x) => x.demo) ? T('Sınaq versiyası: «Nümunə» yazılan elan, kompleks və agentliklər uydurmadır. ', 'Тестовая версия: всё с пометкой «Пример» вымышлено. ') : ''}${T('Xəritə', 'Карта')}: © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap contributors</a></p></footer>
${['elan', 'kompleks'].includes(first) ? '' : `<nav class="tabbar" aria-label="${T('Alt menyu', 'Нижнее меню')}">${tab(L(''), icon.search, T('Axtar', 'Поиск'), first === '')}${tab(L('secilmisler'), icon.heart, T('Seçilmişlər', 'Избранное'), first === 'secilmisler')}${tab(L('elan-ver'), icon.plus, T('Elan ver', 'Подать'), first === 'elan-ver', 'give')}${tab(L(ctx.me ? 'kabinet' : 'daxil-ol'), icon.user, T('Profil', 'Профиль'), ['kabinet', 'daxil-ol'].includes(first))}</nav>`}`;
}
