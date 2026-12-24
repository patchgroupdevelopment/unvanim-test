// Just enough of the .xlsx format to read one sheet of an agency's file and to write the template.
export const HEADERS = ['№', 'Növ', 'Satış/İcarə', 'Rayon', 'Yer', 'Sahə (sot)', 'Sahə (m², tikili/obyekt)', 'Otaq', 'Qiymət (AZN)', 'Sənəd', 'Mətn AZ', 'Mətn RU', 'Telefon', 'Ad', 'Şəkillər'];
const utf = new TextDecoder();
const unxml = (s) => s.replace(/&(lt|gt|quot|apos|amp|#\d+|#x[\da-f]+);/gi, (_, e) => ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' })[e.toLowerCase()] ?? String.fromCodePoint(parseInt(e.slice(e[1] === 'x' ? 2 : 1), e[1] === 'x' ? 16 : 10)));
const xml = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');

async function unzip(buffer) {
  const b = new Uint8Array(buffer), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let end = b.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('notXlsx');
  const files = {};
  let at = v.getUint32(end + 16, true);
  for (let i = v.getUint16(end + 10, true); i > 0; i--) {
    const method = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), nameLength = v.getUint16(at + 28, true), local = v.getUint32(at + 42, true);
    const name = utf.decode(b.subarray(at + 46, at + 46 + nameLength));
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    files[name] = { method, data: b.subarray(start, start + size) };
    at += 46 + nameLength + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  return async (name) => {
    const f = files[name];
    if (!f) return '';
    if (!f.method) return utf.decode(f.data);
    const out = new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw')));
    const text = await out.text();
    if (text.length > 5e6) throw new Error('tooBig');
    return text;
  };
}

const textOf = (s) => [...s.replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => unxml(m[1])).join('');
const column = (ref) => [...ref.replace(/\d+/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

// Returns the rows of the sheet called `preferred` (or the first one) as objects keyed by the header row.
export async function readXlsx(buffer, preferred = 'Elanlar') {
  const read = await unzip(buffer);
  const book = await read('xl/workbook.xml'), rels = await read('xl/_rels/workbook.xml.rels');
  const sheets = [...book.matchAll(/<sheet\s[^>]*>/g)].map((m) => ({ name: unxml(m[0].match(/name="([^"]*)"/)?.[1] ?? ''), rid: m[0].match(/r:id="([^"]*)"/)?.[1] }));
  const sheet = sheets.find((s) => s.name === preferred) ?? sheets[0];
  const rel = [...rels.matchAll(/<Relationship\s[^>]*>/g)].map((m) => m[0]).find((r) => r.includes(`Id="${sheet?.rid}"`));
  const target = rel?.match(/Target="([^"]*)"/)?.[1];
  if (!target) throw new Error('notXlsx');
  const body = await read(target.startsWith('/') ? target.slice(1) : 'xl/' + target);
  const shared = [...(await read('xl/sharedStrings.xml')).matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]));
  const rows = [...body.matchAll(/<row\s([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)].map((m) => {
    const cells = [];
    for (const c of (m[2] ?? '').matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = c[1].match(/r="([A-Z]+\d+)"/)?.[1] ?? '', type = c[1].match(/t="(\w+)"/)?.[1], inner = c[2] ?? '';
      const raw = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1];
      cells[column(ref)] = type === 's' ? shared[+raw] : type === 'inlineStr' ? textOf(inner) : unxml(raw ?? '');
    }
    return { no: +m[1].match(/r="(\d+)"/)?.[1], cells };
  });
  const [header, ...rest] = rows;
  if (!header) return [];
  return rest.filter((r) => r.cells.some((c) => String(c ?? '').trim())).map((r) => ({ ...Object.fromEntries(header.cells.map((h, i) => [String(h ?? '').trim(), r.cells[i] ?? ''])), _row: r.no }));
}

const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), parts = [], central = [];
  let offset = 0;
  const record = (size, fields) => { const b = new Uint8Array(size), v = new DataView(b.buffer); for (const [at, value, width] of fields) width === 2 ? v.setUint16(at, value, true) : v.setUint32(at, value, true); return b; };
  for (const [name, content] of Object.entries(files)) {
    const n = enc.encode(name), data = enc.encode(content), crc = crc32(data);
    const local = record(30, [[0, 0x04034b50], [4, 20, 2], [14, crc], [18, data.length], [22, data.length], [26, n.length, 2]]);
    central.push(record(46, [[0, 0x02014b50], [4, 20, 2], [6, 20, 2], [16, crc], [20, data.length], [24, data.length], [28, n.length, 2], [42, offset]]), n);
    parts.push(local, n, data);
    offset += local.length + n.length + data.length;
  }
  const size = central.reduce((s, c) => s + c.length, 0), count = central.length / 2;
  return new Blob([...parts, ...central, record(22, [[0, 0x06054b50], [8, count, 2], [10, count, 2], [12, size], [16, offset]])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export function writeXlsx(rows, name = 'Elanlar') {
  const ref = (c, r) => (c > 25 ? String.fromCharCode(64 + Math.floor(c / 26)) : '') + String.fromCharCode(65 + (c % 26)) + (r + 1);
  const sheet = rows.map((row, r) => `<row r="${r + 1}">${row.map((v, c) => `<c r="${ref(c, r)}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`).join('')}</row>`).join('');
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006';
  return zip({
    '[Content_Types].xml': `${head}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    '_rels/.rels': `${head}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${head}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets><sheet name="${xml(name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${head}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    'xl/worksheets/sheet1.xml': `${head}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="15" width="18" customWidth="1"/></cols><sheetData>${sheet}</sheetData></worksheet>`,
  });
}
