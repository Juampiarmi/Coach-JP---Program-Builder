/* ============================================================
   LECTORES DEL CONTRATO (Fase 0) · adaptadores y comparador
   Cada adaptador llama al lector REAL (no hay copias de su código) y lleva la salida a una forma común:
     clásico  { ej: [{ cod, nombre, series, reps, u, esf, escala, pct, kg, tempo, rest, lado }], rest (de la ronda) }
     abierto  { secs: [{ fmt, cada, min, rondas, cap, on, off, rest, ratio, meta, esquema, cargas, ej: [{ nombre, q }] }] }
   Un campo ausente (undefined) = «ese lector no tiene dónde ponerlo»; '' = «tiene el campo y lo dejó vacío».
   Estados por campo: igual · distinto · vacio (lo pierde) · texto (lo conserva como texto suelto, sin interpretarlo) · nocubre
   Solo lectura: no escribe en el plan, ni en S, ni en localStorage.
   ============================================================ */
(function(){
  var X = {};
  /* ---------- normalización ---------- */
  function plano(t){ return String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }
  function nombre(t){
    var s = String(t == null ? '' : t).replace(/^\s*[-–•*]\s*/, '').replace(/^\s*[A-F]\d{1,2}\s*[.):]\s*/i, '').replace(/\s*[:–—-]\s*$/, '');
    return plano(s.replace(/\s*\([^()]*\)\s*$/, ''));
  }
  function n(x){ return String(parseFloat(String(x).replace(',', '.'))); }
  function rango(v){ var m = String(v == null ? '' : v).replace(/~/g, '').match(/\d+(?:[.,]\d+)?/g); return !m ? '' : m.length > 1 && n(m[0]) !== n(m[1]) ? n(m[0]) + '-' + n(m[1]) : n(m[0]); }
  function reps(v){ v = plano(v).replace(/[–—]/g, '-').replace(/\s*(?:reps?|repeticiones)\b\.?/g, ''); if(/fallo|max/.test(v)) return 'fallo'; return v.replace(/\s*-\s*/g, '-').replace(/\s+(?:y|a)\s+|,\s*/g, '-').replace(/(\d)\s*(?:s|seg|segundos|min|minutos|m|mts|metros|km|cal)\b/g, '$1').trim(); }
  function unidad(v, u){ var t = plano(u || (String(v || '').match(/[a-z]+\.?\s*$/i) || [''])[0]); if(/^s(?:eg\w*)?$/.test(t)) return 's'; if(/^min/.test(t)) return 'min'; if(/^km/.test(t)) return 'km'; if(/^(?:m|mts?|metros)$/.test(t)) return 'm'; if(/^cal/.test(t)) return 'cal'; return 'reps'; }
  /* esfuerzo: se compara en una sola escala (repeticiones en reserva); la escala escrita se compara aparte */
  function aRir(v, esc){ var r = rango(v); if(!r || esc !== 'RPE') return r; return r.split('-').map(function(x){ return 10 - parseFloat(x); }).sort(function(a, b){ return a - b; }).join('-'); }
  /* varios tramos → reps distintas en orden: 1x8 + 1x6 + 2x8-10 → 8/6/8-10 */
  function mismas(a, b){ var u = function(x){ var p = x.split('/'); if(p.length === 1 && x.split('-').length > 2) p = x.split('-'); return p.filter(function(y, i){ return p.indexOf(y) === i; }).join('-'); }; return a === b || u(a) === u(b); }      /* 12/10/8/6 y 12-10-8-6 son lo mismo */
  function unir(a){ return a.map(reps).filter(function(x, i, z){ return z.indexOf(x) === i; }).join('/'); }
  function seg(o){ return !o ? '' : o.b && o.b !== o.a ? o.a + '-' + o.b : String(o.a); }
  function enTexto(txt, oro, campo){      /* ¿el dato quedó como texto suelto? */
    var t = plano(txt).replace(/,/g, '.'); if(!t) return false;
    if(campo === 'esf' || campo === 'escala') return /\b(?:rpe|rir)\b/.test(t);
    if(campo === 'pct') return /%/.test(t); if(campo === 'kg') return /\bkg\b/.test(t); if(campo === 'rest') return /\b(?:rest|descanso)\b/.test(t);
    if(campo === 'tempo') return /\btempo\b/.test(t); if(campo === 'lado') return /por lado|por pierna|por brazo/.test(t);
    return false;
  }
  X.norm = { nombre: nombre, reps: reps, rango: rango, aRir: aRir };

  /* ---------- lo anotado a mano → forma común ---------- */
  X.oro = function(c){
    var o = c.oro, rst = function(r){ return r == null ? '' : Array.isArray(r) ? r.join('-') : String(r); };
    if(o.f || o.fs) return { secs: (o.fs || [o.f]).map(function(s){
      return { puente: !!s.puente, fmt: s.fmt || '', cada: s.cada ? String(s.cada) : '', min: s.min || '', rondas: s.rondas || '', cap: s.cap || '', on: s.on ? String(s.on) : '', off: s.off ? String(s.off) : '', rest: rst(s.rest), ratio: s.ratio || '', meta: plano(s.meta), esquema: s.esquema || '',
        cargas: (s.cargas || []).join(' '), ej: (s.ej || []).map(function(e){ return { nombre: nombre(e.n), q: reps(e.q || ''), u: e.q ? unidad(e.q) : '' }; }) };
    }) };
    return { rest: rst(o.rest), texto: !!o.texto, ej: o.ej.map(function(e){
      if(!e.t) return { cod: e.c || '', nombre: nombre(e.n), q: reps(e.q), lado: e.lado ? 'si' : '', l: e.l };
      return { cod: e.c || '', nombre: nombre(e.n), series: String(e.t.reduce(function(a, t){ return a + t[0]; }, 0)), reps: e.esc ? e.esc : unir(e.t.map(function(t){ return t[1]; })), u: e.u || 'reps',
        esf: e.rpe ? aRir(e.rpe, 'RPE') : e.rir || '', escala: e.rpe ? 'RPE' : e.rir ? 'RIR' : '', pct: e.pct || '', kg: e.kg || '', tempo: e.tempo || '', rest: rst(e.rest), lado: e.lado ? 'si' : '', l: e.l };
    }) };
  };

  /* ---------- adaptadores (w = Builder, a = app del alumno) ---------- */
  var bloque = function(c){ return { id: 'contrato', tipo: 'list', sportsPizarra: true, category: 'strength', modalidad: 'hipertrofia', titulo: c.titulo, items: c.items.slice(), tips: '', objective: '' }; };
  function secsDe(F){
    var v = function(t){ return t ? String(t.v) : ''; };
    return F.secciones.map(function(s){
      return { puente: s.k === 'puente', fmt: s.chipper ? 'chipper' : s.fmt || '', cada: s.cada ? String(s.cada) : '', min: rango(v(s.min)), rondas: v(s.rondas), cap: v(s.cap), on: s.on ? String(s.on) : '', off: s.off ? String(s.off) : '', rest: s.rest ? seg(s.rest) : '', ratio: s.ratio || '', meta: plano(v(s.meta)), esquema: v(s.esquema),
        cargas: s.cargas.map(function(x){ return x.t.v; }).join(' '), ej: s.filas.filter(function(y){ return y.k === 'ej' && y.nombre; }).map(function(y){ return { nombre: nombre(y.nombre.v), q: reps(v(y.cant)), u: y.cant ? unidad(y.cant.v) : '' }; }) };
    });
  }
  var ADAP = {};
  /* 1 · jpFormatoBloque (src/shared/formatos.js): formatos abiertos. En un bloque clásico también arma filas, aunque nadie las usa todavía */
  ADAP.formatos = { nombre: 'Lector de formatos', donde: 'src/shared/formatos.js · jpFormatoBloque', usa: 'importador, planilla, PDF, volumen y app del alumno (solo formatos abiertos)', leer: function(w, a, c){
    var F = w.jpFormatoBloque(c.items, c.titulo); return F.libre ? { secs: secsDe(F) } : null;
  } };
  /* 1b · el mismo lector sobre un bloque clásico: nadie lo usa así todavía. Se mide aparte, como candidato a base del modelo de la Fase 1 */
  ADAP.formatosClasico = { nombre: 'Lector de formatos en bloques clásicos', donde: 'src/shared/formatos.js · jpFormatoBloque', usa: 'nadie (candidato para la Fase 1)', candidato: true, leer: function(w, a, c, oro){
    if(oro.secs) return null; var F = w.jpFormatoBloque(c.items, c.titulo); if(F.libre) return { secs: secsDe(F) };
    var ej = []; F.secciones.forEach(function(s){ s.filas.forEach(function(y){ if(y.k !== 'ej') return; if(!y.nombre){ if(ej.length) ej[ej.length - 1].series = String(+ej[ej.length - 1].series + (parseInt(y.sets && y.sets.v, 10) || 0)); return; }
      if(!y.sets && !y.cant) return;
      ej.push({ cod: y.cod || '', nombre: nombre(y.nombre.v), series: y.sets ? y.sets.v : '', reps: y.cant ? reps(y.cant.v) : '', u: y.cant ? unidad(y.cant.v) : 'reps', q: y.cant ? reps(y.cant.v) : '', esf: y.esf ? aRir(y.esf.v, /rpe/i.test(y.esf.v) ? 'RPE' : 'RIR') : '', escala: y.esf ? (/rpe/i.test(y.esf.v) ? 'RPE' : 'RIR') : '', pct: y.carga && /%/.test(y.carga.v) ? rango(y.carga.v) : '', kg: y.carga && /kg/i.test(y.carga.v) ? rango(y.carga.v) : '', tempo: '', lado: y.lado ? 'si' : '', _t: (y.nota || '') + ' ' + (y.detalle || '') }); }); });
    var r0 = F.secciones[0] && F.secciones[0].rest; return { ej: ej, rest: r0 ? seg(r0) : '' };
  } };
  /* 2 · jpDosisCanon: lee UN renglón; se le pasan los renglones de dosis y de descanso de cada ejercicio */
  ADAP.canon = { nombre: 'Lector canónico', donde: 'src/index.src.html · jpDosisCanon', usa: 'importador, auto-formato, ondulación, mesa, volumen y descansos del alumno', porRenglon: true, leer: function(w, a, c, oro){
    if(oro.secs) return null;
    return { porRenglon: true, rest: undefined, ej: oro.ej.map(function(e){
      var o = { nombre: undefined, series: 0, lista: [] };
      e.l.forEach(function(l){ var d = w.jpDosisCanon(c.items[l]); if(d.sets){ o.series += d.sets; o.lista.push(d); } ['rir', 'tempo', 'pct'].forEach(function(k){ if(d[k] && !o[k]) o[k] = d[k]; }); if(d.rpeConv) o.rpe = true; if(d.rest !== undefined) o.rest = d.restLabel ? d.restLabel.replace(/s$/, '') : String(d.rest); o._t = (o._t || '') + ' ' + d.resto; });
      var d0 = o.lista[0], esc = d0 && d0.tramos.length && !/^\d+-\d+$/.test(d0.reps) && d0.reps.split('-').length > 2;
      return { series: o.series ? String(o.series) : '', reps: !d0 ? '' : esc ? d0.reps : o.lista.length > 1 || d0.tramos.length ? unir([].concat.apply([], o.lista.map(function(d){ return d.tramos.length ? d.tramos.map(function(t){ return t.reps; }) : [d.reps]; }))) : reps(d0.reps), u: d0 ? unidad(d0.reps) : '',
        esf: rango(o.rir), escala: o.rir ? (o.rpe ? 'RPE' : 'RIR') : '', pct: rango(o.pct), kg: undefined, tempo: o.tempo || '', rest: o.rest || '', lado: undefined, _t: o._t };
    }) };
  } };
  /* 3 · planilla del Builder (la progresión JPX usa este mismo lector) */
  ADAP.planilla = { nombre: 'Planilla', donde: 'src/coach/builder-planilla.js · JPL.grupos', usa: 'celdas del Builder y progresión RPE / %', leer: function(w, a, c){
    var F = w.JPL.libre(c.items, c.titulo); if(F) return { secs: secsDe(F), porFormatos: true };
    var g = w.JPL.grupos(c.items), ej = [], rest = '';
    g.forEach(function(x){
      if(x.k === 'item'){ ej.push({ cod: '', nombre: nombre(x.o.nombre.v), q: reps(x.o.cant.v.replace(/\s+por lado.*$/i, '')), lado: /por lado/i.test(x.o.cant.v) ? 'si' : '' }); return; }
      if(x.k !== 'ej' || !x.filas.length) return;
      var f = x.filas.map(function(z){ return z.o; }), f0 = f[0], rp = [], s = 0, u = 'reps';
      f.forEach(function(o){ (o.d.tramos || [o.d]).forEach(function(t){ var k = t.sets ? +t.sets.v : t.reps.v.split(/[-–]/).length; s += k; rp.push(t.reps.v); u = unidad(t.reps.v); }); });
      ej.push({ l: x.filas.map(function(z){ return z.l; }).concat(x.rest && !x.rest.dentro ? [x.rest.l] : []), cod: x.cod, nombre: nombre(x.nombre && x.nombre.v), series: String(s), reps: rp.length > 1 ? unir(rp) : reps(rp[0]), u: u, esf: f0.rir ? aRir(f0.rir.v, f0.rir.u) : '', escala: f0.rir ? f0.rir.u : '', pct: f0.carga && /%/.test(f0.carga.v) ? rango(f0.carga.v) : '', kg: f0.carga && /kg/i.test(f0.carga.v) ? rango(f0.carga.v) : '', tempo: f0.tempo ? f0.tempo.v.toUpperCase() : '', rest: x.rest ? seg(x.rest.o.seg) : '', lado: f0.lado ? 'si' : '', _t: f0.extra || '' });
    });
    return { ej: ej, rest: ej.length ? ej[ej.length - 1].rest || '' : '' };
  } };
  /* 4 · formato simple: PDF, WhatsApp y vista simple */
  ADAP.pdf = { nombre: 'PDF / WhatsApp', donde: 'src/coach/builder-formato-simple.js · JPFS.bloque', usa: 'PDF, WhatsApp y vista simple', leer: function(w, a, c){
    var b = w.JPFS.bloque(c.items, c.titulo); if(b.partes) return { secs: secsDe(w.jpFormatoBloque(c.items, c.titulo)), porFormatos: true };
    var ej = b.ejercicios.filter(function(e){ return e.dosis.series || e.cantidad || e.dosis.rest; }).map(function(e){
      var d = e.dosis, t = d.extra.join(' · ') + ' ' + e.notas.join(' · ');
      return { cod: e.tag, nombre: nombre(e.nombre), series: d.series ? String(d.series) : '', reps: / \/ /.test(d.reps) ? unir(d.reps.split(' / ')) : reps(d.reps), u: d.series ? unidad('', d.unidad) : '', q: reps(e.cantidad.replace(/\s+por lado.*$/i, '')), esf: rango(d.rirCorto), escala: d.rirCorto ? 'RIR' : '', pct: /%/.test(d.carga) ? rango(d.carga) : '', kg: /kg/.test(d.carga) ? rango(d.carga) : '', tempo: d.tempo, rest: d.rest ? String(d.rest) : '', lado: d.lado || /por lado/i.test(e.cantidad) ? 'si' : '', _t: t };
    });
    return { ej: ej, rest: b.rest ? String(b.rest) : ej.length ? ej[ej.length - 1].rest : '', sobran: b.ejercicios.length - ej.length };
  } };
  /* 5 · app del alumno */
  ADAP.alumno = { nombre: 'App del alumno', donde: 'src/alumno/js/009 · parsearPizarraSB', usa: 'tarjeta, registro de cargas y descansos del alumno', leer: function(w, a, c){
    var F = a.jpLibre.leer(c.items, c.titulo); if(F) return { secs: secsDe(F), porFormatos: true };
    var en = a.parsearPizarraSB(c.items.slice(), { titulo: c.titulo }), ej = [], rest = '';
    var uno = function(e, nom, s, x){
      if(!e.reps && !(e.tramos || []).length && e.tecnica === 'fallo') e = Object.assign({}, e, { reps: 'fallo' });      /* la app lo muestra como insignia */
      var cg = String(e.carga || ''), kg = /([\d.,-]+)\s*kg/.exec(cg), t = e.tramos && e.tramos.length ? e.tramos : null;
      return { cod: undefined, nombre: nombre(nom), series: s ? String(s) : '', reps: t ? (unir(t.map(function(z){ return z.reps; }))) : reps(e.reps), u: s ? unidad('', e.unidad) : '', esf: rango(String(e.rir || '').replace(/^\s*RIR\s*/i, '')), escala: e.rir ? 'RIR' : '', pct: /%/.test(cg) ? rango(cg.split('%')[0]) : '', kg: kg ? rango(kg[1]) : '', tempo: String(e.tempo || '').toUpperCase(), rest: e.restLabel ? String(e.restLabel).replace(/s$/, '') : e.restSeconds ? String(e.restSeconds) : '', lado: e.unilateral || /lado/i.test(String(e.nota || '')) ? 'si' : '', _t: (e.notas || []).join(' ') + ' ' + (e.nota || '') };
    };
    /* un renglón con números y sin series («Remo ergómetro — 5 min») la app lo muestra como texto: no cuenta como ejercicio mal leído */
    Object.keys(en).forEach(function(k){ if(!/^\d+$/.test(k)) return; var e = en[k];
      if(e.tipo === 'biserie'){ e.subs.forEach(function(s){ ej.push(uno(s, s.nombre, s.sets || e.rondas)); }); rest = e.restLabel ? String(e.restLabel).replace(/s$/, '') : e.restSeconds ? String(e.restSeconds) : ej.length ? ej[ej.length - 1].rest : ''; }
      else if(e.tipo === 'simple' && (e.sets || e.dosisAsignada || !/\d/.test(e.titulo))) ej.push(uno(e, e.titulo, e.sets)); });
    return { ej: ej, rest: rest };
  } };
  /* 6 · editor del Banco */
  ADAP.banco = { nombre: 'Editor del Banco', donde: 'src/coach/banco/21-estructura.js · parsearBloque', usa: 'editor en el lugar, alertas y volumen del Banco', leer: function(w, a, c, oro){
    var m = w.__jpPB.EST.parsearBloque(bloque(c)); if(!m) return { nulo: true };
    return { rest: String(m.rest), ej: m.ex.map(function(e, i){ var lado = /por lado/i.test(e.reps); return { cod: undefined, nombre: nombre(e.etiqueta), series: String(e.sets), reps: reps(e.reps.replace(/\s*por lado.*$/i, '')), u: unidad(e.reps.replace(/\s*por lado.*$/i, '')), esf: rango(e.rir), escala: e.rir ? 'RIR' : '', pct: '', kg: '', tempo: e.tempo.toUpperCase(), rest: i === m.ex.length - 1 ? String(m.rest) : undefined, lado: lado ? 'si' : '', _t: e.extra.join(' · ') }; }) };
  } };
  /* 7 · volumen semanal: solo nombre y series */
  ADAP.volumen = { nombre: 'Volumen semanal', donde: 'src/coach/builder-volumen.js · JPVol.ejerciciosDeBloque', usa: 'series por músculo', leer: function(w, a, c, oro){
    var v = w.JPVol.ejerciciosDeBloque(bloque(c)).map(function(e){ return { nombre: nombre(e.nombre), series: String(e.sets) }; }); return oro.secs ? null : { ej: v, soloVolumen: true };
  } };
  /* 8 · lectura del día: estación, series y reps */
  ADAP.dia = { nombre: 'Lectura del día', donde: 'src/coach/lectura-dia.js · estaciones', usa: 'sugerencias del día', leer: function(w, a, c, oro){
    if(oro.secs) return null;
    return { ej: w.CoachLecturaDia.estaciones(bloque(c)).map(function(e){ var r = String(e.reps || ''); return { cod: e.codigo, nombre: nombre(e.nombre), series: e.sets ? String(e.sets) : '', reps: reps(r.replace(/\s*por lado.*$/i, '')), u: undefined }; }) };
  } };
  X.ADAP = ADAP;

  /* ---------- comparador ---------- */
  var CLASICO = ['cod', 'nombre', 'series', 'reps', 'u', 'esf', 'escala', 'pct', 'kg', 'tempo', 'rest', 'lado', 'q'], SEC = ['fmt', 'cada', 'min', 'rondas', 'cap', 'on', 'off', 'rest', 'ratio', 'meta', 'esquema', 'cargas'];
  X.CAMPOS = { cod: 'estación', nombre: 'nombre', series: 'series', reps: 'reps', u: 'unidad', esf: 'esfuerzo', escala: 'escala RPE / RIR', pct: '%', kg: 'kg', tempo: 'tempo', rest: 'descanso', lado: 'por lado', q: 'cantidad', ejercicios: 'cantidad de ejercicios', nulo: 'no lee el bloque', fmt: 'formato', cada: 'cada cuánto', min: 'minutos', rondas: 'rondas', cap: 'tope', on: 'trabajo', off: 'pausa', ratio: 'descanso relativo', meta: 'objetivo de tiempo', esquema: 'esquema', cargas: 'carga por ronda', secciones: 'partes' };
  X.comparar = function(w, a, c, oro){
    oro = oro || X.oro(c); c.oro = c.oro || {}; var out = [];
    Object.keys(ADAP).forEach(function(k){
      var r, poner = function(campo, est, esp, act, i){ out.push({ caso: c.id, lector: k, campo: campo, i: i == null ? -1 : i, estado: est, esp: esp, act: act }); };
      try{ r = ADAP[k].leer(w, a, c, oro); }catch(e){ poner('nulo', 'distinto', 'lee el bloque', 'error: ' + e.message); return; }
      if(!r){ poner('todo', 'nocubre'); return; }
      if(r.nulo){ poner('nulo', oro.texto || oro.secs || c.oro.lista ? 'nocubre' : 'vacio', 'lee el bloque', 'no lo interpreta'); return; }
      if(oro.secs){
        if(!r.secs){ poner('fmt', 'distinto', oro.secs[0].fmt || 'formato abierto', 'lo lee como series × reps'); return; }
        if(r.secs.length !== oro.secs.length){ poner('secciones', 'distinto', String(oro.secs.length), String(r.secs.length)); return; }
        oro.secs.forEach(function(s, si){ var z = r.secs[si]; SEC.forEach(function(f){ if(s[f] || z[f]) poner(f, s[f] === z[f] ? 'igual' : z[f] ? 'distinto' : 'vacio', s[f], z[f], si); });
          if(s.ej.length !== z.ej.length){ poner('ejercicios', 'distinto', String(s.ej.length), String(z.ej.length), si); return; }
          s.ej.forEach(function(e, i){ ['nombre', 'q', 'u'].forEach(function(f){ if(e[f]) poner(f, e[f] === z.ej[i][f] ? 'igual' : z.ej[i][f] ? 'distinto' : 'vacio', e[f], z.ej[i][f], i); }); }); });
        return;
      }
      if(r.secs){ poner('fmt', 'distinto', 'series × reps', r.secs[0].fmt || 'formato abierto'); return; }
      var lista = !!c.oro.lista;
      if((lista || oro.texto) && /^(?:volumen|dia|alumno)$/.test(k)){ if(r.ej.length) poner('ejercicios', 'distinto', '0', String(r.ej.length)); else poner('todo', 'nocubre'); return; }
      if(r.ej.length !== oro.ej.length){ poner('ejercicios', 'distinto', oro.ej.map(function(e){ return e.nombre; }).join(' + ') || 'ninguno (texto)', r.ej.map(function(e){ return e.nombre || '(sin nombre)'; }).join(' + ') || 'ninguno'); if(r.ej.length < oro.ej.length) return; }
      oro.ej.forEach(function(e, i){
        var z = r.ej[i], esUlt = i === oro.ej.length - 1;
        CLASICO.forEach(function(f){
          if(e[f] === undefined) return; var v = z[f], esp = e[f];
          if(f === 'rest' && !esp) return;      /* el descanso de la ronda se compara una sola vez, abajo */
          if(v === undefined){ if(esp) poner(f, 'nocubre', esp, '', i); return; }
          if(!esp && !v) return;
          poner(f, (f === 'reps' ? mismas(esp, v || '') : esp === v) ? 'igual' : v ? 'distinto' : enTexto(z._t, esp, f) ? 'texto' : 'vacio', esp, v, i);
        });
      });
      if(oro.rest && r.rest !== undefined) poner('rest', oro.rest === r.rest ? 'igual' : r.rest ? 'distinto' : 'vacio', oro.rest, r.rest, 99);
      else if(oro.rest) poner('rest', 'nocubre', oro.rest, '', 99);
    });
    return out;
  };
  /* Banco y planes reales: no hay nada anotado a mano. Se toma como referencia a la planilla (el lector que mejor sale en el corpus) y se mide quién no coincide con ella */
  X.cruzar = function(w, a, c){
    var r; try{ r = ADAP.planilla.leer(w, a, c); }catch(e){ return null; }
    if(r.secs) return { abierto: true, difs: [] };
    if(!r.ej.length || r.ej.some(function(e){ return !e.series; })) return { lista: true, difs: [] };
    if(r.ej.length < 2 || !r.ej[0].cod) r.rest = '';      /* el descanso de la ronda solo existe en bisets y trisets */
    return { dosis: r.ej.length, difs: X.comparar(w, a, c, r).filter(function(d){ return d.lector !== 'planilla'; }) };
  };
  /* el mismo caso después de pasar por el auto-formato del Builder */
  X.formateado = function(w, c){ var A = w.jpAutoFormat, t = c.items.join('\n'), it = A.esWodBloque({ tipo: 'list', category: 'strength', titulo: c.titulo }, t) ? A.formatearWod(t).split('\n') : A.procesarTexto(t).lineas;      /* la misma decisión que toma el botón */
    return { id: c.id, titulo: c.titulo, items: it, oro: c.oro, cambio: it.join('\n') !== c.items.join('\n') }; };
  /* ---------- foto de hoy: divergencias, posiciones de las cargas y efecto del auto-formato. La compara el test; la regenera tools/mapa-lectores.mjs --fijar ---------- */
  X.foto = function(w, a, corpus){
    var f = { divergencias: {}, posiciones: {}, formato: {} };
    corpus.forEach(function(c){
      X.comparar(w, a, c).forEach(function(d){ if(X.esDivergencia(d)) f.divergencias[X.clave(d)] = d.estado + ': ' + d.esp + ' → ' + d.act; });
      f.posiciones[c.id] = X.posiciones(a, c);
      var z = X.formateado(w, c); if(z.cambio){ var antes = JSON.stringify(X.resumen(w, c)), desp = JSON.stringify(X.resumen(w, z)); if(antes !== desp) f.formato[c.id] = antes + ' → ' + desp; }
    });
    return f;
  };
  /* qué entiende la planilla de un bloque, sin nombres ni escrituras equivalentes: sirve para ver si el auto-formato cambió la dosis */
  X.resumen = function(w, c){
    var r = ADAP.planilla.leer(w, null, c);
    if(r.secs) return r.secs.map(function(s){ return [s.fmt, s.cada, s.min, s.rondas, s.esquema, s.cargas, s.ratio, s.ej.map(function(e){ return e.q + (e.u && e.u !== 'reps' ? ' ' + e.u : ''); })]; });
    return r.ej.map(function(e){ return [e.series || '', String(e.reps || e.q || '').replace(/\//g, '-') + (e.u && e.u !== 'reps' ? ' ' + e.u : ''), e.esf || '', e.pct || '', e.kg || '', e.tempo || '', e.rest || '', e.lado || ''].join('|'); });
  };
  /* Banco o respaldo: pasa los bloques por la exportación real (buildProgramConfig, en el Builder de prueba) y cruza los lectores. Devuelve conteos; los textos solo si se piden */
  X.lote = function(w, a, bloques, conTexto){
    var s = w.eval('S'), f = { id: 'ath_lote', nombre: 'Prueba', apellido: 'Lote', freq: 4, nivel: 'intermedio', genero: 'M', createdAt: Date.now() }, o = { bloques: 0, textos: 0, dosis: 0, abiertos: 0, sinDosis: 0, soloTitulo: 0, soloTituloMal: 0, mueve: 0, tipos: {} }, vis = {}, RX = /^\s*\d+\s*x\s*\d/i, out;
    var bl = JSON.parse(JSON.stringify(bloques.filter(function(b){ return b && b.tipo === 'list' && Array.isArray(b.items); }))); bl.forEach(function(b, i){ b.id = 'lote' + i; });
    s.athletes.push(f); try{ var pl = w.newPlan(f); pl.dias[0].bloques = bl; s.plans[f.id] = pl; out = w.buildProgramConfig(f).days[0].blocks; } finally { delete s.plans[f.id]; s.athletes.splice(s.athletes.indexOf(f), 1); }
    out.forEach(function(b, i){
      o.bloques++; if(RX.test(bl[i].items[0] || '')){ o.soloTitulo++; if(RX.test((b.items || [])[0] || '')) o.soloTituloMal++; return; }
      var sem = [b.items].concat(b.weekItems || []).filter(function(x){ return x && x.length; }), pos = {};
      sem.forEach(function(it){ var c = { id: b.id, titulo: b.title || '', items: it }, k = c.titulo + '\n' + it.join('\n'); pos[Object.keys(X.posiciones(a, c)).join()] = 1; if(vis[k]) return; vis[k] = 1; o.textos++;
        var r = X.cruzar(w, a, c); if(!r) return; if(r.abierto){ o.abiertos++; return; } if(r.lista){ o.sinDosis++; return; } o.dosis += r.dosis;
        r.difs.forEach(function(d){ if(!X.esDivergencia(d)) return; var q = d.lector + '|' + d.campo + '|' + d.estado, z = o.tipos[q] || (o.tipos[q] = { n: 0, ej: [] }); z.n++; if(conTexto && z.ej.length < 2) z.ej.push(d.esp + ' → ' + d.act + ' · ' + it.join(' / ').slice(0, 160)); }); });
      if(Object.keys(pos).length > 1) o.mueve++;
    });
    return o;
  };
  X.diferencia = function(antes, ahora){ var o = { nuevas: [], cambiadas: [], resueltas: [] }; Object.keys(ahora).forEach(function(k){ if(!(k in antes)) o.nuevas.push(k + ' · ' + ahora[k]); else if(JSON.stringify(antes[k]) !== JSON.stringify(ahora[k])) o.cambiadas.push(k + ' · ' + JSON.stringify(antes[k]) + ' ⇒ ' + JSON.stringify(ahora[k])); }); Object.keys(antes).forEach(function(k){ if(!(k in ahora)) o.resueltas.push(k); }); return o; };
  X.clave = function(d){ return [d.caso, d.lector, d.campo, d.i].join('|'); };
  X.esDivergencia = function(d){ return d.estado === 'distinto' || d.estado === 'vacio' || d.estado === 'texto'; };

  /* ---------- posición de las cargas: qué ejercicio queda en cada índice de la clave semana|día|bloque|exIdx|serie ---------- */
  X.posiciones = function(a, c){
    var en = a.parsearPizarraSB(c.items.slice(), { titulo: c.titulo }), out = {};
    Object.keys(en).forEach(function(k){ if(!/^\d+$/.test(k)) return; var e = en[k]; if(e.tipo === 'biserie') e.subs.forEach(function(s, i){ out['b' + k + 's' + i] = nombre(s.nombre); }); else if(e.tipo === 'simple') out['e' + k] = nombre(e.titulo); });
    return out;
  };

  /* ---------- lo anotado a mano → documento jp.v1 (prueba de que el esquema alcanza para todo el corpus) ---------- */
  function ei(s){ var h = 5381; for(var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return 'ei_' + ('000000' + h.toString(36)).slice(-7); }      /* solo para el ejemplo: en la app se genera una vez y se guarda */
  function rg(v){ var m = String(v).replace(/(\d),(\d)/g, '$1.$2').match(/\d+(?:\.\d+)?/g).map(Number); return { min: m[0], max: m.length > 1 ? m[1] : m[0] }; }
  function cant(v){ v = String(v); if(/fallo/.test(v)) return { fallo: true }; var m = v.match(/\d+(?:[.,]\d+)?/g); return m.length > 2 ? { lista: m.map(Number) } : rg(v); }
  function seg60(v){ var m = /(\d+):(\d{2})/.exec(v); return m ? +m[1] * 60 + +m[2] : parseFloat(v) * (/min/.test(v) ? 60 : 1); }
  function des(r){ return { seg: Array.isArray(r) ? { min: r[0], max: r[1] } : { min: r, max: r } }; }
  X.documento = function(c){
    var o = c.oro, usados = {};
    function ejer(e, i, abierto){
      var x = { tipo: 'ejercicio', ei: ei(c.id + '|' + i + '|' + e.n), nombre: e.n, tramos: [] };
      if(e.c || e.m) x.cod = e.c || e.m;
      if(e.esc) x.tramos.push({ series: e.esc.split('-').length, cantidad: cant(e.esc), medida: e.u || 'reps' });
      else if(e.t) e.t.forEach(function(t){ var y = { series: t[0], cantidad: cant(t[1]), medida: e.u || 'reps' }; if(t[2]) y.etiqueta = t[2]; if(t[3] && t[3] !== e.rpe) y.esfuerzo = { escala: 'RPE', min: +t[3], max: +t[3] }; x.tramos.push(y); });
      else if(e.q) x.tramos.push({ cantidad: cant(e.q), medida: unidad(e.q) });
      var es = e.rpe || e.rir; if(es){ es = rg(es); x.esfuerzo = { escala: e.rpe ? 'RPE' : 'RIR', min: es.min, max: es.max }; }
      if(e.pct || e.kg){ x.carga = {}; if(e.pct) x.carga.pct = rg(e.pct); if(e.kg) x.carga.kg = rg(e.kg); }
      if(e.ct) x.carga = { texto: e.ct }; if(e.tec) x.tecnica = e.tec.slice(); if(e.tempo) x.tempo = e.tempo; if(e.rest) x.descanso = des(e.rest); if(e.lado) x.lado = true;
      x.origen = { l: (e.l || []).slice() }; (e.l || []).forEach(function(l){ usados[l] = 1; }); return x;
    }
    var secs = (o.fs || (o.f ? [o.f] : [])).map(function(s, si){
      if(s.puente) return { formato: { tipo: 'puente' }, descanso: des(s.rest), items: [{ tipo: 'descanso', descanso: des(s.rest) }] };
      var f = { tipo: s.fmt }, z = { formato: f, items: s.ej.map(function(e, i){ return ejer(e, si + '.' + i, true); }) };
      if(s.cada) f.cadaSeg = s.cada; if(s.min) f.minutos = +s.min; if(s.rondas) f.rondas = +s.rondas; if(s.cap) f.topeSeg = seg60(s.cap); if(s.on) f.trabajoSeg = s.on; if(s.off) f.pausaSeg = s.off; if(s.esquema) f.esquema = s.esquema.split('-').map(Number);
      if(s.pausa) z.items.push({ tipo: 'descanso', cod: s.pausa.m, nota: s.pausa.nota }); if(s.rest) z.descanso = des(s.rest); if(s.ratio) z.descanso = { ratio: s.ratio }; if(s.meta) z.objetivo = s.meta;
      if(s.cargas){ var re = c.items.map(function(l){ return /^(?:Ronda|Set)\s+(\d+)(?:-(\d+))?:\s*(.+)$/.exec(l); }).filter(Boolean); z.cargasPorRonda = re.map(function(m){ return { desde: +m[1], hasta: +(m[2] || m[1]), carga: { pct: rg(m[3]) } }; }); }
      return z;
    });
    if(!secs.length){
      var its = (o.ej || []).map(function(e, i){ return ejer(e, i); }), bis = its.length > 1 && !!its[0].cod;
      if(o.texto) its = c.items.map(function(l){ return { tipo: 'texto', clase: 'prosa', texto: l }; });
      else c.items.forEach(function(l, i){ if(/^\s*nota/i.test(l)) its.unshift({ tipo: 'texto', clase: 'nota', texto: l }); });
      var s0 = { formato: { tipo: o.texto ? 'texto' : o.lista ? 'lista' : bis ? 'biset' : 'series' }, items: its }; if(o.rest) s0.descanso = des(o.rest); secs = [s0];
    }
    return { v: 'jp.v1', id: c.id, titulo: c.titulo, secciones: secs, texto: c.items.slice() };
  };

  /* ---------- validador mínimo: solo las palabras de JSON Schema que usa el contrato (si aparece otra, avisa en vez de ignorarla) ---------- */
  var SABE = /^(?:\$schema|\$id|\$defs|\$ref|title|description|type|enum|const|required|properties|additionalProperties|items|minItems|minimum|maximum|pattern|oneOf)$/;
  X.validar = function(esq, doc){
    function ver(e, v, r){
      var er = [], T = Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
      Object.keys(e).forEach(function(k){ if(!SABE.test(k)) er.push(r + ': el validador no conoce «' + k + '»'); });
      if(e.$ref) er = er.concat(ver(e.$ref.replace('#/', '').split('/').reduce(function(o, k){ return o[k]; }, esq), v, r));
      if(e.oneOf){ var z = e.oneOf.map(function(s){ return ver(s, v, r); }), ok = z.filter(function(x){ return !x.length; }).length; if(ok !== 1) er.push(r + ': ' + (ok ? 'coincide con más de una forma' : 'no coincide con ninguna forma → ' + z.sort(function(a, b){ return a.length - b.length; })[0][0])); }
      if('const' in e && v !== e.const) er.push(r + ': debe ser ' + JSON.stringify(e.const)); if(e.enum && e.enum.indexOf(v) < 0) er.push(r + ': «' + v + '» no está permitido');
      if(e.type && !(e.type === T || (e.type === 'integer' && T === 'number' && v % 1 === 0))){ er.push(r + ': debe ser ' + e.type); return er; }
      if(T === 'number'){ if('minimum' in e && v < e.minimum) er.push(r + ': menor que ' + e.minimum); if('maximum' in e && v > e.maximum) er.push(r + ': mayor que ' + e.maximum); }
      if(T === 'string' && e.pattern && !new RegExp(e.pattern).test(v)) er.push(r + ': «' + v + '» no tiene la forma pedida');
      if(T === 'array'){ if(e.minItems && v.length < e.minItems) er.push(r + ': faltan elementos'); if(e.items) v.forEach(function(x, i){ er = er.concat(ver(e.items, x, r + '[' + i + ']')); }); }
      if(T === 'object'){
        (e.required || []).forEach(function(k){ if(!(k in v)) er.push(r + ': falta ' + k); });
        Object.keys(v).forEach(function(k){ if(e.properties && e.properties[k]) er = er.concat(ver(e.properties[k], v[k], r + '.' + k)); else if(e.additionalProperties === false) er.push(r + ': sobra ' + k); });
      }
      return er;
    }
    return ver(esq, doc, 'doc');
  };
  window.JP_LECT = X;
})();
