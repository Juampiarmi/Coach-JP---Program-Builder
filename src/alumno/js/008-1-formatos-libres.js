/* =========================================================
   v83 · FORMATOS LIBRES EN LA APP DEL ALUMNO
   Un bloque escrito como EMOM, AMRAP, For Time, rondas con descanso, escalera, acumulado, trabajo / pausa… se lee con jpFormatoBloque (el mismo lector
   del Builder) y se muestra con su propio formato, sin forzarlo a «series × reps»:
     · entradas(f): las partes que se registran por serie o por ronda, con la forma que ya usan los informes, el historial y la duración
       (índices desde 42: las claves de registro nuevas nunca se mezclan con las de un bloque anterior)
     · filas(…): el tablero. Cada parte lleva su cabecera (formato, tiempo, tope, descanso, reloj), sus ejercicios, las consignas y las notas
   Las partes contra reloj usan el «Registro del WOD» de siempre. No guarda nada por su cuenta ni crea claves de almacenamiento.
   API: window.jpLibre = { leer, entradas, filas, modo, avance, reloj, previas, previasHtml, conAntes }. Los ayudantes de la vista llegan por window.jpSBx (009).
========================================================= */
(function(){
  'use strict';
  var BASE = 42, MEMO = {}, nMemo = 0;
  var RX_CALOR = /calentamiento|warm.?up|movilidad|activaci[oó]n|entrada\s+en\s+calor/i;
  var RX_PESO = /mancuern|discos?\b|\bkg\b|\blbs?\b|\bdb\b|\bkb\b|kettle|barra|trineo|sled|sandbag|bolsa|farmer|plate|overhead|goblet|carry/i;
  function leer(lineas, titulo){
    if(ANTES || typeof jpFormatoBloque !== 'function' || !lineas || !lineas.length) return null;
    var ls = lineas.map(function(l){ return String(l == null ? '' : l); }), k = String(titulo || '') + '\u0001' + ls.join('\n');
    if(!(k in MEMO)){ if(nMemo > 200){ MEMO = {}; nMemo = 0; } var f = null; try{ f = jpFormatoBloque(ls, titulo || ''); }catch(e){} MEMO[k] = f && f.libre ? f : null; nMemo++; }
    return MEMO[k];
  }
  /* v84 · REGISTRO ANTERIOR: un bloque libre que el alumno ya venía anotando con la vista de antes (claves e0, b0s0…: índices < 42) se ve con el tablero nuevo
     y, debajo, lo que ya había anotado. Solo lectura: esas cargas no se mueven, no se copian ni se borran, y siguen sumando como siempre. */
  var ANTES = false;
  function deAntes(w, d, b){
    if(typeof state === 'undefined' || !state.loads) return [];
    var pre = w + '|' + d + '|' + b + '|';
    return Object.keys(state.loads).filter(function(k){
      if(k.indexOf(pre) !== 0) return false; var m = /^[eb](\d+)/.exec(k.split('|')[3] || ''), l = state.loads[k];
      return m && +m[1] < BASE && l && (l.done || (l.kg != null && l.kg !== '') || (l.reps != null && l.reps !== ''));
    });
  }
  /* los ejercicios tal como los leía la vista anterior: sus nombres corresponden a esas claves */
  function entradasDeAntes(block, w){
    var ls = itemsDeSemana(block, w).filter(function(l){ return l != null && String(l).trim() !== ''; }); ANTES = true;
    try{ return (X().agrupar || function(e){ return e; })(window.parsearPizarraSB(ls, { titulo: block.title }), block.title, ls) || []; }catch(e){ return []; } finally { ANTES = false; }
  }
  /* v88: con «id» (e1) y las entradas ya leídas, solo lo anotado en esa posición */
  function previas(block, w, d, id, entradas){
    var ks = deAntes(w, d, block.id).filter(function(k){ return !id || k.split('|')[3] === id; }), en = ks.length ? (entradas || entradasDeAntes(block, w)) : [], out = [], por = {};
    ks.forEach(function(k){
      var p = k.split('|'), m = /^([eb])(\d+)(?:s(\d+))?/.exec(p[3]), l = state.loads[k], e = en[+m[2]];
      if(!por[p[3]]){ var s = e && m[1] === 'b' && e.subs && e.subs[+m[3] || 0], c = state.cambiosEj && state.cambiosEj[[w, d, block.id, p[3]].join('|')]; out.push(por[p[3]] = { id: p[3], nombre: (c && c.a) || (s && s.nombre) || (e && (e.titulo || e.nombre)) || 'Ejercicio ' + (+m[2] + 1), series: [] }); }
      por[p[3]].series.push({ n: p[4], kg: l.kg, reps: l.reps, u: l.u || 'reps', done: !!l.done });
    });
    out.forEach(function(o){ o.series.sort(function(a, b){ return (parseFloat(a.n) || 99) - (parseFloat(b.n) || 99); }); });
    return out;
  }
  /* la vista anterior tomaba como nombre el renglón entero, a veces una consigna: acá va corto */
  function corto(t){
    var s = String(t).replace(/\s*\([^()]*\)/g, '').replace(/\s*:\s.*$/, '').trim() || String(t);
    return may(s.length > 56 ? s.slice(0, 56).replace(/\s+\S*$/, '').replace(/[,;.]$/, '') + '…' : s);
  }
  function previasHtml(block, w, d, id, entradas){ return listaPrevias(previas(block, w, d, id, entradas)); }
  /* Fase 2 · cargas de un ejercicio que el coach sacó o cambió: siguen a la vista, con el nombre con que se anotaron */
  function sueltasHtml(block, w, d, vivas){
    if(!block || !block.claves || typeof state === 'undefined') return '';
    var base = w + '|' + d + '|' + block.id + '|', out = [], por = {};
    jpCl.sueltas(state.loads || {}, block.claves, w, base, vivas).forEach(function(k){
      var r = k.slice(base.length).split('|'), l = state.loads[k]; if(/^e(\d+)/.test(r[0]) && +r[0].slice(1) >= BASE && +r[0].slice(1) < 100) return;      /* de un formato abierto: las muestra su tablero */
      var nm = l.ex || l.__ex || ((state.loads[base + r[0] + '|1'] || {}).ex) || 'Ejercicio'; if(!por[r[0]]) out.push(por[r[0]] = { id: r[0], nombre: nm, series: [] });
      por[r[0]].series.push({ n: r[1], kg: l.kg, reps: l.reps, u: l.u || 'reps', done: !!l.done });
    });
    out.forEach(function(o){ o.series.sort(function(a, b){ return (parseFloat(a.n) || 99) - (parseFloat(b.n) || 99); }); });
    return listaPrevias(out);
  }
  function listaPrevias(ps){
    var n = ps.reduce(function(s, p){ return s + p.series.length; }, 0); if(!n) return '';
    var UN = { reps: 'reps', seg: 's', s: 's', mts: 'm', m: 'm', cal: 'cal', km: 'km', min: 'min' }, un = 'kg';
    return '<details class="jp-prev"><summary><span>Lo que ya anotaste</span><em>' + n + (n === 1 ? ' serie' : ' series') + '</em></summary><ul>' + ps.map(function(p){
      return '<li><b>' + h(corto(p.nombre)) + '</b>' + p.series.map(function(s){ return h([s.kg != null && s.kg !== '' ? String(s.kg).replace('.', ',') + ' ' + un : '', s.reps != null && s.reps !== '' ? String(s.reps).replace('.', ',') + ' ' + (UN[s.u] || s.u) : ''].filter(Boolean).join(' × ') || 'hecha'); }).join(' · ') + '</li>';
    }).join('') + '</ul></details>';
  }
  /* para el reporte: lo registrado en el tablero nuevo (42 en adelante) más lo que había de antes */
  function conAntes(entradasN, block, w, d){
    if(!deAntes(w, d, block.id).length) return entradasN;
    var r = entradasN.slice(); entradasDeAntes(block, w).forEach(function(e, i){ if(e && i < BASE) r[i] = e; }); return r;
  }
  function num(t, d){ var m = /\d+(?:[.,]\d+)?/.exec(String(t && t.v != null ? t.v : t || '')); return m ? parseFloat(m[0].replace(',', '.')) : (d || 0); }
  function segs(t){
    t = String(t || ''); var m = /(\d+):(\d{2})/.exec(t); if(m) return (+m[1]) * 60 + (+m[2]);
    m = /(\d+(?:[.,]\d+)?)\s*(min|['’](?!['’]))/i.exec(t); if(m){ var s2 = /min\w*\s*(?:y\s*)?(\d+)\s*s/i.exec(t); return Math.round(parseFloat(m[1].replace(',', '.')) * 60) + (s2 ? +s2[1] : 0); }
    m = /(\d+)\s*(?:s\b|seg|["”]|['’]{2})/i.exec(t); return m ? +m[1] : 0;
  }
  function reloj(n){ n = Math.max(0, Math.round(n)); return Math.floor(n / 60) + ':' + ('0' + n % 60).slice(-2); }
  function clave(n){ return String(n || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean).map(function(x){ return x.length > 3 ? x.replace(/s$/, '') : x; }).join(' '); }
  function ejs(s){ return s.filas.filter(function(y){ return y.k === 'ej' && y.nombre; }); }
  /* '' = no lleva registro · 'wod' = contra reloj · 'serie' = serie por serie o ronda por ronda */
  function modo(s, f){
    var e = ejs(s); if(s.k === 'puente' || !e.length) return '';
    if(/^(?:amrap|fortime|chipper|onoff|tabata)$/.test(s.fmt)) return 'wod';
    if(s.meta || s.ratio) return 'wod';
    /* «Buy in / 3 rondas / Cash out»: todo lo que sigue a un For Time sin letra propia es el mismo trabajo */
    var i = f.secciones.indexOf(s);
    for(var j = i - 1; j >= 0 && !f.secciones[j + 1].cod && f.secciones[j].k !== 'puente'; j--) if(/^(?:amrap|fortime|chipper)$/.test(f.secciones[j].fmt)) return 'wod';
    var conCarga = s.cargas.length || e.some(function(y){ return /%|\bkg\b|\blbs?\b|rir|rpe/i.test((y.carga ? y.carga.v : '') + (y.esf ? y.esf.v : '')) || y.tipo === 'complejo'; });
    if(s.fmt === 'emom') return conCarga && !e.some(function(y){ return /^(?:metros|cal)$/.test(y.tipo); }) ? 'serie' : 'wod';
    if(s.fmt === 'every') return conCarga || (e.length === 1 && !/^(?:metros|cal)$/.test(e[0].tipo)) ? 'serie' : 'wod';
    if(s.fmt !== 'acumular' && e.every(function(y){ return /^(?:metros|cal)$/.test(y.tipo) && !RX_PESO.test(y.nombre.v + ' ' + (y.cargaTxt || '')); })) return 'wod';
    return 'serie';
  }
  function pasos(s, y){ var t = s.esquema ? s.esquema.v : (y && y.tipo === 'escalera' && y.cant ? y.cant.v : ''), p = t.match(/\d+/g) || [];
    /* v118: una escalera de dos extremos («10-1 reps:») es cada número del medio: 10, 9, 8 … 1 */
    if(p.length === 2 && s.esquema && s.fmt === 'escalera'){ var a = +p[0], b = +p[1], d = a > b ? -1 : 1; if(Math.abs(a - b) >= 2 && Math.abs(a - b) <= 15){ p = []; for(var v = a; v !== b + d; v += d) p.push(String(v)); } }
    return p.length >= 2 ? p : null; }
  function rondasDe(s){
    var e = ejs(s), n = parseInt(s.rondas && s.rondas.v, 10) || 0;
    if(s.fmt === 'emom' && s.min){ var c = Math.max(1, s.filas.filter(function(y){ return /\d|impar|par/i.test(y.et || ''); }).length); n = Math.max(1, Math.floor(num(s.min) * 60 / (s.cada || 60) / c)); }
    if(!n){ var p = pasos(s, e[0]); if(p) n = p.length; }
    return Math.min(20, n || 1);
  }
  /* cómo se carga cada ejercicio: { reps, u, modo } · modo: '' (kg × reps, según el nombre), 'tiempo' (segundos), 'kgu' (kg × segundos o metros), 'solo' (una sola casilla) */
  function dosis(y){
    var v = y.cant ? y.cant.v : '', peso = RX_PESO.test(y.nombre.v + ' ' + (y.detalle || '') + ' ' + (y.cargaTxt || '') + ' ' + (y.carga ? y.carga.v : ''));
    var o = { reps: v.replace(/\s*(?:reps?|repeticiones)\b\.?/i, '').trim(), u: '', modo: '' };
    if(y.tipo === 'fallo') o.reps = 'al fallo';
    if(y.tipo === 'tiempo' || (y.tipo === 'acumular' && segs(v))){ o.reps = y.tipo === 'acumular' ? '' : String(segs(v) || v); o.u = 'seg'; o.modo = peso ? 'kgu' : 'tiempo'; }
    else if(y.tipo === 'acumular'){ o.u = /\bm\b|metros|mts/i.test(v) ? 'm' : /cal/i.test(v) ? 'cal' : ''; o.reps = ''; if(o.u) o.modo = peso ? 'kgu' : 'solo'; }
    else if(y.tipo === 'metros' || y.tipo === 'cal'){ o.reps = String(num(v) || ''); o.u = y.tipo === 'cal' ? 'cal' : (/km/i.test(v) ? 'km' : 'm'); o.modo = peso ? 'kgu' : 'solo'; }
    return o;
  }
  function metaDe(y){ if(y.tipo !== 'acumular' || !y.cant) return null; var sg = segs(y.cant.v); return { n: sg || num(y.cant), t: !!sg }; }
  function una(s, y){
    var d = dosis(y), p = pasos(s, y), esf = y.esf ? y.esf.v : '', rir = /rir\s*:?\s*(\d+(?:\s*[-–]\s*\d+)?)/i.exec(esf) || (/^\d/.test(esf) ? [0, esf] : null);
    return { nombre: y.nombre.v, reps: p ? p.join('-') : d.reps, unidad: d.u || 'reps', modo: d.modo, rp: p || undefined, carga: y.carga ? y.carga.v : (y.cargaTxt || ''), rir: rir ? String(rir[1]).replace(/\s+/g, '') : '', uni: y.lado || '', y: y, tempo: '', nota: '', restSeconds: 0 };
  }
  /* las partes con registro, en la forma de parsearPizarraSB; huecos hasta 42 para no pisar claves viejas */
  function entradas(f, titulo){
    var out = [], idx = BASE; out.libre = f; if(RX_CALOR.test(String(titulo || ''))) return out;
    f.secciones.forEach(function(s, si){
      if(modo(s, f) !== 'serie') return;
      var e = ejs(s), N = rondasDe(s), rs = s.rest && !s.rest.enTexto ? s.rest.a : 0, cargas = s.cargas.map(function(c){ return c.t.v; });
      var simple = function(x, sets, mas){
        var o = { tipo: 'simple', titulo: x.nombre, sets: sets, reps: x.reps, unidad: x.unidad, tempo: '', rir: x.rir, restSeconds: rs, notas: [], carga: x.carga, unilateral: x.uni || '', dosisAsignada: true, sec: si, x: x };
        Object.keys(mas).forEach(function(k){ o[k] = mas[k]; }); out[idx++] = o;
      };
      /* «Min 1: 3 cleans · Min 2: 2 cleans · Min 3: 1 clean»: es un solo ejercicio; cada ronda junta sus series */
      if(e.length > 1 && /^(?:emom|every)$/.test(s.fmt) && e.every(function(y){ return clave(y.nombre.v) === clave(e[0].nombre.v); })){
        var r0 = e.map(function(y){ return num(y.cant); }), x0 = una(s, e[0]);
        x0.nombre = e.map(function(y){ return y.nombre.v; }).sort(function(a, b){ return b.length - a.length; })[0]; x0.reps = String(r0.reduce(function(a, b){ return a + b; }, 0)); x0.suma = r0.join(' + ');
        simple(x0, N, { et: cargas, junta: true }); return;
      }
      if(s.fmt === 'acumular' || e.length === 1 || e.some(function(y){ return !!y.sets; }) || (N === 1 && !s.rondas && !pasos(s, e[0]))){
        e.forEach(function(y){ simple(una(s, y), y.tipo === 'acumular' ? 1 : (parseInt(y.sets && y.sets.v, 10) || N), { meta: metaDe(y), et: cargas }); }); return;
      }
      out[idx] = { tipo: 'biserie', titulo: 'Biset / Triset', letra: String.fromCharCode(65 + idx % 6), rondas: N, restSeconds: rs, rir: '', subs: e.map(function(y){ return una(s, y); }), sec: si }; idx++;
    });
    return out;
  }

  /* ---------- vista ---------- */
  var FMT = { amrap: 'AMRAP', fortime: 'For Time', chipper: 'Chipper', onoff: 'Intervalos', tabata: 'Tabata', acumular: 'Acumular', continuo: 'Todo seguido', escalera: 'Escalera' };
  function X(){ return window.jpSBx || {}; }
  function h(t){ return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function may(t){ t = String(t || '').trim(); return t.charAt(0).toUpperCase() + t.slice(1); }
  function titulo(s){
    if(s.fmt === 'emom') return (s.cada > 60 ? 'E' + Math.round(s.cada / 60) + 'MOM' : 'EMOM') + (s.min ? ' ' + Math.round(num(s.min)) + ' min' : '');
    if(s.fmt === 'every') return 'Cada ' + reloj(s.cada);
    if(s.fmt === 'amrap') return 'AMRAP' + (s.min ? ' ' + Math.round(num(s.min)) + ' min' : '');
    if(s.fmt === 'fortime' && s.rondas) return s.rondas.v + ' rondas por tiempo';
    if(s.fmt === 'rondas') return s.rondas ? s.rondas.v + (s.rondas.v === '1' ? ' ronda' : ' rondas') : 'Rondas';
    return s.chipper ? 'Chipper' : (FMT[s.fmt] || '');
  }
  function cfgReloj(s){
    var m = num(s.min), r = parseInt(s.rondas && s.rondas.v, 10) || 0;
    if(s.fmt === 'emom' || s.fmt === 'every') return { modo: 'emom', intervalo: s.cada || 60, rondas: s.fmt === 'every' && r ? r : Math.max(1, Math.round(m * 60 / (s.cada || 60)) || r || 10) };
    if(s.fmt === 'amrap') return { modo: 'amrap', total: m || 12 };
    /* v120 · «Ronda 1 … Ronda N» es una fila por ronda (la misma regla de v118 para el total): N rondas, no N × estaciones */
    var porRonda = ejs(s).length > 1 && ejs(s).every(function(y){ return /^(?:ronda|round|vuelta|rd)\s*\d/i.test(y.et || ''); });
    if(s.fmt === 'onoff') return { modo: 'intervalos', work: s.on, rest: s.off, rondas: (r || (m ? Math.round(m * 60 / (s.on + s.off)) : 8)) * (m || porRonda ? 1 : Math.max(1, ejs(s).length)) };
    if(s.fmt === 'tabata') return { modo: 'tabata', work: s.on || 20, rest: s.off || 10, rondas: r || 8 };
    if(/^(?:fortime|chipper)$/.test(s.fmt) || s.meta || s.ratio) return { modo: 'fortime', cap: s.cap ? (segs(s.cap.v) || num(s.cap) * 60) / 60 : 0 };
    return null;
  }
  var SVG_RELOJ = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5M12 5V2.5"/></svg>';
  function cabecera(s, m){
    var t = titulo(s), d = [], c = cfgReloj(s), r = parseInt(s.rondas && s.rondas.v, 10) || 0;
    var dato = function(k, v){ if(v) d.push('<span class="jp-fl-d"><small>' + h(k) + '</small><b>' + h(v) + '</b></span>'); };
    if(s.fmt === 'every') dato('Series', s.rondas && s.rondas.v);
    var sub = s.tit ? s.tit.v : s.sub ? may(s.sub) : (s.fmt === 'emom' && m === 'serie' && rondasDe(s) > 1 && rondasDe(s) * (s.cada || 60) < num(s.min) * 60 ? rondasDe(s) + ' rondas de ' + Math.round(num(s.min) / rondasDe(s)) + ' minutos' : '');
    if(s.fmt === 'onoff' || s.fmt === 'tabata'){ var sgT = function(x){ return x >= 60 && x % 60 === 0 ? (x / 60) + ' min' : x + ' s'; }; dato('Trabajo', sgT(s.on || 20)); dato('Pausa', sgT(s.off || 10)); dato('Rondas', r ? String(r) : ''); if(s.fmt === 'onoff') dato('Total', s.min ? Math.round(num(s.min)) + ' min' : (r && s.on ? Math.round(r * (s.on + s.off) / 60) + ' min' : '')); }      /* v118: «2 min» en vez de «120 s» y el total de las rondas (5 × (2 + 2) = 20 min) */
    if(s.cap) dato('Tope', /[:a-z']/i.test(s.cap.v) ? s.cap.v : s.cap.v + ' min');
    if(s.meta) dato('Objetivo por ronda', s.meta.v);
    if(s.ritmo) dato('Ritmo', s.ritmo.v);
    if(s.ratio) dato('Descanso', s.ratio === '1:1' ? '1:1 · lo mismo que tardaste' : s.ratio);
    var esq = s.esquema ? s.esquema.v.match(/\d+/g) : null;
    if(!t && !s.cod && !s.tit && !d.length) return '';
    return '<div class="jp-fl-h">' + (s.cod ? '<span class="jp-fl-cod">' + h(s.cod) + '</span>' : '') + '<div class="jp-fl-ht">' + (t ? '<b>' + h(t) + '</b>' : '') + (sub ? '<span>' + h(sub) + '</span>' : '') + '</div>' +
      (c ? '<button type="button" class="jp-cf-wodtimer jp-fl-reloj" data-wodcfg="' + encodeURIComponent(JSON.stringify(c)) + '" aria-label="Iniciar el reloj: ' + h(t) + '">' + SVG_RELOJ + '<span>Iniciar reloj</span></button>' : '') + '</div>' +
      (d.length ? '<div class="jp-fl-ds">' + d.join('') + '</div>' : '') +
      (esq ? '<div class="jp-fl-esq" role="img" aria-label="Repeticiones por ronda: ' + esq.join(', ') + '">' + esq.map(function(n){ return '<b>' + n + '</b>'; }).join('<i></i>') + '<small>reps por ronda</small></div>' : '') +
      (s.cargas.length ? '<div class="jp-fl-cargas" role="group" aria-label="Carga por ronda">' + s.cargas.map(function(x){ return '<span><small>' + h(x.et) + '</small><b>' + h(x.t.v) + '</b></span>'; }).join('') + '</div>' : '');
  }
  function textos(s, k, f){
    return s.textos.filter(function(x){ return k.indexOf(x.k) >= 0; }).map(function(x){
      var ls = x.ls.map(function(l, i){ return (i ? f.lineas[l] : f.lineas[l].slice(x.s || 0)).replace(/^[\s:.]+/, '').trim(); }).filter(Boolean); if(!ls.length) return '';
      var tit = x.k === 'penal' ? (x.tit || 'Penalización') : x.k === 'nota' ? (/modif/i.test(x.tit || '') ? 'Cómo adaptarlo' : (x.tit || 'Nota')) : '';
      return '<div class="jp-fl-tx jp-fl-' + x.k + '">' + (tit ? '<b>' + h(tit) + '</b>' : '') + ls.map(function(l){ return '<p>' + h(may(l)) + '</p>'; }).join('') + '</div>';
    }).join('');
  }
  function cantHtml(y){
    if(!y.cant || !y.cant.v) return '';
    var v = y.cant.v.trim(), m = /^(\d[\d\s.,:/+–-]*)\s*(.*)$/.exec(v); if(y.tipo === 'fallo') return '<b class="jp-fl-f">Al fallo técnico</b>';
    if(!m || m[2].length > 14) return '<b class="jp-fl-f">' + h(v) + '</b>';
    var u = m[2].replace(/^repeticiones$/i, 'reps').replace(/^segundos?$/i, 's').replace(/^minutos?$/i, 'min').replace(/^metros$/i, 'm').replace(/^calor(?:ies|[ií]as)$/i, 'cal');
    return '<b>' + (y.sets ? h(y.sets.v) + ' × ' : '') + h(m[1].trim()) + '</b>' + (u || y.tipo === 'reps' || y.tipo === 'escalera' ? '<small>' + h(u || 'reps') + '</small>' : '');
  }
  function detalle(y){
    var p = [], add = function(c, t){ if(t) p.push('<span' + (c ? ' class="' + c + '"' : '') + '>' + h(t) + '</span>'); };
    add('jp-fl-kg', y.carga && y.carga.v); add('jp-fl-kg', y.ritmo && y.ritmo.v); add('jp-fl-esf', y.esf && y.esf.v); add('', y.lado); add('', y.detalle); add('', y.nota);
    return p.length ? '<div class="jp-fl-det">' + p.join('') + '</div>' : '';
  }
  function notaDesc(z){ return z.nota ? h(may(z.nota.replace(/^y\s+/, ''))) : ''; }
  /* tablero del bloque + configuración del registro. cx: { block, w, d, calor, entradas } */
  function filas(f, cx){
    var x = X(), reg = [], out = '', wod = false, porSec = {}, n = 0;
    (cx.entradas || []).forEach(function(en, idx){ if(en) (porSec[en.sec] = porSec[en.sec] || []).push({ en: en, idx: idx }); });
    var nom = function(t){ t = may(t); return x.nombre ? x.nombre(t, cx.block) : h(t); };
    var cambio = function(id, t, cb){ return x.cambio ? x.cambio(cx.w, cx.d, cx.block.id, id, t, cb) : ''; };
    f.secciones.forEach(function(s, si){
      var md = cx.calor ? '' : modo(s, f);
      if(s.k === 'puente'){ out += '<div class="jp-fl-puente" data-rest-sec="' + s.rest.a + '"><span>Descanso entre partes</span>' + (x.descanso ? x.descanso(s.rest.a, s.rest.t.v) : '<b>' + h(s.rest.t.v) + '</b>') + '</div>'; return; }
      if(md === 'wod') wod = true;
      var cu = textos(s, ['regla', 'meta'], f), hechas = md === 'serie' ? (porSec[si] || []) : [];
      if(hechas.length){
        hechas.forEach(function(o){
          var en = o.en, idx = o.idx, rest = en.restSeconds || 0;
          if(en.tipo === 'simple'){
            var y = en.x.y, id = s.cod && hechas.length === 1 ? s.cod : ('0' + (++n)).slice(-2);
            var lb = en.meta ? 'Corte' : (s.rondas || s.fmt === 'emom' || s.esquema || s.fmt === 'escalera' ? 'Ronda' : 'Serie'), et = [];
            for(var i = 0; i < en.sets; i++) et.push((en.et && en.et[i]) || '');
            reg.push({ idx: 'e' + idx, nombre: en.titulo, sets: en.sets, reps: en.reps, rp: en.x.rp && en.x.rp.length === en.sets ? en.x.rp : undefined, carga: en.carga, u: en.unidad !== 'reps' ? en.unidad : '', rir: en.rir, r: rest || -1, tec: '', uni: en.unilateral, modo: en.x.modo, lb: lb, ep: et.some(Boolean) ? et : undefined, meta: en.meta || undefined });
            var pasosY = en.x.rp && !s.esquema && x.escalera ? x.escalera(en.x.rp.map(Number), 'REPS') : '', cant = en.junta ? '<b>' + h(en.x.suma) + '</b><small>reps por ronda</small>' : cantHtml(y);
            cu += '<div class="jp-sb-ex jp-fl-ex" data-rest-sec="' + rest + '"><div class="jp-sb-ex-head"><span class="jp-sb-ex-id">' + h(id) + '</span><span class="jp-sb-ex-nombre">' + nom(en.titulo) + '</span>' + cambio('e' + idx, en.titulo, en.cambio) + '</div>' +
              (pasosY || (cant ? '<div class="jp-fl-q">' + (en.meta ? '<em>Acumulá</em>' : '') + cant + '</div>' : '')) + detalle(y) +
              (en.junta ? '<ol class="jp-fl-mins">' + s.filas.map(function(z){ return '<li><em>' + h(z.et || '') + '</em><span>' + (z.k === 'desc' ? 'Descanso' + (z.nota ? ' · ' + notaDesc(z) : '') : '<b>' + h(z.cant ? z.cant.v : '') + '</b> ' + h(z.nombre ? z.nombre.v : '')) + '</span></li>'; }).join('') + '</ol>' : '') + '</div>';
          } else {
            var nS = en.subs.length;
            cu += '<div class="jp-sb-biset jp-fl-bis"><div class="jp-sb-bracket">' + en.subs.map(function(sb, k){
              /* v117: A1 / A2 solo en un biset de verdad; las estaciones de unas rondas, un EMOM o un WOD se numeran 01, 02… */
              var idS = s.cod ? s.cod + String.fromCharCode(97 + k) : ((s.rondas || /^(?:emom|every|amrap|fortime|chipper|tabata|onoff|escalera|acumular|continuo)$/.test(s.fmt || '')) ? ('0' + (++n)).slice(-2) : en.letra + (k + 1)), ult = k === nS - 1;      /* v118: la escalera también numera 01, 02 */
              reg.push({ grp: 'b' + idx, gn: nS, idx: 'b' + idx + 's' + k, nombre: sb.nombre, sets: en.rondas, reps: sb.reps, rp: sb.rp && sb.rp.length === en.rondas ? sb.rp : undefined, carga: sb.carga, u: sb.unidad !== 'reps' ? sb.unidad : '', rir: sb.rir, r: ult ? (rest || -1) : -1, tec: '', uni: sb.uni, modo: sb.modo, lb: 'Ronda' });
              return '<div class="jp-sb-subex-resumen" data-rest-sec="' + (ult ? rest : 0) + '"><div class="jp-sb-subex-head"><span class="jp-sb-letra">' + h(idS) + '</span><span class="jp-sb-subex-tit">' + nom(sb.nombre) + '</span>' + cambio('b' + idx + 's' + k, sb.nombre, sb.cambio) + '</div>' +
                (sb.y.cant && sb.y.cant.v && !(sb.rp && s.esquema) ? '<div class="jp-fl-q">' + cantHtml(sb.y) + '</div>' : '') + detalle(sb.y) + '</div>';
            }).join('') + '</div></div>';
          }
        });
        var pausas = hechas.some(function(o){ return o.en.junta; }) ? [] : s.filas.filter(function(z){ return z.k === 'desc'; });
        if(pausas.length){ var z0 = pausas[0], v0 = z0.cant && z0.cant.v ? ' de ' + h(z0.cant.v.replace(/(\d)(s|min)\b/i, '$1 $2')) : ''; cu += '<p class="jp-fl-pausa">' + (pausas.length > 1 ? 'Descanso' + v0 + ' después de cada ejercicio' : (z0.et ? h(z0.et) + ': descanso' : 'Descanso') + v0 + (z0.nota ? ' · ' + notaDesc(z0) : '')) + '</p>'; }
      } else if(s.filas.length){
        cu += '<ol class="jp-fl-l">' + s.filas.map(function(y){
          if(y.k === 'desc') return '<li class="jp-fl-r jp-fl-r0">' + (y.et ? '<em>' + h(y.et) + '</em>' : '') + '<div class="jp-fl-n"><span>Descanso' + (y.cant && y.cant.v ? ' ' + h(y.cant.v) : '') + '</span>' + (y.nota ? '<div class="jp-fl-det"><span>' + notaDesc(y) + '</span></div>' : '') + '</div></li>';
          if(!y.nombre) return '<li class="jp-fl-r"><div class="jp-fl-n"><span>' + h(f.lineas[y.l].trim()) + '</span></div></li>';
          var c = y.tipo === 'onoff' ? '' : cantHtml(y);
          return '<li class="jp-fl-r' + (y.tipo === 'complejo' ? ' jp-fl-cx' : '') + '">' + (y.et ? '<em>' + h(y.et) + '</em>' : '') + '<div class="jp-fl-n"><span>' + nom(may(y.nombre.v)) + '</span>' + detalle(y) + '</div>' + (c ? '<div class="jp-fl-q">' + c + '</div>' : '') + '</li>';
        }).join('') + '</ol>';
      }
      if(s.rest && !s.rest.enTexto && s.rest.a) cu += '<div class="jp-fl-rest" data-rest-sec="' + s.rest.a + '"><span>' + h(s.restNota ? may(s.restNota.replace(/^e\/\s*sets?$/i, 'entre series').replace(/\bsets\b/i, 'series')) : 'Entre rondas') + '</span>' + (x.descanso ? x.descanso(s.rest.a, s.rest.t.v.replace(/\s*segundos?/i, ' s').replace(/\s*minutos?/i, ' min')) : '') + '</div>';
      out += '<section class="jp-fl" data-fmt="' + h(s.fmt || 'lista') + '">' + cabecera(s, md) + cu + textos(s, ['penal', 'nota'], f) + '</section>';
    });
    /* el nombre del bloque va arriba: acá no lo repite ningún ejercicio */
    var tb = String((cx.block && cx.block.title) || '').replace(/\s*\((?!\s*(?:opcional|optional)\s*\))[^()]*\)\s*$/i, '').trim();      /* v118: «(opcional)» se conserva en el título */ if(tb && !cx.calor) out = '<h3 class="jp-fl-tit">' + h(tb) + '</h3>' + out;
    if(wod && x.registroWod) out += x.registroWod(cx.block, cx.w, cx.d, f);
    out += cx.calor ? '' : previasHtml(cx.block, cx.w, cx.d);
    return { html: out, reg: reg };
  }
  /* avance de un acumulado: suma de los cortes ya hechos contra el objetivo */
  function hecho(filasM){ var t = 0; filasM.forEach(function(f){ if(f.done) t += parseFloat(String(f.rp).replace(',', '.')) || 0; }); return t; }
  function falta(meta, filasM){ return Math.max(0, meta.n - hecho(filasM)); }
  function faltaTxt(meta, filasM){ var q = falta(meta, filasM); return q ? 'te faltan ' + (meta.t ? reloj(q) + ' (' + Math.round(q) + ' s)' : Math.round(q)) + ' para el objetivo' : 'objetivo cumplido'; }
  function avance(meta, filasM){
    var t = hecho(filasM);
    var pc = Math.min(100, Math.round(t / Math.max(1, meta.n) * 100)), fm = function(n){ return meta.t ? reloj(n) : String(Math.round(n)); };
    return '<div class="jp-fl-av' + (pc >= 100 ? ' ok' : '') + '" role="progressbar" aria-label="Avance del acumulado" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pc + '"><div><i style="width:' + pc + '%"></i></div><span>' + (pc >= 100 ? 'Objetivo cumplido · ' + fm(t) : 'Llevás <b>' + fm(t) + '</b> de ' + fm(meta.n)) + '</span></div>';
  }
  window.jpLibre = { leer: leer, entradas: entradas, filas: filas, modo: modo, avance: avance, falta: falta, faltaTxt: faltaTxt, reloj: cfgReloj, previas: previas, previasHtml: previasHtml, sueltasHtml: sueltasHtml, conAntes: conAntes };
})();
