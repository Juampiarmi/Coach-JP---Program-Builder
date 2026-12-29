/* =========================================================
   v82 · PLANILLA EDITABLE EN EL BUILDER
   Cada bloque del día se lee como la planilla que recibe el alumno (ejercicio · series · reps · carga / RIR · tempo · descanso), abierto o plegado,
   y cada celda se edita en el lugar:
     · celdas para escribir (Enter baja a la siguiente, Shift+Enter sube, Esc descarta), − / + en series, RIR y descanso
     · subir / bajar un ejercicio dentro del bloque (A1 / A2 y «Minuto N» se renumeran: el número queda en su lugar) y «Cambiar» por otro
     · lo que no es una dosis (consigna del EMOM, intervalos, notas) se ve entero y se edita como renglón
   No guarda nada por su cuenta: cambia SOLO el tramo tocado del renglón en el cuadro de texto de siempre (data-bf="items") y dispara su evento input,
   así la semana que se edita, el guardado y el formato de escritura siguen siendo los del Builder. Ver o cambiar de semana no escribe nada.
   «Planilla / Resumen» se recuerda solo en memoria. API para los tests: window.JPL.
========================================================= */
(function(){
  'use strict';
  if(window.JPL) return;
  var D = document, VER = true;
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function aviso(t, k){ try{ if(typeof window.toast === 'function') window.toast(t, k); }catch(e){} }
  function lim(n, a, b){ return Math.max(a, Math.min(b, n)); }

  /* ---------- 1 · lectura de un renglón: qué es y en qué posición está cada dato ---------- */
  var UN = '(?:seg(?:undos?|s)?|s|min(?:utos?)?|metros|mts?|m|km|cal(?:or[ií]as)?)(?![A-Za-zÁÉÍÓÚáéíóúñÑ])\\.?';
  var NUM = '\\d+(?:[.,]\\d+)?(?:\\s*[-–]\\s*\\d+(?:[.,]\\d+)?)*';
  var RX_X = new RegExp('^(\\d+)(\\s*[x×]\\s*)(' + NUM + '(?:\\s*' + UN + ')?)(\\s*(?:reps?|repeticiones)\\b\\.?)?', 'i');
  var RX_S = new RegExp('^(\\d+)(\\s*(?:series?|sets?)\\b\\s*:?\\s*(?:(?:x|×|de)\\s*)?)(al fallo|' + NUM + '(?:\\s*' + UN + ')?)(\\s*(?:reps?|repeticiones)\\b\\.?)?', 'i');
  var RX_ESC = /^(\d+(?:\s*[-–]\s*\d+){2,})(\s*(?:reps?|repeticiones)\b\.?)?(?=\s*(?:\||$))/i;
  var RX_TRAMO = new RegExp('^(\\d+)(\\s*[x×]\\s*)(' + NUM + '(?:\\s*' + UN + ')?)(?:\\s*(?:reps?|repeticiones)\\b)?(?:\\s*\\(([^()]*)\\))?', 'i');
  var RX_REST = /^(\s*(?:rest|descanso|pausa)\s*:?\s*)(\d+\s*:\s*\d{2}(?:\s*min)?|\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+)?\s*(?:min(?:utos?)?\b(?:\s*\d+\s*s(?:eg\w*)?\b)?|s(?:eg\w*)?\b|')?)/i;
  /* v88 · «pausa 2 s arriba» es una pausa dentro de la repetición: queda como aclaración, nunca como descanso */
  var RX_PAUSA_REP = /\bpausa\s+(?:de\s+)?[1-9](?:\s*[-–]\s*[1-9])?\s*(?:s|segs?|seg\w*|")(?![A-Za-záéíóúñ0-9])(?!\s*entre)/i;
  var RX_LADO = /\b(?:por lado|c\/lado|cada lado|por pierna|por brazo|cada pierna|cada brazo)\b/i;
  var RX_LET = /[A-Za-zÁÉÍÓÚáéíóúñÑ]{3}/;
  function tramo(s, v){ return { s: s, e: s + v.length, v: v }; }
  /* «90s», «2 min», «2 min 30 s», «1:30», «60-90» → { a, b } en segundos */
  function segundos(v){
    var t = String(v || '').trim(), m = /^(\d+)\s*:\s*(\d{2})/.exec(t); if(m) return { a: +m[1] * 60 + (+m[2]), b: 0 };
    m = /^(\d+(?:[.,]\d+)?)(?:\s*(?:[-–]|a)\s*(\d+))?\s*(min\w*|')?\s*(?:(\d+)\s*s)?/i.exec(t); if(!m) return null;
    var k = m[3] ? 60 : 1; return { a: Math.round(parseFloat(m[1].replace(',', '.')) * k) + (m[3] && m[4] ? +m[4] : 0), b: m[2] ? +m[2] * k : 0 };
  }
  function verSeg(x){
    if(!x) return '';
    if(x.b) return x.a % 60 === 0 && x.b % 60 === 0 ? (x.a / 60) + '-' + (x.b / 60) + ' min' : x.a + '-' + x.b + ' s';
    if(x.a < 120 && x.a !== 60) return x.a + ' s';
    return x.a % 60 ? Math.floor(x.a / 60) + ':' + ('0' + x.a % 60).slice(-2) : (x.a / 60) + ' min';
  }
  /* dosis que empieza en la posición p del renglón: { sets, reps, tramos, fin } */
  function dosisEn(L, p){
    var t = L.slice(p), m, tr = [], q = 0, x;
    if(/^\d+\s*[x×]\s*\d[^|]*\+\s*\d+\s*[x×]\s*\d/i.test(t)){      /* 1x8 (Aclimatación) + 3x4 (Top Set) */
      while((x = RX_TRAMO.exec(t.slice(q)))){
        tr.push({ sets: tramo(p + q, x[1]), reps: tramo(p + q + x[1].length + x[2].length, x[3].replace(/\s+$/, '')), et: (x[4] || '').trim() });
        q += x[0].length; var mas = /^\s*\+\s*/.exec(t.slice(q)); if(!mas) break; q += mas[0].length;
      }
      if(tr.length > 1) return { tramos: tr, fin: p + q };
    }
    if((m = RX_X.exec(t)) || (m = RX_S.exec(t))) return { sets: tramo(p, m[1]), reps: tramo(p + m[1].length + m[2].length, m[3].replace(/\s+$/, '')), xs: /series?|sets?/i.test(m[2]), fin: p + m[0].length };
    if((m = RX_ESC.exec(t))) return { sets: null, reps: tramo(p, m[1]), fin: p + m[0].length };
    return null;
  }
  function leer(L){
    L = String(L == null ? '' : L);
    var m, p, o = { k: 'txt', L: L };
    if(!L.trim()){ o.k = 'vacia'; return o; }
    if(!RX_PAUSA_REP.test(L) && (m = RX_REST.exec(L))){ o.k = 'rest'; o.rest = tramo(m[1].length, m[2].replace(/\s+$/, '')); o.seg = segundos(o.rest.v); o.nota = L.slice(o.rest.e).trim(); return o; }
    p = L.length - L.replace(/^\s+/, '').length;
    var d = dosisEn(L, p);
    if(!d){
      /* «A1. Prensa 45°: 3x10-12 | Tempo 2011», «Puente con banda — 2x20»: nombre y dosis en el mismo renglón */
      var c = /^\s*(?:[-•*]\s+)?(?:([A-Za-z]\d{1,2})\s*[.)\-:]\s*)?/.exec(L), n0 = c[0].length, rx = /(\s*[:—–|]\s*|\s+[-]\s+|\s+)(?=\d+\s*(?:[x×]|(?:series?|sets?)\b)\s*:?\s*(?:\d|al fallo))/gi, y;
      rx.lastIndex = n0;
      while((y = rx.exec(L))){
        if(y.index - n0 > 90) break;
        var nm = L.slice(n0, y.index); if(!RX_LET.test(nm) || /[.;]\s/.test(nm) || /[x×]$/i.test(nm) || (/\d$/.test(nm) && /^\s*:$/.test(y[0]))) continue;      /* «Every 2:00 x 5 sets» no es una dosis */
        d = dosisEn(L, y.index + y[0].length); if(d){ o.nombre = tramo(n0, nm); o.cod = (c[1] || '').toUpperCase(); break; }
      }
    }
    if(d){
      var cola = L.slice(d.fin).split('|')[0];
      if(cola.replace(RX_LADO, '').length > 60){ delete o.nombre; return o; }      /* prosa que empieza con números: se edita como renglón */
      o.k = 'dosis'; o.d = d; var r = L, tapar = function(a, b){ r = r.slice(0, a) + new Array(b - a + 1).join(' ') + r.slice(b); };
      tapar(0, d.fin);
      if((m = /\btempo\s*[:=]?\s*([\dXx]{3,4}|\d-[\dXx]-[\dXx](?:-[\dXx])?)(?![\w-])/i.exec(r))){ o.tempo = tramo(m.index + m[0].length - m[1].length, m[1]); o.tempo.ini = m.index; tapar(m.index, o.tempo.e); }
      if((m = /(?:@\s*)?\b(rir|rpe)\s*[:=]?\s*(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\+?)/i.exec(r))){ o.rir = tramo(m.index + m[0].length - m[2].length, m[2]); o.rir.ini = m.index; o.rir.u = m[1].toUpperCase(); tapar(m.index, o.rir.e); }
      else if(/\bri[rp]\b|\brpe\b/i.test(r)) o.rirTexto = true;      /* «RIR base: 2, último set: 0»: se respeta tal cual, solo en el texto */
      if((m = /[|@]\s*(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*(?:kg|lbs?|%))(?![\w])/i.exec(r))){ o.carga = tramo(m.index + m[0].length - m[1].length, m[1]); o.carga.ini = r.charAt(m.index) === '@' ? m.index : o.carga.s; tapar(o.carga.ini, o.carga.e); }
      if((m = /\b((?:rest|descanso|pausa)\s*:?\s*)(\d+\s*:\s*\d{2}|\d+(?:\s*[-–]\s*\d+)?\s*(?:min(?:utos?)?\b|s(?:eg\w*)?\b|')?)/i.exec(r.replace(RX_PAUSA_REP, function(z){ return z.replace(/./g, ' '); })))){ o.rest = tramo(m.index + m[1].length, m[2].replace(/\s+$/, '')); o.seg = segundos(o.rest.v); tapar(m.index, o.rest.e); }
      if((m = RX_LADO.exec(r))){ o.lado = m[0]; tapar(m.index, m.index + m[0].length); }
      o.extra = r.split('|').map(function(z){ return z.trim(); }).filter(function(z){ return /[A-Za-z0-9ÁÉÍÓÚáéíóúñÑ]/.test(z); }).join(' · ');
      return o;
    }
    /* «- Apertura de banda (Band Pull-Apart) x 15», «- Minuto 1: Remo x 250 m a ritmo de carrera» */
    if((m = /^(\s*(?:[-•*]\s+)?((?:minuto|min)\s*\d+\s*:\s*)?)(.{3,90}?)(\s+[x×]\s*)(\d.*)$/i.exec(L)) && RX_LET.test(m[3]) && !/[.;]\s/.test(m[3]) && !/:\s*$/.test(L) && !/^\d+(?:\s*[-–]\s*\d+)?\s*(?:sets?|series?|rondas?|rounds?)\b\s*:?\s*$/i.test(m[5])){      /* «Every 2:00 x 5 sets:» es consigna */
      o.k = 'item'; o.min = m[2] ? m[2].replace(/\s*:\s*$/, '') : ''; o.nombre = tramo(m[1].length, m[3]); o.cant = tramo(m[1].length + m[3].length + m[4].length, m[5].replace(/\s+$/, '')); return o;
    }
    if((m = /^\s*([A-F]\d{1,2})\s*[.)]\s*(\S.*)$/i.exec(L))){ o.cod = m[1].toUpperCase(); o.nombre = tramo(L.length - m[2].length, m[2].replace(/\s+$/, '')); o.k = 'nombre'; }
    return o;
  }
  /* renglones del bloque → filas de la planilla: [{ k:'ej'|'item'|'txt', l, fin, cod, nombre, filas:[{ l, o }], rest:{ l, o } }] */
  function grupos(lineas){
    var os = lineas.map(leer), g = [], cur = null;
    os.forEach(function(o, i){
      if(o.k === 'vacia') return;
      var sig = null; for(var j = i + 1; j < os.length && !sig; j++) if(os[j].k !== 'vacia') sig = os[j];
      if(o.k === 'nombre' || (o.k === 'txt' && sig && sig.k === 'dosis' && !sig.nombre && o.L.trim().length <= 110 && RX_LET.test(o.L) && !/[:;]\s*$/.test(o.L))){
        var p = /^\s*(?:[-•*]\s+)?/.exec(o.L)[0].length;
        cur = { k: 'ej', l: i, fin: i, cod: o.cod || '', nombre: o.nombre || tramo(p, o.L.slice(p).replace(/\s+$/, '')), filas: [], rest: null, propio: true }; g.push(cur); return;
      }
      if(o.k === 'dosis'){
        if(o.nombre || !cur || cur.k !== 'ej'){ cur = { k: 'ej', l: i, fin: i, cod: o.cod || '', nombre: o.nombre || null, filas: [], rest: null, propio: false }; g.push(cur); }
        cur.filas.push({ l: i, o: o }); cur.fin = i; if(o.seg && !cur.rest) cur.rest = { l: i, o: o, dentro: true }; return;
      }
      if(o.k === 'rest' && cur && cur.k === 'ej' && !cur.rest){ cur.rest = { l: i, o: o }; cur.fin = i; return; }
      if(o.k === 'item'){ g.push({ k: 'item', l: i, fin: i, o: o }); cur = null; return; }
      g.push({ k: 'txt', l: i, fin: i, o: o });      /* una nota suelta no corta el ejercicio: la dosis que sigue es suya */
    });
    return g;
  }

  /* ---------- 2 · escritura: solo el tramo tocado ---------- */
  function cambiarTramo(L, t, v){ return L.slice(0, t.s) + v + L.slice(t.e); }
  function finDosis(L, o){ var p = L.indexOf('|', o.d.fin); return p < 0 ? L.replace(/\s+$/, '').length : L.slice(0, p).replace(/\s+$/, '').length; }
  function sumar(L, pos, v){ var r = L.slice(pos).replace(/^\s+/, ''); return L.slice(0, pos) + ' | ' + v + (r ? ' ' + r : ''); }
  function quitar(L, t){
    var a = L.lastIndexOf('|', t.ini), b = L.indexOf('|', t.e); if(b < 0) b = L.length;
    var solo = a >= 0 && !(L.slice(a + 1, t.ini) + L.slice(t.e, b)).trim();
    return (solo ? L.slice(0, a).replace(/\s+$/, '') + (b < L.length ? ' ' + L.slice(b) : '') : L.slice(0, t.ini).replace(/\s+$/, '') + L.slice(t.e)).replace(/\s+$/, '');
  }
  /* valor escrito por el coach → como se guarda; null = no se entiende (la celda vuelve a lo que tenía) */
  function normal(f, v, o){
    var t = String(v == null ? '' : v).replace(/\s+/g, ' ').trim(), m;
    if(f === 'sets') return /^\d{1,2}$/.test(t) && +t > 0 ? String(+t) : null;
    if(f === 'reps'){
      t = t.replace(/\s*(?:reps?|repeticiones)\b\.?/i, '').trim();
      if(/^(?:al )?fallo$/i.test(t)) return o && o.d && o.d.xs ? 'al fallo' : null;
      var lado = RX_LADO.exec(t); if(lado) t = t.replace(RX_LADO, '').trim();
      m = new RegExp('^(\\d+(?:[.,]\\d+)?(?:\\s*(?:[-–]|a)\\s*\\d+(?:[.,]\\d+)?)*)\\s*(' + UN + ')?$', 'i').exec(t); if(!m) return null;
      return m[1].replace(/\s*(?:[-–]|a)\s*/g, '-') + (m[2] || '') + (lado && !(o && o.lado) ? ' por lado' : '');
    }
    if(f === 'rir'){ if(!t) return ''; m = /^(?:rir|rpe)?\s*(\d+(?:[.,]5)?)(?:\s*(?:[-–]|a)\s*(\d+(?:[.,]5)?))?$/i.exec(t); if(!m || parseFloat(m[1]) > 10) return null; return m[1] + (m[2] ? '-' + m[2] : ''); }
    if(f === 'tempo'){ if(!t) return ''; t = t.replace(/^tempo\s*/i, '').replace(/[-\s]/g, ''); return /^[\dxX]{4}$/.test(t) ? t.toUpperCase() : null; }
    if(f === 'carga'){ if(!t) return ''; m = /^(\d+(?:[.,]\d+)?(?:\s*-\s*\d+(?:[.,]\d+)?)?)\s*(kg|lbs?|%)?$/i.exec(t); return m ? m[1] + (m[2] === '%' ? '%' : ' ' + (m[2] || 'kg').toLowerCase()) : null; }
    if(f === 'rest'){
      if(!t) return ''; if(!/^\d+(?:[.,]\d+)?(?:\s*(?:[-–]|a)\s*\d+)?\s*(?:s|seg\w*|min\w*|')?(?:\s*\d+\s*s\w*)?$|^\d+\s*:\s*\d{2}(?:\s*min)?$/i.test(t)) return null;
      var x = segundos(t); if(!x) return null;
      if(/^\d$/.test(t)) x.a *= 60;      /* «3» a secas son 3 minutos */
      return x.a > 900 || x.b > 900 ? null : (x.b ? x.a + '-' + x.b : x.a) + 's';
    }
    return t || null;      /* nombre, cantidad y renglón libre: cualquier texto que no esté vacío */
  }
  /* devuelve los renglones nuevos, o null si no hay nada que escribir. r = { f: campo, l: renglón, t: tramo, g: grupo } */
  function aplicarCampo(lineas, r, valor){
    if(r.f === 'tramo') return aplicarTramo(lineas, r, valor);
    var ls = lineas.slice(), L = ls[r.l], o = leer(L), v = normal(r.f, valor, o), n = L;
    if(v == null || L == null) return null;
    if(r.f === 'linea') n = v;
    else if(r.f === 'nombre'){ var g = grupos(lineas).filter(function(x){ return x.l === r.l; })[0], tn = g && (g.k === 'item' ? g.o.nombre : g.nombre); if(!tn) return null; n = cambiarTramo(L, tn, v); }
    else if(r.f === 'cant') n = o.cant ? cambiarTramo(L, o.cant, v) : L;
    else if(r.f === 'rest'){
      var gr = grupos(lineas)[r.g]; if(!gr) return null;
      if(gr.rest){
        var R = ls[gr.rest.l], or = gr.rest.o;
        if(v) ls[gr.rest.l] = cambiarTramo(R, or.rest, v);
        else if(gr.rest.dentro) ls[gr.rest.l] = quitar(R, { ini: R.slice(0, or.rest.s).search(/(?:rest|descanso|pausa)\s*:?\s*$/i), e: or.rest.e });
        else ls.splice(gr.rest.l, 1);
      } else if(v) ls.splice(gr.fin + 1, 0, 'Rest ' + v); else return null;
      return ls.join('\n') === lineas.join('\n') ? null : ls;
    }
    else if(o.k !== 'dosis') return null;
    else if(r.f === 'sets' || r.f === 'reps'){ var dd = r.t != null && o.d.tramos ? o.d.tramos[r.t] : o.d; if(!dd || !dd[r.f]) return null; n = cambiarTramo(L, dd[r.f], v); }
    else if(o[r.f]) n = v ? cambiarTramo(L, o[r.f], v) : quitar(L, o[r.f]);
    else if(v && r.f === 'tempo') n = sumar(L, finDosis(L, o), 'Tempo ' + v);
    else if(v && r.f === 'rir') n = sumar(L, o.tempo ? o.tempo.e : finDosis(L, o), 'RIR ' + v);
    if(n === L) return null;
    /* red de seguridad: si con el cambio el renglón dejara de leerse como lo que era, no se escribe */
    if(r.f !== 'linea' && r.f !== 'nombre' && leer(n).k !== o.k) return null;
    ls[r.l] = n; return ls;
  }
  function correr(v, d, min, max){ return v.split('-').map(function(x){ var n = lim(parseFloat(x.replace(',', '.')) + d, min, max); return String(n).replace('.', ','); }).filter(function(x, i, a){ return a.indexOf(x) === i; }).join('-'); }
  /* − / +: una serie, un punto de RIR (en un renglón escrito con RPE, uno de RPE) o 15 segundos */
  function paso(lineas, r, d){
    var o = leer(lineas[r.l]), g, x;
    if(r.f === 'sets'){ var dd = r.t != null && o.d && o.d.tramos ? o.d.tramos[r.t] : o.d; return dd && dd.sets ? aplicarCampo(lineas, r, String(lim(+dd.sets.v + d, 1, 12))) : null; }
    if(r.f === 'rir') return aplicarCampo(lineas, r, o.rir ? correr(o.rir.v.replace(/\s*[-–]\s*/, '-').replace('+', ''), d, 0, o.rir.u === 'RPE' ? 10 : 5) : '2');
    if(r.f === 'rest'){ g = grupos(lineas)[r.g]; x = g && g.rest ? g.rest.o.seg : null; if(!x) return aplicarCampo(lineas, r, '60s'); return aplicarCampo(lineas, r, lim(x.a + 15 * d, 15, 900) + (x.b ? '-' + lim(x.b + 15 * d, 15, 900) : '') + 's'); }
    return null;
  }
  /* sube o baja un ejercicio: A1 / A2, «Minuto N» y el descanso que cierra la ronda quedan en su lugar */
  function mover(lineas, gi, dir){
    var gs = grupos(lineas), a = gs[Math.min(gi, gi + dir)], b = gs[Math.max(gi, gi + dir)];
    if(!a || !b || a === b || a.k !== b.k || a.k === 'txt') return null;
    if(a.k === 'item'){
      var la = lineas[a.l], lb = lineas[b.l], pa = la.slice(0, a.o.nombre.s), pb = lb.slice(0, b.o.nombre.s), r0 = lineas.slice();
      r0[a.l] = pa + lb.slice(b.o.nombre.s); r0[b.l] = pb + la.slice(a.o.nombre.s); return r0;
    }
    if(!a.nombre || !b.nombre) return null;
    var conLetra = !!(a.cod && b.cod), cuerpo = function(g, desde, hasta){
      return lineas.slice(desde, hasta + 1).filter(function(x, i){ return !(conLetra && g.rest && !g.rest.dentro && desde + i === g.rest.l); });
    };
    var ca = cuerpo(a, a.l, b.l - 1), cb = cuerpo(b, b.l, b.fin), cab = function(g, c){ var L = c[0]; c[0] = L.slice(g.nombre.s); return L.slice(0, g.nombre.s); };
    var xa = cab(a, ca), xb = cab(b, cb);
    if(!conLetra){ cb[0] = xb + cb[0]; ca[0] = xa + ca[0]; } else { cb[0] = xa + cb[0]; ca[0] = xb + ca[0]; }
    var ra = conLetra && a.rest && !a.rest.dentro ? [lineas[a.rest.l]] : [], rb = conLetra && b.rest && !b.rest.dentro ? [lineas[b.rest.l]] : [];
    return lineas.slice(0, a.l).concat(cb, ra, ca, rb, lineas.slice(b.fin + 1));
  }

  /* ---------- 2b · bloques en formato libre (v83): EMOM, For Time, rondas, escaleras, acumulado... Cada celda es un tramo del renglón ---------- */
  function libre(lineas, titulo){ if(typeof window.jpFormatoBloque !== 'function') return null; var f = window.jpFormatoBloque(lineas, titulo); return f.libre ? f : null; }
  function aplicarTramo(lineas, r, valor){
    var v = String(valor == null ? '' : valor).replace(/\s+/g, ' ').trim(), L = lineas[r.l]; if(!v || L == null) return null;
    var n = L.slice(0, r.s) + v + L.slice(r.e); if(n === L) return null; var ls = lineas.slice(); ls[r.l] = n; return ls;
  }
  /* sube o baja un ejercicio dentro de su parte: el minuto («Min 2:») queda en su lugar */
  function moverLibre(lineas, titulo, l, dir){
    var f = libre(lineas, titulo), r = null; if(!f) return null;
    f.secciones.forEach(function(s){ s.filas.forEach(function(x, i){ if(x.l === l && s.filas[i + dir]) r = [x, s.filas[i + dir]]; }); });
    if(!r || r[0].l2 != null || r[1].l2 != null) return null;
    var a = r[0], b = r[1], ls = lineas.slice(); ls[a.l] = lineas[a.l].slice(0, a.p) + lineas[b.l].slice(b.p); ls[b.l] = lineas[b.l].slice(0, b.p) + lineas[a.l].slice(a.p); return ls;
  }

  /* v85 · «POR LADO» ES DEL EJERCICIO, NO DEL RENGLÓN: al cambiar a uno que se hace con los dos lados a la vez, la dosis deja de decirlo. Solo en ese momento:
     si el coach lo escribe después, queda. Corregir el nombre del mismo ejercicio no lo saca. null = no hay nada que limpiar */
  var LADO = '(?:por lado|c\\/\\s*lado|cada lado|por pierna|por brazo|cada pierna|cada brazo|per side|each side)';
  function quitarLado(L){
    return L.replace(new RegExp('\\s*\\|\\s*\\(?' + LADO + '\\)?\\s*(?=\\||$)', 'gi'), ' ').replace(new RegExp('\\s*\\(\\s*' + LADO + '\\s*\\)', 'gi'), '')
      .replace(new RegExp('(?:\\s+(?:de|a|en|con))?\\s+' + LADO + '(?![\\wáéíóúñ])', 'gi'), '').replace(/\s+$/, '');
  }
  function limpiarLado(ls, l, viejo, nuevo, titulo){
    var Q = window.JPQ; if(!Q || !Q.esUnilateral || !viejo || !nuevo || l < 0 || Q.esUnilateral(nuevo) || Q.mismoEj(viejo, nuevo)) return null;
    var f = libre(ls, titulo), donde = {};
    if(f) f.secciones.forEach(function(s){ s.filas.forEach(function(y){ if(y.l === l || y.l2 === l){ donde[y.l] = 1; if(y.l2 != null) donde[y.l2] = 1; } }); });
    else { var g = grupos(ls).filter(function(x){ return x.l === l; })[0]; if(!g) return null; if(g.k === 'item') donde[l] = 1; else g.filas.forEach(function(x){ donde[x.l] = 1; }); }
    var n = ls.map(function(L, i){ return donde[i] ? quitarLado(L) : L; });
    return n.join('\n') === ls.join('\n') ? null : n;
  }

  /* ---------- 3 · dibujo ---------- */
  var SVG = function(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
  var ICO = { up: SVG('<path d="M6 15l6-6 6 6"/>'), dn: SVG('<path d="M6 9l6 6 6-6"/>'), sw: SVG('<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'), mas: SVG('<path d="M5 12h.01M12 12h.01M19 12h.01"/>') };
  function rpe(v){ var p = String(v).replace('+', '').split(/\s*[-–]\s*/).map(function(x){ return 10 - parseFloat(x.replace(',', '.')); }).sort(function(a, b){ return a - b; }); return p.length && !isNaN(p[0]) ? 'RPE ' + p.filter(function(x, i){ return p.indexOf(x) === i; }).map(function(x){ return String(x).replace('.', ','); }).join('-') : ''; }
  function celda(f, l, v, o){
    o = o || {}; var at = ' data-jplf="' + f + '" data-l="' + l + '"' + (o.t != null ? ' data-t="' + o.t + '"' : '') + (o.g != null ? ' data-g="' + o.g + '"' : '') + (o.tr ? ' data-s="' + o.tr.s + '" data-e="' + o.tr.e + '"' : '');
    var inp = o.largo ? '<textarea rows="1" class="jpl-i" spellcheck="false" aria-label="' + esc(o.lb) + '"' + at + '>' + esc(v) + '</textarea>'
      : '<input type="text" class="jpl-i" autocomplete="off" aria-label="' + esc(o.lb) + '"' + (o.num ? ' inputmode="numeric"' : '') + ' placeholder="—" value="' + esc(v) + '"' + at + '>';
    if(!o.pasos) return inp;
    return '<span class="jpl-p"><button type="button" tabindex="-1" data-jplp="-1" aria-label="Menos: ' + esc(o.lb) + '">−</button>' + inp + '<button type="button" tabindex="-1" data-jplp="1" aria-label="Más: ' + esc(o.lb) + '">+</button></span>';
  }
  function acciones(g, gi, gs, nm){
    var s = function(d){ var o = gs[gi + d]; return !!o && o.k === g.k && (g.k === 'item' || !!(o.nombre && g.nombre)); }, up = s(-1), dn = s(1);
    var cam = g.k === 'ej' && g.propio && g.filas.length;
    if(!up && !dn && !cam) return '<div class="jpl-a"></div>';
    return '<div class="jpl-a">' + (up || dn ? '<button type="button" data-jplm="-1"' + (up ? '' : ' disabled') + ' aria-label="Subir ' + nm + '" title="Subir">' + ICO.up + '</button><button type="button" data-jplm="1"' + (dn ? '' : ' disabled') + ' aria-label="Bajar ' + nm + '" title="Bajar">' + ICO.dn + '</button>' : '') +
      (cam ? '<button type="button" class="jpl-sw" data-jplc="' + g.l + '" aria-label="Cambiar ' + nm + ' por otro ejercicio" title="Cambiar por otro ejercicio: mantiene series, reps, RIR y descanso">' + ICO.sw + '<span>Cambiar</span></button>' : '') + '</div>';
  }
  /* el ejercicio está solo en el título («Fuerza principal – Hip thrust (17 MIN)») */
  function delTitulo(t){ var x = String(t || '').replace(/\s*\(\s*\d+[^()]*min[^()]*\)\s*$/i, '').trim(), i = x.search(/\s[–—-]\s/); return (i > 0 ? x.slice(i + 3) : x).trim() || 'Dosis del bloque'; }
  var FMT = { emom: 'EMOM', every: 'Every', amrap: 'AMRAP', fortime: 'For Time', chipper: 'Chipper', rondas: 'Rondas', onoff: 'Trabajo / pausa', tabata: 'Tabata', acumular: 'Acumular', continuo: 'Continuo', escalera: 'Escalera' };
  function nombreFmt(s){ if(s.k === 'puente') return 'Descanso entre partes'; if(s.fmt === 'emom' && s.cada > 60) return 'E' + Math.round(s.cada / 60) + 'MOM'; return s.chipper ? 'Chipper' : (FMT[s.fmt] || ''); }
  function htmlLibre(f, lineas, sem){
    var h = '<div class="jpl-h jpl-h2 jpl-hl"><span>' + (sem ? '<b>' + esc(sem) + '</b>' : '') + 'Ejercicio</span><span>Cantidad</span><span>Carga y detalle</span><span class="jpl-hx"></span></div>';
    var T = function(t, lb, o){ o = o || {}; o.tr = t; o.lb = lb; return celda('tramo', t.l, t.v, o); };
    var linea = function(l, cls, tag, lb){ return '<div class="jpl-g jpl-txt' + (cls ? ' ' + cls : '') + '"><div class="jpl-r">' + (tag ? '<em>' + esc(tag) + '</em>' : '') + celda('linea', l, lineas[l].trim(), { largo: 1, lb: lb || 'Renglón del bloque' }) + '</div></div>'; };
    f.secciones.forEach(function(s){
      var c = [], campo = function(t, lb, num, ant, desp){ if(t && t.l >= 0) c.push('<label class="jpl-lf"><span>' + lb + '</span>' + (ant ? '<i>' + ant + '</i>' : '') + T(t, lb, { num: num }) + (desp ? '<i>' + desp + '</i>' : '') + '</label>'); };
      campo(s.min, 'Minutos', 1); campo(s.cadaT, 'Cada'); campo(s.rondas, s.fmt === 'every' ? 'Series' : 'Rondas'); campo(s.esquema, 'Reps por ronda'); campo(s.cap, 'Tope'); campo(s.meta, 'Objetivo por ronda');
      if(s.rest && !s.rest.enTexto) campo(s.rest.t, 'Descanso', 0, '', s.restNota ? esc(s.restNota) : ''); campo(s.ratioT, 'Descanso'); campo(s.ritmo, 'Ritmo');
      var nf = nombreFmt(s), tit = s.tit ? T(s.tit, 'Título de la parte') : '';
      if(nf || s.cod || tit || c.length) h += '<div class="jpl-sh' + (s.k === 'puente' ? ' jpl-puente' : '') + '">' + (s.cod ? '<em>' + esc(s.cod) + '</em>' : '') + (nf ? '<b>' + esc(nf) + '</b>' : '') + (tit ? '<span class="jpl-st">' + tit + '</span>' : '') + (c.length ? '<div class="jpl-lfs">' + c.join('') + '</div>' : '') + '</div>';
      if(s.cargas.length) h += '<div class="jpl-sh jpl-cargas"><b>Carga por ronda</b><div class="jpl-lfs">' + s.cargas.map(function(x){ return '<label class="jpl-lf"><span>' + esc(x.et) + '</span>' + T(x.t, 'Carga de la ' + x.et.toLowerCase()) + '</label>'; }).join('') + '</div></div>';
      /* lo que la cabecera dice además del formato («alternando», «construyendo peso») se edita como renglón */
      if(s.sub && s.cab) h += linea(s.cab.l, 'jpl-sub', '', 'Consigna del formato');
      s.textos.filter(function(x){ return x.k === 'regla' || x.k === 'meta'; }).forEach(function(x){ x.ls.forEach(function(l){ h += linea(l, 'jpl-' + x.k, '', 'Consigna'); }); });
      s.filas.forEach(function(x, i){
        if(x.k === 'desc' || !x.nombre){ h += linea(x.l, 'jpl-desc', x.et ? x.et.replace(/^min(?:uto)?s?\s*/i, 'Min ') : '', x.k === 'desc' ? 'Descanso' : 'Renglón del bloque'); return; }
        var nm = esc(x.nombre.v), tag = x.et ? x.et.replace(/^min(?:uto)?s?\s*/i, 'Min ') : (x.cod || ''), ot = s.filas[i - 1], sg = s.filas[i + 1];
        var up = ot && ot.l2 == null && x.l2 == null, dn = sg && sg.l2 == null && x.l2 == null;
        var ac = up || dn ? '<button type="button" data-jplm="-1"' + (up ? '' : ' disabled') + ' aria-label="Subir ' + nm + '" title="Subir">' + ICO.up + '</button><button type="button" data-jplm="1"' + (dn ? '' : ' disabled') + ' aria-label="Bajar ' + nm + '" title="Bajar">' + ICO.dn + '</button>' : '';
        var det = [x.lado, x.detT ? '' : x.detalle, x.nota].filter(Boolean).join(' · ');
        h += '<div class="jpl-g jpl-item jpl-lib" data-fl="' + x.l + '"><div class="jpl-r"><div class="jpl-n">' + (tag ? '<em>' + esc(tag) + '</em>' : '') + T(x.nombre, 'Ejercicio', { largo: 1 }) + (ac ? '<button type="button" class="jpl-mas" data-jplmas="1" aria-label="Mover ' + nm + '" aria-expanded="false">' + ICO.mas + '</button>' : '') + '</div>' +
          '<div class="jpl-c jpl-cant">' + (x.cant ? (x.sets ? '<span class="jpl-sx">' + T(x.sets, 'Series', { num: 1 }) + '<i>×</i>' : '') + T(x.cant, 'Cantidad de ' + x.nombre.v, { largo: 1 }) + (x.sets ? '</span>' : '') : '<span class="jpl-sp">' + (s.esquema ? esc(s.esquema.v) : '—') + '</span>') + '</div>' +
          '<div class="jpl-c jpl-det">' + (x.carga || x.ritmo || x.esf ? T(x.carga || x.ritmo || x.esf, x.ritmo ? 'Ritmo' : (x.esf ? 'Esfuerzo' : 'Carga'), { largo: 1 }) : '') + (x.detT ? '<span class="jpl-dt">' + T(x.detT, 'Detalle de ' + x.nombre.v, { largo: 1 }) + '</span>' : '') + (det ? '<small>' + esc(det) + '</small>' : '') + '</div><div class="jpl-a">' + ac + '</div></div></div>';
      });
      s.textos.filter(function(x){ return x.k === 'nota' || x.k === 'penal'; }).forEach(function(x){ x.ls.forEach(function(l, i){ h += linea(l, 'jpl-' + x.k + (i ? ' jpl-cont' : ''), '', x.tit || 'Nota'); }); });
    });
    return h;
  }
  function html(lineas, sem, titulo){
    var fl = libre(lineas, titulo); if(fl) return htmlLibre(fl, lineas, sem);
    var gs = grupos(lineas), hayEj = gs.some(function(g){ return g.k === 'ej'; }), hayItem = gs.some(function(g){ return g.k === 'item'; });
    var letras = gs.filter(function(g){ return g.k === 'ej' && g.cod; }).length, n = 0;
    var S0 = sem ? '<b>' + esc(sem) + '</b>' : '';
    var h = hayEj ? '<div class="jpl-h"><span>' + S0 + 'Ejercicio</span><span>Series</span><span>Reps</span><span><i>Carga / </i>RPE</span><span>Tempo</span><span>Descanso</span><span class="jpl-hx"></span></div>'
      : '<div class="jpl-h jpl-h2"><span>' + S0 + (hayItem ? 'Ejercicio' : 'Consigna') + '</span>' + (hayItem ? '<span>Cantidad</span>' : '') + '</div>';
    gs.forEach(function(g, gi){
      if(g.k === 'txt'){ h += '<div class="jpl-g jpl-txt" data-g="' + gi + '"><div class="jpl-r">' + celda('linea', g.l, g.o.L.trim(), { largo: 1, lb: 'Renglón del bloque' }) + '</div></div>'; return; }
      var nmT = g.k === 'item' ? g.o.nombre.v : (g.nombre ? g.nombre.v : ''), nm = esc(nmT.replace(/\s*\([^()]*\)\s*$/, '') || 'el ejercicio'), tag = g.k === 'item' ? g.o.min.replace(/^min(?:uto)?\s*/i, 'Min ') : g.cod;
      var nombre = '<div class="jpl-n">' + (tag ? '<em>' + esc(tag) + '</em>' : '') + (nmT ? celda('nombre', g.l, nmT, { largo: 1, lb: 'Ejercicio' }) : '<span class="jpl-sn">' + esc(delTitulo(titulo)) + '</span>');
      var ac = acciones(g, gi, gs, nm), mas = /<button/.test(ac) ? '<button type="button" class="jpl-mas" data-jplmas="1" aria-label="Mover o cambiar ' + nm + '" aria-expanded="false">' + ICO.mas + '</button>' : '';
      n++;
      if(g.k === 'item'){ h += '<div class="jpl-g jpl-item" data-g="' + gi + '"><div class="jpl-r">' + nombre + mas + '</div><div class="jpl-c jpl-cant">' + celda('cant', g.l, g.o.cant.v, { largo: 1, lb: 'Cantidad de ' + nmT }) + '</div>' + ac + '</div></div>'; return; }
      var filas = []; g.filas.forEach(function(f){ if(f.o.d.tramos) f.o.d.tramos.forEach(function(t, i){ filas.push({ l: f.l, o: f.o, d: t, t: i, et: t.et }); }); else filas.push({ l: f.l, o: f.o, d: f.o.d, t: null, et: '' }); });
      if(!filas.length) filas.push(null);
      var enlace = letras > 1 && g.cod && gs.slice(gi + 1).some(function(x){ return x.k === 'ej' && x.cod; });
      h += '<div class="jpl-g' + (letras > 1 && g.cod ? ' jpl-bis' : '') + '" data-g="' + gi + '">';
      filas.forEach(function(f, i){
        var pri = i === 0, o = f ? f.o : null, unica = f && (f.t == null || f.t === 0);
        var ex = f ? [f.et, unica && o.extra].filter(Boolean).join(' · ') : '';
        h += '<div class="jpl-r' + (pri ? '' : ' jpl-mas-f') + '">' + (pri ? nombre + (ex ? '<small>' + esc(ex) + '</small>' : '') + mas + '</div>' : '<div class="jpl-n"><small>' + esc(ex || 'Serie ' + (i + 1)) + '</small></div>');
        if(!f) h += '<div class="jpl-c jpl-cant"><span class="jpl-sp">Sin dosis escrita</span></div>';
        else {
          h += '<div class="jpl-c" data-lb="Series">' + (f.d.sets ? celda('sets', f.l, f.d.sets.v, { t: f.t, num: 1, pasos: 1, lb: 'Series' }) : '<span class="jpl-sp">' + f.d.reps.v.split(/[-–]/).length + '</span>') + '</div>' +
            '<div class="jpl-c jpl-reps" data-lb="Reps">' + celda('reps', f.l, f.d.reps.v, { t: f.t, lb: 'Repeticiones' }) + (unica && o.lado ? '<small>' + esc(o.lado) + '</small>' : '') + '</div>';
          if(!unica) h += '<div class="jpl-c"></div><div class="jpl-c"></div>';
          else h += '<div class="jpl-c" data-lb="Carga / RPE">' + (o.carga ? celda('carga', f.l, o.carga.v, { lb: 'Carga' }) : '') + (o.rirTexto ? '<span class="jpl-sp" title="Escrito a mano: se edita en el texto del bloque">en el texto</span>' : celda('rir', f.l, o.rir ? o.rir.u + ' ' + o.rir.v : '', { pasos: 1, lb: o.rir && o.rir.u === 'RPE' ? 'RPE' : 'RIR' }) + (o.rir && o.rir.u !== 'RPE' ? '<small>' + rpe(o.rir.v) + '</small>' : '')) + '</div>' +
            '<div class="jpl-c" data-lb="Tempo">' + celda('tempo', f.l, o.tempo ? o.tempo.v : '', { lb: 'Tempo' }) + '</div>';
        }
        if(f) h += pri ? '<div class="jpl-c jpl-d" data-lb="Descanso">' + (enlace && !g.rest ? '<span class="jpl-sp">sin pausa</span>' : celda('rest', g.l, g.rest && g.rest.o.seg ? verSeg(g.rest.o.seg) : '', { g: gi, pasos: 1, lb: 'Descanso' }) + (letras > 1 && g.cod && g.rest ? '<small>tras ' + esc(g.cod) + '</small>' : '')) + '</div>' : '<div class="jpl-c"></div>';
        h += (pri ? ac : '<div class="jpl-a"></div>') + '</div>';
      });
      h += '</div>';
    });
    return n || gs.length ? h : '';
  }
  /* actualiza solo lo que cambió: así el foco, el cursor y el botón que se está tocando no se pierden */
  function morfo(a, b){
    if(a.nodeType !== b.nodeType || a.nodeName !== b.nodeName){ a.parentNode.replaceChild(b.cloneNode(true), a); return; }
    if(a.nodeType === 3){ if(a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    var i, at = a.attributes, campo = a.classList && a.classList.contains('jpl-i'), sucio = campo && a === D.activeElement && a.value !== a.defaultValue && !a.__listo;
    if(sucio) return;
    if(a.nodeName === 'DIV' && a.classList.contains('on')) b.classList.add('on');      /* el renglón abierto en el celular sigue abierto */
    if(a.classList && a.classList.contains('jpl-mas')) b.setAttribute('aria-expanded', a.getAttribute('aria-expanded'));
    for(i = at.length - 1; i >= 0; i--) if(!b.hasAttribute(at[i].name) && at[i].name !== 'style') a.removeAttribute(at[i].name);
    for(i = 0; i < b.attributes.length; i++) if(a.getAttribute(b.attributes[i].name) !== b.attributes[i].value) a.setAttribute(b.attributes[i].name, b.attributes[i].value);
    if(a.nodeName === 'TEXTAREA'){ if(a.defaultValue !== b.defaultValue) a.defaultValue = b.defaultValue; if(a.value !== b.value) a.value = b.value; a.__listo = 0; return; }
    if(a.nodeName === 'INPUT'){ if(a.value !== b.value) a.value = b.value; a.__listo = 0; return; }
    var ha = [].slice.call(a.childNodes), hb = [].slice.call(b.childNodes);
    for(i = 0; i < Math.min(ha.length, hb.length); i++) morfo(ha[i], hb[i]);
    for(i = ha.length - 1; i >= hb.length; i--) a.removeChild(ha[i]);
    for(i = ha.length; i < hb.length; i++) a.appendChild(hb[i].cloneNode(true));
  }
  var NATIVO = false; try{ NATIVO = !!(window.CSS && CSS.supports && CSS.supports('field-sizing', 'content')); }catch(e){}
  function alto(ta){ if(NATIVO || !ta.offsetParent) return; ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
  function esCF(){ try{ return !!window.eval('esPlanCFActivo(plan(S.activeId))'); }catch(e){ return false; } }
  function texto(bl){ return bl.querySelector('.block-body textarea[data-bf="items"]'); }
  function semanaDe(b, ta){ var n = 0; try{ n = window.eval('jpSemanasPlan()'); }catch(e){} return n > 1 ? 'S' + ((parseInt(ta.getAttribute('data-wk'), 10) || 0) + 1) : ''; }
  function pintar(bl, cf){
    var ta = texto(bl), id = ta && ta.getAttribute('data-b'), b = null; try{ b = id ? window.findBlock(id) : null; }catch(e){}
    var pl = bl.querySelector(':scope > .jpl'), h = VER && !cf && b && b.tipo === 'list' ? html(String(ta.value).split('\n'), semanaDe(b, ta), b.titulo) : '';
    if(!h){ if(pl) pl.remove(); bl.classList.remove('jpl-on'); txtPlegado(bl, id, false); return; }
    if(!pl){
      pl = D.createElement('div'); pl.className = 'jpl'; pl.setAttribute('role', 'group'); pl.setAttribute('data-jplb', id); pl.setAttribute('aria-label', 'Planilla del bloque ' + (b.titulo || ''));
      pl.innerHTML = h; pl.__h = h; bl.insertBefore(pl, bl.querySelector(':scope > .block-body'));
    } else if(pl.__h !== h || pl.querySelector('.jpl-i[data-pend]')){ var nu = D.createElement('div'); nu.className = pl.className; nu.innerHTML = h; [].slice.call(pl.attributes).forEach(function(x){ nu.setAttribute(x.name, x.value); }); pl.__h = h; morfo(pl, nu); }
    if(!bl.classList.contains('jpl-on')) bl.classList.add('jpl-on');
    txtPlegado(bl, id, true);
    if(!NATIVO) [].forEach.call(pl.querySelectorAll('textarea'), alto);
  }
  /* v117: con la planilla a la vista, la «Redacción libre» (el mismo contenido en texto) queda plegada detrás de «Editar como texto»;
     se abre a pedido y sigue siendo la fuente de verdad. El estado abierto vive solo en memoria. */
  var TXT_ABIERTO = {};
  function txtPlegado(bl, id, conPlanilla){
    var bd = bl.querySelector(':scope > .block-body'), lb = bd && bd.querySelector(':scope > label.lb'), bt = bd && bd.querySelector(':scope > .jpl-txt');
    if(!conPlanilla || !lb){ if(bt) bt.remove(); bl.classList.remove('jpl-txt-cerrado'); return; }
    if(!bt){
      bt = D.createElement('button'); bt.type = 'button'; bt.className = 'jpl-txt'; bd.insertBefore(bt, lb);
      bt.addEventListener('click', function(){ var k = bt.getAttribute('data-jplt'), ab = !TXT_ABIERTO[k]; TXT_ABIERTO[k] = ab; txtPlegado(bl, k, true); var ta = texto(bl); if(ab && ta){ alto(ta); ta.focus(); } });
    }
    bt.setAttribute('data-jplt', id);
    var ab = !!TXT_ABIERTO[id]; if(bl.classList.contains('jpl-txt-cerrado') === ab) bl.classList.toggle('jpl-txt-cerrado', !ab);
    var tx = ab ? 'Ocultar el texto del bloque' : 'Editar como texto'; if(bt.textContent !== tx) bt.textContent = tx;
    if(bt.getAttribute('aria-expanded') !== String(ab)) bt.setAttribute('aria-expanded', String(ab));
  }
  function boton(){
    var bar = D.getElementById('jpColBar'); if(!bar) return;
    var b = D.getElementById('jplVer');
    if(!b){ b = D.createElement('button'); b.type = 'button'; b.id = 'jplVer'; bar.insertBefore(b, D.getElementById('jpColAll')); b.addEventListener('click', function(){ ver(!VER); }); }
    var cf = esCF(); if(b.hidden !== cf) b.hidden = cf;
    var tx = VER ? 'Ver resumen' : 'Ver planilla'; if(b.textContent !== tx) b.textContent = tx;
    b.title = VER ? 'Muestra cada bloque plegado en un renglón' : 'Muestra y edita los bloques como la planilla que recibe el alumno';
  }
  function ver(v){ VER = !!v; aplicar(); return VER; }

  /* ---------- 4 · edición en el lugar ---------- */
  function ref(el){ var g = el.closest('.jpl-g'); return { f: el.getAttribute('data-jplf'), l: +el.getAttribute('data-l'), s: +el.getAttribute('data-s'), e: +el.getAttribute('data-e'), t: el.hasAttribute('data-t') ? +el.getAttribute('data-t') : null, g: g ? +g.getAttribute('data-g') : null }; }
  function escribir(bl, ls){ var ta = texto(bl); ta.value = ls.join('\n'); ta.dispatchEvent(new Event('input', { bubbles: true })); pintar(bl); }
  var AYUDA = { sets: 'Series: un número, por ejemplo 4', reps: 'Reps: 8-10, 12, 30s, 20 m o 10 por lado', rir: 'RIR: 2, 1-2 o 1,5', tempo: 'Tempo: cuatro cifras, por ejemplo 3010', carga: 'Carga: 80 kg, 75% o 60 lb', rest: 'Descanso: 90, 90 s, 2 min o 1:30' };
  function confirmar(el){
    if(!el || !el.isConnected || el.value === el.defaultValue) return false;
    var bl = el.closest('.block'), r = ref(el), ls = String(texto(bl).value).split('\n'), v = el.value.replace(/\s*\n\s*/g, ' ');
    var n = aplicarCampo(ls, r, v);
    if(!n){ if(normal(r.f, v, leer(ls[r.l])) == null) aviso(AYUDA[r.f] || 'El renglón no puede quedar vacío', 'warn'); el.value = el.defaultValue; return false; }
    if(r.f === 'nombre' || (r.f === 'tramo' && el.getAttribute('aria-label') === 'Ejercicio')){
      var ti = bl.querySelector('input[data-bf="titulo"]'), sl = limpiarLado(n, r.l, el.defaultValue, v, ti ? ti.value : '');
      if(sl){ n = sl; aviso('Se quitó «por lado»: este ejercicio trabaja los dos lados a la vez. Si lo querés igual, escribilo en Reps.'); }
    }
    el.__listo = 1; escribir(bl, n); return true;
  }
  function vecino(el, d){ var t = [].slice.call(D.querySelectorAll('#dayPanel .jpl-i[data-jplf="' + el.getAttribute('data-jplf') + '"]')).filter(function(x){ return x.offsetParent; }); return t[t.indexOf(el) + d] || null; }
  function enfocar(el){ if(!el) return; el.focus(); if(el.select) el.select(); }
  D.addEventListener('change', function(e){ var t = e.target; if(t && t.classList && t.classList.contains('jpl-i')) confirmar(t); });
  D.addEventListener('input', function(e){ var t = e.target; if(t && t.nodeName === 'TEXTAREA' && t.classList.contains('jpl-i')) alto(t); });
  D.addEventListener('keydown', function(e){
    var t = e.target; if(!t || !t.classList || !t.classList.contains('jpl-i') || e.altKey || e.ctrlKey || e.metaKey) return;
    var linea = t.nodeName === 'INPUT';
    if(e.key === 'Escape'){ t.value = t.defaultValue; alto(t); t.blur(); return; }
    if(e.key === 'Enter' || (linea && (e.key === 'ArrowDown' || e.key === 'ArrowUp'))){
      e.preventDefault(); var d = e.key === 'ArrowUp' || (e.key === 'Enter' && e.shiftKey) ? -1 : 1;
      confirmar(t); var v = vecino(t, d); if(v) enfocar(v); else if(e.key === 'Enter') t.blur();
    }
  });
  function activar(g){ [].forEach.call(D.querySelectorAll('#dayPanel .jpl-g.on'), function(x){ if(x !== g){ x.classList.remove('on'); var m = x.querySelector('.jpl-mas'); if(m) m.setAttribute('aria-expanded', 'false'); } }); if(g) g.classList.add('on'); }
  D.addEventListener('focusin', function(e){ var t = e.target; if(!t || !t.classList || !t.classList.contains('jpl-i')) return; if(t.nodeName === 'INPUT') setTimeout(function(){ if(D.activeElement === t) t.select(); }, 0); });
  D.addEventListener('mousedown', function(e){ if(e.target.closest && e.target.closest('.jpl [data-jplp]')) e.preventDefault(); });      /* − / + no le sacan el foco a la celda */
  D.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('.jpl button') : null; if(!t) return;
    var bl = t.closest('.block'), g = t.closest('.jpl-g'), gi = g ? +g.getAttribute('data-g') : -1; e.preventDefault();
    confirmar(D.activeElement && D.activeElement.classList.contains('jpl-i') ? D.activeElement : null);      /* lo que se estaba escribiendo entra antes que el botón */
    if(t.hasAttribute('data-jplmas')){ var ab = !g.classList.contains('on'); activar(ab ? g : null); t.setAttribute('aria-expanded', String(ab)); return; }
    if(t.hasAttribute('data-jplp')){
      var el = t.parentNode.querySelector('.jpl-i');
      var n = paso(String(texto(bl).value).split('\n'), ref(el), +t.getAttribute('data-jplp')); if(n) escribir(bl, n); return;
    }
    if(t.hasAttribute('data-jplm')){
      var dir = +t.getAttribute('data-jplm'), ls = String(texto(bl).value).split('\n'), b = window.findBlock(texto(bl).getAttribute('data-b')), fl = g.getAttribute('data-fl');
      var m = fl != null ? moverLibre(ls, b && b.titulo, +fl, dir) : mover(ls, gi, dir); if(!m) return;
      var wk = parseInt(texto(bl).getAttribute('data-wk'), 10) || 0;
      try{ if(window.CoachUndo) window.CoachUndo.vigilar('Mover ejercicio'); }catch(x){}
      escribir(bl, m);
      var sem = [0, 1, 2, 3].filter(function(k){ return k !== wk && window.jpSemanaPropia && (k === 0 ? wk > 0 : window.jpSemanaPropia(b, k)); }).length;
      aviso('Orden cambiado' + (sem ? ' solo en S' + (wk + 1) : '') + (b && /\b[A-F][12]\b/.test(String(b.tips || '')) && grupos(m).some(function(x){ return x.cod; }) ? ' · revisá los tips: nombran A1 / A2' : ''));
      var ngs = [].slice.call(bl.querySelectorAll('.jpl-lib')), ng = fl != null ? ngs[ngs.indexOf(g) + dir] : bl.querySelector('.jpl-g[data-g="' + (gi + dir) + '"]'); if(ng){ if(g.classList.contains('on')) activar(ng); var bt = ng.querySelector('[data-jplm="' + dir + '"]:not([disabled])') || ng.querySelector('[data-jplm]:not([disabled])'); if(bt) try{ bt.focus({ preventScroll: true }); }catch(x){} }
      return;
    }
    if(t.hasAttribute('data-jplc')){
      if(bl.classList.contains('jp-col')){ var cv = bl.querySelector('.jp-cv'); if(cv) cv.click(); }
      var sw = bl.querySelector('.jpm-dosis [data-jpqcambiar="' + t.getAttribute('data-jplc') + '"]');
      if(sw) setTimeout(function(){ sw.click(); }, 0); else aviso('Abrí el bloque para cambiar el ejercicio', 'warn');
    }
  });

  /* ---------- 5 · montaje ---------- */
  var obs = null, pend = 0;
  function aplicar(){
    pend = 0; if(obs) obs.disconnect();
    try{ var cf = esCF(); [].forEach.call(D.querySelectorAll('#dayPanel .block'), function(bl){ if(texto(bl)) pintar(bl, cf); }); boton(); }catch(e){ console.warn('planilla del Builder', e); }
    var p = D.getElementById('v-builder'); if(obs && p) obs.observe(p, { childList: true, subtree: true });
  }
  function programar(){ if(!pend) pend = setTimeout(aplicar, 60); }
  /* el Builder se redibujó entero: la planilla vuelve en el mismo cuadro, sin saltos */
  function cambio(){ if(VER && [].some.call(D.querySelectorAll('#dayPanel .block:not(.jpl-on)'), function(b){ return !!texto(b); }) && !esCF()) aplicar(); else programar(); }
  D.addEventListener('input', function(e){ var t = e.target; if(t && t.matches && t.matches('#dayPanel textarea[data-bf="items"]')) programar(); }, true);
  function montar(){ if(!D.getElementById('v-builder')) return; if(!obs && window.MutationObserver) obs = new MutationObserver(cambio); aplicar(); }
  if(D.readyState === 'loading') D.addEventListener('DOMContentLoaded', montar); else montar();
  window.JPL = { libre: libre, limpiarLado: limpiarLado, quitarLado: quitarLado, moverLibre: moverLibre, leer: leer, grupos: grupos, aplicarCampo: aplicarCampo, paso: paso, mover: mover, html: html, ver: ver, aplicar: aplicar };
})();
