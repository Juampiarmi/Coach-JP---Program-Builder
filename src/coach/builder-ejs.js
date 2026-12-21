/* =========================================================
   IDENTIDAD DE LOS EJERCICIOS EN EL PLAN · b.ejs, y posición fija de sus cargas · claves (Fase 2)
   Al exportar anota, en cada bloque de texto de Sports & Bodybuilding, qué ejercicio es cada uno y en qué posición guarda sus cargas la app que se acaba de generar.
   Formato y reglas: src/shared/ejercicio-clave.js y docs/contrato/clave-estable.md. No toca items, weekItems, tips ni nada más, y no viaja al alumno.
   Al alumno le llega `claves` en el bloque, solo si algún ejercicio se ve en un lugar distinto de donde guarda (src/shared/claves-cargas.js). Se calcula al compilar y se anota en el plan
   recién al exportar. Antes de fijar la primera posición hay un respaldo «antes-de-fase2»; si no se pudo guardar, se exporta como en la v88.
   Quedan afuera CrossFit, entradas en calor, formatos abiertos y bloques con campos propios. Si algo falla, la exportación sigue igual.
   ========================================================= */
(function(){
  'use strict';
  var ULT = {}, PEND = {}, IND = null, nInd = -1, listo = false;
  function indice(){ var l = (typeof S !== 'undefined' && S.exercises) || []; if(!IND || nInd !== l.length){ IND = jpEi.indice(l); nInd = l.length; } return IND; }
  function nuevoId(){ var s = ''; while(s.length < 8) s += Math.random().toString(36).slice(2); return 'ei_' + s.slice(0, 8); }
  /* la exportación lleva los nombres a la biblioteca («Remo con barra» → «Remo con barra inclinado»): S1 desde siempre, S2 a S4 desde la v89 */
  function traducido(n){ try{ return String(exLineaAEspanol(String(n || '')) || n); }catch(e){ return n; } }
  /* b: el bloque YA exportado (buildProgramConfig): mismos renglones que lee el alumno → { 0: posiciones de S1, 1..3: solo las semanas con texto propio } o null */
  function semanas(b, regla88){
    if(!b || !b.sportsPizarra || b.pizarra || !Array.isArray(b.items) || b.category === 'warmup' || b.modalidad === 'calentamiento') return null;
    var o = {}, n = 0;
    [b.items].concat((b.weekItems || []).slice(1, 4)).forEach(function(ls, w){
      ls = (ls || []).filter(function(l){ return l != null && String(l).trim() !== ''; }); if(!ls.length) return;
      var f = window.jpFormatoBloque ? window.jpFormatoBloque(ls, b.title) : null; if(f && f.libre) return;
      var p = jpEi.posiciones(jpLectorSB[regla88 ? 'leer88' : 'leer'](ls, b.title)); if(p.length){ o[w] = p.map(function(x){ return { k: x.k, nombre: traducido(x.nombre), visto: x.nombre }; }); n += p.length; }
    });
    return n ? o : null;
  }
  function recordar(id, cfg){
    try{ sumarClaves(id, cfg); }catch(e){ PEND[id] = null; console.warn('[claves]', e); }
    ULT[id] = (cfg.days || []).reduce(function(a, d){ return a.concat((d.blocks || []).map(function(b){ return { id: b.id, title: b.title, category: b.category, modalidad: b.modalidad, sportsPizarra: b.sportsPizarra, pizarra: b.pizarra, items: (b.items || []).slice(), weekItems: b.weekItems }; })); }, []);
  }
  function propia(b, w){ return w === 0 || !!(Array.isArray(b.weekItems) && Array.isArray(b.weekItems[w]) && b.weekItems[w].some(function(l){ return l != null && String(l).trim() !== ''; })); }
  /* renglones que dejaron un hueco (una dosis que antes figuraba como otro ejercicio): su lugar no se le da a un ejercicio nuevo, porque puede tener cargas anotadas */
  function huecos(b){
    var r = []; [0, 1, 2, 3].forEach(function(w){ if(!propia(b, w)) return; var ls = (w ? b.weekItems[w] : b.items).filter(function(l){ return l != null && String(l).trim() !== ''; });
      (jpLectorSB.leer(ls, b.title) || []).forEach(function(en, i){ if(en && en.tipo === 'hueco' && r.indexOf('e' + i) < 0) r.push('e' + i); }); });
    return r;
  }
  /* primera vez con un bloque que la v88 leía en otro orden: las cargas que pueda haber están donde las guardaba esa lectura. → ejs de partida, o el que ya tiene */
  function partida(b, c, s){
    if(b.ejs && b.ejs.v === 1 && b.ejs.b === b.id) return b.ejs;
    var a = semanas(c, true); if(!a || JSON.stringify(a) === JSON.stringify(s)) return b.ejs;
    var mueve = Object.keys(s).some(function(w){ return (a[w] || []).some(function(x){ return s[w].some(function(y){ return jpEi.norma(y.nombre) === jpEi.norma(x.nombre) && y.k !== x.k; }); }); });
    return mueve ? jpEi.actualizar(null, b.id, a, { indice: indice(), nuevoId: nuevoId }) : b.ejs;
  }
  /* hasta la v88 S2 a S4 viajaban con el nombre tal como se escribió, y así quedó anotado en el teléfono → { semana: { posición en pantalla: nombre de antes } } */
  function nombresDeAntes(b, c, s){
    var r = {}; [1, 2, 3].forEach(function(w){
      if(!s[w] || !propia(b, w)) return; var ls = b.weekItems[w].filter(function(l){ return l != null && String(l).trim() !== ''; }); if(c.ocultaTituloTablero) ls = itemsConNombreSB(b.titulo, ls);
      var p = jpEi.posiciones(jpLectorSB.leer(ls, c.title)); if(p.length !== s[w].length) return;
      p.forEach(function(x, i){ if(x.k === s[w][i].k && jpCl.corto(x.nombre) !== jpCl.corto(s[w][i].visto)) (r[w] = r[w] || {})[x.k] = x.nombre; });
    });
    return r;
  }
  function planDe(id){ var p = S.plans && S.plans[id]; return p && Array.isArray(p.dias) && !(p.meta && p.meta.mesoDisc === 'crossfit') ? p : null; }
  /* Fase 2 · suma `claves` a los bloques compilados que lo necesitan y deja listo el ejs que se anota al exportar. No toca el plan */
  function sumarClaves(id, cfg){
    PEND[id] = null; var p = planDe(id); if(!listo || !p) return 0;
    var por = {}, pend = {}, n = 0; (cfg.days || []).forEach(function(d){ (d.blocks || []).forEach(function(b){ por[b.id] = b; }); });
    p.dias.forEach(function(d){ ((d && d.bloques) || []).forEach(function(b){
      try{
        var c = b && b.tipo === 'list' && por[b.id], s = c && semanas(c); if(!s) return;
        var propias = [0, 1, 2, 3].map(function(w){ return propia(c, w); }), o = { indice: indice(), nuevoId: nuevoId, fijo: true, propias: propias, reserva: huecos(c) };
        pend[b.id] = jpEi.actualizar(partida(b, c, s), b.id, s, o); var k = jpEi.claves(pend[b.id], s, o.p, propias, nombresDeAntes(b, c, s)); if(k){ c.claves = k; n++; }
      }catch(err){ console.warn('[claves] bloque ' + (b && b.id), err); }
    }); });
    PEND[id] = pend; return n;
  }
  /* → cuántos bloques cambiaron. No guarda: lo hace quien llama */
  function alExportar(id){
    var p = S.plans && S.plans[id], n = 0; if(!p || !Array.isArray(p.dias) || (p.meta && p.meta.mesoDisc === 'crossfit')) return 0;
    if(!ULT[id]){ var a = getAth(id); if(!a) return 0; recordar(id, buildProgramConfig(a)); }
    var por = {}; ULT[id].forEach(function(b){ por[b.id] = b; });
    p.dias.forEach(function(d){ ((d && d.bloques) || []).forEach(function(b){
      try{
        var s = b && b.tipo === 'list' && semanas(por[b.id]); if(!s) return;
        var e = (PEND[id] && PEND[id][b.id]) || jpEi.actualizar(b.ejs, b.id, s, { indice: indice(), nuevoId: nuevoId }); if(e !== b.ejs){ b.ejs = e; n++; }
      }catch(err){ console.warn('[ejs] bloque ' + (b && b.id), err); }
    }); });
    return n;
  }
  /* «Deshacer» y las versiones del bloque devuelven días viejos: lo anotado después de esa foto no se pierde */
  function conservar(actuales, nuevos){
    var m = {}; (actuales || []).forEach(function(d){ ((d && d.bloques) || []).forEach(function(b){ if(b && b.ejs) m[b.id] = b.ejs; }); });
    (nuevos || []).forEach(function(d){ ((d && d.bloques) || []).forEach(function(b){ if(b && m[b.id]) b.ejs = m[b.id]; }); });
    return nuevos;
  }
  /* el respaldo fijo: uno por equipo, antes de fijar la primera posición. Sin planes no hay nada que respaldar */
  function preparar(){
    var R = window.JPRes; if(!R || listo) return Promise.resolve(listo);
    if(typeof S === 'undefined' || !S.plans || !Object.keys(S.plans).length){ listo = true; return Promise.resolve(true); }
    return R.listar().then(function(l){ return l.some(function(r){ return r.motivo === 'antes-de-fase2'; }) || R.guardar('antes-de-fase2'); }).then(function(){ listo = true; return true; },
      function(e){ console.warn('[claves] sin respaldo previo: las cargas siguen por posición, como en la v88', e); return false; });
  }
  window.addEventListener('load', function(){ setTimeout(preparar, 0); });
  window.jpEjs = { semanas: semanas, recordar: recordar, alExportar: alExportar, conservar: conservar, indice: indice, nuevoId: nuevoId, preparar: preparar, estado: function(v){ if(v != null) listo = !!v; return listo; } };
})();
