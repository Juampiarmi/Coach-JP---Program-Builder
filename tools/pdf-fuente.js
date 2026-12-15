/* Genera src/coach/pdf-fuente.js: Chakra Petch Bold (OFL) lista para incrustar en el PDF de la planificación y los anchos de Helvetica.
   Uso: node tools/pdf-fuente.js   (solo hace falta correrlo si cambia la fuente). Lee el woff que ya está en canvas/assets. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const raiz = path.join(__dirname, '..'), dir = path.join(raiz, 'canvas', 'assets');
const woff = fs.readFileSync(path.join(dir, fs.readdirSync(dir).find(f => /^chakra-petch-latin-700-normal.*\.woff$/.test(f))));
/* woff 1 → ttf: las mismas tablas, descomprimidas */
const n = woff.readUInt16BE(12), tablas = [];
for (let i = 0; i < n; i++) {
  const o = 44 + i * 20, off = woff.readUInt32BE(o + 4), comp = woff.readUInt32BE(o + 8), orig = woff.readUInt32BE(o + 12);
  const d = woff.subarray(off, off + comp);
  tablas.push({ tag: woff.toString('latin1', o, o + 4), sum: woff.readUInt32BE(o + 16), data: comp < orig ? zlib.inflateSync(d) : d });
}
const utiles = tablas.filter(t => !/^(GPOS|GSUB|GDEF|DSIG)$/.test(t.tag)), k = utiles.length, p2 = 2 ** Math.floor(Math.log2(k));
const cab = Buffer.alloc(12 + 16 * k); cab.writeUInt32BE(0x00010000, 0); cab.writeUInt16BE(k, 4); cab.writeUInt16BE(p2 * 16, 6); cab.writeUInt16BE(Math.log2(p2), 8); cab.writeUInt16BE(k * 16 - p2 * 16, 10);
let pos = cab.length; const cuerpo = [];
utiles.forEach((t, i) => {
  const o = 12 + i * 16; cab.write(t.tag, o, 'latin1'); cab.writeUInt32BE(t.sum, o + 4); cab.writeUInt32BE(pos, o + 8); cab.writeUInt32BE(t.data.length, o + 12);
  const r = (4 - t.data.length % 4) % 4; cuerpo.push(t.data, Buffer.alloc(r)); pos += t.data.length + r;
});
const ttf = Buffer.concat([cab, ...cuerpo]), T = x => utiles.find(t => t.tag === x).data;
const upm = T('head').readUInt16BE(18), hhea = T('hhea'), nh = hhea.readUInt16BE(34), hmtx = T('hmtx'), cmap = T('cmap'), os2 = T('OS/2');
let sub = 0; for (let i = 0; i < cmap.readUInt16BE(2); i++) { const o = 4 + i * 8, s = cmap.readUInt32BE(o + 4); if (cmap.readUInt16BE(s) === 4) sub = s; }
function glifo(c) {
  const seg = cmap.readUInt16BE(sub + 6) / 2;
  for (let i = 0; i < seg; i++) {
    const fin = cmap.readUInt16BE(sub + 14 + i * 2); if (c > fin) continue;
    const ini = cmap.readUInt16BE(sub + 16 + seg * 2 + i * 2); if (c < ini) return 0;
    const del = cmap.readInt16BE(sub + 16 + seg * 4 + i * 2), ro = sub + 16 + seg * 6 + i * 2, ra = cmap.readUInt16BE(ro);
    if (!ra) return (c + del) & 0xffff;
    const g = cmap.readUInt16BE(ro + ra + (c - ini) * 2); return g ? (g + del) & 0xffff : 0;
  }
  return 0;
}
const cp1252 = { 128: 8364, 130: 8218, 131: 402, 132: 8222, 133: 8230, 134: 8224, 135: 8225, 136: 710, 137: 8240, 138: 352, 139: 8249, 140: 338, 142: 381, 145: 8216, 146: 8217, 147: 8220, 148: 8221, 149: 8226, 150: 8211, 151: 8212, 152: 732, 153: 8482, 154: 353, 155: 8250, 156: 339, 158: 382, 159: 376 };
const e = v => Math.round(v * 1000 / upm), W = [], faltan = [];
for (let c = 32; c < 256; c++) { const u = cp1252[c] || c, g = glifo(u); if (!g && u > 160) faltan.push(String.fromCharCode(u)); W.push(e(hmtx.readUInt16BE(Math.min(g, nh - 1) * 4))); }
/* anchos de Helvetica y Helvetica-Bold (métricas estándar de Adobe, WinAnsi 32-255): el PDF las usa sin incrustar */
const helv = JSON.parse(fs.readFileSync(path.join(__dirname, 'pdf-helvetica.json'), 'utf8'));
const h = T('head'), out = {
  base64: ttf.toString('base64'), largo: ttf.length, w: W, caja: [h.readInt16BE(36), h.readInt16BE(38), h.readInt16BE(40), h.readInt16BE(42)].map(e),
  asc: e(hhea.readInt16BE(4)), desc: e(hhea.readInt16BE(6)), cap: e(os2.readUInt16BE(0) >= 2 ? os2.readInt16BE(88) : 700), helv: helv.normal, helvB: helv.negrita };
fs.writeFileSync(path.join(raiz, 'src', 'coach', 'pdf-fuente.js'),
  '/* GENERADO por tools/pdf-fuente.js — no editar a mano. Chakra Petch Bold (SIL Open Font License 1.1) para incrustar en el PDF de la planificación. */\nwindow.JP_PDF_FUENTE = ' + JSON.stringify(out) + ';\n');
console.log('pdf-fuente.js', ttf.length, 'bytes de fuente; sin glifo:', faltan.join(' ') || 'ninguno');
