/* =========================================================
   v81 · PDF DE LA PLANIFICACIÓN (Builder) — archivo .pdf real, sin librerías ni diálogo de impresión
   Arma el documento en el navegador para poder descargarlo o compartirlo por WhatsApp. A4, texto seleccionable:
     · portada con el alumno, la semana, la fase y el RPE; cada día empieza en hoja nueva
     · cada bloque es una tarjeta que no se corta entre hojas (si no entra, pasa entera a la siguiente; si es más largo que una hoja,
       se parte entre ejercicios y repite su título)
     · ejercicio, series, reps, carga / RIR, descanso y notas en columnas fijas, las mismas filas que la ficha (jpFichaFilas)
   Solo LEE el plan: no guarda nada, no toca claves ni el formato de los planes.
   API: window.JPPDF = { datos(plan, atleta, opts), generar(plan, atleta, opts) → { bytes, paginas, nombre } }
        opts: { semanas: [0-3…], dia: índice o -1 = todos }
========================================================= */
(function(){
  'use strict';
  if(window.JPPDF) return;

  /* ---------- texto: WinAnsi (lo que entienden las fuentes estándar del PDF) ---------- */
  var CP = { 8364: 128, 8230: 133, 8216: 145, 8217: 146, 8220: 147, 8221: 148, 8226: 149, 8211: 150, 8212: 151, 8482: 153 };
  var CAMBIOS = { '→': '>', '➜': '>', '≥': '>=', '≤': '<=', '−': '-', '↔': '-', '✓': '', '✔': '', ' ': ' ', '\t': ' ' };
  function ansi(t){
    var s = '', src = String(t == null ? '' : t).normalize('NFC');
    Array.from(src).forEach(function(ch){
      if(CAMBIOS[ch] != null){ s += CAMBIOS[ch]; return; }
      var c = ch.codePointAt(0);
      if((c >= 32 && c < 127) || (c >= 160 && c < 256)) s += ch; else if(CP[c]) s += String.fromCharCode(CP[c]);
    });
    return s.replace(/ {2,}/g, ' ').trim();
  }
  function F(){ return window.JP_PDF_FUENTE; }
  var ANCHOS = { H: function(){ return F().helv; }, B: function(){ return F().helvB; }, C: function(){ return F().w; } };
  function ancho(s, f, t, sep){ var w = ANCHOS[f](), n = 0; for(var i = 0; i < s.length; i++) n += w[s.charCodeAt(i) - 32] || 0; return n * t / 1000 + (sep || 0) * s.length; }
  function partir(s, f, t, max, sep){
    var out = [], cur = '';
    ansi(s).split(' ').forEach(function(p){
      while(ancho(p, f, t, sep) > max && p.length > 1){      /* palabra más ancha que la columna */
        var k = p.length - 1; while(k > 1 && ancho(p.slice(0, k), f, t, sep) > max) k--;
        if(cur){ out.push(cur); cur = ''; }
        out.push(p.slice(0, k)); p = p.slice(k);
      }
      var x = cur ? cur + ' ' + p : p;
      if(ancho(x, f, t, sep) <= max) cur = x; else { if(cur) out.push(cur); cur = p; }
    });
    if(cur) out.push(cur);
    return out;
  }
  /* tamaño más grande (entre max y min) con el que el texto entra en un renglón */
  function ajustar(s, f, max, min, w, sep){ var t = max; while(t > min && ancho(s, f, t, sep) > w) t -= 0.5; return t; }

  /* ---------- lienzo ---------- */
  var W = 595.28, H = 841.89, M = 34, CWP = W - M * 2, PIE = 40, CW = CWP;      /* CWP: ancho útil de la hoja; CW: el mismo ancho en la escala del día */
  var NOCHE = '0C1630', NARANJA = 'EE5A12', NARANJA_T = 'B9420A', ORO = 'E9C46A', CIAN = '8FE6FA', TINTA = '14203F', GRIS = '55617F', LINEA = 'D9E0EF', SUAVE = 'EEF2FB', BLANCO = 'FFFFFF';
  function num(n){ return (Math.round(n * 100) / 100).toString(); }
  function rgb(h){ return [0, 2, 4].map(function(i){ return num(parseInt(h.substr(i, 2), 16) / 255); }).join(' '); }
  function Lienzo(){ this.pags = []; }
  Lienzo.prototype = {
    nueva: function(){ this.ops = []; this.pags.push(this.ops); },
    texto: function(s, x, y, f, t, color, sep){
      if(!s) return;
      var e = s.replace(/[\\()]/g, '\\$&');
      this.ops.push('BT /' + f + ' ' + num(t) + ' Tf ' + rgb(color) + ' rg ' + num(sep || 0) + ' Tc ' + num(x) + ' ' + num(H - y) + ' Td (' + e + ') Tj ET');
    },
    centrado: function(s, x, w, y, f, t, color){ this.texto(s, x + (w - ancho(s, f, t)) / 2, y, f, t, color); },
    derecha: function(s, x, y, f, t, color, sep){ this.texto(s, x - ancho(s, f, t, sep), y, f, t, color, sep); },
    caja: function(x, y, w, h, relleno, r, borde, g, abajo){      /* r = radio; abajo = false deja rectas las esquinas de abajo */
      var y0 = H - y, y1 = H - y - h, k = r ? r * 0.5523 : 0, b = abajo === false ? 0 : r, kb = b ? k : 0, p;
      if(!r) p = num(x) + ' ' + num(y1) + ' ' + num(w) + ' ' + num(h) + ' re';
      else p = [num(x + r), num(y0), 'm', num(x + w - r), num(y0), 'l', num(x + w - r + k), num(y0), num(x + w), num(y0 - r + k), num(x + w), num(y0 - r), 'c',
        num(x + w), num(y1 + b), 'l'].concat(b ? [num(x + w), num(y1 + b - kb), num(x + w - b + kb), num(y1), num(x + w - b), num(y1), 'c'] : [], [num(x + b), num(y1), 'l'],
        b ? [num(x + b - kb), num(y1), num(x), num(y1 + b - kb), num(x), num(y1 + b), 'c'] : [], [num(x), num(y0 - r), 'l', num(x), num(y0 - r + k), num(x + r - k), num(y0), num(x + r), num(y0), 'c', 'h']).join(' ');
      this.ops.push((relleno ? rgb(relleno) + ' rg ' : '') + (borde ? rgb(borde) + ' RG ' + num(g || 0.8) + ' w ' : '') + p + ' ' + (relleno && borde ? 'B' : relleno ? 'f' : 'S'));
    },
    linea: function(x1, y1, x2, y2, color, g){ this.ops.push(rgb(color) + ' RG ' + num(g || 0.6) + ' w ' + num(x1) + ' ' + num(H - y1) + ' m ' + num(x2) + ' ' + num(H - y2) + ' l S'); },
    escudo: function(x, y, alto){      /* el escudo dorado del encabezado de la app (64 × 74) */
      var e = alto / 74;
      this.ops.push('q ' + [e.toFixed(4), 0, 0, (-e).toFixed(4), num(x), num(H - y)].join(' ') + ' cm ' +
        rgb('E3B515') + ' rg 32 2 m 60 12 l 60 36 l 60 54 47 66 32 72 c 17 66 4 54 4 36 c 4 12 l h f ' +
        rgb('A67F08') + ' RG 1.4 w 32 8 m 54 16 l 54 36 l 54 51 43 61 32 66 c 21 61 10 51 10 36 c 10 16 l h S ' +
        rgb('0A0B10') + ' rg 36 18 m 21 40 l 30 40 l 27 58 l 43 34 l 33 34 l h f Q');
    }
  };

  /* ---------- archivo ---------- */
  function bin(s){ var a = new Uint8Array(s.length); for(var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; }
  function armar(L, titulo){
    var f = F(), objs = [], N = L.pags.length, winAnsi = '/Encoding /WinAnsiEncoding';
    objs[1] = '<< /Type /Catalog /Pages 2 0 R /Lang (es-AR) /ViewerPreferences << /DisplayDocTitle true >> >>';
    objs[2] = '<< /Type /Pages /Count ' + N + ' /Kids [' + L.pags.map(function(_, i){ return (9 + i * 2) + ' 0 R'; }).join(' ') + '] >>';
    objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica ' + winAnsi + ' >>';
    objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold ' + winAnsi + ' >>';
    objs[5] = '<< /Type /Font /Subtype /TrueType /BaseFont /JPCHAK+ChakraPetch-Bold ' + winAnsi + ' /FirstChar 32 /LastChar 255 /Widths [' + f.w.join(' ') + '] /FontDescriptor 6 0 R >>';
    objs[6] = '<< /Type /FontDescriptor /FontName /JPCHAK+ChakraPetch-Bold /Flags 32 /FontBBox [' + f.caja.join(' ') + '] /ItalicAngle 0 /Ascent ' + f.asc + ' /Descent ' + f.desc + ' /CapHeight ' + f.cap + ' /StemV 140 /FontFile2 7 0 R >>';
    objs[7] = '<< /Length ' + f.largo + ' /Length1 ' + f.largo + ' >>\nstream\n' + atob(f.base64) + '\nendstream';
    objs[8] = '<< /Title (' + ansi(titulo).replace(/[\\()]/g, '\\$&') + ') /Author (Coach JP) /Creator (Coach JP Program Builder) >>';
    L.pags.forEach(function(ops, i){
      var s = ops.join('\n');
      objs[9 + i * 2] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /Font << /H 3 0 R /B 4 0 R /C 5 0 R >> >> /Contents ' + (10 + i * 2) + ' 0 R >>';
      objs[10 + i * 2] = '<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream';
    });
    var out = '%PDF-1.5\n%\xE2\xE3\xCF\xD3\n', pos = [];
    for(var i = 1; i < objs.length; i++){ pos[i] = out.length; out += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
    var x = out.length;
    out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n' + pos.slice(1).map(function(p){ return ('000000000' + p).slice(-10) + ' 00000 n \n'; }).join('') +
      'trailer\n<< /Size ' + objs.length + ' /Root 1 0 R /Info 8 0 R >>\nstartxref\n' + x + '\n%%EOF\n';
    return bin(out);
  }

  /* ---------- datos ---------- */
  function limpio(t){ return String(t || '').replace(/^[\s\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}️]+/u, '').trim(); }
  function esCF(b, p){ return !!(p && p.meta && p.meta.mesoDisc === 'crossfit') || !!(b && (b.cfPizarra || b.cfTipo || b.cfFmt)); }
  /* los bloques de un día en una semana (CrossFit guarda cada semana aparte) */
  function bloquesDe(d, wk, p){
    var ps = d && d.bloquesPorSemana;
    if(esCF(null, p) && Array.isArray(ps) && Array.isArray(ps[wk])) return ps[wk];
    return (d && d.bloques) || [];
  }
  function lineasDe(b, wk){ var w = b && b.weekItems; return (wk > 0 && Array.isArray(w) && Array.isArray(w[wk]) && w[wk].length) ? w[wk] : (wk > 0 && Array.isArray(w) && w[wk] === false) ? [] : ((b && b.items) || []); }      /* v118: false = sin programar */
  function bloque(b, wk, p){
    if(b.tipo === 'list' && esCF(b, p)){
      var ls = lineasDe(b, wk).map(limpio).filter(Boolean); if(!ls.length) return null;
      return { titulo: limpio(b.titulo), libre: true, filas: ls, opcional: !!b.optional, notas: [] };
    }
    var fl = b.tipo === 'list' && typeof jpFormatoBloque === 'function' ? jpFormatoBloque(lineasDe(b, wk).map(String), b.titulo) : null;
    if(fl && fl.libre){      /* v83: cada parte con su cabecera, los ejercicios con su cantidad y las notas al pie */
      var ps = jpFormatoPartes(fl), filas = [], unica = ps.length === 1 && !ps[0].cod && !ps[0].tit && ps[0].cab.length <= 44 ? ps[0].cab : '';
      ps.forEach(function(q){
        var cab = [q.cod, q.tit, q.cab].filter(Boolean).join(' · '); if(cab && !unica) filas.push({ cab: cab });
        q.filas.forEach(function(x){ filas.push({ ej: (x.et ? x.et + ' · ' : '') + x.nombre, tag: '', series: x.sets || '', reps: x.sets ? x.cant.replace(/^.*? × /, '') : x.cant, cant: x.sets ? '' : x.cant, rir: '', rest: '', notas: x.det ? [x.det] : [] }); });
        if(!unica) q.notas.forEach(function(n){ filas.push({ nota: n }); });
      });
      return { titulo: limpio(b.titulo).replace(/\s*\(\s*\d+\s*min\s*\)\s*$/i, ''), filas: filas, partes: ps, biset: false, rondas: unica, calor: window.jpFichaEsCalor(b), opcional: !!b.optional, notas: unica ? ps[0].notas : [] };
    }
    var r = window.jpFichaFilas(b, wk); if(!r || !r.filas.length) return null;
    return { titulo: window.jpFichaTitulo(limpio(b.titulo), r.filas), filas: r.rondas ? r.filas.map(function(f){ return f.series === r.rondas ? Object.assign({}, f, { series: '' }) : f; }) : r.filas, biset: !!r.biset, rondas: r.rondas || '', calor: window.jpFichaEsCalor(b), opcional: !!b.optional, notas: (r.notas || []).filter(Boolean) };
  }
  function semanasDe(opts){ var s = (opts && opts.semanas) || [0]; return s.map(function(x){ return Math.max(0, Math.min(3, parseInt(x, 10) || 0)); }); }
  function datos(p, ath, opts){
    opts = opts || {};
    var solo = (opts.dia == null || opts.dia < 0) ? -1 : parseInt(opts.dia, 10);
    var firma = ''; try{ firma = (window.firmaCoach(p && p.meta) || {}).nombre || ''; }catch(e){}
    return { alumno: ath ? ((ath.nombre || '') + ' ' + (ath.apellido || '')).trim() : '', freq: ath && ath.freq, nivel: (ath && ath.nivel) || '', firma: firma,
      semanas: semanasDe(opts).map(function(wk){
        var m = (p && Array.isArray(p.meso) && p.meso[wk]) || {}, dias = [];
        ((p && p.dias) || []).forEach(function(d, di){
          if(solo >= 0 && di !== solo) return;
          var bs = bloquesDe(d, wk, p).map(function(b){ return bloque(b, wk, p); }).filter(Boolean);
          if(bs.length) dias.push({ n: di, corto: d.short || ('DÍA ' + (di + 1)), titulo: limpio(d.title || d.label), bloques: bs, calma: (d.cooldown || []).map(limpio).filter(Boolean).join(' · ') });
        });
        return { n: wk + 1, fase: String(m.phase || '').trim(), rpe: String(m.rpe || '').trim(), dias: dias };
      }) };
  }

  /* ---------- diseño ---------- */
  /* escala del día: si se pasa de la hoja por poco, se achica todo parejo (hasta 16 %) para que el día entre en UNA hoja; el ancho se
     aprovecha entero, así que también hay menos nombres en dos renglones */
  var PAD = 10, X, COL, ESCALAS = [1, 0.96, 0.92, 0.89, 0.865, 0.84];
  function escalar(e){
    X = M / e; CW = CWP / e; COL = {};
    var d = X + CW - PAD; COL.rest = [d - 92, 92]; COL.rir = [COL.rest[0] - 84, 80]; COL.reps = [COL.rir[0] - 96, 90]; COL.ser = [COL.reps[0] - 62, 56];
    COL.ej = [X + PAD, COL.ser[0] - X - PAD - 8];
  }
  escalar(1);
  function grande(s, w){      /* cifra en Chakra Petch; si no entra en un renglón, dos */
    var t = ajustar(s, 'C', 12, 9, w); return ancho(s, 'C', t) <= w ? { t: t, ls: [s] } : { t: 9, ls: partir(s.replace(/([-–/])(?=\d)/g, '$1 '), 'C', 9, w) };
  }
  /* «12 calorías», «250 m a ritmo de carrera», «12-15 por lado» → cifra grande con su unidad y lo demás chico debajo */
  function cifra(v, w){
    var s = ansi(v), m = s.match(/^(\d[\d\s.,/-]*)\s*(segundos?|seg|s|minutos?|min|metros|mts?|m|km|calor[ií]as|cal)?(?![a-záéíóúñ])\.?\s*(.*)$/i); if(!s) return null;
    if(!m) return { chico: partir(s, 'B', 9.5, w) };
    var u = (m[2] || '').toLowerCase(); u = /^s/.test(u) ? 's' : /^min/.test(u) ? 'min' : /^cal/.test(u) ? 'cal' : /^km/.test(u) ? 'km' : u ? 'm' : '';
    var g = grande(m[1].trim() + (u ? ' ' + u : ''), w); g.pie = m[3] ? partir(m[3].replace(/^(?:reps?|repeticiones)\b\s*/i, ''), 'H', 8, w) : [];
    return g;
  }
  function altoCifra(c){ return !c ? 0 : c.chico ? c.chico.length * 11.5 : c.ls.length * (c.t + 1.5) + (c.pie || []).length * 9; }
  var TAG = 26;      /* ancho fijo de la letra (A1, A2…): los nombres arrancan todos en la misma línea */
  function medirFila(f, calor){
    if(f.cab){ var lc = partir(f.cab, 'B', 9.5, CW - PAD * 2 - 8); return { cab: lc, h: lc.length * 12.5 + 9 }; }
    if(f.nota){ var ln = partir(limpio(f.nota), 'H', 8.5, CW - PAD * 2); return { nota: ln, h: ln.length * 11 + 8 }; }
    var suelta = typeof f === 'string' ? f : (!f.series && !f.reps && !f.rir && !f.rest && !f.tag && String(f.ej).length > 40) ? f.ej : '';      /* renglón de texto: a todo el ancho */
    if(suelta){ var l = partir(suelta, 'H', 10, CW - PAD * 2); return { libre: l, h: l.length * 13.5 + 8 }; }
    var tag = ansi(f.tag), tw = tag ? TAG : 0;
    var ej = partir(f.ej, calor ? 'H' : 'B', calor ? 10 : 10.5, (f.series ? COL.ej[1] : COL.reps[0] - COL.ej[0] - 8) - tw);
    var rest = String(f.rest || ''), ronda = /\s+al cerrar la ronda$/.test(rest); rest = rest.replace(/\s+al cerrar la ronda$/, '');
    var notas = (f.notas || []).map(limpio).filter(Boolean), rep = f.reps ? cifra(f.cant || f.reps, COL.reps[1]) : null;
    if(rep && (rep.pie || []).join(' ').length > 24){ notas.unshift(rep.pie.join(' ').replace(/^\((.*)\)$/, '$1')); rep.pie = []; }      /* la indicación larga («con pausa de 1 segundo abajo») va debajo del nombre */
    var r = { tag: tag, tw: tw, ej: ej, ser: f.series ? cifra(f.series, COL.ser[1]) : null, reps: rep,
      rir: f.rir ? partir(f.rir, 'B', 9.5, COL.rir[1]) : [], tempo: f.tempo ? ansi('Tempo ' + f.tempo) : '', rest: rest ? partir(rest, 'B', 9.5, COL.rest[1]) : [], ronda: ronda,
      notas: notas.length ? partir(notas.join(' · '), 'H', 8.5, CW - PAD * 2 - tw - 4) : [] };
    r.linea = Math.max(ej.length * 13, altoCifra(r.ser), altoCifra(r.reps), r.rir.length * 11.5 + (r.tempo ? 9.5 : 0), r.rest.length * 11.5 + (ronda ? 9.5 : 0), tag ? 15 : 0);
    r.h = r.linea + r.notas.length * 11 + (r.notas.length ? 2 : 0) + (calor ? 7 : 10);
    return r;
  }
  var CAB_B = 27;
  function medirBloque(b){
    var filas = b.filas.map(function(f){ return medirFila(f, b.calor); });
    var notas = b.notas.length ? partir(b.notas.map(limpio).join(' · '), 'H', 8.5, CW - PAD * 2) : [];
    return { filas: filas, notas: notas, h: CAB_B + filas.reduce(function(s, f){ return s + f.h; }, 0) + (notas.length ? notas.length * 11 + 9 : 0) + 3 };
  }
  function pintarCols(L, c, x, w, y, color, alto){      /* cifra o texto centrado en su columna y en el alto de la fila */
    if(!c) return;
    if(c.chico){ var yy = y + (alto - c.chico.length * 11.5) / 2 + 9; c.chico.forEach(function(s, i){ L.centrado(s, x, w, yy + i * 11.5, 'B', 9.5, color); }); return; }
    var h = altoCifra(c), y0 = y + (alto - h) / 2 + c.t * 0.84;
    c.ls.forEach(function(s, i){ L.centrado(s, x, w, y0 + i * (c.t + 1.5), 'C', c.t, color); });
    (c.pie || []).forEach(function(s, i){ L.centrado(s, x, w, y0 + c.ls.length * (c.t + 1.5) - 2 + i * 9, 'H', 8, GRIS); });
  }
  function pintarFila(L, r, y, calor){
    if(r.cab){ L.caja(X + PAD - 2, y + 2.5, CW - PAD * 2 + 4, r.h - 5, SUAVE, 4); L.caja(X + PAD - 2, y + 2.5, 2.5, r.h - 5, NARANJA); r.cab.forEach(function(s, i){ L.texto(s, X + PAD + 7, y + 13 + i * 12.5, 'B', 9.5, NARANJA_T); }); return; }
    if(r.nota){ r.nota.forEach(function(s, i){ L.texto(s, X + PAD, y + 11.5 + i * 11, 'H', 8.5, GRIS); }); return; }
    if(r.libre){ r.libre.forEach(function(s, i){ L.texto(s, X + PAD, y + 12 + i * 13.5, 'H', 10, TINTA); }); return; }
    var pad = calor ? 3.5 : 5, y0 = y + pad, x = COL.ej[0];
    if(r.tag){ L.caja(x, y0 + (r.linea - 15) / 2, r.tw - 7, 15, null, 3, NARANJA, 0.9); L.centrado(r.tag, x, r.tw - 7, y0 + (r.linea - 15) / 2 + 10.8, 'C', 9, NARANJA_T); }
    var ye = y0 + (r.linea - r.ej.length * 13) / 2 + 10;
    r.ej.forEach(function(s, i){ L.texto(s, x + r.tw, ye + i * 13, calor ? 'H' : 'B', calor ? 10 : 10.5, TINTA); });
    pintarCols(L, r.ser, COL.ser[0], COL.ser[1], y0, TINTA, r.linea);
    pintarCols(L, r.reps, COL.reps[0], COL.reps[1], y0, NARANJA_T, r.linea);
    var y1 = y0 + (r.linea - r.rir.length * 11.5 - (r.tempo ? 9.5 : 0)) / 2 + 9; r.rir.forEach(function(s, i){ L.centrado(s, COL.rir[0], COL.rir[1], y1 + i * 11.5, 'B', 9.5, TINTA); });
    if(r.tempo) L.centrado(r.tempo, COL.rir[0], COL.rir[1], y1 + r.rir.length * 11.5 - 1, 'H', 8, GRIS);
    var hr = r.rest.length * 11.5 + (r.ronda ? 9.5 : 0), y2 = y0 + (r.linea - hr) / 2 + 9;
    r.rest.forEach(function(s, i){ L.centrado(s, COL.rest[0], COL.rest[1], y2 + i * 11.5, s === 'sin pausa' ? 'H' : 'B', 9.5, s === 'sin pausa' ? NARANJA_T : TINTA); });
    if(r.ronda) L.centrado('al cerrar la ronda', COL.rest[0], COL.rest[1], y2 + r.rest.length * 11.5 - 1, 'H', 8, GRIS);
    r.notas.forEach(function(s, i){ L.texto(s, x + r.tw, y0 + r.linea + 11 + i * 11, 'H', 8.5, GRIS); });
  }
  function pintarBloque(L, b, m, desde, hasta, y, n, sigue){      /* filas [desde, hasta) */
    var filas = m.filas.slice(desde, hasta), ultimo = hasta === m.filas.length, notas = ultimo ? m.notas : [];
    var h = CAB_B + filas.reduce(function(s, f){ return s + f.h; }, 0) + (notas.length ? notas.length * 11 + 9 : 0) + 3;
    L.caja(X, y, CW, h, BLANCO, 7, LINEA, 0.9);
    L.caja(X + 0.45, y + 0.45, CW - 0.9, CAB_B - 3, SUAVE, 6.6, null, 0, false);
    L.caja(X + PAD, y + 4.5, 17, 16, NOCHE, 4); L.centrado(String(n), X + PAD, 17, y + 16, 'C', 9.5, BLANCO);
    var der = sigue ? 'continúa' : b.biset ? (b.filas.length > 2 ? 'van seguidos, sin pausa' : 'los dos seguidos, sin pausa') : (b.rondas || (b.calor && !b.partes && b.filas.every(function(f){ return !f.series && !f.rest; }) ? 'seguido, sin pausa' : ''));
    if(b.opcional) der = der ? 'opcional · ' + der : 'opcional';
    der = ansi(der);
    var wd = der ? ancho(der, 'H', 8.5) + 10 : 0, t = ansi((b.titulo || 'Bloque ' + n).toUpperCase()), w = CW - PAD * 2 - 25 - wd, tam = ajustar(t, 'C', 11, 8, w, 0.2);
    if(ancho(t, 'C', tam, 0.2) > w){ while(t.length > 4 && ancho(t + '…', 'C', tam, 0.2) > w) t = t.slice(0, -1); t = t.trim() + String.fromCharCode(133); }
    L.texto(t, X + PAD + 25, y + 16.2, 'C', tam, TINTA, 0.2);
    if(der) L.derecha(der, X + CW - PAD, y + 15.6, 'H', 8.5, b.biset ? NARANJA_T : GRIS);
    var yy = y + CAB_B;
    if(b.biset) L.linea(X + 2.6, yy + 5, X + 2.6, yy + filas.reduce(function(s, f){ return s + f.h; }, 0) - 5, NARANJA, 2);
    filas.forEach(function(r, i){ if(i && !r.cab && !filas[i - 1].cab) L.linea(X + PAD, yy, X + CW - PAD, yy, LINEA, 0.6); pintarFila(L, r, yy, b.calor); yy += r.h; });
    notas.forEach(function(s, i){ L.texto(s, X + PAD, yy + 11 + i * 11, 'H', 8.5, GRIS); });
    return h;
  }
  function generar(p, ath, opts){
    if(!F()) throw new Error('Falta la fuente del PDF');
    var d = datos(p, ath, opts), L = new Lienzo(), y = 0, fecha = new Date().toLocaleDateString('es-AR'), varias = d.semanas.length > 1;
    var sem = function(s){ return ansi('Semana ' + s.n); };
    var esc = 1, tope = H - PIE;
    function contenido(){ y /= esc; if(esc !== 1) L.ops.push('q ' + esc + ' 0 0 ' + esc + ' 0 ' + num(H * (1 - esc)) + ' cm'); }
    function cabecera(s){
      L.nueva(); L.caja(0, 0, W, 84, NOCHE); L.caja(0, 84, W, 3, NARANJA);
      L.escudo(M, 15, 54);
      var x = M + 60, nombre = ansi((d.alumno || 'Plan de entrenamiento').toUpperCase()), wn = CWP - 62 - 140, t = ajustar(nombre, 'C', 23, 13, wn, 0.3);
      L.texto('COACH JP', x, 25, 'C', 9.5, ORO, 2);
      var ls = partir(nombre, 'C', t, wn, 0.3); ls.slice(0, 2).forEach(function(q, i){ L.texto(q, x, 48 + i * (t + 1), 'C', t, BLANCO, 0.3); });
      L.texto(ansi(['Plan de entrenamiento', d.freq ? d.freq + ' días por semana' : '', d.nivel].filter(Boolean).join(' · ')), x, 50 + (Math.min(ls.length, 2) - 1) * (t + 1) + 16, 'H', 9.5, 'C9D6F5');
      var xr = M + CWP; L.derecha(varias ? 'LAS ' + d.semanas.length + ' SEMANAS' : sem(s).toUpperCase(), xr, 36, 'C', 17, BLANCO, 0.4);
      if(!varias){ if(s.fase) partir(s.fase, 'H', 9.5, 136).slice(0, 2).forEach(function(q, i){ L.derecha(q, xr, 51 + i * 11.5, 'H', 9.5, 'C9D6F5'); }); if(s.rpe) L.derecha(ansi(s.rpe), xr, s.fase && ancho(ansi(s.fase), 'H', 9.5) > 136 ? 75 : 65, 'B', 9.5, CIAN); }
      else L.derecha(fecha, xr, 52, 'H', 9.5, 'C9D6F5');
      y = 104; contenido();
    }
    function hoja(s){
      L.nueva(); L.caja(0, 0, W, 28, NOCHE); L.caja(0, 28, W, 2, NARANJA);
      L.texto('COACH JP', M, 18.5, 'C', 9, ORO, 1.6); L.derecha(ansi(d.alumno + ' · ' + sem(s)), M + CWP, 18.5, 'B', 9, BLANCO);
      y = 48; contenido();
    }
    function renglonesDia(dia){ return dia.titulo ? partir(dia.titulo.toUpperCase(), 'C', 16, CW - 14) : []; }
    function calmaDe(dia){ return dia.calma ? partir(dia.calma, 'H', 9.5, CW - 14) : []; }
    /* la escala más grande con la que el día entra en una hoja; si ni así entra, tamaño normal y las hojas que haga falta */
    function escalaDe(dia, y0){
      for(var i = 0; i < ESCALAS.length; i++){
        escalar(ESCALAS[i]); var lc = calmaDe(dia);
        var h = 32 + renglonesDia(dia).length * 18 + dia.bloques.reduce(function(a, b){ return a + medirBloque(b).h + 7.5; }, -7.5) + (lc.length ? 25 + lc.length * 12.5 : 0);
        if(y0 + h * ESCALAS[i] <= H - PIE) return ESCALAS[i];
      }
      return 1;
    }
    function tituloDia(s, dia, sigue){
      var sup = ansi(((varias ? 'Semana ' + s.n + (s.fase ? ' · ' + s.fase : '') + ' · ' : '') + dia.corto + (sigue ? ' · continúa' : '')).toUpperCase());
      var ls = sigue ? [] : renglonesDia(dia), h = 11 + ls.length * 18;
      L.caja(X, y, 3.5, h + 1, NARANJA);
      L.texto(sup, X + 12, y + 8.5, 'C', ls.length ? 9.5 : 12, NARANJA_T, 1); ls.forEach(function(q, i){ L.texto(q, X + 12, y + 25 + i * 18, 'C', 16, TINTA, 0.2); });
      y += h + 15;
      if(dia.bloques.every(function(b){ return b.libre || b.partes; })){ y -= 3; return; }      /* CrossFit: renglones de texto, sin columnas */
      [['EJERCICIO', COL.ej, 0], ['SERIES', COL.ser, 1], ['REPS', COL.reps, 1], ['CARGA / RIR', COL.rir, 1], ['DESCANSO', COL.rest, 1]].forEach(function(c){ if(c[2]) L.centrado(c[0], c[1][0], c[1][1], y, 'B', 7, GRIS); else L.texto(c[0], c[1][0], y, 'B', 7, GRIS); });
      y += 6;
    }
    var primera = true, hay = false;
    d.semanas.forEach(function(s){
      s.dias.forEach(function(dia){
        esc = escalaDe(dia, primera ? 104 : 48); escalar(esc); tope = (H - PIE) / esc;
        if(primera){ cabecera(s); primera = false; } else hoja(s);
        hay = true; tituloDia(s, dia);
        var fresca = true;
        function otra(){ hoja(s); tituloDia(s, dia, true); fresca = true; }
        dia.bloques.forEach(function(b, bi){
          var m = medirBloque(b), n = bi + 1;
          if(y + m.h <= tope){ y += pintarBloque(L, b, m, 0, m.filas.length, y, n) + 7.5; fresca = false; return; }
          if(m.h <= tope - 90){ if(!fresca) otra(); if(y + m.h <= tope){ y += pintarBloque(L, b, m, 0, m.filas.length, y, n) + 7.5; fresca = false; return; } }
          /* más largo que una hoja: se parte entre ejercicios */
          var i = 0;
          while(i < m.filas.length){
            var j = i, h = CAB_B + 3 + (m.notas.length ? m.notas.length * 11 + 9 : 0);
            while(j < m.filas.length && y + h + m.filas[j].h <= tope){ h += m.filas[j].h; j++; }
            if(j === i){ if(!fresca){ otra(); continue; } j = i + 1; }
            y += pintarBloque(L, b, m, i, j, y, n, i > 0) + 7.5; fresca = false; i = j;
            if(i < m.filas.length) otra();
          }
        });
        if(dia.calma){
          var lc = calmaDe(dia), hc = 16 + lc.length * 12.5; if(y + hc > tope) otra();
          L.texto('VUELTA A LA CALMA', X + 2, y + 11, 'C', 9, TINTA, 0.8); lc.forEach(function(q, i){ L.texto(q, X + 2, y + 24 + i * 12.5, 'H', 9.5, GRIS); }); y += hc + 6;
        }
      });
    });
    if(!hay){ esc = 1; escalar(1); cabecera(d.semanas[0]); L.texto(ansi('Este plan todavía no tiene bloques con contenido.'), M, y + 10, 'H', 11, TINTA); }
    L.pags.forEach(function(ops, i){
      L.ops = ops; if(ops.some(function(o){ return /^q [\d.]+ 0 0 /.test(o) && / cm$/.test(o); })) ops.push('Q');
      var yp = H - 18;
      L.linea(M, H - 31, M + CWP, H - 31, LINEA, 0.7);
      L.texto(ansi(d.firma || 'Coach JP'), M, yp, 'B', 8.5, GRIS);
      L.centrado(ansi('Los videos de cada ejercicio van en el mensaje de WhatsApp.'), M, CWP, yp, 'H', 8, GRIS);
      L.derecha(ansi('Página ' + (i + 1) + ' de ' + L.pags.length), M + CWP, yp, 'H', 8.5, GRIS);
    });
    var cual = varias ? 'Mesociclo' : 'Semana ' + d.semanas[0].n, arch = ['Plan', d.alumno, cual].filter(Boolean).join(' - ').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ');
    return { bytes: armar(L, 'Plan de entrenamiento - ' + d.alumno + ' - ' + cual), paginas: L.pags.length, nombre: arch + '.pdf' };
  }
  window.JPPDF = { datos: datos, generar: generar, bloquesDe: bloquesDe, lineasDe: lineasDe, esCF: esCF };
})();
