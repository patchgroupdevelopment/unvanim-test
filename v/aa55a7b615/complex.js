// The page of a residential complex: a small site of its own. Every section is left out when it has no data.
// Loaded only with that page; the Worker renders the same markup.
import { esc, tr, pick, num, dec, district, label, metroName, COMPLEX_STATUS } from './core.js';
import { mortgage, nearest } from './logic.js';
import { MEDIA } from './media.js';
import { icon, svg, src, photo, player, sample, cname, initial, metres, nearList, mapBox, complexPoints, showCard, grid, active, clip, notFound } from './views.js';

const i = (d) => svg(d);
// key: [icon, az, ru]
export const AMENITIES = {
  yard: [i('<path d="M12 21v-7M12 14c-4 0-6-2.500-6-5.500S9 3 12 3s6 2.500 6 5.500-2 5.500-6 5.500zM4 21h16"/>'), 'Yaşıl həyət', 'Зелёный двор'],
  playground: [i('<path d="M4 21V6l5-3 5 3v15M4 10h10M14 12l6 9M4 15h10"/>'), 'Uşaq meydançası', 'Детская площадка'],
  security: [icon.shield, '24 saat mühafizə', 'Охрана 24 часа'],
  cctv: [i('<path d="M3 7l12-3 2 6-12 3zM8 12v5H3M17 8l4-1"/><path d="M3 14v6"/>'), 'Kamera nəzarəti', 'Видеонаблюдение'],
  parking: [i('<path d="M4 4h16v16H4z"/><path d="M10 17V8h3.500a2.700 2.700 0 0 1 0 5.500H10"/>'), 'Yeraltı parkinq', 'Подземная парковка'],
  lift: [i('<path d="M5 3h14v18H5zM12 3v18"/><path d="M8 10l1-2 1 2M14.500 13l1 2 1-2"/>'), 'Lift', 'Лифт'],
  generator: [i('<path d="M13 3L5 14h6l-1 7 9-12h-6z"/>'), 'Generator', 'Генератор'],
  pool: [i('<path d="M3 17c1.500-1.300 3-1.300 4.500 0s3 1.300 4.500 0 3-1.300 4.500 0 3 1.300 4.500 0M3 21c1.500-1.300 3-1.300 4.500 0s3 1.300 4.500 0 3-1.300 4.500 0 3 1.300 4.500 0M8 14V6a2 2 0 0 1 4 0M16 14V6a2 2 0 0 1 4 0M8 10h8"/>'), 'Hovuz', 'Бассейн'],
  gym: [i('<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>'), 'İdman zalı', 'Спортзал'],
  lobby: [i('<path d="M4 12V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4M4 12a2 2 0 0 0-2 2v4h20v-4a2 2 0 0 0-4 0v1H6v-1a2 2 0 0 0-2-2zM5 18v2M19 18v2"/>'), 'Lobbi', 'Лобби'],
  concierge: [i('<path d="M3 18h18M5 18a7 7 0 0 1 14 0M12 11V8M10 8h4"/>'), 'Konsyerj', 'Консьерж'],
  kindergarten: [i('<circle cx="12" cy="9" r="6"/><path d="M12 15v6M9.500 8.500h.010M14.500 8.500h.010M9.500 11.500c1.500 1.200 3.500 1.200 5 0"/>'), 'Uşaq bağçası', 'Детский сад'],
  shop: [i('<path d="M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2"/>'), 'Mağazalar', 'Магазины'],
  cafe: [i('<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3"/>'), 'Kafe', 'Кафе'],
  pharmacy: [i('<path d="M4 4h16v16H4zM12 8v8M8 12h8"/>'), 'Aptek', 'Аптека'],
  ramp: [i('<circle cx="10" cy="4.500" r="1.500"/><path d="M10 8v6h5l3 6M10 11h4M8 11.500a5 5 0 1 0 6 7"/>'), 'Pandus', 'Пандус'],
  storage: [i('<path d="M3 8l9-5 9 5v13H3zM7 21v-9h10v9M7 16h10"/>'), 'Anbar otaqları', 'Кладовые'],
  charge: [i('<path d="M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M3 21h13M10 7l-2 4h3l-2 4M14 11h2a2 2 0 0 1 2 2v3a1.500 1.500 0 0 0 3 0V9l-3-3"/>'), 'Elektromobil doldurma', 'Зарядка электромобилей'],
};
export const TECH = {
  structure: ['Konstruksiya', 'Конструкция'], facade: ['Fasad', 'Фасад'], heating: ['İstilik', 'Отопление'], gas: ['Qaz', 'Газ'],
  water: ['Su', 'Вода'], lifts: ['Liftlər', 'Лифты'], finish: ['Təhvil vəziyyəti', 'Отделка при сдаче'], docs: ['Sənəd', 'Документы'],
};
export const GROUPS = { out: ['Çöldən', 'Снаружи'], in: ['İçəridən', 'Внутри'], yard: ['Həyət', 'Двор'], view: ['Mənzərə', 'Вид'] };
export const PLAN_STATE = { sale: ['Satışda', 'В продаже'], few: ['Az qalıb', 'Осталось мало'], sold: ['Satılıb', 'Продано'] };

const MONTHS = { az: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'], ru: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'] };
const OF_MONTH = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const month = (lang, s) => (/^\d{4}-\d{2}/.test(s ?? '') ? `${MONTHS[lang][+s.slice(5, 7) - 1]} ${s.slice(0, 4)}` : '');
const day = (lang, s) => (s?.length > 7 ? `${+s.slice(8, 10)} ${(lang === 'ru' ? OF_MONTH : MONTHS.az)[+s.slice(5, 7) - 1]} ${s.slice(0, 4)}` : month(lang, s));
const paras = (text) => esc(text).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`);
const m2 = (v) => `${dec(v)} m²`;
// A school or a kindergarten is a number on the map; Russian readers get it as «Школа №203».
const NEAR = { school: ['Məktəb', 'Школа'], kindergarten: ['Uşaq bağçası', 'Детский сад'], park: ['Park', 'Парк'], clinic: ['Xəstəxana, klinika', 'Больница, клиника'], mall: ['Ticarət mərkəzi', 'Торговый центр'] };
const placeName = (lang, [az, , , ru], kind) => {
  const n = az.match(/^(\d+)\s*(saylı|№|nömrəli)/i)?.[1];
  return lang === 'ru' ? (n ? `№${n}` : ru ?? az) : n && ['school', 'kindergarten'].includes(kind) ? `${n} saylı` : az;
};

// Plans as filled in, or the older "rooms, from, to" list with a price worked out from the price of a metre.
export const plansOf = (c) => (c.plans?.length ? c.plans : (c.layouts ?? []).map((p) => ({ rooms: p.rooms, area: p.min, max: p.max, price: c.priceFrom ? p.min * c.priceFrom : 0, about: true })));
const planName = (lang, p) => `${p.rooms}${tr(lang)(' otaqlı', '-комн.')}${p.name ? ` ${p.name}` : ''}`;
// Monthly payment for the calculator of the page, in whole manats.
export const monthly = (price, mode, down, term, rate) => Math.round(mode === 'inst' ? mortgage(price, down, term / 12, 0) : mortgage(price, down, term, rate));

export function complexPage(ctx, id) {
  const { lang } = ctx, T = tr(lang), c = ctx.data.complexes.find((x) => x.id === id);
  if (!c) return notFound(ctx);
  const say = (v) => esc(pick(lang, v) ?? ''), L = (p, q) => ctx.href(lang, p, q);
  const name = cname(c), title = esc(name.replace(/^["«]|["»]$/g, '')), dev = ctx.data.developers.find((x) => x.id === c.developer);
  const list = active(ctx).filter((l) => l.complex === c.id), plans = plansOf(c);
  const from = (v) => T(`${num(v)} ₼-dan`, `от ${num(v)} ₼`);
  const cover = c.cover ?? c.photos?.[0], place = [district(c.district)?.[lang], c.metro && `${T('m.', 'м.')} ${metroName(lang, c.metro)}`].filter(Boolean).map(esc).join(', ');
  const hello = c.demo ? T('(Nümunə) ', '(Демо) ') : '', whats = c.whatsapp || c.phone;
  const wa = (text) => whats && `https://wa.me/${whats.slice(1)}?text=${encodeURIComponent(`${hello}${T('Salam!', 'Здравствуйте!')} ${text}`)}`;
  const ask = wa(T(`${name} kompleksi haqqında məlumat almaq istəyirəm.`, `Хочу узнать о комплексе ${name}.`));
  const waBtn = (cls, text = 'WhatsApp', to = ask) => (whats ? `<a class="btn wa ${cls}" href="${to}" target="_blank" rel="noopener">${icon.wa}<span>${text}</span></a>` : '');
  const callBtn = (cls) => (c.phone ? `<a class="btn ${cls}" href="tel:${c.phone}">${icon.phone}<span>${T('Zəng et', 'Позвонить')}</span></a>` : '');
  const h2 = (text, sub = '') => `<header class="cx-h"><h2>${text}</h2>${sub ? `<p>${sub}</p>` : ''}</header>`;
  const menu = [];
  const part = (key, menuName, cls, body) => { if (!body) return ''; if (menuName) menu.push([key, menuName]); return `<section class="cx-s ${cls}" id="${key}">${body}</section>`; };
  const all = (pics) => esc(JSON.stringify(pics.filter((p) => typeof p !== 'number' || MEDIA[p])));

  /* 1. opening */
  const words = title.split(' ').map((w, n) => `<span style="--d:${n}">${w}</span>`).join(' ');
  const big = typeof cover === 'number' && MEDIA[cover];
  const hero = `<section class="cx-hero${cover == null ? ' plain' : ''}">
<div class="cx-hero-pic">${cover == null ? '' : big ? `<img src="${src(ctx, cover, 1600)}" srcset="${big.s.map((w) => `${ctx.asset}img/${cover}-${w}.webp ${w}w`).join(', ')}" sizes="(max-width:767px) 165vw, 100vw" width="${big.w}" height="${big.h}" alt="${title}" fetchpriority="high"${big.x != null ? ` style="object-position:${big.x}% ${big.y}%"` : ''}>` : `<img src="${esc(cover)}" alt="${title}" fetchpriority="high">`}${c.film ? `<video muted loop playsinline preload="none" data-film="${esc(c.film)}" aria-hidden="true" tabindex="-1"></video>` : ''}</div>
<div class="cx-hero-in">
<div class="cx-hero-top">${c.logo != null ? `<span class="cx-logo">${photo(ctx, c.logo, '', true, '120px', 1)}</span>` : ''}${c.demo ? sample(ctx, c) : ''}</div>
<h1>${words}</h1>
<div class="cx-hero-foot"><div class="cx-hero-say">${pick(lang, c.tagline) ? `<p>${say(c.tagline)}</p>` : ''}<small>${icon.pin}${place}</small></div>
<dl>${c.priceFrom ? `<div><dt>${T('1 m² qiyməti', 'Цена за м²')}</dt><dd>${from(c.priceFrom)}</dd></div>` : ''}${c.handover ? `<div><dt>${T('Təhvil', 'Сдача')}</dt><dd>${month(lang, c.handover)}</dd></div>` : ''}</dl>
<div class="cx-hero-go">${plans.length ? `<a class="btn primary big" href="#planlar" data-action="cx-go">${T('Planlara bax', 'Планировки')}</a>` : ''}${waBtn('big')}</div></div></div></section>`;

  /* 3. key figures */
  const figures = [
    [c.buildings, T('bina', c.buildings === 1 ? 'корпус' : c.buildings < 5 ? 'корпуса' : 'корпусов')], [c.floors, T('mərtəbə', 'этажей')], [c.flats && num(c.flats), T('mənzil', 'квартир')],
    [c.land && `${dec(c.land)}<i>${T('ha', 'га')}</i>`, T('ərazi', 'территория')], [c.ceiling && `${dec(c.ceiling)}<i>${T('m', 'м')}</i>`, T('tavan hündürlüyü', 'высота потолков')], [c.parking && num(c.parking), T('parkinq yeri', 'мест на парковке')],
    [c.handover && c.handover.split('-').reverse().join('.'), T('təhvil', 'сдача')], [label(lang, COMPLEX_STATUS, c.status), T('status', 'статус'), 1],
  ].filter(([v]) => v);
  const numbers = `<section class="cx-s cx-num" aria-label="${T('Əsas rəqəmlər', 'Главные цифры')}"><ul class="n${figures.length}">${figures.map(([v, k, word]) => `<li${word ? ' class="word"' : ''}><b>${v}</b><span>${k}</span></li>`).join('')}</ul></section>`;

  /* 4. about */
  const text = pick(lang, c.about) ?? '', [lead = '', ...rest] = text ? paras(text) : [];
  const show = (c.gallery?.flatMap((g) => g.photos) ?? c.photos ?? []).filter((p) => p !== cover);
  const pics = [c.gallery?.find((g) => g.group === 'in')?.photos[1], c.gallery?.find((g) => g.group === 'yard')?.photos[0], c.gallery?.find((g) => g.group === 'in')?.photos[2]].filter((p) => p != null);
  while (pics.length < 3 && show.some((p) => !pics.includes(p))) pics.push(show.find((p) => !pics.includes(p)));
  const about = part('haqqinda', T('Haqqında', 'О комплексе'), 'cx-about', text || pics.length ? `${text ? `<div class="cx-w cx-lead"><h2 class="sr">${T('Kompleks haqqında', 'О комплексе')}</h2><div class="big">${lead}</div>${rest.length ? `<div class="more">${rest.join('')}</div>` : ''}</div>` : ''}
${pics.length ? `<figure class="cx-wide">${photo(ctx, pics[0], name, false, '100vw', 2)}</figure>` : ''}${pics.length > 2 ? `<div class="cx-w cx-pair"><figure>${photo(ctx, pics[1], name, false, '(max-width:767px) 100vw, 55vw', 4 / 3)}</figure><figure>${photo(ctx, pics[2], name, false, '(max-width:767px) 100vw, 40vw', 4 / 5)}</figure></div>` : ''}` : '');

  /* 5. plans */
  const rooms = [...new Set(plans.map((p) => p.rooms))].sort((a, b) => a - b);
  const first = Math.max(0, plans.findIndex((p) => p.state !== 'sold')), drawn = plans.some((p) => p.photo != null);
  const drawings = plans.filter((p) => p.photo != null).map((p) => p.photo);
  const size = (p) => (p.max && p.max !== p.area ? `${dec(p.area)}–${m2(p.max)}` : m2(p.area));
  const state = (p) => (p.state ? `<span class="st ${p.state}">${PLAN_STATE[p.state][lang === 'ru' ? 1 : 0]}</span>` : '');
  const planAsk = (p) => wa(T(`${name}: ${planName(lang, p)} planı (${size(p)}) haqqında soruşmaq istəyirəm.`, `${name}: хочу спросить о планировке ${planName(lang, p)} (${size(p)}).`));
  const plan = part('planlar', T('Planlar', 'Планировки'), 'cx-plans', plans.length ? `<div class="cx-w">${h2(T('Planlar və qiymətlər', 'Планировки и цены'))}
<div class="cx-plan${drawn ? '' : ' list-only'}"${drawn ? ` data-gallery="${all(drawings)}" data-title="${title}"` : ''}>
${drawn ? `<div class="cx-stage">${plans.map((p, n) => `<figure data-i="${n}"${n === first ? '' : ' hidden'}>${p.photo != null ? `<button type="button" data-action="zoom" data-i="${drawings.indexOf(p.photo)}" aria-label="${T('Planı böyüt', 'Увеличить план')} ${esc(p.name ?? '')}">${photo(ctx, p.photo, `${T('Plan', 'План')} ${planName(lang, p)}, ${size(p)}`, false, '(max-width:959px) 96vw, 760px', 4 / 3)}<span class="round">${icon.full}</span></button>` : `<span class="none">${T('Plan şəkli yoxdur', 'Нет чертежа')}</span>`}
<figcaption><p><b>${planName(lang, p)}</b><span>${size(p)}</span></p>${p.state === 'sold' ? '' : waBtn('', T('Bu plan haqqında soruş', 'Спросить об этом плане'), planAsk(p))}</figcaption></figure>`).join('')}</div>` : ''}
<div class="cx-list">${rooms.length > 1 ? `<div class="cx-rooms" role="group" aria-label="${T('Otaq sayı', 'Число комнат')}"><button type="button" class="chip on" data-action="cx-rooms" data-r="" aria-pressed="true">${T('Hamısı', 'Все')}</button>${rooms.map((r) => `<button type="button" class="chip" data-action="cx-rooms" data-r="${r}" aria-pressed="false">${r} ${T('otaq', 'комн.')}</button>`).join('')}</div>` : ''}
<ul>${plans.map((p, n) => `<li data-r="${p.rooms}">${drawn ? `<button type="button" data-action="cx-plan" data-i="${n}" aria-pressed="${n === first}">` : '<div>'}<span><b>${planName(lang, p)}</b><small>${size(p)}</small></span><span class="pr">${p.state === 'sold' ? '' : p.price ? `<b>${p.about ? from(p.price) : `${num(p.price)} ₼`}</b>` : ''}${state(p)}</span>${drawn ? '</button>' : '</div>'}</li>`).join('')}</ul>
${plans.some((p) => p.about && p.price) ? `<p class="meta">${T('Təxmini hesab: ən kiçik sahə × m² qiyməti.', 'Примерный расчёт: минимальная площадь × цена за м².')}</p>` : ''}</div></div></div>` : '');

  /* 6. master plan */
  const pins = c.master?.pins ?? [];
  const master = part('erazi', T('Ərazi', 'Территория'), 'cx-master', c.master?.photo != null ? `<div class="cx-w">${h2(T('Ərazi planı', 'План территории'), pins.length ? T('Binanın nömrəsinə toxunun', 'Нажмите на номер корпуса') : '')}</div>
<div class="cx-land"><div class="cx-map">${photo(ctx, c.master.photo, `${T('Ərazi planı', 'План территории')}: ${name}`, false, '100vw', 16 / 9)}${pins.map((p, n) => `<button type="button" class="cx-pin" style="left:${+p.x}%;top:${+p.y}%" data-action="cx-pin" data-i="${n}" aria-pressed="${n === 0}" aria-label="${say(p.name)}">${n + 1}</button>`).join('')}</div>
${pins.length ? `<div class="cx-houses">${pins.map((p, n) => `<div data-i="${n}"${n ? ' hidden' : ''}><h3>${say(p.name)}</h3><dl>${[[p.floors, T('Mərtəbə', 'Этажей')], [p.flats, T('Mənzil', 'Квартир')], [month(lang, p.handover), T('Təhvil', 'Сдача')], [label(lang, COMPLEX_STATUS, p.status), T('Status', 'Статус')]].filter(([v]) => v).map(([v, k]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`).join('')}</div>` : ''}</div>` : '');

  /* 7-8. amenities and technical details */
  const has = (c.amenities ?? []).filter((k) => AMENITIES[k]);
  const amenities = part('imkanlar', T('İmkanlar', 'Удобства'), 'cx-am', has.length ? `<div class="cx-w">${h2(T('Kompleksdə nə var', 'Что есть в комплексе'))}<ul>${has.map((k) => `<li>${AMENITIES[k][0]}<span>${AMENITIES[k][lang === 'ru' ? 2 : 1]}</span></li>`).join('')}</ul></div>` : '');
  const facts = Object.keys(TECH).filter((k) => pick(lang, c.tech?.[k]));
  const tech = part('texniki', '', 'cx-tech', facts.length ? `<div class="cx-w">${h2(T('Texniki məlumat', 'Технические данные'))}<dl>${facts.map((k) => `<div><dt>${TECH[k][lang === 'ru' ? 1 : 0]}</dt><dd>${say(c.tech[k])}</dd></div>`).join('')}</dl></div>` : '');

  /* 9. gallery and videos */
  const groups = c.gallery?.filter((g) => g.photos?.length) ?? (c.photos?.length ? [{ group: '', photos: c.photos }] : []);
  const shots = groups.flatMap((g) => g.photos.map((p) => [g.group, p]));
  const ratio = (p) => (typeof p === 'number' && MEDIA[p] ? Math.min(1.6, Math.max(0.72, MEDIA[p].w / MEDIA[p].h)) : 4 / 3).toFixed(3);
  const videos = (c.videos ?? []).map((v) => `<div class="reel ${v.h > v.w ? 'tall' : 'wide'}" style="--r:${(v.w / v.h).toFixed(4)}">${v.n ? player(ctx, v.n, `${T('Video', 'Видео')}: ${name}`) : `<video controls playsinline preload="none"${v.poster ? ` poster="${esc(v.poster)}"` : ''} src="${esc(v.src)}"></video>`}</div>`).join('');
  const gallery = part('qalereya', T('Qalereya', 'Галерея'), 'cx-gal', shots.length || videos ? `<div class="block"><div class="cx-w cx-h row">${`<h2>${T('Qalereya', 'Галерея')}</h2>`}${groups.length > 1 ? `<div class="cx-rooms" role="group" aria-label="${T('Şəkil qrupu', 'Группа фото')}"><button type="button" class="chip on" data-action="cx-group" data-g="" aria-pressed="true">${T('Hamısı', 'Все')}</button>${groups.map((g) => `<button type="button" class="chip" data-action="cx-group" data-g="${g.group}" aria-pressed="false">${GROUPS[g.group]?.[lang === 'ru' ? 1 : 0] ?? ''}</button>`).join('')}</div>` : ''}
<div class="row-nav"><button type="button" data-action="row" data-d="-1" aria-label="${T('Geri', 'Назад')}">${icon.left}</button><button type="button" data-action="row" data-d="1" aria-label="${T('İrəli', 'Вперёд')}">${icon.right}</button></div></div>
<div class="track cx-film" data-gallery="${all(shots.map(([, p]) => p))}" data-title="${title}">${shots.map(([g, p], n) => `<button type="button" data-action="zoom" data-i="${n}" data-g="${g}" style="--r:${ratio(p)}" aria-label="${T('Şəkli böyüt', 'Увеличить фото')} ${n + 1}">${photo(ctx, p, `${name}, ${n + 1}`, false, '(max-width:767px) 84vw, 760px', +ratio(p))}</button>`).join('')}</div></div>
${videos ? `<div class="cx-w cx-videos">${videos}</div>` : ''}` : '');

  /* 10. progress */
  const steps = [...(c.progress ?? [])].sort((a, b) => (b.date > a.date ? 1 : -1));
  const progress = part('tikinti', T('Tikinti', 'Стройка'), 'cx-pro', steps.length ? `<div class="cx-w">${h2(T('Tikintinin gedişi', 'Ход строительства'))}
<div class="cx-steps" data-gallery="${all(steps.map((s) => s.photo).filter((p) => p != null))}" data-title="${title}">${steps.map((s, n) => `<article>${s.photo != null ? `<button type="button" data-action="zoom" data-i="${steps.slice(0, n).filter((x) => x.photo != null).length}" aria-label="${T('Şəkli böyüt', 'Увеличить фото')}">${photo(ctx, s.photo, `${T('Tikinti', 'Стройка')}, ${month(lang, s.date)}`, false, n ? '(max-width:767px) 100vw, 30vw' : '(max-width:767px) 100vw, 60vw', 4 / 3)}</button>` : ''}
<div><p class="pc"><b>${+s.percent}</b>%</p><span class="bar" style="--p:${+s.percent}%"></span><h3>${month(lang, s.date)}</h3>${pick(lang, s.note) ? `<p>${say(s.note)}</p>` : ''}</div></article>`).join('')}</div></div>` : '');

  /* 11. place */
  const near = [...nearList(ctx, c), ...(ctx.places && c.lat && !c.approx ? Object.keys(NEAR).map((k) => { const p = nearest(c, ctx.places[k]); if (!p || p.m > 5000) return null; const kind = NEAR[k][lang === 'ru' ? 1 : 0], n = placeName(lang, p.item, k); return [n.toLowerCase().includes(kind.split(',')[0].toLowerCase()) ? n : `${kind}: ${n}`, p.m]; }).filter(Boolean) : [])];
  near.sort((a, b) => a[1] - b[1]);
  const where = part('yer', T('Yer', 'Расположение'), 'cx-place', c.lat ? `<div class="cx-w">${h2(T('Yerləşmə', 'Расположение'), place)}<div class="cx-around">${mapBox(complexPoints(ctx, [c]))}
${near.length ? `<div><ul>${near.map(([k, m]) => `<li><span>${esc(k)}</span><b>${metres(ctx, m)}</b></li>`).join('')}</ul><p class="meta">${T('Məsafələr xəritədən düz xətt üzrədir, yol daha uzun ola bilər.', 'Расстояния по прямой, дорога может быть длиннее.')}</p></div>` : ''}</div></div>` : '');

  /* 12. payment */
  const pay = c.pay ?? {}, open = plans.filter((p) => p.state !== 'sold' && p.price), inst = pay.down != null && pay.months;
  const ways = [pay.cash && [T('Nağd', 'Наличные'), say(pay.cash)], inst && [T('Daxili kredit', 'Рассрочка'), `${T(`${+pay.down} % ilkin ödəniş, ${+pay.months} ay`, `Взнос ${+pay.down} %, ${+pay.months} мес`)}${pick(lang, pay.inst) ? `. ${say(pay.inst)}` : ''}`], pay.mortgage && [T('İpoteka', 'Ипотека'), say(pay.mortgage)]].filter(Boolean);
  const mode = inst ? 'inst' : 'bank', down = inst ? +pay.down : 20, term = inst ? +pay.months : 15;
  const field = (n, text, min, max, step, v, unit, cls = '') => `<label class="${cls}"><span>${text}<output data-for="${n}">${v} ${unit}</output></span><input type="range" name="${n}" min="${min}" max="${max}" step="${step}" value="${v}" data-unit="${unit}"></label>`;
  const payment = part('odenis', T('Ödəniş', 'Оплата'), 'cx-pay', ways.length || open.length ? `<div class="cx-w">${h2(T('Ödəniş', 'Оплата'))}<div class="cx-money">${ways.length ? `<dl>${ways.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
${open.length ? `<form class="cx-calc" data-form="cx-pay" data-months="${T('ay', 'мес.')}" data-years="${T('il', 'лет')}">${inst ? `<div class="cx-mode"><label><input type="radio" name="mode" value="inst" checked><span>${T('Daxili kredit', 'Рассрочка')}</span></label><label><input type="radio" name="mode" value="bank"><span>${T('İpoteka', 'Ипотека')}</span></label></div>` : '<input type="hidden" name="mode" value="bank">'}
<label><span>${T('Plan', 'Планировка')}</span><select name="price">${open.map((p) => `<option value="${+p.price}">${esc(planName(lang, p))}, ${size(p)}: ${num(p.price)} ₼</option>`).join('')}</select></label>
${field('down', T('İlkin ödəniş', 'Первый взнос'), inst ? Math.min(+pay.down, 90) : 0, 90, 5, down, '%')}
<div class="only-inst"${inst ? '' : ' hidden'}>${field('months', T('Müddət', 'Срок'), Math.min(3, +pay.months || 3), Math.max(+pay.months || 12, 4), 1, +pay.months || 12, T('ay', 'мес.'))}</div>
<div class="only-bank"${inst ? ' hidden' : ''}>${field('years', T('Müddət', 'Срок'), 1, 30, 1, 15, T('il', 'лет'))}${field('rate', T('İllik faiz', 'Ставка в год'), 0, 25, 0.5, 12, '%')}</div>
<p class="sum">${T('Aylıq ödəniş', 'Платёж в месяц')}<b data-sum>${num(monthly(open[0].price, mode, down, term, 12))} ₼</b></p><p class="meta">${T('Təxmini hesablamadır, bank və ya inşaatçının təklifi deyil.', 'Ориентировочный расчёт, не предложение банка или застройщика.')}</p></form>` : ''}</div></div>` : '');

  /* 13. developer and office */
  const same = dev ? ctx.data.complexes.filter((x) => x.developer === dev.id && x.id !== c.id) : [], office = c.office ?? {};
  const phones = office.phones?.length ? office.phones : c.phone ? [c.phone] : [];
  const file = c.brochure && !/^(?!https:)[a-z]+:/i.test(c.brochure) ? (/^(https:|\/)/.test(c.brochure) ? c.brochure : ctx.asset + c.brochure) : '';
  const people = part('insaatci', T('İnşaatçı', 'Застройщик'), 'cx-dev', dev || pick(lang, office.address) || file ? `<div class="cx-w"><div class="cx-two">${dev ? `<div>${h2(T('İnşaatçı', 'Застройщик'))}<a class="cx-who" href="${L('insaatcilar/' + dev.id)}"><span class="logo big" aria-hidden="true">${esc(initial(dev.name))}</span><b>${esc(dev.name)}</b></a>${pick(lang, dev.about) ? `<p>${say(dev.about)}</p>` : ''}${same.length ? `<p class="meta">${T('Başqa kompleksləri', 'Другие комплексы')}: ${same.map((x) => `<a href="${L('kompleks/' + x.id)}">${esc(cname(x))}</a>`).join(', ')}</p>` : ''}</div>` : ''}
<div>${h2(T('Satış ofisi', 'Офис продаж'))}<ul class="cx-office">${pick(lang, office.address) ? `<li>${icon.pin}${say(office.address)}</li>` : ''}${pick(lang, office.hours) ? `<li>${icon.clock}${say(office.hours)}</li>` : ''}${phones.map((p) => `<li>${icon.phone}<a href="tel:${esc(p)}">${esc(p.replace(/^(\+994)(\d\d)(\d{3})(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5'))}</a></li>`).join('')}</ul>${c.demo ? `<p class="meta">${T('Nümunə nömrə: zəng getmir.', 'Демо-номер: звонок не пройдёт.')}</p>` : ''}
<p class="cx-acts">${file ? `<a class="btn" href="${esc(file)}" target="_blank" rel="noopener">${icon.doc}<span>${T('Buklet (PDF)', 'Буклет (PDF)')}</span></a>` : ''}${waBtn('')}</p></div></div></div>` : '');

  /* 14. questions and news */
  const faq = (c.faq ?? []).filter((f) => pick(lang, f.q) && pick(lang, f.a)), news = [...(c.news ?? [])].sort((a, b) => (b.date > a.date ? 1 : -1));
  const questions = part('suallar', T('Suallar', 'Вопросы'), 'cx-faq', faq.length ? `<div class="cx-w">${h2(T('Suallar və cavablar', 'Вопросы и ответы'))}<div>${faq.map((f) => `<details><summary>${say(f.q)}${icon.plus}</summary><p>${say(f.a)}</p></details>`).join('')}</div></div>` : '');
  const fresh = part('yenilikler', '', 'cx-news', news.length ? `<div class="cx-w">${h2(T('Yeniliklər', 'Новости'))}<div class="cx-posts">${news.map((n) => `<article>${n.photo != null ? photo(ctx, n.photo, '', false, '(max-width:767px) 100vw, 45vw', 16 / 9) : ''}<time datetime="${esc(n.date)}">${day(lang, n.date)}</time><h3>${say(n.title)}</h3>${pick(lang, n.text) ? `<p>${say(n.text)}</p>` : ''}</article>`).join('')}</div></div>` : '');

  /* 15. listings and neighbours */
  const others = ctx.data.complexes.filter((x) => x.id !== c.id).sort((a, b) => (b.district === c.district) - (a.district === c.district)).slice(0, 3);
  const ads = part('elanlar', list.length ? T('Elanlar', 'Объявления') : '', 'cx-ads', `<div class="cx-w">${list.length ? `${h2(T('Bu kompleksdəki elanlar', 'Объявления в этом комплексе'))}${grid(ctx, list)}` : ''}
${others.length ? `${h2(T('Başqa komplekslər', 'Другие комплексы'))}<div class="cx-cards">${others.map((x) => showCard(ctx, x)).join('')}</div>` : ''}</div>`);

  const nav = `<nav class="cx-nav" aria-label="${T('Səhifə menyusu', 'Меню страницы')}"><div class="cx-w"><b>${title}</b><div class="cx-links">${menu.map(([k, t]) => `<a href="#${k}" data-action="cx-go">${t}</a>`).join('')}</div><button type="button" class="round" data-action="share" data-title="${title}" aria-label="${T('Paylaş', 'Поделиться')}">${icon.share}</button>${waBtn('small')}</div></nav>`;
  const bar = whats || c.phone ? `<div class="cx-bar">${callBtn('primary')}${waBtn('')}</div>` : '';
  const html = `<div class="cx">${hero}${nav}${numbers}${about}${plan}${master}${amenities}${tech}${gallery}${progress}${where}${payment}${people}${questions}${fresh}${ads}${bar}</div>`;
  return { title: `${name}, ${district(c.district)[lang]} | Unvanim.az`, desc: clip(`${name}, ${district(c.district)[lang]}. ${c.priceFrom ? `${from(c.priceFrom)}/m². ` : ''}${(pick(lang, c.tagline) ? pick(lang, c.tagline) + '. ' : '') + text.replace(/\s+/g, ' ')}`.trim(), 158, T('Qiymətlər, elanlar, telefon və xəritədə yer Unvanim.az-da.', 'Цены, объявления, телефон и место на карте на Unvanim.az.')), html, complex: c };
}

/* ---------- in the browser ---------- */
const press = (box, sel, on) => box.querySelectorAll(sel).forEach((b) => { b.setAttribute('aria-pressed', on(b)); if (b.classList.contains('chip')) b.classList.toggle('on', on(b)); });
const only = (box, sel, on) => box.querySelectorAll(sel).forEach((x) => { x.hidden = !on(x); });
function pickPlan(box, n) {
  press(box, '[data-action="cx-plan"]', (b) => b.dataset.i === n);
  only(box, '.cx-stage figure', (f) => f.dataset.i === n);
}
export function act(action, el, calm) {
  const { i: n } = el.dataset, page = el.closest('.cx');
  if (action === 'cx-go') page.querySelector(el.getAttribute('href'))?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  if (action === 'cx-plan') {
    const box = el.closest('.cx-plan'), stage = box.querySelector('.cx-stage');
    pickPlan(box, n);
    if (stage.getBoundingClientRect().top < 60) stage.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }
  if (action === 'cx-rooms') {
    const box = el.closest('.cx-plan'), r = el.dataset.r;
    press(box, '[data-action="cx-rooms"]', (b) => b === el);
    only(box, 'li', (li) => !r || li.dataset.r === r);
    const on = box.querySelector('li:not([hidden]) [aria-pressed="true"]') ?? box.querySelector('li:not([hidden]) button');
    if (on) pickPlan(box, on.dataset.i);
  }
  if (action === 'cx-pin') { const box = el.closest('.cx-land'); press(box, '.cx-pin', (b) => b === el); only(box, '.cx-houses>div', (d) => d.dataset.i === n); }
  if (action === 'cx-group') {
    const box = el.closest('.cx-gal'), g = el.dataset.g;
    press(box, '[data-action="cx-group"]', (b) => b === el);
    only(box, '.cx-film>button', (b) => !g || b.dataset.g === g);
    box.querySelector('.cx-film').scrollLeft = 0;
  }
}
export function calc(form) {
  const v = Object.fromEntries(new FormData(form)), bank = v.mode === 'bank';
  only(form, '.only-inst', () => !bank); only(form, '.only-bank', () => bank);
  form.querySelectorAll('input[type=range]').forEach((r) => { form.querySelector(`[data-for="${r.name}"]`).textContent = `${r.value.replace('.', ',')} ${r.dataset.unit}`; });
  form.querySelector('[data-sum]').textContent = `${num(monthly(+v.price, v.mode, +v.down, +(bank ? v.years : v.months), +v.rate))} ₼`;
}
let spy, barWatch;
export function mount(root, calm) {
  spy?.disconnect(); barWatch?.disconnect();
  const page = root.querySelector('.cx');
  if (!page) return;
  const links = [...page.querySelectorAll('.cx-links a')], strip = page.querySelector('.cx-links');
  spy = new IntersectionObserver((seen) => seen.forEach((e) => {
    if (!e.isIntersecting) return;
    const on = links.find((a) => a.hash === '#' + e.target.id || a.getAttribute('href') === '#' + e.target.id);
    links.forEach((a) => (a === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    strip.scrollTo({ left: on ? on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2 : 0, behavior: calm ? 'auto' : 'smooth' });
  }), { rootMargin: '-45% 0px -50%' });
  page.querySelectorAll('.cx-s[id],.cx-hero').forEach((s) => spy.observe(s));
  const bar = page.querySelector('.cx-bar');
  if (bar) { barWatch = new IntersectionObserver(([e]) => bar.classList.toggle('on', !e.isIntersecting), { threshold: 0.2 }); barWatch.observe(page.querySelector('.cx-hero')); }
  // The film starts only after the still picture, and not at all in the calm version or on a metered line.
  const film = page.querySelector('[data-film]'), still = page.querySelector('.cx-hero img');
  if (film && !calm && !navigator.connection?.saveData) {
    const start = () => { film.src = film.dataset.film; film.oncanplay = () => film.classList.add('on'); film.play().catch(() => {}); };
    if (!still || still.complete) start(); else still.onload = start;
  }
}
