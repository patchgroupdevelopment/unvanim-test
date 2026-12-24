// The form behind every page: complex, realtor, agency, developer. It is drawn from the list in profile-rules.js,
// for an admin and for the owner of the page alike. What is typed is kept on this device until it is saved.
import { esc, tr, pick, district, metroName, METRO_RU, COMPLEX_STATUS, label } from './core.js';
import { icon, src, makler, agency, developer } from './views.js';
import { PAGES, GROUP_KEYS, KIND_NAME, FIELD_ERRORS, at, opened, cleanProfile, filled } from './profile-rules.js';
import { AMENITIES, TECH, GROUPS, PLAN_STATE, complexPage, mount } from './complex.js';
import { api } from './api.js';

let app, ed = null, root = null;
const keep = {
  get: (k) => { try { return JSON.parse(localStorage.getItem('page:' + k)); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem('page:' + k, JSON.stringify(v)); } catch { /* storage is full: the form itself still works */ } },
  drop: (k) => { try { localStorage.removeItem('page:' + k); } catch { /* nothing kept */ } },
};
export const forget = () => { ed = null; try { Object.keys(localStorage).filter((k) => k.startsWith('page:')).forEach((k) => localStorage.removeItem(k)); } catch { /* nothing kept */ } };

// o: { kind, id (null for a new page), data, admin, save(data) -> { id, data }, path(id) }
export function open(hooks, o) {
  app = hooks;
  const key = `${o.kind}:${o.id ?? 'new'}`, base = JSON.stringify(o.data ?? {});
  if (ed?.key === key && ed.admin === !!o.admin && (ed.dirty || ed.busy || ed.base === base)) { Object.assign(ed, { save: o.save, path: o.path, lists: o.lists }); return ed; }
  const kept = keep.get(key), same = ed?.key === key ? ed : null;
  ed = { ...o, admin: !!o.admin, key, base, data: opened(o.kind, kept?.data ?? o.data), dirty: !!kept, moved: !!kept && kept.base !== base, step: same?.step ?? 0, text: same?.text ?? null, saved: !kept && !!same?.saved, errors: {}, row: {}, part: {}, busy: '', note: '', seen: false, fresh: null };
  return ed;
}

const T = (az, ru) => (app.ctx().lang === 'ru' ? ru : az);
const say = (p) => T(...p);
// The admin also chooses among hidden pages, which the public data does not have.
const lists = () => ed.lists ?? app.ctx().data;
const steps = () => PAGES[ed.kind].map((s) => ({ ...s, fields: s.fields.filter((f) => ed.admin || !f.admin) })).filter((s) => s.fields.length);
const errorOf = (path) => { const code = ed.errors[path]; return code ? `<small class="err" id="e-${path.replace(/\W/g, '-')}">${esc(say(FIELD_ERRORS[code] ?? FIELD_ERRORS.choose))}</small>` : ''; };
const wrong = (path) => (ed.errors[path] ? ` aria-invalid="true" aria-describedby="e-${path.replace(/\W/g, '-')}"` : '');
const fileUrl = (p, w = 400) => (typeof p === 'number' ? src(app.ctx(), p, w) : esc(p));
const button = (action, text, path = '', cls = 'btn', more = '') => `<button type="button" class="${cls}" data-ed="${action}" data-p="${esc(path)}"${more}>${text}</button>`;
const inStep = (s, path) => s.fields.some((f) => path === f.k || path.startsWith(f.k + '.'));
const pairsIn = (fields) => fields.some((f) => f.t === 'pair' || (f.fields && pairsIn(f.fields)));

// Writes into the open data; numbers in the path are rows of a list.
function write(path, v) {
  const keys = path.split('.'), last = keys.pop();
  let x = ed.data;
  keys.forEach((k, i) => { x = x[k] ??= /^\d+$/.test(keys[i + 1] ?? last) ? [] : {}; });
  if (v === undefined || v === '') delete x[last]; else x[last] = v;
  touched();
}
function touched() {
  ed.dirty = true; ed.saved = false;
  keep.set(ed.key, { data: ed.data, base: ed.base });
  const p = root?.querySelector('[data-filled]');
  if (p) p.innerHTML = percent();
  root?.querySelector('.ed-bar')?.classList.add('dirty');
}

/* ---------- drawing ---------- */
const percent = () => { const n = filled(ed.kind, ed.data); return `<span>${ed.admin ? T(`Səhifə <b>${n}%</b> doludur`, `Страница заполнена на <b>${n}%</b>`) : T(`Səhifəniz <b>${n}%</b> doludur`, `Ваша страница заполнена на <b>${n}%</b>`)}</span><i style="--n:${n}%"></i>`; };
const title = (f) => (f.k.startsWith('tech.') ? say(TECH[f.k.slice(5)]) : say([f.az, f.ru]));

function field(f, path) {
  if (f.hidden) return '';
  const v = at(ed.data, path), name = `${esc(title(f))}${f.need ? '<i class="need" aria-hidden="true">*</i>' : ''}`;
  const hint = f.hint ? `<small>${esc(say(f.hint))}</small>` : '', err = errorOf(path), bad = err ? ' bad' : '';
  const attrs = `data-f="${path}" data-t="${f.t}"${wrong(path)}${f.need ? ' aria-required="true"' : ''}`;
  const wrap = (inner, cls = '') => `<label class="${cls}${bad}"><span>${name}</span>${inner}${hint}${err}</label>`;
  const group = (inner, cls = 'wide') => `<fieldset class="${cls}${bad}"><legend>${name}</legend>${hint}${inner}${err}</fieldset>`;
  const options = (list, cur) => `<option value="">${T('Seçin', 'Выберите')}</option>${list.map(([k, t]) => `<option value="${esc(k)}"${k === cur ? ' selected' : ''}>${esc(t)}</option>`).join('')}`;
  switch (f.t) {
    case 'text': return wrap(`<input ${attrs} value="${esc(v ?? '')}" maxlength="${f.max + 20}" autocomplete="off">`);
    case 'number': return wrap(`<input ${attrs} value="${esc(String(v ?? '').replace('.', ','))}" inputmode="${f.int ? 'numeric' : 'decimal'}" autocomplete="off">`);
    case 'phone': return wrap(`<input ${attrs} type="tel" value="${esc(v ?? '')}" placeholder="050 234 56 78" autocomplete="off">`);
    case 'day': return wrap(`<input ${attrs} type="date" value="${esc(v ?? '')}">`);
    case 'metro': return wrap(`<select ${attrs}>${options(Object.keys(METRO_RU).map((m) => [m, metroName(app.ctx().lang, m)]).sort((a, b) => a[1].localeCompare(b[1])), v)}</select>`);
    case 'select': return wrap(`<select ${attrs}>${options(f.from.map((k) => [k, choice(f, k)]), v)}</select>`);
    case 'agency': return wrap(`<select ${attrs}>${options(lists().agencies.map((a) => [a.id, a.name]), v)}</select>`);
    case 'pair': {
      const l = ed.text ?? app.ctx().lang, other = l === 'az' ? 'ru' : 'az', p = l === 'ru' ? path + '.ru' : path, e = errorOf(p), off = l === 'ru' ? errorOf(path) : errorOf(path + '.ru');
      const a = `data-f="${path}.${l}" data-t="pair" lang="${l}"${wrong(p)} maxlength="${f.max + 50}"`, value = typeof v === 'string' ? (l === 'az' ? v : '') : v?.[l] ?? '';
      const miss = !value && (typeof v === 'string' ? v : v?.[other]) ? `<small>${l === 'ru' ? T('Rusca yazılmayıb', 'По-русски не заполнено') : T('Azərbaycanca yazılmayıb', 'По-азербайджански не заполнено')}</small>` : '';
      return `<label class="wide${e || off ? ' bad' : ''}"><span>${name} <i class="ed-l">${l.toUpperCase()}</i></span>${f.long ? `<textarea rows="${f.max > 1000 ? 7 : 4}" ${a}>${esc(value)}</textarea>` : `<input ${a} value="${esc(value)}" autocomplete="off">`}${hint}${miss}${e || (off ? off.replace('</small>', ` (${other.toUpperCase()})</small>`) : '')}</label>`;
    }
    case 'month': {
      const [y, m] = String(ed.part[path] ?? v ?? '').split('-'), now = new Date().getFullYear(), years = [];
      for (let i = now + 8; i >= now - 25; i--) years.push(String(i));
      if (y && !years.includes(y)) years.push(y);
      const names = [...Array(12)].map((_, i) => new Date(2024, i, 1).toLocaleDateString(app.ctx().lang === 'ru' ? 'ru' : 'az', { month: 'long' }));
      const one = (part, list, cur, text) => `<select data-f="${path}" data-t="month" data-part="${part}" aria-label="${esc(title(f))}: ${text}"${wrong(path)}><option value="">${text}</option>${list.map(([k, t]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
      return group(`<div class="ed-month">${one('m', names.map((n, i) => [String(i + 1).padStart(2, '0'), n]), m, T('Ay', 'Месяц'))}${one('y', years.map((x) => [x, x]), y, T('İl', 'Год'))}</div>`, 'ed-in');
    }
    case 'developer': return `<div class="ed-dev">${wrap(`<select ${attrs}>${options(lists().developers.map((d) => [d.id, d.name]), v)}</select>`)}${ed.fresh ? `<div class="ed-fresh"><label class="${ed.fresh.error ? 'bad' : ''}"><span>${T('Yeni inşaatçının adı', 'Название нового застройщика')}</span><input data-new="name" value="${esc(ed.fresh.name)}" maxlength="80">${ed.fresh.error ? `<small class="err">${esc(ed.fresh.error)}</small>` : ''}</label><label><span>${T('Telefon (istəyə görə)', 'Телефон (по желанию)')}</span><input data-new="phone" type="tel" value="${esc(ed.fresh.phone)}"></label><p>${button('dev-save', T('Əlavə et', 'Добавить'), '', 'btn primary')}${button('dev-cancel', T('Ləğv et', 'Отмена'))}</p></div>` : button('dev-new', `${icon.plus}${T('Yeni inşaatçı', 'Новый застройщик')}`)}</div>`;
    case 'flag': return `<label class="check wide"><input type="checkbox" ${attrs}${v ? ' checked' : ''}> <span>${name}${hint}</span></label>`;
    case 'checks': return group(`<div class="checks ed-checks">${f.from.map((k) => `<label class="check"><input type="checkbox" data-f="${path}" data-t="checks" value="${k}"${v?.includes(k) ? ' checked' : ''}> ${esc(k in AMENITIES ? say(AMENITIES[k].slice(1)) : district(k)?.[app.ctx().lang] ?? k)}</label>`).join('')}</div>`);
    case 'photo': return group(v == null ? pickFile(path, 'photo', T('Şəkil seçin', 'Выбрать фото')) : `<div class="ed-one${path === 'logo' ? ' logo-pic' : ''}"><img src="${fileUrl(v, 800)}" alt=""><p>${pickFile(path, 'photo', T('Dəyiş', 'Заменить'), 'btn')}${button('drop', T('Sil', 'Удалить'), path)}</p></div>`, `ed-pic${path === 'cover' ? ' wide' : ''}`);
    case 'file': return group(v ? `<p class="ed-file"><a href="${esc(v.startsWith('/') ? v : app.ctx().asset + v)}" target="_blank" rel="noopener">${T('Bukletə bax', 'Открыть буклет')}</a>${pickFile(path, 'pdf', T('Dəyiş', 'Заменить'), 'btn')}${button('drop', T('Sil', 'Удалить'), path)}</p>` : pickFile(path, 'pdf', T('PDF seçin', 'Выбрать PDF')), 'ed-pic');
    case 'video': return group(v ? `<div class="ed-one">${typeof v === 'string' ? `<video src="${esc(v)}" muted playsinline controls preload="metadata"></video>` : `<p>${T('Nümunə video', 'Видео из примеров')}</p>`}<p>${pickFile(path, 'film', T('Dəyiş', 'Заменить'), 'btn')}${button('drop', T('Sil', 'Удалить'), path)}</p></div>` : pickFile(path, 'film', T('Video seçin', 'Выбрать видео')), 'ed-pic');
    case 'videos': return group(`<ul class="uploads ed-shots">${(v ?? []).map((x, i, all) => `<li>${x.src ? `<video src="${esc(x.src)}"${x.poster ? ` poster="${esc(x.poster)}"` : ''} muted playsinline controls preload="none"></video>` : `<span class="ed-demo">${T('Nümunə video', 'Видео из примеров')}</span>`}${tools(path, i, all.length)}</li>`).join('')}<li>${pickFile(path, 'videos', T('Video əlavə et', 'Добавить видео'))}</li></ul>`);
    case 'gallery': return group(GROUP_KEYS.map((g) => { const list = groupOf(g), p = `${path}.${g}`; return `<div class="ed-group${ed.errors[p] ? ' bad' : ''}"><h3>${esc(say(GROUPS[g]))}${list.length ? ` <small>${list.length}</small>` : ''}</h3>${errorOf(p)}<ul class="uploads ed-shots">${list.map((x, i) => `<li${x === ed.data.cover ? ' class="is-cover"' : ''}><img src="${fileUrl(x)}" alt="" loading="lazy">${x === ed.data.cover ? `<b>${T('Açılış şəkli', 'Главное фото')}</b>` : button('cover', T('Açılış şəkli et', 'Сделать главным'), p, 'link', ` data-i="${i}"`)}${tools(p, i, list.length)}</li>`).join('')}<li>${pickFile(p, 'photos', T('Şəkil əlavə et', 'Добавить фото'))}</li></ul></div>`; }).join(''));
    case 'phones': case 'names': { const list = v?.length ? v : ['']; return group(`${list.map((x, i) => `<div class="ed-line"><input data-f="${path}.${i}" data-t="${f.t}" value="${esc(x ?? '')}" aria-label="${esc(title(f))} ${i + 1}"${f.t === 'phones' ? ' type="tel" placeholder="012 345 67 89"' : ''}${wrong(`${path}.${i}`)}>${button('row-drop', icon.x, path, 'ed-i', ` data-i="${i}" aria-label="${T('Sil', 'Удалить')}"`)}${errorOf(`${path}.${i}`)}</div>`).join('')}${list.length < f.max ? button('line', `${icon.plus}${f.t === 'phones' ? T('Daha bir nömrə', 'Ещё номер') : T('Daha bir ad', 'Ещё имя')}`, path) : ''}`); }
    case 'map': { const d = ed.data, dist = district(d.district), has = d.lat != null; return `<div class="wide pick-map${bad}"><p class="map-note">${icon.pin}<span>${has ? T('Yer seçilib. Dəyişmək üçün başqa nöqtəyə toxunun.', 'Место выбрано. Чтобы изменить, нажмите на другую точку.') : T('Yeri göstərmək üçün xəritəyə toxunun.', 'Нажмите на карту, чтобы указать место.')}</span></p>${err}<div class="map" data-map="[]" data-draw="page" data-point="${has ? `[${d.lon},${d.lat}]` : 'null'}" data-center="${has ? `${d.lon},${d.lat}` : dist ? `${dist.lon},${dist.lat}` : ''}"></div></div>`; }
    case 'rows': return rows(f, path, name, err);
    default: return '';
  }
}
const choice = (f, k) => (k in COMPLEX_STATUS ? label(app.ctx().lang, COMPLEX_STATUS, k) : k in PLAN_STATE ? say(PLAN_STATE[k]) : district(k)?.[app.ctx().lang] ?? k);
const groupOf = (g) => (ed.data.gallery ?? []).filter((x) => x.group === g).flatMap((x) => x.photos);
const ACCEPT = { photo: 'image/jpeg,image/png,image/webp', photos: 'image/jpeg,image/png,image/webp', pdf: 'application/pdf', film: 'video/mp4,video/webm', videos: 'video/mp4,video/webm' };
const pickFile = (path, mode, text, cls = 'upload drop') => `<label class="${cls} ed-pick"><input type="file" class="sr" data-up="${mode}" data-p="${path}" accept="${ACCEPT[mode]}"${mode === 'photos' || mode === 'videos' ? ' multiple' : ''}>${cls === 'btn' ? '' : icon.camera}<span>${text}</span></label>`;
const tools = (path, i, n) => `<span class="up-btns">${button('move', icon.left, path, 'ed-i', ` data-i="${i}" data-d="-1" aria-label="${T('Əvvələ çək', 'Сдвинуть раньше')}"${i ? '' : ' disabled'}`)}${button('move', icon.right, path, 'ed-i', ` data-i="${i}" data-d="1" aria-label="${T('Sona çək', 'Сдвинуть дальше')}"${i < n - 1 ? '' : ' disabled'}`)}${button('shot-drop', icon.x, path, 'ed-i', ` data-i="${i}" aria-label="${T('Sil', 'Удалить')}"`)}</span>`;

function rows(f, path, name, err) {
  const list = at(ed.data, path) ?? [], sel = ed.row[path], pic = f.pins ? ed.data.master?.photo : null;
  const nameOf = (r, i) => (path === 'plans' && r.rooms ? `${r.rooms} ${T('otaq', 'комн.')}${r.area ? `, ${String(r.area).replace('.', ',')} m²` : ''}` : path === 'progress' && r.date ? r.date.split('-').reverse().join('.') : pick(app.ctx().lang, r.q ?? r.title) || (typeof r.name === 'object' ? pick(app.ctx().lang, r.name) : '') || `${i + 1}`);
  const map = pic == null ? '' : `<div class="ed-plan${sel != null ? ' on' : ''}" data-ed="pin" data-p="${path}"><img src="${fileUrl(pic, 1200)}" alt="${T('Ərazi planı', 'План территории')}">${list.map((r, i) => (r.x == null ? '' : `<b class="${i === sel ? 'on' : ''}" style="left:${+r.x}%;top:${+r.y}%">${i + 1}</b>`)).join('')}</div><p class="ed-tip" role="status">${sel != null ? T(`${sel + 1} nömrəli binanın yerinə şəkildə toxunun.`, `Нажмите на рисунке на место корпуса ${sel + 1}.`) : list.length ? T('Yerini dəyişmək üçün binanın «Yerini seç» düyməsini basın.', 'Чтобы изменить место, нажмите «Указать место» у корпуса.') : ''}</p>`;
  if (f.pins && pic == null) return `<p class="wide ed-tip">${T('Əvvəlcə ərazi planının şəklini yükləyin.', 'Сначала загрузите рисунок плана территории.')}</p>`;
  return `<div class="wide ed-rows${err ? ' bad' : ''}"><h3>${name}${list.length ? ` <small>${list.length}</small>` : ''}</h3>${err}${map}
${list.map((r, i) => `<section class="ed-row" data-row="${path}.${i}"><header><b>${esc(nameOf(r, i))}</b><span>${f.pins ? button('pin-row', r.x == null ? T('Yerini seç', 'Указать место') : T('Yerini dəyiş', 'Изменить место'), path, 'link', ` data-i="${i}"`) : ''}${button('move', icon.left, path, 'ed-i up', ` data-i="${i}" data-d="-1" aria-label="${T('Yuxarı', 'Выше')}"${i ? '' : ' disabled'}`)}${button('move', icon.right, path, 'ed-i up', ` data-i="${i}" data-d="1" aria-label="${T('Aşağı', 'Ниже')}"${i < list.length - 1 ? '' : ' disabled'}`)}${button('row-drop', icon.x, path, 'ed-i', ` data-i="${i}" aria-label="${T('Sil', 'Удалить')}"`)}</span></header>${ed.errors[`${path}.${i}.x`] ? errorOf(`${path}.${i}.x`) : ''}<div class="post-grid">${f.fields.map((x) => field(x, `${path}.${i}.${x.k}`)).join('')}</div></section>`).join('')}
${list.length < f.max ? button('row-add', `${icon.plus}${esc(say(f.add))}`, path, 'btn ed-add') : ''}</div>`;
}

function inner() {
  const all = steps(), s = all[ed.step] ?? all[0], bad = marks(ed.errors), l = ed.text ?? app.ctx().lang;
  const nav = all.length < 2 ? '' : `<nav class="ed-steps" aria-label="${T('Bölmələr', 'Разделы')}">${all.map((x, i) => { const n = bad.filter((p) => inStep(x, p)).length, full = x.fields.some((f) => (f.t === 'map' ? ed.data.lat != null : has(at(ed.data, f.k)))); return `<button type="button" data-ed="step" data-i="${i}"${i === ed.step ? ' aria-current="step"' : ''} class="${n ? 'bad' : full ? 'ok' : ''}">${esc(say(x.name))}${n ? `<b>${n}</b>` : full ? icon.check : ''}</button>`; }).join('')}</nav>`;
  return `<div class="ed-top"><div class="ed-fill" data-filled>${percent()}</div>${pairsIn(s.fields) ? `<div class="ed-lang" role="group" aria-label="${T('Mətnin dili', 'Язык текста')}"><span>${T('Mətnin dili', 'Язык текста')}</span>${['az', 'ru'].map((k) => `<button type="button" data-ed="lang" data-i="${k}" aria-pressed="${k === l}">${k.toUpperCase()}</button>`).join('')}</div>` : ''}</div>
${ed.moved ? `<div class="notice ed-kept"><p>${T('Yadda saxlanmamış dəyişikliyiniz var, amma səhifə bu arada başqa yerdən dəyişib. Yadda saxlasanız, sizinki qalacaq.', 'У вас есть несохранённые изменения, но страницу за это время изменили. Если сохраните, останется ваш вариант.')}</p>${button('discard', T('Mənimkini sil', 'Удалить мои изменения'))}</div>` : ''}
<div class="ed-body">${nav}<div class="ed-main">${all.length > 1 ? `<h2 tabindex="-1">${esc(say(s.name))}</h2>` : ''}${s.hint ? `<p class="ed-tip">${esc(say(s.hint))}</p>` : ''}<div class="post-grid">${s.fields.map((f) => field(f, f.k)).join('')}</div>
${all.length > 1 ? `<div class="ed-next">${ed.step ? button('step', `${icon.left}${esc(say(all[ed.step - 1].name))}`, '', 'btn', ` data-i="${ed.step - 1}"`) : '<span></span>'}${ed.step < all.length - 1 ? button('step', `${esc(say(all[ed.step + 1].name))}${icon.right}`, '', 'btn', ` data-i="${ed.step + 1}"`) : ''}</div>` : ''}</div></div>
<div class="ed-bar${ed.dirty ? ' dirty' : ''}"><p role="status" class="${bad.length ? 'err' : ''}">${ed.busy ? esc(ed.busy) : ed.note ? esc(ed.note) : ed.saved ? T('Yadda saxlanıldı.', 'Сохранено.') : `<span class="if-dirty">${T('Yadda saxlanmayıb', 'Не сохранено')}</span>`}</p>
${ed.dirty && ed.id != null ? button('discard', T('Dəyişiklikləri ləğv et', 'Отменить изменения'), '', 'link') : ''}${button('preview', T('Önbaxış', 'Просмотр'))}${ed.id != null && !ed.dirty && !ed.data.hidden ? `<a class="btn" href="${esc(ed.path(ed.id))}" target="_blank" rel="noopener">${T('Saytda bax', 'На сайте')}</a>` : ''}${button('save', T('Yadda saxla', 'Сохранить'), '', 'btn primary', ed.busy ? ' disabled' : '')}</div>`;
}
// A missing pin is wrong in both its coordinates, but it is one mistake for the person.
const marks = (errors) => Object.keys(errors).filter((p) => !(p.endsWith('.y') && p.slice(0, -1) + 'x' in errors));
const has = (v) => (v && typeof v === 'object' ? Object.values(v).some(has) : v != null && v !== '' && v !== false);
export const html = () => `<form class="post-form ed" data-editor novalidate aria-label="${esc(say(KIND_NAME[ed.kind]))}">${inner()}</form>`;

// Draws the form again in place. The place on the page and the field with the cursor stay where they were.
function redraw(focus) {
  const el = root.querySelector('[data-editor]');
  if (!el) return;
  const a = document.activeElement, mark = a?.dataset?.ed ? `[data-ed="${a.dataset.ed}"][data-p="${a.dataset.p ?? ''}"]${a.dataset.i ? `[data-i="${a.dataset.i}"]` : ''}` : a?.dataset?.f ? `[data-f="${a.dataset.f}"]` : '';
  const y = scrollY;
  el.innerHTML = inner(); app.maps();
  if (focus !== 'top') scrollTo(0, y);
  const to = focus === 'bad' ? el.querySelector('.ed-main [aria-invalid], .ed-main .bad input, .ed-main .bad select, .ed-main .bad button') : focus === 'top' ? el.querySelector('.ed-main h2') : focus ? el.querySelector(focus) : mark ? el.querySelector(mark) : null;
  to?.focus({ preventScroll: focus !== 'bad' && !String(focus ?? '').startsWith('[') });
  if (focus === 'top') el.scrollIntoView({ block: 'start' });
  if (focus === 'bad') to?.closest('label, fieldset, .ed-row, .pick-map')?.scrollIntoView({ block: 'center' });
  const now = el.querySelector('.ed-steps [aria-current]'), bar = now?.parentElement;
  if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = now.offsetLeft - 16;
}

/* ---------- files ---------- */
// Large pictures are made smaller here, so a phone on mobile data sends little. PNG keeps its see-through parts.
async function shrink(file, max) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }), clear = file.type !== 'image/jpeg';
  for (const [side, q] of [[max, 0.84], [max, 0.7], [max * 0.75, 0.7], [max * 0.5, 0.65]]) {
    const k = Math.min(1, side / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, clear ? 'image/webp' : 'image/jpeg', q));
    if (blob && blob.size < 690000) return blob;
  }
  throw Object.assign(new Error('badPhoto'), { code: 'badPhoto' });
}
const send = async (blob) => (await api('photos', blob, { raw: true, headers: { 'content-type': blob.type } })).url;
const BIG = { film: 25, videos: 25, pdf: 15 };
async function sendFile(file, mode) {
  const type = mode === 'pdf' ? ['application/pdf'] : ['video/mp4', 'video/webm'];
  if (!type.includes(file.type)) throw Object.assign(new Error('badUpload'), { code: 'badUpload' });
  if (file.size > BIG[mode] * 1048576) throw Object.assign(new Error('tooBig'), { code: 'tooBig', max: BIG[mode] });
  return (await api('files', file, { raw: true, headers: { 'content-type': file.type } })).url;
}
// Size of a video and one frame of it as its still picture.
async function frame(file) {
  const v = document.createElement('video'), link = URL.createObjectURL(file);
  try {
    v.muted = true; v.preload = 'auto'; v.src = link;
    await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; setTimeout(no, 15000); });
    v.currentTime = Math.min(0.5, (v.duration || 1) / 2);
    await new Promise((ok) => { v.onseeked = ok; setTimeout(ok, 4000); });
    const k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas');
    c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    return { w: v.videoWidth, h: v.videoHeight, blob: await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.8)) };
  } catch { return { w: 1280, h: 720 }; } finally { URL.revokeObjectURL(link); }
}
async function take(input) {
  const { up: mode, p: path } = input.dataset, files = [...input.files], me = ed;
  if (!files.length || ed.busy) return;
  let failed = null;
  for (const [i, file] of files.entries()) {
    me.note = ''; me.busy = files.length > 1 ? T(`Yüklənir: ${i + 1} / ${files.length}`, `Загрузка: ${i + 1} / ${files.length}`) : T('Yüklənir…', 'Загрузка…');
    if (ed === me) redraw();
    try {
      if (mode === 'photo') { const link = await send(await shrink(file, path === 'logo' ? 500 : 1920)); if (ed !== me) return; write(path, link); clearError(path); if (path === 'cover' && !(ed.data.gallery ?? []).some((g) => g.photos.includes(link))) addTo('out', link, true); }
      if (mode === 'photos') { const link = await send(await shrink(file, 1920)); if (ed !== me) return; addTo(path.split('.')[1], link); ed.data.cover ??= link; touched(); }
      if (mode === 'pdf' || mode === 'film') { const link = await sendFile(file, mode); if (ed !== me) return; write(path, link); clearError(path); }
      if (mode === 'videos') { const link = await sendFile(file, mode), shot = await frame(file), poster = shot.blob ? await send(shot.blob) : null; if (ed !== me) return; write(path, [...(at(ed.data, path) ?? []), { src: link, ...(poster ? { poster } : {}), w: shot.w, h: shot.h }]); }
    } catch (e) { failed = e; }
  }
  me.busy = '';
  if (failed) me.note = failed.code === 'tooBig' ? T(`Fayl çox böyükdür. Ən çoxu ${failed.max} MB.`, `Файл слишком большой. Не больше ${failed.max} МБ.`) : failed.code === 'tooMany' ? T('Çox fayl göndərdiniz. Bir az sonra davam edin.', 'Слишком много файлов. Продолжите позже.') : T('Fayl yüklənmədi. Yenidən yoxlayın və ya başqa fayl seçin.', 'Файл не загрузился. Повторите или выберите другой.');
  if (ed === me) redraw();
}
function addTo(group, link, first) {
  const g = (ed.data.gallery ??= []).find((x) => x.group === group);
  if (!g) ed.data.gallery.push({ group, photos: [link] }); else if (first) g.photos.unshift(link); else g.photos.push(link);
}
const clearError = (path) => { for (const p of Object.keys(ed.errors)) if (p === path || p.startsWith(path + '.') || p === path.replace(/\.az$/, '')) delete ed.errors[p]; if (!Object.keys(ed.errors).length) ed.note = ''; };

/* ---------- what the person does ---------- */
function typed(el) {
  const { f: path, t } = el.dataset;
  if (t === 'checks') { const cur = new Set(at(ed.data, path) ?? []); if (el.checked) cur.add(el.value); else cur.delete(el.value); write(path, [...cur]); }
  else if (t === 'flag') write(path, el.checked || undefined);
  else if (t === 'month') {
    const [y = '', m = ''] = String(ed.part[path] ?? at(ed.data, path) ?? '').split('-'), next = el.dataset.part === 'y' ? [el.value, m] : [y, el.value];
    ed.part[path] = next.join('-'); write(path, next[0] && next[1] ? next.join('-') : undefined);
  } else if (t === 'pair') {
    const own = path.slice(0, -3), old = at(ed.data, own);
    if (typeof old === 'string') write(own, { az: old, ru: '' });
    write(path, el.value);
  } else if (t === 'phones' || t === 'names') { const base = path.replace(/\.\d+$/, ''), list = [...(at(ed.data, base) ?? [''])]; list[+path.split('.').pop()] = el.value; write(base, list); }
  else write(path, el.value);
  const plain = path.replace(/\.az$/, '');
  if (ed.errors[plain] || ed.errors[path]) {
    clearError(path); clearError(plain);
    const box = el.closest('.bad'); box?.classList.remove('bad'); el.removeAttribute('aria-invalid'); box?.querySelector('.err')?.remove();
  }
}
const swap = (list, i, d) => { const j = i + d; if (list[j] === undefined) return; [list[i], list[j]] = [list[j], list[i]]; };
const listAt = (path) => (path.startsWith('gallery.') ? ed.data.gallery.find((g) => g.group === path.slice(8)).photos : at(ed.data, path));

const DO = {
  step: ({ i }) => { ed.step = +i; redraw('top'); },
  lang: ({ i }) => { ed.text = i; redraw(); },
  drop: ({ p }) => { write(p, undefined); redraw(); },
  cover: ({ p, i }) => { ed.data.cover = listAt(p)[+i]; touched(); redraw(); },
  'shot-drop': ({ p, i }) => { const [gone] = listAt(p).splice(+i, 1); if (gone === ed.data.cover) ed.data.cover = (ed.data.gallery ?? []).flatMap((g) => g.photos)[0]; touched(); redraw(); },
  move: ({ p, i, d }) => { swap(listAt(p), +i, +d); if (ed.row[p] === +i) ed.row[p] += +d; ed.errors = {}; touched(); redraw(); },
  line: ({ p }) => { const list = [...(at(ed.data, p) ?? [''])]; list.push(''); write(p, list); redraw(`[data-f="${p}.${list.length - 1}"]`); },
  'row-drop': ({ p, i }) => { at(ed.data, p)?.splice(+i, 1); for (const k of Object.keys(ed.part)) if (k.startsWith(p + '.')) delete ed.part[k]; delete ed.row[p]; ed.errors = {}; ed.note = ''; touched(); redraw(); },
  'row-add': ({ p }) => {
    const list = [...(at(ed.data, p) ?? [])], now = new Date().toISOString();
    list.push(p === 'plans' ? { state: 'sale' } : p === 'progress' ? { date: now.slice(0, 7) } : p === 'news' ? { date: now.slice(0, 10) } : {});
    write(p, list); if (p === 'master.pins') ed.row[p] = list.length - 1;
    redraw(`[data-row="${p}.${list.length - 1}"] input:not([type=file]), [data-row="${p}.${list.length - 1}"] select`);
  },
  'pin-row': ({ p, i }) => { ed.row[p] = +i; redraw(); root.querySelector('.ed-plan')?.scrollIntoView({ block: 'center' }); },
  pin: ({ p }, el, e) => {
    const i = ed.row[p];
    if (i == null) return;
    const b = el.getBoundingClientRect(), pc = (v) => +Math.min(100, Math.max(0, v * 100)).toFixed(1);
    Object.assign(at(ed.data, p)[i], { x: pc((e.clientX - b.left) / b.width), y: pc((e.clientY - b.top) / b.height) });
    delete ed.errors[`${p}.${i}.x`]; delete ed.errors[`${p}.${i}.y`]; delete ed.row[p]; touched(); redraw();
  },
  'dev-new': () => { ed.fresh = { name: '', phone: '' }; redraw('[data-new=name]'); },
  'dev-cancel': () => { ed.fresh = null; redraw(); },
  'dev-save': async () => {
    const { data, errors } = cleanProfile('developer', ed.fresh), me = ed;
    const bad = Object.entries(errors)[0];
    if (bad) { ed.fresh.error = say(FIELD_ERRORS[bad[1]]); return redraw('[data-new=name]'); }
    try {
      const out = await api('admin/page', { kind: 'developer', id: null, data });
      for (const list of new Set([lists().developers, app.ctx().data.developers])) list.push({ id: out.id, ...out.data });
      if (ed !== me) return;
      ed.fresh = null; write('developer', out.id); clearError('developer');
    } catch (e) { me.fresh.error = e.fields ? say(FIELD_ERRORS[Object.values(e.fields)[0]] ?? FIELD_ERRORS.choose) : T('Alınmadı. Yenidən yoxlayın.', 'Не получилось. Повторите.'); }
    redraw();
  },
  discard: () => { const { key, base } = ed; keep.drop(key); Object.assign(ed, { data: opened(ed.kind, JSON.parse(base)), dirty: false, moved: false, errors: {}, part: {}, row: {}, note: '', saved: false }); redraw(); },
  preview: () => preview(),
  save: () => save(),
};

function showErrors(errors) {
  const all = steps(), n = marks(errors).length;
  ed.errors = errors; ed.note = T(`${n} yer düzəliş istəyir. Yazdıqlarınız qalıb.`, `Нужно исправить: ${n}. Всё введённое сохранено.`);
  if (!Object.keys(errors).some((p) => inStep(all[ed.step], p))) ed.step = Math.max(0, all.findIndex((s) => Object.keys(errors).some((p) => inStep(s, p))));
  const here = Object.keys(errors).filter((p) => inStep(all[ed.step], p));
  // The wrong text may be in the other language than the one on the screen.
  if (here.every((p) => p.endsWith('.ru'))) ed.text = 'ru'; else if (here.length && ed.text === 'ru' && !here.some((p) => p.endsWith('.ru'))) ed.text = 'az';
  redraw('bad');
}
async function save() {
  if (ed.busy) return;
  const me = ed, { errors } = cleanProfile(ed.kind, ed.data);
  if (!ed.admin) for (const f of PAGES[ed.kind].flatMap((s) => s.fields)) if (f.admin) delete errors[f.k];
  if (Object.keys(errors).length) return showErrors(errors);
  ed.errors = {}; ed.note = ''; ed.busy = T('Yadda saxlanılır…', 'Сохраняем…'); redraw();
  try {
    const out = await ed.save(ed.data);
    keep.drop(me.key);
    Object.assign(me, { busy: '', dirty: false, moved: false, saved: true, id: out.id, key: `${me.kind}:${out.id}`, base: JSON.stringify(out.data), data: opened(me.kind, out.data), part: {} });
    await me.after?.(out);
    if (ed === me) redraw();
  } catch (e) {
    me.busy = '';
    if (ed !== me) return;
    if (e.fields) return showErrors(e.fields);
    me.note = e.code === 'signIn' ? T('Yenidən daxil olun. Yazdıqlarınız bu cihazda qalıb.', 'Войдите снова. Введённое осталось на этом устройстве.') : e.code === 'notYours' ? T('Bu səhifəyə icazəniz yoxdur.', 'У вас нет доступа к этой странице.') : T('Yadda saxlanılmadı. İnterneti yoxlayıb yenidən basın, yazdıqlarınız qalıb.', 'Не сохранилось. Проверьте интернет и нажмите снова, введённое осталось.');
    redraw();
  }
}

// The page as visitors will see it, with what is typed right now.
async function preview() {
  const ctx = app.ctx(), id = ed.id ?? 'yeni', list = { complex: 'complexes', makler: 'maklers', agency: 'agencies', developer: 'developers' }[ed.kind];
  const { data } = cleanProfile(ed.kind, ed.data), blank = ed.kind === 'complex' ? { name: '…', layouts: [], photos: [], developer: '', status: 'building' } : { name: '…' };
  const x = { ...blank, ...data, id, demo: ed.data.demo, verified: ed.data.verified }, look = { ...ctx, query: {}, path: 'onbaxis', data: { ...ctx.data, developers: lists().developers, agencies: lists().agencies, [list]: [...ctx.data[list].filter((o) => o.id !== id), x] } };
  const d = document.createElement('dialog');
  d.className = 'ed-preview';
  if (ed.kind === 'complex') await app.stylesheet('complex.css');
  let body;
  try { body = { complex: complexPage, makler, agency, developer }[ed.kind](look, id).html; } catch (e) { console.error(e); body = `<p class="ed-tip">${T('Önbaxış üçün əvvəlcə «Əsas» bölməsini doldurun.', 'Для предпросмотра сначала заполните раздел «Главное».')}</p>`; }
  d.innerHTML = `<header><b>${T('Önbaxış', 'Просмотр')}</b><button type="button" class="btn primary" data-shut>${T('Redaktəyə qayıt', 'Вернуться к правке')}</button></header><div class="ed-look${ed.kind === 'complex' ? ' cx-page' : ''}">${body}</div>`;
  d.addEventListener('click', (e) => { if (e.target.closest('[data-shut]')) d.close(); else if (e.target.closest('a, button, form')) { e.preventDefault(); e.stopPropagation(); } }, true);
  d.addEventListener('close', () => d.remove());
  root.append(d); d.showModal(); d.scrollTop = 0;
  if (ed.kind === 'complex') mount(d, true);
}

let bound = false;
export function bind(el) {
  root = el;
  if (bound) return; bound = true;
  const mine = (e) => ed && e.target.closest?.('[data-editor]');
  root.addEventListener('click', (e) => { const b = mine(e) && e.target.closest('[data-ed]'); if (b) DO[b.dataset.ed]?.(b.dataset, b, e); });
  root.addEventListener('input', (e) => { if (!mine(e)) return; const el = e.target; if (el.dataset.f && el.tagName !== 'SELECT' && el.type !== 'checkbox') typed(el); if (el.dataset.new) ed.fresh[el.dataset.new] = el.value; });
  root.addEventListener('change', (e) => { if (!mine(e)) return; const el = e.target; if (el.dataset.up) take(el); else if (el.dataset.f && (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'date')) typed(el); });
  root.addEventListener('submit', (e) => { if (mine(e)) e.preventDefault(); });
  root.addEventListener('place', (e) => { if (!mine(e)) return; [ed.data.lon, ed.data.lat] = e.detail; clearError('point'); touched(); const box = e.target.closest('.pick-map'); box.classList.remove('bad'); box.querySelector('.err')?.remove(); box.querySelector('.map-note span').textContent = T('Yer seçilib. Dəyişmək üçün başqa nöqtəyə toxunun.', 'Место выбрано. Чтобы изменить, нажмите на другую точку.'); });
  addEventListener('beforeunload', (e) => { if (ed?.busy) e.preventDefault(); });
}
