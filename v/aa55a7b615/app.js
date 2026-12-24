// Browser entry. Static test build: hash routes and device storage. With the server (a #boot tag
// is present): real addresses, data from the API, accounts from account.js.
import { esc, tr, makeHref, num, priceRange, listingPath, uncounted, counterToken } from './core.js';
import { api } from './api.js';
import { render, layout, videoList, videoWindow, failed, foundText } from './views.js';
import { MEDIA } from './media.js';
import { message, DEFAULTS } from './rules.js';
import { blank, mortgage, parsePoly, filterListings } from './logic.js';

const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('uv.' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('uv.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
const root = document.getElementById('app');
const bootTag = document.getElementById('boot');
const boot = bootTag ? JSON.parse(bootTag.textContent) : null;
const href = makeHref(boot ? 'path' : 'hash');
// The demo data is only downloaded by the static build; account screens only by the server one.
const demo = boot ? null : (await import('./data.js')).data;
// The posting form, the account screens and the distance data come only with the pages that use them.
let post = null, account = null, cx = null, places = null, geo = null, guide = null, server = null, me = null;
const module = (name) => import(name).catch((e) => { window.again?.(); throw e; });
const stylesheet = (file = 'account.css') => document.querySelector(`link[href$="${file}"]`) || new Promise((ok) => {
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = new URL(file, import.meta.url); link.onload = link.onerror = ok;
  document.head.append(link);
});
const needPost = async () => (post ??= await module('./post.js'));
async function needAccount() {
  if (!account) {
    const [found] = await Promise.all([module('./account.js'), stylesheet()]);
    if (!account) { account = found; account.init(hooks); }
  }
  return account;
}
const hooks = { boot, ctx: () => ctx, stylesheet, maps: () => { cleanupMaps(); setupMaps(); }, show, refresh, toast, saveDraft, go: (path, query) => go(href(ctx.lang, path, query)), edit: (draft) => { state.draft = draft; state.result = null; saveDraft(); go(href(ctx.lang, 'elan-ver')); } };
const screen = () => route().path.split('/')[0];
const need = () => Promise.all([
  screen() === 'elan-ver' || (!boot && screen() === 'kabinet') ? needPost() : null,
  boot && ['kabinet', 'daxil-ol', 'idxal', 'admin', 'devet'].includes(screen()) ? needAccount() : null,
  ['satiliq', 'kiraye'].includes(screen()) ? import('./guide.js').then((m) => { guide = m.guide; }).catch(() => {}) : null,
  ['elan', 'kompleks'].includes(screen()) ? import('./geo.js').then((m) => { geo = m; }).catch(() => {}) : null,
  screen() === 'kompleks' ? Promise.all([module('./complex.js').then((m) => { cx = m; }), stylesheet('complex.css'), import('./places.js').then((m) => { places = m.PLACES_NEAR; }).catch(() => {})]) : null,
]);
async function refresh() {
  const [{ user, ...data }] = await Promise.all([api('data'), need()]);
  server = data; me = user;
  await account?.load(route().path, me, route().query);
}
// Older drafts kept an untouched box as "no"; that was never an answer.
const oldDraft = (d) => ({ ...d, ...(d.newBuild === false ? { newBuild: '' } : {}), ...(d.mortgage === false ? { mortgage: '' } : {}) });
const state = { draft: { ...blank(), ...oldDraft(store.get('draft', {})) }, result: null, formError: '', errors: [], filtersOpen: false };
const user = () => ({ fav: store.get('fav', []), cmp: store.get('cmp', []), searches: store.get('searches', []) });

function route() {
  const raw = boot ? location.pathname + location.search : location.hash.slice(1) || `/${store.get('lang', 'az')}/`;
  const [p, q = ''] = raw.split('?');
  const [, lang, ...rest] = p.split('/');
  return { lang: lang === 'ru' ? 'ru' : 'az', path: rest.join('/').replace(/\/$/, ''), query: Object.fromEntries(new URLSearchParams(q)) };
}

function context() {
  if (boot) {
    const ctx = { ...route(), href, asset: '/', geo, places, guide, api: true, user: user(), me, mine: [], data: server, ...state };
    ctx.routes = { kompleks: (id) => cx.complexPage(ctx, id), 'elan-ver': () => post.postPage(ctx), kabinet: () => account.cabinet(ctx), 'daxil-ol': () => account.loginPage(ctx), idxal: () => account.importPage(ctx), admin: () => account.adminPage(ctx), devet: (token) => account.invitePage(ctx, token) };
    return ctx;
  }
  const mine = store.get('mine', []);
  const own = mine.filter((m) => m.status === 'active' || m.status === 'sold' || m.status === 'rented');
  const ctx = { ...route(), href, asset: '', geo, places, guide, user: user(), mine, data: { ...demo, listings: [...own, ...demo.listings] }, ...state };
  ctx.routes = { kompleks: (id) => cx.complexPage(ctx, id), 'elan-ver': () => post.postPage(ctx), kabinet: () => post.cabinetPage(ctx) };
  return ctx;
}

// The visitor counter starts after everything else and only on a public page; a blocked one changes nothing.
// With the server, a page that was opened on a private address never starts it (see go()).
const token = counterToken(location.hostname), openedPrivate = !!boot && uncounted(route().path);
let counted = false;
function count(page) {
  if (!token || counted || openedPrivate || page.private) return;
  counted = true;
  const start = () => setTimeout(() => {
    if (uncounted(route().path)) { counted = false; return; } // gone on to a private page meanwhile
    const s = document.createElement('script');
    s.type = 'module'; s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.dataset.cfBeacon = JSON.stringify({ token });
    document.head.append(s);
  }, 1500);
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
}

let ctx, lastPath;
const moving = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
// Pointing at a card lifts its pin; opening a pin outlines its card.
function pin(id, on) {
  for (const m of maps) { const mk = m.pins?.get(id); if (!mk) continue; mk.getElement()?.classList.toggle('hot', on); mk.setZIndexOffset(on ? 1000 : 0); if (on && !m.getBounds().contains(mk.getLatLng())) m.panTo(mk.getLatLng(), { animate: moving() }); }
}
function show(keepScroll) {
  ctx = context();
  const page = render(ctx);
  const focus = document.activeElement?.name, scroll = scrollY;
  cleanupMaps();
  dropVideos(root);
  root.innerHTML = layout(ctx, page.html);
  document.documentElement.lang = ctx.lang;
  document.title = page.title;
  document.querySelector('meta[name="description"]').content = page.desc ?? '';
  store.set('lang', ctx.lang);
  const path = ctx.lang + '/' + ctx.path;
  if (!keepScroll && path !== lastPath) scrollTo(0, 0);
  else { scrollTo(0, scroll); if (focus) (root.querySelector(`main [name="${focus}"]:checked`) ?? root.querySelector(`main [name="${focus}"]`))?.focus({ preventScroll: true }); }
  lastPath = path;
  setupMaps();
  onScroll(); watchVideos(); morePictures();
  if (ctx.path.startsWith('kompleks/')) cx?.mount(root, !moving());
  // Only the listing's owner and the admin make a video from it.
  root.querySelectorAll('[data-action="video"]').forEach((b) => (b.hidden = !(ctx.me?.admin || ctx.me?.own?.includes(+b.dataset.id))));
  count(page);
}
// The first pictures of the first page have the line to themselves; when they are here (or late), the rest may start.
function morePictures() {
  const html = document.documentElement, on = () => html.classList.add('pics');
  if (html.classList.contains('pics')) return;
  const wait = [...root.querySelectorAll('main .ph img:not([loading])')].filter((i) => !i.complete);
  Promise.all(wait.map((i) => new Promise((ok) => { i.onload = i.onerror = ok; }))).then(on);
  setTimeout(on, 6000);
}
function showFailed() {
  ctx = context();
  cleanupMaps(); dropVideos(root);
  root.innerHTML = layout(ctx, failed(ctx));
  scrollTo(0, 0);
}
// ?edit=… opens somebody's listing in the posting form (admins only). The admin's own unsent draft is kept apart.
let opened = false;
async function pickDraft() {
  const { path, query } = route(), id = me?.admin && path === 'elan-ver' ? +query.edit : 0, first = !opened;
  opened = true;
  if (id) {
    const kept = store.get('edit', null);
    // Only a page reload continues an unfinished edit; the button always starts from the saved listing.
    state.draft = first && kept?.id === id ? kept : await (await needAccount()).editDraft(id);
    state.result = null; state.errors = []; state.formError = '';
  } else if (state.draft.editing) { state.draft = { ...blank(), ...oldDraft(store.get('draft', {})) }; state.result = null; }
  else if (state.result?.editing) state.result = null;
  // "New listing" on a page's panel says whose listing it will be.
  if (path === 'elan-ver' && query.page && !id) post.choosePage(state.draft, context(), query.page);
}
// 'complex:x', 'makler:x' or 'agency:x' while such a page is open: its views and calls are counted for its owners.
const pageKey = () => { const [first, id] = route().path.split('/'), kind = { kompleks: 'complex', makler: 'makler', agentlik: 'agency' }[first]; return kind && id ? `${kind}:${id}` : ''; };
let visit = 0;
async function navigate() {
  const now = ++visit;
  state.filtersOpen = false; state.formError = ''; state.errors = [];
  if (route().path !== 'elan-ver') state.result = null;
  // Somebody who has already gone on to another page must not be pulled back by a slow one.
  try { await need(); } catch { return now === visit ? showFailed() : undefined; }
  if (now !== visit) return;
  if (boot) {
    try { await account?.load(route().path, me, route().query); await pickDraft(); if (now !== visit) return; } catch (e) { if (now !== visit) return; return e.status === 401 || e.status === 403 ? show() : showFailed(); }
    // A page opened from inside the site never reaches the server, so the view is counted here.
    const id = route().path.match(/^elan\/(\d+)/)?.[1];
    if (id && !me?.admin) fetch('/api/tap', { method: 'POST', body: JSON.stringify({ id: +id, kind: 'view' }) });
    if (pageKey()) fetch('/api/tap', { method: 'POST', body: JSON.stringify({ page: pageKey(), kind: 'view' }) });
  }
  show();
}
// Goes to an address made by href(): a hash in the static build, a real path with the server.
function go(to) {
  if (!boot) { if (location.hash === to) show(); else location.hash = to; return; }
  // The counter reports every address the page moves to. Going between public and private pages is therefore a real
  // page load: a private address never appears in a page that has the counter. A draft too big for the device's
  // storage would be lost by that, so it stays (such a page was opened on a private address and has no counter).
  if (uncounted(route().path) !== uncounted(to.split('?')[0].slice(4)) && !unsaved) return location.assign(to);
  if (location.pathname + location.search !== to) history.pushState(null, '', to);
  navigate();
}
addEventListener(boot ? 'popstate' : 'hashchange', navigate);
if (boot) root.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.target || a.hasAttribute('download') || !/^\/(az|ru)\//.test(a.getAttribute('href'))) return;
  e.preventDefault(); go(a.getAttribute('href'));
});

export function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text; el.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 4000);
}

/* ---------- maps ---------- */
let lib, maps = [], observer;
function loadMapLib() {
  lib ??= new Promise((ok, fail) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    const js = document.createElement('script');
    js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    js.onload = () => ok(window.L); js.onerror = () => { lib = null; fail(); };
    document.head.append(css, js);
  });
  return lib;
}
function cleanupMaps() { observer?.disconnect(); maps.forEach((m) => m.remove()); maps = []; }
function setupMaps() {
  observer = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting && e.target.offsetWidth) { observer.unobserve(e.target); drawMap(e.target); } }), { rootMargin: '150px' });
  root.querySelectorAll('[data-map]').forEach((el) => observer.observe(el));
}
// Data is stored as [lon, lat]; Leaflet wants [lat, lon].
const flip = ([lon, lat]) => [lat, lon];
const icon = (Lf) => Lf.divIcon({ className: 'pin', iconSize: [28, 36], iconAnchor: [14, 36], popupAnchor: [0, -32], html: '<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 35C6 25 2 19 2 13.5a12 12 0 0 1 24 0C26 19 22 25 14 35z"/><circle cx="14" cy="13.5" r="4.5"/></svg>' });
async function drawMap(el) {
  const T = tr(ctx.lang);
  try {
    const Lf = await loadMapLib();
    if (!el.isConnected) return;
    const points = JSON.parse(el.dataset.map);
    const centre = el.dataset.center ? el.dataset.center.split(',').map(Number) : points[0] ? [points[0].lon, points[0].lat] : [49.87, 40.42];
    // On phones a listing card would cover the +/- buttons; two fingers zoom there.
    // Raster tiles: the test host blocks web workers, which vector maps need.
    const touch = matchMedia('(pointer: coarse)').matches;
    const map = Lf.map(el, { center: flip(centre), zoom: points.length === 1 || el.dataset.center ? 14 : 10, zoomControl: innerWidth > 700 || !points.some((p) => p.id != null), scrollWheelZoom: false, dragging: !touch || !!el.dataset.draw || ctx.path === 'xerite' || !!el.closest('.result-map') });
    Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    maps.push(map); el.map = map;
    map.pins = new Map();
    if (points.length > 1) map.fitBounds(points.map((p) => [p.lat, p.lon]), { padding: [40, 40], maxZoom: 13, animate: false });
    const layer = Lf.layerGroup().addTo(map);
    // A listing opens as a small card; other points keep a plain link.
    const link = (p) => (p.id == null ? `<a href="${esc(p.u)}">${esc(p.t)}</a>`
      : `<a class="map-card" href="${esc(p.u)}">${p.img ? `<img src="${esc(p.img)}" alt="">` : ''}<span>${p.demo ? `<small class="tag sample">${T('Nümunə', 'Пример')}</small>` : ''}<strong>${esc(p.name)}</strong><small>${esc(p.facts)}</small><b>${esc(p.p)}</b></span></a>`);
    const pop = { minWidth: 220, maxWidth: 220, maxHeight: 320, autoPanPadding: [10, 10] };
    const single = (p) => {
      const look = p.p && points.length > 1 ? Lf.divIcon({ className: 'price-pin', iconSize: [0, 0], popupAnchor: [0, -30], html: `<span>${esc(p.p)}</span>` }) : icon(Lf);
      const marker = Lf.marker([p.lat, p.lon], { icon: look, title: p.t }).bindPopup(link(p), p.id == null ? {} : pop);
      marker.on('popupopen', () => root.querySelector(`[data-card="${p.id}"]`)?.classList.add('hot'));
      marker.on('popupclose', () => root.querySelector(`[data-card="${p.id}"]`)?.classList.remove('hot'));
      return marker;
    };
    // Pins that would cover each other at this zoom merge into one bubble with a count.
    const redraw = () => {
      const groups = [];
      for (const p of points) {
        const at = map.project([p.lat, p.lon]);
        const near = groups.find((g) => Math.abs(g.at.x - at.x) < 88 && Math.abs(g.at.y - at.y) < 34);
        if (near) near.list.push(p); else groups.push({ at, list: [p] });
      }
      layer.clearLayers(); map.pins.clear();
      for (const { list } of groups) {
        let marker;
        if (list.length === 1) marker = single(list[0]);
        else {
          const bounds = Lf.latLngBounds(list.map((p) => [p.lat, p.lon]));
          marker = Lf.marker(bounds.getCenter(), { icon: Lf.divIcon({ className: 'price-pin many', iconSize: [0, 0], popupAnchor: [0, -30], html: `<span>${list.length} ${list[0].id == null ? T('kompleks', 'ЖК') : T('elan', 'объявл.')}</span>` }) });
          if (map.getZoom() >= 16 || bounds.getNorthEast().equals(bounds.getSouthWest())) marker.bindPopup(list.map(link).join(list[0].id == null ? '<br>' : ''), list[0].id == null ? {} : pop);
          else marker.on('click', () => map.fitBounds(bounds, { padding: [70, 70], maxZoom: 16, animate: moving() }));
        }
        layer.addLayer(marker);
        list.forEach((p) => { if (p.id != null) map.pins.set(p.id, marker); });
      }
    };
    redraw(); map.on('zoomend', redraw);
    const style = { color: '#1143fc', weight: 3, fillOpacity: 0.2 };
    const shape = Lf.layerGroup().addTo(map);
    el.drawShape = (ring) => { shape.clearLayers(); if (ring.length > 1) shape.addLayer(ring.length > 2 ? Lf.polygon(ring.map(flip), style) : Lf.polyline(ring.map(flip), style)); };
    const spot = (at) => { el.marker?.remove(); el.marker = Lf.marker(flip(at), { icon: icon(Lf) }).addTo(map); el.marker.getElement().classList.add('mine-pin'); };
    const ring = el.dataset.boundary ? JSON.parse(el.dataset.boundary) : parsePoly(el.dataset.area);
    el.ring = ring.slice(); el.drawShape(ring);
    if (['point', 'page'].includes(el.dataset.draw)) { const at = JSON.parse(el.dataset.point); if (at) spot(at); }
    el.dataset.ready = '1';
    map.on('click', (e) => {
      const at = [+e.latlng.lng.toFixed(6), +e.latlng.lat.toFixed(6)];
      const mode = el.dataset.draw;
      if (mode === 'point') { state.draft.lon = at[0]; state.draft.lat = at[1]; saveDraft(); spot(at); }
      else if (mode === 'page') { spot(at); el.dispatchEvent(new CustomEvent('place', { detail: at, bubbles: true })); }
      else if (mode === 'boundary') {
        el.ring.push(at); state.draft.land.boundary = el.ring;
        state.draft.lon = el.ring[0][0]; state.draft.lat = el.ring[0][1]; saveDraft();
        el.drawShape(el.ring);
      } else if (mode === 'search' && el.drawing) { el.ring.push(at); el.drawShape(el.ring); }
    });
  } catch {
    el.innerHTML = `<p class="map-fail">${T('Xəritə yüklənmədi.', 'Карта не загрузилась.')}</p>`;
  }
}

for (const [type, on] of [['pointerover', true], ['pointerout', false], ['focusin', true], ['focusout', false]]) {
  root.addEventListener(type, (e) => { const c = e.target.closest('.result-list [data-card]'); if (c && !c.contains(e.relatedTarget)) pin(+c.dataset.card, on); });
}

/* ---------- search pill ---------- */
function openPop(form, name) {
  form.querySelectorAll('[data-pop]').forEach((p) => (p.hidden = p.dataset.pop !== name));
  form.querySelectorAll('.seg').forEach((b) => b.setAttribute('aria-expanded', b.dataset.seg === name));
}
function segText(form) {
  const T = tr(ctx.lang);
  for (const out of form.querySelectorAll('[data-value]')) {
    out.dataset.default ??= out.textContent;
    const pop = form.querySelector(`[data-pop="${out.dataset.value}"]`);
    let text;
    if (out.dataset.value === 'price') {
      const lo = form.elements.min.value, hi = form.elements.max.value;
      text = priceRange(ctx.lang, lo, hi) || T('İstənilən', 'Любая');
    } else text = [...pop.querySelectorAll('input:checked')].filter((x) => x.value).map((x) => x.parentElement.textContent.trim()).join(', ') || [...pop.querySelectorAll('input:checked')][0]?.parentElement.textContent.trim() || out.dataset.default;
    out.textContent = text;
  }
}
function closePill() {
  const hdr = root.querySelector('.hdr.open, .hdr');
  if (!hdr) return;
  hdr.classList.remove('open');
  const form = hdr.querySelector('.pill-form');
  if (form) openPop(form, '');
}
// Two thresholds: the header gets shorter when it shrinks, so one would flicker.
function onScroll() {
  const hdr = root.querySelector('.hdr');
  if (!hdr) return;
  if (scrollY > 120 && !hdr.classList.contains('scrolled')) { hdr.classList.add('scrolled'); if (!hdr.classList.contains('open')) closePill(); }
  else if (scrollY < 10) hdr.classList.remove('scrolled');
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('keydown', (e) => { if (e.key === 'Escape') closePill(); });
document.addEventListener('click', (e) => {
  if (e.target.isConnected && !e.target.closest('.pill')) closePill();
  const burger = root.querySelector('.burger[open]');
  if (burger && !burger.contains(e.target)) burger.open = false;
});

/* ---------- swipe positions ---------- */
root.addEventListener('scroll', (e) => {
  const el = e.target;
  if (!el.matches?.('.car, .shots, .lb-track') || !el.clientWidth) return;
  const at = Math.round(el.scrollLeft / el.clientWidth);
  if (el.matches('.car')) el.parentElement.querySelectorAll('.dots i').forEach((d, n) => d.classList.toggle('on', n === at));
  else if (el.matches('.shots')) { const b = el.parentElement.querySelector('.counter b'); if (b) b.textContent = at + 1; }
  else el.parentElement.querySelector('.lb-count b').textContent = at + 1;
}, true);

/* ---------- full-screen photographs ---------- */
function lightbox(gallery, start) {
  const T = tr(ctx.lang), list = JSON.parse(gallery.dataset.gallery), title = gallery.dataset.title ?? '';
  const dpr = Math.max(1, devicePixelRatio);
  const figure = (p, n) => {
    const m = typeof p === 'number' ? MEDIA[p] : null;
    const alt = esc(`${title} ${n + 1}`);
    if (!m) return `<figure><img src="${esc(p)}" alt="${alt}" loading="lazy"></figure>`;
    // Never wider than the file has real pixels for this reel.
    const most = Math.floor(Math.min(m.w, m.s.at(-1)) / dpr);
    const set = m.s.map((w) => `${ctx.asset}img/${p}-${w}.webp ${w}w`).join(', ');
    return `<figure><img srcset="${set}" sizes="min(100vw, ${most}px)" src="${ctx.asset}img/${p}-${m.s.at(-1)}.webp" width="${m.w}" height="${m.h}" style="max-width:min(100%,${most}px)" alt="${alt}" loading="lazy">${m.c ? `<small class="credit">${esc(m.c)}</small>` : ''}</figure>`;
  };
  const d = document.createElement('dialog');
  d.className = 'lightbox';
  d.setAttribute('aria-label', title);
  d.innerHTML = `<div class="lb-track">${list.map(figure).join('')}</div><p class="lb-count"><b>${start + 1}</b> / ${list.length}</p>
<button type="button" class="round lb-close" data-action="close-dialog" aria-label="${T('Bağla', 'Закрыть')}">✕</button>
<button type="button" class="round lb-prev" data-d="-1" aria-label="${T('Əvvəlki şəkil', 'Предыдущее фото')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="round lb-next" data-d="1" aria-label="${T('Növbəti şəkil', 'Следующее фото')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  root.append(d);
  d.showModal();
  const track = d.querySelector('.lb-track');
  track.scrollLeft = start * track.clientWidth;
  const step = (n) => track.scrollBy({ left: n * track.clientWidth, behavior: moving() ? 'smooth' : 'auto' });
  d.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) step(+b.dataset.d); });
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  d.addEventListener('close', () => d.remove());
}

/* ---------- video ---------- */
// A removed <video> keeps downloading until its source is taken away, and that slows the next one.
function dropVideos(scope) {
  scope.querySelectorAll('video').forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
}
function videoAction(action, el) {
  const reel = el.closest('.reel'), v = reel.querySelector('video');
  if (action === 'v-mute') v.muted = !v.muted;
  if (action === 'v-play') {
    if (!v.paused) return v.pause();
    v.play().catch(() => {});
    if (innerWidth < 768 && el.closest('.tour') && el.classList.contains('v-big')) fullScreen(reel, v);
  }
  if (action === 'v-full') { if (document.fullscreenElement) document.exitFullscreen(); else fullScreen(reel, v); }
}
function fullScreen(reel, v) {
  if (reel.requestFullscreen) reel.requestFullscreen().catch(() => {});
  else v.webkitEnterFullscreen?.();
}
function openVideo(id) {
  root.querySelectorAll('.v-open').forEach((b) => { dropVideos(b); b.querySelector('video')?.remove(); });
  const list = videoList(ctx), d = document.createElement('dialog');
  let i = Math.max(0, list.findIndex((l) => l.id === id)), muted = false;
  d.className = 'vmodal';
  d.setAttribute('aria-label', tr(ctx.lang)('Video', 'Видео'));
  const show = () => {
    dropVideos(d);
    d.innerHTML = videoWindow(ctx, list[i]);
    const v = d.querySelector('video');
    v.muted = muted;
    // a browser that refuses sound still gets the picture
    v.play().catch((e) => { if (e.name === 'NotAllowedError') { v.muted = true; v.play().catch(() => {}); } });
  };
  d.step = (by) => {
    muted = d.querySelector('video').muted;
    i = (i + by + list.length) % list.length;
    show();
    d.querySelector(by < 0 ? '.vm-prev' : '.vm-next').focus();
  };
  root.append(d);
  d.showModal();
  show();
  d.addEventListener('keydown', (e) => { if (e.target.type !== 'range' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); d.step(e.key === 'ArrowLeft' ? -1 : 1); } });
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => { dropVideos(d); d.remove(); });
}
const video = (e) => (e.target.tagName === 'VIDEO' ? e.target.closest('.reel') : null);
for (const type of ['play', 'playing', 'waiting', 'pause', 'ended', 'error', 'volumechange', 'timeupdate']) root.addEventListener(type, (e) => {
  const reel = video(e);
  if (!reel || !reel.querySelector('.v-bar')) return;
  const v = e.target;
  if (type === 'play') root.querySelectorAll('video').forEach((o) => { if (o !== v) o.pause(); });
  if (type === 'timeupdate') { if (v.duration) reel.querySelector('.v-seek').value = Math.round((v.currentTime / v.duration) * 1000); return; }
  if (type === 'volumechange') reel.querySelector('.v-mute').setAttribute('aria-pressed', v.muted);
  // 'play' only means it was asked for; the pause icon waits for the first real frame
  if (type === 'volumechange') return;
  const on = type === 'playing' && !v.paused;
  reel.classList.toggle('playing', on);
  reel.classList.toggle('busy', !on && !v.paused && type !== 'error' && type !== 'ended');
}, true);
root.addEventListener('input', (e) => {
  if (!e.target.matches('.v-seek')) return;
  const v = e.target.closest('.reel').querySelector('video');
  if (v.duration) v.currentTime = (e.target.value / 1000) * v.duration;
});
root.addEventListener('click', (e) => { if (e.target.matches('.reel video')) videoAction('v-play', e.target); });
let videoWatch, posterWatch;
function watchVideos() {
  videoWatch?.disconnect();
  videoWatch = new IntersectionObserver((entries) => entries.forEach((x) => { if (!x.isIntersecting && !document.fullscreenElement) x.target.pause(); }), { threshold: 0.2 });
  root.querySelectorAll('main video').forEach((v) => videoWatch.observe(v));
  posterWatch?.disconnect();
  posterWatch = new IntersectionObserver((entries, o) => entries.forEach(({ isIntersecting, target: v }) => { if (isIntersecting) { v.style.backgroundImage = `url('${v.dataset.bg}')`; o.unobserve(v); } }), { rootMargin: '300px' });
  root.querySelectorAll('main video[data-bg]').forEach((v) => posterWatch.observe(v));
}
// A silent preview while the pointer rests on a card; nothing is downloaded before that.
for (const [type, on] of [['pointerover', true], ['pointerout', false]]) root.addEventListener(type, (e) => {
  const b = e.target.closest?.('.v-open');
  if (!b || b.contains(e.relatedTarget) || e.pointerType !== 'mouse' || !moving()) return;
  dropVideos(b);
  b.querySelector('video')?.remove();
  if (!on) return;
  const v = document.createElement('video');
  Object.assign(v, { muted: true, loop: true, playsInline: true, src: `${ctx.asset}vid/${b.dataset.v}.mp4` });
  b.querySelector('.ph').after(v);
  v.play().catch(() => {});
});

/* ---------- forms ---------- */
function searchParams(form) {
  const q = {};
  for (const [k, v] of new FormData(form)) if (v) q[k] = v;
  return q;
}
let unsaved = false;
function saveDraft() {
  const key = state.draft.editing ? 'edit' : 'draft';
  unsaved = !store.set(key, state.draft);
  if (unsaved) store.set(key, { ...state.draft, photos: [], hashes: [] });
}
function readPost(form) {
  const f = state.draft;
  for (const el of form.elements) {
    if (!el.name || el.type === 'file' || (el.type === 'radio' && !el.checked)) continue;
    const v = el.type === 'checkbox' ? el.checked : el.value;
    if (el.name.startsWith('util_')) f.land[el.name.slice(5)] = v;
    else if (el.name === 'purpose') f.land.purpose = v;
    else if (el.name === 'page') { if (v !== (post.pageOfDraft(f, ctx)?.key ?? 'me')) { post.choosePage(f, ctx, v); if (form.elements.phone) form.elements.phone.value = f.phone; } }
    else f[el.name] = v;
  }
  saveDraft();
}
// Marks what is wrong on a step; true when the step is complete.
function stepOk(step) {
  state.errors = post.stepErrors(state.draft, ctx, step);
  state.formError = state.errors.length ? message(ctx.lang, state.errors[0]) : '';
  return !state.errors.length;
}
function toFirstError() {
  const el = root.querySelector('main [aria-invalid], main .bad');
  if (!el) return;
  const y = el.getBoundingClientRect().top + scrollY - innerHeight / 3;
  scrollTo({ top: Math.max(0, y), behavior: moving() ? 'smooth' : 'auto' });
  (el.matches('input, select, textarea') ? el : el.querySelector('input'))?.focus({ preventScroll: true });
}

async function submit() {
  let res;
  if (boot) {
    if (!me) { toast(tr(ctx.lang)('Göndərmək üçün pulsuz hesab lazımdır.', 'Для отправки нужен бесплатный аккаунт.')); return go(href(ctx.lang, 'daxil-ol', { next: 'elan-ver' })); }
    try { res = await (await needAccount()).submitListing(state.draft); } catch { return toast(tr(ctx.lang)('Göndərilmədi. Yenidən yoxlayın.', 'Не отправлено. Повторите.')); }
    if (res.outcome !== 'return') {
      if (state.draft.editing) { res.editing = state.draft.id; store.set('edit', null); state.draft = { ...blank(), ...oldDraft(store.get('draft', {})) }; }
      else { state.draft = blank(); store.set('draft', state.draft); }
      await refresh();
    }
  } else res = post.submitLocal(context());
  if (res.item) {
    const mine = store.get('mine', []).filter((m) => m.id !== res.item.id);
    if (!store.set('mine', [res.item, ...mine])) return toast(tr(ctx.lang)('Cihazda yer qalmayıb, şəkil sayını azaldın.', 'На устройстве нет места, уменьшите число фото.'));
    state.draft = blank(); store.set('draft', state.draft);
  }
  state.result = { outcome: res.outcome, reasons: res.reasons, path: res.path, editing: res.editing };
  show(); scrollTo(0, 0);
}

root.addEventListener('submit', async (e) => {
  const form = e.target.closest('form');
  e.preventDefault();
  if (form.dataset.form === 'search') {
    const q = searchParams(form);
    const path = form.action.includes('yeni-tikililer') ? 'yeni-tikililer' : ctx.path === 'xerite' ? 'xerite' : 'elanlar';
    const next = href(ctx.lang, path, q);
    state.filtersOpen = false;
    go(next);
  } else if (form.dataset.form === 'go') {
    const q = new URLSearchParams(new FormData(form)).toString();
    go(form.getAttribute('action') + (q ? '?' + q : ''));
  } else if (form.dataset.form === 'post') {
    readPost(form);
    state.result = null;
    if (!stepOk(state.draft.step)) { show(true); return toFirstError(); }
    if (state.draft.step < 3) { state.draft.step++; saveDraft(); show(true); scrollTo(0, 0); } else await submit();
  }
});

root.addEventListener('change', async (e) => {
  const form = e.target.closest('form');
  if (e.target.matches('[data-owner]')) form.querySelector('[data-person]').hidden = !!e.target.value;
  if (e.target.matches('[data-sort]')) {
    const q = { ...ctx.query, sort: e.target.value };
    if (!q.sort) delete q.sort;
    history.replaceState(null, '', href(ctx.lang, ctx.path, q));
    return show(true);
  }
  if (form?.classList.contains('pill-form')) return segText(form);
  if (form?.hasAttribute('data-live') && e.target.name === 'type') form.querySelectorAll('[data-kind]').forEach((f) => {
    f.hidden = (f.dataset.kind === 'land') !== (e.target.value === 'torpaq');
    f.querySelectorAll('select, input').forEach((i) => { i.disabled = f.hidden; });
  });
  if (form?.hasAttribute('data-live')) { root.querySelector('[data-found]').innerHTML = foundText(ctx.lang, filterListings(ctx.data.listings, searchParams(form)).length); return; }
  if (!form) return;
  if (form.dataset.form === 'search' && ctx.path !== '') {
    const path = form.action.includes('yeni-tikililer') ? 'yeni-tikililer' : ctx.path;
    history.replaceState(null, '', href(ctx.lang, path, searchParams(form)));
    show(true);
  } else if (form.dataset.form === 'post') {
    if (e.target.name === 'files') {
      for (const file of [...e.target.files].slice(0, DEFAULTS.photos - state.draft.photos.length)) {
        try { const p = await post.preparePhoto(file); state.draft.photos.push(p.url); state.draft.hashes.push(p.hash); }
        catch { toast(tr(ctx.lang)('Bu fayl açılmadı.', 'Не удалось открыть файл.')); }
      }
      state.formError = ''; state.errors = []; saveDraft(); show(true);
    } else {
      readPost(form);
      // Hides the mark but keeps its space: if the button moved now, the click that left the field would miss it.
      if (state.errors.length) { const box = e.target.closest('label, fieldset'); box?.classList.remove('bad'); e.target.removeAttribute('aria-invalid'); const err = box?.querySelector('.err'); if (err) err.style.visibility = 'hidden'; state.errors = []; state.formError = ''; root.querySelector('.form-error').style.visibility = 'hidden'; }
      if (['type', 'kind', 'deal', 'district', 'page'].includes(e.target.name)) show(true);
    }
  }
});

root.addEventListener('input', (e) => {
  const form = e.target.closest('form');
  if (form?.hasAttribute('data-live') && e.target.type === 'number') root.querySelector('[data-found]').innerHTML = foundText(ctx.lang, filterListings(ctx.data.listings, searchParams(form)).length);
  if (form?.dataset.form === 'post' && e.target.type !== 'file') readPost(form);
  if (form?.dataset.form === 'cx-pay') cx.calc(form);
  if (form?.dataset.form === 'mortgage') {
    const v = Object.fromEntries(new FormData(form));
    form.querySelector('output').textContent = `${num(mortgage(+form.dataset.price, +v.down, +v.years, +v.rate))} ₼`;
  }
});

/* ---------- buttons ---------- */
const toggle = (key, id, max) => {
  let list = store.get(key, []);
  if (list.includes(id)) list = list.filter((x) => x !== id);
  else if (max && list.length >= max) return false;
  else list.push(id);
  store.set(key, list);
  return true;
};

root.addEventListener('click', async (e) => {
  const tap = boot && e.target.closest('[data-tap]');
  const link = boot && !tap && pageKey() && e.target.closest('main a[href^="tel:"], main a[href^="https://wa.me/"]:not([href^="https://wa.me/?"])');
  if (link) fetch('/api/tap', { method: 'POST', body: JSON.stringify({ page: pageKey(), kind: link.protocol === 'tel:' ? 'call' : 'wa' }), keepalive: true });
  if (tap) fetch('/api/tap', { method: 'POST', body: JSON.stringify({ id: +tap.dataset.id, kind: tap.dataset.tap }), keepalive: true });
  const post = e.target.closest('[data-post]');
  if (post) return postAction(post.dataset.post, post.dataset);
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const T = tr(ctx.lang), { action, id, i } = el.dataset;
  if (action === 'retry') { try { if (boot) await refresh(); await navigate(); } catch { showFailed(); } return; }
  if (action === 'skip') { e.preventDefault(); root.querySelector('main').focus(); }
  if (action === 'fav') { toggle('fav', +id); show(true); }
  if (action === 'compare') { if (!toggle('cmp', +id, 3)) { el.checked = false; return toast(T('Ən çoxu 3 elan müqayisə olunur.', 'Можно сравнить не более 3 объявлений.')); } show(true); }
  if (action === 'compare-remove') { toggle('cmp', +id); if (ctx.query.ids) go(href(ctx.lang, 'muqayise')); else show(true); }
  if (action === 'seg') openPop(el.closest('form'), el.getAttribute('aria-expanded') === 'true' ? '' : el.dataset.seg);
  if (action === 'range') { const f = el.closest('form'); f.elements.min.value = el.dataset.min; f.elements.max.value = el.dataset.max; segText(f); }
  if (action === 'pill-open') { el.closest('.hdr').classList.add('open'); openPop(el.closest('form'), innerWidth < 768 ? '' : 'where'); }
  if (action === 'pill-close') closePill();
  if (action === 'filters') root.querySelector('.fdialog').showModal();
  if (action === 'close-dialog') { const d = el.closest('dialog'); d.close(); if (!d.classList.contains('fdialog')) { dropVideos(d); d.remove(); } }
  if (action === 'car') { const car = el.closest('.card-media').querySelector('.car'); car.scrollBy({ left: +el.dataset.d * car.clientWidth, behavior: moving() ? 'smooth' : 'auto' }); }
  if (action === 'row') { const track = el.closest('.block').querySelector('.track'); track.scrollBy({ left: +el.dataset.d * track.clientWidth, behavior: moving() ? 'smooth' : 'auto' }); }
  if (action === 'zoom') lightbox(el.closest('[data-gallery]'), +i);
  if (action === 'v-open') openVideo(+id);
  if (action === 'v-step') el.closest('dialog').step(+el.dataset.d);
  if (action === 'v-play' || action === 'v-mute' || action === 'v-full') videoAction(action, el);
  if (action === 'view') { const q = { ...ctx.query }; if (q.view === 'map' || ctx.path === 'xerite') delete q.view; else q.view = 'map'; go(href(ctx.lang, 'elanlar', q)); }
  if (action === 'draw') {
    const map = root.querySelector('[data-draw="search"]');
    if (!map?.dataset.ready) return toast(T('Xəritə hələ yüklənir.', 'Карта ещё загружается.'));
    if (!map.drawing) { map.drawing = true; map.ring = []; map.drawShape([]); el.textContent = T('Hazır: axtar', 'Готово: искать'); return toast(T('Xəritədə ən azı 3 nöqtəyə toxunun.', 'Отметьте на карте минимум 3 точки.')); }
    if (map.ring.length < 3) return toast(T('Ən azı 3 nöqtə lazımdır.', 'Нужно минимум 3 точки.'));
    go(href(ctx.lang, ctx.path === 'xerite' ? 'xerite' : 'elanlar', { ...ctx.query, area: map.ring.map((p) => p.join(',')).join(';') }));
  }
  if (action === 'clear-area') { const q = { ...ctx.query }; delete q.area; go(href(ctx.lang, ctx.path, q)); }
  if (action === 'save-search' && boot) needAccount().then((m) => m.subscribe(ctx.query)).catch(() => {});
  if (action === 'video' && boot) (await needAccount()).videoDialog(ctx.data.listings.find((l) => l.id === +id));
  if (action === 'save-search') {
    const list = store.get('searches', []), key = JSON.stringify(ctx.query);
    if (!list.some((s) => JSON.stringify(s) === key)) store.set('searches', [...list, ctx.query]);
    toast(T('Axtarış bu cihazda saxlandı. «Seçilmişlər»də tapacaqsınız.', 'Поиск сохранён на этом устройстве. Он в «Избранном».'));
  }
  if (action === 'drop-search') { const list = store.get('searches', []); list.splice(+i, 1); store.set('searches', list); show(true); }
  if (action === 'phone') el.outerHTML = `<a class="phone-shown" href="tel:${esc(el.dataset.phone)}">${esc(el.dataset.phone.replace(/^(\+994)(\d\d)(\d{3})(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5'))}</a>`;
  if (action.startsWith('cx-')) { e.preventDefault(); cx.act(action, el, !moving()); }
  if (action === 'tip') toast(el.dataset.tip);
  if (action === 'report' && boot) (await needAccount()).reportDialog(+id);
  else if (action === 'report') toast(T('Sınaq versiyasında şikayət göndərilmir. Bu düymə lokal versiyada admin növbəsinə yazır.', 'В тестовой версии жалоба не отправляется. В локальной версии она попадает к администратору.'));
  if (action === 'share') {
    try {
      if (navigator.share) await navigator.share({ title: el.dataset.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); toast(T('Link kopyalandı.', 'Ссылка скопирована.')); }
    } catch { /* closed by the user */ }
  }
});

function postAction(action, { i, id }) {
  const f = state.draft, n = +i;
  const returned = state.result?.outcome === 'return' ? state.result.reasons : [];
  state.formError = ''; state.errors = [];
  const swap = (a, b) => { if (b < 0 || b >= f.photos.length) return; for (const k of ['photos', 'hashes']) [f[k][a], f[k][b]] = [f[k][b], f[k][a]]; };
  if (action === 'back') { f.step = Math.max(0, f.step - 1); saveDraft(); show(true); return scrollTo(0, 0); }
  if (action === 'goto') {
    // Going ahead is only possible over finished steps.
    const stop = [...Array(n).keys()].find((k) => k >= f.step && !stepOk(k));
    f.step = stop ?? n; state.result = null;
    if (stop == null) state.errors = returned.filter((c) => post.stepOf(c) === n);
    saveDraft(); show(true); return stop == null && !state.errors.length ? scrollTo(0, 0) : toFirstError();
  }
  if (action === 'left') swap(n, n - 1);
  if (action === 'right') swap(n, n + 1);
  if (action === 'cover') for (const k of ['photos', 'hashes']) f[k].unshift(...f[k].splice(n, 1));
  if (action === 'remove') for (const k of ['photos', 'hashes']) f[k].splice(n, 1);
  if (action === 'clear-map') { f.lat = f.lon = null; f.land.boundary = []; }
  const mine = store.get('mine', []);
  const item = mine.find((m) => m.id === +id);
  if (item && action === 'edit') {
    state.draft = { ...blank(), ...oldDraft(item.draft), id: item.id, step: 0, photos: item.photos, hashes: item.hashes };
    state.result = null; saveDraft(); go(href(ctx.lang, 'elan-ver')); return;
  }
  if (item && (action === 'done' || action === 'close')) {
    item.status = action === 'close' ? 'closed' : item.deal === 'sale' ? 'sold' : 'rented';
    store.set('mine', mine);
  }
  saveDraft(); show(true);
}

// Removing a map that is still loading rejects its own requests; that is not an error.
addEventListener('unhandledrejection', (e) => { if (e.reason?.name === 'AbortError' || /aborted/.test(e.reason?.message ?? '')) e.preventDefault(); });
let down = false;
if (!boot) await need().catch(() => { down = true; });
if (boot) {
  try { await refresh(); await pickDraft(); } catch { down = true; server ??= { listings: [], maklers: [], agencies: [], complexes: [], developers: [] }; }
  navigator.serviceWorker?.register('/sw.js').catch(() => {});
}
if (down) showFailed(); else show();
