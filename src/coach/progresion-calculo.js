/* =========================================================
   v86 · PROGRESIÓN S1–S4 POR RPE Y % + LECTURA DE CARGAS DEL ALUMNO · cálculo (sin pantalla: la ventana está en builder-progresion.js)
   CRITERIO
     · Esfuerzo: S2 llega al tope del rango de S1, S3 suma un punto (RPE 9; 9-10 solo en aislamiento y máquinas; posturales y core nunca pasan de 9) y S4 descarga a RPE 6-7.
     · Reps: si el esfuerzo sube, las reps bajan un poco (más en rangos altos, casi nada en fuerza); la descarga vuelve a las reps de S1 con menos series (−1 hasta 3 series, ~40 % menos desde 4).
     · %: Epley con las reps en reserva: % = 1 / (1 + (reps + RIR) / 30), RIR = 10 − RPE, redondeado a 2,5. Es «exacto» solo con una serie de 1 rep a RPE 10; el resto es «estimado».
   SEGURIDAD: leer y calcular nunca escribe. Una semana con su propia dosis es del coach («tuya»): solo cambia si el coach la marca. aplicar() escribe con jpEscribirSemana (formato de siempre).
   API: window.JPX = { leerReporte, rm, pct, kilos, esfuerzo, reps, linea, ondular, filas, aplicar, marca, dosis }.
   ========================================================= */
(function(){
  'use strict';
  if(window.JPX) return;
  function num(x){ return parseFloat(String(x).replace(',', '.')); }
  function cm(n){ return String(Math.round(n * 100) / 100).replace('.', ','); }
  function rango(a, b){ return a === b ? cm(a) : cm(a) + '-' + cm(b); }

  /* ---------- 1 · cuentas ---------- */
  /* 1RM estimado de una serie: kg × (1 + (reps + RIR) / 30). Sin RPE se toma como serie al máximo: da un 1RM prudente, nunca inflado */
  function rm(kg, reps, rpe){ var n = reps + (rpe ? Math.max(0, 10 - rpe) : 0); return !(kg > 0) || !(reps > 0) ? 0 : n <= 1 ? kg : kg * (1 + n / 30); }
  function pct(reps, rpe){ var n = reps + Math.max(0, 10 - rpe); return n <= 1 ? 100 : 100 / (1 + n / 30); }
  function p25(x){ return Math.round(x / 2.5) * 2.5; }
  function kilos(x){ var p = x < 20 ? 1 : 2.5; return Math.max(p, Math.round(x / p) * p); }
  function tipo(nombre){
    var n = String(nombre || '');
    if(JP_RX_POSTURAL.test(n) || /\bcore\b|abdominal|crunch/i.test(n)) return 'postural';
    return /curl|extensi[oó]n|elevaci|apertura|vuelo|polea|m[aá]quina|cable|crucifijo|patada|abducc|aducc|gemelo|pantorrilla|prensa|pec\s*deck|pullover|tr[ií]ceps|b[ií]ceps|hack/i.test(n) ? 'aislado' : 'basico';
  }
  /* RPE de la semana wk (1 = S2, 2 = S3, 3 = S4) desde el de S1 */
  function esfuerzo(lo, hi, tp, wk){
    var tope = tp === 'postural' ? 9 : 10, q = function(x){ return Math.min(tope, x); };
    if(wk === 3) return lo >= 7 ? [6, 7] : [Math.max(4, lo - 1), Math.max(4, Math.min(6, hi - 1))];
    if(wk === 1) return hi > lo ? [q(hi), q(hi)] : [q(lo), q(lo >= 9 ? lo : lo + 1)];
    var a = hi + (hi >= 9 ? 0 : 1);
    return [q(a), q(tp === 'aislado' || hi >= 9 ? Math.max(a, 10) : a)];
  }
  function repsDe(lo, hi, wk, tp){
    if(!wk || wk === 3 || tp === 'postural') return [lo, hi];
    var a = lo, b = hi;
    if(wk === 1){ if(hi >= 12) b = hi - 2; else if(hi > 6) b = hi - 1; }
    else if(hi >= 12){ a = lo - 2; b = hi - 3; }
    else if(hi > 6){ a = lo - 2; b = hi - 2; }
    else if(hi > 2){ a = lo - 1; b = hi - 1; }
    b = Math.max(1, b); a = lo === hi ? b : Math.max(1, Math.min(a, b));
    return [a, b];
  }

  /* ---------- 2 · un renglón de dosis en otra semana ---------- */
  function leer(L){ return window.JPL.leer(L); }
  function poner(L, t, v){ return L.slice(0, t.s) + v + L.slice(t.e); }
  function insertar(L, o, v){
    var f;
    if(o.rir && v.indexOf('%') > 0) f = o.rir.e; else if(o.tempo) f = o.tempo.e;
    else { f = L.indexOf('|', o.d.fin); if(f < 0) f = o.rest ? o.d.fin : L.length; f = L.slice(0, f).replace(/\s+$/, '').length; }
    var cola = L.slice(f).trim(); return L.slice(0, f) + ' | ' + v + (cola ? ' ' + (/^\|/.test(cola) ? '' : '| ') + cola : '');
  }
  function efecto(o, base){
    if(!o.rir) return { lo: base[0], hi: base[1], u: '' };
    var v = o.rir.v.replace('+', '').split(/\s*[-–]\s*/).map(num); if(o.rir.u === 'RIR') v = v.map(function(x){ return 10 - x; });
    v.sort(function(a, b){ return a - b; }); return { lo: v[0], hi: v[v.length - 1], u: o.rir.u };
  }
  /* modo: auto (respeta lo que usa S1), rpe, rpepct. piso: RIR mínimo en S2 y S3. base = RPE de S1 si el renglón no lo dice. soloEscrito: no agrega nada que S1 no traiga (lo usa «Ondular») */
  function linea(L, nombre, wk, op){
    op = op || {}; var o = leer(L); if(o.k !== 'dosis') return L;
    var modo = op.modo || 'auto', tp = tipo(nombre), s1 = efecto(o, op.base || [7, 8]), e = wk ? esfuerzo(s1.lo, s1.hi, tp, wk) : [s1.lo, s1.hi], out = L, d = o.d;
    var inter = op.piso === '1-2', min = inter ? 1 : op.piso;      /* v99: '1-2' = básico de una jp26 intermedia */
    if(min && (wk === 1 || wk === 2)) e = e.map(function(x){ return Math.min(x, 10 - min); });      /* v94: bloques por nivel, nunca por debajo de RIR 1 */
    var rr = d.tramos || !d.reps ? null : /^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(d.reps.v), lo = rr ? +rr[1] : 0, hi = rr ? +(rr[2] || rr[1]) : 0, r = rr ? repsDe(lo, hi, wk, tp) : null;
    var hayPct = !!(o.carga && /%/.test(o.carga.v)), quierePct = hayPct || (modo === 'rpepct' && rr && tp !== 'postural');
    var f1 = rr ? pct((lo + hi) / 2, (s1.lo + s1.hi) / 2) : 0, fk = r ? pct((r[0] + r[1]) / 2, (e[0] + e[1]) / 2) : 0;
    if(wk === 3 && !rr) out = ondularLineaSportsBase(out.replace(/\brir\b/ig, 'R\u0001R'), 3).replace(/R\u0001R/g, 'RIR');      /* tramos, escaleras y tiempo: sale una serie, como siempre */
    else if(wk){
      if(r) out = poner(out, d.reps, r[0] === r[1] ? String(r[0]) : r[0] + '-' + r[1]);
      if(wk === 3 && d.sets) out = poner(out, d.sets, String(+d.sets.v <= 3 ? Math.max(1, +d.sets.v - 1) : Math.round(+d.sets.v * 0.6)));
    }
    /* esfuerzo: en la unidad que ya usa el renglón; si no dice nada, RPE (en «auto» no se agrega cuando S1 va solo con %) */
    o = leer(out); if(o.k !== 'dosis') return L;
    if(o.rir && s1.u === 'RIR' && modo !== 'auto') out = out.slice(0, o.rir.ini) + 'RPE ' + rango(e[0], e[1]) + out.slice(o.rir.e);
    else if(o.rir && s1.u === 'RIR'){
      if(wk){ var q = wk === 3 ? [3, 4] : jpRirSemana(10 - s1.hi, 10 - s1.lo, wk); if((tp === 'postural' || min) && q[0] < 1) q = [1, Math.max(1, q[1])]; if(inter && wk !== 3 && tp !== 'postural') q = jpRirBasicoInter(q[0], q[1], 10 - s1.lo); out = poner(out, o.rir, rango(q[0], q[1])); }
    }
    else if(o.rir){ if(wk) out = poner(out, o.rir, rango(e[0], e[1])); }
    else if(!o.rirTexto && !op.soloEscrito && (wk || modo !== 'auto') && !(modo === 'auto' && hayPct)) out = insertar(out, o, 'RPE ' + rango(e[0], e[1]));
    /* %: si S1 trae uno, se mueve desde ese valor; si no, sale de las reps y el RPE */
    if(quierePct && fk){
      var pS1 = hayPct ? o.carga.v.replace('%', '').split(/\s*[-–]\s*/).map(num) : null;
      var des = pS1 ? pS1.map(function(x){ var y = x + fk - f1; return wk === 3 ? Math.min(y, x - 10) : x < 90 ? Math.max(y, x + 2.5 * wk) : y; }) : [wk === 3 ? Math.min(fk, f1 - 10) : fk];
      var tx = des.map(function(x){ return Math.max(30, Math.min(100, p25(x))); }); tx = rango(tx[0], tx[tx.length - 1]) + '%';
      o = leer(out); if(o.k !== 'dosis') return out;
      if(!hayPct) out = insertar(out, o, tx); else if(wk && o.carga) out = poner(out, o.carga, tx);
    }
    /* kilos escritos en S1: acompañan con la misma relación */
    if(wk && fk && f1) out = out.replace(/([|@]\s*)(\d+(?:[.,]\d+)?)(\s*kgs?\b)/i, function(m, a, b, c){ return a + cm(kilos(num(b) * (wk === 3 ? Math.min(fk / f1, 0.88) : fk / f1))) + c; });
    return out;
  }
  /* «Ondular mesociclo»: los renglones escritos con RPE o % también progresan (los de RIR siguen con la regla de siempre). null = no es de esos */
  function ondular(L, nombre, wk, piso){
    if(/\brir\s*\d/i.test(L) || !/\brpe\s*[:=]?\s*\d|[|@]\s*\d[\d.,\s–-]*%/i.test(L)) return null;
    var o = leer(L); return o.k === 'dosis' && (o.rir || o.carga) ? linea(L, nombre, wk, { soloEscrito: true, piso: piso }) : null;
  }

  /* ---------- 3 · lo que mandó el alumno ---------- */
  var U = '(?:kgs?|kilos?|k|lbs?|libras?)(?![a-záéíóúñ])', N = '\\d+(?:[.,]\\d+)?';
  var RX_INI = new RegExp(N + '\\s*' + U + '|' + N + '\\s*[x×*]\\s*\\d', 'i');
  var RX_SEP = new RegExp('(?:[;/]|,\\s+|\\s+y\\s+|\\s+luego\\s+)(?=' + N + '\\s*(?:' + U + '|[x×*]))', 'i');
  var RX_SRK = new RegExp('(\\d+)\\s*[x×]\\s*(\\d+)\\s*(?:reps?|repeticiones)?\\s*(?:[x×@:]|con|a|de|-)\\s*(' + N + ')\\s*(' + U + ')', 'i');
  var RX_KG = new RegExp('(' + N + ')\\s*(' + U + ')', 'i'), RX_KXR = new RegExp('(' + N + ')\\s*[x×*]\\s*(\\d+)(?:\\s*[x×]\\s*(\\d+))?');
  function aKg(v, u){ v = num(v); return /^l/i.test(u || '') ? v * 0.4536 : v; }
  function seriesDe(t){
    var out = [], rpe = null, m;
    if((m = /(?:\brpe\s*[:=]?\s*|@\s*)(\d+(?:[.,]5)?)(?:\s*[-–]\s*(\d+(?:[.,]5)?))?(?!\s*(?:kg|%|[\d.,]))/i.exec(t)) && num(m[1]) >= 4 && num(m[1]) <= 10){ rpe = m[2] ? (num(m[1]) + num(m[2])) / 2 : num(m[1]); t = t.replace(m[0], ' '); }
    else if((m = /\brir\s*[:=]?\s*(\d+(?:[.,]5)?)(?:\s*[-–]\s*(\d+))?/i.exec(t))){ rpe = 10 - (m[2] ? (num(m[1]) + num(m[2])) / 2 : num(m[1])); t = t.replace(m[0], ' '); }
    var rep = /\((\d+)\s*(?:series?|rondas?|sets?)\)/i.exec(t), veces = rep ? +rep[1] : 1; t = t.replace(/\([^()]*\)/g, ' ').replace(/·\s*top\s*set/i, ' ');
    t.split(RX_SEP).forEach(function(p){
      var a, b, kg, n = veces, reps = [];
      if((a = RX_SRK.exec(p))){ n = +a[1]; reps = [+a[2]]; kg = aKg(a[3], a[4]); }                    /* 4x8 con 80 kg */
      else if((a = RX_KG.exec(p))){
        kg = aKg(a[1], a[2]); var tras = p.slice(a.index + a[0].length).trim(), q = p.slice(0, a.index) + ' ' + tras;
        if((b = /^[x×*]\s*(\d+)(?:\s*(?:reps?)?\s*[x×]\s*(\d+))?/i.exec(tras))){ reps = [+b[1]]; if(b[2]) n = +b[2]; }      /* 80 kg x 8 (x 3) */
        else if((b = /(\d+)\s*(?:[x×]|(?:series?|sets?)\s*(?:de|x)?)\s*(\d+)/i.exec(q))){ n = +b[1]; reps = [+b[2]]; }        /* 80 kg 4x8 */
        else reps = (q.match(/\d+/g) || []).map(Number);                                              /* 60 kg 10, 10, 9 */
      }
      else if((a = RX_KXR.exec(p)) && num(a[1]) >= 15 && num(a[1]) > +a[2]){ kg = num(a[1]); reps = [+a[2]]; if(a[3]) n = +a[3]; }      /* 100x5 */
      if(kg > 0) reps.forEach(function(r){ if(r > 0 && r <= 50) out.push({ kg: Math.round(kg * 100) / 100, reps: r, rpe: rpe, n: Math.min(12, Math.max(1, n)) }); });
    });
    return out;
  }
  function leerReporte(texto){
    var ej = [], act = null, res = { ejercicios: [], sinLeer: [], rpeSesion: null, nota: '' }, LET = /[A-Za-zÁÉÍÓÚáéíóúñÑ]{3}/;
    function abrir(nom){ act = null; ej.forEach(function(e){ if(normEx(e.nombre) === normEx(nom)) act = e; }); if(!act) ej.push(act = { nombre: nom, series: [] }); }
    String(texto || '').split(/\r?\n/).forEach(function(raw){
      var t = raw.replace(/[*_]/g, '').replace(/^[^A-Za-zÁÉÍÓÚáéíóúñÑ0-9]+/, '').trim(), m; if(!t) return;
      if((m = /rpe\s+de\s+la\s+sesi[oó]n\s*:?\s*(\d+(?:[.,]5)?)/i.exec(t))){ res.rpeSesion = num(m[1]); return; }
      if((m = /^(?:feedback|notas?|comentarios?|sensaciones)[^:]*:\s*(.+)$/i.exec(t))){ res.nota += (res.nota ? ' · ' : '') + m[1].replace(/^"|"$/g, ''); return; }
      if(/^(?:reporte de|atleta|tonelaje|series totales|tiempo|m[eé]tricas|registro de|myo-?reps|rpe de la|d[ií]a\s*\d|coach jp|\(sin series)/i.test(t)) return;
      t = t.replace(/^(?:serie|set)\s*\d+\s*[:.)-]\s*/i, '').replace(/^r\d+\s*·\s*/i, '').replace(/^[A-F]\d+\s*[.):·-]?\s+(?=[A-Za-zÁÉÍÓÚáéíóúñÑ])/i, '').replace(/^\d{1,2}[.)]\s+(?=[A-Za-zÁÉÍÓÚáéíóúñÑ])/, '');
      var i = t.search(RX_INI), nom = (i < 0 ? '' : t.slice(0, i)).replace(/\b(?:hice|con|de|a|en)\s*$/i, '').replace(/[\s:–—|,(-]+$/, '').trim(), ss = i < 0 ? [] : seriesDe(LET.test(nom) ? t.slice(i) : t);
      if(LET.test(nom) && ss.length) abrir(nom);
      if(ss.length && act){ act.series = act.series.concat(ss); return; }
      if(i < 0 && LET.test(t) && t.length <= 80 && !/[.!?]$/.test(t)){ abrir(t.replace(/\s*:\s*$/, '')); return; }
      res.sinLeer.push(raw.trim());
    });
    ej.forEach(function(e){
      if(!e.series.length){ res.sinLeer.push(e.nombre); return; }
      var c = e.series.filter(function(s){ return s.reps <= 12; }); if(!c.length) c = e.series;
      e.mejor = c.reduce(function(a, s){ return !a || rm(s.kg, s.reps, s.rpe) > rm(a.kg, a.reps, a.rpe) ? s : a; }, null);
      e.rm = rm(e.mejor.kg, e.mejor.reps, e.mejor.rpe);
      e.conf = e.mejor.reps === 1 && e.mejor.rpe === 10 ? 'exacto' : e.mejor.reps > 12 ? 'orientativo' : 'estimado';
      res.ejercicios.push(e);
    });
    return res;
  }

  /* ---------- 4 · 1RM de un ejercicio del plan: primero el reporte pegado, después la ficha ---------- */
  var VAR = /bulgar|inclin|declin|ruman|frontal|sumo|goblet|hack|unilateral|mancuern|smith|maquina|polea|cerrad|pausa|deficit|split|zancada|una pierna|sentad[oa]|arrodill|pendlay|invertid|hexagonal|militar/g;
  function variantes(t){ return (normEx(t).match(VAR) || []).sort().join(' '); }
  /* 3 = el mismo movimiento · 2 = uno contiene al otro sin cambiar la variante («Sentadilla» no le presta su marca a «Sentadilla búlgara») */
  function iguales(a, b){
    var G = window.CoachGenSesion, E = window.jpImportarEnSemana, x = E ? E.norma(a) : normEx(a), y = E ? E.norma(b) : normEx(b); if(!x || !y) return 0;
    if(x === y || (G && G.nucleo && G.nucleo(a) && G.nucleo(a) === G.nucleo(b))) return 3;
    if(variantes(a) !== variantes(b)) return 0;
    var p = x.split(' '), q = y.split(' '), c = p.length < q.length ? p : q, l = c === p ? q : p;
    return c.join('').length >= 4 && c.every(function(w){ return l.indexOf(w) >= 0; }) ? 2 : 0;
  }
  function marca(ath, nombre, rep){
    var m = null, p = 0;
    ((rep && rep.ejercicios) || []).forEach(function(e){ var q = iguales(e.nombre, nombre); if(q > p){ p = q; m = { rm: e.rm, de: 'reporte', conf: e.conf, s: e.mejor, nombre: e.nombre }; } });
    if(m) return m;
    ((ath && ath.marcas) || []).forEach(function(x){
      var q = iguales(x.nombre, nombre), r = parseInt(x.reps, 10) || 1, v = rm(num(x.kg), r, 10);
      if(q >= 2 && v > 0 && (q > p || (q === p && v > m.rm))){ p = q; m = { rm: v, de: 'ficha', conf: r === 1 ? 'exacto' : 'estimado', s: { kg: num(x.kg), reps: r }, nombre: x.nombre }; }
    });
    return m;
  }
  /* «5x5 | 75%» → «5x5 | 75% (80 kg)» para la app del alumno cuando hay marca (se calcula al exportar: el plan guardado no cambia) */
  function conKilos(L, nombre, ath){
    if(!/%/.test(L) || /\bkgs?\b/i.test(L)) return L; var o = leer(L); if(o.k !== 'dosis' || !o.carga || !/%/.test(o.carga.v)) return L;
    var m = marca(ath, nombre, null); if(!m) return L;
    var ps = o.carga.v.replace('%', '').split(/\s*[-–]\s*/).map(num);
    return L.slice(0, o.carga.e) + ' (' + rango(kilos(m.rm * ps[0] / 100), kilos(m.rm * ps[ps.length - 1] / 100)) + ' kg)' + L.slice(o.carga.e);
  }
  function lineasConKilos(ls, titulo, ath){
    if(!ath || !(ath.marcas || []).length || !Array.isArray(ls) || !ls.some(function(l){ return /%/.test(String(l)); })) return ls;
    var out = ls.slice(); dosisDe(ls).forEach(function(f){ out[f.l] = conKilos(String(ls[f.l]), f.nombre || titulo, ath); }); return out;
  }

  /* ---------- 5 · filas del día: un ejercicio con su dosis en cada semana ---------- */
  function rpeMeso(p){ var m = /RPE\s*(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?/i.exec(String(((p && p.meso && p.meso[0]) || {}).rpe || '')); return m ? [num(m[1]), num(m[2] || m[1])] : [7, 8]; }
  function dosisDe(ls){ var g = [], out = []; try{ g = window.JPL.grupos(ls.map(String)); }catch(e){} g.forEach(function(x){ if(x.k === 'ej') x.filas.forEach(function(f){ out.push({ l: f.l, o: f.o, nombre: x.nombre ? x.nombre.v : '' }); }); }); return out; }
  function inicio(o){ return (o.d.tramos ? o.d.tramos[0].sets : (o.d.sets || o.d.reps)).s; }
  function filas(p, di, op){
    op = op || {}; var d = p.dias[di], out = [], base = rpeMeso(p), nW = Math.min(4, (p.meso || []).length || 4);
    ((d && d.bloques) || []).forEach(function(b){
      if(!b || b.tipo !== 'list' || !b.sportsPizarra || !Array.isArray(b.items) || jpBloqueSinOndular(b)) return;
      var ls = jpLineasSemana(b.items); try{ if(jpFormatoBloque(ls, b.titulo || '').libre) return; }catch(e){}
      var s1 = dosisDe(ls), pisoB = window.jpPisoRir ? window.jpPisoRir(b, p) : 0;
      s1.forEach(function(f, i){
        var nom = f.nombre || String(b.titulo || '').replace(/^[^–]{3,30}\s–\s/, '').replace(/\s*\(\d+\s*min\)\s*$/i, '');
        var ini = inicio(f.o), L1 = ls[f.l], r = { b: b.id, di: di, i: i, nombre: nom, celdas: [] }, piso = window.jpPisoLinea ? window.jpPisoLinea(pisoB, nom, '') : pisoB;
        for(var k = 0; k < nW; k++){
          var sug = linea(L1, nom, k, { modo: op.modo, base: base, piso: piso }), cel = { k: k, sug: sug.slice(ini), actual: sug.slice(ini), est: 'sug' };
          if(k === 0){ cel.actual = L1.slice(ini); cel.est = sug === L1 ? 'base' : 'suma'; }
          else if(jpSemanaPropia(b, k)){
            var lk = jpLineasSemana(b.weekItems[k]), w = dosisDe(lk), c = w.length === s1.length ? w[i] : w.filter(function(x){ return normEx(x.nombre) === normEx(f.nombre); })[0];
            if(!c){ cel.actual = ''; cel.est = 'otra'; }
            else { var tx = lk[c.l].slice(inicio(c.o)); if(tx !== L1.slice(ini)){ cel.est = 'tuya'; cel.actual = tx; } }
          }
          r.celdas.push(cel);
        }
        out.push(r);
      });
    });
    return out;
  }
  /* cambios: [{ di, b, i, k, texto }] → escribe solo esas semanas; devuelve cuántas dosis cambió */
  function aplicar(p, cambios){
    var n = 0, porB = {};
    cambios.slice().sort(function(x, y){ return y.k - x.k; }).forEach(function(c){ var q = c.di + '|' + c.b + '|' + c.k; (porB[q] = porB[q] || []).push(c); });      /* S1 al final: no arrastra a las semanas que se escriben acá */
    Object.keys(porB).forEach(function(q){
      var cs = porB[q], k = cs[0].k, b = (p.dias[cs[0].di].bloques || []).filter(function(x){ return x.id === cs[0].b; })[0]; if(!b) return;
      var ls = jpLineasSemana(jpItemsSemana(b, k)).slice(), ds = dosisDe(ls), hizo = 0;
      cs.forEach(function(c){
        var f = ds[c.i], tx = String(c.texto || '').replace(/\s*\n\s*/g, ' ').trim(); if(!f || !tx) return;
        var L = ls[f.l].slice(0, inicio(f.o)) + tx; if(leer(L).k !== 'dosis' || L === ls[f.l]) return; ls[f.l] = L; hizo++;
      });
      if(hizo && jpEscribirSemana(b, k, ls)) n += hizo;
    });
    return n;
  }
  window.JPX = { leerReporte: leerReporte, rm: rm, pct: pct, kilos: kilos, esfuerzo: esfuerzo, reps: repsDe, tipo: tipo, linea: linea, ondular: ondular, efecto: efecto, leer: leer, filas: filas, aplicar: aplicar, marca: marca, conKilos: conKilos, lineasConKilos: lineasConKilos, dosis: dosisDe, rango: rango, num: num, cm: cm };
})();
