// A short vertical video made from the poster's own photos, drawn and recorded in the visitor's
// browser. No server, no music. Where recording is not possible, a still story picture is offered.
import { money, listingTitle, district, tr } from './core.js';

const W = 720, H = 1280, FPS = 30, PER = 2.2, END = 2.4;
export const videoType = () => (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream ? null
  : ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t)) ?? null);

const load = (src) => new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
// Returns a drawable and the part of it that holds the picture. Numbers are our own files.
async function picture(p, asset) {
  const img = await load(typeof p === 'number' ? `${asset}img/${p}-960.webp` : p);
  return { img, x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight };
}
function cover(g, s, zoom = 1) {
  if (s.w > s.h) { // horizontal photos are shown whole, on navy, never cut to a strip
    const dw = W * (zoom / 1.07), dh = dw * s.h / s.w;
    g.fillStyle = '#0e2946'; g.fillRect(0, 0, W, H);
    g.drawImage(s.img, s.x, s.y, s.w, s.h, (W - dw) / 2, Math.max(120, H * 0.4 - dh / 2), dw, dh);
    return;
  }
  const k = Math.max(W / s.w, H / s.h) * zoom, w = W / k, h = H / k;
  g.drawImage(s.img, s.x + (s.w - w) / 2, s.y + (s.h - h) / 2, w, h, 0, 0, W, H);
}
function lines(g, text, x, y, max, step) {
  let line = '';
  for (const word of String(text).split(' ')) {
    if (line && g.measureText(line + ' ' + word).width > max) { g.fillText(line, x, y); y += step; line = word; } else line = line ? line + ' ' + word : word;
  }
  g.fillText(line, x, y);
  return y + step;
}
function caption(g, l, lang) {
  const shade = g.createLinearGradient(0, H - 560, 0, H);
  shade.addColorStop(0, 'rgba(14,41,70,0)'); shade.addColorStop(0.55, 'rgba(14,41,70,.82)'); shade.addColorStop(1, 'rgba(14,41,70,.96)');
  g.fillStyle = shade; g.fillRect(0, H - 560, W, 560);
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  g.font = '700 76px "UV Text", sans-serif'; g.fillText(money(lang, l.price, l.deal), 48, H - 310);
  g.font = '500 40px "UV Text", sans-serif';
  const y = lines(g, listingTitle(lang, l), 48, H - 232, W - 96, 52);
  g.fillStyle = '#dbe7ff'; g.font = '400 34px "UV Text", sans-serif'; g.fillText([listingTitle(lang, l).includes(district(l.district)?.[lang]) ? '' : district(l.district)?.[lang], `№${l.id}`].filter(Boolean).join(' · '), 48, y + 8);
  g.fillStyle = '#fff'; g.font = '700 38px "UV Text", sans-serif'; g.fillText('Unvanim.az', 48, 86);
}
function endCard(g, l, lang) {
  g.fillStyle = '#0e2946'; g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.fillStyle = '#a9c4ff'; g.beginPath(); g.arc(W / 2, 500, 130, Math.PI, 0); g.fill();
  g.fillStyle = '#1143fc'; g.fillRect(W / 2 - 180, 500, 360, 6); g.fillRect(W / 2 - 110, 524, 220, 4);
  g.fillStyle = '#fff'; g.font = '700 92px "UV Text", sans-serif'; g.fillText('Unvanim.az', W / 2, 690);
  g.font = '400 38px "UV Text", sans-serif'; g.fillText(tr(lang)('Pulsuz əmlak elanları', 'Бесплатные объявления о недвижимости'), W / 2, 760);
  g.fillStyle = '#dbe7ff'; g.fillText(`${tr(lang)('Elan', 'Объявление')} №${l.id}`, W / 2, 830);
  g.textAlign = 'left';
}

async function prepare(l, lang, asset) {
  await Promise.all([document.fonts.load('700 76px "UV Text"'), document.fonts.load('400 34px "UV Text"')]).catch(() => {});
  const shots = [];
  for (const p of (l.photos ?? []).slice(0, 6)) shots.push(await picture(p, asset));
  if (!shots.length) throw new Error('noPhotos');
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  return { canvas, g: canvas.getContext('2d'), shots };
}

export async function still(l, lang, asset = '') {
  const { canvas, g, shots } = await prepare(l, lang, asset);
  cover(g, shots[0]); caption(g, l, lang);
  return new Promise((ok) => canvas.toBlob(ok, 'image/png'));
}

export async function makeVideo(l, lang, { asset = '', progress = () => {} } = {}) {
  const type = videoType();
  if (!type) throw new Error('unsupported');
  const { canvas, g, shots } = await prepare(l, lang, asset);
  const total = shots.length * PER + END;
  const draw = (t) => {
    const i = Math.floor(t / PER);
    if (i >= shots.length) return endCard(g, l, lang);
    const into = t / PER - i;
    cover(g, shots[i], 1 + 0.07 * into);
    if (i && into < 0.18) { g.globalAlpha = 1 - into / 0.18; cover(g, shots[i - 1], 1.07); g.globalAlpha = 1; }
    caption(g, l, lang);
  };
  draw(0);
  const stream = canvas.captureStream(FPS), rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 4_000_000 }), chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise((ok, fail) => { rec.onstop = ok; rec.onerror = fail; });
  rec.start(250);
  const start = performance.now();
  await new Promise((ok) => {
    const timer = setInterval(() => {
      const t = (performance.now() - start) / 1000;
      if (t >= total) { clearInterval(timer); ok(); return; }
      draw(t); progress(t / total);
    }, 1000 / FPS);
  });
  rec.stop(); await done;
  stream.getTracks().forEach((t) => t.stop());
  return { blob: new Blob(chunks, { type: type.split(';')[0] }), ext: type.startsWith('video/mp4') ? 'mp4' : 'webm', seconds: total };
}

// Caption for a social post. The text is only prepared: nothing is ever posted automatically.
export function postText(l, lang, base) {
  const T = tr(lang);
  return `${T('Həftənin elanı', 'Объявление недели')}: ${listingTitle(lang, l)}\n${money(lang, l.price, l.deal)}\n${T('Ətraflı', 'Подробнее')}: ${base}/${lang}/elan/${l.id}\n#unvanim #emlak #baku`;
}
