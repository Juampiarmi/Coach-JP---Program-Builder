/* =========================================================
   v66 · FORMATO SIMPLE PARA EL ALUMNO (Builder) — PDF grande y texto para WhatsApp
   Para alumnos que prefieren algo directo en el gimnasio (perfil +40, o quien se pierde con menús y desplegables):
     · PDF: letra grande y alto contraste, ordenado por día y bloque, con casilleros para tildar cada serie a mano
     · WhatsApp: texto claro por día, bloque y ejercicio (series, repeticiones, carga, descanso y esfuerzo), sin emojis, listo para copiar
   Solo LEE el plan (las mismas líneas que ve la app del alumno para la semana elegida): no guarda nada, no toca claves ni el formato de los planes.
   API: window.JPFS = { texto(plan, atleta, opts), html(plan, atleta, opts), bloque(lineas), abrir() }   opts: { semana: 0-3, dia: índice o -1 = todos }
========================================================= */
(function(){
  'use strict';
  if(window.JPFS) return;
  var D = document;
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function aviso(t, k){ try{ if(typeof window.toast === 'function') window.toast(t, k); }catch(e){} }

  /* ---------- lectura de las líneas de un bloque (mismo texto que escribe el coach en la Pizarra) ---------- */
  var RX_DOSIS = /(\d+)\s*(?:x|×)\s*(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)*)/i;
  var RX_LADO = /\b(?:por lado|c\/lado|cada lado|por pierna|por brazo|cada pierna|cada brazo)\b/i;
  function seg(n){ n = parseInt(n, 10) || 0; if(!n) return ''; if(n < 60) return n + ' s'; var m = Math.floor(n / 60), r = n % 60; return m + ' min' + (r ? ' ' + r + ' s' : ''); }
  function limpiarNombre(t){
    var s = String(t || '').replace(/^\s*[-–—•*]\s*/, '').replace(/\s*[:–—-]\s*$/, '').trim();
    var m = s.match(/^(.*?)\s*\(([^()]*)\)\s*$/);      /* el nombre en inglés entre paréntesis sobra en el papel */
    if(m && /[A-Za-z]/.test(m[2]) && !/\d/.test(m[2]) && m[1].trim()) s = m[1].trim();
    return s;
  }
  /* v81 · lo que escribe el auto-formato también es dosis: «4 Series: 8 reps», «3 Series: al fallo», «3 Series: 30 seg», «5 Series: 20-18-16-14-12 reps»,
     «20-18-16-14-12 reps» sola y los tramos «1x3 (Aclimatación) + 1x6 (Top Set) + 2x8 (Back-off)» (antes se leían como si fueran otro ejercicio) */
  var RX_SERIES = /^(\d+)\s*(?:series?|sets?)\b\s*:?\s*(.*)$/i;
  var RX_ESCALERA = /^(\d+(?:\s*[-–]\s*\d+){2,})\s*(?:reps?|repeticiones)?\b/i;
  var RX_UNIDAD = /^\s*(seg(?:undos?|s)?|s|min(?:utos?)?|m|mts?|metros|km|cal(?:or[ií]as)?)\b\.?/i;
  var RX_ES_DOSIS = /^\s*(?:\d+\s*(?:x|×)\s*\d|\d+\s*(?:series?|sets?)\b|(?:tempo|RIR)\b|\d+(?:\s*[-–]\s*\d+){2,}\s*(?:(?:reps?|repeticiones)\b|\||$))/i;
  function unidad(u){
    u = String(u || '').toLowerCase();
    if(/^s/.test(u)) return 's'; if(/^min/.test(u)) return 'min'; if(/^km/.test(u)) return 'km'; if(/^cal/.test(u)) return 'cal'; return u ? 'm' : '';
  }
  /* «90s», «90», «2 min», «2 min 30 s», «1:30», «90-120 s» → segundos (en un rango, el primero) */
  function segundosDe(t){
    var m = String(t || '').match(/^\s*(\d+)\s*[:'](\d{2})\b/); if(m) return (+m[1]) * 60 + (+m[2]);
    m = String(t || '').match(/^\s*(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*(min(?:utos?)?|m\b|')?\s*(?:(\d+)\s*s)?/i);
    if(!m) return 0;
    var n = parseFloat(m[1].replace(',', '.'));
    return Math.round(m[2] ? n * 60 + (parseInt(m[3], 10) || 0) : n);
  }
  function repsTxt(r, lado, un){
    if(/fallo/i.test(r)) return 'al fallo' + (lado ? ' por lado' : '');
    if(un) return String(r).replace(/\s*[-–]\s*/g, ' a ') + ' ' + un + (lado ? ' por lado' : '');
    var ps = String(r).split(/\s*[-–]\s*/).filter(Boolean), u = lado ? ' por lado' : '';
    if(ps.length >= 3) return ps.slice(0, -1).join(', ') + ' y ' + ps[ps.length - 1] + ' repeticiones' + u;
    if(ps.length === 2) return ps[0] + ' a ' + ps[1] + ' repeticiones' + u;
    return ps[0] + ' repeticiones' + u;
  }
  function rirTxt(lo, hi){
    if(lo > hi){ var x = lo; lo = hi; hi = x; }
    if(lo % 1 || hi % 1) return 'Dejá ' + (lo === hi ? lo : lo + ' a ' + hi).toString().replace(/\./g, ',') + ' repeticiones en reserva';
    if(hi === 0) return 'Hasta el fallo técnico';
    return 'Dejá ' + (lo === hi ? lo : lo + ' a ' + hi) + (hi === 1 ? ' repetición' : ' repeticiones') + ' en reserva';
  }
  /* «4x8-10 | Tempo 3010 | RIR 2 | 80 kg | Rest 90s» → { series, reps, ladder, lado, tempo, rir, carga, rest, extra } */
  function dosis(t){
    var out = { series: 0, reps: '', lado: RX_LADO.test(t), tempo: '', rir: '', rirCorto: '', carga: '', rest: 0, unidad: '', extra: [] };
    String(t || '').split('|').forEach(function(p0){
      var p = p0.trim(); if(!p) return;
      var m;
      if(!out.series && /\d\s*(?:x|×)\s*\d.*\+\s*\d+\s*(?:x|×)\s*\d/i.test(p)){      /* tramos */
        var tr = p.split('+').map(function(q){ return q.match(/^\s*(\d+)\s*(?:x|×)\s*(\d+(?:\s*[-–]\s*\d+)?)\s*(?:\(([^()]*)\)|([^\d]*))\s*$/i); });
        if(tr.every(Boolean)){
          var rs = [], et = [], conEt = false;
          tr.forEach(function(q){ var n = parseInt(q[1], 10), e = String(q[3] || q[4] || '').replace(/\breps?\b/i, '').trim(); out.series += n; for(var i = 0; i < n; i++) rs.push(q[2].replace(/\s+/g, '')); if(e) conEt = true; et.push((e ? e + ' ' : '') + n + ' × ' + q[2].replace(/\s+/g, '')); });
          out.reps = rs.some(function(x){ return /[-–]/.test(x); }) ? rs.filter(function(x, i){ return rs.indexOf(x) === i; }).join(' / ') : rs.join('-');
          if(conEt) out.extra.push(et.join(' + '));
          return;
        }
      }
      if(!out.series && (m = p.match(RX_SERIES))){
        out.series = parseInt(m[1], 10);
        var q = m[2].trim().replace(/^de\s+(?=\d)/i, ''), mu;
        if(/^(?:al\s+|hasta\s+el\s+)?fallo\b/i.test(q)){ out.reps = 'al fallo'; q = q.replace(/^(?:al\s+|hasta\s+el\s+)?fallo\b/i, ''); }
        else if((m = q.match(/^(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)*)/))){
          out.reps = m[1].replace(/\s+/g, ''); q = q.slice(m[0].length);
          if((mu = q.match(RX_UNIDAD))){ out.unidad = unidad(mu[1]); q = q.slice(mu[0].length); }
        }
        q = q.replace(/^\s*(?:reps?|repeticiones)\b\.?/i, '').replace(RX_LADO, '').trim(); if(q) out.extra.push(q);
        return;
      }
      if(!out.series && (m = p.match(RX_ESCALERA))){
        out.reps = m[1].replace(/\s+/g, ''); out.series = out.reps.split(/[-–]/).length;
        var re = p.slice(m[0].length).replace(RX_LADO, '').trim(); if(re) out.extra.push(re);
        return;
      }
      if(!out.series && (m = p.match(RX_DOSIS))){ out.series = parseInt(m[1], 10); out.reps = m[2].replace(/\s+/g, ''); var resto = p.slice(p.indexOf(m[0]) + m[0].length), mu2 = resto.match(RX_UNIDAD); if(mu2){ out.unidad = unidad(mu2[1]); resto = resto.slice(mu2[0].length); }
        resto = (p.slice(0, p.indexOf(m[0])) + resto.replace(/^\s*(?:reps?|repeticiones)\b\.?/i, '')).replace(RX_LADO, '').trim(); if(resto) out.extra.push(resto); return; }
      if((m = p.match(/^tempo\s*([0-9xX]{3,4})/i))){ out.tempo = m[1].toUpperCase(); return; }
      if((m = p.match(/^RIR\s*(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?/i))){ var r1 = parseFloat(m[1].replace(',', '.')), r2 = m[2] != null ? parseFloat(m[2].replace(',', '.')) : r1; out.rir = rirTxt(r1, r2); out.rirCorto = 'RIR ' + m[1] + (m[2] != null ? '-' + m[2] : ''); return; }
      if(RX_PAUSA_REP.test(p)){ out.extra.push(p); return; }      /* v88: «pausa 2 s arriba» es parte de la repetición, no un descanso de 2 segundos */
      if((m = p.match(/^(?:rest|descanso|pausa)\s*:?\s*(\d.*)$/i))){ out.rest = segundosDe(m[1]); return; }
      if((m = p.match(/^@?\s*(\d+(?:[.,]\d+)?)\s*(kg|lbs?|%)/i))){ out.carga = m[1].replace('.', ',') + ' ' + m[2].toLowerCase().replace('lb', 'lbs').replace('lbss', 'lbs'); return; }
      if(!RX_LADO.test(p) || p.replace(RX_LADO, '').trim()) out.extra.push(p.replace(RX_LADO, '').trim());
    });
    out.extra = out.extra.filter(Boolean);
    return out;
  }
  var RX_DOS = /^\s*\d+\s*(?:(?:x|×)\s*\d|(?:series?|sets?)\b\s*:?\s*(?:\d|al fallo))/i;
  var RX_PAUSA_REP = /^pausa\s+(?:de\s+)?[1-9](?:\s*[-–]\s*[1-9])?\s*(?:s|segs?|seg\w*|")(?![A-Za-záéíóúñ0-9])(?!\s*entre)/i;
  /* v88 · dos renglones de dosis para el mismo ejercicio («3x5 | RPE 8» y debajo «2x8 | RPE 7»): se cuentan las cinco series y se detalla cada parte (antes el segundo se perdía) */
  function sumarDosis(a, t, b){
    var parte = function(d, x){ var e = d.rirCorto || (/\bRPE\s*\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?/i.exec(x) || [''])[0]; return d.series + ' × ' + d.reps + (d.unidad ? ' ' + d.unidad : '') + (d.carga ? ' · ' + d.carga : '') + (e ? ' · ' + e : ''); };
    var ps = a.partes || [parte(a, a.linea || '')], n = a.series + b.series, uno = function(d){ if(/-.*-/.test(d.reps) || /\//.test(d.reps)) return d.reps; var r = []; for(var i = 0; i < d.series; i++) r.push(d.reps); return r.join('-'); };
    var simple = /^\d+(?:-\d+)*$/.test(a.lista || uno(a)) && !/^\d+-\d+$/.test(a.reps) && /^\d+$/.test(b.reps) && a.unidad === b.unidad;
    if(simple){ a.lista = (a.lista || uno(a)) + '-' + uno(b); a.reps = a.lista; } else if(a.reps.split(' / ').indexOf(b.reps) < 0){ a.reps += ' / ' + b.reps; a.lista = 'x'; }
    a.partes = ps.concat(parte(b, t)); a.series = n;
    if(b.carga !== a.carga) a.carga = '';
    if(b.rirCorto !== a.rirCorto){ a.rir = ''; a.rirCorto = ''; }      /* esfuerzo distinto en cada parte: va en el detalle */
    a.extra = [a.partes.join(' + ')].concat(a.extra.filter(function(x){ return x !== a.detalle && !/^RPE/i.test(x); })); a.detalle = a.extra[0];
    if(b.tempo && !a.tempo) a.tempo = b.tempo; if(b.rest) a.rest = Math.max(a.rest, b.rest); if(b.lado) a.lado = true;
    b.extra.forEach(function(x){ if(!/^RPE/i.test(x) && a.extra.indexOf(x) < 0) a.extra.push(x); });
  }
  /* v83 · bloque en formato libre (EMOM, For Time, rondas, escalera, acumulado…): se cuenta por partes, sin forzarlo a «series × reps» */
  function libre(partes){
    var b = { ejercicios: [], rondas: '', rest: 0, notas: [], partes: partes };
    partes.forEach(function(p){ p.filas.forEach(function(f){ if(!f.desc) b.ejercicios.push({ tag: /^[A-Z]\d/.test(f.et) ? f.et : '', nombre: f.nombre, dosis: dosis(''), cantidad: f.cant, notas: f.det ? [f.det] : [] }); }); });
    return b;
  }
  /* un bloque → { ejercicios: [{ tag, nombre, dosis, cantidad, notas }], rondas, rest, notas } */
  function bloque(lineas, titulo){
    var fl = typeof jpFormatoBloque === 'function' ? jpFormatoBloque((lineas || []).map(String), titulo || '') : null;
    if(fl && fl.libre) return libre(jpFormatoPartes(fl));
    var b = { ejercicios: [], rondas: '', rest: 0, notas: [] }, cur = null;
    (lineas || []).forEach(function(l0){
      var t = String(l0 == null ? '' : l0).trim(), m; if(!t) return;
      if((m = t.match(/^(?:rest|descanso)\b\s*:?\s*(\d.*)$/i))){ var sg = segundosDe(m[1]); if(cur && cur.dosis.partes) cur.dosis.rest = Math.max(cur.dosis.rest, sg); else if(cur && !cur.dosis.rest) cur.dosis.rest = sg; else b.rest = sg; return; }
      if((m = t.match(/^(\d+)\s*rondas?\b\s*:?\s*(.*)$/i))){ b.rondas = m[1] + ' rondas' + (m[2] ? ' · ' + m[2] : ''); return; }
      if(/^(?:nota|tip|clave|cuidado|importante)\b\s*:?/i.test(t)){ (cur ? cur.notas : b.notas).push(t.replace(/^(?:nota|tip|clave|cuidado|importante)\b\s*:?\s*/i, '')); return; }
      if(RX_ES_DOSIS.test(t)){
        if(cur && !cur.dosis.series && !cur.cantidad){ cur.dosis = dosis(t); cur.dosis.linea = t; }
        else if(cur && cur.dosis.series && cur.dosis.reps && RX_DOS.test(t) && dosis(t).reps) sumarDosis(cur.dosis, t, dosis(t));
        else if(cur){ if(RX_SERIES.test(t)) cur.notas.push(t); var d2 = dosis(t); if(d2.tempo && !cur.dosis.tempo) cur.dosis.tempo = d2.tempo; if(d2.rir && !cur.dosis.rir){ cur.dosis.rir = d2.rir; cur.dosis.rirCorto = d2.rirCorto; } }
        else b.notas.push(t);
        return;
      }
      /* renglón de ejercicio: «A1. Nombre», «Nombre: 3x10 | RIR 1», «- Nombre x 15 por lado» */
      var tag = '', nombre = t, dz = null, cantidad = '';
      if((m = nombre.match(/^([A-Za-z]\d{1,2})\s*[.)\-:]\s*(.+)$/))){ tag = m[1].toUpperCase(); nombre = m[2]; }
      var md = nombre.match(/^(.*?)(?::\s*|\s+)(\d+\s*(?:x|×)\s*\d.*)$/i) || nombre.match(/^(.*?)(?::\s*|\s+)(\d+\s*(?:series|sets)\b\s*:?\s*(?:\d|al fallo).*)$/i);
      if(md && md[1].trim()){ nombre = md[1]; dz = dosis(md[2]); }
      else if((m = nombre.match(/^(.*?)\s+(?:x|×)\s*(\d+.*)$/i)) && m[1].trim()){ nombre = m[1]; cantidad = m[2].trim(); }
      cur = { tag: tag, nombre: limpiarNombre(nombre), dosis: dz || dosis(''), cantidad: cantidad, notas: [] };
      b.ejercicios.push(cur);
    });
    return b;
  }

  /* ---------- datos del plan para una semana ---------- */
  function lineasSemana(bl, wk){
    var wi = bl && bl.weekItems;
    if(wk > 0 && wi && Array.isArray(wi[wk]) && wi[wk].length) return wi[wk];
    if(wk > 0 && wi && wi[wk] === false) return [];      /* v118: semana sin programar */
    return Array.isArray(bl && bl.items) ? bl.items : [];
  }
  function tituloBloque(bl, n){
    var t = String(bl.titulo || bl.title || '').trim();
    if(!t){ var mod = { fuerza: 'Fuerza', hipertrofia: 'Hipertrofia', calentamiento: 'Entrada en calor', core: 'Core', accesorio: 'Accesorios', metcon: 'Cardio' }; t = mod[bl.modalidad] || ('Bloque ' + n); }
    return t.replace(/\s*\(\s*\d+\s*min\s*\)\s*$/i, '');
  }
  function esBiset(bl, b){ return b.ejercicios.filter(function(e){ return /^[A-Z]\d/.test(e.tag); }).length >= 2 || /\b(?:bi-?set|tri-?set|bi-?serie|tri-?serie|super-?set)\b/i.test(bl.titulo || bl.title || ''); }
  function datos(p, ath, opts){
    opts = opts || {};
    var wk = Math.max(0, Math.min(3, parseInt(opts.semana, 10) || 0)), soloDia = (opts.dia == null || opts.dia < 0) ? -1 : parseInt(opts.dia, 10);
    var w = (p && Array.isArray(p.meso) && p.meso[wk]) || {};
    var dias = [];
    ((p && p.dias) || []).forEach(function(d, di){
      if(soloDia >= 0 && di !== soloDia) return;
      var bloques = [];
      (d.bloques || []).forEach(function(bl){
        var ls = lineasSemana(bl, wk); if(!ls.length) return;
        var b = bloque(ls, bl.titulo || bl.title); if(!b.ejercicios.length && !b.notas.length) return;
        b.titulo = tituloBloque(bl, bloques.length + 1); b.biset = !b.partes && esBiset(bl, b); b.opcional = !!bl.optional; b.calentamiento = bl.modalidad === 'calentamiento';
        if(b.biset && !b.rest){ var ult = b.ejercicios[b.ejercicios.length - 1]; if(ult && ult.dosis.rest){ b.rest = ult.dosis.rest; ult.dosis.rest = 0; } }      /* en el biset el descanso es al cerrar la ronda */
        bloques.push(b);
      });
      if(bloques.length) dias.push({ n: di + 1, corto: d.short || ('DÍA ' + (di + 1)), titulo: d.title || d.label || '', bloques: bloques });
    });
    var nombre = ath ? ((ath.nombre || '') + ' ' + (ath.apellido || '')).trim() : '';
    var firma = ''; try{ firma = (typeof window.firmaCoach === 'function') ? (window.firmaCoach(p && p.meta) || {}).nombre || '' : ''; }catch(e){}
    return { alumno: nombre, semana: wk + 1, fase: String(w.phase || '').trim(), rpe: String(w.rpe || '').trim(), descarga: !!w.deload, dias: dias, firma: firma };
  }
  function lineaDosis(e){
    var d = e.dosis, ps = [];
    if(d.series) ps.push(d.series + (d.series === 1 ? ' serie' : ' series') + (d.reps ? (/fallo/i.test(d.reps) ? ' ' : (String(d.reps).split(/\s*[-–]\s*/).length >= 3 ? ': ' : ' de ')) + repsTxt(d.reps, d.lado, d.unidad) : ''));
    else if(e.cantidad) ps.push(e.cantidad);
    if(d.carga) ps.push('carga ' + d.carga);
    return ps.join(' · ');
  }
  function lineaDetalle(e){
    var d = e.dosis, ps = [];
    if(d.rest) ps.push('Descanso ' + seg(d.rest));
    if(d.tempo) ps.push('Tempo ' + d.tempo + (/^\d/.test(d.tempo) ? ' (bajá en ' + d.tempo.charAt(0) + ' s)' : ''));
    if(d.rir) ps.push(d.rir);
    return ps.concat(d.extra).join(' · ');
  }

  /* ---------- texto para WhatsApp (negritas y cursivas de WhatsApp, sin emojis) ---------- */
  function texto(p, ath, opts){
    var x = datos(p, ath, opts), L = [];
    L.push('*PLAN DE ENTRENAMIENTO · COACH JP*');
    L.push((x.alumno ? x.alumno + ' · ' : '') + 'Semana ' + x.semana + (x.fase ? ' · ' + x.fase : ''));
    if(x.rpe) L.push('Esfuerzo de la semana: ' + x.rpe + (x.descarga ? ' (semana de descarga)' : ''));
    x.dias.forEach(function(d){
      L.push(''); L.push('*' + d.corto.toUpperCase() + (d.titulo ? ' · ' + d.titulo.toUpperCase() : '') + '*');
      d.bloques.forEach(function(b, bi){
        L.push(''); L.push('*' + (bi + 1) + '. ' + b.titulo + '*' + (b.opcional ? ' _(opcional)_' : ''));
        if(b.partes){
          b.partes.forEach(function(q){
            var cab = [q.cod, q.tit, q.cab].filter(Boolean).join(' · '); if(cab) L.push('*' + cab + '*');
            q.filas.forEach(function(f){ L.push((f.et ? f.et + ': ' : '• ') + (f.cant ? f.cant + ' · ' : '') + f.nombre); if(f.det) L.push('   ' + f.det); });
            q.notas.forEach(function(n){ L.push('_' + n.replace(/_/g, ' ') + '_'); });
          });
          return;
        }
        if(b.biset) L.push('_Los ejercicios con letra (A1, A2…) van seguidos, sin descanso entre ellos._');
        if(b.rondas) L.push(b.rondas);
        b.ejercicios.forEach(function(e){
          var dz = lineaDosis(e), det = lineaDetalle(e);
          if(b.calentamiento && !e.dosis.series){ L.push('- ' + e.nombre + (e.cantidad ? ': ' + e.cantidad : '')); return; }
          L.push((e.tag ? e.tag + '. ' : '• ') + e.nombre);
          if(dz) L.push('   ' + dz);
          if(det) L.push('   ' + det);
          e.notas.forEach(function(n){ L.push('   _' + n + '_'); });
        });
        if(b.rest) L.push((b.biset ? 'Descanso al terminar la ronda: ' : 'Descanso: ') + seg(b.rest));
        b.notas.forEach(function(n){ L.push('_' + n + '_'); });
      });
    });
    L.push(''); L.push('Cualquier duda, escribime.' + (x.firma ? ' — ' + x.firma : ''));
    return L.join('\n');
  }

  /* ---------- PDF (HTML imprimible: letra grande, alto contraste, casilleros por serie) ---------- */
  function html(p, ath, opts){
    var x = datos(p, ath, opts), fecha = new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' });
    var cajas = function(n){ n = Math.min(Math.max(parseInt(n, 10) || 0, 0), 10); var s = ''; for(var i = 0; i < n; i++) s += '<i></i>'; return n ? '<div class="cj"><span>Series</span>' + s + '</div>' : ''; };
    var dias = x.dias.map(function(d, di){
      return '<section class="d' + (di ? ' nv' : '') + '"><h2>' + esc(d.corto) + (d.titulo ? ' · ' + esc(d.titulo) : '') + '</h2>' +
        d.bloques.map(function(b, bi){
          return '<div class="b"><h3><em>' + (bi + 1) + '</em>' + esc(b.titulo) + (b.opcional ? ' <small>(opcional)</small>' : '') + '</h3>' +
            (b.biset ? '<p class="bi">Los ejercicios con letra (A1, A2…) van seguidos, sin descanso entre ellos.</p>' : '') +
            (b.rondas ? '<p class="bi">' + esc(b.rondas) + '</p>' : '') +
            (b.partes ? b.partes.map(function(q){
              var cab = [q.cod, q.tit, q.cab].filter(Boolean).join(' · ');
              return (cab ? '<p class="bi">' + esc(cab) + '</p>' : '') + q.filas.map(function(f){ return '<div class="e"><div class="ec"><b>' + esc((f.et ? f.et + ': ' : '') + f.nombre) + '</b>' + (f.cant ? '<p class="dz">' + esc(f.cant) + '</p>' : '') + (f.det ? '<p class="dt">' + esc(f.det) + '</p>' : '') + '</div></div>'; }).join('') + q.notas.map(function(n){ return '<p class="nt">' + esc(n) + '</p>'; }).join('');
            }) : b.ejercicios.map(function(e){
              var dz = lineaDosis(e), det = lineaDetalle(e);
              if(b.calentamiento && !e.dosis.series) return '<div class="w"><b>' + esc(e.nombre) + '</b>' + (e.cantidad ? '<span>' + esc(e.cantidad) + '</span>' : '') + '</div>';
              return '<div class="e">' + (e.tag ? '<span class="tg">' + esc(e.tag) + '</span>' : '') + '<div class="ec"><b>' + esc(e.nombre) + '</b>' +
                (dz ? '<p class="dz">' + esc(dz) + '</p>' : '') + (det ? '<p class="dt">' + esc(det) + '</p>' : '') +
                cajas(e.dosis.series) + '</div></div>';      /* v67: en el PDF solo lo necesario para entrenar (las notas quedan en la app y en el texto de WhatsApp) */
            })).join('') +
            (b.rest ? '<p class="rs">' + (b.biset ? 'Descanso al terminar la ronda: ' : 'Descanso: ') + esc(seg(b.rest)) + '</p>' : '') + '</div>';
        }).join('') + '</section>';
    }).join('');
    return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Plan — ' + esc(x.alumno || 'Alumno') + ' — Semana ' + x.semana + '</title><style>' +
      '@page{size:A4;margin:14mm}' +
      'body{margin:0;padding:18px;font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff;font-size:16px;line-height:1.45}' +
      'header{display:flex;align-items:flex-end;gap:14px;border-bottom:4px solid #000;padding-bottom:10px;margin-bottom:14px}' +
      'header h1{margin:0;font-size:28px;line-height:1.1;text-transform:uppercase;letter-spacing:.02em}' +
      'header .m{margin-left:auto;text-align:right;font-size:13px;color:#222}' +
      '.sm{margin:0 0 16px;font-size:17px}.sm b{background:#000;color:#fff;padding:2px 8px;border-radius:4px}' +
      'section.d h2{margin:0 0 12px;padding:8px 12px;background:#000;color:#fff;font-size:22px;text-transform:uppercase;letter-spacing:.03em}' +
      'section.nv{break-before:page;page-break-before:always}' +
      '.b{margin:0 0 16px;border:2px solid #000;border-radius:8px;padding:10px 12px;break-inside:avoid;page-break-inside:avoid}' +
      '.b h3{display:flex;align-items:center;gap:10px;margin:0 0 8px;font-size:20px;text-transform:uppercase;border-bottom:2px solid #EE5A12;padding-bottom:6px}' +
      '.b h3 em{font-style:normal;display:inline-grid;place-items:center;min-width:30px;height:30px;border-radius:50%;background:#EE5A12;color:#fff;font-size:16px}' +
      '.b h3 small{font-size:14px;text-transform:none;color:#333}' +
      '.bi{margin:0 0 8px;font-size:15px;font-weight:bold}' +
      '.e{display:flex;gap:10px;padding:8px 0;border-top:1px solid #999}.e:first-of-type{border-top:0}' +
      '.tg{flex:0 0 auto;display:inline-grid;place-items:center;min-width:38px;height:30px;border:2px solid #000;border-radius:6px;font-weight:bold;font-size:16px}' +
      '.ec{flex:1 1 auto}.ec b{display:block;font-size:19px;line-height:1.25}' +
      '.dz{margin:4px 0 0;font-size:18px;font-weight:bold}.dt{margin:3px 0 0;font-size:15px;color:#111}.nt{margin:3px 0 0;font-size:14px;font-style:italic;color:#222}' +
      '.cj{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13px;text-transform:uppercase;letter-spacing:.04em}.cj i{display:inline-block;width:24px;height:24px;border:2px solid #000;border-radius:4px}' +
      '.w{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid #bbb;font-size:17px}.w:first-of-type{border-top:0}.w span{font-weight:bold;white-space:nowrap}' +
      '.rs{margin:8px 0 0;font-size:16px;font-weight:bold}' +
      'footer{margin-top:18px;border-top:2px solid #000;padding-top:8px;font-size:13px;text-align:center}' +
      '.noprint{text-align:center;margin:16px 0}.noprint button{min-height:48px;padding:0 22px;font-size:16px;font-weight:bold;border:2px solid #000;border-radius:8px;background:#fff;cursor:pointer}' +
      '@media print{.noprint{display:none}body{padding:0}}' +
      '</style></head><body>' +
      '<header><div><h1>' + esc(x.alumno || 'Plan de entrenamiento') + '</h1><div style="font-size:15px;margin-top:4px">Plan de entrenamiento · Semana ' + x.semana + (x.fase ? ' · ' + esc(x.fase) : '') + '</div></div>' +
        '<div class="m"><b>COACH JP</b><br>High Performance System<br>' + esc(fecha) + '</div></header>' +
      (x.rpe ? '<p class="sm">Esfuerzo de la semana: <b>' + esc(x.rpe) + '</b>' + (x.descarga ? ' · semana de descarga' : '') + '</p>' : '') +
      (dias || '<p>Este plan todavía no tiene bloques con contenido.</p>') +
      '<footer>Tildá un casillero por cada serie que termines. Cualquier duda, consultá a tu coach.' + (x.firma ? '<br><b>' + esc(x.firma) + '</b>' : '') + '</footer>' +
      '<div class="noprint"><button type="button" onclick="window.print()">Imprimir o guardar en PDF</button></div>' +
      '</body></html>';
  }

  /* ---------- panel en el Builder ---------- */
  function activo(){
    var S = S_(); if(!S) return null;
    var ath = (S.athletes || []).filter(function(a){ return a && a.id === S.activeId; })[0] || null;
    var p = null; try{ p = ath && typeof window.plan === 'function' ? window.plan(ath.id) : null; }catch(e){}
    return ath && p ? { ath: ath, plan: p, S: S } : null;
  }
  var st = { semana: 0, dia: -1 };
  function opciones(){ return { semana: st.semana, dia: st.dia }; }
  function pintar(){
    var ov = D.getElementById('jpFsOv'), a = activo(); if(!ov || !a) return;
    var dias = (a.plan.dias || []).map(function(d, i){ return '<option value="' + i + '"' + (st.dia === i ? ' selected' : '') + '>' + esc((d.short || ('DÍA ' + (i + 1))) + (d.title ? ' · ' + d.title : '')) + '</option>'; }).join('');
    ov.querySelector('.jpfs-sel').innerHTML =
      '<label>Semana<select data-jpfs="semana">' + [0, 1, 2, 3].map(function(k){ var w = (a.plan.meso || [])[k] || {}; return '<option value="' + k + '"' + (st.semana === k ? ' selected' : '') + '>S' + (k + 1) + (w.phase ? ' · ' + esc(w.phase) : '') + '</option>'; }).join('') + '</select></label>' +
      '<label>Días<select data-jpfs="dia"><option value="-1"' + (st.dia < 0 ? ' selected' : '') + '>Todos los días</option>' + dias + '</select></label>';
    ov.querySelector('.jpfs-pre').textContent = texto(a.plan, a.ath, opciones());
    ov.querySelector('.jpfs-tt b').textContent = ((a.ath.nombre || '') + ' ' + (a.ath.apellido || '')).trim();
  }
  function abrir(){
    var a = activo(); if(!a){ aviso('Elegí un alumno/a con plan para generar el formato simple', 'err'); return null; }
    var ov = D.getElementById('jpFsOv');
    if(!ov){
      ov = D.createElement('div'); ov.id = 'jpFsOv'; ov.className = 'jpfs'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Formato simple para el alumno');
      ov.innerHTML = '<div class="jpfs-bg" data-jpfs="cerrar"></div><div class="jpfs-p">' +
        '<div class="jpfs-h"><div class="jpfs-tt"><small>Formato simple · PDF y WhatsApp</small><b></b></div><button type="button" class="jpfs-x" data-jpfs="cerrar" aria-label="Cerrar">&times;</button></div>' +
        '<p class="jpfs-ay">Para alumnos que prefieren algo directo en el gimnasio: letra grande, por día y bloque, sin menús. Lee el plan tal cual está: no cambia nada.</p>' +
        '<div class="jpfs-sel"></div>' +
        '<div class="jpfs-acc"><button type="button" class="jpfs-pdf" data-jpfs="pdf">Generar PDF</button><button type="button" data-jpfs="copiar">Copiar para WhatsApp</button><button type="button" data-jpfs="wa">Abrir WhatsApp</button></div>' +
        '<div class="jpfs-vl">Vista previa del mensaje</div><pre class="jpfs-pre" tabindex="0"></pre></div>';
      D.body.appendChild(ov);
    }
    pintar(); ov.classList.add('on');
    return ov;
  }
  function cerrar(){ var ov = D.getElementById('jpFsOv'); if(ov) ov.classList.remove('on'); }
  function pdf(){
    var a = activo(); if(!a) return;
    var w = window.open('', '_blank'); if(!w){ aviso('El navegador bloqueó la ventana: permití las ventanas emergentes para generar el PDF', 'err'); return; }
    w.document.open(); w.document.write(html(a.plan, a.ath, opciones())); w.document.close();
    setTimeout(function(){ try{ w.focus(); w.print(); }catch(e){} }, 450);
    aviso('PDF listo: imprimilo o elegí «Guardar como PDF»');
  }
  function copiar(){
    var a = activo(); if(!a) return;
    var t = texto(a.plan, a.ath, opciones()), ok = function(){ aviso('Mensaje copiado: pegalo en el chat del alumno'); }, ko = function(){ aviso('No se pudo copiar: seleccioná el texto de la vista previa', 'err'); };
    try{ if(typeof window.copiarTexto === 'function'){ window.copiarTexto(t).then(function(r){ r ? ok() : ko(); }, ko); return; } }catch(e){}
    try{ navigator.clipboard.writeText(t).then(ok, ko); }catch(e2){ ko(); }
  }
  function wa(){ var a = activo(); if(!a) return; window.open('https://wa.me/?text=' + encodeURIComponent(texto(a.plan, a.ath, opciones())), '_blank', 'noopener'); }
  D.addEventListener('click', function(e){
    var b = e.target && e.target.closest && e.target.closest('#jpFsOv [data-jpfs]'); if(!b || b.tagName === 'SELECT') return;
    var k = b.getAttribute('data-jpfs');
    if(k === 'cerrar') cerrar(); else if(k === 'pdf') pdf(); else if(k === 'copiar') copiar(); else if(k === 'wa') wa();
  });
  D.addEventListener('change', function(e){
    var s = e.target && e.target.closest && e.target.closest('#jpFsOv select[data-jpfs]'); if(!s) return;
    if(s.getAttribute('data-jpfs') === 'semana') st.semana = parseInt(s.value, 10) || 0; else st.dia = parseInt(s.value, 10);
    pintar();
  });
  D.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ var ov = D.getElementById('jpFsOv'); if(ov && ov.classList.contains('on')) cerrar(); } });
  if(window.JPP && typeof window.JPP.sumarComandos === 'function') window.JPP.sumarComandos(function(){ return [{ g: 'Acción', t: 'Formato simple para el alumno (PDF / WhatsApp)', run: abrir }]; });
  window.JPFS = { texto: texto, html: html, bloque: bloque, datos: datos, abrir: abrir, cerrar: cerrar };
})();
